// Opções da montagem com fotos (personalizador). Nomes, posições e tamanhos de cada peça.
import { getModel } from '../data/models'
import { getCabedal } from './cabedais'
import type { MaterialId, MontageChoice, PositionId, SandalConfig } from '../types'

export type OrnamentPlace = 'lado' | 'centro' | 'placa'
export interface OrnamentOption {
  id: string
  name: string
  place: OrnamentPlace
  /** tamanho em relação à largura de referência da tira */
  size: number
  material: MaterialId
}

export const ORNAMENTS: OrnamentOption[] = [
  { id: 'girassol', name: 'Girassol', place: 'lado', size: 4.4, material: 'flores' },
  { id: 'flor-rosa', name: 'Flor rosa', place: 'lado', size: 3.4, material: 'flores' },
  { id: 'flor-perolas', name: 'Flor de pérolas', place: 'lado', size: 4.2, material: 'perolas' },
  { id: 'trevo-perolas', name: 'Trevo de pérolas', place: 'lado', size: 2.6, material: 'perolas' },
  { id: 'borboleta', name: 'Borboletas douradas', place: 'lado', size: 3.6, material: 'apliques' },
  { id: 'borboleta-azul', name: 'Borboleta azul', place: 'lado', size: 4.0, material: 'apliques' },
  { id: 'ancora', name: 'Âncora', place: 'lado', size: 2.9, material: 'apliques' },
  { id: 'leme', name: 'Leme', place: 'lado', size: 2.8, material: 'apliques' },
  { id: 'tartaruga', name: 'Tartaruga', place: 'lado', size: 2.4, material: 'conchas' },
  { id: 'concha', name: 'Concha', place: 'lado', size: 2.6, material: 'conchas' },
  { id: 'coracao', name: 'Coração de pérolas', place: 'centro', size: 1.3, material: 'perolas' },
  { id: 'etnica-coral', name: 'Placa colorida', place: 'placa', size: 0.8, material: 'micangas' },
  { id: 'etnica-terra', name: 'Placa terra', place: 'placa', size: 0.8, material: 'micangas' },
]
export const getOrnament = (id: string) => ORNAMENTS.find((o) => o.id === id)
export const MAX_SIDE = 4

export interface StoneOption {
  id: string
  name: string
  hint: string
  /** peças recortadas (fotos) ou padrão desenhado */
  imgs?: string[]
  pattern?: 'espiga' | 'perolas' | 'cacho' | 'opalinas' | 'jardim'
  /** as pedras levam a cor escolhida em “Cor das pedras” */
  tint?: boolean
  leaf?: 'leafP' | 'leafW'
  gem?: string
  w?: number
  rot?: 'acaso' | 'tira'
  materials: MaterialId[]
}

export const STONES: StoneOption[] = [
  { id: 'liso', name: 'Sem pedras', hint: 'Só o acabamento da tira', materials: [] },
  { id: 'cristais', name: 'Cristais redondos', hint: 'Rivolis com moldura cravejada', imgs: ['cristal'], w: 1.2, rot: 'acaso', tint: true, materials: ['pedrarias'] },
  { id: 'gota-cristal', name: 'Gotas lapidadas', hint: 'Como a Brilho Prata', imgs: ['p-gota-cristal'], w: 1.05, rot: 'tira', tint: true, materials: ['cristais'] },
  { id: 'jardim', name: 'Jardim de flores', hint: 'Florzinhas com folhas verdes, como a Jardim Encantado', pattern: 'jardim', tint: true, materials: ['flores', 'cristais'] },
  { id: 'gota-rosa', name: 'Gotas rosa', hint: 'Como a Flor de Cerejeira', imgs: ['p-gota-rosa'], w: 1.05, rot: 'tira', materials: ['cristais'] },
  { id: 'gotas-mix', name: 'Gotas rosa e cristal', hint: 'Alternadas', imgs: ['p-gota-rosa', 'p-gota-cristal'], w: 1.05, rot: 'tira', materials: ['cristais'] },
  { id: 'pedras', name: 'Pedras vermelhas e azuis', hint: 'Como a Marinheira', imgs: ['p-pedra-vermelha', 'p-pedra-azul'], w: 1.15, rot: 'acaso', materials: ['pedrarias'] },
  { id: 'espiga-rosa', name: 'Espiga de folhas rosa', hint: 'Como a Sereia Rosé', pattern: 'espiga', leaf: 'leafP', gem: 'p-gota-rosa', materials: ['cristais'] },
  { id: 'espiga-branca', name: 'Espiga opalina branca', hint: 'Folhas leitosas', pattern: 'espiga', leaf: 'leafW', gem: 'p-gota-cristal', materials: ['cristais'] },
  { id: 'perolas', name: 'Pérolas engastadas', hint: 'Com moldura de bolinhas douradas', pattern: 'perolas', materials: ['perolas'] },
  { id: 'cacho', name: 'Cacho de pérolas', hint: 'Tira coberta de pérolas ou contas', pattern: 'cacho', tint: true, materials: ['perolas'] },
  { id: 'opalinas', name: 'Contas opalinas', hint: 'Com pares de bolinhas douradas', pattern: 'opalinas', materials: ['perolas'] },
]
export const getStone = (id: string) => STONES.find((s) => s.id === id) ?? STONES[0]

export const FINISHES = [
  { id: 'liso', name: 'Lisa', hint: 'Tira original, só na cor' },
  { id: 'cetim', name: 'Cordão de cetim', hint: 'Enrolado à mão' },
  { id: 'strass', name: 'Cetim com strass', hint: 'Fileiras de strass entre as voltas' },
] as const

export const CHAINS = [
  { id: 'nenhuma', name: 'Sem corrente' },
  { id: 'coracao', name: 'Coração de strass' },
  { id: 'sereia', name: 'Cauda de sereia' },
  { id: 'gotinhas', name: 'Gotinhas de cristal' },
] as const

export const SHAPES = [
  { id: 'chinelo', name: 'Chinelo', hint: 'Tiras em V' },
  { id: 'sandalia', name: 'Sandália', hint: 'Com tira no calcanhar' },
] as const

/** cores de tira com acabamento metálico (brilho de metal na foto) */
export const METALLIC = new Set(['cetim-ouro', 'cetim-rose-gold', 'cetim-prata', 'cetim-bronze'])

export const EMPTY: MontageChoice = {
  formato: 'chinelo',
  sola: 'lisa',
  acab: 'cetim',
  pedras: 'cristais',
  mix: false,
  lado: 'duas',
  grad: false,
  ponta: false,
  corrente: 'nenhuma',
  enfeites: [],
}

/** Ponto de partida de cada modelo do catálogo (a composição da foto do ateliê). */
const PRESETS: Record<string, Partial<MontageChoice>> = {
  'jardim-encantado': { pedras: 'jardim', acab: 'strass' },
  'rivoli-rose': { pedras: 'cristais', mix: true, acab: 'strass', corrente: 'coracao' },
  'borboleta-dourada': { pedras: 'liso', acab: 'strass', enfeites: ['borboleta'], layout: { borboleta: [['d', 0.6]] } },
  'coracao-perolas': { pedras: 'liso', acab: 'cetim', sola: 'estrelas', enfeites: ['coracao'] },
  marinheira: { pedras: 'pedras', acab: 'cetim', enfeites: ['ancora', 'leme'], layout: { ancora: [['f', 0.3], ['d', 0.3]], leme: [['v', 1]] } },
  girassol: { pedras: 'liso', acab: 'strass', enfeites: ['girassol'], layout: { girassol: [['f', 0.66]] } },
  'gota-cristal': { pedras: 'gota-cristal', mix: true, acab: 'cetim', corrente: 'gotinhas' },
  'noite-de-gala': { pedras: 'cristais', mix: true, acab: 'cetim', corrente: 'coracao' },
  'flor-de-cerejeira': { pedras: 'gota-rosa', mix: true, acab: 'strass', enfeites: ['flor-rosa'], layout: { 'flor-rosa': [['f', 0.6]] } },
  'borboleta-azul': { pedras: 'gota-cristal', mix: true, acab: 'cetim', enfeites: ['borboleta-azul'], layout: { 'borboleta-azul': [['f', 0.32]] } },
  'riviera-do-mar': { pedras: 'opalinas', acab: 'cetim', ponta: true, enfeites: ['tartaruga'], layout: { tartaruga: [['f', 0.45], ['d', 0.45]] } },
  'flor-noir': { pedras: 'cristais', mix: true, acab: 'cetim' },
  'concha-perola': { pedras: 'espiga-branca', acab: 'cetim', ponta: true, enfeites: ['concha'], layout: { concha: [['f', 0.56], ['d', 0.56]] } },
  'sereia-rose': { pedras: 'espiga-rosa', acab: 'cetim', ponta: true, corrente: 'sereia' },
  'brilho-prata': { pedras: 'gota-cristal', mix: true, acab: 'cetim', ponta: true, corrente: 'gotinhas' },
  'borboleta-noturna': { pedras: 'gota-cristal', acab: 'strass', sola: 'estrelas', enfeites: ['borboleta'], layout: { borboleta: [['f', 0.3], ['d', 0.3]] } },
  'laco-noir': { pedras: 'cacho', acab: 'cetim' },
  'mare-branca': { pedras: 'espiga-branca', acab: 'cetim', ponta: true, enfeites: ['concha'], layout: { concha: [['f', 0.5]] } },
  'etnica-coral': { formato: 'sandalia', pedras: 'liso', acab: 'cetim', enfeites: ['etnica-coral'] },
  'etnica-terra': { formato: 'sandalia', pedras: 'liso', acab: 'cetim', enfeites: ['etnica-terra'] },
}
/** Composição inicial: a que a proprietária salvou no painel, ou a da foto do ateliê. */
export function presetFor(modelId: string): MontageChoice {
  const saved = getModel(modelId)?.montage
  const p = saved ?? PRESETS[modelId] ?? {}
  return { ...EMPTY, ...p, enfeites: [...(p.enfeites ?? [])] }
}
/** Aplica a montagem à configuração: os materiais (e o preço) saem das escolhas. */
export function applyMontage(c: SandalConfig, m: MontageChoice): SandalConfig {
  return { ...c, montage: m, materials: montageMaterials(m), style: 'assinatura', position: montagePosition(m) }
}

/** Materiais que a montagem usa — é o que define o preço (mesma regra do servidor). */
export function montageMaterials(m: MontageChoice): MaterialId[] {
  const cab = getCabedal(m.cabedal)
  if (cab) return [...cab.materials]
  const set = new Set<MaterialId>(getStone(m.pedras).materials)
  if (m.acab === 'strass') set.add('strass')
  if (m.mix && !getStone(m.pedras).pattern && m.pedras !== 'liso') set.add('strass')
  if (m.corrente !== 'nenhuma') set.add('strass')
  for (const id of m.enfeites) {
    const o = getOrnament(id)
    if (o) set.add(o.material)
  }
  return [...set]
}
/** Pedras na tira inteira (as duas tiras) custam como "tira inteira"; o resto, como "centro". */
export function montagePosition(m: MontageChoice): PositionId {
  const cab = getCabedal(m.cabedal)
  if (cab) return cab.tipo === 'tiras' ? 'tira-inteira' : 'centro'
  return m.pedras !== 'liso' && m.lado === 'duas' ? 'tira-inteira' : 'centro'
}

/** Escolhe e arruma um enfeite: até 4 laterais; coração e placas ocupam o mesmo lugar (só um). */
export function toggleOrnament(list: string[], id: string): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id)
  const o = getOrnament(id)
  if (!o) return list
  if (o.place !== 'lado') return [...list.filter((x) => getOrnament(x)?.place === 'lado'), id]
  const side = list.filter((x) => getOrnament(x)?.place === 'lado')
  const keep = side.length >= MAX_SIDE ? list.filter((x) => x !== side[0]) : list
  return [...keep, id]
}

/** Frase com a composição, para a revisão, a sacola e a ficha de produção. */
export function montageText(m: MontageChoice) {
  const s = getStone(m.pedras)
  const fin = FINISHES.find((f) => f.id === m.acab)?.name.toLowerCase() ?? ''
  const parts = [
    `${m.formato === 'sandalia' ? 'Sandália com tira no calcanhar' : 'Chinelo'}${m.sola === 'estrelas' ? ', sola com estrelas' : ''}`,
    `tiras em ${fin}`,
  ]
  const cab = getCabedal(m.cabedal)
  if (cab) {
    parts.push(`cabedal ${cab.name} (${cab.hint.toLowerCase()})`)
    return parts.join('; ')
  }
  if (s.id !== 'liso')
    parts.push(
      s.name.toLowerCase() +
        (m.mix && !s.pattern ? ' intercaladas com cristais' : '') +
        (m.grad ? ' em degradê' : '') +
        (m.lado === 'uma' ? ' só na tira de fora' : '') +
        (m.ponta && !m.enfeites.some((e) => getOrnament(e)?.place !== 'lado') ? ', pedra de destaque na ponta' : ''),
    )
  if (m.enfeites.length) parts.push('enfeites: ' + m.enfeites.map((e) => getOrnament(e)?.name.toLowerCase()).join(', '))
  if (m.corrente !== 'nenhuma') parts.push('corrente com ' + (CHAINS.find((c) => c.id === m.corrente)?.name.toLowerCase() ?? ''))
  return parts.join('; ')
}
