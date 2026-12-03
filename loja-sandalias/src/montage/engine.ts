// Motor da montagem com fotos: pinta a foto da base nas cores escolhidas e posiciona
// acabamento, pedras, corrente e enfeites ao longo do eixo medido de cada tira.
import type { MontageChoice } from '../types'
import dadosChinelo from './dados-chinelo.json'
import dadosSandalia from './dados-sandalia.json'
import { getOrnament, getStone, type StoneOption } from './options'

type Pt = [number, number]
interface Dados {
  W: number
  H: number
  refSole: number
  refStrap: number
  SW: number
  arms: Record<string, Pt[]>
  posts: Record<string, Pt>
}
type Img = HTMLImageElement | HTMLCanvasElement
type Ctx = CanvasRenderingContext2D

// caminhos escritos por extenso: o gerador do HTML único embute cada um
const IMG: Record<string, string> = {
  base: 'img/montagem/base.png',
  tiras: 'img/montagem/tiras.png',
  'base-sandalia': 'img/montagem/base-sandalia.png',
  'tiras-sandalia': 'img/montagem/tiras-sandalia.png',
  cristal: 'img/montagem/cristal.png',
  'p-gota-cristal': 'img/montagem/p-gota-cristal.png',
  'p-gota-rosa': 'img/montagem/p-gota-rosa.png',
  'p-pedra-vermelha': 'img/montagem/p-pedra-vermelha.png',
  'p-pedra-azul': 'img/montagem/p-pedra-azul.png',
  'p-girassol': 'img/montagem/p-girassol.png',
  'p-flor-rosa': 'img/montagem/p-flor-rosa.png',
  'p-flor-perolas': 'img/montagem/p-flor-perolas.png',
  'p-trevo-perolas': 'img/montagem/p-trevo-perolas.png',
  'p-borboleta': 'img/montagem/p-borboleta.png',
  'p-borboleta-azul': 'img/montagem/p-borboleta-azul.png',
  'p-ancora': 'img/montagem/p-ancora.png',
  'p-leme': 'img/montagem/p-leme.png',
  'p-tartaruga': 'img/montagem/p-tartaruga.png',
  'p-concha': 'img/montagem/p-concha.png',
  'p-coracao': 'img/montagem/p-coracao.png',
  'p-etnica-coral': 'img/montagem/p-etnica-coral.png',
  'p-etnica-terra': 'img/montagem/p-etnica-terra.png',
}
export const ornamentImage = (id: string) => IMG['p-' + id]

const FORMATS = {
  chinelo: { base: 'base', tiras: 'tiras', dados: dadosChinelo as unknown as Dados },
  sandalia: { base: 'base-sandalia', tiras: 'tiras-sandalia', dados: dadosSandalia as unknown as Dados },
}

const cache = new Map<string, Promise<HTMLImageElement>>()
function load(key: string) {
  if (!cache.has(key))
    cache.set(
      key,
      new Promise((ok, err) => {
        const i = new Image()
        i.decoding = 'async'
        i.onload = () => ok(i)
        i.onerror = err
        i.src = IMG[key]
      }),
    )
  return cache.get(key)!
}
const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
const hexRgb = (h: string): Pt3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
type Pt3 = [number, number, number]

// ——— pedras desenhadas (pérolas, contas, folhas opalinas) ———
let SP: Record<string, HTMLCanvasElement> | null = null
function sprites() {
  if (SP) return SP
  const sprite = (w: number, h: number, fn: (g: Ctx, w: number) => void) => {
    const c = canvas(w, h)
    fn(c.getContext('2d')!, w)
    return c
  }
  const ball = (c0: string, base: string, shade: string) =>
    sprite(128, 128, (g, w) => {
      const r = w / 2 - 4,
        gr = g.createRadialGradient(w * 0.38, w * 0.33, 2, w / 2, w / 2, r)
      gr.addColorStop(0, c0)
      gr.addColorStop(0.25, base)
      gr.addColorStop(0.78, base)
      gr.addColorStop(1, shade)
      g.fillStyle = gr
      g.beginPath()
      g.arc(w / 2, w / 2, r, 0, 7)
      g.fill()
      g.fillStyle = 'rgba(255,255,255,.3)'
      g.beginPath()
      g.ellipse(w * 0.62, w * 0.72, r * 0.26, r * 0.11, -0.6, 0, 7)
      g.fill()
    })
  const leaf = (c0: string, base: string, edge: string) =>
    sprite(64, 128, (g) => {
      g.beginPath()
      g.moveTo(32, 5)
      g.quadraticCurveTo(66, 64, 32, 123)
      g.quadraticCurveTo(-2, 64, 32, 5)
      g.closePath()
      const gr = g.createRadialGradient(28, 52, 2, 32, 64, 60)
      gr.addColorStop(0, c0)
      gr.addColorStop(0.45, base)
      gr.addColorStop(1, edge)
      g.fillStyle = gr
      g.fill()
      g.lineWidth = 5
      g.strokeStyle = '#c39a48'
      g.stroke()
      g.lineWidth = 1.5
      g.strokeStyle = '#f3dca0'
      g.stroke()
      g.fillStyle = 'rgba(255,255,255,.45)'
      g.beginPath()
      g.ellipse(25, 48, 5, 20, 0.15, 0, 7)
      g.fill()
    })
  const s: Record<string, HTMLCanvasElement> = {
    pearlW: ball('#ffffff', '#f3ede4', '#c9bcab'),
    pearlP: ball('#fff6f7', '#f2cbd2', '#c98f9b'),
    bead: ball('#fff3c4', '#dcb35a', '#7d5a1e'),
    opal: ball('#fffef9', '#f2e8d4', '#cdb894'),
    leafP: leaf('#fff8f9', '#f1c3cc', '#d595a3'),
    leafW: leaf('#ffffff', '#f1ece4', '#cbbfae'),
    leafG: leaf('#bff0c8', '#2f9a52', '#13552c'),
  }
  s.framed = sprite(160, 160, (g, w) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      g.drawImage(s.bead, w / 2 + Math.cos(a) * 62 - 11, w / 2 + Math.sin(a) * 62 - 11, 22, 22)
    }
    g.drawImage(s.pearlW, w / 2 - 52, w / 2 - 52, 104, 104)
  })
  return (SP = s)
}

/** florzinha de cristal (5 pétalas) na cor das pedras, com miolo dourado */
const flowers = new Map<string, HTMLCanvasElement>()
function flowerSprite(hex: string) {
  let c = flowers.get(hex)
  if (c) return c
  c = canvas(128, 128)
  const g = c.getContext('2d')!,
    [r, gg, b] = hexRgb(hex),
    lite = `rgb(${Math.min(255, r + 90)},${Math.min(255, gg + 90)},${Math.min(255, b + 90)})`,
    deep = `rgb(${r * 0.55},${gg * 0.55},${b * 0.55})`
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    g.save()
    g.translate(64 + Math.cos(a) * 26, 64 + Math.sin(a) * 26)
    g.rotate(a + Math.PI / 2)
    const gr = g.createRadialGradient(-6, -8, 2, 0, 0, 30)
    gr.addColorStop(0, '#ffffff')
    gr.addColorStop(0.25, lite)
    gr.addColorStop(0.7, hex)
    gr.addColorStop(1, deep)
    g.fillStyle = gr
    g.beginPath()
    g.ellipse(0, 0, 21, 28, 0, 0, 7)
    g.fill()
    g.strokeStyle = 'rgba(255,255,255,.55)'
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(0, -20)
    g.lineTo(0, 16)
    g.stroke()
    g.restore()
  }
  const gr = g.createRadialGradient(58, 58, 2, 64, 64, 16)
  gr.addColorStop(0, '#fff3c4')
  gr.addColorStop(0.6, '#d8ac4c')
  gr.addColorStop(1, '#8a6424')
  g.fillStyle = gr
  g.beginPath()
  g.arc(64, 64, 15, 0, 7)
  g.fill()
  flowers.set(hex, c)
  return c
}

// unidade dos enfeites (igual nas duas bases), em px da imagem de 900 de largura
const U = 52.8

/** Base preparada (foto, máscara das tiras, eixos medidos e camadas auxiliares). */
class Base {
  D: Dados
  W: number
  H: number
  L: Float32Array
  MA: Float32Array
  AL: Uint8ClampedArray
  FULL: Record<string, Pt[]> = {}
  arcs: Record<string, number[]> = {}
  farcs: Record<string, number[]> = {}
  layer: HTMLCanvasElement
  stars: HTMLCanvasElement
  rib: HTMLCanvasElement
  strapMask: HTMLCanvasElement
  lastTint = ''

  constructor(D: Dados, base: HTMLImageElement, tiras: HTMLImageElement) {
    this.D = D
    const W = (this.W = D.W),
      H = (this.H = D.H)
    const c = canvas(W, H),
      g = c.getContext('2d', { willReadFrequently: true })!
    g.drawImage(base, 0, 0, W, H)
    const bd = g.getImageData(0, 0, W, H).data
    g.clearRect(0, 0, W, H)
    g.drawImage(tiras, 0, 0, W, H)
    const md = g.getImageData(0, 0, W, H).data
    this.L = new Float32Array(W * H)
    this.MA = new Float32Array(W * H)
    this.AL = new Uint8ClampedArray(W * H)
    for (let i = 0; i < W * H; i++) {
      this.L[i] = (bd[i * 4] + bd[i * 4 + 1] + bd[i * 4 + 2]) / 765
      this.AL[i] = bd[i * 4 + 3]
      this.MA[i] = md[i * 4] / 255
    }
    const arc = (a: Pt[]) => {
      const d = [0]
      for (let i = 1; i < a.length; i++) d.push(d[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]))
      return d
    }
    // tira inteira: do pino (perto dos dedos) até a ponta do V
    for (const k of Object.keys(D.arms)) {
      const a = D.arms[k],
        [px, py] = D.posts[k],
        [x2, y2] = a[0],
        pre: Pt[] = []
      for (let i = 0; i < 12; i++) {
        const u = i / 12,
          v = 1 - u
        pre.push([v * v * px + 2 * v * u * x2 + u * u * x2, v * v * py + 2 * v * u * py + u * u * y2])
      }
      this.FULL[k] = [...pre, ...a]
      this.arcs[k] = arc(a)
    }
    for (const s of [0, 1]) {
      const e = D.arms[s + '-esq'],
        d = D.arms[s + '-dir'],
        a = e[e.length - 1],
        b = d[d.length - 1],
        tip: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + D.SW * 0.3]
      for (const k of [s + '-esq', s + '-dir']) {
        const last = this.FULL[k][this.FULL[k].length - 1]
        for (let i = 1; i <= 4; i++) this.FULL[k].push([last[0] + ((tip[0] - last[0]) * i) / 4, last[1] + ((tip[1] - last[1]) * i) / 4])
      }
    }
    for (const k of Object.keys(this.FULL)) this.farcs[k] = arc(this.FULL[k])

    this.layer = canvas(W, H)
    this.rib = canvas(W, H)
    this.strapMask = canvas(W, H)
    {
      const g2 = this.strapMask.getContext('2d')!,
        id = g2.createImageData(W, H)
      for (let i = 0; i < W * H; i++) id.data[i * 4 + 3] = Math.min(255, this.MA[i] * this.AL[i] * 1.15)
      g2.putImageData(id, 0, 0)
    }
    // estrelinhas e brilho, só na sola
    this.stars = canvas(W, H)
    const sc = this.stars.getContext('2d')!
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < Math.round((900 * H) / 940); i++) {
      const x = rnd() * W,
        y = rnd() * H,
        r = rnd() < 0.08 ? 6 + rnd() * 9 : 0.8 + rnd() * 1.8
      sc.fillStyle = `rgba(255,253,245,${0.45 + rnd() * 0.5})`
      sc.beginPath()
      if (r > 4) {
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4,
            q = k % 2 ? r * 0.18 : r
          sc.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
        }
        sc.closePath()
      } else sc.arc(x, y, r, 0, 7)
      sc.fill()
    }
    const sm = sc.createImageData(W, H)
    for (let i = 0; i < W * H; i++) sm.data[i * 4 + 3] = this.AL[i] * (1 - this.MA[i]) > 200 ? 255 : 0
    const mm = canvas(W, H)
    mm.getContext('2d')!.putImageData(sm, 0, 0)
    sc.globalCompositeOperation = 'destination-in'
    sc.drawImage(mm, 0, 0)
  }

  along(key: string, t: number, full = false) {
    t = Math.max(0, Math.min(1, t))
    const a = full ? this.FULL[key] : this.D.arms[key],
      d = full ? this.farcs[key] : this.arcs[key],
      target = t * d[d.length - 1]
    let i = 0
    while (i < d.length - 2 && d[i + 1] < target) i++
    const [x0, y0] = a[i],
      [x1, y1] = a[i + 1],
      f = (target - d[i]) / Math.max(1e-6, d[i + 1] - d[i])
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, ang: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI }
  }

  /** pinta sola e tiras mantendo a textura e as sombras da foto */
  tint(base: Pt3, tira: Pt3, metal: boolean) {
    const key = base.join() + '|' + tira.join() + '|' + metal
    if (key === this.lastTint) return
    this.lastTint = key
    const { W, H, L, MA, AL, D } = this,
      g = this.layer.getContext('2d')!,
      out = g.createImageData(W, H),
      o = out.data
    const cs = base.map((v) => v / 255),
      ct = tira.map((v) => v / 255)
    for (let y = 0, i = 0; y < H; y++) {
      const gy = y / H
      for (let x = 0; x < W; x++, i++) {
        const a = AL[i]
        if (!a) continue
        const l = L[i],
          m = MA[i],
          j = i * 4,
          s = Math.min(l / D.refSole, 1.3),
          k = Math.min(l / D.refStrap, 1.3),
          band = metal ? 0.75 + 0.5 * Math.sin(gy * Math.PI * 6 + (x / W) * 3) ** 2 : 0
        for (let c = 0; c < 3; c++) {
          const vs = s <= 1 ? cs[c] * s : cs[c] + (1 - cs[c]) * (s - 1) * 2.2
          const vt = metal
            ? ct[c] * Math.min(Math.max(k ** 1.6 * band, 0), 1.4) + (1 - ct[c]) * Math.max(k - 0.97, 0) * 6
            : k <= 1
              ? ct[c] * k
              : ct[c] + (1 - ct[c]) * (k - 1) * 2.2
          o[j + c] = Math.max(0, Math.min(255, (vs * (1 - m) + vt * m) * 255))
        }
        o[j + 3] = a
      }
    }
    g.putImageData(out, 0, 0)
  }
}

const bases = new Map<string, Promise<Base>>()
function getBase(formato: MontageChoice['formato']) {
  if (!bases.has(formato)) {
    const f = FORMATS[formato]
    bases.set(
      formato,
      Promise.all([load(f.base), load(f.tiras)]).then(([b, t]) => new Base(f.dados, b, t)),
    )
  }
  return bases.get(formato)!
}

const PIECES = ['cristal', 'p-gota-cristal', 'p-gota-rosa', 'p-pedra-vermelha', 'p-pedra-azul']
/** Carrega tudo o que a composição usa (a base e as peças). */
export async function prepare(m: MontageChoice) {
  const need = [...PIECES, ...m.enfeites.map((e) => 'p-' + e)]
  const [base, ...imgs] = await Promise.all([getBase(m.formato), ...need.map((n) => load(n).catch(() => null))])
  const map: Record<string, HTMLImageElement> = {}
  need.forEach((n, i) => imgs[i] && (map[n] = imgs[i] as HTMLImageElement))
  return { base, imgs: map }
}
export const sizeOf = (formato: MontageChoice['formato']) => ({ w: FORMATS[formato].dados.W, h: FORMATS[formato].dados.H })
/** Começa a baixar as duas bases e as peças em segundo plano. */
export function preload() {
  getBase('chinelo').catch(() => {})
  PIECES.forEach((p) => load(p).catch(() => {}))
}

export interface Colors {
  base: string
  tira: string
  metal: boolean
  /** cor das pedras (cristais, gotas lapidadas, flores do jardim e cacho); '' ou cristal = transparente */
  pedra?: string
}

// pedras recoloridas, guardadas por peça + cor
const tinted = new Map<string, HTMLCanvasElement>()
function tintPiece(img: Img | undefined, hex: string, key: string) {
  if (!img) return img
  const k = key + hex
  let c = tinted.get(k)
  if (!c) {
    c = canvas(img.width, img.height)
    const g = c.getContext('2d', { willReadFrequently: true })!
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, c.width, c.height),
      px = d.data,
      [r, gg, b] = hexRgb(hex)
    const dark = (r + gg + b) / 3 < 60
    // nos cristais redondos (rivoli) só o miolo muda de cor; a moldura cravejada continua brilhante
    const core = key === 'cristal',
      W2 = c.width,
      H2 = c.height
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue
      let mixk = 1
      if (core) {
        const q = i / 4,
          dx = (q % W2) / W2 - 0.5,
          dy = Math.floor(q / W2) / H2 - 0.5,
          d = Math.hypot(dx, dy) * 2
        mixk = Math.max(0, Math.min(1, (0.66 - d) / 0.1))
        if (!mixk) continue
      }
      const o0 = px[i],
        o1 = px[i + 1],
        o2 = px[i + 2]
      const l = (px[i] + px[i + 1] + px[i + 2]) / 765
      // facetas: a cor segue o brilho da foto; reflexos fortes continuam brancos
      const k2 = dark ? 0.35 + l * 0.9 : 0.25 + l * 1.05,
        hi = Math.max(0, (l - (dark ? 0.9 : 0.82)) * (dark ? 4 : 3.2))
      px[i] = Math.min(255, r * k2 + (255 - r * k2) * hi)
      px[i + 1] = Math.min(255, gg * k2 + (255 - gg * k2) * hi)
      px[i + 2] = Math.min(255, b * k2 + (255 - b * k2) * hi)
      if (mixk < 1) {
        px[i] = o0 + (px[i] - o0) * mixk
        px[i + 1] = o1 + (px[i + 1] - o1) * mixk
        px[i + 2] = o2 + (px[i + 2] - o2) * mixk
      }
    }
    g.putImageData(d, 0, 0)
    tinted.set(k, c)
  }
  return c
}

/** Desenha a composição no canvas (que deve ter o tamanho da base). */
export function render(cv: HTMLCanvasElement, m: MontageChoice, col: Colors, prep: Awaited<ReturnType<typeof prepare>>) {
  const { base: B, imgs } = prep
  const sp = sprites()
  const ctx = cv.getContext('2d')!
  const { W, H, D } = B
  if (cv.width !== W || cv.height !== H) {
    cv.width = W
    cv.height = H
  }
  const tira = hexRgb(col.tira)
  B.tint(hexRgb(col.base), tira, col.metal)

  const piece = (img: Img | undefined, cx: number, cy: number, w: number, deg: number, flip: boolean, sh: number, g: Ctx = ctx) => {
    if (!img) return
    const h = (img.height * w) / img.width
    g.save()
    g.translate(cx, cy)
    g.rotate((deg * Math.PI) / 180)
    g.scale(flip ? -1 : 1, 1)
    g.shadowColor = `rgba(25,12,5,${sh})`
    g.shadowBlur = Math.max(3, w / 14)
    g.shadowOffsetX = w * 0.04
    g.shadowOffsetY = w * 0.07
    g.drawImage(img, -w / 2, -h / 2, w, h)
    g.restore()
  }
  const along = B.along.bind(B)
  const stone = col.pedra && col.pedra.toUpperCase() !== '#F4F6F8' ? col.pedra : ''
  const tintable = new Set(['cristal', 'p-gota-cristal'])
  const gemOf = (n: string, R2: StoneOption) => (stone && R2.tint && tintable.has(n) ? tintPiece(imgs[n], stone, n) : imgs[n])
  const arms = Object.keys(D.arms)
  const SU = Math.max(D.SW, U * 0.78)

  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.shadowColor = 'rgba(60,40,30,.25)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetX = 7
  ctx.shadowOffsetY = 12
  ctx.drawImage(B.layer, 0, 0)
  ctx.restore()
  if (m.sola === 'estrelas') ctx.drawImage(B.stars, 0, 0)

  // acabamento: cordão de cetim enrolado (com fileiras de strass), recortado no contorno da tira
  if (m.acab !== 'liso') {
    const g = B.rib.getContext('2d')!
    g.clearRect(0, 0, W, H)
    const mix = (c: Pt3, k: number, to?: Pt3) => c.map((v, i) => Math.round(v + ((to ? to[i] : 255) - v) * k))
    const rgb = (c: number[]) => `rgb(${c.join(',')})`
    const dark = rgb(mix(tira, col.metal ? 0.55 : 0.42, [0, 0, 0])),
      mid = rgb(tira),
      hi = rgb(mix(tira, col.metal ? 0.6 : 0.38))
    for (const key of arms) {
      const SW = D.SW,
        total = B.farcs[key][B.farcs[key].length - 1],
        sp2 = SW * 0.1,
        n = Math.floor(total / sp2),
        hw = SW * 0.5
      for (let j = 0; j <= n; j++) {
        const p = along(key, (j * sp2) / total, true),
          a = ((p.ang + 90 + 12) * Math.PI) / 180,
          dx = Math.cos(a) * hw,
          dy = Math.sin(a) * hw
        if (m.acab === 'strass' && j % 2 === 0) {
          for (let q = -1.5; q <= 1.5; q++) piece(imgs.cristal, p.x + (dx * q) / 2.1, p.y + (dy * q) / 2.1, SW * 0.27, (j * 53 + q * 31) % 360, false, 0.18, g)
          continue
        }
        const gr = g.createLinearGradient(p.x - dx, p.y - dy, p.x + dx, p.y + dy)
        gr.addColorStop(0, dark)
        gr.addColorStop(0.3, hi)
        gr.addColorStop(0.55, mid)
        gr.addColorStop(1, dark)
        g.strokeStyle = gr
        g.lineWidth = sp2 * 0.9
        g.beginPath()
        g.moveTo(p.x - dx, p.y - dy)
        g.lineTo(p.x + dx, p.y + dy)
        g.stroke()
      }
    }
    g.globalCompositeOperation = 'destination-in'
    g.drawImage(B.strapMask, 0, 0)
    g.globalCompositeOperation = 'source-over'
    ctx.drawImage(B.rib, 0, 0)
  }

  // 1) onde cada enfeite fica e a área que ele cobre (as pedras desviam)
  const sel = m.enfeites.map(getOrnament).filter((o): o is NonNullable<typeof o> => !!o)
  const lat = sel.filter((o) => o.place === 'lado'),
    meio = sel.find((o) => o.place !== 'lado')
  type Zone = { x: number; y: number; r: number } | { x0: number; x1: number; y0: number; y1: number }
  const zones: Zone[] = [],
    todo: (() => void)[] = []
  const SLOTS: ['f' | 'd', number][][] = [
    [['f', 0.44]],
    [['f', 0.3], ['f', 0.62]],
    [['f', 0.3], ['d', 0.44], ['f', 0.64]],
    [['f', 0.26], ['d', 0.34], ['f', 0.6], ['d', 0.62]],
  ]
  const SC = [1, 0.82, 0.74, 0.68]
  const lay = m.layout ?? {}
  const fixed = lat.filter((o) => lay[o.id]?.length),
    auto = lat.filter((o) => !lay[o.id]?.length).slice(0, 4)
  const sideOf = (arm: 'f' | 'd', s: number) => (arm === 'f' ? (s === 0 ? '0-esq' : '1-dir') : s === 0 ? '0-dir' : '1-esq')
  const place = (o: (typeof lat)[number], arm: 'f' | 'd' | 'v', t: number, sc: number) => {
    for (const s of [0, 1]) {
      if (arm === 'v') {
        // na ponta do V, sobre o encontro das tiras
        const a = along(s + '-esq', 1),
          b = along(s + '-dir', 1),
          w = U * o.size * 0.92 * sc,
          x = (a.x + b.x) / 2,
          y = (a.y + b.y) / 2 - D.SW * 0.25
        todo.push(() => piece(imgs['p-' + o.id], x, y, w, 0, s === 1, 0.35))
        zones.push({ x, y, r: w * 0.45 })
        continue
      }
      const key = sideOf(arm, s),
        p = along(key, t),
        esq = key.endsWith('esq'),
        w = U * o.size * sc,
        x = p.x + (esq ? 1 : -1) * D.SW * 0.58 * sc
      todo.push(() => piece(imgs['p-' + o.id], x, p.y, w, (p.ang - 90) * 0.5, !esq, 0.35))
      zones.push({ x, y: p.y, r: w * 0.42 })
    }
  }
  const nSide = fixed.reduce((t, o) => t + lay[o.id].filter((q) => q[0] !== 'v').length, 0) + auto.length
  const scAll = SC[Math.max(0, Math.min(4, nSide) - 1)] * (meio ? 0.9 : 1)
  for (const o of fixed) for (const [arm, t] of lay[o.id]) place(o, arm, meio && arm !== 'v' ? 0.14 + t * 0.62 : t, arm === 'v' ? 1 : scAll)
  if (auto.length) {
    // os enfeites sem posição definida ocupam os lugares livres
    const n = Math.min(4, auto.length + fixed.length)
    const used = fixed.flatMap((o) => lay[o.id].filter((q) => q[0] !== 'v'))
    const free = SLOTS[n - 1].filter(([arm, t]) => !used.some(([a2, t2]) => a2 === arm && Math.abs(t2 - t) < 0.12))
    auto.forEach((o, i) => {
      const [arm, t0] = free[i] ?? SLOTS[Math.min(4, auto.length) - 1][i]
      place(o, arm, meio ? 0.14 + t0 * 0.62 : t0, scAll)
    })
  }
  if (meio) {
    for (const s of [0, 1]) {
      const tc = meio.place === 'placa' ? 0.68 : 0.74,
        l = along(s + '-esq', tc),
        r = along(s + '-dir', tc),
        cx = (l.x + r.x) / 2,
        cy = (l.y + r.y) / 2,
        span = Math.abs(along(s + '-esq', 0.45).x - along(s + '-dir', 0.45).x),
        img = imgs['p-' + meio.id]
      if (!img) continue
      let w: number, h: number
      if (meio.place === 'placa') {
        h = (along(s + '-esq', 1).y - along(s + '-esq', 0.08).y) * 1.02
        w = (h * img.width) / img.height
        zones.push({ x0: cx - w * 0.45, x1: cx + w * 0.45, y0: cy - h * 0.48, y1: cy + h * 0.5 })
      } else {
        w = span * meio.size
        zones.push({ x: cx, y: cy, r: w * 0.46 })
      }
      todo.unshift(() => piece(img, cx, cy, w, 0, s === 1, 0.35))
    }
  }
  const covered = (p: { x: number; y: number }) =>
    zones.some((z) => ('r' in z ? Math.hypot(p.x - z.x, p.y - z.y) < z.r : p.x > z.x0 && p.x < z.x1 && p.y > z.y0 && p.y < z.y1))

  // 2) pedras ao longo da tira inteira
  const R: StoneOption = getStone(m.pedras),
    gsz = (t: number) => (m.grad ? 0.72 + 0.5 * t : 1)
  const keys = arms.filter((k) => !(m.lado === 'uma' && (k === '0-dir' || k === '1-esq')))
  const total = (k: string) => B.farcs[k][B.farcs[k].length - 1]
  if (R.pattern) {
    const SW = SU
    for (const key of keys) {
      const T = total(key)
      const each = (start: number, step: number, fn: (p: ReturnType<typeof along>, t: number, d: number) => void, end = T) => {
        for (let d = start; d < end; d += step) {
          const t = d / T,
            p = along(key, t, true)
          if (!covered(p)) fn(p, t, d)
        }
      }
      if (R.pattern === 'espiga')
        each(SW * 0.35, SW * 0.56, (p, t) => {
          const g = gsz(t),
            a = ((p.ang + 90) * Math.PI) / 180
          for (const sg of [-1, 1]) piece(sp[R.leaf!], p.x + Math.cos(a) * SW * 0.3 * sg * g, p.y + Math.sin(a) * SW * 0.3 * sg * g, SW * 0.56 * g, p.ang - 90 + sg * 36, false, 0.25)
        }, T - SW * 0.15)
      if (R.pattern === 'perolas')
        each(SW * 0.6, SW * 1.45, (p, t, d) => {
          const g = gsz(t)
          piece(sp.framed, p.x, p.y, SW * 1.2 * g, 0, false, 0.3)
          if (d + SW * 0.725 < T) {
            const q = along(key, (d + SW * 0.725) / T, true),
              a = ((q.ang + 90) * Math.PI) / 180
            const ring: [number, number, string, number][] = [
              [-0.22, -0.12, 'pearlP', 0.36],
              [0.22, -0.12, 'pearlP', 0.36],
              [0, 0.2, 'pearlP', 0.36],
              [-0.4, 0.15, 'bead', 0.2],
              [0.4, 0.15, 'bead', 0.2],
            ]
            if (!covered(q))
              ring.forEach(([u, v, k, w]) =>
                piece(sp[k], q.x + Math.cos(a) * SW * u + Math.cos(a - Math.PI / 2) * SW * v, q.y + Math.sin(a) * SW * u + Math.sin(a - Math.PI / 2) * SW * v, SW * w * g, 0, false, 0.22),
              )
          }
        })
      if (R.pattern === 'cacho' && stone && !sp['pearlS' + stone]) sp['pearlS' + stone] = tintPiece(sp.pearlW, stone, 'pearlW') as HTMLCanvasElement
      if (stone) sp.pearlS = sp['pearlS' + stone] ?? sp.pearlW
      if (R.pattern === 'jardim') {
        const fl = flowerSprite(stone || '#E7457A')
        each(SW * 0.42, SW * 0.62, (p, t, d) => {
          const g = gsz(t),
            a = ((p.ang + 90) * Math.PI) / 180,
            j = Math.round(d / (SW * 0.62))
          // folhas verdes saindo dos lados, flor por cima
          for (const sg of [-1, 1]) piece(sp.leafG, p.x + Math.cos(a) * SW * 0.34 * sg * g, p.y + Math.sin(a) * SW * 0.34 * sg * g, SW * 0.36 * g, p.ang - 90 + sg * (60 + (j % 2) * 18), false, 0.2)
          piece(fl, p.x, p.y, SW * (j % 3 === 1 ? 0.62 : 0.78) * g, (j * 41) % 360, false, 0.3)
        })
      }
      if (R.pattern === 'cacho') {
        let seed = key.charCodeAt(0) * 31 + key.length
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
        for (let d = SW * 0.22; d < T; d += SW * 0.16) {
          const t = d / T,
            p = along(key, t, true),
            g = gsz(t),
            a = ((p.ang + 90) * Math.PI) / 180
          for (let k = 0; k < 3; k++) {
            const u = (rnd() - 0.5) * 1.05,
              sz = SW * (0.3 + rnd() * 0.24) * g,
              kind = rnd() < 0.08 ? 'bead' : stone ? 'pearlS' : rnd() < 0.72 ? 'pearlP' : 'pearlW',
              q = { x: p.x + Math.cos(a) * SW * u, y: p.y + Math.sin(a) * SW * u }
            if (!covered(q)) piece(sp[kind], q.x, q.y, kind === 'bead' ? sz * 0.6 : sz, 0, false, 0.22)
          }
        }
      }
      if (R.pattern === 'opalinas')
        each(SW * 0.5, SW * 1.02, (p, t, d) => {
          const g = gsz(t)
          piece(sp.opal, p.x, p.y, SW * 0.82 * g, 0, false, 0.28)
          if (d + SW * 0.51 < T) {
            const q = along(key, (d + SW * 0.51) / T, true),
              a = ((q.ang + 90) * Math.PI) / 180
            if (!covered(q)) for (const sg of [-1, 1]) piece(sp.bead, q.x + Math.cos(a) * SW * 0.13 * sg, q.y + Math.sin(a) * SW * 0.13 * sg, SW * 0.24 * g, 0, false, 0.2)
          }
        })
    }
  } else if (R.imgs) {
    const SW = SU,
      size = SW * (R.w ?? 1),
      im0 = imgs[R.imgs[0]],
      len = R.rot === 'tira' && im0 ? (size * im0.height) / im0.width : size * 0.98,
      mix = m.mix,
      step = len * 0.92 + (mix ? SW * 0.62 : 0)
    for (const key of keys) {
      const T = total(key),
        n = Math.floor((T - SW * 0.4) / step),
        off = SW * 0.4 + (T - SW * 0.4 - n * step) / 2
      for (let j = 0; j <= n; j++) {
        const t = (off + j * step) / T,
          p = along(key, t, true)
        if (!covered(p)) piece(gemOf(R.imgs[j % R.imgs.length], R), p.x, p.y, size * gsz(t), R.rot === 'tira' ? p.ang - 90 : (j * 37) % 360, false, 0.3)
        if (mix && j < n) {
          const q = along(key, (off + (j + 0.5) * step) / T, true),
            a = ((q.ang + 90) * Math.PI) / 180,
            d = SW * 0.2
          if (!covered(q))
            for (const [k, [u, v]] of ([[-1, -0.35], [1, -0.35], [0, 0.5]] as Pt[]).entries())
              piece(imgs.cristal, q.x + Math.cos(a) * d * u + Math.cos(a - Math.PI / 2) * d * v, q.y + Math.sin(a) * d * u + Math.sin(a - Math.PI / 2) * d * v, SW * 0.42, (j * 29 + k * 70) % 360, false, 0.25)
        }
      }
    }
  }

  // 3) pedra de destaque na ponta do V (só sem coração/placa ali)
  if (m.ponta && R.id !== 'liso' && !meio && !Object.values(m.layout ?? {}).some((l, i) => l.some((q) => q[0] === 'v') && m.enfeites.includes(Object.keys(m.layout ?? {})[i]))) {
    const gn = R.gem ?? (m.pedras === 'gota-rosa' || m.pedras === 'gotas-mix' ? 'p-gota-rosa' : 'p-gota-cristal')
    const gem = stone && (R.tint || R.pattern === 'opalinas') && gn === 'p-gota-cristal' ? tintPiece(imgs[gn], stone, gn) : imgs[gn]
    for (const s of [0, 1]) {
      const a = along(s + '-esq', 1),
        b = along(s + '-dir', 1)
      piece(gem, (a.x + b.x) / 2, (a.y + b.y) / 2 - SU * 0.15, SU * 1.6, 0, false, 0.35)
    }
  }
  // corrente com pingente entre as tiras (por cima das pedras, por baixo dos enfeites)
  if (m.corrente !== 'nenhuma') {
    for (const s of [0, 1]) {
      const A = along(s + '-esq', 0.24),
        Bp = along(s + '-dir', 0.24),
        mx = (A.x + Bp.x) / 2,
        my = (A.y + Bp.y) / 2,
        sag = Math.hypot(Bp.x - A.x, Bp.y - A.y) * 0.3
      const P = (t: number) => {
        const u = 1 - t,
          cy = my + sag * 2
        return { x: u * u * A.x + 2 * u * t * mx + t * t * Bp.x, y: u * u * A.y + 2 * u * t * cy + t * t * Bp.y }
      }
      ctx.save()
      ctx.shadowColor = 'rgba(25,12,5,.35)'
      ctx.shadowBlur = 3
      ctx.shadowOffsetY = 2
      ctx.strokeStyle = '#b8913f'
      ctx.lineWidth = 3.2
      ctx.setLineDash([3.6, 1.4])
      ctx.beginPath()
      for (let i = 0; i <= 40; i++) {
        const q = P(i / 40)
        if (i) ctx.lineTo(q.x, q.y)
        else ctx.moveTo(q.x, q.y)
      }
      ctx.stroke()
      ctx.strokeStyle = '#f1dca3'
      ctx.lineWidth = 1
      ctx.setLineDash([1.4, 3.2])
      ctx.stroke()
      ctx.restore()
      const low = P(0.5)
      if (m.corrente === 'coracao') {
        const cx = low.x,
          cy = low.y + U * 0.7,
          size = U * 1.3,
          pts: Pt[] = []
        for (let i = 0; i <= 40; i++) {
          const t = (i / 40) * Math.PI * 2
          pts.push([cx + (16 * Math.sin(t) ** 3 * size) / 32, cy - ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * size) / 32])
        }
        ctx.save()
        ctx.strokeStyle = '#b8913f'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.stroke()
        ctx.restore()
        pts.filter((_, i) => i % 2 === 0 && i < 40).forEach(([x, y], i) => piece(imgs.cristal, x, y, size * 0.2, (i * 47) % 360, false, 0.2))
      }
      if (m.corrente === 'sereia') {
        ctx.save()
        ctx.translate(low.x, low.y)
        const k = (U * 1.25) / 40
        ctx.scale(k, k)
        const gr = ctx.createLinearGradient(-20, 0, 20, 40)
        gr.addColorStop(0, '#f3dca0')
        gr.addColorStop(0.5, '#c9a04a')
        gr.addColorStop(1, '#8a6a2a')
        ctx.fillStyle = gr
        ctx.shadowColor = 'rgba(25,12,5,.3)'
        ctx.shadowBlur = 4
        ctx.shadowOffsetY = 2
        ctx.beginPath()
        ctx.moveTo(-3, 0)
        ctx.quadraticCurveTo(-5, 16, -2, 24)
        ctx.quadraticCurveTo(-14, 30, -22, 44)
        ctx.quadraticCurveTo(-8, 40, 0, 32)
        ctx.quadraticCurveTo(8, 40, 22, 44)
        ctx.quadraticCurveTo(14, 30, 2, 24)
        ctx.quadraticCurveTo(5, 16, 3, 0)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = 'rgba(120,90,30,.6)'
        ctx.lineWidth = 1
        for (let i = 0; i < 5; i++) {
          ctx.beginPath()
          ctx.arc(0, 8 + i * 4, 3, 0.2, Math.PI - 0.2)
          ctx.stroke()
        }
        ctx.restore()
      }
      if (m.corrente === 'gotinhas')
        [0.18, 0.34, 0.5, 0.66, 0.82].forEach((t) => {
          const q = P(t)
          piece(imgs['p-gota-cristal'], q.x, q.y + U * 0.3, U * 0.46, 0, false, 0.25)
        })
    }
  }

  // 4) enfeites por cima de tudo
  todo.forEach((f) => f())
}
