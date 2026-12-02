import { useCatalog } from '../lib/catalog'
import { Check, ChevronLeft, ChevronRight, Eye, ImageIcon, Minus, Plus, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ProductionNote, Swatch } from '../components/ui'
import { operation } from '../config/brand'
import { inspirations } from '../data/catalog'
import { collections, getModel, models } from '../data/models'
import { baseColors, decorationStyles, findColor, materials, positions, stoneColors, strapColors } from '../data/options'
import { money, priceBreakdown, priceOf } from '../lib/pricing'
import { isMaterialOn, isModelOn, useSettings } from '../lib/settings'
import { cart } from '../store/cart'
import type { CameraView, ViewerHandle } from '../three/SandalViewer'
import type { MaterialId, SandalConfig, SandalModel } from '../types'

const SandalViewer = lazy(() => import('../three/SandalViewer').then((m) => ({ default: m.SandalViewer })))

const STEPS = [
  { id: 'modelo', label: 'Modelo' },
  { id: 'numeracao', label: 'Numeração' },
  { id: 'base', label: 'Cor da base' },
  { id: 'tiras', label: 'Cor das tiras' },
  { id: 'materiais', label: 'Materiais' },
  { id: 'decoracao', label: 'Decoração' },
  { id: 'posicao', label: 'Posição' },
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
  const initial = useMemo<SandalConfig>(() => ({ modelId: model.id, ...model.defaults, ...(insp?.preset ?? {}) }), [model, insp])
  const [config, setConfig] = useState<SandalConfig>(initial)
  const [step, setStep] = useState<StepId>('numeracao')
  const [qty, setQty] = useState(1)
  const [pair, setPair] = useState(false)
  const [showPhoto, setShowPhoto] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState<CameraView>('frente')
  const viewer = useRef<ViewerHandle>(null)
  const panelTop = useRef<HTMLDivElement>(null)
  const chips = useRef<HTMLDivElement>(null)

  // mantém a etapa ativa visível na barra de etapas
  useEffect(() => {
    const el = chips.current?.querySelector<HTMLElement>('[data-active="true"]')
    const box = chips.current
    if (el && box) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [step])

  // remove materiais que a proprietária desativou
  useEffect(() => {
    setConfig((c) => ({ ...c, materials: c.materials.filter((m) => isMaterialOn(settings, m)) }))
  }, [settings])

  const set = <K extends keyof SandalConfig>(k: K, v: SandalConfig[K]) => {
    setError('')
    setConfig((c) => ({ ...c, [k]: v }))
  }
  const toggleMaterial = (id: MaterialId) =>
    setConfig((c) => ({ ...c, materials: c.materials.includes(id) ? c.materials.filter((m) => m !== id) : [...c.materials, id] }))

  const idx = STEPS.findIndex((s) => s.id === step)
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
    if (idx < STEPS.length - 1) go(STEPS[idx + 1].id)
  }
  const back = () => (idx > 0 ? go(STEPS[idx - 1].id) : navigate('/personalizar'))

  const addToCart = () => {
    if (!config.size) {
      setError('Escolha a numeração antes de adicionar à sacola.')
      go('numeracao')
      return
    }
    const snapshot = viewer.current?.snapshot(360) ?? undefined
    cart.add({ type: 'personalizada', config: { ...config }, unitPrice: unit, qty, snapshot })
  }

  const changeView = (v: CameraView) => {
    setView(v)
    viewer.current?.setView(v)
  }

  return (
    <div className="lg:grid lg:h-[calc(100vh-106px)] lg:grid-cols-[minmax(0,1fr)_460px] lg:overflow-hidden">
      {/* VISUALIZAÇÃO */}
      <div className="viewer-bg sticky top-[72px] z-20 h-[42vh] min-h-[280px] border-b border-sand lg:relative lg:top-0 lg:h-full lg:border-b-0 lg:border-r">
        <Suspense fallback={<ViewerLoading />}>
          <SandalViewer ref={viewer} config={config} pair={pair} className="h-full w-full" fallbackImage={model.images[0]} />
        </Suspense>

        {showPhoto && (
          <div className="animate-fade-in absolute inset-0 z-10 grid place-items-center bg-ivory/95 p-6" onClick={() => setShowPhoto(false)}>
            <img src={model.images[0]} alt={`Foto original ${model.name}`} className="max-h-full max-w-full object-contain shadow-lift" />
            <span className="absolute bottom-4 text-[10px] uppercase tracking-[0.2em] text-mocha">Foto da peça original · toque para fechar</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 sm:p-5">
          <div className="pointer-events-auto hidden sm:block">
            <p className="eyebrow">{collections[model.collection]}</p>
            <p className="font-serif text-[28px] leading-tight text-ink">{model.name}</p>
          </div>
          <div className="pointer-events-auto ml-auto flex gap-1.5">
            <ToolButton onClick={() => setShowPhoto((s) => !s)} active={showPhoto} label="Foto original">
              <ImageIcon className="h-4 w-4" strokeWidth={1.4} />
            </ToolButton>
            <ToolButton onClick={() => setPair((p) => !p)} active={pair} label={pair ? 'Ver unidade' : 'Ver o par'}>
              <span className="text-[11px] font-normal">{pair ? '1' : '2'}</span>
            </ToolButton>
            <ToolButton onClick={() => changeView('frente')} label="Resetar câmera">
              <RotateCcw className="h-4 w-4" strokeWidth={1.4} />
            </ToolButton>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 p-3 sm:p-5">
          <div className="flex gap-1 rounded-full border border-sand bg-ivory/90 p-1 shadow-soft backdrop-blur">
            {(['frente', 'superior', 'lateral', 'detalhe'] as const).map((v) => (
              <button
                key={v}
                onClick={() => changeView(v)}
                className={`rounded-full px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] transition sm:px-4 ${view === v ? 'bg-espresso text-ivory' : 'text-mocha hover:text-ink'}`}
              >
                {v === 'frente' ? '3/4' : v}
              </button>
            ))}
          </div>
        </div>
        <p className="pointer-events-none absolute left-1/2 top-3 hidden -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-taupe lg:block">
          Arraste para girar · role para aproximar
        </p>
      </div>

      {/* PAINEL */}
      <div ref={panelTop} className="flex scroll-mt-[calc(42vh+72px)] flex-col bg-ivory lg:h-full lg:overflow-y-auto">
        <div className="border-b border-sand px-4 pb-4 pt-5 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">
                Etapa {idx + 1} de {STEPS.length}
              </p>
              <h1 className="mt-1 text-[30px] leading-tight">{STEPS[idx].label}</h1>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.16em] text-taupe">Valor</p>
              <p key={unit} className="animate-fade-in font-serif text-[28px] leading-tight text-ink">{money(unit)}</p>
            </div>
          </div>
          <div ref={chips} className="no-scrollbar relative -mx-4 mt-4 flex gap-1 overflow-x-auto px-4 sm:-mx-8 sm:px-8">
            {STEPS.map((s, i) => (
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
            <StepColors
              intro="A cor da sola de borracha. As aplicações não mudam de cor."
              options={baseColors.filter((c) => model.baseColors.includes(c.id))}
              value={config.baseColor}
              onChange={(v) => set('baseColor', v)}
            />
          )}
          {step === 'tiras' && (
            <StepColors
              intro="A tira é revestida à mão com cordão de cetim enrolado."
              options={strapColors.filter((c) => model.strapColors.includes(c.id))}
              value={config.strapColor}
              onChange={(v) => set('strapColor', v)}
            />
          )}
          {step === 'materiais' && (
            <StepMaterials model={model} config={config} toggle={toggleMaterial} setStone={(v) => set('stoneColor', v)} available={(id) => isMaterialOn(settings, id)} />
          )}
          {step === 'decoracao' && <StepStyle model={model} value={config.style} onChange={(v) => set('style', v)} />}
          {step === 'posicao' && <StepPosition model={model} value={config.position} onChange={(v) => set('position', v)} />}
          {step === 'revisao' && (
            <StepReview config={config} model={model} qty={qty} setQty={setQty} setNotes={(v) => set('notes', v)} onEdit={go} />
          )}

          {error && <p className="mt-5 border-l-2 border-red-700/60 bg-red-50 px-3 py-2 text-[13px] text-red-800">{error}</p>}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-sand pt-5">
            <button
              onClick={() => {
                setConfig({ modelId: model.id, ...model.defaults, size: config.size })
                setError('')
              }}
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

function ViewerLoading() {
  return (
    <div className="grid h-full w-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-mocha">
        <Sparkles className="h-6 w-6 animate-pulse text-gold" strokeWidth={1.2} />
        <span className="text-[11px] uppercase tracking-[0.2em]">Preparando sua sandália…</span>
      </div>
    </div>
  )
}

function ToolButton({ children, onClick, active, label }: { children: React.ReactNode; onClick: () => void; active?: boolean; label: string }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`grid h-9 w-9 place-items-center rounded-full border shadow-soft backdrop-blur transition ${active ? 'border-espresso bg-espresso text-ivory' : 'border-sand bg-ivory/90 text-espresso hover:border-espresso'}`}
    >
      {children}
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

function StepColors({ intro, options, value, onChange }: { intro: string; options: { id: string; name: string; hex: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="text-[14px] text-mocha">{intro}</p>
      <div className="mt-7 grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-5">
        {options.map((c) => (
          <Swatch key={c.id} hex={c.hex} label={c.name} active={value === c.id} onClick={() => onChange(c.id)} />
        ))}
      </div>
    </div>
  )
}

function StepMaterials({
  model,
  config,
  toggle,
  setStone,
  available,
}: {
  model: SandalModel
  config: SandalConfig
  toggle: (id: MaterialId) => void
  setStone: (v: string) => void
  available: (id: MaterialId) => boolean
}) {
  const opts = materials.filter((m) => model.materials.includes(m.id))
  return (
    <div>
      <p className="text-[14px] text-mocha">Combine os materiais. Selecione um ou mais — a sandália atualiza na hora.</p>
      <div className="mt-6 grid gap-3">
        {opts.map((m) => {
          const on = config.materials.includes(m.id)
          const ok = available(m.id)
          return (
            <button
              key={m.id}
              disabled={!ok}
              onClick={() => toggle(m.id)}
              aria-pressed={on}
              className={`flex items-center gap-4 border p-2.5 pr-4 text-left transition ${on ? 'border-espresso bg-white' : 'border-sand hover:border-taupe'} disabled:opacity-40`}
            >
              <img src={m.image} alt="" className="h-16 w-16 shrink-0 object-cover" />
              <div className="flex-1">
                <p className="font-serif text-[19px] leading-tight text-ink">{m.name}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-mocha">{ok ? m.description : 'Indisponível no momento'}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-[12px] text-ink">+{money(m.price)}</span>
                <span className={`grid h-5 w-5 place-items-center rounded-full border ${on ? 'border-espresso bg-espresso text-ivory' : 'border-linen'}`}>
                  {on && <Check className="h-3 w-3" />}
                </span>
              </div>
            </button>
          )
        })}
      </div>
      <p className="eyebrow mt-9">Tom das pedras e cristais</p>
      <div className="mt-5 grid grid-cols-5 gap-x-2 gap-y-5">
        {stoneColors
          .filter((c) => model.stoneColors.includes(c.id))
          .map((c) => (
            <Swatch key={c.id} hex={c.hex} label={c.name} active={config.stoneColor === c.id} onClick={() => setStone(c.id)} />
          ))}
      </div>
    </div>
  )
}

function StepStyle({ model, value, onChange }: { model: SandalModel; value: SandalConfig['style']; onChange: (v: SandalConfig['style']) => void }) {
  return (
    <div>
      <p className="text-[14px] text-mocha">Como os materiais serão compostos sobre a tira.</p>
      <div className="mt-6 grid gap-2.5">
        {decorationStyles
          .filter((s) => model.styles.includes(s.id))
          .map((s) => (
            <OptionRow key={s.id} active={value === s.id} onClick={() => onChange(s.id)} title={s.name} text={s.description} price={s.price} />
          ))}
      </div>
    </div>
  )
}

function StepPosition({ model, value, onChange }: { model: SandalModel; value: SandalConfig['position']; onChange: (v: SandalConfig['position']) => void }) {
  return (
    <div>
      <p className="text-[14px] text-mocha">Onde as aplicações ficam. Gire a sandália para conferir.</p>
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        {positions
          .filter((p) => model.positions.includes(p.id))
          .map((p) => (
            <button
              key={p.id}
              onClick={() => onChange(p.id)}
              className={`border p-4 text-left transition ${value === p.id ? 'border-espresso bg-white' : 'border-sand hover:border-taupe'}`}
            >
              <PositionGlyph id={p.id} active={value === p.id} />
              <p className="mt-3 font-serif text-[18px] leading-tight text-ink">{p.name}</p>
              <p className="mt-1 text-[12px] text-mocha">{p.description}</p>
              {p.price > 0 && <p className="mt-2 text-[12px] text-ink">+{money(p.price)}</p>}
            </button>
          ))}
      </div>
    </div>
  )
}

function PositionGlyph({ id, active }: { id: string; active: boolean }) {
  const c = active ? '#3B2E26' : '#A89580'
  const hl = '#B8955A'
  const seg: Record<string, string> = {
    frente: 'M30 10 L24 20 M30 10 L36 20',
    centro: 'M24 20 L16 34 M36 20 L44 34',
    laterais: 'M16 34 L12 44 M44 34 L48 44',
    'tira-inteira': 'M30 10 L12 44 M30 10 L48 44',
    placa: 'M24 14 h12 v14 h-12 z',
  }
  return (
    <svg viewBox="0 0 60 52" className="h-10 w-12">
      <path d="M30 10 L12 44 M30 10 L48 44" stroke={c} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.35" />
      <path d={seg[id]} stroke={hl} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function OptionRow({ active, onClick, title, text, price }: { active: boolean; onClick: () => void; title: string; text: string; price: number }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-4 border px-4 py-3.5 text-left transition ${active ? 'border-espresso bg-white' : 'border-sand hover:border-taupe'}`}>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${active ? 'border-espresso' : 'border-linen'}`}>
        {active && <span className="h-2.5 w-2.5 rounded-full bg-espresso" />}
      </span>
      <span className="flex-1">
        <span className="block font-serif text-[19px] leading-tight text-ink">{title}</span>
        <span className="mt-0.5 block text-[12px] text-mocha">{text}</span>
      </span>
      {price !== 0 && <span className="text-[12px] text-ink">{price > 0 ? '+' : '−'}{money(Math.abs(price))}</span>}
    </button>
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
  const rows: { label: string; value: string; hex?: string; step: StepId }[] = [
    { label: 'Modelo', value: model.name, step: 'modelo' },
    { label: 'Numeração', value: config.size ? String(config.size) : 'Escolher', step: 'numeracao' },
    { label: 'Cor da base', value: findColor(baseColors, config.baseColor).name, hex: findColor(baseColors, config.baseColor).hex, step: 'base' },
    { label: 'Cor das tiras', value: findColor(strapColors, config.strapColor).name, hex: findColor(strapColors, config.strapColor).hex, step: 'tiras' },
    {
      label: 'Materiais',
      value: config.materials.map((id) => materials.find((m) => m.id === id)?.name).join(', ') || 'Nenhum',
      step: 'materiais',
    },
    { label: 'Pedras', value: findColor(stoneColors, config.stoneColor).name, hex: findColor(stoneColors, config.stoneColor).hex, step: 'materiais' },
    { label: 'Decoração', value: decorationStyles.find((s) => s.id === config.style)?.name ?? '', step: 'decoracao' },
    { label: 'Posição', value: positions.find((p) => p.id === config.position)?.name ?? '', step: 'posicao' },
  ]
  const lines = priceBreakdown(config)
  return (
    <div>
      <ul className="divide-y divide-sand border-y border-sand">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-3 py-3 text-[13.5px]">
            <span className="w-28 shrink-0 text-mocha">{r.label}</span>
            <span className="flex flex-1 items-center gap-2 text-ink">
              {r.hex && <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: r.hex }} />}
              {r.value}
            </span>
            <button onClick={() => onEdit(r.step)} className="text-[10.5px] uppercase tracking-[0.14em] text-mocha underline-offset-4 hover:text-ink hover:underline">
              Editar
            </button>
          </li>
        ))}
      </ul>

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
        <p className="mt-2 text-[11px] text-taupe">Valores demonstrativos — ajustáveis pela proprietária.</p>
      </div>
      <div className="mt-6">
        <ProductionNote />
      </div>
    </div>
  )
}
