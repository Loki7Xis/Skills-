// Recebe os avisos do Mercado Pago. Nunca confia no conteúdo do aviso: consulta
// o pagamento na API do Mercado Pago com a chave secreta e só então atualiza o pedido.
import { db, env, type OrderRow } from './shared'

declare const Deno: { serve(h: (req: Request) => Response | Promise<Response>): void }

const ok = () => new Response('ok', { status: 200 })

Deno.serve(async (req) => {
  if (!env.mpToken) return ok()
  try {
    const u = new URL(req.url)
    let body: { type?: string; action?: string; data?: { id?: string | number } } = {}
    try {
      body = await req.json()
    } catch {
      /* alguns avisos vêm só na URL */
    }
    const type = body.type ?? u.searchParams.get('type') ?? u.searchParams.get('topic')
    const id = String(body.data?.id ?? u.searchParams.get('data.id') ?? u.searchParams.get('id') ?? '')
    if (type !== 'payment' || !/^\d+$/.test(id)) return ok()

    const r = await fetch(`${env.mpApi}/v1/payments/${id}`, { headers: { Authorization: `Bearer ${env.mpToken}` } })
    if (!r.ok) return new Response('payment lookup failed', { status: 502 })
    const p = (await r.json()) as {
      id: number
      status: string
      status_detail?: string
      external_reference?: string
      transaction_amount?: number
      payment_type_id?: string
      payment_method_id?: string
      installments?: number
      date_approved?: string
    }
    const orderId = p.external_reference ?? ''
    if (!/^ped_[a-z0-9]+$/.test(orderId)) return ok()
    const rows = (await db(`orders?id=eq.${orderId}&select=*`)) as OrderRow[]
    const order = rows[0]
    if (!order) return ok()

    const paidEnough = (p.transaction_amount ?? 0) + 0.009 >= Number(order.total)
    const approved = p.status === 'approved' && paidEnough
    const payment = {
      ...order.payment,
      provider: 'mercadopago',
      demo: false,
      paymentId: String(p.id),
      status: p.status === 'approved' && !paidEnough ? 'valor_divergente' : p.status,
      statusDetail: p.status_detail,
      paidWith: p.payment_method_id,
      paymentType: p.payment_type_id,
      installments: p.installments,
      paidAt: p.date_approved,
      amount: p.transaction_amount,
    }
    const patch: Record<string, unknown> = { payment }
    if (approved && order.status === 'recebido') {
      patch.status = 'pago'
      patch.history = [...(order.history ?? []), { status: 'pago', at: p.date_approved ?? new Date().toISOString() }]
    }
    await db(`orders?id=eq.${orderId}`, { method: 'PATCH', body: JSON.stringify(patch) })
    return ok()
  } catch (e) {
    console.error(e)
    return new Response('erro', { status: 500 })
  }
})
