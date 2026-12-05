// Avisa a loja por e-mail quando chega um pedido novo (uma vez por pedido).
// Entrada: { orderId, panelUrl? }  ·  Chamada pela loja logo depois de criar o pedido.
// Fica desligada até existir o secret RESEND_API_KEY (conta gratuita em resend.com).
// Destinatárias: as administradoras (tabela admins) ou o secret NOTIFY_EMAIL, se existir.
import { cors, db, itemTitle, json, loadCatalog, type OrderRow } from './shared'

declare const Deno: { serve(h: (req: Request) => Response | Promise<Response>): void; env: { get(k: string): string | undefined } }

const resendKey = Deno.env.get('RESEND_API_KEY') ?? ''
const from = Deno.env.get('RESEND_FROM') || 'Ande Firme <onboarding@resend.dev>'
const notifyTo = (Deno.env.get('NOTIFY_EMAIL') ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const brl = (n: number) => 'R$ ' + n.toFixed(2).replace('.', ',')
const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'método não permitido' }, 405)
  try {
    const { orderId, panelUrl } = (await req.json()) as { orderId: string; panelUrl?: string }
    if (!orderId || !/^ped_[a-z0-9]+$/.test(orderId)) return json({ error: 'pedido inválido' }, 400)
    if (!resendKey) return json({ ok: true, email: false })

    // marca como avisado antes de enviar: chamadas repetidas não mandam outro e-mail
    const rows = (await db(`orders?id=eq.${orderId}&notified_at=is.null`, { method: 'PATCH', body: JSON.stringify({ notified_at: new Date().toISOString() }) })) as OrderRow[]
    const order = rows[0]
    if (!order) return json({ ok: true, already: true })

    let to = notifyTo
    if (!to.length) {
      const admins = (await db('rpc/admin_emails', { method: 'POST', body: '{}' })) as { email: string }[]
      to = admins.map((a) => a.email).filter(Boolean)
    }
    if (!to.length) return json({ ok: true, email: false, detail: 'sem destinatárias' })

    const { models, ready, cabedais } = await loadCatalog()
    const link = panelUrl && /^https:\/\/[^\s"'<>]+$/.test(panelUrl) ? panelUrl : ''
    const phone = (order.customer.phone ?? '').replace(/\D/g, '')
    const items = order.items
      .map((it) => `<li>${esc(it.qty)}× ${esc(itemTitle(it, models, ready))}${it.type === 'personalizada' && it.config.montage?.cabedal ? ` · cabedal ${esc(cabedais.find((c) => c.id === it.config.montage!.cabedal)?.name ?? it.config.montage.cabedal)}` : ''} · ${brl(it.unitPrice * it.qty)}</li>`)
      .join('')
    const html = `
      <div style="font-family:Arial,sans-serif;font-size:15px;color:#1E1B18;line-height:1.5">
        <h2 style="margin:0 0 8px">Pedido novo nº ${esc(order.number)}</h2>
        <p style="margin:0 0 12px"><strong>${esc(order.customer.name)}</strong>${phone ? ` · <a href="https://wa.me/55${phone}">WhatsApp ${esc(order.customer.phone)}</a>` : ''}<br>${esc(order.customer.email)}</p>
        <ul style="padding-left:18px;margin:0 0 12px">${items}</ul>
        <p style="margin:0 0 12px">Frete ${brl(Number(order.shipping))} · <strong>Total ${brl(Number(order.total))}</strong><br>
        Pagamento: ${order.payment?.method === 'cartao' ? 'cartão' : 'Pix (confira o recebimento no banco antes de confirmar)'}</p>
        ${link ? `<p><a href="${esc(link)}" style="display:inline-block;background:#1E1B18;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Abrir o pedido no painel</a></p>` : ''}
      </div>`

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject: `Pedido novo nº ${order.number}: ${order.customer.name} (${brl(Number(order.total))})`, html }),
    })
    if (!r.ok) {
      const detail = await r.text()
      console.error('resend', r.status, detail)
      // libera para tentar de novo
      await db(`orders?id=eq.${orderId}`, { method: 'PATCH', body: JSON.stringify({ notified_at: null }) })
      return json({ ok: false, email: false, detail }, 502)
    }
    return json({ ok: true, email: true })
  } catch (e) {
    console.error(e)
    return json({ error: 'erro_interno', detail: String((e as Error).message ?? e) }, 500)
  }
})
