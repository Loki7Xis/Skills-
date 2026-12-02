import { ExternalLink, KanbanSquare, LayoutDashboard, ListOrdered, LogOut, Package } from 'lucide-react'
import { useCatalog } from '../../lib/catalog'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { BrandSeal, DemoBadge, Logo } from '../../components/ui'
import { brand } from '../../config/brand'

// Autenticação SIMULADA — substituir por Supabase Auth (ou similar) na versão final.
const KEY = 'andefirme:admin-session'
const isLogged = () => {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

const NAV = [
  { to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ListOrdered },
  { to: '/admin/producao', label: 'Produção', icon: KanbanSquare },
  { to: '/admin/produtos', label: 'Produtos', icon: Package },
]

export default function AdminLayout() {
  useCatalog()
  const [logged, setLogged] = useState(isLogged)
  if (!logged) return <Login onLogin={() => setLogged(true)} />
  const logout = () => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      /* noop */
    }
    setLogged(false)
  }
  return (
    <div className="min-h-screen bg-[#F7F3EC] lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="no-print hidden border-r border-sand bg-ivory lg:flex lg:h-screen lg:flex-col lg:sticky lg:top-0">
        <div className="p-6">
          <Link to="/">
            <Logo />
          </Link>
          <DemoBadge className="mt-4" />
        </div>
        <nav className="mt-4 flex flex-col gap-1 px-3">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] transition ${isActive ? 'bg-espresso text-ivory' : 'text-espresso hover:bg-cream'}`}
            >
              <n.icon className="h-4 w-4" strokeWidth={1.4} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-1 p-3">
          <Link to="/" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] text-mocha hover:bg-cream">
            <ExternalLink className="h-4 w-4" strokeWidth={1.4} /> Ver loja
          </Link>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[13px] text-mocha hover:bg-cream">
            <LogOut className="h-4 w-4" strokeWidth={1.4} /> Sair
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="no-print sticky top-0 z-30 border-b border-sand bg-ivory/95 backdrop-blur lg:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <Link to="/"><Logo compact /></Link>
            <DemoBadge />
            <button onClick={logout} aria-label="Sair" className="p-2 text-mocha"><LogOut className="h-4 w-4" /></button>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px] ${isActive ? 'bg-espresso text-ivory' : 'bg-cream text-espresso'}`}
              >
                <n.icon className="h-3.5 w-3.5" strokeWidth={1.4} /> {n.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('atelie@' + brand.name.toLowerCase().replace(/\s/g, '') + '.com.br')
  const [pass, setPass] = useState('demonstracao')
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src="img/modelos/noite-gala.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-ink/40" />
        <div className="absolute bottom-12 left-12 max-w-sm text-ivory">
          <p className="font-serif text-[40px] leading-tight">Cada pedido, organizado do jeito certo.</p>
        </div>
      </div>
      <div className="grid place-items-center bg-ivory px-6 py-16">
        <form
          className="w-full max-w-sm animate-fade-up"
          onSubmit={(e) => {
            e.preventDefault()
            try {
              sessionStorage.setItem(KEY, '1')
            } catch {
              /* noop */
            }
            onLogin()
          }}
        >
          <BrandSeal size={120} />
          <h1 className="mt-8 text-[36px] leading-tight">Painel {brand.name}</h1>
          <p className="mt-2 text-[14px] text-mocha">Área restrita à proprietária.</p>
          <div className="mt-10 space-y-6">
            <div>
              <label className="label" htmlFor="ae">E-mail</label>
              <input id="ae" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="ap">Senha</label>
              <input id="ap" type="password" className="field" value={pass} onChange={(e) => setPass(e.target.value)} />
            </div>
          </div>
          <button className="btn-primary mt-10 w-full">Entrar</button>
          <p className="mt-4 text-center text-[12px] text-taupe">Demonstração: acesso liberado com os dados preenchidos. Na versão final, login real com senha.</p>
          <Link to="/" className="mt-8 block text-center text-[11px] uppercase tracking-[0.16em] text-mocha hover:text-ink">← Voltar à loja</Link>
        </form>
      </div>
    </div>
  )
}
