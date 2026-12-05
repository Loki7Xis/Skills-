// Regras de preço do servidor (mesma lógica de src/lib/pricing.ts, com os dados
// gerados no build — scripts/build-functions.mjs confere que os resultados batem).
import DATA from './data.generated.json'

export interface ModelLite { id: string; name: string; basePrice: number }
export interface ReadyLite { id: string; name: string; price: number }
export interface CabedalLite { id: string; name: string; price: number }
export const BASE = DATA as {
  models: ModelLite[]
  ready: ReadyLite[]
  cabedais: CabedalLite[]
  materials: Record<string, number>
  styles: Record<string, number>
  positions: Record<string, number>
  freeShippingFrom: number
}
export const round = (n: number) => Math.round(n * 100) / 100

export function priceOf(cfg: { modelId: string; materials: string[]; style: string; position: string; montage?: { cabedal?: string } }, models: ModelLite[], cabedais: CabedalLite[] = BASE.cabedais) {
  const m = models.find((x) => x.id === cfg.modelId)
  if (!m) throw new Error(`Modelo inexistente: ${cfg.modelId}`)
  let v = m.basePrice
  // cabedal pronto: o valor dele substitui pedras, enfeites e posição
  if (cfg.montage?.cabedal) {
    const c = cabedais.find((x) => x.id === cfg.montage!.cabedal)
    if (!c) throw new Error(`Cabedal indisponível: ${cfg.montage.cabedal}`)
    return Math.max(0, round(v + c.price))
  }
  for (const id of cfg.materials ?? []) v += BASE.materials[id] ?? 0
  v += BASE.styles[cfg.style] ?? 0
  v += BASE.positions[cfg.position] ?? 0
  return Math.max(0, round(v))
}

export function shippingFor(subtotal: number, cep?: string) {
  // pedidos de teste de centavos (menos de R$ 1) não pagam frete
  if (subtotal < 1) return 0
  if (subtotal >= BASE.freeShippingFrom) return 0
  const d = cep?.replace(/\D/g, '')[0]
  if (!d) return 19.9
  const n = Number(d)
  if (n <= 3) return 19.9
  if (n <= 7) return 24.9
  return 22.9
}
