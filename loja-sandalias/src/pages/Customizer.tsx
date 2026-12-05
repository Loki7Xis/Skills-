import { useCatalog } from '../lib/catalog'
import { Check, ChevronLeft, ChevronRight, Dices, Eye, Minus, Plus, RotateCcw, ShoppingBag, Undo2, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ProductionNote, Swatch } from '../components/ui'
import { operation } from '../config/brand'
import { inspirations } from '../data/catalog'
import { collections, getModel, models } from '../data/models'
import { baseColors, findColor, materials, stoneColors, strapColors } from '../data/options'
import { money, priceBreakdown, priceOf } from '../lib/pricing'
import { isMaterialOn, isModelOn, useSettings } from '../lib/settings'
import { CABEDAIS, getCabedal } from '../montage/cabedais'
import { ornamentImage } from '../montage/engine'
import { applyMontage, CHAINS, FINISHES, getOrnament, MAX_SIDE, METALLIC, montageText, ORNAMENTS, presetFor, SHAPES, STONES, toggleOrnament } from '../montage/options'
import { cart } from '../store/cart'
import type { MontageChoice, SandalConfig, SandalModel } from '../types'

const STEPS = [
  { id: 'modelo', label: 'Modelo' },
  { id: 'numeracao', label: 'Numeração' },
  { id: 'base', label: 'Base' },
  { id: 'tiras', label: 'Tiras' },
  { id: 'cabedal', label: 'Cabedal' },
  { id: 'pedras', label: 'Pedras' },
  { id: 'enfeites', label: 'Enfeites' },
  { id: 'revisao', label: 'Revisão' },
] as const
type StepId = (typeof STEPS)[number]['id']

export default function Customizer() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const { modelId } = useParams()
  const model = modelId ? getModel(modelId) : undefined
  if (!model) return <ChooseModel />
  return <Editor key={model.id} model={model} />
}

function ChooseModel() {
  const settings = useSettings()
  const list = models.filter((m) => isModelOn(settings, m.id))
  return (
    <section className="container-lux py-14 lg:py-20">
      <p className="eyebrow">Etapa 1 de {STEPS.length} · Modelo</p>
      <h1 className="mt-4 text-[40px] leading-tight sm:text-[54px]">Escolha a base da sua criação</h1>
      <p className="mt-4 max-w-xl text-[15px] text-mocha">Cada modelo nasceu de uma peça real do ateliê. Escolha o que mais combina com você — depois personalize cada detalhe.</p>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {list.map((m, i) => (
          <Link key={m.id} to={`/personalizar/${m.id}`} className="group animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
            <div className="aspect-[4/5] overflow-hidden bg-cream">
              <img src={m.images[0]} alt={m.name} loading="lazy" className="img-hover h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-taupe">{collections[m.collection]}</p>
            <p className="mt-1 font-serif text-[21px] leading-tight text-ink">{m.name}</p>
            <p className="mt-1 text-[12.5px] text-mocha">{m.tagline}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-espresso underline decoration-gold/60 underline-offset-4">
              Personalizar <ChevronRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Editor({ model }: { model: SandalModel }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const settings = useSettings()
  const insp = inspirations.find((i) => i.id === params.get('insp'))
  const initial = useMemo<SandalConfig>(
    () => applyMontage({ modelId: model.id, ...model.defaults, ...(insp?.preset ?? {}) }, presetFor(model.id)),
    [model, insp],
  )
  const [config, setConfig] = useState<SandalConfig>(initial)
  const [history, setHistory] = useState<SandalConfig[]>([])
  const [step, setStep] = useState<StepId>('numeracao')
  const [qty, setQty] = useState(1)
  const [zoom, setZoom] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const panelTop = useRef<HTMLDivElement>(null)
  const chips = useRef<HTMLDivElement>(null)
  const m = config.montage ?? presetFor(model.id)
  const cab = getCabedal(m.cabedal)
  // com um cabedal pronto, as etapas de pedras e enfeites não se aplicam
  const steps = STEPS.filter((s) => !(cab && (s.id === 'pedras' || s.id === 'enfeites')))
  useEffect(() => {
    const el = chips.current?.querySelector<HTMLElement>('[data-active="true"]')
    const box = chips.current
    if (el && box) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [step])

  // materiais que a proprietária desligou somem das opções (e da composição atual)
  const on = (mat: string) => isMaterialOn(settings, mat as never)
  const stones = STONES.filter((s) => s.materials.every(on))
  const ornaments = ORNAMENTS.filter((o) => on(o.material))
  const cabedais = CABEDAIS.filter((c) => c.materials.every(on))
  useEffect(() => {
    setConfig((c) => {
      const cur = c.montage ?? presetFor(model.id)
      const pedras = STONES.find((s) => s.id === cur.pedras)?.materials.every(on) ? cur.pedras : 'liso'
      const enfeites = cur.enfeites.filter((e) => on(getOrnament(e)?.material ?? ''))
      const cabedal = getCabedal(cur.cabedal)?.materials.every(on) ? cur.cabedal : undefined
      if (pedras === cur.pedras && enfeites.length === cur.enfeites.length && cabedal === cur.cabedal) return c
      return applyMontage(c, { ...cur, pedras, enfeites, cabedal })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings])

  const commit = (next: SandalConfig) => {
    setError('')
    setHistory((h) => [...h.slice(-29), config])
    setConfig(next)
  }
  const set = <K extends keyof SandalConfig>(k: K, v: SandalConfig[K]) => commit({ ...config, [k]: v })
  const setM = (patch: Partial<MontageChoice>) => commit(applyMontage(config, { ...m, ...patch }))
  const undo = () => {
    const prev = history[history.length - 1]
    if (!prev) return
    setHistory((h) => h.slice(0, -1))
    setConfig(prev)
  }
  const surprise = () => {
    const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
    const side = ornaments.filter((o) => o.place === 'lado')
    const n = pick([0, 1, 1, 2])
    let enf: string[] = []
    for (let i = 0; i < n; i++) enf = toggleOrnament(enf, pick(side).id)
    if (Math.random() < 0.2) enf = toggleOrnament(enf, pick(ornaments.filter((o) => o.place !== 'lado')).id)
    const strap = pick(strapColors)
    commit(
      applyMontage(
        { ...config, baseColor: pick(baseColors).id, strapColor: strap.id },
        {
          ...m,
          acab: pick(['cetim', 'strass', 'cetim'] as const),
          pedras: pick(stones).id,
          mix: Math.random() < 0.4,
          grad: Math.random() < 0.25,
          ponta: Math.random() < 0.35,
          lado: Math.random() < 0.2 ? 'uma' : 'duas',
          sola: Math.random() < 0.15 ? 'estrelas' : 'lisa',
          corrente: pick(['nenhuma', 'nenhuma', 'coracao', 'sereia', 'gotinhas'] as const),
          enfeites: enf,
          cabedal: cabedais.length && Math.random() < 0.35 ? pick(cabedais).id : undefined,
        },
      ),
    )
    setNotice('Combinação sorteada. Toque em “Desfazer” para voltar.')
  }
  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(t)
  }, [notice])

  const idx = Math.max(0, steps.findIndex((s) => s.id === step))
  const unit = priceOf(config)

  const go = (to: StepId) => {
    setStep(to)
    setError('')
    if (window.innerWidth < 1024) panelTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else panelTop.current?.scrollTo?.({ top: 0 })
  }
  const next = () => {
    if (step === 'numeracao' && !config.size) {
      setError('Escolha a numeração para continuar.')
      return
    }
    if (idx < steps.length - 1) go(steps[idx + 1].id)
  }
  const back = () => (idx > 0 ? go(steps[idx - 1].id) : navigate('/personalizar'))

  const addToCart = () => {
    if (!config.size) {
      setError('Escolha a numeração antes de adicionar à sacola.')
      go('numeracao')
      return
    }
    cart.add({ type: 'personalizada', config: { ...config }, unitPrice: unit, qty })
  }

  return (
    <div className="lg:grid lg:h-[calc(100vh-106px)] lg:grid-cols-[minmax(0,1fr)_460px] lg:overflow-hidden">
      {/* VISUALIZAÇÃO: foto do modelo, fixa; o que muda aparece na foto de cada opção */}
      <div className="sticky top-[60px] z-20 h-[44svh] min-h-[280px] overflow-hidden border-b border-sand bg-cream lg:relative lg:top-0 lg:h-full lg:border-b-0 lg:border-r">
        <div className={`absolute inset-0 transition-transform duration-500 ease-out ${zoom ? 'scale-[1.8]' : ''}`}>
          <img src={model.images[0]} alt={model.name} className="h-full w-full object-cover" />
        </div>

        {cab && (
          <figure key={cab.id} className="animate-fade-in absolute bottom-3 left-3 z-10 w-[26%] max-w-[120px] sm:w-[30%] sm:max-w-[170px] bg-ivory p-1.5 shadow-lift sm:bottom-5 sm:left-5">
            <img src={cab.img} alt={`Cabedal ${cab.name}`} className="aspect-[4/5] w-full object-cover" />
            <figcaption className="px-0.5 pt-1 text-[10px] uppercase leading-tight tracking-[0.12em] text-mocha">
              Cabedal <span className="block font-serif text-[13px] normal-case tracking-normal text-ink">{cab.name}</span>
            </figcaption>
          </figure>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/35 to-transparent p-3 sm:p-5">
          <div className="pointer-events-auto hidden min-w-0 sm:block">
            <p className="eyebrow text-ivory/85">{collections[model.collection]}</p>
            <p className="font-serif text-[28px] leading-tight text-ivory">{model.name}</p>
          </div>
          <div className="pointer-events-auto ml-auto flex gap-1.5">
            <ToolButton onClick={undo} disabled={!history.length} label="Desfazer">
              <Undo2 className="h-4 w-4" strokeWidth={1.4} />
            </ToolButton>
            <ToolButton onClick={surprise} label="Surpreenda-me">
              <Dices className="h-4 w-4" strokeWidth={1.4} />
            </ToolButton>
            <ToolButton onClick={() => setZoom((z) => !z)} active={zoom} label={zoom ? 'Ver inteira' : 'Ver de perto'}>
              {zoom ? <ZoomOut className="h-4 w-4" strokeWidth={1.4} /> : <ZoomIn className="h-4 w-4" strokeWidth={1.4} />}
            </ToolButton>
          </div>
        </div>
        {notice && (
          <p role="status" className="animate-fade-in absolute inset-x-3 bottom-3 z-10 mx-auto max-w-sm rounded-full bg-espresso/90 px-4 py-2 text-center text-[12px] text-ivory">
            {notice}
          </p>
        )}
        <p className="pointer-events-none absolute bottom-3 right-3 hidden bg-ivory/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-mocha sm:block">
          Foto do modelo · cada opção tem a sua foto
        </p>
      </div>

      {/* PAINEL */}
      <div ref={panelTop} className="flex scroll-mt-[calc(44svh+60px)] flex-col bg-ivory lg:h-full lg:overflow-y-auto">
        <div className="border-b border-sand px-4 pb-4 pt-5 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">
                Etapa {idx + 1} de {steps.length}
              </p>
              <h1 className="mt-1 text-[30px] leading-tight">{steps[idx].label}</h1>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.16em] text-taupe">Valor</p>
              <p key={unit} className="animate-fade-in font-serif text-[28px] leading-tight text-ink">{money(unit)}</p>
            </div>
          </div>
          <div ref={chips} className="no-scrollbar relative -mx-4 mt-4 flex gap-1 overflow-x-auto px-4 sm:-mx-8 sm:px-8">
            {steps.map((s, i) => (
              <button
                key={s.id}
                data-active={s.id === step}
                onClick={() => (s.id === 'modelo' || i <= idx || config.size ? go(s.id) : setError('Escolha a numeração primeiro.'))}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] transition ${
                  s.id === step ? 'bg-espresso text-ivory' : i < idx ? 'text-espresso hover:bg-cream' : 'text-taupe hover:bg-cream'
                }`}
              >
                {i < idx ? <Check className="h-3 w-3" /> : <span className="tabular-nums">{i + 1}</span>}
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div key={step} className="animate-slide-up flex-1 px-4 py-7 sm:px-8">
          {step === 'modelo' && <StepModel model={model} />}
          {step === 'numeracao' && <StepSize model={model} value={config.size} onChange={(v) => set('size', v)} />}
          {step === 'base' && (
            <div className="space-y-9">
              <Group title="Formato">
                <PhotoChoices options={SHAPES.map((o) => ({ ...o, img: OPT_IMG['formato-' + o.id] }))} value={m.formato} onChange={(v) => setM({ formato: v })} />
              </Group>
              <Group title="Cor da base" note={findColor(baseColors, config.baseColor).name}>
                <StepColors options={baseColors} value={config.baseColor} onChange={(v) => set('baseColor', v)} />
              </Group>
              <Group title="Estampa da sola">
                <PhotoChoices
                  options={[
                    { id: 'lisa', name: 'Lisa', hint: 'Só a cor', img: OPT_IMG['sola-lisa'] },
                    { id: 'estrelas', name: 'Brilho e estrelas', hint: 'Como a Coração de Pérolas', img: OPT_IMG['sola-estrelas'] },
                  ]}
                  value={m.sola}
                  onChange={(v) => setM({ sola: v as MontageChoice['sola'] })}
                />
              </Group>
            </div>
          )}
          {step === 'tiras' && (
            <div className="space-y-9">
              <Group title="Cor das tiras" note={findColor(strapColors, config.strapColor).name + (METALLIC.has(config.strapColor) ? ' · metalizada' : '')}>
                <StepColors options={strapColors} value={config.strapColor} onChange={(v) => set('strapColor', v)} />
              </Group>
              <Group title="Acabamento">
                <PhotoChoices options={FINISHES.map((o) => ({ ...o, img: OPT_IMG['acab-' + o.id] }))} value={m.acab} onChange={(v) => setM({ acab: v })} />
              </Group>
            </div>
          )}
          {step === 'cabedal' && (
            <div className="space-y-8">
              <p className="-mt-1 text-[13.5px] leading-relaxed text-mocha">
                Escolha um cabedal pronto do ateliê, costurado à mão sobre as tiras, ou monte o seu com pedras e enfeites nas próximas etapas.
              </p>
              <button
                type="button"
                aria-pressed={!cab}
                onClick={() => setM({ cabedal: undefined })}
                className={`flex w-full items-center gap-4 border px-4 py-3.5 text-left transition ${!cab ? 'border-espresso bg-white' : 'border-sand hover:border-taupe'}`}
              >
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${!cab ? 'border-espresso' : 'border-linen'}`}>
                  {!cab && <span className="h-2.5 w-2.5 rounded-full bg-espresso" />}
                </span>
                <span className="flex-1">
                  <span className="block font-serif text-[19px] leading-tight text-ink">Montar do meu jeito</span>
                  <span className="mt-0.5 block text-[12px] text-mocha">Escolher pedras, enfeites e corrente uma a uma</span>
                </span>
              </button>
              <Group title="Cabedais para as duas tiras">
                <PhotoChoices tall options={cabedais.filter((c) => c.tipo === 'tiras')} value={m.cabedal ?? ''} onChange={(v) => setM({ cabedal: v })} />
              </Group>
              <Group title="Peças frontais" note="sobre o encontro das tiras">
                <PhotoChoices tall options={cabedais.filter((c) => c.tipo === 'centro')} value={m.cabedal ?? ''} onChange={(v) => setM({ cabedal: v })} />
              </Group>
              {cab && (
                <button type="button" onClick={() => setM({ cabedal: undefined })} className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mocha hover:text-ink">
                  <X className="h-3.5 w-3.5" /> Tirar o cabedal e montar do meu jeito
                </button>
              )}
            </div>
          )}
          {step === 'pedras' && (
            <div className="space-y-9">
              <Group title="Pedras nas tiras">
                <PhotoChoices options={stones.map((o) => ({ ...o, img: OPT_IMG['pedras-' + o.id] }))} value={m.pedras} onChange={(v) => setM({ pedras: v })} />
              </Group>
              {STONES.find((s) => s.id === m.pedras)?.tint && (
                <Group title="Cor das pedras" note={findColor(stoneColors, config.stoneColor).name}>
                  <StepColors options={stoneColors} value={config.stoneColor} onChange={(v) => set('stoneColor', v)} />
                </Group>
              )}
              {m.pedras !== 'liso' && (
                <Group title="Ajustes">
                  <div className="grid gap-2">
                    <Toggle label="Nas duas tiras" off="Só na tira de fora" value={m.lado === 'duas'} onChange={(v) => setM({ lado: v ? 'duas' : 'uma' })} />
                    {!STONES.find((s) => s.id === m.pedras)?.pattern && (
                      <Toggle label="Intercalar com trios de cristais pequenos" value={m.mix} onChange={(v) => setM({ mix: v })} />
                    )}
                    <Toggle label="Degradê: menores no dedo, maiores na ponta" value={m.grad} onChange={(v) => setM({ grad: v })} />
                    <Toggle
                      label="Pedra de destaque na ponta do V"
                      value={m.ponta}
                      disabled={m.enfeites.some((e) => getOrnament(e)?.place !== 'lado')}
                      hint="Indisponível com coração ou placa no centro"
                      onChange={(v) => setM({ ponta: v })}
                    />
                  </div>
                </Group>
              )}
            </div>
          )}
          {step === 'enfeites' && (
            <div className="space-y-9">
              <Group title="Enfeites" note={m.enfeites.length ? `${m.enfeites.length} escolhido${m.enfeites.length > 1 ? 's' : ''}` : 'nenhum'}>
                <p className="-mt-1 mb-4 text-[13px] text-mocha">
                  Toque para pôr ou tirar. Até {MAX_SIDE} na lateral, mais um no centro (coração ou placa). Eles se arrumam sozinhos na sandália.
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {ornaments.map((o) => {
                    const active = m.enfeites.includes(o.id)
                    return (
                      <button
                        key={o.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setM({ enfeites: toggleOrnament(m.enfeites, o.id) })}
                        className={`relative flex flex-col items-center gap-1.5 border px-1.5 pb-2 pt-2.5 text-center text-[11.5px] leading-tight transition ${
                          active ? 'border-espresso bg-white' : 'border-sand hover:border-taupe'
                        }`}
                      >
                        {active && (
                          <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-espresso text-ivory">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                        <img src={ornamentImage(o.id)} alt="" loading="lazy" className="h-14 w-14 object-contain" />
                        <span className="text-ink">{o.name}</span>
                        {o.place !== 'lado' && <span className="text-[10px] uppercase tracking-[0.12em] text-taupe">centro</span>}
                      </button>
                    )
                  })}
                </div>
                {m.enfeites.length > 0 && (
                  <button type="button" onClick={() => setM({ enfeites: [] })} className="mt-3 text-[11px] uppercase tracking-[0.14em] text-mocha underline-offset-4 hover:text-ink hover:underline">
                    Tirar todos os enfeites
                  </button>
                )}
              </Group>
              <Group title="Corrente entre as tiras">
                <PhotoChoices options={CHAINS.map((o) => ({ ...o, img: OPT_IMG['corrente-' + o.id] }))} value={m.corrente} onChange={(v) => setM({ corrente: v })} />
              </Group>
            </div>
          )}
          {step === 'revisao' && <StepReview config={config} model={model} qty={qty} setQty={setQty} setNotes={(v) => set('notes', v)} onEdit={go} />}

          {error && <p className="mt-5 border-l-2 border-red-700/60 bg-red-50 px-3 py-2 text-[13px] text-red-800">{error}</p>}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-sand pt-5">
            <button
              onClick={() => commit(applyMontage({ modelId: model.id, ...model.defaults, size: config.size }, presetFor(model.id)))}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mocha hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.4} /> Composição original
            </button>
            <ProductionNoteMini />
          </div>
        </div>

        {/* CTA */}
        <div className="sticky bottom-0 z-10 border-t border-sand bg-ivory/95 px-4 py-3 backdrop-blur sm:px-8 sm:py-4">
          <div className="flex items-center gap-2">
            <button onClick={back} className="btn-ghost px-4" aria-label="Voltar">
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Voltar</span>
            </button>
            {step === 'revisao' ? (
              <button onClick={addToCart} className="btn-primary flex-1">
                <ShoppingBag className="h-4 w-4" strokeWidth={1.4} /> Adicionar · {money(unit * qty)}
              </button>
            ) : (
              <button onClick={next} className="btn-primary flex-1">
                Continuar <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
          {step !== 'revisao' && config.size && (
            <button onClick={() => go('revisao')} className="mx-auto mt-2 block text-[10.5px] uppercase tracking-[0.16em] text-mocha underline-offset-4 hover:underline">
              Ir direto para a revisão
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductionNoteMini() {
  return <span className="hidden text-[11px] text-mocha sm:inline">Até {operation.productionDays} dias de produção</span>
}

function ToolButton({ children, onClick, active, disabled, label }: { children: React.ReactNode; onClick: () => void; active?: boolean; disabled?: boolean; label: string }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`grid h-10 w-10 place-items-center rounded-full border shadow-soft backdrop-blur transition disabled:cursor-not-allowed disabled:opacity-35 ${
        active ? 'border-espresso bg-espresso text-ivory' : 'border-sand bg-ivory/90 text-espresso hover:border-espresso'
      }`}
    >
      {children}
    </button>
  )
}

function Group({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-4 flex items-baseline gap-2">
        <span className="font-serif text-[21px] text-ink">{title}</span>
        {note && <span className="text-[12.5px] text-mocha">{note}</span>}
      </p>
      {children}
    </section>
  )
}

// foto de cada opção, feitas com as peças do ateliê (tools/montagem/opcoes); caminhos por extenso para o HTML único
const OPT_IMG: Record<string, string> = {
  'formato-chinelo': 'img/opcoes/formato-chinelo.jpg',
  'formato-sandalia': 'img/opcoes/formato-sandalia.jpg',
  'sola-lisa': 'img/opcoes/sola-lisa.jpg',
  'sola-estrelas': 'img/opcoes/sola-estrelas.jpg',
  'acab-liso': 'img/opcoes/acab-liso.jpg',
  'acab-cetim': 'img/opcoes/acab-cetim.jpg',
  'acab-strass': 'img/opcoes/acab-strass.jpg',
  'pedras-liso': 'img/opcoes/pedras-liso.jpg',
  'pedras-cristais': 'img/opcoes/pedras-cristais.jpg',
  'pedras-gota-cristal': 'img/opcoes/pedras-gota-cristal.jpg',
  'pedras-jardim': 'img/opcoes/pedras-jardim.jpg',
  'pedras-gota-rosa': 'img/opcoes/pedras-gota-rosa.jpg',
  'pedras-gotas-mix': 'img/opcoes/pedras-gotas-mix.jpg',
  'pedras-pedras': 'img/opcoes/pedras-pedras.jpg',
  'pedras-espiga-rosa': 'img/opcoes/pedras-espiga-rosa.jpg',
  'pedras-espiga-branca': 'img/opcoes/pedras-espiga-branca.jpg',
  'pedras-perolas': 'img/opcoes/pedras-perolas.jpg',
  'pedras-cacho': 'img/opcoes/pedras-cacho.jpg',
  'pedras-opalinas': 'img/opcoes/pedras-opalinas.jpg',
  'corrente-nenhuma': 'img/opcoes/corrente-nenhuma.jpg',
  'corrente-coracao': 'img/opcoes/corrente-coracao.jpg',
  'corrente-sereia': 'img/opcoes/corrente-sereia.jpg',
  'corrente-gotinhas': 'img/opcoes/corrente-gotinhas.jpg',
}

/** Opções com foto: cada cartão mostra como a escolha fica. */
function PhotoChoices<T extends string>({ options, value, onChange, tall }: { options: readonly { id: T; name: string; hint?: string; img?: string }[]; value: T | ''; onChange: (v: T) => void; tall?: boolean }) {
  return (
    <div className={`grid gap-2.5 ${options.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
      {options.map((o) => {
        const active = value === o.id
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`relative flex flex-col overflow-hidden border text-left transition ${active ? 'border-espresso bg-white ring-1 ring-espresso' : 'border-sand bg-white/60 hover:border-taupe'}`}
          >
            <span className={`block overflow-hidden bg-cream ${tall ? 'aspect-[4/5]' : 'aspect-square'}`}>
              {o.img && <img src={o.img} alt="" loading="lazy" className="img-hover h-full w-full object-cover" />}
            </span>
            {active && (
              <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-espresso text-ivory shadow">
                <Check className="h-3 w-3" />
              </span>
            )}
            <span className="block px-2.5 pb-2.5 pt-2">
              <span className="block font-serif text-[16px] leading-tight text-ink">{o.name}</span>
              {o.hint && <span className="mt-0.5 block text-[11px] leading-snug text-mocha">{o.hint}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}


function Toggle({ label, off, value, onChange, disabled, hint }: { label: string; off?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value && !disabled}
      disabled={disabled}
      onClick={() => onChange(!value)}
      className="flex items-center gap-3 border border-sand px-4 py-3 text-left transition hover:border-taupe disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${value && !disabled ? 'bg-espresso' : 'bg-linen'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left] ${value && !disabled ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      <span className="flex-1 text-[13.5px] text-ink">
        {value || !off ? label : off}
        {disabled && hint && <span className="mt-0.5 block text-[11.5px] text-mocha">{hint}</span>}
      </span>
    </button>
  )
}

// ——— Etapas ———
function StepModel({ model }: { model: SandalModel }) {
  const settings = useSettings()
  return (
    <div>
      <div className="flex gap-5">
        <img src={model.images[0]} alt="" className="h-36 w-28 shrink-0 object-cover" />
        <div>
          <p className="font-serif text-2xl text-ink">{model.name}</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-mocha">{model.description}</p>
          <p className="mt-3 text-[13px] text-ink">Base a partir de {money(model.basePrice)}</p>
        </div>
      </div>
      <p className="eyebrow mt-8">Trocar de modelo</p>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {models
          .filter((m) => isModelOn(settings, m.id))
          .map((m) => (
            <Link key={m.id} to={`/personalizar/${m.id}`} className={`group block ${m.id === model.id ? 'ring-1 ring-espresso ring-offset-2 ring-offset-ivory' : ''}`}>
              <div className="aspect-square overflow-hidden bg-cream">
                <img src={m.images[0]} alt="" loading="lazy" className="img-hover h-full w-full object-cover" />
              </div>
              <p className="mt-1.5 truncate text-[11.5px] text-espresso">{m.name}</p>
            </Link>
          ))}
      </div>
    </div>
  )
}

function StepSize({ model, value, onChange }: { model: SandalModel; value: number | null; onChange: (v: number) => void }) {
  return (
    <div>
      <p className="text-[14px] leading-relaxed text-mocha">Selecione a numeração. Tamanhos indisponíveis para este modelo aparecem esmaecidos.</p>
      <div className="mt-6 grid grid-cols-4 gap-2.5 sm:grid-cols-7 lg:grid-cols-4">
        {model.sizes.map((s) => (
          <button
            key={s.size}
            disabled={!s.available}
            onClick={() => onChange(s.size)}
            className={`relative h-14 border text-[17px] transition disabled:cursor-not-allowed ${
              value === s.size ? 'border-espresso bg-espresso text-ivory' : 'border-linen text-ink hover:border-espresso'
            } disabled:border-sand disabled:text-linen`}
          >
            {s.size}
            {!s.available && <span className="absolute inset-x-3 top-1/2 h-px -rotate-[20deg] bg-linen" />}
          </button>
        ))}
      </div>
      <div className="mt-6 bg-cream/70 p-4 text-[12.5px] leading-relaxed text-mocha">
        <p className="text-ink">Guia rápido</p>
        Meça o pé do calcanhar ao dedão e some 1 cm. 22,5 cm → 35 · 23,5 cm → 36 · 24 cm → 37 · 25 cm → 38 · 25,5 cm → 39.
      </div>
    </div>
  )
}

function StepColors({ options, value, onChange }: { options: { id: string; name: string; hex: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-5">
        {options.map((c) => (
          <Swatch key={c.id} hex={c.hex} label={c.name} active={value === c.id} onClick={() => onChange(c.id)} />
        ))}
      </div>
    </div>
  )
}

function StepReview({
  config,
  model,
  qty,
  setQty,
  setNotes,
  onEdit,
}: {
  config: SandalConfig
  model: SandalModel
  qty: number
  setQty: (n: number) => void
  setNotes: (v: string) => void
  onEdit: (s: StepId) => void
}) {
  const m = config.montage ?? presetFor(model.id)
  const stone = STONES.find((s) => s.id === m.pedras)
  const cab = getCabedal(m.cabedal)
  const rows: { label: string; value: string; hex?: string; step: StepId }[] = [
    { label: 'Modelo', value: model.name, step: 'modelo' },
    { label: 'Numeração', value: config.size ? String(config.size) : 'Escolher', step: 'numeracao' },
    { label: 'Base', value: `${SHAPES.find((s) => s.id === m.formato)?.name} ${findColor(baseColors, config.baseColor).name.toLowerCase()}${m.sola === 'estrelas' ? ', com estrelas' : ''}`, hex: findColor(baseColors, config.baseColor).hex, step: 'base' },
    { label: 'Tiras', value: `${findColor(strapColors, config.strapColor).name}, ${FINISHES.find((f) => f.id === m.acab)?.name.toLowerCase()}`, hex: findColor(strapColors, config.strapColor).hex, step: 'tiras' },
    ...(cab ? [{ label: 'Cabedal', value: cab.name, step: 'cabedal' as StepId }] : []),
    {
      label: 'Pedras',
      value: stone?.id === 'liso' ? 'Sem pedras' : `${stone?.name}${stone?.tint ? ` ${findColor(stoneColors, config.stoneColor).name.toLowerCase()}` : ''}${m.lado === 'uma' ? ' (tira de fora)' : ''}`,
      hex: stone?.tint ? findColor(stoneColors, config.stoneColor).hex : undefined,
      step: 'pedras',
    },
    { label: 'Enfeites', value: m.enfeites.map((e) => getOrnament(e)?.name).join(', ') || 'Nenhum', step: 'enfeites' },
    { label: 'Corrente', value: CHAINS.find((c) => c.id === m.corrente)?.name ?? '', step: 'enfeites' },
  ]
  // com cabedal, pedras, enfeites e corrente não se aplicam
  const shown = cab ? rows.filter((r) => r.step !== 'pedras' && r.step !== 'enfeites') : rows
  const lines = priceBreakdown(config)
  return (
    <div>
      <ul className="divide-y divide-sand border-y border-sand">
        {shown.map((r) => (
          <li key={r.label} className="flex items-center gap-3 py-3 text-[13.5px]">
            <span className="w-24 shrink-0 text-mocha">{r.label}</span>
            <span className="flex min-w-0 flex-1 items-center gap-2 text-ink">
              {r.hex && <span className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: r.hex }} />}
              {r.value}
            </span>
            <button onClick={() => onEdit(r.step)} className="text-[10.5px] uppercase tracking-[0.14em] text-mocha underline-offset-4 hover:text-ink hover:underline">
              Editar
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12.5px] leading-relaxed text-mocha">{montageText(m)}.</p>

      <label className="label mt-7" htmlFor="notes">Observações para o ateliê (opcional)</label>
      <textarea
        id="notes"
        rows={2}
        maxLength={240}
        value={config.notes ?? ''}
        onChange={(e) => setNotes(e.target.value)}
        className="field resize-none"
        placeholder="Ex.: é para um casamento na praia; prefiro pedras mais discretas…"
      />

      <div className="mt-7 flex items-center justify-between">
        <span className="label mb-0">Quantidade (pares)</span>
        <div className="flex items-center border border-linen">
          <button className="grid h-10 w-10 place-items-center hover:bg-cream" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Diminuir">
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center tabular-nums">{qty}</span>
          <button className="grid h-10 w-10 place-items-center hover:bg-cream" onClick={() => setQty(Math.min(10, qty + 1))} aria-label="Aumentar">
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-7 bg-cream/60 p-4">
        <p className="eyebrow mb-3 flex items-center gap-2">
          <Eye className="h-3.5 w-3.5" /> Composição do preço
        </p>
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between py-0.5 text-[13px]">
            <span className="text-mocha">{l.label}</span>
            <span className="text-ink">{l.value < 0 ? '−' : ''}{money(Math.abs(l.value))}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-linen pt-2 text-[14px]">
          <span className="text-ink">Por par</span>
          <span className="font-normal text-ink">{money(priceOf(config))}</span>
        </div>
        <p className="mt-2 text-[11px] text-taupe">
          Materiais usados: {config.materials.map((id) => materials.find((x) => x.id === id)?.name.toLowerCase()).join(', ') || 'nenhum'}.
        </p>
      </div>
      <div className="mt-6">
        <ProductionNote />
      </div>
    </div>
  )
}
