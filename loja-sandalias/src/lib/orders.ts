import { useSyncExternalStore } from 'react'
import { operation } from '../config/brand'
import { getModel } from '../data/models'
import type { CartItem, Order, OrderStatus } from '../types'
import { cartSubtotal, priceOf, shippingFor } from './pricing'
import { isRemote, notifyNewOrder, supabase, track } from './remote'
import { createStore, uid } from './storage'

export const STATUS_FLOW: { id: OrderStatus; label: string; short: string }[] = [
  { id: 'recebido', label: 'Pedido recebido', short: 'Recebido' },
  { id: 'pago', label: 'Pagamento confirmado', short: 'Pago' },
  { id: 'producao', label: 'Em produção', short: 'Produção' },
  { id: 'finalizado', label: 'Finalizado', short: 'Finalizado' },
  { id: 'enviado', label: 'Enviado', short: 'Enviado' },
  { id: 'entregue', label: 'Entregue', short: 'Entregue' },
]
export const statusLabel = (s: OrderStatus) => STATUS_FLOW.find((x) => x.id === s)?.label ?? s

export const addDays = (iso: string, days: number) => {
  const d = new Date(iso)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

// Com banco: o cache local começa vazio e é preenchido do Supabase (painel)
// ou só com os pedidos feitos neste aparelho (cliente).
const store = createStore<Order[]>(isRemote ? 'orders-remote' : 'orders', isRemote ? () => [] : seedOrders)

/** Repositório de pedidos. Interface pensada para trocar por Supabase (insert/select/update). */
export const ordersRepo = {
  list: () => store.get(),
  get: (id: string) => store.get().find((o) => o.id === id),
  async create(input: Pick<Order, 'customer' | 'address' | 'items' | 'payment'>): Promise<Order> {
    const now = new Date().toISOString()
    const subtotal = cartSubtotal(input.items)
    const shipping = shippingFor(subtotal, input.address.cep)
    const number = Math.max(1040, ...store.get().map((o) => o.number)) + 1
    const hasCustom = input.items.some((i) => i.type === 'personalizada')
    const order: Order = {
      ...input,
      id: uid('ped_'),
      number,
      createdAt: now,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: 'recebido',
      history: [{ status: 'recebido', at: now }],
      productionDueAt: addDays(now, hasCustom ? operation.productionDays : 1),
    }
    if (supabase) {
      // fotos do 3D ficam só no aparelho da cliente (pesadas para o banco)
      const items = input.items.map((i) => (i.type === 'personalizada' ? { ...i, snapshot: undefined } : i))
      const rows = await track<{ id: string; number: number; created_at: string }[]>('pedido', () =>
        supabase!.rpc('create_order', { p: { ...order, items } }),
      )
      const row = rows?.[0]
      if (!row) throw new Error('Pedido não confirmado pelo banco')
      Object.assign(order, { id: row.id, number: row.number, createdAt: row.created_at })
      refreshSold()
      notifyNewOrder(row.id)
    }
    store.set((prev) => [order, ...prev])
    return order
  },
  /** Painel: carrega todos os pedidos do banco. */
  async refresh() {
    if (!supabase) return
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(500)
    if (error) throw new Error(error.message)
    store.set((data ?? []).map(fromRow))
  },
  setStatus(id: string, status: OrderStatus) {
    store.set((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status, history: [...o.history, { status, at: new Date().toISOString() }] } : o)),
    )
    const o = store.get().find((x) => x.id === id)
    if (supabase && o) track('status do pedido', () => supabase!.from('orders').update({ status: o.status, history: o.history }).eq('id', id)).catch(() => {})
  },
  /** Atualiza só o cache deste aparelho (ex.: cliente vê o pagamento confirmado pelo servidor). */
  markLocal(id: string, status: OrderStatus) {
    store.set((prev) => prev.map((o) => (o.id === id && o.status !== status ? { ...o, status } : o)))
  },
  remove(id: string) {
    store.set((prev) => prev.filter((o) => o.id !== id))
    if (supabase) track('exclusão do pedido', () => supabase!.from('orders').delete().eq('id', id)).catch(() => {})
  },
  resetDemo() {
    store.set(seedOrders())
  },
}

interface OrderRow {
  id: string
  number: number
  created_at: string
  customer: Order['customer']
  address: Order['address']
  items: Order['items']
  subtotal: number | string
  shipping: number | string
  total: number | string
  payment: Order['payment']
  status: Order['status']
  history: Order['history']
  production_due_at: string
}
const fromRow = (r: OrderRow): Order => ({
  id: r.id,
  number: r.number,
  createdAt: r.created_at,
  customer: r.customer,
  address: r.address,
  items: r.items,
  subtotal: Number(r.subtotal),
  shipping: Number(r.shipping),
  total: Number(r.total),
  payment: r.payment,
  status: r.status,
  history: r.history,
  productionDueAt: r.production_due_at,
})

/** Painel: recebe pedidos novos e mudanças em tempo real. */
export function watchOrders(onNew?: (o: { id: string; number: number; name: string; total: number }) => void) {
  if (!supabase) return () => {}
  const ch = supabase
    .channel('orders')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (p) => {
      ordersRepo.refresh().catch(() => {})
      refreshSold()
      const r = p.new as { id?: string; number?: number; customer?: { name?: string }; total?: number } | null
      if (p.eventType === 'INSERT' && r?.id) onNew?.({ id: r.id, number: r.number ?? 0, name: r.customer?.name ?? 'Cliente', total: Number(r.total) || 0 })
    })
    .subscribe()
  return () => {
    supabase!.removeChannel(ch)
  }
}

// ——— estoque vendido da pronta-entrega ———
type Sold = Record<string, number> // `${productId}:${size}` → qtd
let sold: Sold = {}
const soldListeners = new Set<() => void>()
export async function refreshSold() {
  if (!supabase) return
  const { data } = await supabase.rpc('ready_sold')
  sold = Object.fromEntries(((data ?? []) as { product_id: string; size: number; qty: number }[]).map((r) => [`${r.product_id}:${r.size}`, r.qty]))
  soldListeners.forEach((l) => l())
}
if (isRemote) refreshSold()
const soldStore = {
  get: () => sold,
  subscribe: (l: () => void) => {
    soldListeners.add(l)
    return () => soldListeners.delete(l)
  },
}
/** Quantas unidades de cada peça pronta já foram vendidas. */
export function useSold(): (productId: string, size: number) => number {
  const orders = useOrders()
  const remote = useSyncExternalStore(soldStore.subscribe, soldStore.get, soldStore.get)
  if (isRemote) return (id, size) => remote[`${id}:${size}`] ?? 0
  return (id, size) =>
    orders
      .flatMap((o) => o.items)
      .filter((it) => it.type === 'pronta-entrega' && it.productId === id && it.size === size)
      .reduce((a, it) => a + it.qty, 0)
}

export function useOrders() {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}

// ——— Pedidos de exemplo para o painel não começar vazio ———
function seedOrders(): Order[] {
  const mk = (
    n: number,
    daysAgo: number,
    name: string,
    city: string,
    state: string,
    status: OrderStatus,
    items: { modelId: string; size: number; overrides?: Record<string, unknown>; qty?: number }[],
    method: 'pix' | 'cartao' = 'pix',
  ): Order => {
    const created = new Date()
    created.setDate(created.getDate() - daysAgo)
    created.setHours(9 + (n % 9), (n * 7) % 60)
    const createdAt = created.toISOString()
    const cartItems: CartItem[] = items.map((it, k) => {
      const m = getModel(it.modelId)!
      const config = { modelId: m.id, ...m.defaults, size: it.size, ...(it.overrides ?? {}) }
      return { id: `seed-${n}-${k}`, type: 'personalizada', config, unitPrice: priceOf(config), qty: it.qty ?? 1 }
    })
    const subtotal = cartSubtotal(cartItems)
    const shipping = shippingFor(subtotal, '01000-000')
    const flow = STATUS_FLOW.map((s) => s.id)
    const history = flow.slice(0, flow.indexOf(status) + 1).map((s, i) => ({ status: s, at: addDays(createdAt, i * 0.6) }))
    return {
      id: `seed_${n}`,
      number: n,
      createdAt,
      customer: { name, email: `${name.split(' ')[0].toLowerCase()}@exemplo.com`, phone: '(11) 98888-' + String(1000 + n).slice(-4) },
      address: { cep: '01310-100', state, city, district: 'Centro', street: 'Rua das Flores', number: String(100 + n), complement: '' },
      items: cartItems,
      subtotal,
      shipping,
      total: subtotal + shipping,
      payment: { method, installments: method === 'cartao' ? 3 : undefined, demo: true },
      status,
      history,
      productionDueAt: addDays(createdAt, operation.productionDays),
      demoSeed: true,
    }
  }
  return [
    mk(1040, 0, 'Fernanda Lima', 'Campinas', 'SP', 'recebido', [{ modelId: 'jardim-encantado', size: 37 }]),
    mk(1039, 1, 'Juliana Rocha', 'Belo Horizonte', 'MG', 'pago', [{ modelId: 'rivoli-rose', size: 36, overrides: { stoneColor: 'rosa' } }]),
    mk(1038, 1, 'Patrícia Gomes', 'Curitiba', 'PR', 'producao', [{ modelId: 'coracao-perolas', size: 38 }, { modelId: 'gota-cristal', size: 38, overrides: { baseColor: 'off-white', strapColor: 'cetim-champagne' } }], 'cartao'),
    mk(1037, 2, 'Renata Alves', 'Santos', 'SP', 'producao', [{ modelId: 'marinheira', size: 39 }]),
    mk(1036, 3, 'Camila Souza', 'Rio de Janeiro', 'RJ', 'producao', [{ modelId: 'etnica-coral', size: 35 }]),
    mk(1035, 4, 'Beatriz Martins', 'Salvador', 'BA', 'finalizado', [{ modelId: 'flor-noir', size: 37 }], 'cartao'),
    mk(1034, 6, 'Larissa Costa', 'Florianópolis', 'SC', 'enviado', [{ modelId: 'riviera-do-mar', size: 36 }, { modelId: 'girassol', size: 36 }]),
    mk(1033, 9, 'Aline Ferreira', 'São Paulo', 'SP', 'entregue', [{ modelId: 'borboleta-azul', size: 38 }]),
  ]
}
