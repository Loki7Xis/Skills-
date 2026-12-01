import * as THREE from 'three'
import { braidTexture, cordWrapTexture, solePatternTexture } from './textures'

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

export const gold = () =>
  get('gold', () => new THREE.MeshStandardMaterial({ color: '#E5C27F', metalness: 1, roughness: 0.24, envMapIntensity: 1.4 }))

export const darkMetal = () =>
  get('darkMetal', () => new THREE.MeshStandardMaterial({ color: '#8d8a86', metalness: 1, roughness: 0.3 }))

export const chainGold = () =>
  get('chainGold', () => new THREE.MeshStandardMaterial({ color: '#E8C987', metalness: 1, roughness: 0.18 }))

/** Cristal facetado. Sem transmissão (caro) — brilho vem dos reflexos do ambiente. */
export function gem(hex: string, opts: { ab?: boolean; opal?: boolean } = {}) {
  return get(`gem:${hex}:${opts.ab ? 1 : 0}:${opts.opal ? 1 : 0}`, () => {
    const c = new THREE.Color(hex)
    const hsl = { h: 0, s: 0, l: 0 }
    c.getHSL(hsl)
    const clear = hsl.s < 0.12 && hsl.l > 0.8
    const dark = hsl.l < 0.12
    if (opts.opal) {
      return new THREE.MeshPhysicalMaterial({
        color: '#F1EEE6',
        roughness: 0.35,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        sheen: 1,
        sheenColor: new THREE.Color('#dfe9f5'),
        transmission: 0,
      })
    }
    return new THREE.MeshPhysicalMaterial({
      color: clear ? new THREE.Color('#dde3ea') : c,
      metalness: clear ? 0.94 : dark ? 0.55 : 0.32,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      flatShading: true,
      envMapIntensity: clear ? 1.7 : 2,
      emissive: clear || dark ? new THREE.Color('#000') : c.clone().multiplyScalar(0.18),
      iridescence: opts.ab ? 1 : clear ? 0.55 : 0.15,
      iridescenceIOR: 1.6,
      specularIntensity: 1,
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

export const enamel = (hex: string) =>
  get(`enamel:${hex}`, () => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }))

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
