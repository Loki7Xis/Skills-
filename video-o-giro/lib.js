// Biblioteca do estilo: toon shading, contorno creme (rim), personagens articulados, efeitos.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const PI = Math.PI;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const tremor = (t, amp = 1, seed = 0) =>
  amp * (Math.sin(t * 43 + seed) * .5 + Math.sin(t * 71.3 + seed * 2.1) * .3 + Math.sin(t * 23.7 + seed * 3.7) * .45);
export function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------- materiais ----------
// sombreamento macio (quase chapado), como nos originais: rampa curta e linear
const gradTex = (() => {
  const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 168, 168, 168, 255, 218, 218, 218, 255, 255, 255, 255, 255]), 4, 1);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
export function toon(color, o = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...o }); }
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export const glowMat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
// textura de tecido (trama fina) para roupas
export const fabricTex = (() => { let t; return () => t ||= canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); const r = rng(77);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = 225 + r() * 30 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); }
  g.globalAlpha = .08; g.strokeStyle = '#000'; for (let i = 0; i < w; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
}, [3, 3]); })();
export const cloth = (color, o = {}) => toon(color, { map: fabricTex(), ...o });

// contorno de duas cores: creme no lado da luz, marrom fino no lado da sombra
const olCache = {};
export const RIM = 0xf6dfae, DARK = 0x5a3f32;
export const RIMDIR = { value: new THREE.Vector3(-.5, .7, .5).normalize() };
export function outlineMat(color = RIM, t = 0.02, dark = DARK) {
  const k = color + '_' + t + '_' + dark;
  if (!olCache[k]) olCache[k] = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, d: { value: new THREE.Color(dark) }, t: { value: t }, L: RIMDIR },
    vertexShader: `uniform float t; varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix)*normal);
      vec4 mv = modelViewMatrix*vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*t; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; uniform vec3 d; uniform vec3 L; varying vec3 vN;
      void main(){ float k = smoothstep(-.12, .35, dot(normalize(vN), L)); gl_FragColor = vec4(mix(d, c, k), 1.0); }`,
    side: THREE.BackSide,
  });
  return olCache[k];
}


export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, typeof mat === 'number' ? toon(mat) : mat);
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale !== undefined) Array.isArray(o.scale) ? m.scale.set(...o.scale) : m.scale.setScalar(o.scale);
  m.castShadow = o.shadow !== false; m.receiveShadow = true;
  if (o.ol) { const l = new THREE.Mesh(geo, outlineMat(o.olc ?? RIM, o.olt ?? 0.02, o.old ?? DARK)); l.castShadow = false; l.receiveShadow = false; m.add(l); }
  if (o.parent) o.parent.add(m);
  return m;
}
export const group = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };

// ---------- texturas de canvas ----------
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.canvas = c; return t;
}
export const glowTex = (() => { let t; return () => t ||= canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w); }); })();
export const discTex = (() => { let t; return () => t ||= canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 40, 64, 64, 62);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.8, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); }); })();
export function gradientBg(stops, w = 64, h = 512, radial = false) {
  return canvasTex(w, h, (g) => {
    const gr = radial ? g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, h * .7) : g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
export function woodTex(base = '#9b6a3e', line = 'rgba(70,40,20,.35)', rep = [2, 2]) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(7);
    for (let i = 0; i < 60; i++) { g.strokeStyle = line; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * h;
      g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 6); g.stroke(); }
  }, rep);
}
export function tileTex(base, line, n = 6, rep = [4, 4]) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(3); const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(0,0,0,${r() * .08})`; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = line; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, rep);
}
export function textTex(text, { w = 512, h = 160, bg = '#f4e6c8', fg = '#3a2214', font = '900 96px RC', border = '#3a2214' } = {}) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}

// ---------- engrenagem ----------
export function gearGeo(teeth = 12, ro = 1, ri = .82, depth = .2, hole = .3) {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 4; i++) {
    const a = i / (teeth * 4) * Math.PI * 2, r = (i % 4 < 2) ? ro : ri;
    i === 0 ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const hp = new THREE.Path(); hp.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(hp);
  for (let k = 0; k < 4; k++) { const p = new THREE.Path(); const a = k * Math.PI / 2 + .4;
    p.absarc(Math.cos(a) * (ri + hole) / 2, Math.sin(a) * (ri + hole) / 2, (ri - hole) * .28, 0, Math.PI * 2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: depth * .15, bevelThickness: depth * .15, bevelSegments: 2 });
  g.center(); return g;
}

// ---------- personagem (modelo 3D + rosto PINTADO em textura, como nos originais) ----------
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18);
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const css = (hex) => '#' + new THREE.Color(hex).getHexString();
// faixa da esfera da cabeça que recebe a pintura do rosto
const HR = .3, FP = { phiL: 2.0, thS: Math.PI * .24, thL: Math.PI * .66 }, FS = 512;
function faceUV(x, y) {   // posição no rosto (unidades da cabeça) -> pixel no canvas
  const th = Math.acos(y / HR), ph = Math.asin(clamp(x / (HR * Math.sin(th)), -1, 1));
  return [(ph / FP.phiL + .5) * FS, ((th - FP.thS) / FP.thL) * FS];
}
const PXX = FS / (HR * FP.phiL), PXY = FS / (HR * FP.thL);   // px por unidade (aprox. no centro)
const faceCache = {};
function faceTex(C, f) {
  const key = JSON.stringify([C.brow, C.longBrows, C.beard, C.blush, f]);
  if (faceCache[key]) return faceCache[key];
  const t = canvasTex(FS, FS, (g) => {
    g.lineCap = g.lineJoin = 'round';
    const eyes = f.eyes ?? C.eyes ?? 'dot', look = f.look ?? 0, lookY = f.lookY ?? 0;
    // barba (pintada, com traços)
    if (C.beard) { const r = rng(5); g.fillStyle = css(C.beard); g.globalAlpha = .3; g.beginPath();
      const pts = []; for (let i = 0; i <= 24; i++) { const a = -1 + i / 12; pts.push(faceUV(a * .26, -.07 - Math.cos(a * 1.2) * .02)); }
      for (let i = 24; i >= 0; i--) { const a = -1 + i / 12; pts.push(faceUV(a * .25, -.24 + Math.abs(a) ** 2 * .1)); }
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
      g.globalAlpha = .28; g.strokeStyle = css(shade(C.beard, .7)); g.lineWidth = 3;
      for (let i = 0; i < 70; i++) { const x = (r() - .5) * .44, y = -.08 - r() * .16; const [px, py] = faceUV(x, y); g.beginPath(); g.moveTo(px, py); g.lineTo(px + (r() - .5) * 6, py + 12); g.stroke(); }
      g.globalAlpha = 1; }
    if (C.blush) [-1, 1].forEach(s => { const [x, y] = faceUV(s * .17, -.05); const gr = g.createRadialGradient(x, y, 0, x, y, 40); gr.addColorStop(0, 'rgba(240,120,110,.35)'); gr.addColorStop(1, 'rgba(240,120,110,0)'); g.fillStyle = gr; g.fillRect(x - 40, y - 40, 80, 80); });
    // olhos
    [-1, 1].forEach(s => { const [x, y] = faceUV(s * .102, .025);
      if (eyes === 'big') { g.fillStyle = '#f7f4ee'; g.strokeStyle = '#6e625a'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, .07 * PXX, .072 * PXY, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look * 14, y + lookY * 14, .028 * PXX, .03 * PXY, 0, 0, 7); g.fill(); }
      else if (eyes === 'closed') { g.strokeStyle = '#2a1c14'; g.lineWidth = 8; g.beginPath(); g.arc(x, y - 6, 22, .25 * PI, .75 * PI); g.stroke(); }
      else if (eyes === 'squint') { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look * 8, y + 3, 15, 7, 0, 0, 7); g.fill();
        g.strokeStyle = '#2a1c14'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 26, y - 4); g.quadraticCurveTo(x, y - 12, x + 26, y - 4); g.stroke(); }
      else if (eyes === 'tired') { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x, y + 6, 15, 16, 0, 0, 7); g.fill();
        g.strokeStyle = '#2a1c14'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 28, y - 2); g.lineTo(x + 28, y - 2); g.stroke(); }
      else { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look * 10, y + lookY * 10, 15, 20, 0, 0, 7); g.fill(); } });
    // sobrancelhas: traço grosso afinando nas pontas
    const b = f.brows ?? 'neutral';
    [-1, 1].forEach(s => { let rz = 0, dy = 0; if (b === 'angry') rz = s * .45; if (b === 'sad') rz = -s * .38; if (b === 'up') dy = -22; if (b === 'oneup' && s > 0) { dy = -30; rz = -.2; }
      if (C.longBrows) rz -= s * .35;
      const [x, y] = faceUV(s * .108, .135); const L = C.longBrows ? 70 : 52;
      g.save(); g.translate(x, y + dy); g.rotate(rz); g.fillStyle = css(C.brow); g.beginPath();
      g.moveTo(-L, 4); g.quadraticCurveTo(0, -18, L, 4); g.quadraticCurveTo(0, C.longBrows ? 14 : 8, -L, 4); g.fill(); g.restore(); });
    // nariz
    { const [x, y] = faceUV(0, -.035); g.strokeStyle = 'rgba(170,95,60,.75)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 9, .2 * PI, .9 * PI); g.stroke(); }
    // boca
    const mo = f.mouth ?? 'line', [mx, my] = faceUV(0, -.118), sz = f.mouthSize ?? 1;
    g.strokeStyle = '#4a2018'; g.lineWidth = 7;
    if (mo === 'line') { g.beginPath(); g.moveTo(mx - 24, my); g.quadraticCurveTo(mx, my + 3, mx + 24, my); g.stroke(); }
    if (mo === 'smile') { g.beginPath(); g.moveTo(mx - 38, my - 10); g.quadraticCurveTo(mx, my + 26, mx + 38, my - 10); g.stroke(); }
    if (mo === 'grin') { g.fillStyle = '#4a1822'; g.beginPath(); g.moveTo(mx - 40, my - 10); g.quadraticCurveTo(mx, my + 44, mx + 40, my - 10); g.closePath(); g.fill(); g.stroke(); }
    if (mo === 'sad') { g.beginPath(); g.moveTo(mx - 30, my + 10); g.quadraticCurveTo(mx, my - 16, mx + 30, my + 10); g.stroke(); }
    if (mo === 'o') { g.fillStyle = '#4a1822'; g.beginPath(); g.ellipse(mx, my + 6, 28 * sz, 40 * sz, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = '#e57c8c'; g.beginPath(); g.ellipse(mx, my + 6 + 34 * sz, 26 * sz, 22 * sz, 0, 0, 7); g.fill(); g.restore();
      g.lineWidth = 5; g.strokeStyle = '#2e1014'; g.beginPath(); g.ellipse(mx, my + 6, 28 * sz, 40 * sz, 0, 0, 7); g.stroke(); }
  });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return faceCache[key] = t;
}
function hand(parent, sk, OL) {
  const h = group(parent, [0, 0, 0]);
  mesh(new THREE.SphereGeometry(.066, 18, 14), sk, { pos: [0, -.055, 0], scale: [.62, 1, 1], parent: h, ...OL });
  [-.034, -.012, .012, .034].forEach((z, i) => mesh(cap(.018, .045 - Math.abs(i - 1.5) * .008), sk, { pos: [0, -.12 + Math.abs(i - 1.5) * .004, z], rot: [z * 2.2, 0, 0], parent: h, ...OL }));
  mesh(cap(.02, .045), sk, { pos: [0, -.05, .066], rot: [.9, 0, 0], parent: h, ...OL });
  return h;
}
export function makeHuman(o = {}) {
  const C = { skin: 0xf7c193, shirt: 0xdedede, pants: 0x3a4a6b, shoes: 0x4a3226, hair: 0x4a2c1a, sleeve: null, brow: 0x3a2416, ...o };
  const OL = { ol: true, olc: C.olc ?? RIM, olt: C.olt ?? 0.009 };
  const sk = toon(C.skin), shirt = cloth(C.shirt), sleeveM = cloth(C.sleeve ?? C.shirt), pantsM = cloth(C.pants);
  const g = new THREE.Group(); const H = { g, C };
  const hips = group(g, [0, .95, 0]); H.hips = hips;
  const spine = group(hips); H.spine = spine;
  // tronco: caixa arredondada (frente reta, cantos macios)
  mesh(new RoundedBoxGeometry(.5, .7, .3, 5, .11), shirt, { pos: [0, .3, 0], parent: spine, ...OL });
  mesh(new RoundedBoxGeometry(.51, .07, .31, 3, .03), cloth(shade(C.shirt, .85)), { pos: [0, -.02, 0], parent: spine });
  if (C.vest) { mesh(new RoundedBoxGeometry(.2, .66, .32, 4, .05), cloth(C.vest), { pos: [-.155, .29, 0], parent: spine, ...OL });
    mesh(new RoundedBoxGeometry(.2, .66, .32, 4, .05), cloth(C.vest), { pos: [.155, .29, 0], parent: spine, ...OL });
    mesh(new RoundedBoxGeometry(.5, .66, .12, 4, .05), cloth(C.vest), { pos: [0, .29, -.1], parent: spine }); }
  if (C.skirt) mesh(new THREE.CylinderGeometry(.27, .36, .55, 28), cloth(C.skirt), { pos: [0, -.14, 0], scale: [1, 1, .72], parent: spine, ...OL });
  if (C.apron) mesh(new RoundedBoxGeometry(.4, .58, .03, 2, .012), cloth(C.apron), { pos: [0, .24, .16], parent: spine, ...OL, olt: .005 });
  if (C.belt) { mesh(new RoundedBoxGeometry(.52, .06, .32, 2, .02), toon(C.belt), { pos: [0, .03, 0], parent: spine }); mesh(new THREE.BoxGeometry(.07, .06, .02), toon(0xd9b25a), { pos: [0, .03, .162], parent: spine }); }
  if (C.loupe) { mesh(new THREE.TorusGeometry(.045, .011, 8, 20), toon(0xd9b25a), { pos: [.08, .4, .16], parent: spine });
    mesh(new THREE.CircleGeometry(.04, 20), basic(0xcfeeff), { pos: [.08, .4, .164], parent: spine, shadow: false });
    mesh(new THREE.CylinderGeometry(.004, .004, .3, 4), basic(0x3a2a1c), { pos: [.05, .54, .15], rot: [0, 0, .25], parent: spine, shadow: false }); }
  // pescoço + gola
  mesh(new THREE.CylinderGeometry(.06, .066, .16, 16), sk, { pos: [0, .7, 0], parent: spine });
  mesh(new THREE.TorusGeometry(.085, .026, 10, 24), cloth(C.collar ?? shade(C.shirt, 1.08)), { pos: [0, .655, 0], rot: [PI / 2, 0, 0], scale: [1.15, 1, 1], parent: spine, ...OL, olt: .005 });
  // cabeça: esfera + casca com o rosto pintado
  const neck = group(spine, [0, .72, 0]); H.neck = neck;
  const head = group(neck, [0, .31, 0]); H.head = head;
  mesh(new THREE.SphereGeometry(HR, 48, 36), sk, { parent: head, ...OL });
  H.faceMat = toon(0xffffff, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fs = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.004, 48, 36, PI / 2 - FP.phiL / 2, FP.phiL, FP.thS, FP.thL), H.faceMat);
  // SphereGeometry: x=-cos(phi)·sinθ, z=sin(phi)·sinθ -> centro da faixa em +z, u crescente = +x (correto para quem olha de frente)
  fs.renderOrder = 2; head.add(fs);
  [-1, 1].forEach(s => mesh(new THREE.SphereGeometry(.065, 16, 12), sk, { pos: [s * .292, -.02, -.01], scale: [.38, .85, .7], parent: head, ...OL, olt: .005 }));
  H.face = { eyes: [-1, 1].map(s => { const x = s * .102, y = .025; const pup = group(head, [x, y, Math.sqrt(HR * HR - x * x - y * y)]); return { pup }; }) };
  // cabelo em lóbulos volumosos
  if (C.hairStyle !== 'bald') {
    const hm = toon(C.hair); const tilt = -.32;
    mesh(new THREE.SphereGeometry(HR * 1.045, 36, 18, 0, PI * 2, 0, PI * .42), hm, { rot: [tilt, 0, 0], parent: head, ...OL });
    if (C.hairStyle === 'curly') { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)); const r = rng(11);
      for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, th = PI * .36; const d = new THREE.Vector3(Math.sin(th) * Math.cos(a), Math.cos(th), Math.sin(th) * Math.sin(a)).applyQuaternion(q);
        mesh(new THREE.SphereGeometry(.085 + r() * .02, 16, 12), hm, { pos: d.multiplyScalar(.3).toArray(), parent: head, ...OL, olt: .006 }); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + .3; mesh(new THREE.SphereGeometry(.1, 16, 12), hm, { pos: [Math.cos(a) * .15, .26, Math.sin(a) * .15 - .04], scale: [1, .7, 1], parent: head, ...OL, olt: .006 }); }
      mesh(new THREE.SphereGeometry(.12, 16, 12), hm, { pos: [0, .3, -.03], scale: [1, .6, 1], parent: head }); }
    if (C.longHair) mesh(new THREE.SphereGeometry(HR * 1.03, 24, 14, 0, PI * 2, PI * .4, PI * .32), hm, { pos: [0, 0, -.03], rot: [-.5, 0, 0], parent: head });
  }
  if (C.sideHair) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(.06, 12, 10), toon(C.sideHair), { pos: [s * .27, .06 - k * .06, -.08 - k * .03], parent: head, ...OL, olt: .006 }); });
  if (C.scarf) mesh(new THREE.CylinderGeometry(.308, .3, .2, 32, 1, true), cloth(C.scarf, { side: THREE.DoubleSide }), { pos: [0, -.1, 0], parent: head, ...OL });
  if (C.hood) mesh(new THREE.SphereGeometry(.338, 32, 18, 0, PI * 2, 0, PI * .5), cloth(C.hood, { side: THREE.DoubleSide }), { pos: [0, .01, -.04], rot: [-.35, 0, 0], parent: head, ...OL });
  // braços
  const arm = (s) => {
    const sh = group(spine, [s * .3, .55, 0]);
    mesh(new THREE.SphereGeometry(.09, 16, 12), C.longSleeve || C.sleeve !== null || true ? sleeveM : sk, { parent: sh });
    if (C.longSleeve) mesh(cap(.082, .3), sleeveM, { pos: [0, -.2, 0], parent: sh, ...OL });
    else { mesh(cap(.062, .3), sk, { pos: [0, -.21, 0], parent: sh, ...OL }); mesh(cap(.09, .13), sleeveM, { pos: [0, -.08, 0], parent: sh, ...OL }); }
    const el = group(sh, [0, -.42, 0]);
    mesh(cap(C.longSleeve ? .076 : .058, .27), C.longSleeve ? sleeveM : sk, { pos: [0, -.18, 0], parent: el, ...OL });
    if (C.longSleeve) mesh(new THREE.CylinderGeometry(.082, .086, .05, 18), cloth(shade(C.sleeve ?? C.shirt, .85)), { pos: [0, -.33, 0], parent: el });
    const wr = group(el, [0, -.37, 0]); hand(wr, sk, OL);
    const tip = group(wr, [0, -.17, .02]);
    return { sh, el, wr, tip };
  };
  const L = arm(1), R = arm(-1);
  Object.assign(H, { lsh: L.sh, lel: L.el, lwr: L.wr, ltip: L.tip, rsh: R.sh, rel: R.el, rwr: R.wr, rtip: R.tip });
  // pernas: calças retas e largas, botas grandes arredondadas
  const leg = (s) => {
    const hp = group(hips, [s * .125, 0, 0]);
    mesh(cap(.088, .32), pantsM, { pos: [0, -.22, 0], parent: hp, ...OL });
    const kn = group(hp, [0, -.46, 0]);
    mesh(cap(.084, .28), C.shorts ? sk : pantsM, { pos: [0, -.19, 0], parent: kn, ...OL });
    mesh(new RoundedBoxGeometry(.17, .12, .3, 4, .055), toon(C.shoes), { pos: [0, -.44, .05], parent: kn, ...OL });
    return { hp, kn };
  };
  const LL = leg(1), RL = leg(-1);
  Object.assign(H, { lhip: LL.hp, lkn: LL.kn, rhip: RL.hp, rkn: RL.kn });
  if (C.scale) g.scale.set(...(Array.isArray(C.scale) ? C.scale : [C.scale, C.scale, C.scale]));
  g.traverse(m => { if (m.isMesh) m.receiveShadow = false; });
  face(H, {});
  return H;
}


const R3 = (o, v) => o.rotation.set(v?.[0] || 0, v?.[1] || 0, v?.[2] || 0);
export function pose(H, p = {}) {
  R3(H.spine, p.spine); R3(H.neck, p.head); R3(H.lsh, p.lsh ?? [0, 0, .08]); R3(H.rsh, p.rsh ?? [0, 0, -.08]);
  R3(H.lel, p.lel ?? [-.1, 0, 0]); R3(H.rel, p.rel ?? [-.1, 0, 0]); R3(H.lwr, p.lwr); R3(H.rwr, p.rwr);
  R3(H.lhip, p.lhip); R3(H.rhip, p.rhip); R3(H.lkn, p.lkn); R3(H.rkn, p.rkn);
  H.hips.position.y = p.hy ?? .95; H.hips.position.z = p.hz ?? 0;
}
export function face(H, f = {}) {
  const t = faceTex(H.C, { eyes: f.eyes ?? H.C.eyes ?? 'dot', brows: f.brows ?? 'neutral', mouth: f.mouth ?? 'line', look: f.look ?? 0, lookY: f.lookY ?? 0, mouthSize: f.mouthSize ?? 1 });
  if (H.faceMat.map !== t) { H.faceMat.map = t; H.faceMat.needsUpdate = true; }
}

export function walkPose(t, sp = 1, amp = .5, extra = {}) {
  const ph = t * sp * 6.2, s = Math.sin(ph);
  return { lhip: [-s * amp, 0, 0], rhip: [s * amp, 0, 0], lkn: [Math.max(0, -Math.cos(ph)) * amp * 1.3, 0, 0], rkn: [Math.max(0, Math.cos(ph)) * amp * 1.3, 0, 0],
    lsh: [s * amp * .8, 0, .08], rsh: [-s * amp * .8, 0, -.08], lel: [-.3, 0, 0], rel: [-.3, 0, 0], hy: .95 - Math.abs(Math.sin(ph)) * .02 + .02, ...extra };
}
export const SIT_CROSS = { hy: .32, lhip: [-1.45, 0, .75], rhip: [-1.45, 0, -.75], lkn: [2.35, 0, -.2], rkn: [2.35, 0, .2] };

// ---------- pedra e espiral dourada (assinatura do poder) ----------
export function makeStone(r = .06) {
  const tex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#a19d94'; g.fillRect(0, 0, w, h); const q = rng(5);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${q() > .5 ? '60,55,50' : '230,225,215'},${.25 + q() * .3})`; g.beginPath(); g.arc(q() * w, q() * h, 2 + q() * 5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(70,62,55,.55)'; g.fillRect(0, h * .45, w, h * .1); });
  const g = new THREE.Group();
  g.ball = mesh(new THREE.SphereGeometry(r, 24, 16), toon(0xffffff, { map: tex }), { parent: g, ol: true, olt: r * .14 });
  return g;
}
export function makeSpiral(R = .25, turns = 2.6, tube = .006) {
  class C extends THREE.Curve { getPoint(s, t = new THREE.Vector3()) {
    const a = s * turns * Math.PI * 2, r = R * Math.exp((s - 1) * 1.7); return t.set(r * Math.cos(a), (s - .5) * R * .3, r * Math.sin(a)); } }
  const mat = glowMat(0xffc84a, { opacity: 1 }), g = new THREE.Group();
  for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.TubeGeometry(new C(), 160, tube, 6, false), mat); m.rotation.y = i * Math.PI; g.add(m); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb830, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(R * 1.4); g.add(glow);
  g.set = (op, rot) => { mat.opacity = op; glow.material.opacity = op * .7; g.rotation.y = -rot; g.visible = op > .01; };
  return g;
}

// ---------- partículas determinísticas ----------
export function makeParticles({ n = 200, size = .05, color = 0xffffff, tex = null, box = [10, 10, 10], vel = [0, -1, 0], wob = 0, opacity = 1, add = false, seed = 1 }) {
  const r = rng(seed), base = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { base[i * 3] = r() * box[0]; base[i * 3 + 1] = r() * box[1]; base[i * 3 + 2] = r() * box[2]; ph[i] = r() * 6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({ size, color, map: tex ?? discTex(), transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const P = new THREE.Points(geo, mat); P.frustumCulled = false;
  P.update = (t, c = [0, 0, 0]) => { const a = geo.attributes.position.array;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      let v = base[i * 3 + k] + vel[k] * t + (k !== 1 ? Math.sin(t * 1.3 + ph[i] + k) * wob : 0);
      v = ((v % box[k]) + box[k]) % box[k]; a[i * 3 + k] = c[k] + v - box[k] / 2; }
    geo.attributes.position.needsUpdate = true; };
  return P;
}
