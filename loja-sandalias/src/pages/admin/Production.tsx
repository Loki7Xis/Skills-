import { ChevronLeft, ChevronRight, GripVertical } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { itemImage } from '../../components/ConfigSummary'
import { ordersRepo, statusLabel, useOrders } from '../../lib/orders'
import type { Order, OrderStatus } from '../../types'
import { AdminTitle, DueChip, StatusPill, itemLine } from './shared'

const COLUMNS: { id: string; title: string; statuses: OrderStatus[]; drop: OrderStatus; tone: string }[] = [
  { id: 'recebidos', title: 'Recebidos', statuses: ['recebido', 'pago'], drop: 'pago', tone: 'border-t-[#C9A770]' },
  { id: 'producao', title: 'Em produção', statuses: ['producao'], drop: 'producao', tone: 'border-t-[#C0714F]' },
  { id: 'finalizados', title: 'Finalizados', statuses: ['finalizado'], drop: 'finalizado', tone: 'border-t-[#6B9A6F]' },
  { id: 'enviados', title: 'Enviados', statuses: ['enviado', 'entregue'], drop: 'enviado', tone: 'border-t-[#6C8FB0]' },
]

export default function Production() {
  const orders = useOrders()
  const [over, setOver] = useState<string | null>(null)
  const move = (o: Order, dir: 1 | -1) => {
    const ci = COLUMNS.findIndex((c) => c.statuses.includes(o.status))
    const target = COLUMNS[ci + dir]
    if (target) ordersRepo.setStatus(o.id, target.drop)
  }
  return (
    <div className="animate-fade-in">
      <AdminTitle eyebrow="Produção" title="Quadro do ateliê">
        <p className="max-w-sm text-[12.5px] text-mocha">Arraste os cartões entre as colunas (ou use as setas no celular). Cada cartão traz o que precisa ser montado.</p>
      </AdminTitle>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {COLUMNS.map((col, ci) => {
          const list = orders
            .filter((o) => col.statuses.includes(o.status))
            .sort((a, b) => a.productionDueAt.localeCompare(b.productionDueAt))
          return (
            <section
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(col.id)
              }}
              onDragLeave={() => setOver((v) => (v === col.id ? null : v))}
              onDrop={(e) => {
                e.preventDefault()
                setOver(null)
                const id = e.dataTransfer.getData('text/plain')
                const o = ordersRepo.get(id)
                if (o && !col.statuses.includes(o.status)) ordersRepo.setStatus(id, col.drop)
              }}
              className={`w-[82vw] shrink-0 snap-start border border-t-[3px] border-sand bg-[#FBF9F5] transition sm:w-[340px] lg:w-auto ${col.tone} ${over === col.id ? 'bg-cream ring-1 ring-gold' : ''}`}
            >
              <header className="flex items-center justify-between px-4 py-3">
                <h2 className="text-[20px]">{col.title}</h2>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[12px] text-mocha ring-1 ring-sand">{list.length}</span>
              </header>
              <ul className="min-h-[200px] space-y-3 px-3 pb-4">
                {list.map((o) => (
                  <li
                    key={o.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', o.id)}
                    className="animate-slide-up cursor-grab border border-sand bg-white p-3.5 shadow-[0_1px_0_rgba(0,0,0,0.03)] transition hover:shadow-soft active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/admin/pedidos/${o.id}`} className="font-serif text-[19px] leading-none text-ink hover:text-gold-deep">
                        #{o.number}
                      </Link>
                      <GripVertical className="hidden h-4 w-4 text-linen lg:block" />
                    </div>
                    <p className="mt-1 text-[12px] text-mocha">{o.customer.name}</p>
                    <div className="mt-3 space-y-2">
                      {o.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-2.5">
                          <img src={itemImage(it)} alt="" className="h-11 w-11 shrink-0 bg-cream object-cover" />
                          <p className="text-[12.5px] leading-snug text-espresso">{itemLine(it)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusPill status={o.status} label={statusLabel(o.status)} />
                        <DueChip order={o} />
                      </div>
                      <div className="flex">
                        <button disabled={ci === 0} onClick={() => move(o, -1)} className="grid h-7 w-7 place-items-center rounded-full text-mocha hover:bg-cream disabled:opacity-20" aria-label="Voltar etapa">
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button disabled={ci === COLUMNS.length - 1} onClick={() => move(o, 1)} className="grid h-7 w-7 place-items-center rounded-full text-mocha hover:bg-cream disabled:opacity-20" aria-label="Avançar etapa">
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
                {!list.length && <li className="grid h-28 place-items-center border border-dashed border-sand text-[12px] text-taupe">Solte um pedido aqui</li>}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
