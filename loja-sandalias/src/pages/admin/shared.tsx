import { getModel } from '../../data/models'
import { materials, sizeLabel } from '../../data/options'
import { getReady } from '../../data/catalog'
import type { CartItem, Order, OrderStatus } from '../../types'

export const STATUS_STYLE: Record<OrderStatus, string> = {
  recebido: 'bg-[#F3E6D3] text-[#7A5A2E]',
  pago: 'bg-[#E7E2F1] text-[#4E4373]',
  producao: 'bg-[#F7DCCF] text-[#8A3E1F]',
  finalizado: 'bg-[#DDEBDD] text-[#2F5D34]',
  enviado: 'bg-[#DCE7F0] text-[#2C4E6B]',
  entregue: 'bg-[#E6E3DE] text-[#4D463F]',
}

export function StatusPill({ status, label }: { status: OrderStatus; label: string }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] ${STATUS_STYLE[status]}`}>{label}</span>
}

export function itemLine(it: CartItem) {
  if (it.type === 'personalizada') {
    const m = getModel(it.config.modelId)
    const mats = it.config.materials.map((id) => materials.find((x) => x.id === id)?.name).join(', ')
    return `${m?.name ?? ''} — tam. ${sizeLabel(it.config.size)} — ${mats || 'sem aplicações'}${it.qty > 1 ? ` (${it.qty} pares)` : ''}`
  }
  const p = getReady(it.productId)
  return `${p?.name ?? ''} — tam. ${sizeLabel(it.size)} — pronta-entrega${it.qty > 1 ? ` (${it.qty})` : ''}`
}

export function daysLeft(o: Order) {
  const ms = new Date(o.productionDueAt).getTime() - Date.now()
  return Math.ceil(ms / 86400000)
}

export function DueChip({ order }: { order: Order }) {
  if (['finalizado', 'enviado', 'entregue'].includes(order.status)) return null
  const d = daysLeft(order)
  const cls = d < 0 ? 'bg-red-100 text-red-800' : d <= 1 ? 'bg-amber-100 text-amber-800' : 'bg-cream text-mocha'
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] ${cls}`}>{d < 0 ? `${-d}d atrasado` : d === 0 ? 'vence hoje' : `${d}d p/ produzir`}</span>
}

export function AdminTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-[36px] leading-tight sm:text-[42px]">{title}</h1>
      </div>
      {children}
    </div>
  )
}
