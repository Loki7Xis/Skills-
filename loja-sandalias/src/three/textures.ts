import * as THREE from 'three'

// Texturas geradas em canvas — zero downloads, leves e nítidas.
const cache = new Map<string, THREE.Texture>()

function canvasTexture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, color = false) {
  const hit = cache.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  draw(ctx)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  if (color) tex.colorSpace = THREE.SRGBColorSpace
  cache.set(key, tex)
  return tex
}

/** Relevo de ovais da sola de borracha (como nas fotos). */
export function solePatternTexture() {
  return canvasTexture('sole', 256, 256, (ctx) => {
    ctx.fillStyle = '#6a6a6a'
    ctx.fillRect(0, 0, 256, 256)
    const rows = 8
    const cols = 6
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols + 1; c++) {
        const x = (c + (r % 2 ? 0.5 : 0)) * (256 / cols)
        const y = (r + 0.5) * (256 / rows)
        const g = ctx.createRadialGradient(x, y - 2, 1, x, y, 13)
        g.addColorStop(0, '#ffffff')
        g.addColorStop(0.7, '#c8c8c8')
        g.addColorStop(1, '#6a6a6a')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(x, y, 15, 10, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  })
}

/** Cordão de cetim enrolado em espiral (eixo X = comprimento da tira). */
export function cordWrapTexture() {
  return canvasTexture('cord', 64, 64, (ctx) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 64, 64)
    // uma volta do cordão, levemente inclinada
    ctx.save()
    ctx.translate(32, 32)
    ctx.transform(1, 0, -0.18, 1, 0, 0)
    for (let i = -2; i <= 2; i++) {
      const x = i * 32
      const g = ctx.createLinearGradient(x - 16, 0, x + 16, 0)
      g.addColorStop(0, '#5a5a5a')
      g.addColorStop(0.35, '#f2f2f2')
      g.addColorStop(0.55, '#ffffff')
      g.addColorStop(1, '#6a6a6a')
      ctx.fillStyle = g
      ctx.fillRect(x - 15, -64, 30, 128)
    }
    ctx.restore()
    // fibras finas
    ctx.globalAlpha = 0.08
    ctx.strokeStyle = '#000'
    for (let i = 0; i < 64; i += 3) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i - 10, 64)
      ctx.stroke()
    }
  })
}

/** Fita trançada em X. */
export function braidTexture() {
  return canvasTexture('braid', 128, 128, (ctx) => {
    ctx.fillStyle = '#7a7a7a'
    ctx.fillRect(0, 0, 128, 128)
    const band = (dir: 1 | -1) => {
      for (let i = -4; i <= 4; i++) {
        ctx.save()
        ctx.translate(64 + i * 32, 64)
        ctx.rotate(dir * 0.75)
        const g = ctx.createLinearGradient(-12, 0, 12, 0)
        g.addColorStop(0, '#8a8a8a')
        g.addColorStop(0.5, '#ffffff')
        g.addColorStop(1, '#8a8a8a')
        ctx.fillStyle = g
        ctx.fillRect(-11, -120, 22, 240)
        ctx.restore()
      }
    }
    band(1)
    band(-1)
  })
}

/** Brilho fino (glitter) para a tira traseira. */
export function glitterTexture() {
  return canvasTexture('glitter', 128, 128, (ctx) => {
    ctx.fillStyle = '#9a9a9a'
    ctx.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 900; i++) {
      const v = 120 + Math.floor(Math.random() * 135)
      ctx.fillStyle = `rgb(${v},${v},${v})`
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 1.4, 1.4)
    }
  }, true)
}

/**
 * Ambiente "de joalheria" para as pedras: fundo escuro com muitos pontos e
 * softboxes de luz. Cada faceta reflete uma região diferente → contraste
 * preto/branco e cintilância de cristal lapidado. É uma textura comum
 * (equiretangular), então funciona em vários canvases ao mesmo tempo.
 */
export function gemEnvTexture(variant: 'gem' | 'gold' = 'gem') {
  const hit = cache.get('env:' + variant)
  if (hit) return hit
  const W = 1024
  const H = 512
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  // "tenda de luz" de joalheiro: fundo quase preto + muitos painéis claros
  ctx.fillStyle = variant === 'gold' ? '#7a6f63' : '#121110'
  ctx.fillRect(0, 0, W, H)
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  // painéis (retângulos inclinados) — ~35% da área clara
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W
    const y = rnd() * H * 0.9
    const w = 18 + rnd() * 70
    const h = 10 + rnd() * 45
    const v = 200 + rnd() * 55
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((rnd() - 0.5) * 0.8)
    ctx.fillStyle = `rgb(${v},${v - rnd() * 8},${v - 6 - rnd() * 14})`
    ctx.fillRect(-w / 2, -h / 2, w, h)
    ctx.restore()
  }
  // cinzas médios para meio-tom
  for (let i = 0; i < 40; i++) {
    const v = 70 + rnd() * 60
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(rnd() * W, rnd() * H, 20 + rnd() * 60, 10 + rnd() * 40)
  }
  // pontos muito brilhantes (cintilância)
  for (let i = 0; i < 120; i++) {
    const x = rnd() * W
    const y = rnd() * H * 0.9
    const r = 2 + rnd() * 5
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.5)
    rg.addColorStop(0, '#ffffff')
    rg.addColorStop(0.5, 'rgba(255,252,245,0.85)')
    rg.addColorStop(1, 'rgba(255,252,245,0)')
    ctx.fillStyle = rg
    ctx.beginPath()
    ctx.arc(x, y, r * 2.5, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.mapping = THREE.EquirectangularReflectionMapping
  tex.colorSpace = THREE.SRGBColorSpace
  cache.set('env:' + variant, tex)
  return tex
}
