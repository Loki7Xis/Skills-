import * as THREE from 'three'
import { braidTexture, cordWrapTexture, gemEnvTexture, glitterTexture, solePatternTexture } from './textures'

// Materiais compartilhados e cacheados por cor — evita recriar a cada render.
const cache = new Map<string, THREE.Material>()
const get = <T extends THREE.Material>(key: string, make: () => T): T => {
  let m = cache.get(key) as T | undefined
  if (!m) {
    m = make()
    cache.set(key, m)
  }
  return m
}

// ouro polido: reflete o ambiente de joalheria (contraste real de metal)
export const gold = () =>
  get('gold', () => new THREE.MeshStandardMaterial({ color: '#F3CC80', metalness: 1, roughness: 0.2, envMap: gemEnvTexture('gold'), envMapIntensity: 1.5 }))

/** Drusa: superfície de microcristais (granulada e cintilante). */
export const druzyMat = () =>
  get('druzy', () => {
    const tex = glitterTexture().clone()
    tex.needsUpdate = true
    tex.colorSpace = THREE.NoColorSpace
    tex.repeat.set(3, 3)
    return new THREE.MeshPhysicalMaterial({
      color: '#1b1a1d',
      metalness: 0.85,
      roughness: 0.28,
      bumpMap: tex,
      bumpScale: 6,
      roughnessMap: tex,
      envMap: gemEnvTexture(),
      envMapIntensity: 2.2,
      iridescence: 0.25,
    })
  })

export const darkMetal = () =>
  get('darkMetal', () => new THREE.MeshStandardMaterial({ color: '#8d8a86', metalness: 1, roughness: 0.3 }))

export const chainGold = () =>
  get('chainGold', () => new THREE.MeshStandardMaterial({ color: '#F2CF8A', metalness: 1, roughness: 0.15, envMap: gemEnvTexture('gold'), envMapIntensity: 1.6 }))

/**
 * Cristal lapidado com fundo espelhado (como strass/chaton com foil):
 * reflete o ambiente de joalheria → facetas escuras + pontos de luz.
 */
export function gem(hex: string, opts: { ab?: boolean; opal?: boolean } = {}) {
  return get(`gem:${hex}:${opts.ab ? 1 : 0}:${opts.opal ? 1 : 0}`, () => {
    const c = new THREE.Color(hex)
    const hsl = { h: 0, s: 0, l: 0 }
    c.getHSL(hsl)
    const clear = hsl.s < 0.12 && hsl.l > 0.8
    const dark = hsl.l < 0.12
    if (opts.opal) {
      return new THREE.MeshPhysicalMaterial({
        color: '#EDEAE3',
        roughness: 0.32,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        sheen: 1,
        sheenColor: new THREE.Color('#d8e6f5'),
        iridescence: 0.4,
      })
    }
    const env = gemEnvTexture()
    if (clear)
      return new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 1,
        roughness: 0.03,
        envMap: env,
        envMapIntensity: 2.4,
        flatShading: true,
        iridescence: opts.ab ? 1 : 0.5,
        iridescenceIOR: 1.9,
        iridescenceThicknessRange: [180, 620],
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.03,
      })
    if (dark)
      return new THREE.MeshPhysicalMaterial({
        color: '#4a4a4f',
        metalness: 1,
        roughness: 0.04,
        envMap: env,
        envMapIntensity: 1.5,
        flatShading: true,
        iridescence: opts.ab ? 1 : 0.15,
      })
    // pedra colorida: reflexos tingidos + corpo de cor saturada
    return new THREE.MeshPhysicalMaterial({
      color: c.clone().lerp(new THREE.Color('#ffffff'), 0.1),
      metalness: 0.9,
      roughness: 0.03,
      envMap: env,
      envMapIntensity: 2.6,
      flatShading: true,
      emissive: c,
      emissiveIntensity: 0.38,
      iridescence: opts.ab ? 1 : 0.2,
      iridescenceIOR: 1.7,
    })
  })
}

export const pearl = (tone: 'marfim' | 'champagne' = 'marfim') =>
  get(`pearl:${tone}`, () =>
    new THREE.MeshPhysicalMaterial({
      color: tone === 'marfim' ? '#F5EFE3' : '#D7B488',
      roughness: tone === 'marfim' ? 0.26 : 0.2,
      metalness: tone === 'marfim' ? 0.05 : 0.45,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      sheen: 0.8,
      sheenColor: new THREE.Color('#ffeedd'),
      iridescence: 0.35,
      iridescenceIOR: 1.4,
      envMapIntensity: 1.2,
    }),
  )

/** Pedra opalina (leitosa, translúcida) tingida — navetes das espigas. */
export const opaline = (hex: string) =>
  get(`opaline:${hex}`, () => {
    const c = new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.22)
    return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 1, sheenColor: new THREE.Color('#ffffff'), iridescence: 0.25, envMapIntensity: 0.9 })
  })

/** Conta de cristal facetada escura (hematita/ônix). */
export const darkCrystal = () =>
  get('darkCrystal', () => new THREE.MeshPhysicalMaterial({ color: '#2a2a30', metalness: 0.9, roughness: 0.08, flatShading: true, envMap: gemEnvTexture(), envMapIntensity: 1.8, iridescence: 0.2 }))

export const enamel = (hex: string) =>
  get(`enamel:${hex}`, () => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.6 }))

export const wood = (hex: string) =>
  get(`wood:${hex}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55, metalness: 0 }))

export const backing = (hex: string) => get(`backing:${hex}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8 }))

/** Tira revestida com cordão de cetim enrolado. */
export function satinStrap(hex: string, braided = false) {
  return get(`strap:${hex}:${braided}`, () => {
    const map = braided ? braidTexture() : cordWrapTexture()
    return new THREE.MeshPhysicalMaterial({
      color: hex,
      map,
      bumpMap: map,
      bumpScale: 1.6,
      roughness: 0.42,
      metalness: 0.05,
      sheen: 1,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.5),
    })
  })
}

export function rubber(hex: string) {
  return get(`rubber:${hex}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55, metalness: 0.15 }))
}

export function soleTop(hex: string) {
  return get(`soleTop:${hex}`, () => {
    const bump = solePatternTexture().clone()
    bump.needsUpdate = true
    bump.repeat.set(1.6, 1.6)
    return new THREE.MeshStandardMaterial({ color: hex, roughness: 0.82, bumpMap: bump, bumpScale: 2.2 })
  })
}

export function soleSide(hex: string) {
  return get(`soleSide:${hex}`, () => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).multiplyScalar(0.92), roughness: 0.9 }))
}
