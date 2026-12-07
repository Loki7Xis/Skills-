import { useCatalog } from '../lib/catalog'
import { ArrowRight, Gem, Hand, Package, Palette, PencilLine, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ModelCard } from '../components/ProductCard'
import { Reveal, SectionTitle } from '../components/ui'
import { afterIntro } from '../components/Intro'
import { CABEDAIS } from '../montage/cabedais'
import { brand, operation } from '../config/brand'
import { comingSoon, inspirations, readyProducts } from '../data/catalog'
import { getModel, models } from '../data/models'
import { materials, sizeLabel } from '../data/options'
import { money } from '../lib/pricing'
import { isModelOn, useSettings } from '../lib/settings'


const HERO_KEY = 'andefirme:hero-visto'

/**
 * Arco do hero: na primeira vez da visita, as flores douradas rolam até formar o selo A|F;
 * depois fica só o selo. Nunca mostra botão de play: o vídeo só aparece quando está tocando,
 * e se o aparelho bloquear (ex.: iPhone em modo de pouca bateria) fica a imagem do selo.
 */
function HeroVideo() {
  const [mode, setMode] = useState<'video' | 'logo'>(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'logo'
    try {
      if (sessionStorage.getItem(HERO_KEY)) return 'logo'
    } catch {
      /* sem armazenamento: toca */
    }
    return 'video'
  })
  const [playing, setPlaying] = useState(false)
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (mode !== 'video') return
    const v = ref.current
    if (!v) return
    let off = false
    let wait = 0
    const start = () => {
      v.play().catch(() => !off && setMode('logo'))
      // conexão lenta: não deixa o arco parado esperando
      wait = window.setTimeout(() => !off && v.currentTime < 0.1 && setMode('logo'), 5000)
    }
    // espera a abertura do site terminar (começa na hora se ela não vai aparecer)
    const stop = afterIntro(start)
    return () => {
      off = true
      stop()
      window.clearTimeout(wait)
    }
  }, [mode])

  const end = () => {
    try {
      sessionStorage.setItem(HERO_KEY, '1')
    } catch {
      /* ok */
    }
    setMode('logo')
  }

  return (
    <div data-parallax="0.06" data-parallax-max="18" className="animate-slow-zoom relative -top-[3%] h-[106%] w-full bg-[#0c0a08] will-change-transform">
      <img src="video/hero-logo.jpg" alt="Selo Ande Firme" className="absolute inset-0 h-full w-full object-contain object-top" />
      {mode === 'video' && (
        <>
          <img src="video/hero-poster.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-contain object-top" />
          <video
            ref={ref}
            src="video/hero.mp4"
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden
            onPlaying={() => setPlaying(true)}
            onEnded={end}
            onError={() => setMode('logo')}
            className={`no-controls absolute inset-0 h-full w-full object-contain object-top transition-opacity duration-500 ${playing ? 'opacity-100' : 'opacity-0'}`}
          />
        </>
      )}
    </div>
  )
}

/** Hero claro (versão anterior): texto à esquerda, arco com o vídeo dourado que termina no selo. */
function HeroClaro() {
  return (
  <section className="relative -mt-[72px] overflow-hidden bg-gradient-to-b from-cream via-ivory to-ivory pt-[72px]">
    <div className="container-lux grid items-center gap-12 pb-16 pt-10 lg:min-h-[calc(100vh-110px)] lg:grid-cols-[1.05fr_1fr] lg:gap-20 lg:pb-24">
      <div>
        <p className="eyebrow animate-fade-up">{brand.name} · sandálias bordadas à mão</p>
        <h1 className="animate-fade-up delay-1 mt-6 text-[46px] leading-[1.02] sm:text-[64px] lg:text-[80px]">
          Seu estilo.
          <br />
          Sua sandália.
          <br />
          <em className="text-gold-deep">Sua criação.</em>
        </h1>
        <p className="animate-fade-up delay-2 mt-8 max-w-md text-[16px] leading-relaxed text-mocha">
          Escolha seu modelo, personalize cada detalhe e transforme uma sandália em uma peça única — bordada à mão, só para você.
        </p>
        <div className="animate-fade-up delay-3 mt-10 flex flex-wrap gap-3">
          <Link to="/personalizar" className="btn-primary">
            Personalizar agora <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
          </Link>
          <Link to="/modelos" className="btn-ghost">
            Conhecer modelos
          </Link>
        </div>
        <div className="animate-fade-up delay-4 mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-sand pt-8">
          {[
            [String(models.length), 'modelos autorais'],
            ['8', 'tipos de material'],
            [`${operation.productionDays} dias`, 'de produção'],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-serif text-[30px] leading-none text-ink">{n}</p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-mocha">{l}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-[440px] lg:max-w-[520px]">
        <div className="animate-fade-in relative aspect-[4/5] overflow-hidden rounded-t-[999px] bg-[#0c0a08] shadow-lift">
          <HeroVideo />
        </div>
        <div className="animate-fade-up delay-3 absolute -bottom-8 left-2 w-[34%] overflow-hidden border-[6px] border-ivory shadow-lift sm:-bottom-10 sm:-left-16">
          <img data-parallax="-0.05" data-parallax-max="6" src="img/modelos/concha-perola.jpg" alt="Sandália bordada com conchas e pérolas" className="aspect-square w-full scale-110 object-cover will-change-transform" />
        </div>
      </div>
    </div>
  </section>
  )
}

/** Hero escuro: fundo preto, título dourado, foto de editorial à direita e selos de confiança. */
function HeroEscuro() {
  return (
    <section className="hero-escuro relative -mt-[76px] overflow-hidden pt-[76px] text-ivory">
      {/* foto: à direita no computador; no celular, atrás do texto, esmaecida à esquerda */}
      <img
        src="img/hero/jardim.jpg"
        alt="Chinelos brancos bordados com pérolas sobre o musgo de um jardim florido ao pôr do sol, com a etiqueta Ande Firme"
        className="hero-escuro-foto animate-fade-in pointer-events-none absolute right-0 top-0 h-full w-[88%] object-cover object-[50%_62%] sm:w-[70%] lg:w-[56%] lg:object-[50%_58%]"
      />
      {/* sombra no alto: o cabeçalho continua legível sobre fotos claras */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/70 to-transparent" />
      <div className="container-lux relative grid min-h-[calc(100svh-34px)] content-center py-12 lg:py-20">
        <div className="max-w-[560px]">
          <img src={brand.logo} alt={`${brand.name} — logo`} width={150} height={150} className="animate-fade-up h-[108px] w-[108px] rounded-full sm:h-[150px] sm:w-[150px]" />
          <h1 className="animate-fade-up delay-1 mt-8 font-serif text-[50px] leading-[0.98] tracking-[-0.01em] sm:text-[72px] lg:text-[84px]">
            <span className="texto-ouro">Sua essência.</span>
            <br />
            <em className="texto-ouro">Seu caminho.</em>
          </h1>
          <div className="animate-fade-up delay-2 mt-7 flex max-w-[460px] items-center gap-4 text-gold-soft" aria-hidden>
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/70 to-gold/70" />
            <span className="text-[14px]">✦</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/70 to-gold/70" />
          </div>
          <p className="animate-fade-up delay-2 mt-7 max-w-[440px] font-serif text-[19px] leading-[1.45] text-ivory/85 sm:text-[21px]">
            Sandálias feitas para acompanhar sua personalidade, com beleza, cuidado e exclusividade em cada detalhe.
          </p>
          <div className="animate-fade-up delay-3 mt-10 grid max-w-[400px] gap-3">
            <Link to="/modelos" className="btn-ouro">
              Conheça a coleção <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Link>
            <Link to="/personalizar" className="btn-ouro-linha">
              <PencilLine className="h-4 w-4" strokeWidth={1.4} /> Personalize sua sandália
            </Link>
          </div>
          <ul className="animate-fade-up delay-4 mt-12 grid max-w-[440px] grid-cols-3 divide-x divide-gold/30 text-center">
            {[
              [Gem, 'Qualidade', 'premium'],
              [ShieldCheck, 'Compra', 'segura'],
              [Truck, 'Entrega para', 'todo o Brasil'],
            ].map(([Icon, a, b]) => {
              const I = Icon as typeof Gem
              return (
                <li key={a as string} className="flex flex-col items-center gap-2 px-2">
                  <I className="h-7 w-7 text-gold-soft" strokeWidth={1.1} />
                  <span className="font-serif text-[15px] leading-tight text-ivory/85">
                    {a as string}
                    <br />
                    {b as string}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** Vitrine dos cabedais (fotos reais do ateliê): passa sozinha (pausa fora da tela, ao passar o mouse e para quem pede menos movimento). */
function CabedalShowcase({ modelId }: { modelId: string }) {
  const list = CABEDAIS
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el || !('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!seen || hold || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => setI((k) => (k + 1) % list.length), 3400)
    return () => window.clearInterval(t)
  }, [seen, hold, list.length])
  useEffect(() => {
    const el = strip.current?.children[i] as HTMLElement | undefined
    const s = strip.current
    if (el && s && seen) s.scrollTo({ left: el.offsetLeft - s.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [i, seen])
  const c = list[i % Math.max(1, list.length)]
  if (!c) return null
  return (
    <div ref={box} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <Link to={`/personalizar/${modelId}?cabedal=${c.id}`} className="relative block aspect-square w-full overflow-hidden border border-sand bg-cream" aria-label={`Personalizar com o cabedal ${c.name}`}>
        {list.map((x, k) => (
          <img
            key={x.id}
            src={x.img}
            alt={k === i ? `Cabedal ${x.name}` : ''}
            loading={k < 2 ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${k === i ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-5 pb-4 pt-12 text-ivory">
          <span className="block text-[10px] uppercase tracking-[0.2em] text-ivory/80">Cabedal {c.tipo === 'centro' ? 'frontal' : 'para as duas tiras'}</span>
          <span className="mt-0.5 block font-serif text-[24px] leading-tight">{c.name}</span>
        </span>
      </Link>
      <div ref={strip} className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label="Cabedais da vitrine">
        {list.map((x, k) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-label={x.name}
            onClick={() => {
              setI(k)
              setHold(true)
            }}
            className={`h-16 w-14 shrink-0 overflow-hidden border transition ${k === i ? 'border-espresso' : 'border-transparent opacity-60 hover:opacity-100'}`}
          >
            <img src={x.img} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Home() {
  useCatalog() // redesenha quando o catálogo chega do banco
  useParallax()
  const settings = useSettings()
  const featured = ['jardim-encantado', 'coracao-perolas', 'marinheira', 'etnica-coral', 'flor-noir', 'borboleta-azul']
    .map((id) => getModel(id)!)
    .filter((m) => isModelOn(settings, m.id))
  const demo = getModel('rivoli-rose')!
  return (
    <>
      {/* HERO */}
      {brand.heroStyle === 'escuro' ? <HeroEscuro /> : <HeroClaro />}

      {/* MATERIAIS — faixa */}
      <div className="overflow-hidden border-y border-sand bg-cream/70 py-5" aria-hidden>
        <div className="marquee flex w-max gap-12 whitespace-nowrap font-serif text-[22px] italic text-mocha/90">
          {[0, 1].map((k) =>
            ['Pérolas', 'Cristais', 'Strass', 'Pedrarias', 'Miçangas', 'Flores esmaltadas', 'Apliques dourados', 'Conchas'].map((w) => (
              <span key={w + k} className="flex items-center gap-12">
                {w} <span className="text-[14px] not-italic text-gold">✦</span>
              </span>
            )),
          )}
        </div>
      </div>

      {/* COMO FUNCIONA */}
      <section className="container-lux py-24 lg:py-32">
        <SectionTitle eyebrow="Como funciona" title={<>Do seu desejo<br className="hidden sm:block" /> ao nosso bordado</>} />
        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Palette, t: 'Escolha o modelo', d: 'Cada modelo nasce de uma peça real do ateliê, com identidade própria.' },
            { icon: Gem, t: 'Personalize', d: 'Tamanho, cores, cabedal, pedras e enfeites, vendo a foto de cada opção.' },
            { icon: Hand, t: 'Bordamos à mão', d: `Sua sandália é montada especialmente para você em até ${operation.productionDays} dias.` },
            { icon: Package, t: 'Receba em casa', d: 'Embalada com cuidado e enviada para todo o Brasil.' },
          ].map((s, i) => (
            <Reveal key={s.t} delay={i * 110}>
              <p className="font-serif text-[15px] italic text-gold-deep">0{i + 1}</p>
              <s.icon className="mt-5 h-6 w-6 text-espresso" strokeWidth={1.1} />
              <h3 className="mt-5 text-[26px]">{s.t}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-mocha">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="bg-cream/50 py-24 lg:py-32">
        <div className="container-lux">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionTitle eyebrow="Coleção autoral" title="Modelos do ateliê" text="Escolha uma base e deixe-a com a sua cara. Os preços consideram a composição original de cada peça." />
            <Link to="/modelos" className="btn-link shrink-0">
              Ver todos os modelos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((m, i) => (
              <Reveal key={m.id} delay={(i % 3) * 120} className={i % 3 === 1 ? 'lg:mt-16' : ''}>
                <ModelCard model={m} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PERSONALIZADOR */}
      <section className="container-lux py-24 lg:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <Reveal>
            <p className="eyebrow">Personalizador</p>
            <h2 className="mt-4 text-[38px] leading-[1.06] sm:text-[50px]">
              Escolha cada detalhe <em className="text-gold-deep">do seu jeito</em>.
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-mocha">
              Escolha o modelo, as cores e um dos cabedais do ateliê, ou monte o seu com pedras e enfeites. Cada opção mostra a foto da peça de verdade, e o pedido chega ao ateliê com todos os detalhes.
            </p>
            <ul className="mt-8 space-y-3 text-[14px] text-espresso">
              {[`${CABEDAIS.length} cabedais prontos ou montagem do seu jeito`, 'Foto real de cada cabedal, pedra e enfeite', 'Preço atualizado a cada detalhe'].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="h-px w-6 bg-gold" /> {t}
                </li>
              ))}
            </ul>
            <Link to={`/personalizar/${demo.id}`} className="btn-primary mt-10">
              <Sparkles className="h-4 w-4" strokeWidth={1.4} /> Abrir o personalizador
            </Link>
          </Reveal>
          <Reveal delay={150}>
            <CabedalShowcase modelId={demo.id} />
          </Reveal>
        </div>
      </section>

      {/* MATERIAIS */}
      <section className="bg-espresso py-24 text-ivory lg:py-32">
        <div className="container-lux">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold-soft">Materiais</p>
            <h2 className="mt-4 text-[38px] leading-[1.06] text-ivory sm:text-[50px]">Cada brilho, escolhido por você</h2>
          </div>
          <div className="no-scrollbar -mx-4 mt-14 flex snap-x gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
            {materials.map((m, i) => (
              <Reveal key={m.id} delay={(i % 4) * 90} className="w-[62vw] shrink-0 snap-start sm:w-auto">
                <div className="group overflow-hidden">
                  <img src={m.image} alt={m.name} loading="lazy" className="img-hover aspect-square w-full object-cover" />
                </div>
                <p className="mt-4 font-serif text-[21px] text-ivory">{m.name}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ivory/55">{m.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* INSPIRAÇÕES + PRONTA-ENTREGA */}
      <section className="container-lux grid gap-16 py-24 lg:grid-cols-2 lg:py-32">
        <Reveal>
          <p className="eyebrow">Inspirações</p>
          <h2 className="mt-4 text-[36px] leading-tight">Encontre a sua próxima favorita</h2>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {inspirations.slice(0, 6).map((i) => (
              <Link key={i.id} to="/inspiracoes" className="group overflow-hidden">
                <img src={i.image} alt={i.title} loading="lazy" className="img-hover aspect-[3/4] w-full object-cover" />
              </Link>
            ))}
          </div>
          <Link to="/inspiracoes" className="btn-link mt-8">
            Ver galeria <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
        <Reveal delay={150}>
          <p className="eyebrow">Pronta-entrega</p>
          <h2 className="mt-4 text-[36px] leading-tight">Peças prontas, envio imediato</h2>
          <div className="mt-8 divide-y divide-sand border-y border-sand">
            {readyProducts.slice(0, 4).map((p) => (
              <Link key={p.id} to="/pronta-entrega" className="group flex items-center gap-5 py-4">
                <img src={p.image} alt="" loading="lazy" className="h-20 w-16 object-cover" />
                <div className="flex-1">
                  <p className="font-serif text-xl text-ink">{p.name}</p>
                  <p className="text-[12px] text-mocha">Tam. {p.stock.filter((s) => s.qty > 0).map((s) => sizeLabel(s.size)).join(', ') || 'esgotado'}</p>
                </div>
                <p className="text-[14px] text-ink">{money(p.price)}</p>
                <ArrowRight className="h-4 w-4 -translate-x-2 text-gold opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            ))}
          </div>
          <Link to="/pronta-entrega" className="btn-link mt-8">
            Ver pronta-entrega <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </section>

      {/* NOVIDADES */}
      <section className="container-lux">
        <Reveal className="relative overflow-hidden bg-blush/50 px-6 py-16 sm:px-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <p className="eyebrow">Em breve</p>
              <h2 className="mt-4 text-[38px] leading-tight">Novidades chegando</h2>
              <p className="mt-4 text-[14px] leading-relaxed text-mocha">Roupas e novas coleções para compor com suas sandálias.</p>
              <Link to="/novidades" className="btn-ghost mt-8">Quero ser avisada</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {comingSoon.map((c) => (
                <div key={c.title} className="border border-white/70 bg-ivory/70 p-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-deep">{c.tag}</p>
                  <p className="mt-3 font-serif text-xl text-ink">{c.title}</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-mocha">{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

    </>
  )
}

/** Parallax suave nas fotos do topo (desligado com "reduzir movimento"). */
/**
 * Parallax suave, só em telas grandes: cada foto se move conforme a posição DELA na tela
 * (não o quanto a página rolou) e nunca mais que a folga da moldura (data-parallax-max, em px).
 */
function useParallax() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
    const big = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    let raf = 0
    const tick = () => {
      raf = 0
      for (const el of els) {
        if (!big.matches) {
          el.style.translate = ''
          continue
        }
        const box = (el.parentElement ?? el).getBoundingClientRect()
        const d = box.top + box.height / 2 - window.innerHeight / 2
        const max = Number(el.dataset.parallaxMax ?? 12)
        const y = Math.max(-max, Math.min(max, -d * Number(el.dataset.parallax)))
        el.style.translate = `0 ${y.toFixed(1)}px`
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    big.addEventListener?.('change', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      big.removeEventListener?.('change', on)
      cancelAnimationFrame(raf)
    }
  }, [])
}
