// Gera os dados mínimos de preço para o servidor a partir do catálogo da loja.
import { BASE_READY } from '../../src/data/catalog'
import { BASE_MODELS } from '../../src/data/models'
import { decorationStyles, materials, positions } from '../../src/data/options'
import { operation } from '../../src/config/brand'
import { priceOf, shippingFor } from '../../src/lib/pricing'

const data = {
  models: BASE_MODELS.map((m) => ({ id: m.id, name: m.name, basePrice: m.basePrice })),
  ready: BASE_READY.map((p) => ({ id: p.id, name: p.name, price: p.price })),
  materials: Object.fromEntries(materials.map((m) => [m.id, m.price])),
  styles: Object.fromEntries(decorationStyles.map((s) => [s.id, s.price])),
  positions: Object.fromEntries(positions.map((p) => [p.id, p.price])),
  freeShippingFrom: operation.freeShippingFrom,
}
// casos de conferência: todas as combinações de material/estilo/posição de cada modelo
const checks: { cfg: unknown; price: number }[] = []
for (const m of BASE_MODELS)
  for (const style of m.styles)
    for (const position of m.positions) {
      const cfg = { ...m.defaults, modelId: m.id, style, position, materials: m.materials }
      checks.push({ cfg, price: priceOf(cfg) })
    }
const ship = ['', '01310-100', '40000-000', '90000-000'].flatMap((cep) => [0, 0.01, 0.99, 1, 50, 298.99, 299, 400].map((v) => ({ v, cep, s: shippingFor(v, cep) })))
console.log(JSON.stringify({ data, checks, ship }))
