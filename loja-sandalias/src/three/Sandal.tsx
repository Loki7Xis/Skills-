import { useMemo } from 'react'
import * as THREE from 'three'
import { getModel } from '../data/models'
import { baseColors, findColor, strapColors } from '../data/options'
import type { OrnamentKind, SandalConfig, SandalModel } from '../types'
import { SOLE_THICKNESS, bead, cupGeom, cylinder, roundGem, sphere, soleGeometry, torus } from './geometry'
import { ORNAMENT_WORLD_SCALE, POST, STRAP_RADIUS, buildLayout, flatFrame, centerFrame, strapCurve, strapFrame, type Layout } from './layout'
import { backing, chainGold, darkMetal, gem, gold, rubber, satinStrap, soleSide, soleTop, wood, darkCrystal } from './materials'
import { HeartPendant, Instanced, Ornament, TailPendant } from './ornaments'

const T = SOLE_THICKNESS
/** ornamentos em escala próxima às fotos (peças maiores que a largura da tira) */
const ORNAMENT_SCALE = ORNAMENT_WORLD_SCALE
/** apliques grandes ficam deitados sobre o pé, como nas fotos */
const FLAT_APPLIQUES: OrnamentKind[] = ['coracao-perolas', 'borboleta', 'girassol', 'flor-esmalte', 'laco']

export function Sandal({ config, model: draft }: { config: SandalConfig; model?: SandalModel }) {
  const model = draft ?? getModel(config.modelId)
  const layout = useMemo(() => (model ? buildLayout(model, config) : null), [model, config])
  if (!model || !layout) return null
  const base = findColor(baseColors, config.baseColor)
  const strap = findColor(strapColors, config.strapColor)
  return (
    <group>
      <Sole model={model} hex={base.hex} />
      {model.geometry.strap === 'tira-v' ? (
        <VStraps model={model} layout={layout} strapHex={strap.hex} baseHex={base.hex} />
      ) : (
        <PlateSandal layout={layout} strapHex={strap.hex} baseHex={base.hex} />
      )}
    </group>
  )
}

function Sole({ model, hex }: { model: SandalModel; hex: string }) {
  const geo = soleGeometry(model.geometry.sole)
  const mats = useMemo(() => [soleTop(hex), soleSide(hex)], [hex])
  return <mesh geometry={geo} material={mats} castShadow receiveShadow />
}

function ToePost({ hex, top = T + 0.14 }: { hex: string; top?: number }) {
  const h = top - T + 0.02
  return (
    <group position={[POST.x, T + h / 2 - 0.02, POST.z]}>
      <mesh geometry={cylinder(0.045, h, 12)} material={rubber(hex)} scale={[1, 1, 1]} castShadow />
    </group>
  )
}

function VStraps({ model, layout, strapHex, baseHex }: { model: SandalModel; layout: Layout; strapHex: string; baseHex: string }) {
  const curves = useMemo(() => ({ 1: strapCurve(1, model.geometry.sole), [-1]: strapCurve(-1, model.geometry.sole) }), [model.geometry.sole])
  const tubes = useMemo(
    () => ({
      1: new THREE.TubeGeometry(curves[1], 90, STRAP_RADIUS, 14, false),
      [-1]: new THREE.TubeGeometry(curves[-1], 90, STRAP_RADIUS, 14, false),
    }),
    [curves],
  )
  const strapMat = useMemo(() => {
    const m = satinStrap(strapHex, layout.braided)
    const len = curves[1].getLength()
    if (m.map) m.map.repeat.set(layout.braided ? len * 7 : len * 26, 1)
    return m
  }, [strapHex, layout.braided, curves])

  // strass enrolado ao longo da tira
  const wrap = useMemo(() => {
    const out: THREE.Matrix4[] = []
    if (!layout.wrapRows) return out
    const contas = layout.wrapStyle === 'contas'
    const angles = layout.wrapRows === 1 ? [0] : layout.wrapRows === 2 ? (contas ? [-0.55, 0.55] : [-0.42, 0.42]) : [-0.7, 0, 0.7]
    const size = contas ? 0.04 : 0.024
    for (const side of [1, -1] as const) {
      const c = curves[side]
      const len = c.getLength()
      for (const [a, b] of layout.wrapRanges) {
        const step = (contas ? 0.085 : 0.058) / len
        for (let t = a; t <= Math.min(b, 0.97); t += step) {
          angles.forEach((ang) => {
            const m = strapFrame(c, t, side, STRAP_RADIUS * 0.22, ang)
            m.scale(new THREE.Vector3(size, size, size))
            out.push(m)
          })
        }
      }
    }
    return out
  }, [layout, curves])

  const chain = useMemo(() => {
    if (!layout.chain) return null
    const p1 = curves[1].getPointAt(0.5).add(new THREE.Vector3(0, 0.02, 0))
    const p2 = curves[-1].getPointAt(0.42).add(new THREE.Vector3(0, 0.02, 0))
    const mid = p1.clone().add(p2).multiplyScalar(0.5)
    const ctrl = new THREE.Vector3(mid.x, T + 0.02, mid.z + 0.45)
    const curve = new THREE.QuadraticBezierCurve3(p1, ctrl, p2)
    const links = curve.getSpacedPoints(48).map((p) => new THREE.Matrix4().compose(p, new THREE.Quaternion(), new THREE.Vector3(0.008, 0.008, 0.008)))
    const dots = curve.getSpacedPoints(9).slice(1, -1).map((p) => {
      const m = new THREE.Matrix4().lookAt(new THREE.Vector3(), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1))
      m.setPosition(p.clone().add(new THREE.Vector3(0, -0.012, 0)))
      m.scale(new THREE.Vector3(0.017, 0.017, 0.017))
      return m
    })
    const tube = new THREE.TubeGeometry(curve, 60, 0.005, 5, false)
    const pendantPos = curve.getPointAt(0.5)
    return { tube, links, dots, pendantPos }
  }, [layout.chain, curves])

  const center = centerFrame()

  return (
    <group>
      <ToePost hex={baseHex} />
      {/* plugues nas laterais */}
      {([1, -1] as const).map((s) => {
        const end = curves[s].getPointAt(1)
        return <mesh key={s} geometry={cylinder(0.07, 0.06, 12)} material={rubber(baseHex)} position={[end.x, T - 0.02, end.z]} />
      })}
      <mesh geometry={tubes[1]} material={strapMat} castShadow receiveShadow />
      <mesh geometry={tubes[-1]} material={strapMat} castShadow receiveShadow />
      <mesh geometry={sphere(14)} material={strapMat} position={curves[1].getPointAt(0)} scale={STRAP_RADIUS * 1.15} />

      {layout.wrapStyle === 'contas' ? (
        <Instanced geometry={roundGem(8)} material={darkCrystal()} matrices={wrap} />
      ) : (
        <>
          <Instanced geometry={roundGem(8)} material={gem(model.id === 'borboleta-dourada' ? '#F3DFA2' : '#F4F6F8', { ab: model.id === 'borboleta-dourada' })} matrices={wrap} />
          <Instanced geometry={cupGeom()} material={gold()} matrices={wrap} />
        </>
      )}

      {layout.placed.map((p, i) => {
        const matrix = p.side === 0 ? center.clone() : FLAT_APPLIQUES.includes(p.kind) ? flatFrame(curves[p.side], p.t) : strapFrame(curves[p.side], p.t, p.side, 0, p.roll ?? 0)
        const k = p.scale * ORNAMENT_SCALE
        matrix.scale(new THREE.Vector3(k, k, k))
        return (
          <group key={`${p.kind}-${i}`} matrixAutoUpdate={false} matrix={matrix}>
            <Ornament kind={p.kind} color={p.color} color2={p.color2} opal={p.opal} />
          </group>
        )
      })}

      {chain && (
        <group>
          <mesh geometry={chain.tube} material={chainGold()} />
          <Instanced geometry={sphere(6)} material={chainGold()} matrices={chain.links} />
          {layout.chain?.kind === 'corrente-pontos' ? (
            <>
              <Instanced geometry={roundGem(8)} material={gem('#F4F6F8')} matrices={chain.dots} />
              <Instanced geometry={cupGeom()} material={gold()} matrices={chain.dots} />
            </>
          ) : (
            <group position={chain.pendantPos} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
              <group position={[0, -0.075, 0]}>{layout.chain?.kind === 'corrente-sereia' ? <TailPendant /> : <HeartPendant />}</group>
            </group>
          )}
        </group>
      )}
    </group>
  )
}

/** Rasteira com placa bordada (modelos étnicos) + tira traseira. */
function PlateSandal({ layout, strapHex, baseHex }: { layout: Layout; strapHex: string; baseHex: string }) {
  const spec = layout.plate!
  const metal = spec.metal === 'silver' ? darkMetal() : gold()

  const data = useMemo(() => {
    const normal = new THREE.Vector3(0, 0.9, -0.42).normalize()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
    const circles = [
      { c: new THREE.Vector3(POST.x * 0.6, T + 0.27, -1.16), r: 0.34 },
      { c: new THREE.Vector3(POST.x * 0.4, T + 0.5, -0.5), r: 0.37 },
    ]
    // orelhas: laços que descem até as laterais
    const ears = ([1, -1] as const).map((s) => {
      const start = circles[1].c.clone().add(new THREE.Vector3(0.14 * s, 0.0, 0.3))
      const tip = new THREE.Vector3(s === 1 ? 0.74 : -0.66, T + 0.14, 0.78)
      const mid = start.clone().lerp(tip, 0.5).add(new THREE.Vector3(0, 0.2, -0.02))
      const w = new THREE.Vector3(-0.1 * s, 0, 0.09)
      const loop = new THREE.CatmullRomCurve3(
        [start.clone().add(w), mid.clone().add(w.clone().multiplyScalar(1.3)), tip.clone().add(w.clone().multiplyScalar(0.4)), tip, tip.clone().sub(w.clone().multiplyScalar(0.4)), mid.clone().sub(w), start.clone().sub(w.clone().multiplyScalar(0.6))],
        true,
        'centripetal',
      )
      return { loop, tip }
    })
    const back = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.72, T - 0.02, 0.8),
        new THREE.Vector3(0.76, T + 0.2, 1.2),
        new THREE.Vector3(0.58, T + 0.45, 1.75),
        new THREE.Vector3(0, T + 0.55, 2.22),
        new THREE.Vector3(-0.52, T + 0.45, 1.75),
        new THREE.Vector3(-0.68, T + 0.2, 1.2),
        new THREE.Vector3(-0.64, T - 0.02, 0.8),
      ],
      false,
      'centripetal',
    )
    return { normal, q, circles, ears, back }
  }, [])

  const beadsM = useMemo(() => {
    const rings: { m: THREE.Matrix4; color: string; kind: 'wood' | 'metal' | 'strass' }[] = []
    const pal = spec.beads
    const sm = (p: THREE.Vector3, s: number) => new THREE.Matrix4().compose(p, data.q, new THREE.Vector3(s, s, s))
    const pushRow = (pts: THREE.Vector3[], size: number, kind: 'wood' | 'metal' | 'strass', offset = 0) =>
      pts.forEach((p, i) =>
        rings.push({ m: sm(p, size), color: kind === 'wood' && pal ? pal[(i + offset) % pal.length] : '', kind: kind === 'wood' && !pal ? 'metal' : kind }),
      )
    const ringPts = (c: THREE.Vector3, rr: number, step: number, lift: number) => {
      const n = Math.max(8, Math.round((Math.PI * 2 * rr) / step))
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2
        return c.clone().add(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, lift).applyQuaternion(data.q))
      })
    }
    // círculos: corrente de bolinhas + fileiras de miçangas encostadas + contorno
    data.circles.forEach(({ c, r }) => {
      pushRow(ringPts(c, r * 0.56, 0.028, 0.035), 0.013, 'metal')
      const colored = spec.rows >= 2 ? [r * 0.69, r * 0.84] : [r * 0.75]
      if (spec.rows >= 3) colored.push(r * 0.98)
      colored.forEach((rr, ri) => pushRow(ringPts(c, rr, 0.056, 0.04), 0.03, 'wood', ri * 3))
      const outer = colored[colored.length - 1] + 0.05
      pushRow(ringPts(c, outer, 0.03, 0.03), 0.014, spec.strassRim ? 'strass' : 'metal')
    })
    // orelhas: laços cheios de miçangas, com contorno metálico
    data.ears.forEach(({ loop }) => {
      const pts0 = loop.getSpacedPoints(80)
      const centroid = pts0.reduce((a, p) => a.add(p.clone()), new THREE.Vector3()).multiplyScalar(1 / pts0.length)
      const L = loop.getLength()
      const band = (k: number, step: number) =>
        loop.getSpacedPoints(Math.max(10, Math.round((L * k) / step))).slice(0, -1).map((p) => centroid.clone().lerp(p, k).add(new THREE.Vector3(0, 0.04, 0)))
      pushRow(band(1.04, 0.03), 0.014, spec.strassRim ? 'strass' : 'metal')
      const ks = spec.rows >= 2 ? [0.86, 0.66] : [0.76]
      if (spec.rows >= 3) ks.push(0.47)
      ks.forEach((k, ri) => pushRow(band(k, 0.056), 0.029, 'wood', ri * 2 + 1))
      pushRow(band(ks[ks.length - 1] - 0.15, 0.03), 0.012, 'metal')
    })
    const byColor = new Map<string, THREE.Matrix4[]>()
    const metalM: THREE.Matrix4[] = []
    const strassM: THREE.Matrix4[] = []
    rings.forEach((r) => {
      if (r.kind === 'metal') metalM.push(r.m)
      else if (r.kind === 'strass') strassM.push(r.m)
      else byColor.set(r.color, [...(byColor.get(r.color) ?? []), r.m])
    })
    return { byColor, metalM, strassM }
  }, [spec, data])

  const backTube = useMemo(() => new THREE.TubeGeometry(data.back, 80, 0.04, 10, false), [data.back])
  const earTubes = useMemo(() => data.ears.map((e) => new THREE.TubeGeometry(e.loop, 90, 0.05, 8, true)), [data.ears])
  const backingMat = backing(spec.metal === 'silver' ? '#2b2522' : '#8A6A3E')

  return (
    <group>
      <ToePost hex={baseHex} top={T + 0.24} />
      <mesh geometry={backTube} material={rubber(strapHex)} castShadow />
      {earTubes.map((g, i) => (
        <mesh key={i} geometry={g} material={backingMat} castShadow />
      ))}
      {data.circles.map(({ c, r }, i) => (
        <group key={i} position={c} quaternion={data.q}>
          <mesh geometry={cylinder(1, 1, 32)} material={backingMat} rotation={[Math.PI / 2, 0, 0]} scale={[r * 1.12, 0.04, r * 1.12]} castShadow />
          {/* moldura + pedra gota central */}
          <mesh geometry={cylinder(1, 1, 24)} material={backingMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.025]} scale={[r * 0.5, 0.03, r * 0.5]} />
          <mesh geometry={torus(1, 0.1, 40)} material={darkMetal()} position={[0, 0, 0.045]} scale={[r * 0.42, r * 0.5, r * 0.4]} />
          {spec.stone ? (
            <group position={[0, 0, 0.05]} rotation={[0, 0, -Math.PI / 2]} scale={1.05}>
              <Ornament kind="gota" color={spec.stone} />
            </group>
          ) : (
            <mesh geometry={sphere(14)} material={metal} position={[0, 0, 0.05]} scale={[r * 0.35, r * 0.35, 0.05]} />
          )}
        </group>
      ))}
      {[...beadsM.byColor.entries()].map(([color, ms]) => (
        <Instanced key={color} geometry={bead()} material={wood(color)} matrices={ms} />
      ))}
      <Instanced geometry={sphere(8)} material={metal} matrices={beadsM.metalM} />
      <Instanced geometry={roundGem(8)} material={gem('#F4F6F8')} matrices={beadsM.strassM} />
      <Instanced geometry={cupGeom()} material={metal} matrices={beadsM.strassM} />
    </group>
  )
}
