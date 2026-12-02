// Gera o Pix direto (chave da loja) para um pedido já registrado.
// Entrada: { orderId }
// Saída:   { payload, total, txid, key, name } — o valor é recalculado aqui, nunca vem do navegador.
import { pix as pixDefault } from '../../src/config/brand'
import { pixPayload } from '../../src/lib/pix'
import { cors, db, json, type OrderRow, reprice } from './shared'

declare const Deno: { serve(h: (req: Request) => Response | Promise<Response>): void; env: { get(k: string): string | undefined } }

const pix = {
  key: Deno.env.get('PIX_KEY') || pixDefault.key,
  name: Deno.env.get('PIX_NAME') || pixDefault.name,
  city: Deno.env.get('PIX_CITY') || pixDefault.city,
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'método não permitido' }, 405)
  if (!pix.key || !pix.name || !pix.city) return json({ error: 'pix_nao_configurado' }, 503)
  try {
    const { orderId } = (await req.json()) as { orderId: string }
    if (!orderId || !/^ped_[a-z0-9]+$/.test(orderId)) return json({ error: 'pedido inválido' }, 400)
    const rows = (await db(`orders?id=eq.${orderId}&select=*`)) as OrderRow[]
    const order = rows[0]
    if (!order) return json({ error: 'pedido não encontrado' }, 404)
    if (order.status !== 'recebido' || order.payment?.status === 'approved') return json({ error: 'pedido já pago' }, 409)

    const priced = await reprice(order)
    const txid = `AF${order.number}`
    const payload = pixPayload({ ...pix, amount: priced.total, txid })

    await db(`orders?id=eq.${order.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        items: priced.items,
        subtotal: priced.subtotal,
        shipping: priced.shipping,
        total: priced.total,
        payment: { ...order.payment, method: 'pix', installments: undefined, demo: false, provider: 'pix-direto', status: 'pending', txid, amount: priced.total },
      }),
    })
    return json({ payload, total: priced.total, txid, key: pix.key, name: pix.name })
  } catch (e) {
    console.error(e)
    return json({ error: 'erro_interno', detail: String((e as Error).message ?? e) }, 500)
  }
})
