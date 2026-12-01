import * as THREE from 'three'
import { findColor, stoneColors } from '../data/options'
import type { MaterialId, OrnamentKind, SandalConfig, SandalModel } from '../types'
import { SOLE_THICKNESS } from './geometry'

const T = SOLE_THICKNESS

// ——— Estrutura das tiras ———
export const STRAP_RADIUS = 0.078
export const POST = new THREE.Vector3(-0.17, T, -1.32)

export function strapCurve(side: 1 | -1, sole: SandalModel['geometry']['sole']) {
  const s = side
  const edgeX = s === 1 ? 0.7 : -0.6
  const z0 = sole === 'arredondada' ? 0.12 : 0.18
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(POST.x + 0.03 * s, T + 0.13, POST.z + 0.02),
      new THREE.Vector3(POST.x + 0.2 * s, T + 0.33, POST.z + 0.34),
      new THREE.Vector3(edgeX * 0.55 + (s === 1 ? 0 : -0.05), T + 0.55, -0.52),
      new THREE.Vector3(edgeX * 0.92, T + 0.42, -0.08),
      new THREE.Vector3(edgeX * 1.02, T + 0.1, z0),
      new THREE.Vector3(edgeX * 0.98, T - 0.02, z0 + 0.06),
    ],
    false,
    'centripetal',
  )
}

/** Matriz que posiciona um ornamento sobre a tira (face para fora, X ao longo da tira). */
export function strapFrame(curve: THREE.Curve<THREE.Vector3>, t: number, side: number, lift = 0, roll = 0) {
  const p = curve.getPointAt(t)
  const tan = curve.getTangentAt(t).normalize()
  const outward = new THREE.Vector3(side * 1, 0, 0)
  const n = new THREE.Vector3(0, 1, 0).addScaledVector(outward, 0.28)
  n.addScaledVector(tan, -n.dot(tan)).normalize()
  if (roll) n.applyAxisAngle(tan, roll * side)
  const y = new THREE.Vector3().crossVectors(n, tan).normalize()
  const m = new THREE.Matrix4().makeBasis(tan, y, n)
  m.setPosition(p.addScaledVector(n, STRAP_RADIUS * 0.8 + lift))
  return m
}

/** Peça central, sobre o encontro das tiras, com a ponta voltada para os dedos. */
export function centerFrame(lift = 0) {
  const z = new THREE.Vector3(0, 0.86, -0.5).normalize()
  const heel = new THREE.Vector3(0, 0, 1)
  const x = heel.addScaledVector(z, -heel.dot(z)).normalize()
  const y = new THREE.Vector3().crossVectors(z, x)
  const m = new THREE.Matrix4().makeBasis(x, y, z)
  m.setPosition(new THREE.Vector3(POST.x, T + 0.2 + lift, POST.z + 0.04))
  return m
}

// ——— Gerador de composição ———
export interface Placed {
  kind: OrnamentKind
  side: 1 | -1 | 0
  t: number
  scale: number
  color: string
  color2?: string
  opal?: boolean
}

export interface Layout {
  placed: Placed[]
  wrapRows: number
  wrapRanges: [number, number][]
  braided: boolean
  chain?: { kind: OrnamentKind; color: string }
  plate?: { beads: string[] | null; stone: string | null; strassRim: boolean; rows: number; metal: 'gold' | 'silver' }
}

const KIND_MATERIAL: Record<OrnamentKind, MaterialId> = {
  perola: 'perolas',
  'perola-dourada': 'perolas',
  'navete-perola': 'perolas',
  'coracao-perolas': 'perolas',
  strass: 'strass',
  'corrente-coracao': 'strass',
  'corrente-pontos': 'strass',
  gota: 'cristais',
  navete: 'cristais',
  rivoli: 'pedrarias',
  micanga: 'micangas',
  'flor-cristal': 'flores',
  'flor-esmalte': 'flores',
  borboleta: 'apliques',
  ancora: 'apliques',
  leme: 'apliques',
  girassol: 'apliques',
  'estrela-mar': 'conchas',
  tartaruga: 'conchas',
  concha: 'conchas',
}

const RANGES: Record<string, [number, number]> = {
  frente: [0.06, 0.38],
  centro: [0.28, 0.62],
  laterais: [0.5, 0.84],
  'tira-inteira': [0.07, 0.8],
  placa: [0, 1],
}

const COLORED: OrnamentKind[] = ['gota', 'rivoli', 'flor-cristal', 'navete']

export function buildLayout(model: SandalModel, config: SandalConfig): Layout {
  const M = new Set(config.materials)
  const sig = model.signature
  const has = (k: OrnamentKind) => M.has(KIND_MATERIAL[k])
  const stone = findColor(stoneColors, config.stoneColor).hex
  const alt = sig.accentStone ? findColor(stoneColors, sig.accentStone).hex : stone
  const isDefaultStone = config.stoneColor === model.defaults.stoneColor
  const style = config.style

  // Modelo com placa bordada (rasteira étnica)
  if (model.geometry.strap === 'slingback-placa') {
    return {
      placed: [],
      wrapRows: 0,
      wrapRanges: [],
      braided: false,
      plate: {
        beads: M.has('micangas') ? sig.beadPalette ?? ['#c9a26b'] : null,
        stone: M.has('cristais') ? stone : null,
        strassRim: M.has('strass') || style === 'brilhante',
        rows: style === 'minimalista' ? 1 : style === 'brilhante' ? 3 : 2,
        metal: sig.strassWrap ? 'silver' : 'gold',
      },
    }
  }

  const [a, b] = RANGES[config.position] ?? RANGES['tira-inteira']

  // 1. sequência de peças
  let seq: OrnamentKind[] = []
  if (style === 'assinatura' && sig.pattern && sig.pattern.length) seq = sig.pattern.filter(has)
  if (!seq.length && !(style === 'assinatura' && sig.pattern && sig.pattern.length === 0)) {
    const pool: OrnamentKind[] = []
    if (M.has('pedrarias')) pool.push('rivoli')
    if (M.has('cristais')) pool.push(sig.pattern?.includes('navete') ? 'navete' : 'gota')
    if (M.has('flores') || style === 'floral') pool.push(sig.appliqueColor ? 'flor-esmalte' : 'flor-cristal')
    if (M.has('perolas')) pool.push('perola')
    if (M.has('conchas')) pool.push('estrela-mar', 'concha')
    if (M.has('apliques') && sig.pattern?.includes('ancora')) pool.push('ancora')
    if (M.has('micangas')) pool.push('micanga')
    if (!pool.length && M.has('strass')) pool.push('strass')
    const n = { assinatura: 5, minimalista: 2, delicada: 4, brilhante: 6, floral: 5, classica: 5 }[style]
    if (style === 'floral') {
      const flower: OrnamentKind = sig.appliqueColor ? 'flor-esmalte' : 'flor-cristal'
      const others = pool.filter((k) => k !== flower)
      for (let i = 0; i < n; i++) seq.push(i % 2 === 0 ? flower : others[(i >> 1) % Math.max(1, others.length)] ?? flower)
    } else {
      for (let i = 0; i < n; i++) seq.push(pool[i % Math.max(1, pool.length)])
    }
    seq = seq.filter(Boolean)
    if ((style === 'classica' || style === 'brilhante') && M.has('strass') && pool[0] !== 'strass') {
      const withPairs: OrnamentKind[] = []
      seq.forEach((k, i) => {
        withPairs.push(k)
        if (i < seq.length - 1) withPairs.push('strass')
      })
      seq = withPairs
    }
  }
  if (style === 'minimalista' && seq.length > 3) seq = seq.slice(0, 3)
  if (sig.dense && style === 'assinatura' && seq.length) {
    const base = seq
    seq = Array.from({ length: 22 }, (_, i) => base[i % base.length])
  }

  const scaleMul = style === 'minimalista' || style === 'delicada' ? 0.85 : style === 'brilhante' ? 1.06 : 1
  const placed: Placed[] = []

  // 2. aplique principal (lateral externa)
  let appliqueT = -1
  if (sig.applique && has(sig.applique) && style !== 'minimalista') {
    appliqueT = sig.applique === 'girassol' ? 0.24 : sig.applique === 'coracao-perolas' ? 0.3 : Math.min(0.55, Math.max(0.3, (a + b) / 2))
    placed.push({ kind: sig.applique, side: 1, t: appliqueT, scale: 1, color: sig.appliqueColor ?? stone, color2: alt })
  } else if (sig.applique && has(sig.applique) && style === 'minimalista') {
    appliqueT = 0.3
    placed.push({ kind: sig.applique, side: 1, t: appliqueT, scale: 0.8, color: sig.appliqueColor ?? stone, color2: alt })
  }

  // 3. sequência ao longo das duas tiras
  const n = seq.length
  for (const side of [1, -1] as const) {
    seq.forEach((kind, i) => {
      const t = a + ((b - a) * (i + 0.5)) / n
      if (side === 1 && appliqueT >= 0) {
        const clearance = sig.applique === 'coracao-perolas' ? 0.3 : 0.17
        if (Math.abs(t - appliqueT) < clearance) return
      }
      let color = stone
      if (kind === 'navete' && sig.accentStone) color = alt
      else if (sig.alternateStones && COLORED.includes(kind)) color = i % 2 ? alt : stone
      else if (kind === 'flor-cristal' && i % 3 === 1) color = '#' + new THREE.Color(stone).lerp(new THREE.Color('#ffffff'), 0.45).getHexString()
      const base = kind === 'strass' ? 0.9 : 1
      placed.push({ kind, side, t, scale: base * scaleMul, color, opal: sig.opal && kind === 'perola' })
    })
  }

  // 4. peça central
  const wantsCenter = config.position === 'frente' || config.position === 'tira-inteira' || style === 'assinatura'
  if (wantsCenter && style !== 'minimalista') {
    let center: OrnamentKind | undefined = sig.centerpiece && has(sig.centerpiece) ? sig.centerpiece : undefined
    if (!center) center = M.has('cristais') ? 'gota' : M.has('pedrarias') ? 'rivoli' : M.has('flores') ? 'flor-cristal' : M.has('perolas') ? 'perola' : undefined
    if (center) {
      const color = center === 'gota' && sig.centerStone && isDefaultStone ? findColor(stoneColors, sig.centerStone).hex : stone
      placed.push({ kind: center, side: 0, t: 0, scale: 1.25, color, color2: alt })
    }
  }

  // 5. strass enrolado
  let wrapRows = 0
  if (M.has('strass') && style !== 'minimalista') wrapRows = style === 'brilhante' ? 3 : sig.strassWrap ?? 1
  if (sig.braided && M.has('strass')) wrapRows = 2
  const wrapRanges: [number, number][] = []
  if (wrapRows) {
    const strapHasStuff = placed.some((p) => p.side !== 0)
    if (!strapHasStuff || sig.braided) wrapRanges.push([0.06, 1])
    else {
      if (b < 0.95) wrapRanges.push([b + 0.06, 1])
      if (a > 0.2) wrapRanges.push([0.06, a - 0.06])
    }
  }

  // 6. corrente com pingente
  const chain =
    sig.chain && style !== 'minimalista' && (M.has('strass') || M.has('pedrarias') || M.has('cristais'))
      ? { kind: sig.chain, color: stone }
      : undefined

  return { placed, wrapRows, wrapRanges, braided: !!sig.braided, chain }
}
