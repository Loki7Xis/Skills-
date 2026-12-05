import { operation } from '../config/brand'
import { getModel } from '../data/models'
import { decorationStyles, materials, positions } from '../data/options'
import type { CartItem, SandalConfig } from '../types'
import { applyMontage, presetFor } from '../montage/options'
import { getCabedal } from '../montage/cabedais'

// Toda regra de preço vive aqui — os valores vêm dos arquivos de dados.

export interface PriceLine {
  label: string
  value: number
}

export function priceBreakdown(config: SandalConfig): PriceLine[] {
  const model = getModel(config.modelId)
  if (!model) return []
  const lines: PriceLine[] = [{ label: `Base ${model.name}`, value: model.basePrice }]
  // cabedal pronto: o valor dele substitui pedras, enfeites e posição (mesma regra do servidor)
  const cab = getCabedal(config.montage?.cabedal)
  if (cab) {
    lines.push({ label: `Cabedal ${cab.name}`, value: cab.price })
    return lines
  }
  for (const id of config.materials) {
    const mat = materials.find((m) => m.id === id)
    if (mat && mat.price) lines.push({ label: mat.name, value: mat.price })
  }
  const style = decorationStyles.find((s) => s.id === config.style)
  if (style && style.price) lines.push({ label: `Estilo ${style.name.toLowerCase()}`, value: style.price })
  const pos = positions.find((p) => p.id === config.position)
  if (pos && pos.price) lines.push({ label: pos.name, value: pos.price })
  return lines
}

export const priceOf = (config: SandalConfig) =>
  Math.max(0, round(priceBreakdown(config).reduce((a, l) => a + l.value, 0)))

/** Preço "a partir de" exibido no catálogo (configuração original da foto). */
export function startingPrice(modelId: string) {
  const model = getModel(modelId)
  if (!model) return 0
  return priceOf(applyMontage({ modelId, ...model.defaults }, presetFor(modelId)))
}

export const round = (n: number) => Math.round(n * 100) / 100

export const cartSubtotal = (items: CartItem[]) => round(items.reduce((a, i) => a + i.unitPrice * i.qty, 0))

/** Frete DEMONSTRATIVO por região do CEP. Substituir por cálculo real (Correios/Melhor Envio). */
export function shippingFor(subtotal: number, cep?: string) {
  // pedidos de teste de centavos (menos de R$ 1) não pagam frete
  if (subtotal < 1) return 0
  if (subtotal >= operation.freeShippingFrom) return 0
  const d = cep?.replace(/\D/g, '')[0]
  if (!d) return 19.9
  const n = Number(d)
  if (n <= 3) return 19.9
  if (n <= 7) return 24.9
  return 22.9
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = (n: number) => brl.format(n)
