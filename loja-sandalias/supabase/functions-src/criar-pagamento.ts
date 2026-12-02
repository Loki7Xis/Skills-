// Cria o pagamento no Mercado Pago (Checkout Pro) para um pedido já registrado.
// Entrada: { orderId, method: 'pix' | 'cartao', installments?, returnUrl }
// Saída:   { url } — página de pagamento do Mercado Pago.
import { cors, db, env, itemTitle, json, type OrderRow, reprice } from './shared'

declare const Deno: { serve(h: (req: Request) => Response | Promise<Response>): void }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'método não permitido' }, 405)
  try {
    const { orderId, method, installments, returnUrl, probe } = (await req.json()) as { orderId: string; method: 'pix' | 'cartao'; installments?: number; returnUrl: string; probe?: boolean }
    // o checkout pergunta antes se o cartão está ativo (sem expor nada do token)
    if (probe) return json({ card: !!env.mpToken })
    if (!env.mpToken) return json({ error: 'pagamento_nao_configurado' }, 503)
    if (!orderId || !/^ped_[a-z0-9]+$/.test(orderId)) return json({ error: 'pedido inválido' }, 400)
    const rows = (await db(`orders?id=eq.${orderId}&select=*`)) as OrderRow[]
    const order = rows[0]
    if (!order) return json({ error: 'pedido não encontrado' }, 404)
    if (order.payment?.status === 'approved') return json({ error: 'pedido já pago' }, 409)

    // preço sempre recalculado no servidor
    const priced = await reprice(order)

    let site: URL
    try {
      site = new URL(returnUrl)
    } catch {
      return json({ error: 'returnUrl inválida' }, 400)
    }
    const back = `${site.origin}${site.pathname}#/pedido/${order.id}`
    const https = site.protocol === 'https:'
    const excluded =
      method === 'pix'
        ? [{ id: 'credit_card' }, { id: 'debit_card' }, { id: 'prepaid_card' }, { id: 'ticket' }, { id: 'atm' }]
        : [{ id: 'ticket' }, { id: 'atm' }, { id: 'bank_transfer' }]
    const pref = {
      items: [
        ...priced.items.map((it) => ({ id: it.id, title: itemTitle(it, priced.models, priced.ready), quantity: it.qty, unit_price: it.unitPrice, currency_id: 'BRL' })),
        ...(priced.shipping > 0 ? [{ id: 'frete', title: 'Frete', quantity: 1, unit_price: priced.shipping, currency_id: 'BRL' }] : []),
      ],
      payer: { name: order.customer.name, email: order.customer.email },
      external_reference: order.id,
      back_urls: { success: back, pending: back, failure: back },
      ...(https ? { auto_return: 'approved' } : {}),
      notification_url: `${env.url}/functions/v1/webhook-mercadopago`,
      payment_methods: { excluded_payment_types: excluded, installments: Math.min(12, Math.max(1, installments ?? 3)) },
      statement_descriptor: 'ANDEFIRME',
      metadata: { order_number: order.number },
    }
    const r = await fetch(`${env.mpApi}/checkout/preferences`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.mpToken}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': `${order.id}-${method}-${priced.total}` },
      body: JSON.stringify(pref),
    })
    const mp = (await r.json()) as { id?: string; init_point?: string; message?: string }
    if (!r.ok || !mp.init_point) return json({ error: 'mercado_pago', detail: mp.message ?? r.status }, 502)

    await db(`orders?id=eq.${order.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        items: priced.items,
        subtotal: priced.subtotal,
        shipping: priced.shipping,
        total: priced.total,
        payment: { ...order.payment, method, installments, demo: false, provider: 'mercadopago', preferenceId: mp.id, status: 'pending' },
      }),
    })
    return json({ url: mp.init_point, total: priced.total })
  } catch (e) {
    console.error(e)
    return json({ error: 'erro_interno', detail: String((e as Error).message ?? e) }, 500)
  }
})
