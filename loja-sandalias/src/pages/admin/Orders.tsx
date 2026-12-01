import { Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { STATUS_FLOW, statusLabel, useOrders } from '../../lib/orders'
import { money } from '../../lib/pricing'
import type { OrderStatus } from '../../types'
import { fmtDate } from '../OrderConfirmation'
import { AdminTitle, DueChip, StatusPill, itemLine } from './shared'

export default function Orders() {
  const orders = useOrders()
  const [q, setQ] = useState('')
  const [st, setSt] = useState<OrderStatus | 'todos'>('todos')
  const list = orders.filter((o) => {
    if (st !== 'todos' && o.status !== st) return false
    const s = q.trim().toLowerCase()
    if (!s) return true
    return String(o.number).includes(s) || o.customer.name.toLowerCase().includes(s) || o.items.map(itemLine).join(' ').toLowerCase().includes(s)
  })
  return (
    <div className="animate-fade-in">
      <AdminTitle eyebrow="Pedidos" title={`${orders.length} pedidos`} />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por número, cliente ou modelo" className="w-full border border-sand bg-white py-2.5 pl-10 pr-3 text-[14px] focus:border-espresso focus:outline-none" />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {(['todos', ...STATUS_FLOW.map((s) => s.id)] as const).map((s) => (
            <button key={s} onClick={() => setSt(s)} className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] ${st === s ? 'bg-espresso text-ivory' : 'bg-white text-espresso ring-1 ring-sand'}`}>
              {s === 'todos' ? 'Todos' : STATUS_FLOW.find((x) => x.id === s)?.short}
            </button>
          ))}
        </div>
      </div>

      {/* desktop */}
      <div className="mt-6 hidden overflow-hidden border border-sand bg-white md:block">
        <table className="w-full text-left text-[13.5px]">
          <thead className="border-b border-sand bg-cream/50 text-[11px] uppercase tracking-[0.14em] text-mocha">
            <tr>
              <th className="px-5 py-3 font-normal">Nº</th>
              <th className="px-3 py-3 font-normal">Cliente</th>
              <th className="px-3 py-3 font-normal">Data</th>
              <th className="px-3 py-3 font-normal">Produto e personalização</th>
              <th className="px-3 py-3 text-right font-normal">Valor</th>
              <th className="px-5 py-3 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {list.map((o) => (
              <tr key={o.id} className="cursor-pointer transition hover:bg-cream/40">
                <td className="px-5 py-4"><Link to={`/admin/pedidos/${o.id}`} className="font-serif text-[18px] text-ink">#{o.number}</Link></td>
                <td className="px-3 py-4"><Link to={`/admin/pedidos/${o.id}`} className="block">{o.customer.name}<span className="block text-[12px] text-mocha">{o.address.city}/{o.address.state}</span></Link></td>
                <td className="whitespace-nowrap px-3 py-4 text-mocha">{fmtDate(o.createdAt, true)}</td>
                <td className="max-w-[360px] px-3 py-4 text-[12.5px] text-espresso">
                  <Link to={`/admin/pedidos/${o.id}`} className="block">{o.items.map((it) => <span key={it.id} className="block truncate">{itemLine(it)}</span>)}</Link>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right">{money(o.total)}</td>
                <td className="px-5 py-4">
                  <div className="flex flex-col items-start gap-1">
                    <StatusPill status={o.status} label={statusLabel(o.status)} />
                    <DueChip order={o} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* mobile */}
      <ul className="mt-6 space-y-3 md:hidden">
        {list.map((o) => (
          <li key={o.id}>
            <Link to={`/admin/pedidos/${o.id}`} className="block border border-sand bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-serif text-[20px] text-ink">#{o.number}</span>
                <StatusPill status={o.status} label={statusLabel(o.status)} />
              </div>
              <p className="mt-1 text-[14px] text-ink">{o.customer.name}</p>
              {o.items.map((it) => <p key={it.id} className="text-[12px] text-mocha">{itemLine(it)}</p>)}
              <div className="mt-3 flex items-center justify-between text-[12.5px]">
                <span className="text-mocha">{fmtDate(o.createdAt, true)}</span>
                <span className="flex items-center gap-2"><DueChip order={o} /> {money(o.total)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!list.length && <p className="py-16 text-center text-mocha">Nenhum pedido encontrado.</p>}
    </div>
  )
}
