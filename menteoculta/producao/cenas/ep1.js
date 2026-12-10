// @menteoculta — Ep 1 "O Motoboy" — prévia sem narração (~32 s)
// Cenários 3D com textura pintada + bonecos 2D (SVG redesenhado a cada quadro) + pós-processamento.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import PUP from './davi3.mjs';

await document.fonts.load('800 64px RC');
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);

// ============================================================ utilidades
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x), lerp = (a, b, x) => a + (b - a) * x;
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
const mesh = (g, m, cast = true, recv = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = recv; return x; };
const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);
const rbox = (w, h, d, r, m) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const sph = (r, m, s = 24) => mesh(new THREE.SphereGeometry(r, s, s / 2), m);
function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.userData.c = c; return t;
}
const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } };
const gradTex = (stops) => ctex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glowTex = ctex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const glow = (c, s, o = 1) => { const x = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); x.scale.set(s, s, 1); return x; };
function dust(S, n, b, col = 0xfff0d0, size = .02) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([lerp(b[0], b[1], rnd()), lerp(b[2], b[3], rnd()), lerp(b[4], b[5], rnd()), rnd() * 6.3]);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, map: glowTex, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.userData.up = t => { base.forEach((q, i) => { p[i * 3] = q[0] + Math.sin(t * .3 + q[3]) * .06; p[i * 3 + 1] = q[1] + Math.sin(t * .2 + q[3] * 2) * .05 + t * .01; p[i * 3 + 2] = q[2]; }); g.attributes.position.needsUpdate = true; };
  S.add(pts); return pts;
}
// texto pintado (placas em português)
const signTex = (txt, bg, fg, w = 512, h = 128, font = 72) => ctex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = `800 ${font}px RC`; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); grain(g, w, h, 600, .08); });

// ============================================================ boneco 2D (SVG -> canvas -> textura)
const FONT_B64 = await fetch('RobotoCondensed.ttf').then(r => r.arrayBuffer()).then(b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); });
const FONT_CSS = `<style>@font-face{font-family:RC;src:url(data:font/ttf;base64,${FONT_B64});font-weight:100 900}</style>`;
const UNIT = 1.72 / 1350;            // metros por unidade do boneco
const CAST = {
  davi: {},
  ladrao: { SK: { f: '#D9A27A', ln: '#A97352', sh: '#C08960', lt: '#EDBE97' }, HAIR: { f: '#1d1612', ln: '#0e0a08', hi: '#4a3a30', curl: '#2c221c' },
            outfit: { shirt: '#6E7379', shirtLn: '#4E535A', seam: '#4E535A', pants: '#2A2C31', pantsLn: '#17181b', shorts: false, shoe: '#E5E5E2', shoeLn: '#a5a5a2', sole: '#3a3a3a', text: '#6E7379', longSleeve: true } },
  agente: { SK: { f: '#C98F66', ln: '#9A6644', sh: '#B07A55', lt: '#E2AD86' }, HAIR: { f: '#2a1d14', ln: '#150e0a', hi: '#4b3a2e', curl: '#3a2a20' },
            outfit: { shirt: '#4E5D3C', shirtLn: '#36412a', seam: '#36412a', pants: '#24282C', pantsLn: '#121416', shorts: false, shoe: '#1d1d1d', shoeLn: '#000', sole: '#111', text: '#4E5D3C', longSleeve: true } },
};
class Puppet {
  constructor(S, { vb = [-200, 60, 1000, 1500], px = 1100, tint = 0xbfb8b4, who = 'davi', shadow = true } = {}) {
    this.vb = vb; this.who = who; this.px = px; this.pxH = Math.round(px * vb[3] / vb[2]);
    this.c = document.createElement('canvas'); this.c.width = px; this.c.height = this.pxH; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(vb[2] * UNIT, vb[3] * UNIT), new THREE.MeshLambertMaterial({ map: this.tex, color: tint, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: .55, transparent: true, alphaTest: .04, side: THREE.DoubleSide }));
    if (shadow) { this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: .5 }); this.mesh.castShadow = true; }
    S.add(this.mesh); this.foot = new THREE.Vector3(); this.flip = 1;
  }
  place(x, y, z, flip = 1) {   // pé (x,y,z) no mundo; flip=-1 espelha
    this.flip = flip; const [vx, vy, vw, vh] = this.vb;
    this.mesh.position.set(x + flip * ((vx + vw / 2) - 300) * UNIT, y + (vy + vh - 1472) * -UNIT + vh * UNIT / 2, z);
    this.mesh.scale.x = flip;
  }
  async draw(o, { rot = 0, pivot = [300, 1470], extra = '', helmet = false } = {}) {
    const C = CAST[this.who] || {}; const bak = { SK: { ...PUP.SK }, HAIR: { ...PUP.HAIR } };
    if (C.SK) Object.assign(PUP.SK, C.SK); if (C.HAIR) Object.assign(PUP.HAIR, C.HAIR);
    if (C.outfit) PUP.OUTFITS.custom = C.outfit;
    globalThis.__HELMET = helmet;
    const body = PUP.davi({ ...o, outfit: C.outfit ? 'custom' : (o.outfit || 'casa') });
    Object.assign(PUP.SK, bak.SK); Object.assign(PUP.HAIR, bak.HAIR); globalThis.__HELMET = false;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.px}" height="${this.pxH}" viewBox="${this.vb.join(' ')}">${FONT_CSS}${PUP.DEFS}<g transform="rotate(${rot} ${pivot[0]} ${pivot[1]})">${body}${extra}</g></svg>`;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    this.g.clearRect(0, 0, this.px, this.pxH); this.g.drawImage(img, 0, 0, this.px, this.pxH); URL.revokeObjectURL(url);
    this.tex.needsUpdate = true;
  }
}

// ============================================================ objetos
function alarmClock() {
  const g = new THREE.Group();
  const face = ctex(256, 256, (c) => { c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 7;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); c.lineTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114); c.stroke(); }
    c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 58); c.moveTo(128, 128); c.lineTo(178, 150); c.stroke(); });
  const b = cyl(.14, .14, .09, std(0xd23b2f, { roughness: .35 }), 32); b.rotation.x = Math.PI / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), new THREE.MeshStandardMaterial({ map: face })); f.position.z = .046; g.add(f);
  [-1, 1].forEach(s => { const bl = sph(.06, std(0xd8d8d8, { metalness: .6, roughness: .3 })); bl.scale.y = .7; bl.position.set(s * .1, .14, 0); g.add(bl); const lg = cyl(.012, .012, .07, std(0x222222)); lg.position.set(s * .08, -.16, 0); g.add(lg); });
  return g;
}
function car(color, kind = 'car') {
  const g = new THREE.Group(); const paint = std(color, { roughness: .35, metalness: .15 }), glass = std(0x26323c, { roughness: .15, metalness: .3 }), tire = std(0x1a1a1a);
  if (kind === 'bus') { const b = rbox(11, 2.9, 2.5, .25, paint); b.position.y = 1.85; g.add(b); const w = box(9.5, .9, 2.52, glass); w.position.set(.3, 2.35, 0); g.add(w);
    [-3.5, 3.5].forEach(x => [-1, 1].forEach(s => { const t = cyl(.5, .5, .35, tire); t.rotation.x = Math.PI / 2; t.position.set(x, .5, s * 1.15); g.add(t); })); return g; }
  const b = rbox(4.1, .62, 1.8, .2, paint); b.position.y = .58; g.add(b);
  const c = rbox(2.0, .55, 1.56, .2, paint); c.position.set(-.25, 1.08, 0); g.add(c);
  const w = box(1.6, .4, 1.6, glass); w.position.set(-.22, 1.1, 0); g.add(w);
  [-1.35, 1.35].forEach(x => [-1, 1].forEach(s => { const t = cyl(.34, .34, .25, tire); t.rotation.x = Math.PI / 2; t.position.set(x, .34, s * .86); g.add(t); }));
  const tl = box(.05, .14, .35, new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 2 })); tl.position.set(-2.06, .7, .6); g.add(tl); const tl2 = tl.clone(); tl2.position.z = -.6; g.add(tl2);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function moto() {
  const g = new THREE.Group(); const red = std(0xc92a24, { roughness: .35 }), blk = std(0x1c1c1c), chrome = std(0xbbbbbb, { metalness: .7, roughness: .3 });
  [-.68, .68].forEach(x => { const w = mesh(new THREE.TorusGeometry(.3, .09, 12, 28), blk); w.position.set(x, .34, 0); g.add(w); const h = cyl(.08, .08, .12, chrome); h.rotation.x = Math.PI / 2; h.position.set(x, .34, 0); g.add(h); });
  const tank = rbox(.5, .26, .34, .1, red); tank.position.set(.18, .78, 0); g.add(tank);
  const seat = rbox(.62, .1, .3, .05, blk); seat.position.set(-.3, .8, 0); g.add(seat);
  const frame = rbox(1.0, .3, .22, .08, blk); frame.position.set(0, .55, 0); g.add(frame);
  const fork = cyl(.03, .03, .7, chrome); fork.position.set(.62, .66, 0); fork.rotation.z = .35; g.add(fork);
  const bar = cyl(.025, .025, .75, blk); bar.rotation.x = Math.PI / 2; bar.position.set(.5, 1.02, 0); g.add(bar);
  const lamp = cyl(.09, .09, .08, new THREE.MeshStandardMaterial({ color: 0xffffee, emissive: 0xfff3c0, emissiveIntensity: 1.5 })); lamp.rotation.z = Math.PI / 2; lamp.position.set(.72, .9, 0); g.add(lamp);
  const bau = rbox(.48, .46, .46, .05, std(0xf2c21b)); bau.position.set(-.7, 1.08, 0); g.add(bau);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function tree(s = 1) { const g = new THREE.Group(); const tr = cyl(.12 * s, .16 * s, 2.4 * s, std(0x6b4a2f)); tr.position.y = 1.2 * s; g.add(tr);
  const leaf = ctex(128, 128, (c) => { c.fillStyle = '#4c7f3a'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { c.fillStyle = ['#5e9446', '#3f6d31', '#77a85a'][i % 3]; c.beginPath(); c.arc(rnd() * 128, rnd() * 128, 2 + rnd() * 4, 0, 7); c.fill(); } });
  [[0, 3, 0, 1.3], [.7, 2.7, .2, .9], [-.6, 2.8, -.2, 1], [0, 3.6, .1, .9]].forEach(([x, y, z, r]) => { const f = sph(r * s, new THREE.MeshStandardMaterial({ map: leaf, roughness: .9 }), 16); f.position.set(x * s, y * s, z * s); g.add(f); }); return g; }
function building(w, h, d, base, win = '#cfe3f0') {
  const t = ctex(256, 512, (c, W2, H2) => { c.fillStyle = base; c.fillRect(0, 0, W2, H2); for (let y = 14; y < H2; y += 34) for (let x = 12; x < W2; x += 30) { c.fillStyle = win; c.globalAlpha = .45 + rnd() * .5; c.fillRect(x, y, 18, 22); } c.globalAlpha = 1; grain(c, W2, H2, 1500, .06); }, [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12))]);
  return box(w, h, d, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }));
}
function lights(S, { sky = 0xd9e2f0, ground = 0x5a4a6a, hemi = .8, sun = 0xffd29a, sunI = 4, sunPos = [2, 4, -6], target = [0, 0, 1], area = 5 } = {}) {
  S.add(new THREE.HemisphereLight(sky, ground, hemi));   // chão roxo-azulado = sombra fria (regra do estudo)
  const d = new THREE.DirectionalLight(sun, sunI); d.position.set(...sunPos); d.target.position.set(...target); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: .5, far: 40 }); d.shadow.bias = -.0006; d.shadow.radius = 5; S.add(d, d.target); return d;
}

// ============================================================ CENA: quarto (Zona Leste)
function makeRoom() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x8f97a8); S.fog = new THREE.Fog(0xb9b6bc, 11, 22);
  const parquet = ctex(512, 512, (g) => { const cols = ['#9d6740', '#a87248', '#935d37', '#ad7a4c', '#9a623b']; const B = 128;
    for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) { const v = (bx + by) % 2 === 0;
      for (let k = 0; k < 4; k++) { g.fillStyle = cols[(bx * 3 + by * 5 + k) % 5]; v ? g.fillRect(bx * B + k * 32, by * B, 32, B) : g.fillRect(bx * B, by * B + k * 32, B, 32);
        g.strokeStyle = 'rgba(70,35,15,.35)'; g.lineWidth = 1.5; for (let q = 0; q < 3; q++) { g.beginPath(); const o = 6 + q * 9 + rnd() * 3;   // veios curvos
          if (v) { g.moveTo(bx * B + k * 32 + o, by * B); g.bezierCurveTo(bx * B + k * 32 + o + 6, by * B + 40, bx * B + k * 32 + o - 6, by * B + 90, bx * B + k * 32 + o, by * B + B); }
          else { g.moveTo(bx * B, by * B + k * 32 + o); g.bezierCurveTo(bx * B + 40, by * B + k * 32 + o + 6, bx * B + 90, by * B + k * 32 + o - 6, bx * B + B, by * B + k * 32 + o); } g.stroke(); }
        g.fillStyle = 'rgba(50,25,8,.5)'; v ? g.fillRect(bx * B + k * 32, by * B, 2, B) : g.fillRect(bx * B, by * B + k * 32, B, 2); } }
    grain(g, 512, 512, 3000, .05); }, [5, 5]);
  const fl = mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: parquet, roughness: .55 }), false); fl.rotation.x = -Math.PI / 2; S.add(fl);
  const wallT = ctex(512, 512, (g) => { g.fillStyle = '#9fb0bf'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(80,70,90,${rnd() * .05})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 20 + rnd() * 60, 0, 7); g.fill(); } grain(g, 512, 512, 5000, .06); }, [3, 2]);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: .95 });
  const back = mesh(new THREE.PlaneGeometry(12, 6), wm, false); back.position.set(0, 3, -2.4); S.add(back);
  const left = mesh(new THREE.PlaneGeometry(10, 6), wm, false); left.rotation.y = Math.PI / 2; left.position.set(-2.6, 3, 1.5); S.add(left);
  const right = mesh(new THREE.PlaneGeometry(10, 6), wm, false); right.rotation.y = -Math.PI / 2; right.position.set(2.8, 3, 1.5); S.add(right);
  const ceil = mesh(new THREE.PlaneGeometry(12, 10), std(0xb8bcc4), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, 1.5); S.add(ceil);
  const plaf = cyl(.25, .3, .08, new THREE.MeshStandardMaterial({ color: 0xf5f0e6, emissive: 0xfff0d8, emissiveIntensity: .4 })); plaf.position.set(0, 3.36, 0); S.add(plaf);
  [[0, -2.38, 12, 0], [-2.58, 1.5, 10, Math.PI / 2], [2.78, 1.5, 10, -Math.PI / 2]].forEach(([x, z, w, r]) => { const b = box(w, .14, .03, std(0xeee8de)); b.position.set(x, .07, z); b.rotation.y = r; S.add(b); });
  // janela estourada + casas de bloco
  const view = ctex(512, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#fff6e2'); gr.addColorStop(1, '#ffe2b0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 6; i++) { const x = i * 92 - 10, h = 170 + (i * 53) % 110, y = 640 - h; g.fillStyle = ['#e9b8a0', '#f2d6c2', '#fbf1e4', '#e2a98d'][i % 4]; g.globalAlpha = .5; g.fillRect(x, y, 96, h); g.fillStyle = '#a9c7dc'; g.fillRect(x + 30, y - 26, 32, 26); g.globalAlpha = 1; } });
  const winX = .65, winY = 2.15, winW = 1.7, winH = 2.0;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: view, color: new THREE.Color(1.6, 1.55, 1.45) })); glass.position.set(winX, winY, -2.37); S.add(glass);
  const fm = std(0xf3efe6);
  [[winX, winY + winH / 2, winW + .16, .1], [winX, winY - winH / 2, winW + .16, .1], [winX - winW / 2, winY, .1, winH], [winX + winW / 2, winY, .1, winH], [winX, winY, .06, winH]].forEach(([x, y, w, h]) => { const f = box(w, h, .1, fm); f.position.set(x, y, -2.33); S.add(f); });
  const curtT = ctex(256, 64, (g) => { for (let x = 0; x < 256; x++) { const v = .78 + .22 * Math.sin(x / 256 * Math.PI * 14); g.fillStyle = `rgb(${Math.round(240 * v)},${Math.round(226 * v)},${Math.round(196 * v)})`; g.fillRect(x, 0, 1, 64); } });
  [[winX - winW / 2 - .22, .7], [winX + winW / 2 + .2, .55]].forEach(([x, w]) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.6), new THREE.MeshStandardMaterial({ map: curtT, emissive: 0xffe2b0, emissiveIntensity: .6, side: THREE.DoubleSide })); c.position.set(x, 2.0, -2.25); c.castShadow = true; S.add(c); });
  const rod = cyl(.02, .02, winW + 1.4, std(0x6b5a4a)); rod.rotation.z = Math.PI / 2; rod.position.set(winX, 3.32, -2.24); S.add(rod);
  for (let i = 0; i < 7; i++) { const r = mesh(new THREE.TorusGeometry(.04, .01, 8, 16), std(0x6b5a4a)); r.position.set(winX - winW / 2 - .5 + i * .18 + (i > 3 ? 1.4 : 0), 3.32, -2.24); S.add(r); }   // argolas
  // cama + coberta listrada
  const wood = std(0x8f5f3a); const bed = new THREE.Group(); bed.position.set(-1.55, 0, -1.35); S.add(bed);
  const bf = box(1.1, .36, 2.1, wood); bf.position.y = .18; bed.add(bf);
  const mat = rbox(1.04, .22, 2.0, .06, std(0xf1ece2)); mat.position.y = .47; bed.add(mat);
  const blT = ctex(256, 256, (g) => { g.fillStyle = '#9c2f27'; g.fillRect(0, 0, 256, 256); [['#d9b98d', 9], ['#6e1c18', 4], ['#e4cfa6', 3]].forEach(([c, w], j) => { g.fillStyle = c; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32 + 6 + j * 9, 256, w); }); grain(g, 256, 256, 1500, .1); });
  const bl = rbox(1.12, .12, 1.35, .05, new THREE.MeshStandardMaterial({ map: blT, roughness: .95 })); bl.position.set(0, .6, .35); bed.add(bl);
  const pil = rbox(.78, .16, .42, .08, std(0xfbf8f2)); pil.position.set(0, .64, -.78); bed.add(pil);
  const hb = box(1.14, 1.0, .08, wood); hb.position.set(0, .5, -1.05); bed.add(hb);
  // criado-mudo, abajur, celular carregando (fio)
  const ns = rbox(.5, .6, .44, .03, std(0xa77648)); ns.position.set(-.62, .3, -1.95); S.add(ns);
  const lb = cyl(.05, .11, .08, std(0x7a6a58)); lb.position.set(-.62, .64, -2.0); S.add(lb);
  const ls = cyl(.12, .2, .24, new THREE.MeshStandardMaterial({ color: 0xf6ead0, emissive: 0xffd9a0, emissiveIntensity: .25 })); ls.position.set(-.62, .86, -2.0); S.add(ls);
  const ph = rbox(.08, .012, .16, .01, std(0x15171c)); ph.position.set(-.5, .61, -1.85); S.add(ph);
  const wire = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.5, .61, -1.94), new THREE.Vector3(-.45, .45, -2.1), new THREE.Vector3(-.4, .3, -2.35), new THREE.Vector3(-.3, .25, -2.37)]), 20, .006, 6), std(0xf0f0f0)); S.add(wire);
  // escrivaninha, luminária, porta-lápis, cadeira com jaqueta laranja pendurada
  const desk = new THREE.Group(); desk.position.set(2.15, 0, -1.6); S.add(desk);
  const top = box(1.2, .05, .6, std(0xc9965f)); top.position.y = .76; desk.add(top);
  [[-.55, -.25], [.55, -.25], [-.55, .25], [.55, .25]].forEach(([x, z]) => { const l = box(.05, .76, .05, std(0xb98552)); l.position.set(x, .38, z); desk.add(l); });
  const dr = box(.45, .5, .55, std(0xc08c57)); dr.position.set(.35, .5, 0); desk.add(dr);
  const cup = cyl(.04, .04, .1, std(0xc33d2d)); cup.position.set(.2, .84, -.1); desk.add(cup);
  for (let i = 0; i < 4; i++) { const p = cyl(.006, .006, .16, std([0xf2c21b, 0x2d6cdf, 0xdd3b3b, 0x2a2a2a][i])); p.position.set(.19 + (i % 2) * .015, .92, -.1 + (i > 1 ? .015 : 0)); p.rotation.z = (i - 1.5) * .12; desk.add(p); }
  const chair = new THREE.Group(); chair.position.set(1.8, 0, -.9); chair.rotation.y = .5; S.add(chair);
  const st = box(.45, .04, .45, std(0xb57c48)); st.position.y = .46; chair.add(st);
  [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([x, z]) => { const l = box(.04, .46, .04, std(0x9c6a3d)); l.position.set(x, .23, z); chair.add(l); });
  const bk = box(.45, .5, .04, std(0xb57c48)); bk.position.set(0, .72, -.21); chair.add(bk);
  const jk = rbox(.5, .42, .06, .04, std(0xe8772b)); jk.position.set(0, .78, -.24); chair.add(jk);
  // cortiça com bilhetes, calendário, pôster SP, cabide
  const cork = ctex(300, 220, (g) => { g.fillStyle = '#b98a55'; g.fillRect(0, 0, 300, 220); grain(g, 300, 220, 3000, .18);
    [['#f6e27a', 30, 30, 70, 60], ['#9fd4f0', 120, 20, 60, 70], ['#fbfbf6', 200, 40, 70, 90], ['#f4a6b8', 50, 120, 70, 60], ['#fbfbf6', 140, 120, 90, 70]].forEach(([c, x, y, w, h]) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 1; i < 4; i++) g.fillRect(x + 8, y + i * h / 4.5, w - 16, 2); g.fillStyle = '#d33'; g.beginPath(); g.arc(x + w / 2, y + 5, 4, 0, 7); g.fill(); });
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 10; g.strokeRect(0, 0, 300, 220); });
  const board = mesh(new THREE.PlaneGeometry(.95, .7), new THREE.MeshStandardMaterial({ map: cork }), false); board.rotation.y = -Math.PI / 2; board.position.set(2.78, 1.6, -1.0); S.add(board);
  const cal = ctex(200, 260, g => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#c33'; g.fillRect(0, 0, 200, 56); g.font = '800 34px RC'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('JUNHO', 100, 40);
    g.fillStyle = '#333'; g.font = '600 18px RC'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 22 + (i % 7) * 26, 86 + Math.floor(i / 7) * 34); g.strokeStyle = '#d22'; g.lineWidth = 3; g.beginPath(); g.arc(22 + 2 * 26, 86 + 34 * 2 - 6, 13, 0, 7); g.stroke(); });
  const calM = mesh(new THREE.PlaneGeometry(.38, .5), new THREE.MeshStandardMaterial({ map: cal }), false); calM.position.set(-1.65, 1.9, -2.38); S.add(calM);
  const poster = ctex(300, 420, (g) => { g.fillStyle = '#2b3550'; g.fillRect(0, 0, 300, 420); g.fillStyle = '#f2a64a'; g.fillRect(0, 280, 300, 140); g.fillStyle = '#141b2b'; for (let i = 0; i < 9; i++) g.fillRect(i * 34, 170 + (i * 41) % 90, 28, 260);
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 80); g.lineTo(80, 290); g.moveTo(150, 80); g.lineTo(220, 290); g.moveTo(150, 80); g.lineTo(150, 290); g.stroke(); g.font = '800 34px RC'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('SÃO PAULO', 150, 400); });
  const post = mesh(new THREE.PlaneGeometry(.62, .86), new THREE.MeshStandardMaterial({ map: poster }), false); post.rotation.y = Math.PI / 2; post.position.set(-2.58, 1.75, -.6); S.add(post);
  const hook = cyl(.015, .015, .08, std(0x6b4a2a)); hook.rotation.x = Math.PI / 2; hook.position.set(2.0, 2.4, -2.36); S.add(hook);
  const hanger = mesh(new THREE.TorusGeometry(.18, .01, 6, 3, Math.PI * 2), std(0xbbbbbb, { metalness: .5 })); hanger.position.set(2.0, 2.22, -2.34); hanger.rotation.z = Math.PI / 2 + Math.PI; S.add(hanger);
  // tapete, mochila amarela, chinelo
  const rugT = ctex(256, 160, (g) => { g.fillStyle = '#5c6f8f'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#c9d2e0'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 18 + 4, 256, 4); grain(g, 256, 160, 1800, .12); });
  const rug = mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(.1, .006, .1); S.add(rug);
  const bag = rbox(.5, .52, .36, .08, std(0xf2c21b, { roughness: .6 })); bag.position.set(1.45, .26, .2); bag.rotation.y = -.5; S.add(bag);
  const bagL = signTex('ENTREGAS', '#f2c21b', '#1b1b1b', 256, 64, 40); const bl2 = new THREE.Mesh(new THREE.PlaneGeometry(.4, .1), new THREE.MeshStandardMaterial({ map: bagL })); bl2.position.set(1.45 + .1, .32, .2 + .17); bl2.rotation.y = -.5; S.add(bl2);
  [[-.75, .9, .3], [-.55, .95, -.2]].forEach(([x, z, r]) => { const c = rbox(.12, .025, .28, .04, std(0x2c6ad8)); c.position.set(x, .013, z); c.rotation.y = r; S.add(c); });
  const clock = alarmClock(); S.add(clock);
  const sun = lights(S, { sky: 0xd7e0ee, ground: 0x4d4466, hemi: .9, sun: 0xffd29a, sunI: 4.2, sunPos: [winX + .6, 3.6, -6.5], target: [-.3, 0, 1.2], area: 4 });
  const fill = new THREE.DirectionalLight(0x9fb3d6, .5); fill.position.set(-1, 2.5, 5); S.add(fill);
  const rayT = ctex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,210,.9)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); });
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(.35 + rnd() * .3, 3.6), new THREE.MeshBasicMaterial({ map: rayT, color: 0xffe0b0, transparent: true, opacity: .07 + rnd() * .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); r.position.set(winX - .5 + i * .35, 1.55, -1.3); r.rotation.set(-.62, .15 - i * .04, .12); S.add(r); }
  const d = dust(S, 220, [-1, 2.2, .2, 3, -2, 1.2]);
  const cam = new THREE.PerspectiveCamera(40, W / H, .05, 60);
  const davi = new Puppet(S, { px: 1500 }); davi.place(.02, 0, .55);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(.9, .28), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x1a1428, transparent: true, opacity: .5, depthWrite: false })); contact.rotation.x = -Math.PI / 2; contact.position.set(.05, .008, .58); S.add(contact);
  return { S, cam, clock, davi, dust: d, bloom: [.42, .6, .85], ap: .0045 };
}

// ============================================================ CENA: ciência (olho de mosca + neurônios)
function makeSci() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#1b0f3d'], [.5, '#2c1766'], [1, '#120a2a']]);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
  S.add(new THREE.AmbientLight(0x8877ff, .6)); const kl = new THREE.PointLight(0xff9d6b, 40, 30); kl.position.set(3, 3, 6); S.add(kl); const rim = new THREE.PointLight(0x9a6bff, 60, 30); rim.position.set(-4, 2, -3); S.add(rim);
  const neu = new THREE.Group(); S.add(neu); const pulses = [];
  const nm = new THREE.MeshStandardMaterial({ color: 0xf2a26b, emissive: 0x9b5cff, emissiveIntensity: .5, roughness: .5 });
  const lm = new THREE.MeshStandardMaterial({ color: 0xe8935a, emissive: 0x7a3dff, emissiveIntensity: .35 });
  for (let i = 0; i < 16; i++) { const p = new THREE.Vector3((rnd() - .5) * 9, (rnd() - .5) * 15, -2 - rnd() * 6);
    const so = sph(.2 + rnd() * .12, nm, 16); so.position.copy(p); neu.add(so); const gl = glow(0xb57cff, 1.4, .55); gl.position.copy(p); neu.add(gl);
    for (let k = 0; k < 5; k++) { const pts = [p.clone()]; let q = p.clone(); const dir = new THREE.Vector3(rnd() - .5, rnd() - .5, (rnd() - .5) * .4).normalize();
      for (let s = 0; s < 4; s++) { q = q.clone().add(dir.clone().multiplyScalar(.6 + rnd() * .6)).add(new THREE.Vector3((rnd() - .5) * .5, (rnd() - .5) * .5, 0)); pts.push(q); }
      const cv = new THREE.CatmullRomCurve3(pts); neu.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 30, .03, 6), lm)); const pu = glow(0xffe0ff, .35, 1); neu.add(pu); pulses.push({ pu, cv, off: rnd() }); } }
  const fly = new THREE.Group(); S.add(fly); const bm = std(0x2b2a30, { roughness: .55 });
  const th = sph(.85, bm, 32); th.scale.set(1, .9, 1.1); fly.add(th); const ab = sph(.75, bm, 32); ab.position.set(0, -.2, -1.2); ab.scale.set(.9, .8, 1.3); fly.add(ab);
  const hd = sph(.7, bm, 32); hd.position.set(0, .15, .9); fly.add(hd);
  const eyeT = ctex(512, 512, (c) => { c.fillStyle = '#b3261e'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const cx = x * 22 + (y % 2) * 11, cy = y * 19; c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(cx + Math.cos(a * 1.047) * 10, cy + Math.sin(a * 1.047) * 10); c.closePath(); c.fillStyle = `hsl(${10 + rnd() * 20},85%,${48 + rnd() * 14}%)`; c.fill(); c.strokeStyle = '#5a0f0b'; c.lineWidth = 2; c.stroke(); } });
  [-1, 1].forEach(s => { const e = sph(.55, new THREE.MeshStandardMaterial({ map: eyeT, roughness: .25, emissive: 0x551008, emissiveIntensity: .5 }), 40); e.position.set(s * .52, .35, 1.15); fly.add(e); });
  const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshStandardMaterial({ color: 0xe8e2ff, transparent: true, opacity: .35, side: THREE.DoubleSide, emissive: 0x6a50ff, emissiveIntensity: .3 })); w.scale.set(.55, 1.5, 1); const pv = new THREE.Group(); pv.position.set(s * .5, .6, -.3); w.position.set(s * .5, 0, -.9); w.rotation.set(-1.3, s * .4, 0); pv.add(w); fly.add(pv); return pv; });
  fly.position.set(0, -.4, 0); fly.rotation.set(.15, 0, 0);
  const d = dust(S, 220, [-5, 5, -8, 8, -6, 3], 0xc4a6ff, .06);
  return { S, cam, pulses, fly, wings, dust: d, bloom: [.7, .6, .7], ap: .003 };
}

// ============================================================ CENA: padaria (marmitas)
function makePadaria() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0xcfc7bb); S.fog = new THREE.Fog(0xd8cfc0, 8, 18);
  const tile = ctex(256, 256, g => { g.fillStyle = '#e9e6de'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#bdb6aa'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } grain(g, 256, 256, 2000, .05); }, [8, 4]);
  const wall = mesh(new THREE.PlaneGeometry(10, 4), new THREE.MeshStandardMaterial({ map: tile, roughness: .4 }), false); wall.position.set(0, 2, -2.2); S.add(wall);
  const stripe = box(10, .18, .02, std(0x2a5ca8)); stripe.position.set(0, 1.2, -2.18); S.add(stripe);
  const floorT = ctex(256, 256, g => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#7e3b33' : '#d9cfbd'; g.fillRect(x * 64, y * 64, 64, 64); } grain(g, 256, 256, 2000, .06); }, [10, 10]);
  const fl = mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorT, roughness: .5 }), false); fl.rotation.x = -Math.PI / 2; S.add(fl);
  const sign = signTex('PADARIA SÃO JUDAS', '#b8312f', '#fff3d6', 1024, 160, 96);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .53), new THREE.MeshStandardMaterial({ map: sign, emissive: 0x401010, emissiveIntensity: .3 })); sm.position.set(.3, 2.9, -2.15); S.add(sm);
  const menu = ctex(256, 320, g => { g.fillStyle = '#1f2a24'; g.fillRect(0, 0, 256, 320); g.font = '800 30px RC'; g.fillStyle = '#f5e7b8'; g.textAlign = 'left';
    ['PF ........ 18,90', 'MARMITEX .. 16,00', 'PÃO NA CHAPA 6,00', 'PINGADO ..... 4,50', 'COXINHA ..... 7,00'].forEach((l, i) => g.fillText(l, 16, 50 + i * 56)); grain(g, 256, 320, 1500, .1); });
  const mm = mesh(new THREE.PlaneGeometry(.8, 1.0), new THREE.MeshStandardMaterial({ map: menu }), false); mm.position.set(-1.7, 2.05, -2.15); S.add(mm);
  // balcão com vitrine
  const counter = rbox(4.4, 1.0, .7, .04, std(0x8a5a3a)); counter.position.set(0, .5, -.7); S.add(counter);
  const ctop = box(4.5, .06, .8, std(0xd8d2c8, { roughness: .3 })); ctop.position.set(0, 1.03, -.7); S.add(ctop);
  const vit = mesh(new THREE.BoxGeometry(1.6, .5, .6), new THREE.MeshStandardMaterial({ color: 0xcfe6f0, transparent: true, opacity: .25, roughness: .05 })); vit.position.set(1.3, 1.31, -.75); S.add(vit);
  for (let i = 0; i < 6; i++) { const p = sph(.09, std(0xd59a52)); p.scale.set(1.4, .7, 1); p.position.set(.8 + i * .2, 1.15, -.75); S.add(p); }
  for (let i = 0; i < 5; i++) { const b = cyl(.05, .05, .3, std([0x2d8a45, 0xb7302a, 0x6b3a1e, 0x2a5ca8, 0xd8a72b][i], { roughness: .2 })); b.position.set(-1.6 + i * .18, 1.75, -2.05); S.add(b); }
  const shelf = box(1.2, .04, .25, std(0x8a5a3a)); shelf.position.set(-1.25, 1.58, -2.07); S.add(shelf);
  // marmitas: 3 vazias empilhadas + 1 cheia aberta
  const alu = std(0xcfd3d8, { metalness: .65, roughness: .35 });
  for (let i = 0; i < 3; i++) { const m = rbox(.34, .07, .26, .02, alu); m.position.set(-.85, 1.1 + i * .075, -.55); m.rotation.y = .1 * i; S.add(m); }
  const full = rbox(.34, .07, .26, .02, alu); full.position.set(-.2, 1.1, -.45); S.add(full);
  const rice = box(.15, .02, .22, std(0xf3efe4)); rice.position.set(-.27, 1.145, -.45); S.add(rice);
  const beans = box(.15, .02, .22, std(0x5a2d1e)); beans.position.set(-.12, 1.145, -.45); S.add(beans);
  lights(S, { sky: 0xe6ecf4, ground: 0x51476a, hemi: 1.0, sun: 0xffe2b8, sunI: 2.6, sunPos: [3, 5, 4], target: [0, 0, -.5], area: 5 });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.6, 1.4) })); door.position.set(2.6, 1.2, -2.18); S.add(door);
  const cam = new THREE.PerspectiveCamera(40, W / H, .05, 60);
  const davi = new Puppet(S, { px: 1200 }); davi.place(-.45, 0, .15);
  const d = dust(S, 80, [-2, 2, .5, 2.5, -1.5, 1]);
  return { S, cam, davi, dust: d, bloom: [.4, .6, .86], ap: .004 };
}

// ============================================================ CENA: Marginal Tietê (de lado e vista de cima)
function makeMarg() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#8eaed0'], [.45, '#f3d3a4'], [1, '#e6ad76']]); S.fog = new THREE.Fog(0xe2c49a, 30, 160);
  const roadT = ctex(1024, 512, (c) => { c.fillStyle = '#55575b'; c.fillRect(0, 0, 1024, 512); grain(c, 1024, 512, 9000, .06);
    c.fillStyle = '#efefe6'; [128, 256, 384].forEach(y => { for (let x = 0; x < 1024; x += 128) c.fillRect(x, y - 4, 70, 8); }); c.fillStyle = '#f2c21b'; c.fillRect(0, 8, 1024, 8); c.fillRect(0, 496, 1024, 8); }, [40, 1]);
  const road = mesh(new THREE.PlaneGeometry(800, 16), new THREE.MeshStandardMaterial({ map: roadT, roughness: .9 }), false); road.rotation.x = -Math.PI / 2; road.position.x = 300; S.add(road);
  const conc = std(0xc9c2b6);
  [-8.3, 8.3].forEach(z => { const b = box(800, .9, .5, conc); b.position.set(300, .45, z); S.add(b); });
  const river = mesh(new THREE.PlaneGeometry(800, 40), new THREE.MeshStandardMaterial({ color: 0x5e7a68, roughness: .25, metalness: .2 }), false); river.rotation.x = -Math.PI / 2; river.position.set(300, -1.2, -30); S.add(river);
  for (let i = 0; i < 40; i++) { const h = 15 + rnd() * 45; const b = building(8 + rnd() * 8, h, 8 + rnd() * 6, ['#d9d2c5', '#b9b2a8', '#e5dccb', '#9fa7ae', '#c7b59b'][i % 5]); b.position.set(-40 + i * 18, h / 2, i % 2 ? -60 - rnd() * 20 : 40 + rnd() * 20); S.add(b); }
  for (let i = 0; i < 30; i++) { const t = tree(1.3); t.position.set(-20 + i * 22, 0, 11 + rnd() * 3); S.add(t); }
  const placa = signTex('MARGINAL TIETÊ', '#1f6b3a', '#ffffff', 1024, 200, 110);
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshStandardMaterial({ map: placa })); pm.position.set(40, 6, -9); S.add(pm);
  const pole = box(.2, 6, .2, std(0x777777)); pole.position.set(37, 3, -9); S.add(pole);
  const cars = []; const cols = [0xd8d8d8, 0x2b2f38, 0xb8312f, 0xeeeeee, 0x3e5f8a, 0x8d8f91, 0x23252b, 0xe3c565];
  [-6, -2, 2, 6].forEach((z, li) => { for (let k = 0; k < 14; k++) { const c = car(cols[(li * 3 + k) % 8], li === 0 && k % 5 === 2 ? 'bus' : 'car'); c.position.set(-10 + k * 11 + li * 4, 0, z); S.add(c); cars.push({ c, z, x0: c.position.x, v: 5 + li * .5 }); } });
  const bike = moto(); S.add(bike);
  const sun = lights(S, { sky: 0xf2dcc0, ground: 0x5a4f6e, hemi: 1.0, sun: 0xffc68a, sunI: 3.4, sunPos: [-30, 25, 20], target: [0, 0, 0], area: 25 });
  const cam = new THREE.PerspectiveCamera(42, W / H, .1, 400);
  const davi = new Puppet(S, { px: 1100, vb: [-200, 60, 1000, 1500] });
  // seta tracejada (trajetória prevista)
  const arrow = new THREE.Group(); S.add(arrow); const am = new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0 });
  for (let i = 0; i < 9; i++) { const d2 = rbox(.8, .05, .35, .05, am); d2.castShadow = false; arrow.add(d2); }
  const head = mesh(new THREE.ConeGeometry(.5, 1, 3), am, false); head.rotation.z = -Math.PI / 2; arrow.add(head);
  return { S, cam, cars, bike, davi, arrow, sun, bloom: [.35, .6, .86], ap: .0015 };
}

// ============================================================ CENA: Avenida Paulista / MASP
function makePaul() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#5fa3e0'], [.6, '#bfdcf3'], [1, '#e8f1f7']]); S.fog = new THREE.Fog(0xcfe0ee, 30, 140);
  const sideT = ctex(256, 256, (c) => { c.fillStyle = '#b3b0aa'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(80,80,80,.35)'; c.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } grain(c, 256, 256, 3000, .06); }, [20, 40]);
  const gd = mesh(new THREE.PlaneGeometry(80, 160), new THREE.MeshStandardMaterial({ map: sideT, roughness: .9 }), false); gd.rotation.x = -Math.PI / 2; gd.position.z = -40; S.add(gd);
  const asp = mesh(new THREE.PlaneGeometry(14, 160), std(0x4b4d52), false); asp.rotation.x = -Math.PI / 2; asp.position.set(14, .01, -40); S.add(asp);
  const red = std(0xc6262a, { roughness: .5 }), concrete = std(0x8d9196), glassD = std(0x2f3b45, { roughness: .2, metalness: .3 });
  const masp = new THREE.Group(); masp.position.set(-1, 0, -52); masp.scale.setScalar(.62); S.add(masp);
  [-14, 14].forEach(x => { [-6.5, 6.5].forEach(z => { const p = box(2.2, 12.5, 2.2, red); p.position.set(x, 6.25, z); masp.add(p); }); const tb = box(2.2, 2.4, 15.2, red); tb.position.set(x, 13.7, 0); masp.add(tb); });
  [-6.2, 6.2].forEach(z => { const tb = box(30.4, 2.4, 2.2, red); tb.position.set(0, 13.7, z); masp.add(tb); });
  const bm = box(27, 6, 12, concrete); bm.position.set(0, 9.6, 0); masp.add(bm); const gl2 = box(26.2, 4.2, 12.2, glassD); gl2.position.set(0, 9.6, 0); masp.add(gl2);
  for (let i = 0; i < 16; i++) { const h = 30 + rnd() * 50; const b = building(10 + rnd() * 8, h, 10, ['#d8d3ca', '#c2ccd4', '#e8e2d6', '#a9b4bd'][i % 4]); b.position.set(i % 2 ? -30 - rnd() * 10 : 30 + rnd() * 10, h / 2, -20 - i * 8); S.add(b); }
  [[8, -6], [8, -16], [8, -26], [-12, -10]].forEach(([x, z]) => { const t = tree(1.3); t.position.set(x, 0, z); S.add(t); });
  const banca = new THREE.Group(); banca.position.set(6, 0, -4); S.add(banca); const bb = rbox(2.4, 2.2, 1.4, .06, std(0x2a6a4a)); bb.position.y = 1.1; banca.add(bb);
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .4), new THREE.MeshStandardMaterial({ map: signTex('BANCA', '#f2c21b', '#1b1b1b', 512, 96, 70) })); bs.position.set(0, 2.0, .72); banca.add(bs);
  const bag = rbox(.45, .5, .32, .07, std(0xf2c21b)); S.add(bag);
  const ph = rbox(.09, .18, .015, .012, std(0x15171c, { roughness: .2 })); S.add(ph);
  lights(S, { sky: 0xeaf4ff, ground: 0x5d5577, hemi: 1.1, sun: 0xfff0d8, sunI: 3.0, sunPos: [12, 20, 14], target: [0, 0, 0], area: 14 });
  const cam = new THREE.PerspectiveCamera(42, W / H, .1, 300);
  const davi = new Puppet(S, { px: 1100 }); const ladrao = new Puppet(S, { px: 1100, who: 'ladrao' });
  return { S, cam, davi, ladrao, bag, ph, bloom: [.3, .6, .88], ap: .0018 };
}

// ============================================================ CENA: sala do NUPOA (monitores)
function makeNup() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x0b120f); S.fog = new THREE.Fog(0x0b120f, 6, 16);
  const conc = std(0x3b4440, { roughness: 1 });
  const fl = mesh(new THREE.PlaneGeometry(12, 12), std(0x262d2a), false); fl.rotation.x = -Math.PI / 2; S.add(fl);
  const wall = mesh(new THREE.PlaneGeometry(12, 6), conc, false); wall.position.set(0, 3, -2.2); S.add(wall);
  const mc = document.createElement('canvas'); mc.width = 768; mc.height = 576; const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), new THREE.MeshBasicMaterial({ map: mt })); screen.position.set(.3, 2.3, -2.12); S.add(screen);
  const bez = std(0x151816, { roughness: .6 });
  for (let r = 0; r <= 3; r++) { const b = box(3.4, .07, .08, bez); b.position.set(.3, 1.05 + r * 2.5 / 3, -2.1); S.add(b); }
  for (let c = 0; c <= 3; c++) { const b = box(.07, 2.57, .08, bez); b.position.set(-1.35 + c * 1.1, 2.3, -2.1); S.add(b); }
  const desk = box(4, .08, 1.0, std(0x2c302e)); desk.position.set(.3, .95, -1.5); S.add(desk);
  const deskB = box(4, .9, .1, std(0x202422)); deskB.position.set(.3, .48, -1.05); S.add(deskB);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .22), new THREE.MeshStandardMaterial({ map: signTex('NUPOA · SALA 03', '#1a1f1c', '#9fe8b8', 512, 96, 54) })); plate.position.set(-1.9, 3.7, -2.18); S.add(plate);
  const cup = cyl(.06, .05, .16, std(0xe8e1d4)); cup.position.set(1.2, 1.07, -1.4); S.add(cup);
  S.add(new THREE.HemisphereLight(0x9fd8b8, 0x101512, .35));
  const tube = box(1.6, .06, .12, new THREE.MeshStandardMaterial({ color: 0xd8ffe8, emissive: 0xc8ffe0, emissiveIntensity: 2.5 })); tube.position.set(.2, 4.2, -.4); S.add(tube);
  const tl = new THREE.PointLight(0xbfffd8, 14, 9); tl.position.set(.2, 3.9, -.2); tl.castShadow = true; S.add(tl);
  const scrL = new THREE.PointLight(0x7dffb0, 14, 7); scrL.position.set(.3, 2.2, -1.3); S.add(scrL);
  const cam = new THREE.PerspectiveCamera(44, W / H, .1, 50);
  const agente = new Puppet(S, { px: 1100, who: 'agente', tint: 0x9fc8ac }); agente.place(-.2, 0, -.6, 1);
  return { S, cam, mc, mt, agente, bloom: [.5, .6, .8], ap: .0022 };
}
function drawRadar(c, t, full) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const cells = full ? [[0, 0, w, h]] : [...Array(9)].map((_, i) => [(i % 3) * w / 3, Math.floor(i / 3) * h / 3, w / 3, h / 3]);
  cells.forEach(([x0, y0, cw, ch], i) => {
    g.save(); g.beginPath(); g.rect(x0, y0, cw, ch); g.clip();
    g.fillStyle = '#1e2f26'; g.fillRect(x0, y0, cw, ch);
    const L = 4, lw = cw / L;
    g.fillStyle = '#3c5a49'; for (let l = 1; l < L; l++) for (let yy = -60; yy < ch + 60; yy += ch / 8) g.fillRect(x0 + l * lw - 3, y0 + ((yy + t * ch * .35) % (ch + 60)) - 30, 6, ch / 16);
    for (let k = 0; k < 7; k++) { const lx = x0 + (k % L) * lw + lw * .2, ly = y0 + ((k * 97 + t * ch * (.18 + (k % 3) * .04)) % (ch + 120)) - 60; g.fillStyle = '#9fb8a8'; g.fillRect(lx, ly, lw * .6, ch / 7); }
    if (full || i === 4) {
      const u = (t * .5) % 1;
      for (let q = 0; q < 8; q++) { const uu = Math.max(0, u - q * .035); const mx = x0 + cw / 2 + Math.sin(uu * 9) * lw * .7, my = y0 + ch - uu * ch; g.fillStyle = `rgba(255,220,60,${1 - q * .12})`; g.beginPath(); g.arc(mx, my, full ? 14 : 7, 0, 7); g.fill(); }
      g.strokeStyle = '#ffd21f'; g.lineWidth = full ? 8 : 3; g.strokeRect(x0 + 6, y0 + 6, cw - 12, ch - 12);
    }
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = 0; yy < ch; yy += 4) g.fillRect(x0, y0 + yy, cw, 2);
    g.font = `600 ${full ? 40 : 16}px RC`; g.fillStyle = '#d0ffd8'; g.fillText(full ? 'REC  CAM 14 · MARGINAL TIETÊ' : `CAM ${i + 11}`, x0 + (full ? 40 : 10), y0 + (full ? 70 : ch - 10));
    if (full) { g.textAlign = 'right'; g.fillText(`17:42:${String(8 + Math.floor(t * 3)).padStart(2, '0')}`, x0 + cw - 40, y0 + 70); g.textAlign = 'left'; }
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(x0 + (full ? 22 : cw - 18), y0 + (full ? 56 : 16), full ? 10 : 6, 0, 7); g.fill(); }
    g.restore();
  });
}

// ============================================================ CENA: tela cheia do radar
function makeRadar() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x0a100c);
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, .1, 10); cam.position.z = 5;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  S.add(new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t })));
  return { S, cam, c, t, bloom: [.45, .5, .7], ap: 0, ortho: true };
}

const room = makeRoom(), sci = makeSci(), pad = makePadaria(), marg = makeMarg(), paul = makePaul(), nup = makeNup(), rad = makeRadar();

// ============================================================ pós-processamento
const composer = new EffectComposer(renderer);
const rp = new RenderPass(room.S, room.cam); composer.addPass(rp);
const bokeh = new BokehPass(room.S, room.cam, { focus: 3, aperture: .004, maxblur: .012 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .4, .6, .85); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, flash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time,flash; varying vec2 vUv;
    float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec4 c=texture2D(tDiffuse,vUv);
      float l=dot(c.rgb,vec3(.299,.587,.114));
      c.rgb += mix(vec3(-.01,-.012,.035), vec3(.03,.012,-.02), smoothstep(.15,.75,l));   // sombra azul-arroxeada, realce quente
      vec2 d=vUv-.5; d.x*=.6; c.rgb*=clamp(1.-dot(d,d)*.55,0.,1.);
      c.rgb += (r(vUv*vec2(1080.,1920.)+time*97.)-.5)*.018 + flash;
      gl_FragColor=vec4(c.rgb,1.);}`
});
composer.addPass(grade);

// ============================================================ linha do tempo
const SHOTS = [
  [0.0, 3.6, room, shotRoomWide], [3.6, 5.6, room, shotRoomClose], [5.6, 9.6, sci, shotSci], [9.6, 12.6, room, shotRoomFloor],
  [12.6, 15.4, pad, shotPad], [15.4, 18.0, marg, shotMargSide], [18.0, 20.8, marg, shotMargTop], [20.8, 25.4, paul, shotPaul],
  [25.4, 28.4, rad, shotRadar], [28.4, 32.0, nup, shotNup],
];
// [início, fim, texto, posição: 'b' = 73% (padrão) | 't' = topo]
const CAPS = [
  [0, .6, 'E SE CÊ'], [.6, 1.4, 'ACORDASSE'], [1.4, 2.0, 'AMANHÃ'], [2.0, 2.8, 'E VISSE O MUNDO'], [2.8, 3.6, 'EM <b>CÂMERA LENTA?</b>'],
  [3.6, 4.3, 'O <b>DAVI</b>'], [4.3, 5.6, 'É <b>MOTOBOY.</b>'],
  [5.6, 6.4, 'SEU OLHO MANDA'], [6.4, 7.2, 'UNS <b>60</b>'], [7.2, 8.0, 'IMAGENS POR SEGUNDO.'], [8.0, 8.6, 'A <b>MOSCA,</b>'], [8.6, 9.6, 'MAIS DE <b>250.</b>'],
  [9.6, 10.2, 'SÓ QUE', 't'], [10.2, 10.9, 'QUEM ACELEROU', 't'], [10.9, 11.7, 'FOI O <b>CÉREBRO.</b>', 't'], [11.7, 12.6, 'O <b>CORPO,</b> NÃO.', 't'],
  [12.6, 13.4, 'DEZ DA MANHÃ'], [13.4, 14.3, 'E ELE JÁ COMEU'], [14.3, 15.4, '<b>TRÊS MARMITAS.</b>'],
  [15.4, 16.1, 'AÍ ELE FOI'], [16.1, 16.9, 'PRA <b>MARGINAL.</b>'], [16.9, 18.0, 'A <b>80</b> POR HORA,'],
  [18.0, 18.9, 'ELE VÊ O CARRO', 't'], [18.9, 19.8, 'MUDAR DE FAIXA', 't'], [19.8, 20.8, '<b>ANTES</b> DO MOTORISTA.', 't'],
  [20.8, 21.6, 'NA <b>PAULISTA,</b>', 't'], [21.6, 22.4, 'UM CARA PUXOU', 't'], [22.4, 23.2, 'UM CELULAR.', 't'], [23.2, 24.2, 'O DAVI SÓ DEIXOU', 't'], [24.2, 25.4, 'A <b>MOCHILA</b> CAIR.', 't'],
  [25.4, 26.0, 'SÓ QUE'], [26.0, 26.9, 'UMA CÂMERA DE <b>RADAR</b>'], [26.9, 27.6, 'PEGOU TUDO'], [27.6, 28.4, 'EM <b>0,4 SEGUNDO.</b>'],
  [28.4, 29.3, 'E ALGUÉM'], [29.3, 30.0, 'JÁ TÁ'], [30.0, 32.0, '<b>ASSISTINDO.</b>'],
];
const LABS = [[6.4, 8.0, '60/s', 540, 380], [8.6, 9.6, '250/s', 540, 380], [5.8, 9.6, 'mosca', 540, 1180], [14.3, 15.4, '3', 330, 860], [16.9, 18.0, '80 km/h', 760, 520]];

// ---------------- planos
async function shotRoomWide(t) {
  const { cam, clock, davi } = room; const k = ease(seg(t, 0, 3.6));
  cam.position.set(.46 - .08 * k, 1.1, 4.45 - .4 * k); cam.lookAt(.1, .98, -.6);   // lente 40, câmera mais longe
  clock.position.set(.68, 1.08 - t * .04, .8); clock.rotation.set(.35 + t * .05, -.5, .6 + t * .12);
  // 0–1.0 parado (cansado) | 1.0–1.25 antecipação (afunda e inclina p/ frente) | 1.25–1.65 recuo | 1.65+ pose final parada
  const ant = ease(seg(t, 1.0, 1.25)) * (1 - ease(seg(t, 1.25, 1.45)));
  const look = ease(seg(t, 1.25, 1.65));
  const settle = Math.sin(seg(t, 1.65, 2.1) * Math.PI) * (1 - seg(t, 1.65, 2.1));   // pequeno assentamento, depois para
  davi.place(.02 - look * .12, -ant * .015, .55);
  await davi.draw({ view: 'tq', expr: look > .3 ? 'susto' : 'cansado', pose: { lean: ant * 4 + lerp(0, -7, look) + settle * 1.5,
    legs: [[lerp(-3, -12, look), ant * 6], [lerp(5, 9, look), lerp(ant * 6, 8, look)]],
    arms: [[lerp(-4, -24, look) + ant * 4, lerp(0, -30, look)], [lerp(6, 48, look) - ant * 4, lerp(0, -40, look)]],
    hands: look > .3 ? ['aberta', 'aberta'] : ['luva', 'luva'] } });
  return { focus: cam.position.distanceTo(davi.mesh.position) };
}
async function shotRoomClose(t) {
  const { cam, clock, davi } = room; const k = ease(seg(t, 0, 2));
  cam.position.set(.18, 1.5, 2.05 - .2 * k); cam.lookAt(.05, 1.47, .5);
  clock.position.set(.68, .94 - t * .02, .8);
  const blink = (t > 1.2 && t < 1.32);
  const dn = ease(seg(t, .5, 1.0)); const tilt = ease(seg(t, 1.4, 1.8)) * 3;   // braços descem e param; cabeça inclina levemente (dúvida)
  await davi.draw({ view: 'front', expr: t < .9 ? 'susto' : blink ? 'fechado' : 'focado', pose: { lean: tilt, arms: [[lerp(-22, -12, dn), lerp(-34, -20, dn)], [lerp(24, 14, dn), lerp(34, 20, dn)]] } });
  return { focus: cam.position.distanceTo(davi.mesh.position) - .1 };
}
async function shotSci(t) {
  const { cam, pulses, fly, wings } = sci;
  pulses.forEach(p => p.pu.position.copy(p.cv.getPoint((p.off + t * .45) % 1)));
  wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 6) * .25; });
  fly.rotation.y = Math.sin(t * .7) * .25; fly.position.y = -.4 + Math.sin(t * 1.3) * .08;
  const k = ease(seg(t, 0, 4)); cam.position.set(lerp(-1.5, .5, k), lerp(.8, .3, k), lerp(13, 9.5, k)); cam.lookAt(0, -.2, 0);
  return { focus: cam.position.distanceTo(fly.position) };
}
async function shotRoomFloor(t) {
  const { cam, clock, davi } = room;
  cam.position.set(2.3, .8, 3.0); cam.lookAt(.35, .72, .55);
  const fall = seg(t, 0, 1.1);
  if (t < 1.1) { clock.position.set(lerp(.68, .72, fall), lerp(.92, .16, fall * fall), lerp(.8, .86, fall)); clock.rotation.set(.4 + fall, -.5, .9 + fall * 1.5); }
  else { const b = seg(t, 1.1, 1.6); clock.position.set(.72, .16 + Math.sin(b * Math.PI) * .08 * (1 - b), .86); clock.rotation.set(Math.PI / 2 - .1, -.5, 2.4 + b * .4); }
  const reach = ease(seg(t, .1, 2.4)), sad = seg(t, 2.2, 2.6);
  await davi.draw({ view: 'tq', expr: sad > .5 ? 'triste' : 'focado', pose: { lean: lerp(0, 16, reach), legs: [[-3, 0], [lerp(5, -10, reach), lerp(0, 25, reach)]], arms: [[-6, -10], [lerp(10, 40, reach), lerp(0, -5, reach)]], hands: ['luva', 'aberta'] } });
  grade.uniforms.flash.value = (t > 1.1 && t < 1.18) ? .08 : 0;
  return { focus: cam.position.distanceTo(new THREE.Vector3(.65, .4, .8)) };
}
async function shotPad(t) {
  const { cam, davi } = pad; const k = ease(seg(t, 0, 2.8));
  cam.position.set(.2 + .1 * k, 1.3, 3.6 - .4 * k); cam.lookAt(-.3, 1.15, -.5);
  const chew = Math.floor(t * 5) % 2;
  await davi.draw({ view: 'front', outfit: 'moto', expr: chew ? 'mastigando' : 'feliz', pose: { lean: Math.sin(t * 3) * 1.5, arms: [[-8, 0], [lerp(14, 8, (Math.sin(t * 4.5) + 1) / 2), lerp(-110, -162, (Math.sin(t * 4.5) + 1) / 2)]], hands: ['luva', 'segura'] } });
  return { focus: cam.position.distanceTo(davi.mesh.position) };
}
function placeTraffic(tw) { marg.cars.forEach(o => { o.c.position.set(o.x0 + tw * o.v, 0, o.z); }); }
async function shotMargSide(t) {
  const { cam, bike, davi, sun } = marg;
  const bx = 2 + t * 12, bump = Math.sin(t * 23) * .012 + Math.sin(t * 9) * .008; bike.position.set(bx, bump, 0); bike.rotation.set(0, 0, Math.sin(t * 7) * .01); placeTraffic(t * .4);
  davi.place(bx - .25, .42 + bump, .05); sun.target.position.set(bx, 0, 0); sun.position.set(bx - 30, 25, 20);
  cam.up.set(0, 1, 0); cam.position.set(bx + 1.2, 1.5, 5.2); cam.lookAt(bx, 1.05, 0);
  await davi.draw({ view: 'side', outfit: 'moto', expr: 'focado', pose: { lean: 12, legs: [[72, -78], [80, -86]], arms: [[62, 12], [62, 12]], hands: ['punho', 'punho'] } }, { helmet: true });
  return { focus: cam.position.distanceTo(bike.position) };
}
async function shotMargTop(t) {
  const { cam, bike, davi, arrow, sun } = marg; davi.mesh.visible = false;
  const bx = 40 + t * 9; placeTraffic(4 + t * .35);
  const chg = marg.cars.filter(o => o.z === -2 && o.c.position.x > bx + 2).sort((a, b) => a.c.position.x - b.c.position.x)[0] || marg.cars[0];
  const lc = ease(seg(t, 1.1, 2.6)); chg.c.position.z = lerp(-2, -.3, lc); chg.c.rotation.y = Math.sin(lc * Math.PI) * .15;
  const dodge = ease(seg(t, 1.5, 2.2)); bike.position.set(bx, 0, dodge * .9); bike.rotation.set(0, -dodge * .1, 0);
  const ap = seg(t, .3, .8) * (1 - seg(t, 2.3, 2.7));
  arrow.children.forEach((m, i) => { if (i < 9) { const u = i / 9; m.position.set(chg.c.position.x + 2.4 + u * 4.5, .08, lerp(-2, -.2, ease(u))); m.rotation.y = .2 * Math.sin(u * Math.PI); } m.material.opacity = ap; });
  arrow.children[9].position.set(chg.c.position.x + 7.4, .08, -.2);
  sun.target.position.set(bx, 0, 0); sun.position.set(bx - 30, 25, 20);
  const cx = (bx + chg.c.position.x + 7) / 2; cam.position.set(cx, 22, .1); cam.up.set(1, 0, 0); cam.lookAt(cx, 0, 0);
  const r = { focus: 24 }; return r;
}
async function shotPaul(t) {
  const { cam, davi, ladrao, bag, ph } = paul; marg.davi.mesh.visible = true;
  const tw = t < 2.2 ? t : 2.2 + (t - 2.2) * .3;    // câmera lenta a partir do tropeço
  const trip = seg(tw, 2.1, 2.7);
  const tx = 2.5 - Math.min(tw, 2.1) * 1.15 - trip * 1.0;
  ladrao.place(tx, 0, .9, -1);
  const run = Math.sin(tw * 12);
  await ladrao.draw({ view: 'side', expr: trip > 0 ? 'susto' : 'bravo', pose: { lean: 10 + trip * 20, legs: trip > 0 ? [[-30, 20], [20, 10]] : [[run * 32, 25 + Math.max(0, -run) * 40], [-run * 32, 25 + Math.max(0, run) * 40]], arms: trip > 0 ? [[150, 20], [140, 20]] : [[-run * 45, -70], [run * 45, -70]], hands: ['punho', 'punho'] } }, { rot: trip * -70, pivot: [300, 1470] });
  const drop = seg(t, .9, 1.4);
  const walkIn = seg(t, 0, .9), wk = Math.sin(t * 9) * (1 - walkIn);
  davi.place(lerp(-2.35, -1.9, ease(walkIn)), 0, -.5, 1);
  const catchA = ease(seg(tw, 2.35, 2.95));
  await davi.draw({ view: 'tq', outfit: 'moto', expr: catchA > .8 ? 'feliz' : 'focado', pose: { lean: Math.sin(t * 2.3) * 1.2, legs: [[-3 + wk * 22, Math.max(0, -wk) * 30], [5 - wk * 22, Math.max(0, wk) * 30]], arms: [[lerp(-30, -6, drop), lerp(-40, 0, drop)], [lerp(6, 150, catchA), lerp(0, 10, catchA)]], hands: ['luva', catchA > .6 ? 'segura' : 'luva'] } });
  if (t < .9) bag.position.set(-2.2, .95, -.4); else bag.position.set(lerp(-2.2, .2, drop), lerp(.95, .25, drop * drop), lerp(-.4, .9, drop));
  bag.rotation.set(0, drop * .6, drop * .5);
  const fly = seg(tw, 2.2, 2.95);
  if (fly <= 0) ph.position.set(tx - .3, 1.05, 1.1); else ph.position.set(lerp(tx - .3, -1.55, fly), 1.05 + Math.sin(fly * Math.PI) * 1.2 + lerp(0, .95, fly), lerp(1.1, -.3, fly));
  ph.rotation.set(fly * 9, fly * 6, fly * 4);
  const k = ease(seg(t, 0, 4.6));
  cam.position.set(lerp(-.4, -.8, k), lerp(1.2, 1.1, k), lerp(6.8, 5.8, k)); cam.lookAt(lerp(-.6, -.9, k), lerp(1.8, 1.6, k), -.2);
  return { focus: cam.position.distanceTo(new THREE.Vector3(-1, 1, .3)) };
}
async function shotRadar(t) { drawRadar(rad.c, t, true); rad.t.needsUpdate = true; return { focus: 1 }; }
async function shotNup(t) {
  const { cam, mc, mt, agente } = nup; drawRadar(mc, t + 3, false); mt.needsUpdate = true;
  const k = ease(seg(t, 0, 3.6));
  cam.position.set(lerp(2.6, 2.0, k), lerp(2.0, 1.9, k), lerp(5.0, 4.0, k)); cam.lookAt(.1, 1.7, -1.6);
  const lean = ease(seg(t, .3, 2.4));
  await agente.draw({ view: 'side', expr: t > 2.2 ? 'focado' : 'neutro', pose: { lean: 4 + lean * 10, arms: [[30, 70], [lerp(-10, 35, lean), lerp(0, -150, lean)]], hands: ['luva', lean > .6 ? 'punho' : 'luva'] } });
  return { focus: cam.position.distanceTo(agente.mesh.position) };
}

// ============================================================ render de um quadro
const capEl = document.getElementById('cap'), labsEl = document.getElementById('labs');
window.renderFrame = async (T) => {
  const sh = SHOTS.find(s => T >= s[0] && T < s[1]) || SHOTS[SHOTS.length - 1];
  const t = T - sh[0], sc = sh[2];
  grade.uniforms.flash.value = 0;
  const r = await sh[3](t);
  sc.dust && sc.dust.userData.up(T);
  rp.scene = sc.S; rp.camera = sc.cam; bokeh.scene = sc.S; bokeh.camera = sc.cam;
  bokeh.enabled = !sc.ortho;
  if (!sc.ortho) { bokeh.uniforms.focus.value = r.focus; bokeh.uniforms.aperture.value = sc.ap; bokeh.uniforms.nearClip.value = sc.cam.near; bokeh.uniforms.farClip.value = sc.cam.far; bokeh.uniforms.aspect.value = W / H; }
  [bloom.strength, bloom.radius, bloom.threshold] = sc.bloom;
  grade.uniforms.time.value = T;
  if (t < .08 && sh[0] > 0) grade.uniforms.flash.value += (.08 - t) * 1.2;   // flash curto no corte
  composer.render();
  const c = CAPS.find(c => T >= c[0] && T < c[1]);
  capEl.innerHTML = c ? c[2] : ''; const pop = c ? Math.min(1, (T - c[0]) / .12) : 1; capEl.style.transform = `scale(${(.9 + .1 * (1 - Math.pow(1 - pop, 3))).toFixed(3)})`;
  labsEl.innerHTML = LABS.filter(l => T >= l[0] && T < l[1]).map(l => `<div class="lab" style="left:${l[3]}px;top:${l[4]}px">${l[2]}</div>`).join('');
  return true;
};
window.ready = true;
