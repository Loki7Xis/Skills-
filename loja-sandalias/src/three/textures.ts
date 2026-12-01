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
