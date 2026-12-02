import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { OrnamentKind } from '../types'
import {
  bead,
  cupGeom,
  cylinder,
  faceted,
  heartShape,
  marquiseShape,
  pearShape,
  plate,
  roundGem,
  shellShape,
  sphere,
  starShape,
  torus,
  wingShape,
} from './geometry'
import { chainGold, darkCrystal, druzyMat, enamel, gem, gold, opaline, pearl } from './materials'

// ——— Instancing genérico ———
export function Instanced({ geometry, material, matrices }: { geometry: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [matrices])
  if (!matrices.length) return null
  return <instancedMesh key={matrices.length} ref={ref} args={[geometry, material, matrices.length]} castShadow />
}

const mat4 = (x: number, y: number, z: number, s: number | [number, number, number] = 1, rz = 0, rx = 0) => {
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz))
  const sc = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)
  return m.compose(new THREE.Vector3(x, y, z), q, sc)
}

/** Ponto de strass com taça dourada. */
function StrassDot({ x = 0, y = 0, z = 0, r = 0.04, color = '#F4F6F8', ab = false }: { x?: number; y?: number; z?: number; r?: number; color?: string; ab?: boolean }) {
  return (
    <group position={[x, y, z]} scale={r}>
      <mesh geometry={roundGem(8)} material={gem(color, { ab })} />
      <mesh geometry={cupGeom()} material={gold()} />
    </group>
  )
}

/** Pontilhado de strass dentro de uma forma (asas, tartaruga, estrela). */
function dotsInShape(shape: THREE.Shape, spacing: number, z: number, r: number) {
  const pts = shape.getPoints(48)
  const inside = (x: number, y: number) => {
    let c = false
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const pi = pts[i]
      const pj = pts[j]
      if (pi.y > y !== pj.y > y && x < ((pj.x - pi.x) * (y - pi.y)) / (pj.y - pi.y) + pi.x) c = !c
    }
    return c
  }
  const box = new THREE.Box2().setFromPoints(pts)
  const out: THREE.Matrix4[] = []
  let row = 0
  for (let y = box.min.y + spacing / 2; y < box.max.y; y += spacing * 0.87, row++) {
    for (let x = box.min.x + (row % 2 ? spacing / 2 : 0); x < box.max.x; x += spacing) {
      if (inside(x, y)) out.push(mat4(x, y, z, r))
    }
  }
  return out
}

function Gota({ color, len = 0.15, r = 0.075 }: { color: string; len?: number; r?: number }) {
  const key = `${r}:${len}`
  return (
    <group>
      <mesh geometry={faceted(`pear:${key}`, () => pearShape(r, len), 0.02, 0.032)} material={gem(color)} position={[0, 0, 0.03]} castShadow />
      <mesh geometry={plate(`pearbez:${key}`, () => pearShape(r * 1.06, len * 1.05), 0.012)} material={gold()} position={[0, 0, 0.005]} />
      {[[-len * 0.9, 0], [r * 0.15, r * 0.95], [r * 0.15, -r * 0.95], [r * 0.95, 0]].map(([x, y], i) => (
        <mesh key={i} geometry={sphere(8)} material={gold()} position={[x, y, 0.035]} scale={0.012} />
      ))}
    </group>
  )
}

function Navete({ color, len = 0.12, w = 0.048 }: { color: string; len?: number; w?: number }) {
  return (
    <group>
      <mesh geometry={faceted(`marq:${len}:${w}`, () => marquiseShape(len, w), 0.015, 0.026)} material={gem(color)} position={[0, 0, 0.026]} castShadow />
      <mesh geometry={plate(`marqbez:${len}:${w}`, () => marquiseShape(len * 1.05, w * 1.08), 0.01)} material={gold()} />
    </group>
  )
}

function Rivoli({ color, r = 0.1, halo = true }: { color: string; r?: number; halo?: boolean }) {
  const haloM = useMemo(() => {
    const n = 20
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      return mat4(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 0.03, r * 0.15)
    })
  }, [r])
  const druzy = isDark(color)
  return (
    <group>
      {druzy ? (
        // drusa ônix: domo granulado e cintilante
        <mesh geometry={sphere(24)} material={druzyMat()} position={[0, 0, 0.012]} scale={[r * 0.98, r * 0.98, r * 0.5]} castShadow />
      ) : (
        <mesh geometry={roundGem(12, true)} material={gem(color)} position={[0, 0, 0.045]} scale={[r, r, r * 0.9]} castShadow />
      )}
      {/* garras + aro fino de ouro */}
      <mesh geometry={torus(1, 0.09, 40)} material={gold()} position={[0, 0, 0.018]} scale={[r * 1.04, r * 1.04, r]} />
      {halo && <mesh geometry={torus(1, 0.07, 48)} material={gold()} position={[0, 0, 0.02]} scale={[r * 1.36, r * 1.36, r]} />}
      <mesh geometry={cylinder(1, 1, 32)} material={gold()} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.004]} scale={[r * (halo ? 1.4 : 1.1), 0.012, r * (halo ? 1.4 : 1.1)]} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4
        return <mesh key={i} geometry={sphere(8)} material={gold()} position={[Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, 0.04]} scale={[r * 0.12, r * 0.12, r * 0.18]} />
      })}
      {halo && (
        <>
          <Instanced geometry={roundGem(8)} material={gem('#F4F6F8')} matrices={haloM} />
          <Instanced geometry={cupGeom()} material={gold()} matrices={haloM} />
        </>
      )}
    </group>
  )
}

const isDark = (hex: string) => {
  const c = new THREE.Color(hex)
  const hsl = { h: 0, s: 0, l: 0 }
  c.getHSL(hsl)
  return hsl.l < 0.12
}

function FlorCristal({ color }: { color: string }) {
  return (
    <group>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <mesh
            key={i}
            geometry={faceted('petal', () => pearShape(0.044, 0.084), 0.012, 0.022)}
            material={gem(color)}
            position={[Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0.03]}
            rotation={[0, 0, a]}
            castShadow
          />
        )
      })}
      <mesh geometry={sphere(10)} material={gold()} position={[0, 0, 0.04]} scale={0.022} />
      <mesh geometry={cylinder(1, 1, 16)} material={gold()} rotation={[Math.PI / 2, 0, 0]} scale={[0.09, 0.012, 0.09]} />
    </group>
  )
}

function FlorEsmalte({ color, scale = 1 }: { color: string; scale?: number }) {
  const petal = () => pearShape(0.07, 0.11)
  const base = new THREE.Color(color)
  const inner = '#' + (isDark(color) ? base.clone().lerp(new THREE.Color('#3a3236'), 0.5) : base.clone().lerp(new THREE.Color('#d81b60'), 0.45)).getHexString()
  return (
    <group scale={scale}>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2
        return (
          <group key={i} position={[Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0]} rotation={[0, 0, a]}>
            <mesh geometry={plate('enPetalGold', () => pearShape(0.078, 0.12), 0.02)} material={gold()} position={[0, 0, 0.012]} />
            <mesh geometry={faceted('enPetal', petal, 0.012, 0.012, 3)} material={enamel(color)} position={[0, 0, 0.03]} castShadow />
            {/* degradê: miolo da pétala em tom mais intenso */}
            <mesh geometry={faceted('enPetalIn', () => pearShape(0.042, 0.07), 0.006, 0.008, 3)} material={enamel(inner)} position={[-0.018, 0, 0.046]} />
            {/* veios dourados */}
            <mesh geometry={cylinder(0.004, 0.075, 5)} material={gold()} rotation={[0, 0, Math.PI / 2]} position={[0.012, 0, 0.056]} />
            {[1, -1].map((k) => (
              <mesh key={k} geometry={cylinder(0.003, 0.04, 5)} material={gold()} rotation={[0, 0, Math.PI / 2 - k * 0.7]} position={[0.03, k * 0.014, 0.054]} />
            ))}
          </group>
        )
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return <mesh key={i} geometry={sphere(8)} material={gold()} position={[Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.05]} scale={0.013} />
      })}
      <StrassDot z={0.055} r={0.022} color="#F4F6F8" />
    </group>
  )
}

function Borboleta({ color, color2 }: { color: string; color2?: string }) {
  const W = 0.24
  const H = 0.2
  const upper = useMemo(() => wingShape(W, H, true), [])
  const lower = useMemo(() => wingShape(W * 0.82, H * 0.85, false), [])
  const dotsU = useMemo(() => dotsInShape(upper, 0.03, 0.045, 0.013), [upper])
  const dotsL = useMemo(() => dotsInShape(lower, 0.03, 0.045, 0.013), [lower])
  const accent = color2 ?? color
  const wing = (side: 1 | -1) => (
    <group scale={[side, 1, 1]}>
      <mesh geometry={plate('wingU', () => upper, 0.024)} material={gold()} position={[0, 0, 0.018]} castShadow />
      <mesh geometry={plate('wingL', () => lower, 0.024)} material={gold()} position={[0, 0, 0.018]} castShadow />
      <Instanced geometry={roundGem(8)} material={gem(color, { ab: true })} matrices={dotsU.filter((_, i) => i % 3 !== 0)} />
      <Instanced geometry={roundGem(8)} material={gem(accent, { ab: true })} matrices={dotsU.filter((_, i) => i % 3 === 0)} />
      <Instanced geometry={roundGem(8)} material={gem(color, { ab: true })} matrices={dotsL} />
    </group>
  )
  return (
    <group rotation={[0, 0, -0.5]}>
      {wing(1)}
      {wing(-1)}
      <mesh geometry={sphere(12)} material={gold()} position={[0, -0.02, 0.035]} scale={[0.022, 0.12, 0.024]} castShadow />
      <StrassDot y={0.06} z={0.05} r={0.024} color="#F4F6F8" />
    </group>
  )
}

function Ancora() {
  const shank = useMemo(() => [-0.07, -0.035, 0, 0.035, 0.07].map((x) => mat4(x, 0, 0.022, 0.012)), [])
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={cylinder(0.014, 0.24)} material={gold()} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]} castShadow />
      <mesh geometry={torus(0.03, 0.01)} material={gold()} position={[0.14, 0, 0]} />
      <mesh geometry={cylinder(0.01, 0.12)} material={gold()} position={[0.09, 0, 0]} />
      <mesh geometry={torus(0.085, 0.013, 24)} material={gold()} position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1, 1]}>
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} geometry={faceted('fluke', () => pearShape(0.02, 0.05), 0.01, 0.008)} material={gold()} position={[-0.04, s * 0.085, 0.004]} rotation={[0, 0, s * 2.6]} />
      ))}
      <Instanced geometry={roundGem(8)} material={gem('#F4F6F8')} matrices={shank} />
    </group>
  )
}

function Leme({ color }: { color: string }) {
  const halo = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2
    return mat4(Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0.02, 0.013)
  }), [])
  return (
    <group>
      <mesh geometry={torus(0.1, 0.016, 40)} material={gold()} castShadow />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <group key={i} rotation={[0, 0, a]}>
            <mesh geometry={cylinder(0.008, 0.16)} material={gold()} position={[0, 0.08, 0]} />
            <mesh geometry={sphere(10)} material={gold()} position={[0, 0.135, 0]} scale={0.02} />
          </group>
        )
      })}
      <Instanced geometry={roundGem(8)} material={gem('#F4F6F8')} matrices={halo} />
      <mesh geometry={cylinder(1, 1, 18)} material={gold()} rotation={[Math.PI / 2, 0, 0]} scale={[0.04, 0.02, 0.04]} />
      <StrassDot z={0.025} r={0.026} color={color === '#C8172C' ? '#F4F6F8' : color} />
    </group>
  )
}

function Girassol({ color }: { color: string }) {
  const petalColor = color === '#D79A2B' ? '#F3BC1C' : color
  return (
    <group>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        return (
          <group key={i} position={[Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0]} rotation={[0, 0, a]}>
            <Navete color={petalColor} len={0.065} w={0.022} />
          </group>
        )
      })}
      <mesh geometry={roundGem(12)} material={gem('#8A4F14')} position={[0, 0, 0.04]} scale={[0.065, 0.065, 0.06]} castShadow />
      <group position={[-0.24, 0.13, 0]} rotation={[0, 0, 0.5]}>
        <Navete color="#11865A" len={0.12} w={0.042} />
      </group>
      <group position={[-0.29, 0.02, 0]} rotation={[0, 0, -0.2]}>
        <Navete color="#11865A" len={0.1} w={0.036} />
      </group>
      <StrassDot x={-0.17} y={0.05} z={0.02} r={0.026} />
    </group>
  )
}

function EstrelaMar() {
  const shape = useMemo(() => starShape(0.1, 0.045), [])
  const dots = useMemo(() => dotsInShape(shape, 0.021, 0.042, 0.0085), [shape])
  return (
    <group>
      <mesh geometry={faceted('star', () => shape, 0.012, 0.018, 3)} material={gold()} position={[0, 0, 0.012]} castShadow />
      <Instanced geometry={roundGem(8)} material={gem('#F4F6F8', { ab: true })} matrices={dots} />
    </group>
  )
}

function Tartaruga() {
  const dots = useMemo(() => {
    const out: THREE.Matrix4[] = [mat4(0, 0, 0.05, 0.017)]
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      out.push(mat4(Math.cos(a) * 0.05, Math.sin(a) * 0.038, 0.042, 0.013))
    }
    return out
  }, [])
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={sphere(16)} material={gold()} scale={[0.085, 0.068, 0.035]} position={[0, 0, 0.01]} castShadow />
      <mesh geometry={sphere(10)} material={gold()} scale={[0.026, 0.03, 0.02]} position={[0, 0.09, 0.01]} />
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy], i) => (
        <mesh key={i} geometry={sphere(8)} material={gold()} scale={[0.04, 0.018, 0.01]} position={[sx * 0.08, sy * 0.04, 0.004]} rotation={[0, 0, sx * sy * 0.6]} />
      ))}
      <Instanced geometry={roundGem(8)} material={gem('#F4F6F8', { ab: true })} matrices={dots} />
    </group>
  )
}

function Concha() {
  return (
    <group rotation={[0, 0, -Math.PI / 2]}>
      <mesh geometry={faceted('shell', () => shellShape(0.1), 0.01, 0.014, 3)} material={gold()} position={[0, 0, 0.012]} castShadow />
      {Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI * 0.18 + (Math.PI * 0.64 * i) / 6
        return <mesh key={i} geometry={cylinder(0.005, 0.1, 6)} material={gold()} position={[Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.03]} rotation={[0, 0, a - Math.PI / 2]} />
      })}
      <mesh geometry={sphere(8)} material={gold()} position={[0, -0.01, 0.01]} scale={[0.04, 0.02, 0.012]} />
    </group>
  )
}

/** Ramo de navetes perladas (como espiga): 3 pares ao longo da tira. */
function NavetePerola() {
  return (
    <group>
      <mesh geometry={cylinder(0.006, 0.26, 6)} material={gold()} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.01]} />
      {[-0.08, 0, 0.08].flatMap((x, j) =>
        [0.6, -0.6].map((a, i) => (
          <group key={`${j}-${i}`} position={[x, 0, 0]} rotation={[0, 0, a]}>
            <mesh geometry={sphere(14)} material={pearl()} position={[0.055, 0, 0.032]} scale={[0.058, 0.026, 0.025]} castShadow />
            <mesh geometry={plate('np', () => marquiseShape(0.064, 0.024), 0.01)} material={gold()} position={[0.055, 0, 0.008]} />
          </group>
        )),
      )}
    </group>
  )
}

function CoracaoPerolas() {
  const k = 0.4
  const shape = useMemo(() => heartShape(k), [])
  const grid = useMemo(() => dotsInShape(shape, 0.048, 0.03, 0.023), [shape])
  const rim = useMemo(() => {
    const pts = shape.getSpacedPoints(46)
    return pts.map((p) => mat4(p.x, p.y, 0.032, 0.017))
  }, [shape])
  // flor de pérolas sobre o lóbulo
  const fx = 0.32 * k
  const fy = 0.25 * k
  const petals = useMemo(() => {
    const out: THREE.Matrix4[] = []
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      for (let j = 1; j <= 3; j++) {
        const r = 0.025 * j
        out.push(mat4(fx + Math.cos(a) * r, fy + Math.sin(a) * r, 0.075 + 0.006 * (3 - j), 0.017))
        if (j > 1) {
          const off = 0.017
          out.push(mat4(fx + Math.cos(a) * r - Math.sin(a) * off, fy + Math.sin(a) * r + Math.cos(a) * off, 0.07, 0.014))
          out.push(mat4(fx + Math.cos(a) * r + Math.sin(a) * off, fy + Math.sin(a) * r - Math.cos(a) * off, 0.07, 0.014))
        }
      }
    }
    return out
  }, [fx, fy])
  const champ = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6
        return mat4(fx + Math.cos(a) * 0.075, fy + Math.sin(a) * 0.075, 0.08, 0.032)
      }),
    [fx, fy],
  )
  return (
    <group rotation={[0, 0, -Math.PI / 2 - 0.25]} position={[0.06, 0.02, 0.01]}>
      <mesh geometry={plate('heartBase', () => heartShape(k * 0.98), 0.015)} material={pearl()} />
      <Instanced geometry={sphere(14)} material={pearl()} matrices={grid} />
      <Instanced geometry={sphere(12)} material={pearl()} matrices={rim} />
      <Instanced geometry={sphere(12)} material={pearl()} matrices={petals} />
      <Instanced geometry={sphere(14)} material={pearl('champagne')} matrices={champ} />
      <StrassDot x={fx} y={fy} z={0.1} r={0.02} color="#E9C990" />
    </group>
  )
}

function Micangas({ palette }: { palette?: string[] }) {
  const cols = palette ?? ['#E8417A', '#F6D23C', '#1FA39A']
  return (
    <group>
      {[-0.05, 0, 0.05].map((x, i) => (
        <mesh key={i} geometry={bead()} material={gem(cols[i % cols.length])} position={[x, 0, 0.028]} scale={[0.028, 0.028, 0.028]} rotation={[0, Math.PI / 2, 0]} />
      ))}
    </group>
  )
}

// ——— enfeites novos (fotos de 2026) ———

/** Espiga: ramo de navetes opalinas em garras douradas (Sereia Rosé). */
function Espiga({ color }: { color: string }) {
  return (
    <group>
      <mesh geometry={cylinder(0.006, 0.3, 6)} material={gold()} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.012]} />
      {[-0.1, -0.02, 0.06].flatMap((x, j) =>
        [0.62, -0.62].map((a, i) => (
          <group key={`${j}-${i}`} position={[x, 0, 0]} rotation={[0, 0, a]}>
            <mesh geometry={faceted('esp', () => marquiseShape(0.06, 0.022), 0.012, 0.012, 3)} material={opaline(color)} position={[0.058, 0, 0.03]} castShadow />
            <mesh geometry={plate('espb', () => marquiseShape(0.064, 0.025), 0.01)} material={gold()} position={[0.058, 0, 0.012]} />
          </group>
        )),
      )}
      <mesh geometry={faceted('esp', () => marquiseShape(0.06, 0.022), 0.012, 0.012, 3)} material={opaline(color)} position={[0.15, 0, 0.03]} castShadow />
    </group>
  )
}

/** Laço de contas de cristal com centro dourado (Laço Noir). */
function Laco({ color }: { color: string }) {
  const { dark, light } = useMemo(() => {
    const dark: THREE.Matrix4[] = []
    const light: THREE.Matrix4[] = []
    const loop = (cx: number, cy: number, rx: number, ry: number, rot: number, step: number, z: number, size: number, out: THREE.Matrix4[]) => {
      const n = Math.max(8, Math.round((Math.PI * (rx + ry)) / step))
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const x = Math.cos(a) * rx
        const y = Math.sin(a) * ry
        out.push(mat4(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot), z, size))
      }
    }
    for (const s of [1, -1]) {
      loop(s * 0.17, 0.03, 0.15, 0.11, s * 0.25, 0.034, 0.03, 0.017, dark)
      loop(s * 0.17, 0.03, 0.11, 0.075, s * 0.25, 0.026, 0.034, 0.012, light)
      loop(s * 0.17, 0.03, 0.065, 0.04, s * 0.25, 0.026, 0.032, 0.014, dark)
      loop(s * 0.09, -0.14, 0.075, 0.05, s * 0.9, 0.032, 0.028, 0.015, dark)
      loop(s * 0.09, -0.14, 0.045, 0.026, s * 0.9, 0.026, 0.03, 0.011, light)
    }
    return { dark, light }
  }, [])
  return (
    <group>
      <Instanced geometry={roundGem(8)} material={darkCrystal()} matrices={dark} />
      <Instanced geometry={roundGem(8)} material={gem(color)} matrices={light} />
      <mesh geometry={sphere(18)} material={gold()} position={[0, 0.01, 0.045]} scale={[0.06, 0.075, 0.04]} castShadow />
    </group>
  )
}

/** Concha nautilus dourada (espiral). */
function Nautilo() {
  const tube = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 3.2
      const r = 0.012 * Math.exp(0.21 * a)
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.03 + i * 0.0003))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.009, 6, false)
  }, [])
  return (
    <group>
      <mesh geometry={sphere(18)} material={gold()} position={[-0.005, 0, 0.012]} scale={[0.095, 0.09, 0.035]} castShadow />
      <mesh geometry={tube} material={gold()} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 1.6 + 1
        return <mesh key={i} geometry={cylinder(0.004, 0.06, 5)} material={gold()} position={[Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.04]} rotation={[0, 0, a]} />
      })}
    </group>
  )
}

/** Estrela-do-mar esmaltada em branco com contorno dourado. */
function EstrelaEsmalte() {
  return (
    <group rotation={[0, 0, 0.3]}>
      <mesh geometry={plate('starGold', () => starShape(0.112, 0.05), 0.02)} material={gold()} position={[0, 0, 0.012]} />
      <mesh geometry={faceted('starEn', () => starShape(0.1, 0.043), 0.012, 0.014, 3)} material={enamel('#F6F2EA')} position={[0, 0, 0.03]} castShadow />
    </group>
  )
}

/** Concha (vieira) esmaltada em branco com nervuras douradas. */
function ConchaEsmalte() {
  return (
    <group rotation={[0, 0, -Math.PI / 2]}>
      <mesh geometry={plate('shellGold', () => shellShape(0.12), 0.02)} material={gold()} position={[0, 0, 0.01]} />
      <mesh geometry={faceted('shellEn', () => shellShape(0.11), 0.012, 0.014, 3)} material={enamel('#F7F3EC')} position={[0, 0, 0.028]} castShadow />
      {Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI * 0.18 + (Math.PI * 0.64 * i) / 6
        return <mesh key={i} geometry={cylinder(0.003, 0.09, 5)} material={gold()} position={[Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0.046]} rotation={[0, 0, a - Math.PI / 2]} />
      })}
    </group>
  )
}

/** Pingente de cauda de sereia dourada. */
export function TailPendant() {
  const fin = useMemo(() => wingShape(0.05, 0.045, true), [])
  return (
    <group rotation={[0, 0, Math.PI]}>
      <mesh geometry={sphere(12)} material={chainGold()} position={[0, 0.03, 0]} scale={[0.016, 0.045, 0.01]} />
      {[1, -1].map((s) => (
        <group key={s} position={[0, -0.01, 0]} scale={[s, 1, 1]} rotation={[0, 0, -0.9]}>
          <mesh geometry={plate('tail', () => fin, 0.008)} material={chainGold()} />
        </group>
      ))}
    </group>
  )
}

export function Ornament({ kind, color, opal }: { kind: OrnamentKind; color: string; color2?: string; opal?: boolean }) {
  switch (kind) {
    case 'perola':
      return opal ? (
        <group>
          <mesh geometry={sphere(16)} material={gem('#fff', { opal: true })} position={[0, 0, 0.03]} scale={[0.05, 0.05, 0.035]} castShadow />
          <mesh geometry={cylinder(1, 1, 16)} material={gold()} rotation={[Math.PI / 2, 0, 0]} scale={[0.058, 0.02, 0.058]} />
        </group>
      ) : (
        <mesh geometry={sphere(16)} material={pearl()} position={[0, 0, 0.035]} scale={0.052} castShadow />
      )
    case 'perola-dourada':
      return <mesh geometry={sphere(16)} material={pearl('champagne')} position={[0, 0, 0.03]} scale={0.044} castShadow />
    case 'navete-perola':
      return <NavetePerola />
    case 'strass':
      return (
        <group>
          <StrassDot y={0.043} z={0.014} r={0.041} />
          <StrassDot y={-0.043} z={0.014} r={0.041} />
        </group>
      )
    case 'gota':
      return <Gota color={color} />
    case 'navete':
      return <Navete color={color} />
    case 'rivoli':
      return <Rivoli color={color} />
    case 'micanga':
      return <Micangas />
    case 'flor-cristal':
      return <FlorCristal color={color} />
    case 'flor-esmalte':
      return <FlorEsmalte color={color} />
    case 'borboleta':
      return <Borboleta color={color === '#F4F6F8' ? '#F6E6B8' : '#F4F6F8'} color2={color === '#F4F6F8' ? '#F4F6F8' : color} />
    case 'ancora':
      return <Ancora />
    case 'leme':
      return <Leme color={color} />
    case 'girassol':
      return <Girassol color={color} />
    case 'estrela-mar':
      return <EstrelaMar />
    case 'tartaruga':
      return <Tartaruga />
    case 'concha':
      return <Concha />
    case 'coracao-perolas':
      return <CoracaoPerolas />
    case 'espiga':
      return <Espiga color={color} />
    case 'laco':
      return <Laco color={color === '#151315' ? '#9FC3E6' : color} />
    case 'nautilo':
      return <Nautilo />
    case 'estrela-esmalte':
      return <EstrelaEsmalte />
    case 'concha-esmalte':
      return <ConchaEsmalte />
    case 'conta-cristal':
      return <mesh geometry={roundGem(8)} material={darkCrystal()} position={[0, 0, 0.03]} scale={0.045} castShadow />
    default:
      return null
  }
}

/** Pingente de coração vazado cravejado. */
export function HeartPendant() {
  const curve = useMemo(() => {
    const pts = heartShape(0.07).getSpacedPoints(40).map((p) => new THREE.Vector3(p.x, p.y, 0))
    return new THREE.CatmullRomCurve3(pts, true)
  }, [])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 60, 0.008, 6, true), [curve])
  const dots = useMemo(() => curve.getSpacedPoints(18).slice(0, 18).map((p) => mat4(p.x, p.y, 0.008, 0.009)), [curve])
  return (
    <group rotation={[0, 0, Math.PI]}>
      <mesh geometry={tube} material={chainGold()} />
      <Instanced geometry={roundGem(8)} material={gem('#F4F6F8')} matrices={dots} />
    </group>
  )
}
