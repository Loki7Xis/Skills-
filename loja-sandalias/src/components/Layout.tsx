import { Instagram, MessageCircle, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { brand, operation, whatsappLink } from '../config/brand'
import { isRemote } from '../lib/remote'
import { money } from '../lib/pricing'
import { cart, useCart } from '../store/cart'
import { useCatalog } from '../lib/catalog'
import type { CartItem } from '../types'
import { itemImage, itemTitle } from './ConfigSummary'
import { Intro } from './Intro'
import { BrandSeal, Logo } from './ui'
import { sizeLabel } from '../data/options'

const NAV = [
  { to: '/modelos', label: 'Modelos' },
  { to: '/personalizar', label: 'Personalizar' },
  { to: '/inspiracoes', label: 'Inspirações' },
  { to: '/pronta-entrega', label: 'Pronta-entrega' },
  { to: '/novidades', label: 'Novidades' },
]

export function StoreLayout() {
  useCatalog()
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
      <WhatsAppButton />
      <AddedToBag />
      <Intro />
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
  const transparent = pathname === '/' && !scrolled
  // sobre o hero escuro da página inicial, o cabeçalho usa texto claro
  const dark = open || (transparent && brand.heroStyle === 'escuro')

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
      <div className="bg-espresso py-2 text-center text-[11px] tracking-[0.08em] text-ivory/80">
        Produção artesanal em até {operation.productionDays} dias<span className="hidden sm:inline">, frete grátis acima de {money(operation.freeShippingFrom)}</span>
      </div>
      <header
        className={`sticky top-0 transition-[background-color,box-shadow,border-color,color] duration-500 ${
          open
            ? 'z-[60] border-b border-transparent bg-transparent text-ivory'
            : transparent
              ? `z-40 border-b border-transparent bg-transparent ${dark ? 'text-ivory' : ''}`
              : 'z-40 border-b border-sand/70 bg-ivory/90 shadow-[0_8px_30px_-20px_rgba(30,27,24,0.35)] backdrop-blur-md'
        }`}
      >
        <div className={`container-lux flex items-center justify-between gap-4 transition-[height] duration-500 ${scrolled ? 'h-[60px]' : 'h-[76px]'}`}>
          <MenuButton open={open} dark={dark} onClick={() => setOpen((o) => !o)} />
          <Link to="/" className={`origin-left transition-transform duration-500 lg:mr-10 ${scrolled ? 'scale-[0.9]' : ''}`} aria-label="Início">
            <Logo light={dark} />
          </Link>
          <nav className="hidden flex-1 items-center gap-8 lg:flex" aria-label="Principal">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `relative py-2 text-[13px] tracking-[0.04em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
                    dark
                      ? isActive ? 'text-ivory after:scale-x-100' : 'text-ivory/75 after:scale-x-0 hover:text-ivory hover:after:scale-x-100'
                      : isActive ? 'text-ink after:scale-x-100' : 'text-mocha after:scale-x-0 hover:text-ink hover:after:scale-x-100'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <Link to="/admin" className={`hidden rounded-full px-3 py-2 text-[12.5px] md:block ${dark ? 'text-ivory/70 hover:text-ivory' : 'text-mocha hover:text-ink'}`}>
              Painel
            </Link>
            <Link to="/carrinho" className={`relative grid h-11 w-11 place-items-center rounded-full transition ${dark ? "hover:bg-white/10" : "hover:bg-cream"}`} aria-label={`Sacola com ${count} itens`}>
              <ShoppingBag className="h-5 w-5" strokeWidth={1.4} />
              {count > 0 && (
                <span key={bump} className="animate-bump absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-normal text-white">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} count={count} />
    </>
  )
}

/** Três barrinhas que se transformam em X. */
function MenuButton({ open, dark, onClick }: { open: boolean; dark: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={open ? 'Fechar menu' : 'Abrir menu'}
      aria-expanded={open}
      aria-controls="menu-mobile"
      className={`group relative -ml-2 grid h-11 w-11 place-items-center rounded-full transition-colors lg:hidden ${dark ? 'text-ivory hover:bg-white/10' : 'text-ink hover:bg-cream'}`}
    >
      <span className="relative block h-[14px] w-[22px]">
        <span className={`burger-line top-0 ${open ? 'translate-y-[6px] rotate-45' : 'group-hover:w-[16px]'}`} />
        <span className={`burger-line top-[6px] ${open ? 'scale-x-0 opacity-0' : ''}`} />
        <span className={`burger-line top-[12px] ${open ? '-translate-y-[6px] -rotate-45' : 'w-[14px] group-hover:w-[22px]'}`} />
      </span>
    </button>
  )
}

function MobileMenu({ open, onClose, count }: { open: boolean; onClose: () => void; count: number }) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  const links = [...NAV, { to: '/carrinho', label: count ? `Sacola (${count})` : 'Sacola' }]
  return (
    <div id="menu-mobile" aria-hidden={!open} className={`mobile-menu fixed inset-0 z-50 lg:hidden ${open ? 'is-open' : ''}`}>
      <div className="mobile-menu-bg absolute inset-0 bg-espresso" onClick={onClose} />
      <nav className="relative flex h-full flex-col px-6 pb-10 pt-28" aria-label="Menu">
        <ul className="space-y-1">
          {links.map((n, i) => (
            <li key={n.to} className="mobile-menu-item" style={{ transitionDelay: open ? `${120 + i * 55}ms` : '0ms' }}>
              <NavLink
                to={n.to}
                tabIndex={open ? 0 : -1}
                className={({ isActive }) => `flex items-baseline gap-4 py-2.5 font-serif text-[38px] leading-tight transition-colors ${isActive ? 'text-gold-soft' : 'text-ivory hover:text-gold-soft'}`}
              >
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mobile-menu-item mt-auto border-t border-white/10 pt-6 text-[13px] text-ivory/60" style={{ transitionDelay: open ? '520ms' : '0ms' }}>
          <Link to="/admin" tabIndex={open ? 0 : -1} className="block py-2 text-ivory/80 hover:text-ivory">Painel da proprietária</Link>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="mt-2 flex items-center gap-2 py-1 hover:text-ivory">
            <MessageCircle className="h-4 w-4" strokeWidth={1.4} /> WhatsApp {brand.whatsappDisplay}
          </a>
          <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="flex items-center gap-2 py-1 hover:text-ivory">
            <Instagram className="h-4 w-4" strokeWidth={1.4} /> {brand.instagram}
          </a>
          <p className="mt-1">Produção em até {operation.productionDays} dias</p>
        </div>
      </nav>
    </div>
  )
}

/** Botão flutuante de WhatsApp. Some nas telas com barra fixa embaixo. */
function WhatsAppButton() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/personalizar') || pathname.startsWith('/checkout')) return null
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Mais informações pelo WhatsApp ${brand.whatsappDisplay}`}
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-espresso py-3 pl-3 pr-3 text-ivory shadow-lg ring-1 ring-gold/40 transition hover:bg-black sm:pr-5"
    >
      <MessageCircle className="h-6 w-6 text-gold-soft" strokeWidth={1.5} />
      <span className="hidden text-[13px] tracking-[0.04em] sm:inline">Mais informações</span>
    </a>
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
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <MessageCircle className="h-4 w-4" strokeWidth={1.4} /> {brand.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <Instagram className="h-4 w-4" strokeWidth={1.4} /> {brand.instagram}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-lux flex flex-col gap-2 py-6 text-[11px] uppercase tracking-[0.16em] text-ivory/40 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {brand.name}</span>
          {!isRemote && <span>{operation.demoNotice}</span>}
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
            <p className="mt-1 text-[13px] text-mocha">{item.type === 'personalizada' ? `Tam. ${sizeLabel(item.config.size)} · personalizada` : `Tam. ${sizeLabel(item.size)} · pronta-entrega`}</p>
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
