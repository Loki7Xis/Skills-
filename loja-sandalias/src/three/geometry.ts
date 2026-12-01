import * as THREE from 'three'
import type { SoleShape } from '../types'

// Convenção: ornamentos são modelados com a face voltada para +Z,
// comprimento ao longo de +X (direção da tira) e espessura em Z.

const cache = new Map<string, THREE.BufferGeometry>()
export const cached = <T extends THREE.BufferGeometry>(key: string, make: () => T): T => {
  let g = cache.get(key) as T | undefined
  if (!g) {
    g = make()
    cache.set(key, g)
  }
  return g
}

// ——— Sola ———
export const SOLE_THICKNESS = 0.24
export const SOLE_LENGTH = 4.2

const SQUARE_OUTLINE: [number, number][] = [
  [0, -2.1], [0.42, -2.04], [0.62, -1.78], [0.66, -1.2], [0.64, -0.55], [0.7, 0.2], [0.77, 0.95], [0.79, 1.55],
  [0.74, 1.95], [0.5, 2.08], [0.05, 2.1], [-0.42, 2.13], [-0.66, 2.04], [-0.76, 1.72], [-0.76, 1.15], [-0.68, 0.45],
  [-0.56, -0.25], [-0.56, -1.0], [-0.6, -1.7], [-0.45, -2.02],
]
const ROUND_OUTLINE: [number, number][] = [
  [0, -2.1], [0.42, -2.04], [0.62, -1.78], [0.66, -1.2], [0.64, -0.55], [0.7, 0.2], [0.77, 0.95], [0.76, 1.5],
  [0.6, 1.9], [0.3, 2.1], [-0.1, 2.16], [-0.5, 2.08], [-0.72, 1.8], [-0.77, 1.2], [-0.68, 0.45],
  [-0.56, -0.25], [-0.56, -1.0], [-0.6, -1.7], [-0.45, -2.02],
]

export function soleGeometry(shape: SoleShape) {
  return cached(`sole:${shape}`, () => {
    const pts = (shape === 'quadrada' ? SQUARE_OUTLINE : ROUND_OUTLINE).map(([x, y]) => new THREE.Vector3(x, y, 0))
    const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5)
    const outline = curve.getPoints(140).map((p) => new THREE.Vector2(p.x, p.y))
    const s = new THREE.Shape(outline)
    const bevel = 0.05
    const g = new THREE.ExtrudeGeometry(s, {
      depth: SOLE_THICKNESS - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 4,
    })
    g.translate(0, 0, bevel)
    g.rotateX(-Math.PI / 2)
    g.computeVertexNormals()
    return g
  })
}

// ——— Formas 2D ———
export function pearShape(r: number, len: number) {
  const s = new THREE.Shape()
  const a = Math.acos(r / len)
  s.moveTo(-len, 0)
  s.lineTo(r * Math.cos(Math.PI - a), r * Math.sin(Math.PI - a))
  s.absarc(0, 0, r, Math.PI - a, -(Math.PI - a), true)
  s.lineTo(-len, 0)
  return s
}

export function marquiseShape(len: number, w: number) {
  const s = new THREE.Shape()
  s.moveTo(-len, 0)
  s.quadraticCurveTo(0, w * 2, len, 0)
  s.quadraticCurveTo(0, -w * 2, -len, 0)
  return s
}

export function heartShape(size: number) {
  const s = new THREE.Shape()
  const k = size
  s.moveTo(0, -1.0 * k)
  s.bezierCurveTo(0.15 * k, -0.75 * k, 1.05 * k, -0.25 * k, 1.0 * k, 0.32 * k)
  s.bezierCurveTo(0.95 * k, 0.85 * k, 0.25 * k, 0.95 * k, 0, 0.5 * k)
  s.bezierCurveTo(-0.25 * k, 0.95 * k, -0.95 * k, 0.85 * k, -1.0 * k, 0.32 * k)
  s.bezierCurveTo(-1.05 * k, -0.25 * k, -0.15 * k, -0.75 * k, 0, -1.0 * k)
  return s
}

export function starShape(outer: number, inner: number, points = 5) {
  const s = new THREE.Shape()
  for (let i = 0; i <= points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  return s
}

export function wingShape(w: number, h: number, upper: boolean) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  if (upper) {
    s.bezierCurveTo(w * 0.2, h * 0.9, w * 0.9, h * 1.15, w * 1.0, h * 0.75)
    s.bezierCurveTo(w * 1.05, h * 0.35, w * 0.6, h * 0.05, 0, 0)
  } else {
    s.bezierCurveTo(w * 0.55, -h * 0.05, w * 0.95, -h * 0.35, w * 0.75, -h * 0.85)
    s.bezierCurveTo(w * 0.55, -h * 1.1, w * 0.1, -h * 0.6, 0, 0)
  }
  return s
}

export function shellShape(r: number) {
  const s = new THREE.Shape()
  s.moveTo(0, -r * 0.15)
  const a0 = Math.PI * 0.12
  const a1 = Math.PI * 0.88
  const lobes = 7
  s.lineTo(Math.cos(a0) * r, Math.sin(a0) * r)
  for (let i = 0; i < lobes; i++) {
    const t0 = a0 + ((a1 - a0) * i) / lobes
    const t1 = a0 + ((a1 - a0) * (i + 1)) / lobes
    const tm = (t0 + t1) / 2
    s.quadraticCurveTo(Math.cos(tm) * r * 1.12, Math.sin(tm) * r * 1.12, Math.cos(t1) * r, Math.sin(t1) * r)
  }
  s.lineTo(0, -r * 0.15)
  return s
}

/**
 * Lapidação a partir de um contorno: mesa no topo, coroa com facetas estrela/
 * pipa (anel intermediário deslocado) e pavilhão em ponta. Cada triângulo tem
 * normal própria → facetas nítidas que cintilam com o ambiente.
 */
export function cutGem(outline: THREE.Vector2[], crown: number, pavilion: number, table = 0.52, culetPoint = true) {
  const n = outline.length
  const c = outline.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / n)
  const at = (p: THREE.Vector2, k: number, z: number) => new THREE.Vector3(c.x + (p.x - c.x) * k, c.y + (p.y - c.y) * k, z)
  const G = outline.map((p) => at(p, 1, 0))
  const Tt = outline.map((p) => at(p, table, crown))
  const M = outline.map((p, i) => at(p.clone().add(outline[(i + 1) % n]).multiplyScalar(0.5), 0.8, crown * 0.55))
  const P = outline.map((p, i) => at(p.clone().add(outline[(i + 1) % n]).multiplyScalar(0.5), 0.5, -pavilion * 0.55))
  const top = new THREE.Vector3(c.x, c.y, crown)
  const culet = new THREE.Vector3(c.x, c.y, -pavilion)
  const pos: number[] = []
  const tri = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, up: boolean) => {
    const nrm = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a))
    if (nrm.z >= 0 !== up) [b, d] = [d, b]
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z)
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    if (table > 0.02) tri(top, Tt[i], Tt[j], true)
    tri(G[i], G[j], M[i], true)
    tri(G[j], Tt[j], M[i], true)
    tri(Tt[j], Tt[i], M[i], true)
    tri(Tt[i], G[i], M[i], true)
    // pavilhão
    tri(G[i], G[j], P[i], false)
    if (culetPoint) {
      tri(G[i], P[i], culet, false)
      tri(G[j], culet, P[i], false)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

/**
 * Peça facetada a partir de uma forma. segments=1 → pedra lapidada (cutGem);
 * segments>1 → extrusão arredondada (metal, esmalte).
 */
export function faceted(key: string, shape: () => THREE.Shape, depth: number, bevel: number, segments = 1) {
  return cached(`fac:${key}`, () => {
    if (segments === 1) {
      const pts = shape().getSpacedPoints(22).slice(0, 22)
      return cutGem(pts, depth / 2 + bevel, depth / 2 + bevel * 1.3)
    }
    const g = new THREE.ExtrudeGeometry(shape(), {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.85,
      bevelSegments: segments,
      curveSegments: 10,
    })
    g.translate(0, 0, -depth / 2)
    g.computeVertexNormals()
    return g
  })
}

/** Plano de metal (moldura/garras) a partir de uma forma. */
export function plate(key: string, shape: () => THREE.Shape, depth: number) {
  return cached(`plate:${key}`, () => {
    const g = new THREE.ExtrudeGeometry(shape(), { depth, bevelEnabled: true, bevelThickness: depth * 0.4, bevelSize: depth * 0.4, bevelSegments: 2, curveSegments: 12 })
    g.translate(0, 0, -depth)
    return g
  })
}

/** Pedra redonda lapidada (brilhante/chaton). pointed=true → rivoli. */
export function roundGem(segments = 8, pointed = false) {
  return cached(`round:${segments}:${pointed}`, () => {
    const n = Math.max(8, segments)
    const ring = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      return new THREE.Vector2(Math.cos(a), Math.sin(a))
    })
    return pointed ? cutGem(ring, 0.62, 0.55, 0.12) : cutGem(ring, 0.42, 0.7, 0.55)
  })
}

export const sphere = (seg = 18) => cached(`sphere:${seg}`, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)))
export const cupGeom = () =>
  cached('cup', () => {
    const g = new THREE.CylinderGeometry(1.15, 0.9, 0.5, 10, 1, true)
    g.rotateX(Math.PI / 2)
    g.translate(0, 0, -0.15)
    return g
  })
export const torus = (r: number, tube: number, seg = 32) => cached(`torus:${r}:${tube}:${seg}`, () => new THREE.TorusGeometry(r, tube, 8, seg))
export const cylinder = (r: number, h: number, seg = 10) => cached(`cyl:${r}:${h}:${seg}`, () => new THREE.CylinderGeometry(r, r, h, seg))
export const bead = () =>
  cached('bead', () => {
    const g = new THREE.SphereGeometry(1, 12, 8)
    g.scale(1, 0.72, 1)
    return g
  })
