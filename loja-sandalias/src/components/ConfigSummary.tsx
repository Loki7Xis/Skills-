import { getReady } from '../data/catalog'
import { getModel } from '../data/models'
import { baseColors, decorationStyles, findColor, materials, positions, stoneColors, strapColors } from '../data/options'
import type { CartItem, SandalConfig } from '../types'
import { getCabedal } from '../montage/cabedais'
import { CHAINS, FINISHES, getOrnament, getStone } from '../montage/options'

export function configRows(config: SandalConfig) {
  const model = getModel(config.modelId)
  const m = config.montage
  if (m) {
    const stone = getStone(m.pedras)
    const cab = getCabedal(m.cabedal)
    return [
      { label: 'Modelo', value: model?.name ?? config.modelId },
      { label: 'Numeração', value: config.size ? String(config.size) : '—' },
      { label: 'Formato', value: m.formato === 'sandalia' ? 'Sandália com tira no calcanhar' : 'Chinelo' },
      { label: 'Cor da base', value: findColor(baseColors, config.baseColor).name + (m.sola === 'estrelas' ? ', sola com estrelas' : ''), hex: findColor(baseColors, config.baseColor).hex },
      { label: 'Tiras', value: `${findColor(strapColors, config.strapColor).name}, ${FINISHES.find((f) => f.id === m.acab)?.name.toLowerCase()}`, hex: findColor(strapColors, config.strapColor).hex },
      ...(cab ? [{ label: 'Cabedal', value: `${cab.name}: ${cab.hint.toLowerCase()}` }] : []),
      {
        label: 'Pedras',
        value:
          stone.id === 'liso'
            ? 'Sem pedras'
            : [stone.name + (stone.tint ? ` ${findColor(stoneColors, config.stoneColor).name.toLowerCase()}` : ''), m.mix && !stone.pattern ? 'com trios de cristais' : '', m.grad ? 'em degradê' : '', m.lado === 'uma' ? 'só na tira de fora' : '', m.ponta ? 'destaque na ponta' : '']
                .filter(Boolean)
                .join(', '),
      },
      { label: 'Enfeites', value: m.enfeites.map((e) => getOrnament(e)?.name).join(', ') || 'Nenhum' },
      { label: 'Corrente', value: CHAINS.find((c) => c.id === m.corrente)?.name ?? '—' },
      ...(config.notes ? [{ label: 'Observações', value: config.notes }] : []),
    ].filter((r) => !cab || !['Pedras', 'Enfeites', 'Corrente'].includes(r.label)) as { label: string; value: string; hex?: string }[]
  }
  return [
    { label: 'Modelo', value: model?.name ?? config.modelId },
    { label: 'Numeração', value: config.size ? String(config.size) : '—' },
    { label: 'Cor da base', value: findColor(baseColors, config.baseColor).name, hex: findColor(baseColors, config.baseColor).hex },
    { label: 'Cor das tiras', value: findColor(strapColors, config.strapColor).name, hex: findColor(strapColors, config.strapColor).hex },
    { label: 'Tom das pedras', value: findColor(stoneColors, config.stoneColor).name, hex: findColor(stoneColors, config.stoneColor).hex },
    { label: 'Materiais', value: config.materials.map((id) => materials.find((m) => m.id === id)?.name ?? id).join(', ') || 'Sem aplicações' },
    { label: 'Decoração', value: decorationStyles.find((s) => s.id === config.style)?.name ?? config.style },
    { label: 'Posição', value: positions.find((p) => p.id === config.position)?.name ?? config.position },
    ...(config.notes ? [{ label: 'Observações', value: config.notes }] : []),
  ] as { label: string; value: string; hex?: string }[]
}

export function ConfigSummary({ config, dense = false }: { config: SandalConfig; dense?: boolean }) {
  const rows = configRows(config)
  return (
    <dl className={`grid ${dense ? 'gap-y-1.5 text-[12.5px]' : 'gap-y-2.5 text-[13.5px]'}`}>
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[112px_1fr] gap-3">
          <dt className="text-mocha">{r.label}</dt>
          <dd className="flex items-center gap-2 text-ink">
            {r.hex && <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: r.hex }} />}
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function itemTitle(item: CartItem) {
  if (item.type === 'personalizada') return getModel(item.config.modelId)?.name ?? 'Sandália personalizada'
  return getReady(item.productId)?.name ?? 'Sandália'
}

export function itemImage(item: CartItem) {
  if (item.type === 'personalizada') return item.snapshot ?? getModel(item.config.modelId)?.images[0]
  return getReady(item.productId)?.image
}

export function ReadySummary({ item }: { item: Extract<CartItem, { type: 'pronta-entrega' }> }) {
  const p = getReady(item.productId)
  if (!p) return null
  return (
    <dl className="grid gap-y-1.5 text-[12.5px]">
      {[
        ['Tipo', 'Pronta-entrega'],
        ['Numeração', String(item.size)],
        ['Cor', p.color],
        ['Decoração', p.decoration],
      ].map(([k, v]) => (
        <div key={k} className="grid grid-cols-[112px_1fr] gap-3">
          <dt className="text-mocha">{k}</dt>
          <dd className="text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
