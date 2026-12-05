import { useCatalog } from '../../lib/catalog'
import { ArrowLeft, Check, ChevronRight, MessageCircle, Printer, Trash2 } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { configRows, itemImage, itemTitle, ReadySummary } from '../../components/ConfigSummary'
import { getModel } from '../../data/models'
import { MontageView } from '../../montage/MontageView'
import { getCabedal } from '../../montage/cabedais'
import { STATUS_FLOW, ordersRepo, statusLabel, useOrders } from '../../lib/orders'
import { money } from '../../lib/pricing'
import { fmtDate } from '../OrderConfirmation'
import type { Order } from '../../types'
import { DueChip, StatusPill } from './shared'

const SandalViewer = lazy(() => import('../../three/SandalViewer').then((m) => ({ default: m.SandalViewer })))

export default function OrderDetail() {
  useCatalog() // redesenha quando o catálogo chega do banco
  const { id = '' } = useParams()
  useOrders()
  const o = ordersRepo.get(id)
  if (!o)
    return (
      <div className="py-20 text-center">
        <p className="text-mocha">Pedido não encontrado.</p>
        <Link to="/admin/pedidos" className="btn-ghost mt-6">Voltar</Link>
      </div>
    )
  const idx = STATUS_FLOW.findIndex((s) => s.id === o.status)
  const nextStatus = STATUS_FLOW[idx + 1]
  const phone = o.customer.phone.replace(/\D/g, '')
  const wa = `https://wa.me/55${phone}?text=${encodeURIComponent(`Olá, ${o.customer.name.split(' ')[0]}! Seu pedido #${o.number} está: ${statusLabel(o.status)}.`)}`

  return (
    <div className="animate-fade-in">
      <Link to="/admin/pedidos" className="no-print inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mocha hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Pedidos
      </Link>
      <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Ficha de produção</p>
          <h1 className="mt-2 flex flex-wrap items-center gap-3 text-[40px] leading-tight">
            Pedido #{o.number} <StatusPill status={o.status} label={statusLabel(o.status)} /> <DueChip order={o} />
          </h1>
          <p className="mt-1 text-[13px] text-mocha">
            Recebido em {fmtDate(o.createdAt, true)} · produção até <strong className="font-normal text-ink">{fmtDate(o.productionDueAt)}</strong>
          </p>
        </div>
        <div className="no-print flex gap-2">
          <button onClick={() => window.print()} className="btn-ghost px-4 py-2.5"><Printer className="h-4 w-4" strokeWidth={1.4} /> Imprimir</button>
          <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2.5"><MessageCircle className="h-4 w-4" strokeWidth={1.4} /> Cliente</a>
          <DeleteOrder id={o.id} number={o.number} />
        </div>
      </div>

      {/* STATUS */}
      <section className="no-print mt-8 border border-sand bg-white p-5">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {STATUS_FLOW.map((s, i) => (
            <button key={s.id} onClick={() => ordersRepo.setStatus(o.id, s.id)} className="group flex shrink-0 items-center gap-1">
              <span
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-[12px] transition ${
                  i < idx ? 'text-espresso' : i === idx ? 'bg-espresso text-ivory' : 'text-taupe group-hover:text-espresso'
                }`}
              >
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${i <= idx ? 'bg-gold text-white' : 'ring-1 ring-linen'}`}>
                  {i < idx ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                {s.label}
              </span>
              {i < STATUS_FLOW.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-linen" />}
            </button>
          ))}
        </div>
        {nextStatus && (
          <button onClick={() => ordersRepo.setStatus(o.id, nextStatus.id)} className="btn-primary mt-4">
            Marcar como “{nextStatus.label}”
          </button>
        )}
        <p className="mt-3 text-[11.5px] text-taupe">
          Histórico: {o.history.map((h) => `${statusLabel(h.status)} (${fmtDate(h.at, true)})`).join(' → ')}
        </p>
      </section>

      {/* ITENS */}
      <div className="mt-8 space-y-6">
        {o.items.map((it, k) => (
          <section key={it.id} className="grid overflow-hidden border border-sand bg-white lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div className="viewer-bg relative h-[320px] border-b border-sand lg:h-auto lg:min-h-[420px] lg:border-b-0 lg:border-r">
              {it.type === 'personalizada' ? (
                <Suspense fallback={null}>
                  <div className="absolute inset-0">
                    {getCabedal(it.config.montage?.cabedal) ? (
                      <div className="grid h-full grid-cols-2 gap-2 p-3">
                        <figure className="relative overflow-hidden bg-cream">
                          <img src={getCabedal(it.config.montage?.cabedal)!.img} alt="" className="h-full w-full object-cover" />
                          <figcaption className="absolute inset-x-0 bottom-0 bg-ivory/90 px-2 py-1 text-[11px] text-ink">Cabedal {getCabedal(it.config.montage?.cabedal)!.name}</figcaption>
                        </figure>
                        <figure className="relative overflow-hidden bg-cream">
                          <img src={getModel(it.config.modelId)?.images[0]} alt="" className="h-full w-full object-cover" />
                          <figcaption className="absolute inset-x-0 bottom-0 bg-ivory/90 px-2 py-1 text-[11px] text-ink">Modelo de referência</figcaption>
                        </figure>
                      </div>
                    ) : it.config.montage ? (
                      <MontageView config={it.config} className="h-full w-full p-3" />
                    ) : (
                      <SandalViewer config={it.config} pair className="h-full w-full" fallbackImage={getModel(it.config.modelId)?.images[0]} />
                    )}
                  </div>
                </Suspense>
              ) : null}
              {it.type !== 'personalizada' && <img src={itemImage(it)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <span className="pointer-events-none absolute left-4 top-4 bg-ivory/90 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-espresso">
                Item {k + 1} de {o.items.length}
              </span>
            </div>
            <div className="p-6">
              <p className="text-[10px] uppercase tracking-[0.18em] text-gold-deep">{it.type === 'personalizada' ? 'Personalizada — montar sob encomenda' : 'Pronta-entrega — separar do estoque'}</p>
              <h2 className="mt-1 text-[30px] leading-tight">{itemTitle(it)}</h2>
              <p className="text-[13px] text-mocha">Quantidade: <strong className="font-normal text-ink">{it.qty} {it.qty > 1 ? 'pares' : 'par'}</strong> · {money(it.unitPrice)} cada</p>
              {it.type === 'personalizada' ? (
                <>
                  <table className="mt-5 w-full text-[14px]">
                    <tbody className="divide-y divide-sand">
                      {configRows(it.config).map((r) => (
                        <tr key={r.label}>
                          <td className="w-36 py-2.5 pr-3 align-top text-mocha">{r.label}</td>
                          <td className="py-2.5 text-ink">
                            <span className="flex items-center gap-2">
                              {r.hex && <span className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: r.hex }} />}
                              <span className={r.label === 'Numeração' ? 'font-serif text-[22px] leading-none' : ''}>{r.value}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-5 flex items-center gap-3">
                    <img src={getModel(it.config.modelId)?.images[0]} alt="" className="h-20 w-16 object-cover" />
                    <p className="text-[12px] leading-relaxed text-mocha">Foto de referência do modelo-base. A visualização 3D ao lado reflete exatamente as escolhas da cliente — gire para conferir.</p>
                  </div>
                </>
              ) : (
                <div className="mt-5"><ReadySummary item={it} /></div>
              )}
            </div>
          </section>
        ))}
      </div>

      {/* CLIENTE */}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <section className="border border-sand bg-white p-5 text-[14px]">
          <p className="eyebrow mb-3">Cliente</p>
          <p className="text-ink">{o.customer.name}</p>
          <p className="text-mocha">{o.customer.email}</p>
          <p className="text-mocha">{o.customer.phone}</p>
        </section>
        <section className="border border-sand bg-white p-5 text-[14px]">
          <p className="eyebrow mb-3">Endereço de entrega</p>
          <p className="text-ink">{o.address.street}, {o.address.number}{o.address.complement ? ` — ${o.address.complement}` : ''}</p>
          <p className="text-mocha">{o.address.district}</p>
          <p className="text-mocha">{o.address.city}/{o.address.state} · CEP {o.address.cep}</p>
        </section>
        <section className="border border-sand bg-white p-5 text-[14px]">
          <p className="eyebrow mb-3">{o.payment.demo ? 'Pagamento (demonstração)' : 'Pagamento'}</p>
          <p className="text-ink">
            {o.payment.paymentType === 'credit_card' || (o.payment.method === 'cartao' && !o.payment.paymentType)
              ? `Cartão${o.payment.installments ? ` em ${o.payment.installments}x` : ''}`
              : 'Pix'}
          </p>
          {!o.payment.demo && <PaymentStatus p={o.payment} status={o.status} total={o.total} />}
          <div className="mt-2 space-y-0.5 text-mocha">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(o.subtotal)}</span></div>
            <div className="flex justify-between"><span>Frete</span><span>{o.shipping ? money(o.shipping) : 'Grátis'}</span></div>
            <div className="flex justify-between text-ink"><span>Total</span><span>{money(o.total)}</span></div>
          </div>
        </section>
      </div>
    </div>
  )
}

function DeleteOrder({ id, number }: { id: string; number: number }) {
  const [armed, setArmed] = useState(false)
  const navigate = useNavigate()
  return (
    <button
      onClick={() => {
        if (!armed) return setArmed(true)
        ordersRepo.remove(id)
        navigate('/admin/pedidos', { replace: true })
      }}
      onBlur={() => setArmed(false)}
      className={`btn px-4 py-2.5 ${armed ? 'bg-red-800 text-white' : 'border border-espresso/25 text-espresso hover:border-red-800 hover:text-red-800'}`}
    >
      <Trash2 className="h-4 w-4" strokeWidth={1.4} /> {armed ? `Excluir pedido #${number}` : 'Excluir'}
    </button>
  )
}

const PAY_LABEL: Record<string, [string, string]> = {
  approved: ['Pago no Mercado Pago', 'bg-green-50 text-green-800'],
  pending: ['Aguardando pagamento', 'bg-amber-50 text-amber-800'],
  in_process: ['Pagamento em análise', 'bg-amber-50 text-amber-800'],
  rejected: ['Pagamento recusado', 'bg-red-50 text-red-800'],
  cancelled: ['Pagamento cancelado', 'bg-red-50 text-red-800'],
  refunded: ['Pagamento devolvido', 'bg-cream text-mocha'],
  valor_divergente: ['Valor pago diferente do pedido: confira', 'bg-red-50 text-red-800'],
}
function PaymentStatus({ p, status, total }: { p: Order['payment']; status: Order['status']; total: number }) {
  if (p.provider === 'pix-direto') {
    const ok = status !== 'recebido'
    return (
      <div className="mt-2 space-y-1">
        <span className={`inline-block rounded-full px-2.5 py-1 text-[11.5px] ${ok ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>
          {ok ? 'Pix confirmado pela equipe' : 'Pix direto: confira no app do banco'}
        </span>
        {!ok && (
          <p className="text-[12px] leading-relaxed text-taupe">
            Procure um Pix de <strong className="font-normal text-ink">{money(total)}</strong>
            {p.txid ? <> com identificador <strong className="font-normal text-ink">{p.txid}</strong></> : null}. Recebeu? Toque em “Pagamento confirmado” acima.
          </p>
        )}
      </div>
    )
  }
  const [label, cls] = PAY_LABEL[p.status ?? ''] ?? ['Pagamento não iniciado', 'bg-cream text-mocha']
  return (
    <div className="mt-2 space-y-1">
      <span className={`inline-block rounded-full px-2.5 py-1 text-[11.5px] ${cls}`}>{label}</span>
      {p.paymentId && <p className="text-[12px] text-taupe">Mercado Pago nº {p.paymentId}{p.paidAt ? `, ${fmtDate(p.paidAt, true)}` : ''}</p>}
    </div>
  )
}
