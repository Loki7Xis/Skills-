import { ImagePlus, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BASE_MODELS, collections, models } from '../../data/models'
import { readyProducts } from '../../data/catalog'
import { baseColors, materials, sizeLabel, SIZES, stoneColors, strapColors } from '../../data/options'
import { OPT_IMG, optImg, PhotoChoices } from '../../components/PhotoChoices'
import { BASE_CABEDAIS, CABEDAIS, getCabedal, type Cabedal } from '../../montage/cabedais'
import { ornamentImage } from '../../montage/engine'
import { applyMontage, CHAINS as MCHAINS, FINISHES, MAX_SIDE, ORNAMENTS, presetFor, SHAPES, STONES, toggleOrnament } from '../../montage/options'
import { catalogRepo, optionPhoto, readPhoto, uploadPhoto, useCatalog } from '../../lib/catalog'
import { money, startingPrice } from '../../lib/pricing'
import { isMaterialOn, isModelOn, settingsRepo, useSettings } from '../../lib/settings'
import type { MontageChoice, ReadyProduct, SandalModel } from '../../types'

import { AdminTitle } from './shared'

type Tab = 'modelos' | 'cabedais' | 'pronta' | 'materiais' | 'fotos'

export default function Products() {
  useCatalog()
  const settings = useSettings()
  const [tab, setTab] = useState<Tab>('modelos')
  const [editModel, setEditModel] = useState<SandalModel | 'novo' | null>(null)
  const [editReady, setEditReady] = useState<ReadyProduct | 'novo' | null>(null)
  const [editCab, setEditCab] = useState<Cabedal | 'novo' | null>(null)
  const [toast, setToast] = useState('')
  const flash = (t: string) => {
    setToast(t)
    window.setTimeout(() => setToast(''), 2600)
  }

  const counts = { modelos: models.length, cabedais: CABEDAIS.length, pronta: readyProducts.length, materiais: materials.filter((m) => isMaterialOn(settings, m.id)).length, fotos: PHOTO_GROUPS.reduce((a, g) => a + g.items.length, 0) }

  return (
    <div className="animate-fade-in">
      <AdminTitle eyebrow="Produtos" title="Catálogo da loja">
        {tab === 'modelos' && (
          <button onClick={() => setEditModel('novo')} className="btn-primary px-5 py-2.5">
            <Plus className="h-4 w-4" /> Novo modelo
          </button>
        )}
        {tab === 'cabedais' && (
          <button onClick={() => setEditCab('novo')} className="btn-primary px-5 py-2.5">
            <Plus className="h-4 w-4" /> Novo cabedal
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
            ['cabedais', 'Cabedais'],
            ['pronta', 'Pronta-entrega'],
            ['materiais', 'Materiais'],
            ['fotos', 'Fotos das opções'],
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
      {tab === 'cabedais' && <CabedalList onEdit={setEditCab} flash={flash} />}
      {tab === 'fotos' && <OptionPhotos flash={flash} />}

      {editModel && <ModelEditor model={editModel} onClose={() => setEditModel(null)} flash={flash} />}
      {editCab && <CabedalEditor cabedal={editCab} onClose={() => setEditCab(null)} flash={flash} />}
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
                {collections[m.collection]}, a partir de {money(startingPrice(m.id))}, tam. {m.sizes.filter((x) => x.available).map((x) => sizeLabel(x.size)).join(', ') || 'nenhum'}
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
                  {money(p.price)}, {p.stock.filter((s) => s.qty > 0).map((s) => `${sizeLabel(s.size)} (${s.qty})`).join(', ') || 'sem estoque'}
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

function PhotoField({ value, onChange, setError, hint = 'Foto de cima, com a sandália inteira, fica melhor.' }: { value: string; onChange: (v: string) => void; setError: (e: string) => void; hint?: string }) {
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
          <span className="mt-1 block text-[11.5px] text-taupe">{hint}</span>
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
  // composição da montagem com fotos (rascunho)
  const [look, setLook] = useState(() => ({
    defaults: { ...start.defaults },
    materials: [...start.materials],
    montage: presetFor(start.id),
  }))
  const mt = look.montage
  const setMt = (patch: Partial<MontageChoice>) => setLook((l) => ({ ...l, montage: { ...l.montage, ...patch } }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))
  const setDef = (patch: Partial<SandalModel['defaults']>) => setLook((l) => ({ ...l, defaults: { ...l.defaults, ...patch } }))

  const pickTemplate = (id: string) => {
    setTpl(id)
    const m = models.find((x) => x.id === id)
    if (m) setLook({ defaults: { ...m.defaults }, materials: [...m.materials], montage: presetFor(m.id) })
  }

  const draft: SandalModel = useMemo(() => {
    const cfg = applyMontage({ modelId: start.id, ...look.defaults }, look.montage)
    return {
      ...start,
      id: base?.id ?? '__rascunho',
      // materiais oferecidos = os escolhidos + os que a composição usa
      materials: [...new Set([...look.materials, ...cfg.materials])],
      defaults: { ...look.defaults, materials: cfg.materials, style: cfg.style, position: cfg.position },
      montage: look.montage,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look])
  const cab = getCabedal(mt.cabedal)
  const photo = f.image || start.images[0] || ''

  const save = async () => {
    const price = Number(f.basePrice.replace(/\./g, '').replace(',', '.'))
    if (!f.name.trim()) return setError('Dê um nome ao modelo.')
    if (!price || price <= 0) return setError('Informe o preço-base, por exemplo 59,90.')
    if (!f.sizes.length) return setError('Marque pelo menos um tamanho disponível.')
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
      defaults: draft.defaults,
      materials: draft.materials,
      montage: draft.montage,
    }
    const ok = isNew ? catalogRepo.createModel(tpl, data) !== null : catalogRepo.saveModel(base!.id, data)
    if (!ok) return setError('O navegador ficou sem espaço para salvar. Use uma foto menor ou remova peças antigas.')
    flash(isNew ? `${data.name} adicionado ao catálogo` : 'Alterações salvas')
    onClose()
  }

  const basePriceNum = Number(f.basePrice.replace(/\./g, '').replace(',', '.')) || 0
  const extras =
    draft.defaults.materials.reduce((t, id) => t + (materials.find((m) => m.id === id)?.price ?? 0), 0) + (draft.defaults.position === 'tira-inteira' ? 10 : 0)
  const finalHint = basePriceNum ? `Com as peças montadas, a cliente vê ${money(basePriceNum + extras)} (base + ${money(extras)} em materiais).` : undefined

  return (
    <Drawer
      title={isNew ? 'Novo modelo' : 'Editar modelo'}
      onClose={onClose}
      aside={
        <>
          {photo ? <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="absolute inset-0 grid place-items-center text-[13px] text-mocha">Envie a foto do modelo</span>}
          {cab && (
            <figure className="absolute bottom-12 left-4 w-[28%] max-w-[150px] bg-ivory p-1.5 shadow-lift">
              <img src={cab.img} alt="" className="aspect-[4/5] w-full object-cover" />
              <figcaption className="pt-1 font-serif text-[12.5px] leading-tight text-ink">Cabedal {cab.name}</figcaption>
            </figure>
          )}
          <p className="pointer-events-none absolute bottom-3 left-4 right-4 bg-ivory/85 px-2 py-1 text-[12px] text-mocha">Foto do modelo, como a cliente vê no personalizador.</p>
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
        <span className="label">Tamanhos disponíveis</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((s) => {
            const on = f.sizes.includes(s)
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => set('sizes', on ? f.sizes.filter((x) => x !== s) : [...f.sizes, s].sort())}
                className={`h-10 rounded-md border px-3 text-[14px] transition ${on ? 'border-espresso bg-espresso text-ivory' : 'border-linen text-mocha hover:border-espresso'}`}
              >
                {sizeLabel(s)} BR
              </button>
            )
          })}
        </div>
      </div>

      <section className="space-y-5 border-t border-sand pt-6">
        <div>
          <h3 className="text-[24px]">Montagem da sandália</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-mocha">Marque como a peça é feita. É assim que o modelo abre para a cliente, que ainda pode trocar tudo no personalizador.</p>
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
        <div>
          <span className="label">Formato</span>
          <div className="mt-2"><PhotoChoices compact options={SHAPES.map((o) => ({ ...o, img: optImg('formato-' + o.id) }))} value={mt.formato} onChange={(v) => setMt({ formato: v })} /></div>
        </div>
        <div>
          <span className="label">Estampa da sola</span>
          <div className="mt-2">
            <PhotoChoices
              compact
              options={[
                { id: 'lisa' as const, name: 'Lisa', img: optImg('sola-lisa') },
                { id: 'estrelas' as const, name: 'Brilho e estrelas', img: optImg('sola-estrelas') },
              ]}
              value={mt.sola}
              onChange={(v) => setMt({ sola: v })}
            />
          </div>
        </div>
        <div>
          <span className="label">Acabamento das tiras</span>
          <div className="mt-2"><PhotoChoices compact options={FINISHES.map((o) => ({ ...o, img: optImg('acab-' + o.id) }))} value={mt.acab} onChange={(v) => setMt({ acab: v })} /></div>
        </div>
        <div>
          <span className="label">Cabedal pronto</span>
          <p className="mt-1 text-[12px] text-taupe">Com um cabedal, pedras, enfeites e corrente não se aplicam.</p>
          <div className="mt-2">
            <PhotoChoices
              compact
              tall
              options={[{ id: '', name: 'Sem cabedal' }, ...CABEDAIS]}
              value={mt.cabedal ?? ''}
              onChange={(v) => setMt({ cabedal: v || undefined })}
            />
          </div>
        </div>
        {!cab && (
          <div>
            <span className="label">Pedras nas tiras</span>
            <div className="mt-2"><PhotoChoices compact options={STONES.map((o) => ({ ...o, img: optImg('pedras-' + o.id) }))} value={mt.pedras} onChange={(v) => setMt({ pedras: v })} /></div>
          </div>
        )}
        {!cab && mt.pedras !== 'liso' && (
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ['Só na tira de fora', mt.lado === 'uma', (v: boolean) => setMt({ lado: v ? 'uma' : 'duas' })],
              ...(STONES.find((x) => x.id === mt.pedras)?.pattern ? [] : [['Intercalar com trios de cristais', mt.mix, (v: boolean) => setMt({ mix: v })]]),
              ['Degradê (maiores na ponta)', mt.grad, (v: boolean) => setMt({ grad: v })],
              ['Pedra de destaque na ponta', mt.ponta, (v: boolean) => setMt({ ponta: v })],
            ].map(([label, on, fn]) => (
              <label key={label as string} className="flex items-center gap-3 border border-sand bg-white px-3 py-2.5 text-[13px] text-espresso">
                <input type="checkbox" checked={on as boolean} onChange={(e) => (fn as (v: boolean) => void)(e.target.checked)} className="h-5 w-5 accent-[#1E1B18]" />
                {label as string}
              </label>
            ))}
          </div>
        )}
        {!cab && (
          <>
        <div>
          <span className="label">Enfeites (até {MAX_SIDE} na lateral e 1 no centro)</span>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {ORNAMENTS.map((o) => {
              const on = mt.enfeites.includes(o.id)
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setMt({ enfeites: toggleOrnament(mt.enfeites, o.id) })}
                  className={`flex flex-col items-center gap-1 border px-1 py-1.5 text-center text-[10.5px] leading-tight transition ${on ? 'border-espresso bg-white text-ink' : 'border-sand text-mocha hover:border-taupe'}`}
                >
                  <img src={ornamentImage(o.id)} alt="" loading="lazy" className="h-10 w-10 object-contain" />
                  {o.name}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <span className="label">Corrente entre as tiras</span>
          <div className="mt-2"><PhotoChoices compact options={MCHAINS.map((o) => ({ ...o, img: optImg('corrente-' + o.id) }))} value={mt.corrente} onChange={(v) => setMt({ corrente: v })} /></div>
        </div>
          </>
        )}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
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
        <span className="label">Estoque por tamanho</span>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {SIZES.map((s) => (
            <label key={s} className="flex flex-col items-center gap-1 border border-linen py-2 focus-within:border-espresso">
              <span className="text-[12px] text-mocha">{sizeLabel(s)}</span>
              <input
                type="number"
                min={0}
                max={99}
                inputMode="numeric"
                aria-label={`Estoque do tamanho ${sizeLabel(s)}`}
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

// ——— cabedais ———

function CabedalList({ onEdit, flash }: { onEdit: (c: Cabedal) => void; flash: (t: string) => void }) {
  const removedBase = BASE_CABEDAIS.filter((b) => !CABEDAIS.some((c) => c.id === b.id)).length
  return (
    <section className="border border-sand bg-white">
      <p className="border-b border-sand px-5 py-3 text-[12.5px] text-mocha">
        Peças inteiras que a cliente escolhe na etapa “Cabedal” do personalizador. O valor do cabedal é somado à base do modelo.
      </p>
      {!CABEDAIS.length && <p className="px-5 py-12 text-center text-[14px] text-mocha">Nenhum cabedal. Cadastre o primeiro em “Novo cabedal”.</p>}
      <ul className="divide-y divide-sand">
        {CABEDAIS.map((c) => (
          <li key={c.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
            <img src={c.img} alt="" className="h-16 w-12 shrink-0 bg-cream object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] text-ink">{c.name}</p>
              <p className="truncate text-[12px] text-mocha">
                {c.tipo === 'centro' ? 'Peça frontal' : 'Duas tiras'}, +{money(c.price)}, {c.hint}
              </p>
            </div>
            <button onClick={() => onEdit(c)} aria-label={`Editar ${c.name}`} className="grid h-9 w-9 place-items-center rounded-full text-mocha hover:bg-cream hover:text-ink">
              <Pencil className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <ConfirmRemove
              label={c.name}
              onConfirm={() => {
                catalogRepo.removeCabedal(c.id)
                flash(`${c.name} removido dos cabedais`)
              }}
            />
          </li>
        ))}
      </ul>
      {removedBase > 0 && (
        <button
          onClick={() => {
            catalogRepo.restoreCabedais()
            flash('Cabedais originais restaurados')
          }}
          className="flex w-full items-center justify-center gap-2 border-t border-sand py-3 text-[12.5px] text-mocha hover:bg-cream hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restaurar {removedBase} {removedBase === 1 ? 'cabedal original removido' : 'cabedais originais removidos'}
        </button>
      )}
    </section>
  )
}

function CabedalEditor({ cabedal, onClose, flash }: { cabedal: Cabedal | 'novo'; onClose: () => void; flash: (t: string) => void }) {
  const isNew = cabedal === 'novo'
  const c = isNew ? null : cabedal
  const [f, setF] = useState({
    name: c?.name ?? '',
    hint: c?.hint ?? '',
    tipo: c?.tipo ?? ('tiras' as Cabedal['tipo']),
    price: c ? String(c.price).replace('.', ',') : '',
    image: c?.img ?? '',
    materials: c?.materials ?? ([] as Cabedal['materials']),
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))

  const save = async () => {
    const price = Number(f.price.replace(/\./g, '').replace(',', '.'))
    if (!f.name.trim()) return setError('Dê um nome ao cabedal.')
    if (!(price >= 0) || f.price.trim() === '') return setError('Informe o valor do cabedal, por exemplo 40,00.')
    if (!f.image) return setError('Adicione uma foto do cabedal.')
    let photo = f.image
    try {
      setSaving(true)
      photo = await uploadPhoto(f.image)
    } catch {
      setSaving(false)
      return setError('Não foi possível enviar a foto. Verifique a internet e tente de novo.')
    }
    setSaving(false)
    const ok = catalogRepo.saveCabedal({
      id: c?.id ?? catalogRepo.newCabedalId(f.name.trim()),
      name: f.name.trim(),
      hint: f.hint.trim() || (f.tipo === 'centro' ? 'Peça frontal' : 'Para as duas tiras'),
      img: photo,
      tipo: f.tipo,
      materials: f.materials,
      price,
    })
    if (!ok) return setError('O navegador ficou sem espaço para salvar. Use uma foto menor.')
    flash(isNew ? `${f.name.trim()} adicionado aos cabedais` : 'Alterações salvas')
    onClose()
  }

  return (
    <Drawer
      title={isNew ? 'Novo cabedal' : 'Editar cabedal'}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="btn-ghost flex-1 px-4">Cancelar</button>
          <button onClick={save} disabled={saving} className="btn-primary flex-1 px-4">{saving ? 'Enviando foto…' : isNew ? 'Adicionar cabedal' : 'Salvar alterações'}</button>
        </>
      }
    >
      <PhotoField value={f.image} onChange={(v) => set('image', v)} setError={setError} hint="Foto da peça inteira, bem iluminada, como as que já estão na loja." />
      <Field id="c-name" label="Nome">
        <input id="c-name" className="field" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Lótus Rubi" />
      </Field>
      <Field id="c-hint" label="Descrição curta">
        <input id="c-hint" className="field" value={f.hint} onChange={(e) => set('hint', e.target.value)} placeholder="Ex.: Gotas rubi e flor de lótus pink" />
      </Field>
      <div className="grid grid-cols-2 gap-5">
        <Field id="c-tipo" label="Onde vai">
          <select id="c-tipo" className="field" value={f.tipo} onChange={(e) => set('tipo', e.target.value as Cabedal['tipo'])}>
            <option value="tiras">Nas duas tiras</option>
            <option value="centro">Peça frontal</option>
          </select>
        </Field>
        <Field id="c-price" label="Valor do cabedal (R$)" hint="Somado à base do modelo.">
          <input id="c-price" inputMode="decimal" className="field" value={f.price} onChange={(e) => set('price', e.target.value)} placeholder="40,00" />
        </Field>
      </div>
      <div>
        <span className="label">Materiais da peça</span>
        <p className="mt-1 text-[11.5px] text-taupe">Se um material for desligado na aba Materiais, o cabedal some da loja até ele voltar.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {materials.map((m) => {
            const on = f.materials.includes(m.id)
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={on}
                onClick={() => set('materials', on ? f.materials.filter((x) => x !== m.id) : [...f.materials, m.id])}
                className={`rounded-full border px-3 py-1.5 text-[12.5px] transition ${on ? 'border-espresso bg-espresso text-ivory' : 'border-linen text-mocha hover:border-espresso'}`}
              >
                {m.name}
              </button>
            )
          })}
        </div>
      </div>
      {error && <p className="border-l-2 border-red-700/60 bg-red-50 px-3 py-2 text-[13px] text-red-800">{error}</p>}
    </Drawer>
  )
}

// ——— fotos das opções do personalizador ———

const PHOTO_GROUPS: { title: string; items: { key: string; name: string; fallback?: string }[] }[] = [
  { title: 'Formato', items: SHAPES.map((o) => ({ key: 'formato-' + o.id, name: o.name })) },
  { title: 'Estampa da sola', items: [{ key: 'sola-lisa', name: 'Lisa' }, { key: 'sola-estrelas', name: 'Brilho e estrelas' }] },
  { title: 'Acabamento das tiras', items: FINISHES.map((o) => ({ key: 'acab-' + o.id, name: o.name })) },
  { title: 'Pedras', items: STONES.map((o) => ({ key: 'pedras-' + o.id, name: o.name })) },
  { title: 'Enfeites', items: ORNAMENTS.map((o) => ({ key: 'enfeite-' + o.id, name: o.name, fallback: ornamentImage(o.id) })) },
  { title: 'Corrente', items: MCHAINS.map((o) => ({ key: 'corrente-' + o.id, name: o.name })) },
]

function OptionPhotos({ flash }: { flash: (t: string) => void }) {
  return (
    <section className="space-y-8">
      <p className="border border-sand bg-white px-5 py-3 text-[12.5px] leading-relaxed text-mocha">
        Troque a foto de cada opção do personalizador por uma foto sua: a peça de verdade, de perto e com fundo claro. Fotos quadradas ficam melhores. A troca aparece na loja na hora.
      </p>
      {PHOTO_GROUPS.map((g) => (
        <div key={g.title}>
          <h3 className="mb-3 text-[22px]">{g.title}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {g.items.map((it) => (
              <OptionPhotoCard key={it.key} item={it} flash={flash} />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

function OptionPhotoCard({ item, flash }: { item: { key: string; name: string; fallback?: string }; flash: (t: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const original = item.fallback ?? OPT_IMG[item.key]
  const current = optionPhoto(item.key, original)
  const custom = current !== original
  const take = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const url = await uploadPhoto(await readPhoto(file, 700))
      catalogRepo.setPhoto(item.key, url)
      flash(`Foto de “${item.name}” trocada`)
    } catch (e) {
      flash((e as Error).message || 'Não foi possível enviar a foto.')
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }
  return (
    <div className="border border-sand bg-white">
      <button type="button" onClick={() => input.current?.click()} className="group relative block aspect-square w-full overflow-hidden bg-cream" aria-label={`Trocar a foto de ${item.name}`}>
        {current && <img src={current} alt="" loading="lazy" className="h-full w-full object-cover" />}
        <span className="absolute inset-0 grid place-items-center bg-espresso/0 text-[12px] text-ivory opacity-0 transition group-hover:bg-espresso/45 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5"><ImagePlus className="h-4 w-4" strokeWidth={1.4} /> Trocar foto</span>
        </span>
        {busy && <span className="absolute inset-0 grid place-items-center bg-ivory/80 text-[12px] text-mocha">Enviando…</span>}
        {custom && !busy && <span className="absolute left-1.5 top-1.5 rounded-full bg-gold/90 px-2 py-0.5 text-[10px] text-ivory">sua foto</span>}
      </button>
      <div className="flex items-center justify-between gap-1 px-2 py-1.5">
        <span className="truncate text-[12px] text-ink">{item.name}</span>
        {custom && (
          <button type="button" onClick={() => { catalogRepo.setPhoto(item.key, null); flash(`“${item.name}” voltou à foto original`) }} className="shrink-0 text-[10.5px] text-mocha underline-offset-2 hover:text-ink hover:underline">
            Original
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => take(e.target.files?.[0])} />
    </div>
  )
}
