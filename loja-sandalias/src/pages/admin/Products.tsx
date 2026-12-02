import { ChevronDown, ChevronUp, ImagePlus, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BASE_MODELS, collections, models } from '../../data/models'
import { readyProducts } from '../../data/catalog'
import { baseColors, materials, SIZES, stoneColors, strapColors } from '../../data/options'
import { APPLIQUES, CENTER_PIECES, CHAINS, pieceMaterial, pieceName, STRAP_PIECES } from '../../data/pieces'
import { catalogRepo, readPhoto, uploadPhoto, useCatalog } from '../../lib/catalog'
import { money, startingPrice } from '../../lib/pricing'
import { isMaterialOn, isModelOn, settingsRepo, useSettings } from '../../lib/settings'
import type { MaterialId, OrnamentKind, ReadyProduct, SandalModel } from '../../types'

const SandalViewer = lazy(() => import('../../three/SandalViewer').then((m) => ({ default: m.SandalViewer })))
import { AdminTitle } from './shared'

type Tab = 'modelos' | 'pronta' | 'materiais'

export default function Products() {
  useCatalog()
  const settings = useSettings()
  const [tab, setTab] = useState<Tab>('modelos')
  const [editModel, setEditModel] = useState<SandalModel | 'novo' | null>(null)
  const [editReady, setEditReady] = useState<ReadyProduct | 'novo' | null>(null)
  const [toast, setToast] = useState('')
  const flash = (t: string) => {
    setToast(t)
    window.setTimeout(() => setToast(''), 2600)
  }

  const counts = { modelos: models.length, pronta: readyProducts.length, materiais: materials.filter((m) => isMaterialOn(settings, m.id)).length }

  return (
    <div className="animate-fade-in">
      <AdminTitle eyebrow="Produtos" title="Catálogo da loja">
        {tab === 'modelos' && (
          <button onClick={() => setEditModel('novo')} className="btn-primary px-5 py-2.5">
            <Plus className="h-4 w-4" /> Novo modelo
          </button>
        )}
        {tab === 'pronta' && (
          <button onClick={() => setEditReady('novo')} className="btn-primary px-5 py-2.5">
            <Plus className="h-4 w-4" /> Nova peça pronta
          </button>
        )}
      </AdminTitle>

      <div role="tablist" className="no-scrollbar mb-6 flex gap-6 overflow-x-auto border-b border-sand">
        {(
          [
            ['modelos', 'Sob encomenda'],
            ['pronta', 'Pronta-entrega'],
            ['materiais', 'Materiais'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative shrink-0 pb-3 text-[14px] transition ${tab === id ? 'text-ink' : 'text-mocha hover:text-ink'}`}
          >
            {label} <span className="ml-1 text-[12px] text-taupe">{counts[id]}</span>
            <span className={`absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gold transition-transform duration-300 ${tab === id ? 'scale-x-100' : 'scale-x-0'}`} />
          </button>
        ))}
      </div>

      {tab === 'modelos' && <ModelList onEdit={setEditModel} flash={flash} />}
      {tab === 'pronta' && <ReadyList onEdit={setEditReady} flash={flash} />}
      {tab === 'materiais' && <MaterialList />}

      {editModel && <ModelEditor model={editModel} onClose={() => setEditModel(null)} flash={flash} />}
      {editReady && <ReadyEditor product={editReady} onClose={() => setEditReady(null)} flash={flash} />}

      {toast && (
        <div role="status" className="animate-slide-up fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-espresso px-5 py-2.5 text-[13px] text-ivory shadow-lift">
          {toast}
        </div>
      )}
    </div>
  )
}

// ——— listas ———

function ConfirmRemove({ onConfirm, label }: { onConfirm: () => void; label: string }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = window.setTimeout(() => setArmed(false), 3500)
    return () => window.clearTimeout(t)
  }, [armed])
  return (
    <button
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      aria-label={armed ? `Confirmar remoção de ${label}` : `Remover ${label}`}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] transition ${armed ? 'bg-red-800 text-white' : 'text-mocha hover:bg-cream hover:text-red-800'}`}
    >
      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
      {armed ? 'Confirmar' : <span className="sr-only sm:not-sr-only">Remover</span>}
    </button>
  )
}

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} title={on ? 'Visível na loja' : 'Oculto da loja'} onClick={onClick} className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-espresso' : 'bg-linen'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  )
}

function ModelList({ onEdit, flash }: { onEdit: (m: SandalModel) => void; flash: (t: string) => void }) {
  const settings = useSettings()
  const removedBase = BASE_MODELS.length - models.filter((m) => catalogRepo.isBase(m.id)).length
  return (
    <section className="border border-sand bg-white">
      {!models.length && <p className="px-5 py-12 text-center text-[14px] text-mocha">Nenhum modelo no catálogo. Crie o primeiro em “Novo modelo”.</p>}
      <ul className="divide-y divide-sand">
        {models.map((m) => (
          <li key={m.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
            <img src={m.images[0]} alt="" className="h-16 w-12 shrink-0 bg-cream object-cover" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-[14.5px] text-ink">
                {m.name}
                {!catalogRepo.isBase(m.id) && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10.5px] text-gold-deep">novo</span>}
              </p>
              <p className="truncate text-[12px] text-mocha">
                {collections[m.collection]}, a partir de {money(startingPrice(m.id))}, nº {m.sizes.filter((x) => x.available).map((x) => x.size).join(' ') || 'nenhum'}
              </p>
            </div>
            <Link to={`/personalizar/${m.id}`} className="hidden text-[12px] text-mocha hover:text-ink md:block">Ver na loja</Link>
            <Toggle on={isModelOn(settings, m.id)} onClick={() => settingsRepo.toggleModel(m.id)} label={`Mostrar ${m.name} na loja`} />
            <button onClick={() => onEdit(m)} aria-label={`Editar ${m.name}`} className="grid h-9 w-9 place-items-center rounded-full text-mocha hover:bg-cream hover:text-ink">
              <Pencil className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <ConfirmRemove
              label={m.name}
              onConfirm={() => {
                catalogRepo.removeModel(m.id)
                flash(`${m.name} removido do catálogo`)
              }}
            />
          </li>
        ))}
      </ul>
      {removedBase > 0 && (
        <button
          onClick={() => {
            catalogRepo.restoreBase()
            flash('Modelos originais restaurados')
          }}
          className="flex w-full items-center justify-center gap-2 border-t border-sand py-3 text-[12.5px] text-mocha hover:bg-cream hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restaurar {removedBase} {removedBase === 1 ? 'modelo original removido' : 'modelos originais removidos'}
        </button>
      )}
    </section>
  )
}

function ReadyList({ onEdit, flash }: { onEdit: (p: ReadyProduct) => void; flash: (t: string) => void }) {
  return (
    <section className="border border-sand bg-white">
      {!readyProducts.length && <p className="px-5 py-12 text-center text-[14px] text-mocha">Nenhuma peça pronta. Cadastre as sandálias que já estão feitas em “Nova peça pronta”.</p>}
      <ul className="divide-y divide-sand">
        {readyProducts.map((p) => {
          const total = p.stock.reduce((a, s) => a + s.qty, 0)
          return (
            <li key={p.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
              <img src={p.image} alt="" className="h-16 w-12 shrink-0 bg-cream object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] text-ink">{p.name}</p>
                <p className="truncate text-[12px] text-mocha">
                  {money(p.price)}, {p.stock.filter((s) => s.qty > 0).map((s) => `nº ${s.size} (${s.qty})`).join(', ') || 'sem estoque'}
                </p>
              </div>
              <span className={`hidden whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] sm:inline ${total === 0 ? 'bg-red-50 text-red-800' : total <= 2 ? 'bg-amber-50 text-amber-800' : 'bg-cream text-mocha'}`}>
                {total === 0 ? 'Esgotado' : `${total} em estoque`}
              </span>
              <button onClick={() => onEdit(p)} aria-label={`Editar ${p.name}`} className="grid h-9 w-9 place-items-center rounded-full text-mocha hover:bg-cream hover:text-ink">
                <Pencil className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <ConfirmRemove
                label={p.name}
                onConfirm={() => {
                  catalogRepo.removeReady(p.id)
                  flash(`${p.name} removida da pronta-entrega`)
                }}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function MaterialList() {
  const s = useSettings()
  return (
    <section className="border border-sand bg-white">
      <p className="border-b border-sand px-5 py-3 text-[12.5px] text-mocha">Desligue um material quando acabar: ele some do personalizador na hora.</p>
      <ul className="grid divide-y divide-sand sm:grid-cols-2 sm:divide-y-0">
        {materials.map((m) => (
          <li key={m.id} className="flex items-center gap-4 border-sand px-5 py-3.5 sm:border-b">
            <img src={m.image} alt="" className="h-12 w-12 object-cover" />
            <div className="flex-1">
              <p className="text-[14px] text-ink">{m.name}</p>
              <p className="text-[12px] text-mocha">+{money(m.price)} por par</p>
            </div>
            <Toggle on={isMaterialOn(s, m.id)} onClick={() => settingsRepo.toggleMaterial(m.id)} label={`Disponibilidade de ${m.name}`} />
          </li>
        ))}
      </ul>
    </section>
  )
}

// ——— gaveta de edição ———

function Drawer({ title, onClose, children, footer, aside }: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode; aside?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    ref.current?.querySelector<HTMLElement>('input, textarea, select')?.focus()
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="animate-fade-in absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={ref} className={`animate-slide-in absolute inset-y-0 right-0 flex w-full flex-col bg-ivory shadow-lift ${aside ? 'max-w-[1080px]' : 'max-w-[520px]'}`}>
        <header className="flex items-center justify-between border-b border-sand px-6 py-4">
          <h2 className="text-[26px]">{title}</h2>
          <button onClick={onClose} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full text-mocha hover:bg-cream hover:text-ink">
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </header>
        <div className={`min-h-0 flex-1 ${aside ? 'overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_460px] lg:overflow-hidden' : 'overflow-y-auto'}`}>
          {aside && <div className="viewer-bg relative h-[300px] border-b border-sand lg:h-full lg:border-b-0 lg:border-r">{aside}</div>}
          <div className={`space-y-6 px-6 py-6 ${aside ? 'lg:overflow-y-auto' : ''}`}>{children}</div>
        </div>
        <footer className="flex gap-3 border-t border-sand px-6 py-4">{footer}</footer>
      </div>
    </div>
  )
}

function PhotoField({ value, onChange, setError }: { value: string; onChange: (v: string) => void; setError: (e: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const take = async (f?: File) => {
    if (!f) return
    setBusy(true)
    try {
      onChange(await readPhoto(f))
      setError('')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div>
      <span className="label">Foto</span>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          take(e.dataTransfer.files[0])
        }}
        className={`group relative flex w-full items-center gap-4 border border-dashed p-3 text-left transition ${drag ? 'border-gold bg-gold/10' : 'border-linen hover:border-taupe'}`}
      >
        {value ? <img src={value} alt="" className="h-28 w-20 shrink-0 object-cover" /> : <span className="grid h-28 w-20 shrink-0 place-items-center bg-cream text-taupe"><ImagePlus className="h-6 w-6" strokeWidth={1.2} /></span>}
        <span className="text-[13px] leading-relaxed text-mocha">
          {busy ? 'Preparando a foto…' : value ? 'Toque para trocar a foto, ou arraste outra aqui.' : 'Toque para escolher uma foto, ou arraste aqui.'}
          <span className="mt-1 block text-[11.5px] text-taupe">Foto de cima, com a sandália inteira, fica melhor.</span>
        </span>
      </button>
      <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => take(e.target.files?.[0])} />
    </div>
  )
}

function Field({ id, label, children, hint }: { id: string; label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11.5px] text-taupe">{hint}</p>}
    </div>
  )
}

function ModelEditor({ model, onClose, flash }: { model: SandalModel | 'novo'; onClose: () => void; flash: (t: string) => void }) {
  const isNew = model === 'novo'
  const base = isNew ? null : model
  const [tpl, setTpl] = useState(models[0]?.id ?? BASE_MODELS[0].id)
  const start = base ?? models.find((m) => m.id === tpl) ?? BASE_MODELS[0]
  const [f, setF] = useState({
    name: base?.name ?? '',
    tagline: base?.tagline ?? '',
    description: base?.description ?? '',
    collection: base?.collection ?? ('brilho' as SandalModel['collection']),
    basePrice: base ? String(base.basePrice).replace('.', ',') : '',
    image: base?.images[0] ?? '',
    sizes: base ? base.sizes.filter((s) => s.available).map((s) => s.size) : [...SIZES],
  })
  // composição 3D (rascunho)
  const [look, setLook] = useState(() => ({
    geometry: start.geometry,
    signature: { ...start.signature },
    defaults: { ...start.defaults },
    materials: [...start.materials],
  }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))
  const sig = look.signature
  const setSig = (patch: Partial<SandalModel['signature']>) => setLook((l) => ({ ...l, signature: { ...l.signature, ...patch } }))
  const setDef = (patch: Partial<SandalModel['defaults']>) => setLook((l) => ({ ...l, defaults: { ...l.defaults, ...patch } }))

  const pickTemplate = (id: string) => {
    setTpl(id)
    const m = models.find((x) => x.id === id)
    if (m) setLook({ geometry: m.geometry, signature: { ...m.signature }, defaults: { ...m.defaults }, materials: [...m.materials] })
  }

  /** materiais oferecidos = os escolhidos + os que as peças da composição usam */
  const neededMaterials = (): MaterialId[] => {
    if (look.geometry.strap === 'slingback-placa') return look.defaults.materials
    const kinds = [...(sig.pattern ?? []), sig.centerpiece, sig.applique].filter(Boolean) as OrnamentKind[]
    const need = kinds.map(pieceMaterial).filter(Boolean) as MaterialId[]
    if (sig.chain || (sig.strassWrap && sig.wrapStyle !== 'contas')) need.push('strass')
    if (sig.wrapStyle === 'contas') need.push('micangas')
    return [...new Set(need)]
  }
  const draft: SandalModel = useMemo(() => {
    const need = neededMaterials()
    const mats = [...new Set([...look.materials, ...need])]
    return {
      ...start,
      id: base?.id ?? '__rascunho',
      geometry: look.geometry,
      signature: sig,
      materials: mats,
      // composição original = exatamente as peças montadas
      defaults: { ...look.defaults, materials: need },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look])
  const previewConfig = useMemo(() => ({ ...draft.defaults, modelId: draft.id, style: 'assinatura' as const }), [draft])

  const save = async () => {
    const price = Number(f.basePrice.replace(/\./g, '').replace(',', '.'))
    if (!f.name.trim()) return setError('Dê um nome ao modelo.')
    if (!price || price <= 0) return setError('Informe o preço-base, por exemplo 59,90.')
    if (!f.sizes.length) return setError('Marque pelo menos uma numeração disponível.')
    const image = f.image || start.images[0] || ''
    let photo = image
    try {
      setSaving(true)
      photo = await uploadPhoto(image)
    } catch {
      setSaving(false)
      return setError('Não foi possível enviar a foto. Verifique a internet e tente de novo.')
    }
    setSaving(false)
    const data = {
      name: f.name.trim(),
      tagline: f.tagline.trim() || 'Sandália bordada à mão',
      description: f.description.trim() || f.tagline.trim(),
      collection: f.collection,
      basePrice: price,
      images: [photo],
      sizes: SIZES.map((size) => ({ size, available: f.sizes.includes(size) })),
      geometry: draft.geometry,
      signature: draft.signature,
      defaults: draft.defaults,
      materials: draft.materials,
    }
    const ok = isNew ? catalogRepo.createModel(tpl, data) !== null : catalogRepo.saveModel(base!.id, data)
    if (!ok) return setError('O navegador ficou sem espaço para salvar. Use uma foto menor ou remova peças antigas.')
    flash(isNew ? `${data.name} adicionado ao catálogo` : 'Alterações salvas')
    onClose()
  }

  const basePriceNum = Number(f.basePrice.replace(/\./g, '').replace(',', '.')) || 0
  const extras = draft.defaults.materials.reduce((t, id) => t + (materials.find((m) => m.id === id)?.price ?? 0), 0)
  const finalHint = basePriceNum ? `Com as peças montadas, a cliente vê ${money(basePriceNum + extras)} (base + ${money(extras)} em materiais).` : undefined
  const plate = look.geometry.strap === 'slingback-placa'
  const pattern = sig.pattern ?? []

  return (
    <Drawer
      title={isNew ? 'Novo modelo' : 'Editar modelo'}
      onClose={onClose}
      aside={
        <>
          <Suspense fallback={null}>
            <SandalViewer key={look.geometry.strap} model={draft} config={previewConfig} className="absolute inset-0 h-full w-full" />
          </Suspense>
          <p className="pointer-events-none absolute bottom-3 left-4 right-4 text-[12px] text-mocha">Prévia do 3D com as cores originais. Arraste para girar.</p>
        </>
      }
      footer={
        <>
          <button onClick={onClose} className="btn-ghost flex-1 px-4">Cancelar</button>
          <button onClick={save} disabled={saving} className="btn-primary flex-1 px-4">{saving ? 'Enviando foto…' : isNew ? 'Adicionar modelo' : 'Salvar alterações'}</button>
        </>
      }
    >
      <PhotoField value={f.image} onChange={(v) => set('image', v)} setError={setError} />
      <Field id="m-name" label="Nome">
        <input id="m-name" className="field" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Pérola Marinha" />
      </Field>
      <Field id="m-tag" label="Frase curta">
        <input id="m-tag" className="field" value={f.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Ex.: Pérolas e conchas douradas" />
      </Field>
      <Field id="m-desc" label="Descrição">
        <textarea id="m-desc" rows={3} className="field resize-none" value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Materiais, cores e detalhes que a cliente precisa saber." />
      </Field>
      <div className="grid grid-cols-2 gap-5">
        <Field id="m-price" label="Preço-base (R$)" hint={finalHint}>
          <input id="m-price" inputMode="decimal" className="field" value={f.basePrice} onChange={(e) => set('basePrice', e.target.value)} placeholder="59,90" />
        </Field>
        <Field id="m-col" label="Coleção">
          <select id="m-col" className="field" value={f.collection} onChange={(e) => set('collection', e.target.value as SandalModel['collection'])}>
            {Object.entries(collections).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>
      </div>
      <div>
        <span className="label">Numerações disponíveis</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((s) => {
            const on = f.sizes.includes(s)
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => set('sizes', on ? f.sizes.filter((x) => x !== s) : [...f.sizes, s].sort())}
                className={`h-10 w-12 border text-[14px] transition ${on ? 'border-espresso bg-espresso text-ivory' : 'border-linen text-mocha hover:border-espresso'}`}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>

      <section className="space-y-5 border-t border-sand pt-6">
        <div>
          <h3 className="text-[24px]">Montagem do 3D</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-mocha">Escolha as peças como você borda. A prévia muda na hora. As clientes ainda podem trocar cores e materiais no personalizador.</p>
        </div>
        {isNew && (
          <Field id="m-tpl" label="Começar a partir de">
            <select id="m-tpl" className="field" value={tpl} onChange={(e) => pickTemplate(e.target.value)}>
              {models.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </Field>
        )}
        {plate ? (
          <p className="bg-cream/70 p-3 text-[13px] text-mocha">Este modelo é uma rasteira com placa de miçangas. A placa é montada automaticamente; ajuste abaixo só as cores originais.</p>
        ) : (
          <>
            <Field id="m-center" label="Peça central (sobre o dedo)">
              <select id="m-center" className="field" value={sig.centerpiece ?? ''} onChange={(e) => setSig({ centerpiece: (e.target.value || undefined) as OrnamentKind | undefined })}>
                <option value="">Nenhuma</option>
                {CENTER_PIECES.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </Field>
            <Field id="m-app" label="Aplique grande (na lateral)">
              <select id="m-app" className="field" value={sig.applique ?? ''} onChange={(e) => setSig({ applique: (e.target.value || undefined) as OrnamentKind | undefined })}>
                <option value="">Nenhum</option>
                {APPLIQUES.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </Field>
            <div>
              <span className="label">Sequência ao longo da tira</span>
              <p className="mb-2 text-[12px] text-taupe">Do dedo para a lateral. O padrão se repete até preencher a tira.</p>
              <ol className="space-y-1.5">
                {pattern.map((k, i) => (
                  <li key={`${k}-${i}`} className="flex items-center gap-2 border border-sand bg-white px-3 py-2 text-[13.5px]">
                    <span className="w-5 text-[12px] text-taupe">{i + 1}</span>
                    <span className="flex-1 text-ink">{pieceName(k)}</span>
                    <button type="button" aria-label={`Subir ${pieceName(k)}`} disabled={i === 0} onClick={() => setSig({ pattern: move(pattern, i, -1) })} className="grid h-8 w-8 place-items-center rounded-full text-mocha hover:bg-cream disabled:opacity-25">
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Descer ${pieceName(k)}`} disabled={i === pattern.length - 1} onClick={() => setSig({ pattern: move(pattern, i, 1) })} className="grid h-8 w-8 place-items-center rounded-full text-mocha hover:bg-cream disabled:opacity-25">
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Tirar ${pieceName(k)}`} onClick={() => setSig({ pattern: pattern.filter((_, j) => j !== i) })} className="grid h-8 w-8 place-items-center rounded-full text-mocha hover:bg-cream hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
                {!pattern.length && <li className="border border-dashed border-linen px-3 py-3 text-[13px] text-taupe">Sem peças na tira: só o revestimento aparece.</li>}
              </ol>
              {pattern.length < 8 && (
                <select
                  aria-label="Adicionar peça à sequência"
                  className="field mt-2"
                  value=""
                  onChange={(e) => e.target.value && setSig({ pattern: [...pattern, e.target.value as OrnamentKind] })}
                >
                  <option value="">+ Adicionar peça…</option>
                  {STRAP_PIECES.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="grid grid-cols-2 gap-5">
              <Field id="m-wrap" label="Revestimento da tira">
                <select
                  id="m-wrap"
                  className="field"
                  value={sig.wrapStyle === 'contas' ? 'contas' : String(sig.strassWrap ?? 0)}
                  onChange={(e) => (e.target.value === 'contas' ? setSig({ wrapStyle: 'contas', strassWrap: 2 }) : setSig({ wrapStyle: 'strass', strassWrap: Number(e.target.value) as 0 | 1 | 2 | 3 }))}
                >
                  <option value="0">Só o cordão</option>
                  <option value="1">1 fileira de strass</option>
                  <option value="2">2 fileiras de strass</option>
                  <option value="3">3 fileiras de strass</option>
                  <option value="contas">Contas de cristal</option>
                </select>
              </Field>
              <Field id="m-chain" label="Corrente">
                <select id="m-chain" className="field" value={sig.chain ?? ''} onChange={(e) => setSig({ chain: (e.target.value || undefined) as OrnamentKind | undefined })}>
                  <option value="">Sem corrente</option>
                  {CHAINS.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 items-end gap-5">
              <Field id="m-size" label={`Tamanho das peças: ${Math.round((sig.pieceScale ?? 1) * 100)}%`}>
                <input id="m-size" type="range" min={0.6} max={1.15} step={0.05} value={sig.pieceScale ?? 1} onChange={(e) => setSig({ pieceScale: Number(e.target.value) })} className="w-full accent-[#BC9443]" />
              </Field>
              <label className="flex items-center gap-3 pb-1 text-[13.5px] text-espresso">
                <input type="checkbox" checked={!!sig.cluster} onChange={(e) => setSig({ cluster: e.target.checked })} className="h-5 w-5 accent-[#1E1B18]" />
                Peças em cacho (duas fileiras)
              </label>
            </div>
          </>
        )}
        <div className="grid grid-cols-3 gap-4">
          <ColorSelect id="m-cb" label="Cor da base" options={baseColors} value={look.defaults.baseColor} onChange={(v) => setDef({ baseColor: v })} />
          <ColorSelect id="m-cs" label="Cor da tira" options={strapColors} value={look.defaults.strapColor} onChange={(v) => setDef({ strapColor: v })} />
          <ColorSelect id="m-cp" label="Cor das pedras" options={stoneColors} value={look.defaults.stoneColor} onChange={(v) => setDef({ stoneColor: v })} />
        </div>
        <div>
          <span className="label">Materiais que a cliente pode escolher</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {materials.map((m) => {
              const used = draft.materials.includes(m.id) && !look.materials.includes(m.id)
              const on = draft.materials.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={on}
                  title={used ? 'Usado pelas peças da composição' : undefined}
                  onClick={() => !used && setLook((l) => ({ ...l, materials: on ? l.materials.filter((x) => x !== m.id) : [...l.materials, m.id] }))}
                  className={`rounded-full border px-3 py-1.5 text-[12.5px] transition ${on ? 'border-espresso bg-espresso text-ivory' : 'border-linen text-mocha hover:border-espresso'} ${used ? 'cursor-default opacity-80' : ''}`}
                >
                  {m.name}
                </button>
              )
            })}
          </div>
        </div>
      </section>
      {error && <p role="alert" className="border-l-2 border-red-700/60 bg-red-50 px-3 py-2 text-[13px] text-red-800">{error}</p>}
    </Drawer>
  )
}

function move<T>(list: T[], i: number, d: number) {
  const out = [...list]
  const [x] = out.splice(i, 1)
  out.splice(i + d, 0, x)
  return out
}

function ColorSelect({ id, label, options, value, onChange }: { id: string; label: string; options: { id: string; name: string; hex: string }[]; value: string; onChange: (v: string) => void }) {
  const cur = options.find((o) => o.id === value)
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex items-center gap-2">
        <span className="h-5 w-5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: cur?.hex }} />
        <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

function ReadyEditor({ product, onClose, flash }: { product: ReadyProduct | 'novo'; onClose: () => void; flash: (t: string) => void }) {
  const isNew = product === 'novo'
  const p = isNew ? null : product
  const [f, setF] = useState({
    name: p?.name ?? '',
    modelId: p?.modelId ?? models[0]?.id ?? '',
    description: p?.description ?? '',
    color: p?.color ?? '',
    decoration: p?.decoration ?? '',
    price: p ? String(p.price).replace('.', ',') : '',
    image: p?.image ?? '',
    stock: Object.fromEntries(SIZES.map((s) => [s, p?.stock.find((x) => x.size === s)?.qty ?? 0])) as Record<number, number>,
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))

  const save = async () => {
    const price = Number(f.price.replace(/\./g, '').replace(',', '.'))
    if (!f.name.trim()) return setError('Dê um nome à peça.')
    if (!price || price <= 0) return setError('Informe o preço, por exemplo 89,90.')
    const image = f.image || models.find((m) => m.id === f.modelId)?.images[0] || ''
    if (!image) return setError('Adicione uma foto da peça.')
    let photo = image
    try {
      setSaving(true)
      photo = await uploadPhoto(image)
    } catch {
      setSaving(false)
      return setError('Não foi possível enviar a foto. Verifique a internet e tente de novo.')
    }
    setSaving(false)
    const ok = catalogRepo.saveReady({
      id: p?.id ?? catalogRepo.newReadyId(),
      name: f.name.trim(),
      modelId: f.modelId,
      image: photo,
      description: f.description.trim(),
      color: f.color.trim() || 'Sob consulta',
      decoration: f.decoration.trim() || 'Bordado artesanal',
      price,
      stock: SIZES.filter((s) => f.stock[s] > 0 || p?.stock.some((x) => x.size === s)).map((s) => ({ size: s, qty: Math.max(0, Math.round(f.stock[s] || 0)) })),
    })
    if (!ok) return setError('O navegador ficou sem espaço para salvar. Use uma foto menor ou remova peças antigas.')
    flash(isNew ? `${f.name.trim()} adicionada à pronta-entrega` : 'Alterações salvas')
    onClose()
  }

  return (
    <Drawer
      title={isNew ? 'Nova peça pronta' : 'Editar peça pronta'}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="btn-ghost flex-1 px-4">Cancelar</button>
          <button onClick={save} disabled={saving} className="btn-primary flex-1 px-4">{saving ? 'Enviando foto…' : isNew ? 'Adicionar peça' : 'Salvar alterações'}</button>
        </>
      }
    >
      <PhotoField value={f.image} onChange={(v) => set('image', v)} setError={setError} />
      <Field id="r-name" label="Nome">
        <input id="r-name" className="field" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Gota de Cristal rosé" />
      </Field>
      <Field id="r-model" label="Modelo de origem">
        <select id="r-model" className="field" value={f.modelId} onChange={(e) => set('modelId', e.target.value)}>
          {models.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </Field>
      <Field id="r-desc" label="Descrição">
        <input id="r-desc" className="field" value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Ex.: Gotas lapidadas e corrente de pontos de luz." />
      </Field>
      <div className="grid grid-cols-2 gap-5">
        <Field id="r-color" label="Cor">
          <input id="r-color" className="field" value={f.color} onChange={(e) => set('color', e.target.value)} placeholder="Rosa chá" />
        </Field>
        <Field id="r-deco" label="Decoração">
          <input id="r-deco" className="field" value={f.decoration} onChange={(e) => set('decoration', e.target.value)} placeholder="Cristais + strass" />
        </Field>
      </div>
      <Field id="r-price" label="Preço (R$)">
        <input id="r-price" inputMode="decimal" className="field max-w-[160px]" value={f.price} onChange={(e) => set('price', e.target.value)} placeholder="89,90" />
      </Field>
      <div>
        <span className="label">Estoque por numeração</span>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {SIZES.map((s) => (
            <label key={s} className="flex flex-col items-center gap-1 border border-linen py-2 focus-within:border-espresso">
              <span className="text-[12px] text-mocha">{s}</span>
              <input
                type="number"
                min={0}
                max={99}
                inputMode="numeric"
                aria-label={`Estoque do número ${s}`}
                value={f.stock[s]}
                onChange={(e) => set('stock', { ...f.stock, [s]: Number(e.target.value) })}
                className="w-12 border-0 bg-transparent p-0 text-center text-[16px] text-ink focus:outline-none focus:ring-0"
              />
            </label>
          ))}
        </div>
      </div>
      {error && <p role="alert" className="border-l-2 border-red-700/60 bg-red-50 px-3 py-2 text-[13px] text-red-800">{error}</p>}
    </Drawer>
  )
}
