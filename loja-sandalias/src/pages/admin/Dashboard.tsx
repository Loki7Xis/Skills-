import { useCatalog } from '../../lib/catalog'
import { ArrowRight, Clock, Hammer, Inbox, RotateCcw, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getModel } from '../../data/models'
import { ordersRepo, statusLabel, useOrders } from '../../lib/orders'
import { isRemote } from '../../lib/remote'
import { money } from '../../lib/pricing'
import { fmtDate } from '../OrderConfirmation'
import { AdminTitle, DueChip, StatusPill, itemLine } from './shared'

export default function Dashboard() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const orders = useOrders()
  const [confirming, setConfirming] = useState(false)
  const received = orders.filter((o) => o.status === 'recebido' || o.status === 'pago')
  const inProd = orders.filter((o) => o.status === 'producao')
  const done = orders.filter((o) => ['finalizado', 'enviado', 'entregue'].includes(o.status))
  const total = orders.reduce((a, o) => a + o.total, 0)

  const counts = new Map<string, number>()
  orders.forEach((o) =>
    o.items.forEach((it) => {
      if (it.type !== 'personalizada') return
      counts.set(it.config.modelId, (counts.get(it.config.modelId) ?? 0) + it.qty)
    }),
  )
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const max = top[0]?.[1] ?? 1
  const queue = [...received, ...inProd].sort((a, b) => a.productionDueAt.localeCompare(b.productionDueAt)).slice(0, 5)

  return (
    <div className="animate-fade-in">
      <AdminTitle eyebrow="Visão geral" title="Bom dia, ateliê">
        {!isRemote && (
        <button
          onClick={() => {
            if (!confirming) return setConfirming(true)
            ordersRepo.resetDemo()
            setConfirming(false)
          }}
          onBlur={() => setConfirming(false)}
          className={`inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] ${confirming ? 'text-red-800' : 'text-mocha hover:text-ink'}`}
        >
          <RotateCcw className="h-3.5 w-3.5" /> {confirming ? 'Clique de novo: apaga pedidos da demo' : 'Restaurar exemplos'}
        </button>
        )}
      </AdminTitle>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {[
          { icon: Inbox, label: 'Pedidos recebidos', value: received.length, hint: 'aguardando produção' },
          { icon: Hammer, label: 'Em produção', value: inProd.length, hint: 'na bancada agora' },
          { icon: Clock, label: 'Finalizados', value: done.length, hint: 'prontos, enviados ou entregues' },
          { icon: Wallet, label: 'Total vendido', value: money(total), hint: 'valores demonstrativos' },
        ].map((s, i) => (
          <div key={s.label} className="animate-slide-up border border-sand bg-white p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <s.icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
            <p className="mt-4 font-serif text-[34px] leading-none text-ink">{s.value}</p>
            <p className="mt-2 text-[13px] text-espresso">{s.label}</p>
            <p className="text-[11.5px] text-taupe">{s.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="border border-sand bg-white">
          <div className="flex items-center justify-between border-b border-sand px-5 py-4">
            <h2 className="text-[22px]">Últimos pedidos</h2>
            <Link to="/admin/pedidos" className="btn-link text-[11px]">Todos <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <ul className="divide-y divide-sand">
            {orders.slice(0, 6).map((o) => (
              <li key={o.id}>
                <Link to={`/admin/pedidos/${o.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-cream/50">
                  <span className="w-14 font-serif text-[18px] text-ink">#{o.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] text-ink">{o.customer.name}</span>
                    <span className="block truncate text-[12px] text-mocha">{o.items.map(itemLine).join(' · ')}</span>
                  </span>
                  <span className="hidden text-[12px] text-mocha sm:block">{fmtDate(o.createdAt, true)}</span>
                  <StatusPill status={o.status} label={statusLabel(o.status)} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="border border-sand bg-white p-5">
            <h2 className="text-[22px]">Fila de produção</h2>
            <p className="text-[12px] text-mocha">Ordenada pelo prazo mais próximo</p>
            <ul className="mt-4 space-y-3">
              {queue.map((o) => (
                <li key={o.id}>
                  <Link to={`/admin/pedidos/${o.id}`} className="flex items-center justify-between gap-3 text-[13px] hover:text-ink">
                    <span className="min-w-0 truncate">
                      <span className="text-ink">#{o.number}</span> <span className="text-mocha">— {o.items.map(itemLine).join(' · ')}</span>
                    </span>
                    <DueChip order={o} />
                  </Link>
                </li>
              ))}
              {!queue.length && <li className="text-[13px] text-mocha">Nenhum pedido aguardando. ✓</li>}
            </ul>
            <Link to="/admin/producao" className="btn-ghost mt-5 w-full py-2.5">Abrir quadro de produção</Link>
          </section>

          <section className="border border-sand bg-white p-5">
            <h2 className="text-[22px]">Mais pedidos</h2>
            <ul className="mt-4 space-y-3">
              {top.map(([id, n]) => (
                <li key={id}>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-ink">{getModel(id)?.name}</span>
                    <span className="text-mocha">{n} {n === 1 ? 'par' : 'pares'}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 bg-cream">
                    <div className="h-full bg-gold transition-all duration-700" style={{ width: `${(n / max) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
