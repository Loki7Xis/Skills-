import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Camada de banco de dados. Se não houver configuração, a loja roda em modo
// demonstração (localStorage) — nada aqui é chamado.

declare global {
  interface Window {
    ANDE_CONFIG?: { supabaseUrl?: string; supabaseAnonKey?: string }
  }
}

const cfg = typeof window !== 'undefined' ? window.ANDE_CONFIG ?? {} : {}
const url = (cfg.supabaseUrl || import.meta.env.VITE_SUPABASE_URL || '').trim()
const key = (cfg.supabaseAnonKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const supabase: SupabaseClient | null = url && key ? createClient(url, key, { auth: { persistSession: true, storageKey: 'andefirme-auth' } }) : null
export const isRemote = !!supabase

// ——— status de sincronização (mostrado no painel) ———
type SyncState = { pending: number; error: string }
let sync: SyncState = { pending: 0, error: '' }
const syncListeners = new Set<() => void>()
const setSync = (s: Partial<SyncState>) => {
  sync = { ...sync, ...s }
  syncListeners.forEach((l) => l())
}
export const syncStore = {
  get: () => sync,
  subscribe: (l: () => void) => {
    syncListeners.add(l)
    return () => syncListeners.delete(l)
  },
}

/** Executa uma gravação no banco acompanhando o status. */
export async function track<T>(label: string, run: () => PromiseLike<{ error: { message: string } | null; data?: T | null }>) {
  setSync({ pending: sync.pending + 1 })
  try {
    const { error, data } = await run()
    if (error) throw new Error(error.message)
    setSync({ pending: sync.pending - 1, error: '' })
    return data as T
  } catch (e) {
    console.error(`[banco] ${label}:`, e)
    setSync({ pending: sync.pending - 1, error: `Não foi possível salvar (${label}). Verifique a internet e tente de novo.` })
    throw e
  }
}

// ——— estado do catálogo / ajustes ———
export async function loadState<T>(key: string): Promise<T | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('store_state').select('value').eq('key', key).maybeSingle()
  if (error) {
    console.error('[banco] leitura', key, error.message)
    return null
  }
  return (data?.value as T) ?? null
}

const timers = new Map<string, number>()
/** Grava o estado com um pequeno atraso (agrupa cliques seguidos). */
export function saveState(key: string, value: unknown) {
  if (!supabase) return
  window.clearTimeout(timers.get(key))
  timers.set(
    key,
    window.setTimeout(() => {
      track(key === 'catalog' ? 'catálogo' : 'ajustes', () =>
        supabase!.from('store_state').upsert({ key, value, updated_at: new Date().toISOString() }),
      ).catch(() => {})
    }, 400),
  )
}

/** Recebe alterações feitas em outro aparelho. */
export function watchState(key: string, onChange: (value: unknown) => void) {
  if (!supabase) return () => {}
  const ch = supabase
    .channel(`state-${key}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'store_state', filter: `key=eq.${key}` }, (p) => {
      const v = (p.new as { value?: unknown } | null)?.value
      if (v) onChange(v)
    })
    .subscribe()
  return () => {
    supabase!.removeChannel(ch)
  }
}

// ——— fotos ———
/** Envia uma foto (data URL) ao Storage e devolve a URL pública. */
export async function uploadPhoto(dataUrl: string): Promise<string> {
  if (!supabase || !dataUrl.startsWith('data:')) return dataUrl
  const blob = await (await fetch(dataUrl)).blob()
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.jpg`
  await track('foto', () => supabase!.storage.from('produtos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }))
  return supabase.storage.from('produtos').getPublicUrl(path).data.publicUrl
}

// ——— login da proprietária ———
export async function signIn(email: string, password: string): Promise<string | null> {
  if (!supabase) return null
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message
  const { data, error: e2 } = await supabase.rpc('is_admin')
  if (e2 || !data) {
    await supabase.auth.signOut()
    return 'Este usuário não tem acesso ao painel. Peça para incluí-lo como administradora.'
  }
  return null
}
export async function signOut() {
  await supabase?.auth.signOut()
}
export async function currentAdmin(): Promise<boolean> {
  if (!supabase) return false
  const { data } = await supabase.auth.getSession()
  if (!data.session) return false
  const { data: ok } = await supabase.rpc('is_admin')
  return !!ok
}

// ——— pagamentos (Mercado Pago, via Edge Function) ———
export type StartPaymentResult = { url: string } | { error: 'nao_configurado' | 'falhou'; detail?: string }

/** Pede ao servidor o link de pagamento do pedido (preço recalculado lá). */
export async function startPayment(orderId: string, method: 'pix' | 'cartao', installments?: number): Promise<StartPaymentResult> {
  if (!supabase) return { error: 'nao_configurado' }
  const returnUrl = `${location.origin}${location.pathname}`
  const { data, error } = await supabase.functions.invoke('criar-pagamento', { body: { orderId, method, installments, returnUrl } })
  if (data?.url) return { url: data.url as string }
  // FunctionsHttpError traz a resposta em error.context
  let body: { error?: string; detail?: string } | null = null
  try {
    body = await (error as { context?: Response } | null)?.context?.json()
  } catch {
    /* sem corpo */
  }
  if (body?.error === 'pagamento_nao_configurado') return { error: 'nao_configurado' }
  return { error: 'falhou', detail: body?.detail ?? body?.error ?? error?.message }
}

// ——— aviso de pedido novo (Edge Function aviso-pedido) ———
/** Pede ao servidor para avisar a loja por e-mail (uma vez por pedido; sem e-mail configurado, não faz nada). */
export function notifyNewOrder(orderId: string) {
  if (!supabase) return
  const panelUrl = `${location.origin}${location.pathname}#/admin/pedidos/${orderId}`
  supabase.functions.invoke('aviso-pedido', { body: { orderId, panelUrl } }).catch(() => {})
}

// ——— Pix direto na conta da loja (Edge Function pix-pedido) ———
export interface PixCharge {
  payload: string
  total: number
  txid: string
  key: string
  name: string
}
export type PixResult = PixCharge | { error: 'nao_configurado' | 'ja_pago' | 'falhou' }

/** Pede ao servidor o Pix copia e cola do pedido (valor recalculado lá). */
export async function pixOrder(orderId: string): Promise<PixResult> {
  if (!supabase) return { error: 'nao_configurado' }
  const { data, error } = await supabase.functions.invoke('pix-pedido', { body: { orderId } })
  if (data?.payload) return data as PixCharge
  let body: { error?: string } | null = null
  try {
    body = await (error as { context?: Response } | null)?.context?.json()
  } catch {
    /* sem corpo */
  }
  if (body?.error === 'pix_nao_configurado') return { error: 'nao_configurado' }
  if (body?.error === 'pedido já pago') return { error: 'ja_pago' }
  return { error: 'falhou' }
}

/** O cartão (Mercado Pago) está configurado no servidor? */
export async function cardAvailable(): Promise<boolean> {
  if (!supabase) return true
  try {
    const { data } = await supabase.functions.invoke('criar-pagamento', { body: { probe: true } })
    return !!data?.card
  } catch {
    return false
  }
}

export interface PaymentInfo {
  status: string
  payment_status: string | null
  total: number
  method: string | null
}
/** Status do pagamento de um pedido (consulta pública pelo id do pedido). */
export async function orderPayment(orderId: string): Promise<PaymentInfo | null> {
  if (!supabase) return null
  const { data } = await supabase.rpc('order_payment', { p_id: orderId })
  return ((data as PaymentInfo[] | null) ?? [])[0] ?? null
}
