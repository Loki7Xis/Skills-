// Código compartilhado pelas Edge Functions de pagamento (Deno).
// Reutiliza as MESMAS regras de preço da loja (src/lib/pricing.ts), para que
// o valor cobrado seja recalculado no servidor e não possa ser alterado no navegador.
import { BASE, priceOf, round, shippingFor, type CabedalLite, type ModelLite, type ReadyLite } from './pricing-server'
import type { CartItem } from '../../src/types'

declare const Deno: { env: { get(k: string): string | undefined } }

export const env = {
  url: Deno.env.get('SUPABASE_URL') ?? '',
  service: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  mpToken: Deno.env.get('MP_ACCESS_TOKEN') ?? '',
  mpApi: Deno.env.get('MP_API_BASE') ?? 'https://api.mercadopago.com',
}

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

/** Acesso ao banco com a chave de serviço (só existe no servidor). */
export async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${env.url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: env.service, Authorization: `Bearer ${env.service}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) },
  })
  if (!r.ok) throw new Error(`db ${r.status}: ${await r.text()}`)
  return r.status === 204 ? null : r.json()
}

interface CatalogState {
  edits?: Record<string, Partial<ModelLite>>
  removed?: string[]
  custom?: ModelLite[]
  trash?: ModelLite[]
  ready?: ReadyLite[] | null
  readyTrash?: ReadyLite[]
  cabedais?: CabedalLite[] | null
  cabedaisTrash?: CabedalLite[]
}

/** Catálogo editado pela proprietária (mesma lógica de src/lib/catalog.ts), só com nome e preço. */
export async function loadCatalog() {
  const rows = (await db('store_state?key=eq.catalog&select=value')) as { value: CatalogState }[]
  const s: CatalogState = rows[0]?.value ?? {}
  const edits = s.edits ?? {}
  const pick = (m: ModelLite) => ({ id: m.id, name: edits[m.id]?.name ?? m.name, basePrice: edits[m.id]?.basePrice ?? m.basePrice })
  // modelos removidos continuam com preço (pedidos antigos ainda podem ser pagos)
  const models = [...BASE.models, ...(s.custom ?? []), ...(s.trash ?? [])].map(pick)
  const ready = [...(s.ready ?? BASE.ready), ...(s.readyTrash ?? [])].map((p) => ({ id: p.id, name: p.name, price: p.price }))
  const cabedais = [...(s.cabedais ?? BASE.cabedais), ...(s.cabedaisTrash ?? [])].map((c) => ({ id: c.id, name: c.name, price: Number(c.price) || 0 }))
  return { models, ready, cabedais }
}

export interface OrderRow {
  id: string
  number: number
  status: string
  customer: { name: string; email: string; phone?: string }
  address: { cep?: string }
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  payment: Record<string, unknown>
  history: { status: string; at: string }[]
}

/** Recalcula preços de cada item, subtotal, frete e total. */
export async function reprice(order: OrderRow) {
  const { models, ready, cabedais } = await loadCatalog()
  const items = order.items.map((it) => {
    const qty = Math.max(1, Math.min(10, Math.round(it.qty)))
    if (it.type === 'personalizada') return { ...it, unitPrice: priceOf(it.config, models, cabedais), qty }
    const p = ready.find((x) => x.id === it.productId)
    if (!p) throw new Error(`Peça indisponível: ${it.productId}`)
    return { ...it, unitPrice: p.price, qty }
  }) as CartItem[]
  const subtotal = round(items.reduce((a, i) => a + i.unitPrice * i.qty, 0))
  const shipping = shippingFor(subtotal, order.address?.cep)
  return { items, subtotal, shipping, total: round(subtotal + shipping), models, ready }
}

/** Numeração em pares: 35 → "35-36" (36 também vira 35-36). */
const pairLabel = (n: number | null) => (n ? `${n % 2 ? n : n - 1}-${(n % 2 ? n : n - 1) + 1}` : '?')

export const itemTitle = (it: CartItem, models: ModelLite[], ready: ReadyLite[]) =>
  it.type === 'personalizada'
    ? `Sandália ${models.find((m) => m.id === it.config.modelId)?.name ?? 'personalizada'} tam. ${pairLabel(it.config.size)}`
    : `${ready.find((p) => p.id === it.productId)?.name ?? 'Sandália'} tam. ${pairLabel(it.size)} (pronta-entrega)`
