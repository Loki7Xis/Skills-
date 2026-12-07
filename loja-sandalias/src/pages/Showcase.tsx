import { useCatalog } from '../lib/catalog'
import { ArrowRight, Bell, Check, PackageCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Reveal, SectionTitle } from '../components/ui'
import { comingSoon, inspirations, readyProducts } from '../data/catalog'
import { useSold } from '../lib/orders'
import { money } from '../lib/pricing'
import { writeJSON } from '../lib/storage'
import { cart, useCart } from '../store/cart'
import { sizeLabel } from '../data/options'

// ——— Pronta-entrega ———
export function ReadyMade() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const items = useCart()
  const sold = useSold()
  return (
    <section className="container-lux py-14 lg:py-20">
      <p className="eyebrow animate-fade-up">Pronta-entrega</p>
      <h1 className="animate-fade-up delay-1 mt-4 text-[44px] leading-tight sm:text-[60px]">Prontas para você</h1>
      <div className="animate-fade-up delay-2 mt-4 flex max-w-2xl items-start gap-3 text-[15px] leading-relaxed text-mocha">
        <PackageCheck className="mt-1 h-5 w-5 shrink-0 text-gold" strokeWidth={1.3} />
        <p>Peças já bordadas, em estoque. Não passam pela fila de produção: são separadas e despachadas em até 1 dia útil. Quantidades limitadas por tamanho.</p>
      </div>
      <div className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {readyProducts.map((p, i) => {
          // reservado = já na sacola + já vendido (banco ou pedidos deste aparelho)
          const inCart = (size: number) =>
            sold(p.id, size) +
            items.filter((it) => it.type === 'pronta-entrega' && it.productId === p.id && it.size === size).reduce((a, it) => a + it.qty, 0)
          return (
            <Reveal key={p.id} delay={(i % 3) * 100}>
              <ReadyCard product={p} inCart={inCart} />
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

function ReadyCard({ product: p, inCart }: { product: (typeof readyProducts)[number]; inCart: (size: number) => number }) {
  const firstAvail = p.stock.find((s) => s.qty - inCart(s.size) > 0)?.size ?? null
  const [size, setSize] = useState<number | null>(firstAvail)
  const left = size ? (p.stock.find((s) => s.size === size)?.qty ?? 0) - inCart(size) : 0
  const total = p.stock.reduce((a, s) => a + s.qty, 0)
  return (
    <div>
      <div className="group relative aspect-[4/5] overflow-hidden bg-cream">
        <img src={p.image} alt={p.name} loading="lazy" className="img-hover h-full w-full object-cover" />
        <span className="absolute left-4 top-4 bg-espresso px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-ivory">Pronta-entrega</span>
        {total <= 2 && total > 0 && <span className="absolute right-4 top-4 bg-ivory/90 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-gold-deep">Últimas unidades</span>}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[23px] leading-tight">{p.name}</h3>
          <p className="mt-1 text-[13px] text-mocha">{p.description}</p>
          <p className="mt-1 text-[12px] text-taupe">
            {p.color} · {p.decoration}
          </p>
        </div>
        <p className="shrink-0 pt-1 text-[15px] text-ink">{money(p.price)}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {p.stock.map((s) => {
          const avail = s.qty - inCart(s.size) > 0
          return (
            <button
              key={s.size}
              disabled={!avail}
              onClick={() => setSize(s.size)}
              className={`h-10 rounded-md border px-3 text-[14px] transition ${size === s.size ? 'border-espresso bg-espresso text-ivory' : 'border-linen hover:border-espresso'} disabled:border-sand disabled:text-linen disabled:line-through`}
            >
              {sizeLabel(s.size)} BR
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-[12px] text-mocha">{size ? `${left} ${left === 1 ? 'unidade disponível' : 'unidades disponíveis'} no tamanho ${sizeLabel(size)}` : 'Esgotado'}</p>
      <button
        disabled={!size || left <= 0}
        onClick={() => size && cart.add({ type: 'pronta-entrega', productId: p.id, size, unitPrice: p.price, qty: 1 })}
        className="btn-primary mt-4 w-full"
      >
        {size && left > 0 ? 'Comprar' : 'Indisponível'}
      </button>
    </div>
  )
}

// ——— Inspirações ———
export function Inspirations() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const styles = ['Todas', ...Array.from(new Set(inspirations.map((i) => i.style)))]
  const [f, setF] = useState('Todas')
  const list = inspirations.filter((i) => f === 'Todas' || i.style === f)
  return (
    <section className="container-lux py-14 lg:py-20">
      <SectionTitle eyebrow="Galeria" title="Inspirações do ateliê" text="Peças reais que já saíram das nossas mãos. Gostou de uma? Comece a sua a partir dela." />
      <div className="no-scrollbar -mx-4 mt-10 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {styles.map((s) => (
          <button key={s} onClick={() => setF(s)} className={`chip shrink-0 ${f === s ? 'chip-active' : ''}`}>
            {s}
          </button>
        ))}
      </div>
      <div className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {list.map((i, k) => (
          <Reveal key={i.id} delay={(k % 3) * 80} className="mb-10 break-inside-avoid">
            <div className="group relative overflow-hidden bg-cream">
              <img src={i.image} alt={i.title} loading="lazy" className={`img-hover w-full object-cover ${k % 4 === 1 ? 'aspect-square' : 'aspect-[3/4]'}`} />
              <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-ink/70 to-transparent p-5 pt-16 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                <p className="text-[12px] text-ivory/85">{i.materials}</p>
              </div>
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-taupe">{i.style}</p>
                <p className="mt-1 font-serif text-[22px] leading-tight text-ink">{i.title}</p>
                <p className="mt-1 text-[12.5px] text-mocha sm:hidden">{i.materials}</p>
              </div>
            </div>
            <Link to={`/personalizar/${i.modelId}?insp=${i.id}`} className="btn-link mt-3">
              Quero personalizar uma parecida <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

// ——— Novidades ———
export function News() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  return (
    <section className="container-lux py-14 lg:py-20">
      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow animate-fade-up">Em breve</p>
          <h1 className="animate-fade-up delay-1 mt-4 text-[44px] leading-tight sm:text-[64px]">
            Novidades <em className="text-gold-deep">chegando</em>
          </h1>
          <p className="animate-fade-up delay-2 mt-5 max-w-md text-[15px] leading-relaxed text-mocha">
            Estamos preparando roupas e novas coleções para compor com suas sandálias. Deixe seu e-mail e seja a primeira a saber.
          </p>
          {done ? (
            <p className="animate-fade-in mt-10 flex items-center gap-3 text-[15px] text-ink">
              <Check className="h-5 w-5 text-gold" /> Pronto! Avisaremos você no lançamento.
            </p>
          ) : (
            <form
              className="animate-fade-up delay-3 mt-10 flex max-w-md items-end gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (!/^\S+@\S+\.\S+$/.test(email)) return
                writeJSON('newsletter:' + Date.now(), email)
                setDone(true)
              }}
            >
              <div className="flex-1">
                <label className="label" htmlFor="nl">Seu e-mail</label>
                <input id="nl" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="voce@email.com" />
              </div>
              <button className="btn-primary">
                <Bell className="h-4 w-4" strokeWidth={1.4} /> Avisar
              </button>
            </form>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {comingSoon.map((c, i) => (
            <Reveal key={c.title} delay={i * 120} className={`flex min-h-[200px] flex-col justify-end border border-sand p-6 ${i === 0 ? 'bg-blush/50 sm:row-span-2' : 'bg-cream/70'}`}>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-deep">{c.tag}</p>
              <p className="mt-3 font-serif text-[26px] leading-tight text-ink">{c.title}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-mocha">{c.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
      <p className="mt-16 text-center text-[12px] text-taupe">Área preparada para ativação futura — conteúdo demonstrativo.</p>
    </section>
  )
}
