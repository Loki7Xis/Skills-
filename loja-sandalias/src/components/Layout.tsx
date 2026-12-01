import { Instagram, Menu, MessageCircle, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { brand, operation } from '../config/brand'
import { money } from '../lib/pricing'
import { cart, useCart } from '../store/cart'
import type { CartItem } from '../types'
import { itemImage, itemTitle } from './ConfigSummary'
import { BrandSeal, Logo } from './ui'

const NAV = [
  { to: '/modelos', label: 'Modelos' },
  { to: '/personalizar', label: 'Personalizar' },
  { to: '/inspiracoes', label: 'Inspirações' },
  { to: '/pronta-entrega', label: 'Pronta-entrega' },
  { to: '/novidades', label: 'Novidades' },
]

export function StoreLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AddedToBag />
    </div>
  )
}

function Header() {
  const items = useCart()
  const count = items.reduce((a, i) => a + i.qty, 0)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [bump, setBump] = useState(0)
  const { pathname } = useLocation()
  const transparent = pathname === '/' && !scrolled && !open

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setOpen(false)
  }, [pathname])
  useEffect(() => cart.onAdded(() => setBump((b) => b + 1)), [])

  return (
    <>
      <div className="bg-espresso py-2 text-center text-[11px] uppercase tracking-[0.2em] text-ivory/85">
        Produção artesanal em até {operation.productionDays} dias<span className="hidden sm:inline"> · Frete grátis acima de {money(operation.freeShippingFrom)}</span>
      </div>
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ${transparent ? 'bg-transparent' : 'border-b border-sand/70 bg-ivory/90 backdrop-blur-md'}`}
      >
        <div className="container-lux flex h-[72px] items-center justify-between gap-4">
          <button className="-ml-2 p-2 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="h-5 w-5" strokeWidth={1.4} /> : <Menu className="h-5 w-5" strokeWidth={1.4} />}
          </button>
          <Link to="/" className="lg:mr-10" aria-label="Início">
            <Logo />
          </Link>
          <nav className="hidden flex-1 items-center gap-8 lg:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `relative py-2 text-[12px] uppercase tracking-[0.18em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
                    isActive ? 'text-ink after:scale-x-100' : 'text-mocha after:scale-x-0 hover:text-ink hover:after:scale-x-100'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <Link to="/admin" className="hidden rounded-full px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-mocha hover:text-ink md:block">
              Painel
            </Link>
            <Link to="/carrinho" className="relative p-2" aria-label={`Sacola com ${count} itens`}>
              <ShoppingBag className="h-5 w-5" strokeWidth={1.4} />
              {count > 0 && (
                <span key={bump} className="animate-bump absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-normal text-white">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
        {open && (
          <nav className="animate-fade-in border-t border-sand bg-ivory lg:hidden">
            <div className="container-lux flex flex-col py-4">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} className="border-b border-sand/60 py-4 font-serif text-2xl text-ink">
                  {n.label}
                </NavLink>
              ))}
              <NavLink to="/carrinho" className="border-b border-sand/60 py-4 font-serif text-2xl text-ink">
                Sacola ({count})
              </NavLink>
              <NavLink to="/admin" className="py-4 text-[12px] uppercase tracking-[0.18em] text-mocha">
                Painel da proprietária (demo)
              </NavLink>
            </div>
          </nav>
        )}
      </header>
    </>
  )
}

function Footer() {
  return (
    <footer className="mt-24 bg-espresso text-ivory/80">
      <div className="container-lux grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <BrandSeal size={112} />
          <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-ivory/60">
            Sandálias bordadas à mão, peça por peça, com pérolas, cristais e pedrarias escolhidos por você.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-5 text-gold-soft">Loja</p>
          <ul className="space-y-3 text-[14px]">
            <li><Link to="/modelos" className="hover:text-white">Modelos</Link></li>
            <li><Link to="/personalizar" className="hover:text-white">Personalizar</Link></li>
            <li><Link to="/pronta-entrega" className="hover:text-white">Pronta-entrega</Link></li>
            <li><Link to="/inspiracoes" className="hover:text-white">Inspirações</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-5 text-gold-soft">Ateliê</p>
          <ul className="space-y-3 text-[14px]">
            <li>Produção em até {operation.productionDays} dias</li>
            <li>Envio para todo o Brasil</li>
            <li>{brand.city}</li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-5 text-gold-soft">Contato</p>
          <ul className="space-y-3 text-[14px]">
            <li className="flex items-center gap-2"><Instagram className="h-4 w-4" strokeWidth={1.4} /> {brand.instagram}</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4" strokeWidth={1.4} /> WhatsApp</li>
            <li>{brand.email}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-lux flex flex-col gap-2 py-6 text-[11px] uppercase tracking-[0.16em] text-ivory/40 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {brand.name}</span>
          <span>{operation.demoNotice}</span>
        </div>
      </div>
    </footer>
  )
}

function AddedToBag() {
  const [item, setItem] = useState<CartItem | null>(null)
  const navigate = useNavigate()
  useEffect(() => cart.onAdded((i) => setItem(i)), [])
  useEffect(() => {
    if (!item) return
    const t = setTimeout(() => setItem(null), 6000)
    return () => clearTimeout(t)
  }, [item])
  if (!item) return null
  const img = itemImage(item)
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-6 sm:top-28 sm:bottom-auto sm:w-[380px]">
      <div className="animate-slide-up border border-sand bg-ivory p-5 shadow-lift">
        <div className="flex items-start justify-between">
          <p className="eyebrow">Adicionado à sacola</p>
          <button onClick={() => setItem(null)} aria-label="Fechar" className="-mr-1 -mt-1 p-1 text-mocha hover:text-ink">
            <X className="h-4 w-4" strokeWidth={1.4} />
          </button>
        </div>
        <div className="mt-4 flex gap-4">
          {img && <img src={img} alt="" className="h-20 w-20 shrink-0 bg-cream object-cover" />}
          <div>
            <p className="font-serif text-xl text-ink">{itemTitle(item)}</p>
            <p className="mt-1 text-[13px] text-mocha">{item.type === 'personalizada' ? `Nº ${item.config.size} · personalizada` : `Nº ${item.size} · pronta-entrega`}</p>
            <p className="mt-1 text-[14px] text-ink">{money(item.unitPrice)}</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button className="btn-ghost px-3 py-2.5" onClick={() => setItem(null)}>Continuar</button>
          <button className="btn-primary px-3 py-2.5" onClick={() => { setItem(null); navigate('/carrinho') }}>Ver sacola</button>
        </div>
      </div>
    </div>
  )
}
