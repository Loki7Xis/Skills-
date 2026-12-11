// @menteoculta — Ep 1 "O Motoboy" — prévia (~32 s) com o personagem novo e São Paulo em 3D cartoon.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { DAVI, pessoa, PELES, andar, marcha, abaixar, UNIT } from './boneco.mjs';
import { rnd, pick, ctex, grain, mat, put, rbox, predio, silhuetas, rua, poste, fios, arvore, semaforo, orelhao, lixeira, pontoOnibus, carro, taxi, onibus, moto, Boneco, populacao } from './cidade.mjs';

await document.fonts.load('800 64px RC');
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
document.body.prepend(renderer.domElement);
RectAreaLightUniformsLib.init();

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm2 = x => x * x * (3 - 2 * x);
const ease = x => x * x * (3 - 2 * x), lerp = (a, b, x) => a + (b - a) * x;
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
const mesh = (g, m, cast = true, recv = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = recv; return x; };
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const sph = (r, m, s = 24) => mesh(new THREE.SphereGeometry(r, s, s / 2), m);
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

function QUARTO() {
  const S = new THREE.Scene(); S.background = new THREE.Color('#1a1d26');
  const add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = o.cast !== false; me.receiveShadow = true; if (o.rot) me.rotation.set(...o.rot); (o.parent || S).add(me); return me; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
// ------------------------------------------------------------ dimensões
const X0 = -1.5, X1 = 1.5, ZB = -2.2, ZF = 3.8, HT = 2.7;
const WIN = { x0: -.95, x1: .2, y0: .85, y1: 2.2 };

// ------------------------------------------------------------ texturas
const wallT = ctex(512, 512, g => { g.fillStyle = '#A9B9C6'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(70,80,100,${rnd() * .04})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 30 + rnd() * 80, 0, 7); g.fill(); } grain(g, 512, 512, 6000, .05); }, [3, 2]);
const floorT = ctex(1024, 1024, g => {
  const pw = 128; for (let x = 0; x < 1024; x += pw) { let y = -rnd() * 600; while (y < 1024) { const L = 380 + rnd() * 420, v = rnd();
    g.fillStyle = `hsl(${26 + v * 6},${42 + v * 10}%,${36 + v * 10}%)`; g.fillRect(x, y, pw, L);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(60,30,12,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const gx = x + 8 + rnd() * (pw - 16); g.moveTo(gx, y); g.bezierCurveTo(gx + rnd() * 10 - 5, y + L * .3, gx + rnd() * 10 - 5, y + L * .6, gx + rnd() * 6 - 3, y + L); g.stroke(); }
    g.fillStyle = 'rgba(40,20,8,.55)'; g.fillRect(x, y, pw, 3); y += L; } g.fillStyle = 'rgba(40,20,8,.6)'; g.fillRect(x, 0, 3, 1024); }
  grain(g, 1024, 1024, 12000, .05); }, [2.4, 4.8]);
const skyT = ctex(1024, 1024, g => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#7fb0e0'); gr.addColorStop(.55, '#cfe1ef'); gr.addColorStop(.75, '#f7e2bd'); gr.addColorStop(1, '#f2d6a8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  const sg = g.createRadialGradient(220, 260, 10, 220, 260, 420); sg.addColorStop(0, 'rgba(255,250,235,1)'); sg.addColorStop(.25, 'rgba(255,236,200,.6)'); sg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = sg; g.fillRect(0, 0, 1024, 1024);
  const layer = (n, base, hmin, hmax, col, haze) => { let x = -20; while (x < 1044) { const w = 40 + rnd() * 90, h = hmin + rnd() * (hmax - hmin); g.fillStyle = col; g.fillRect(x, base - h, w, h + 400);
    g.fillStyle = `rgba(255,240,210,${haze})`; for (let yy = base - h + 10; yy < base - 10; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (rnd() > .45) g.fillRect(xx, yy, 6, 8); x += w + rnd() * 8; } };
  layer(0, 860, 120, 330, '#b9c3cf', .25); layer(0, 900, 80, 260, '#97a6b8', .3); layer(0, 960, 60, 200, '#738599', .35);
  g.fillStyle = '#4f6a4a'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(rnd() * 1024, 990 + rnd() * 30, 30 + rnd() * 40, 0, 7); g.fill(); }
});

// ------------------------------------------------------------ arquitetura
const wallM = mat('#ffffff', { map: wallT, roughness: .92 });
const ceilM = mat('#e9e5dc', { roughness: .95 });
const trimM = mat('#f3f1ec', { roughness: .6 });
const floorM = mat('#ffffff', { map: floorT, roughness: .42 });
add(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), floorM, 0, 0, (ZB + ZF) / 2, { rot: [-Math.PI / 2, 0, 0], cast: false });
add(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), ceilM, 0, HT, (ZB + ZF) / 2, { rot: [Math.PI / 2, 0, 0] });
add(box(.1, HT, ZF - ZB), wallM, X0 - .05, HT / 2, (ZB + ZF) / 2);
add(box(.1, HT, ZF - ZB), wallM, X1 + .05, HT / 2, (ZB + ZF) / 2);
const bw = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, .14), wallM, (x0 + x1) / 2, (y0 + y1) / 2, ZB - .07);
bw(X0, WIN.x0, 0, HT); bw(WIN.x1, X1, 0, HT); bw(WIN.x0, WIN.x1, 0, WIN.y0); bw(WIN.x0, WIN.x1, WIN.y1, HT);
// rodapé
add(box(X1 - X0, .09, .02), trimM, 0, .045, ZB + .01); add(box(.02, .09, ZF - ZB), trimM, X0 + .01, .045, (ZB + ZF) / 2); add(box(.02, .09, ZF - ZB), trimM, X1 - .01, .045, (ZB + ZF) / 2);
// janela: batente, travessas, peitoril
const wx = (WIN.x0 + WIN.x1) / 2, wy = (WIN.y0 + WIN.y1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
const frameM = mat('#f4f2ee', { roughness: .5 });
add(box(ww, .05, .16), frameM, wx, WIN.y0 + .025, ZB - .06); add(box(ww, .05, .16), frameM, wx, WIN.y1 - .025, ZB - .06);
add(box(.05, wh, .16), frameM, WIN.x0 + .025, wy, ZB - .06); add(box(.05, wh, .16), frameM, WIN.x1 - .025, wy, ZB - .06);
add(box(.035, wh, .05), frameM, wx, wy, ZB - .09); add(box(ww, .035, .05), frameM, wx, WIN.y0 + wh * .62, ZB - .09);
add(rbox(ww + .16, .04, .16, .01), frameM, wx, WIN.y0 - .01, ZB + .04);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ color: '#cfe3f5', transparent: true, opacity: .06, roughness: .05, depthWrite: false })); glass.position.set(wx, wy, ZB - .1); S.add(glass);
const out = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false, color: new THREE.Color(1.9, 1.85, 1.75) })); out.position.set(wx - .4, 2.0, -7.5); S.add(out);
// cortinas (tecido com dobras, translúcido quando contra a luz)
const curT = ctex(256, 64, g => { for (let x = 0; x < 256; x++) { const v = .82 + .18 * Math.sin(x / 256 * Math.PI * 12); g.fillStyle = `rgb(${Math.round(236 * v)},${Math.round(222 * v)},${Math.round(196 * v)})`; g.fillRect(x, 0, 1, 64); } });
const curM = mat('#ffffff', { map: curT, roughness: .95, emissive: new THREE.Color('#ffcf8f'), emissiveIntensity: .18, side: THREE.DoubleSide });
for (const [x, w] of [[WIN.x0 - .12, .34], [WIN.x1 + .12, .3]]) { const g = new THREE.PlaneGeometry(w, 2.3, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * Math.PI * 6) * .025); g.computeVertexNormals(); add(g, curM, x, 1.27, ZB + .1); }
add(new THREE.CylinderGeometry(.012, .012, ww + .7, 8), mat('#3a3a3a', { roughness: .4, metalness: .6 }), wx, 2.42, ZB + .1, { rot: [0, 0, Math.PI / 2] });
// plafon
add(new THREE.CylinderGeometry(.18, .2, .05, 32), mat('#f6f4ef', { emissive: '#fff5e6', emissiveIntensity: .05 }), .1, HT - .025, .2);
// interruptor e tomada
add(rbox(.07, .11, .015, .005), trimM, X1 - .005, 1.15, 1.6, { rot: [0, Math.PI / 2, 0] });
add(rbox(.07, .07, .015, .005), trimM, -.2, .3, ZB + .008);

// ------------------------------------------------------------ móveis e objetos
const wood = mat('#8a5a35', { roughness: .7 }), woodL = mat('#b68457', { roughness: .7 }), white = mat('#f0ede6', { roughness: .8 });
// cama (parede direita)
const bed = new THREE.Group(); S.add(bed);
add(rbox(.98, .26, 2.0, .03), wood, 1.0, .18, -1.2, { parent: bed });
add(rbox(.94, .2, 1.94, .08), mat('#eef0f3'), 1.0, .4, -1.2, { parent: bed });
add(rbox(1.0, .85, .06, .03), wood, 1.0, .5, ZB + .04, { parent: bed });
add(rbox(.6, .14, .34, .07), mat('#f7f5f0'), 1.0, .55, -1.95, { parent: bed });
const blT = ctex(256, 256, g => { g.fillStyle = '#d99a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c5832a'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, 256, 14); grain(g, 256, 256, 2000, .08); });
const blM = mat('#ffffff', { map: blT, roughness: .95 });
{ const g = new THREE.PlaneGeometry(1.02, 1.3, 30, 30); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .05 * Math.sin(x * 9 + y * 4) * Math.cos(y * 7) + .03 * Math.sin(y * 13)); } g.computeVertexNormals();
  const m = add(g, blM, 1.0, .52, -.85, { rot: [-Math.PI / 2, 0, .08] });
 }
add(rbox(.12, .02, .24, .01), mat('#1b1d22', { roughness: .3 }), .82, .515, -1.45, { rot: [0, .4, 0] });   // celular
// criado-mudo + abajur
add(rbox(.34, .5, .36, .02), woodL, .28, .25, ZB + .2);
add(rbox(.3, .02, .01, .005), wood, .28, .33, ZB + .385);
add(new THREE.CylinderGeometry(.06, .08, .05, 20), mat('#2c2f36'), .24, .525, ZB + .2);
add(new THREE.CylinderGeometry(.012, .012, .26, 8), mat('#2c2f36'), .24, .66, ZB + .2);
add(new THREE.CylinderGeometry(.08, .13, .16, 24, 1, true), mat('#f2e6cf', { side: THREE.DoubleSide, emissive: '#ffd9a0', emissiveIntensity: .25 }), .24, .82, ZB + .2);
add(new THREE.CylinderGeometry(.04, .035, .1, 16), mat('#c9452f'), .38, .55, ZB + .15);   // caneca
// prateleira + livros + planta
add(rbox(.9, .03, .22, .008), woodL, .78, 1.58, ZB + .11);
const bookC = ['#c9452f', '#2f5d8a', '#e0b341', '#3f7a5a', '#7a4e8a', '#e9e2d0', '#2a2c33', '#d0723a'];
let bx = .38; for (let i = 0; i < 11; i++) { const h = .17 + rnd() * .09, w = .025 + rnd() * .025; const b = add(box(w, h, .16), mat(bookC[i % 8], { roughness: .75 }), bx + w / 2, 1.595 + h / 2, ZB + .11); if (i === 10) b.rotation.z = -.25; bx += w + .003; }
add(new THREE.CylinderGeometry(.06, .05, .09, 16), mat('#b8643c'), 1.08, 1.64, ZB + .11);
for (let i = 0; i < 7; i++) { const l = add(new THREE.SphereGeometry(.05, 10, 8), mat('#4d8a4a', { roughness: .8 }), 1.08 + Math.cos(i) * .05, 1.72 + rnd() * .06, ZB + .11 + Math.sin(i) * .04); l.scale.set(1, 1.4, .6); l.rotation.z = (rnd() - .5); }
add(rbox(.1, .14, .09, .015), mat('#22252c', { roughness: .4 }), .93, 1.665, ZB + .11);
add(new THREE.CylinderGeometry(.03, .03, .005, 20), mat('#3a3d46'), .93, 1.68, ZB + .157, { rot: [Math.PI / 2, 0, 0] });
// pôsteres (arte original)
const posterA = ctex(300, 420, g => { const gr = g.createLinearGradient(0, 0, 0, 420); gr.addColorStop(0, '#f2a65a'); gr.addColorStop(.6, '#e0574a'); gr.addColorStop(1, '#3b2a55'); g.fillStyle = gr; g.fillRect(0, 0, 300, 420); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(150, 190, 70, 0, 7); g.fill(); g.fillStyle = '#2a1f3d'; for (let i = 0; i < 9; i++) { const h = 40 + rnd() * 110; g.fillRect(i * 34, 330 - h, 30, h + 100); } g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('ZONA LESTE', 150, 395); });
const posterB = ctex(300, 420, g => { g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, 300, 420); g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.beginPath(); g.arc(150, 180, 90, 0, 7); g.stroke(); g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(150, 110); g.lineTo(200, 250); g.lineTo(100, 250); g.closePath(); g.fill(); g.fillStyle = '#e8e3d8'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('VÁRZEA FC', 150, 340); g.font = '24px sans-serif'; g.fillText('DESDE 1987', 150, 380); });
const poster = (t, x, y, z, ry, w = .42) => { const m = add(new THREE.PlaneGeometry(w, w * 1.4), mat('#ffffff', { map: t, roughness: .6 }), x, y, z, { rot: [0, ry, 0], cast: false }); return m; };
poster(posterA, X1 - .012, 1.5, -1.0, -Math.PI / 2); poster(posterB, X1 - .012, 1.45, -.35, -Math.PI / 2, .36);
const calT = ctex(200, 260, g => { g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#c9452f'; g.fillRect(0, 0, 200, 50); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('JUNHO', 100, 36); g.fillStyle = '#555'; g.font = '16px sans-serif'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 22 + (i % 7) * 26, 80 + Math.floor(i / 7) * 34); });
poster(calT, -1.2, 1.35, ZB + .005, 0, .22);
// escrivaninha (parede esquerda) + ventilador + livros
add(rbox(.55, .04, 1.1, .01), woodL, X0 + .3, .75, -.85);
for (const z of [-1.35, -.35]) add(box(.04, .73, .5), woodL, X0 + .3 + .23, .365, z * 1 + (z < -1 ? .2 : -.2));
add(rbox(.32, .02, .24, .01), mat('#2b2e35', { roughness: .4 }), X0 + .3, .78, -1.05, { rot: [0, .3, 0] });
let by = .78; for (let i = 0; i < 4; i++) { const h = .04 + rnd() * .03; add(box(.22, h, .3), mat(bookC[(i + 3) % 8]), X0 + .28, by + h / 2, -.5, { rot: [0, rnd() * .3, 0] }); by += h; }
{ const fan = new THREE.Group(); fan.position.set(X0 + .3, .77, -1.45); S.add(fan); const fm = mat('#f1f1ef', { roughness: .4 });
  add(new THREE.CylinderGeometry(.11, .13, .04, 24), fm, 0, .02, 0, { parent: fan }); add(new THREE.CylinderGeometry(.015, .015, .3, 8), fm, 0, .18, 0, { parent: fan });
  const head = new THREE.Group(); head.position.set(0, .38, 0); head.rotation.y = .9; fan.add(head);
  add(new THREE.TorusGeometry(.17, .008, 8, 40), fm, 0, 0, .03, { parent: head }); add(new THREE.TorusGeometry(.17, .008, 8, 40), fm, 0, 0, -.03, { parent: head });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new THREE.CylinderGeometry(.003, .003, .34, 4), fm, 0, 0, .035, { parent: head, rot: [0, 0, a] }); }
  for (let i = 0; i < 3; i++) { const bl = add(new THREE.SphereGeometry(.07, 12, 8), mat('#5a8fc4', { transparent: true, opacity: .85, roughness: .3 }), Math.cos(i * 2.09) * .08, Math.sin(i * 2.09) * .08, 0, { parent: head }); bl.scale.set(1, .5, .12); bl.rotation.z = i * 2.09; }
  add(new THREE.CylinderGeometry(.05, .05, .1, 16), fm, 0, 0, -.07, { parent: head, rot: [Math.PI / 2, 0, 0] }); }
// cadeira com roupa
{ const c = new THREE.Group(); c.position.set(X0 + .75, 0, -.75); c.rotation.y = -1.2; S.add(c); const cm = mat('#30343c', { roughness: .6 });
  add(rbox(.42, .05, .42, .015), cm, 0, .46, 0, { parent: c }); add(rbox(.42, .45, .04, .015), cm, 0, .72, -.19, { parent: c });
  for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) add(new THREE.CylinderGeometry(.015, .015, .45, 8), cm, x, .225, z, { parent: c });
  add(rbox(.46, .2, .06, .03), mat('#3d6e5a', { roughness: .95 }), 0, .85, -.17, { parent: c, rot: [.15, 0, .05] }); }
// guarda-roupa (frente esquerda)
add(rbox(.58, 2.05, 1.2, .015), mat('#c9a77d', { roughness: .65 }), X0 + .3, 1.025, .9);
add(box(.005, 1.95, .005), mat('#7a5c3c'), X0 + .595, 1.03, .9);
for (const z of [.84, .96]) add(new THREE.CylinderGeometry(.008, .008, .16, 8), mat('#d8d8d8', { metalness: .8, roughness: .3 }), X0 + .61, 1.1, z);
// tapete redondo
const rugT = ctex(512, 512, g => { g.fillStyle = '#b85c3c'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); g.strokeStyle = '#e9c79a'; g.lineWidth = 14; for (const r of [200, 150]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } g.fillStyle = '#8f402a'; g.beginPath(); g.arc(256, 256, 80, 0, 7); g.fill(); grain(g, 512, 512, 9000, .12); });
add(new THREE.CircleGeometry(.85, 48), mat('#ffffff', { map: rugT, roughness: 1, transparent: true }), .2, .004, .25, { rot: [-Math.PI / 2, 0, 0], cast: false });
// mochila, tênis, bola
add(rbox(.32, .42, .18, .07), mat('#2f3f63', { roughness: .9 }), -.85, .21, -1.7, { rot: [-.1, .4, 0] });
add(rbox(.2, .14, .06, .03), mat('#253250', { roughness: .9 }), -.8, .14, -1.58, { rot: [-.1, .4, 0] });
for (const [x, z] of [[.62, -.05], [.75, .02]]) { add(rbox(.09, .07, .24, .03), mat('#e8e6e1', { roughness: .7 }), x, .045, z, { rot: [0, .5 + x, 0] }); add(rbox(.095, .02, .25, .008), mat('#c9452f'), x, .01, z, { rot: [0, .5 + x, 0] }); }
add(new THREE.SphereGeometry(.11, 24, 16), mat('#e9e9e9', { roughness: .6 }), X0 + .5, .11, -.35);

// ------------------------------------------------------------ luz
const SUN_C = new THREE.Color('#ffd49a');
const sun = new THREE.DirectionalLight(SUN_C, 4.2); sun.position.set(-2.4, 5.6, -9.5); sun.target.position.set(.3, 0, .6); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
S.add(new THREE.HemisphereLight('#b3c4e2', '#6a5442', 1.0));
const win = new THREE.RectAreaLight('#e2ecff', 9, ww, wh); win.position.set(wx, wy, ZB - .02); win.lookAt(wx, wy, 0); S.add(win);
const bounce = new THREE.PointLight('#ffbf80', 1.2, 0, 2); bounce.position.set(.6, 1.0, 1.4); S.add(bounce);
const bounce2 = new THREE.PointLight('#ffd7a8', .8, 0, 2); bounce2.position.set(.2, 2.4, .4); S.add(bounce2);

// feixe volumétrico (prisma da janela na direção do sol)
const sdir = new THREE.Vector3().subVectors(sun.target.position, sun.position).normalize();
{ const c = [[WIN.x0 + .05, WIN.y0 + .05], [WIN.x1 - .05, WIN.y0 + .05], [WIN.x1 - .05, WIN.y1 - .05], [WIN.x0 + .05, WIN.y1 - .05]], Lb = 3.6;
  const pos = [], al = []; const P = (x, y, k) => { const v = new THREE.Vector3(x, y, ZB - .05).addScaledVector(sdir, k * Lb); pos.push(v.x, v.y, v.z); al.push(k); };
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; P(a[0], a[1], 0); P(b[0], b[1], 0); P(b[0], b[1], 1); P(a[0], a[1], 0); P(b[0], b[1], 1); P(a[0], a[1], 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('al', new THREE.Float32BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#ffd9a6') } },
    vertexShader: 'attribute float al; varying float vA; void main(){ vA=al; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 c; varying float vA; void main(){ gl_FragColor=vec4(c*.055*pow(1.-vA,1.4),1.); }' });
  S.add(new THREE.Mesh(g, m)); }
// poeira dentro do feixe
const dust = (() => { const N = 260, pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) { const k = rnd() * .9, v = new THREE.Vector3(WIN.x0 + rnd() * ww, WIN.y0 + rnd() * wh, ZB).addScaledVector(sdir, k * 3.6); base.push([v.x, v.y, v.z, rnd() * 6]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sp = ctex(32, 32, g2 => { const r = g2.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,240,210,1)'); r.addColorStop(1, 'rgba(255,240,210,0)'); g2.fillStyle = r; g2.fillRect(0, 0, 32, 32); });
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .012, map: sp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.4, 1.1) })); S.add(p);
  p.up2 = t => { base.forEach((q, i) => { pos[i * 3] = q[0] + Math.sin(t * .3 + q[3]) * .05; pos[i * 3 + 1] = q[1] + Math.sin(t * .2 + q[3] * 2) * .04; pos[i * 3 + 2] = q[2]; }); g.attributes.position.needsUpdate = true; }; return p; })();

// reflexo no piso: espelho borrado somado por cima da madeira
const reflShader = {
  name: 'ReflBlur', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, k: { value: .5 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; void main(){ vUv=textureMatrix*vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float k; varying vec4 vUv;
    void main(){ vec2 uv=vUv.xy/vUv.w; vec3 s=vec3(0.); float tot=0.;
      for(int i=-3;i<=3;i++) for(int j=-3;j<=3;j++){ float w=exp(-float(i*i+j*j)/6.); s+=texture2D(tDiffuse,uv+vec2(float(i)*.0016,float(j)*.0032)).rgb*w; tot+=w; }
      gl_FragColor=vec4(s/tot*k,1.); }` };
const refl = new Reflector(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), { textureWidth: 540, textureHeight: 960, shader: reflShader, clipBias: .003 });
refl.material.transparent = true; refl.material.blending = THREE.AdditiveBlending; refl.material.depthWrite = false;
refl.rotation.x = -Math.PI / 2; refl.position.set(0, .002, (ZB + ZF) / 2); S.add(refl);

  return { S, dust, sun };
}

// ============================================================ elenco
const CASA = DAVI;
const MOTOBOY = pessoa({ top: { tipo: 'jaqueta', f: '#2b2f38', faixa: '#e0b341' }, baixo: { tipo: 'calca', f: '#2a3346' }, pes: { tipo: 'tenis', f: '#e9e9e6' } });
const MOTOBOY_MOCHILA = { ...MOTOBOY, bau: '#e0b341' };
const PILOTO = { ...MOTOBOY, capacete: '#c9452f' };
const LADRAO = pessoa({ pele: PELES.clara, cabelo: { tipo: 'bone', f: '#2a1d17', cor: '#1a1a1a' }, top: { tipo: 'moletom', f: '#6e7379' }, baixo: { tipo: 'calca', f: '#22252c' }, pes: { tipo: 'tenis', f: '#f2f2f2' } });
const AGENTE = pessoa({ pele: PELES.morena, cabelo: { tipo: 'curto', f: '#9a958c' }, top: { tipo: 'social', f: '#3c4a44' }, baixo: { tipo: 'calca', f: '#22252c' }, pes: { tipo: 'tenis', f: '#1a1a1a' }, barba: '#5a554c' });
const DIA = { amb: [.78, .8, .88], front: [.32, .28, .22], rim: [1.4, 1.2, .9] };

// multidão: quadros de caminhada pré-desenhados (rápido)
class Pedestre {
  constructor(S, P, o) { this.b = new Boneco(S, P, { px: o.px || 520, ...DIA, ...(o.luz || {}) }); Object.assign(this, o); this.fase = rnd() * 6.28; }
  async up(t, cam) {
    const dir = Math.sign(this.v) || 1, vista = this.vista || 'lado', passo = 7;
    const fase = this.fase + t * passo, ph = Math.floor((((fase % 6.283) + 6.283) % 6.283) / 6.283 * 12);
    const m = marcha(ph / 12 * 6.283, 'andar', vista, dir, this.amp || 1);
    await this.b.draw({ vista, dir, ...m, expr: this.expr || 'neutro' }, `w${vista}${dir}${ph}`);
    const x = this.x0 + dir * m.vel * passo * UNIT * (this.P_alt || 1) * t;
    this.b.place(x, this.y || .18, this.z, cam);
  }
}

// ============================================================ CENA: quarto (personagem novo)
function makeQuarto() {
  const q = QUARTO();   // geometria + luz do quarto (quarto2)
  const davi = new Boneco(q.S, CASA, { px: 1500, amb: [.5, .53, .63], front: [.26, .2, .14], rim: [1.5, 1.3, .95], L: [-.55, .55] });
  davi.place(.25, 0, .2);
  const clock = alarmClock(); q.S.add(clock); clock.traverse(o => o.castShadow = true);
  const cam = new THREE.PerspectiveCamera(40, W / H, .05, 60);
  return { ...q, davi, clock, cam, bloom: [.45, .55, .9] };
}

// ============================================================ CENA: padaria (câmera atrás do balcão, rua de SP ao fundo)
function makePadaria() {
  const S = new THREE.Scene(); S.background = skyTex(); S.fog = new THREE.Fog('#c3ccd6', 30, 160);
  const sun = new THREE.DirectionalLight('#ffe2b8', 3.2); sun.position.set(20, 30, 25); sun.target.position.set(0, 0, 6); S.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 }); sun.shadow.bias = -.0004;
  S.add(new THREE.HemisphereLight('#c9d6ea', '#6a5a4a', 1.1));
  // interior
  const tile = ctex(256, 256, g => { g.fillStyle = '#ece8df'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c5bdb0'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } grain(g, 256, 256, 2000, .05); }, [6, 4]);
  const piso = ctex(256, 256, g => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#7e3b33' : '#d9cfbd'; g.fillRect(x * 64, y * 64, 64, 64); } grain(g, 256, 256, 2000, .06); }, [6, 6]);
  put(S, new THREE.PlaneGeometry(8, 4), mat('#fff', { map: piso }), 0, 0, -1.5, { rot: [-Math.PI / 2, 0, 0], cast: false });
  put(S, new THREE.PlaneGeometry(8, 4), mat('#f2efe8'), 0, 3.2, -1.5, { rot: [Math.PI / 2, 0, 0], cast: false });
  for (const sd of [-1, 1]) put(S, new THREE.BoxGeometry(.2, 3.2, 4), mat('#fff', { map: tile }), sd * 2.6, 1.6, -1.5);
  // fachada: abertura larga com porta de enrolar recolhida
  const parede = mat('#e6dccb', { roughness: .9 });
  put(S, new THREE.BoxGeometry(1.2, 3.4, .3), parede, -2.4, 1.7, .5); put(S, new THREE.BoxGeometry(1.2, 3.4, .3), parede, 2.4, 1.7, .5);
  put(S, new THREE.BoxGeometry(6, .6, .32), mat('#c9452f'), 0, 3.0, .5);
  put(S, new THREE.BoxGeometry(3.7, .12, .4), mat('#8a8f95', { metalness: .4, roughness: .4 }), 0, 2.72, .5);
  for (let i = 0; i < 5; i++) { const l = put(S, new THREE.BoxGeometry(1.2, .05, .2), mat('#ffffff', { emissive: '#f4fbff', emissiveIntensity: 1.2 }), (i % 2 ? .8 : -.8), 3.15, -.3 - Math.floor(i / 2) * 1.2); }
  const pl = new THREE.PointLight('#f0f6ff', 6, 0, 2); pl.position.set(0, 2.8, -.6); S.add(pl);
  // balcão + vitrine
  put(S, rbox(4.6, 1.0, .7, .04), mat('#b9a27f', { roughness: .6 }), 0, .5, .05);
  put(S, rbox(4.7, .06, .8, .02), mat('#e9e4da', { roughness: .3 }), 0, 1.03, .05);
  put(S, new THREE.BoxGeometry(1.6, .45, .6), new THREE.MeshStandardMaterial({ color: '#d8ecf4', transparent: true, opacity: .25, roughness: .05 }), -1.4, 1.28, .05);
  for (let i = 0; i < 8; i++) put(S, new THREE.SphereGeometry(.06, 10, 8), mat('#d59a3e'), -2 + (i % 4) * .3, 1.12, -.05 + Math.floor(i / 4) * .2);   // coxinhas
  // marmitas (3) + capacete no balcão
  const alu = mat('#c9ccd0', { metalness: .7, roughness: .3 });
  const marm = []; for (let i = 0; i < 3; i++) marm.push(put(S, rbox(.24, .07, .18, .02), alu, .55 + (i === 2 ? .32 : 0), 1.1 + (i < 2 ? i * .075 : 0), .25));
  put(S, rbox(.2, .02, .14, .02), mat('#e8d2a0'), .87, 1.145, .25); put(S, new THREE.SphereGeometry(.04, 8, 6), mat('#6b3a1f'), .82, 1.155, .23); put(S, new THREE.SphereGeometry(.035, 8, 6), mat('#3f7a3a'), .92, 1.155, .27);
  const cap = put(S, new THREE.SphereGeometry(.16, 20, 14, 0, 6.3, 0, 1.9), mat('#c9452f', { roughness: .3, metalness: .2 }), -.6, 1.12, .3);
  // placa de preços pendurada
  const menu = ctex(512, 200, g => { g.fillStyle = '#2b2620'; g.fillRect(0, 0, 512, 200); g.fillStyle = '#f2d06b'; g.font = '800 44px RC'; g.fillText('PADARIA SÃO JUDAS', 30, 56); g.fillStyle = '#fff'; g.font = '600 34px RC'; g.fillText('PF ......... 18,90', 30, 110); g.fillText('MARMITEX ... 16,00', 30, 160); });
  put(S, new THREE.PlaneGeometry(1.5, .58), mat('#fff', { map: menu, emissive: '#ffffff', emissiveMap: menu, emissiveIntensity: .25 }), .9, 2.55, -.2, { rot: [0, Math.PI, 0], cast: false }).rotation.y = 0;
  // rua lá fora
  rua(S, 0, 8, 300, 8, { faixas: 2, duplaAmarela: true, calc: 3.2 });
  const outros = [['LOTÉRICA', '#2f6fb8'], ['AÇAÍ', '#6a2c7a'], ['FARMÁCIA', '#2f7d4f'], ['BAR DO ZÉ', '#8a2a22'], ['CELULARES', '#1f4f86'], ['ÓTICA', '#2f5d8a']];
  let x = -40; while (x < 40) { const w = 7 + rnd() * 6, h = 9 + rnd() * 30; predio(S, x + w / 2, 19 + 4, w, h, 8, { loja: pick(outros), rot: Math.PI }); x += w + .3; }
  for (const px of [-12, 6, 24]) poste(S, px, 12.2, Math.PI);
  fios(S, [[-30, 7.2, 12.6], [-12, 7.2, 12.6], [6, 7.2, 12.6], [24, 7.2, 12.6], [40, 7.2, 12.6]], 5, .8);
  arvore(S, -5, 13, 1.1); orelhao(S, 3, 12.6); lixeira(S, -2, 3.4);
  silhuetas(S, 0, 40, 60, 160, 50, '#8f9cad', 60);
  const davi = new Boneco(S, MOTOBOY, { px: 1500, amb: [.62, .66, .74], front: [.42, .4, .38], rim: [.8, .75, .7], L: [.4, .6] });
  davi.place(0, 0, .85); davi.root.rotation.y = Math.PI;   // de frente para a câmera (que está dentro)
  const trafego = [{ m: onibus('#2f6fb8'), x0: 40, v: -6, z: 6.2, r: Math.PI }, { m: carro(), x0: -30, v: 9, z: 9.8, r: 0 }, { m: taxi(), x0: 25, v: -8, z: 6.2, r: Math.PI }, { m: moto('#2b2e35'), x0: -20, v: 11, z: 9.5, r: 0 }];
  trafego.forEach(o => { o.m.rotation.y = o.r; S.add(o.m); o.m.traverse(k => k.castShadow = true); });
  const peds = populacao(6).map((P, i) => new Pedestre(S, P, { x0: (i - 3) * 3, v: (i % 2 ? 1 : -1) * (1.1 + rnd() * .4), z: 2.4 + (i % 3) * .5, passo: 7.5, px: 560 }));
  const cam = new THREE.PerspectiveCamera(44, W / H, .05, 300);
  return { S, cam, davi, marm, trafego, peds, bloom: [.35, .5, .92] };
}

// ============================================================ CENA: Marginal Tietê
function makeMarg() {
  const S = new THREE.Scene(); S.background = skyTex('#9fbad8', '#f0dcc0'); S.fog = new THREE.Fog('#cdd2d6', 60, 420);
  const sun = new THREE.DirectionalLight('#ffd9a6', 3.4); sun.position.set(-30, 25, 30); S.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 }); sun.shadow.bias = -.0004;
  S.add(new THREE.HemisphereLight('#c9d6ea', '#6a5a4a', 1.0));
  // pista expressa (5 faixas, sentido +x) + local, mureta New Jersey, rio, margem oposta
  rua(S, 0, 0, 1600, 18, { faixas: 5, calcada: false });
  rua(S, 0, -17, 1600, 12, { faixas: 3, calcada: false });
  const conc = mat('#b8b4ac', { roughness: .9 });
  for (const z of [-9.4, -11, 9.4]) put(S, new THREE.BoxGeometry(1600, .85, .45), conc, 0, .42, z);
  put(S, new THREE.PlaneGeometry(1600, 14), mat('#6f8a4c'), 0, .01, -30, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const rioT = ctex(512, 512, g => { g.fillStyle = '#4f5a44'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(200,210,190,${rnd() * .12})`; g.fillRect(rnd() * 512, rnd() * 512, 20 + rnd() * 60, 2); } }, [60, 3]);
  put(S, new THREE.PlaneGeometry(1600, 50), mat('#fff', { map: rioT, roughness: .25, metalness: .1 }), 0, -.6, -62, { rot: [-Math.PI / 2, 0, 0], cast: false });
  put(S, new THREE.PlaneGeometry(1600, 14), mat('#6f8a4c'), 0, .01, -94, { rot: [-Math.PI / 2, 0, 0], cast: false });
  rua(S, 0, -108, 1600, 14, { faixas: 4, calcada: false });
  for (let x = -800; x < 800; x += 34) { poste(S, x, 9.9, Math.PI, 11); poste(S, x + 17, -10.2, 0, 11); }
  // ponte de concreto cruzando
  for (const bx of [-260, 180]) { put(S, new THREE.BoxGeometry(14, 1.6, 140), conc, bx, 9, -45); for (let z = -100; z < 10; z += 22) put(S, new THREE.BoxGeometry(2, 9, 2), conc, bx, 4.5, z); }
  // prédios do outro lado + silhuetas (cidade grande)
  let x = -500; while (x < 500) { const w = 10 + rnd() * 18, h = 14 + rnd() * 50; predio(S, x, -130 - rnd() * 20, w, h, 14, { loja: false }); x += w + 4 + rnd() * 10; }
  silhuetas(S, 0, -100, 160, 420, 120, '#8996a8', 120);
  for (let i = 0; i < 30; i++) arvore(S, -500 + i * 34 + rnd() * 10, -26 - rnd() * 6, 1.4);
  // tráfego
  const lanes = [-7.2, -3.6, 0, 3.6, 7.2];
  const cars = []; for (let i = 0; i < 26; i++) { const m = i % 9 === 0 ? onibus() : i % 5 === 0 ? taxi() : carro(); S.add(m); m.traverse(k => k.castShadow = true); cars.push({ m, x0: -60 + i * 14 + rnd() * 6, v: 14 + rnd() * 5, z: lanes[i % 5] }); }
  const far = []; for (let i = 0; i < 16; i++) { const m = carro(); m.rotation.y = Math.PI; S.add(m); far.push({ m, x0: -150 + i * 22, v: -18, z: -14 - (i % 3) * 3.6 }); }
  // moto + piloto
  const mt = moto('#c9452f', '#e0b341'); S.add(mt); mt.traverse(k => k.castShadow = true);
  const piloto = new Boneco(S, PILOTO, { px: 1300, ...DIA, L: [-.5, .6] });
  // piloto visto de cima (3D simples)
  const top = new THREE.Group(); S.add(top);
  put(top, new THREE.SphereGeometry(.17, 16, 12), mat('#c9452f', { roughness: .3 }), 0, 1.75, 0); put(top, rbox(.35, .5, .5, .12), mat('#2b2f38'), -.1, 1.35, 0);
  for (const s of [-1, 1]) put(top, new THREE.CylinderGeometry(.06, .06, .55, 8), mat('#2b2f38'), .2, 1.3, s * .24, { rot: [0, 0, Math.PI / 2.4] });
  // seta amarela da previsão
  const arrow = new THREE.Group(); S.add(arrow); const am = new THREE.MeshBasicMaterial({ color: '#ffd21f', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 10; i++) arrow.add(new THREE.Mesh(new THREE.BoxGeometry(.8, .05, .3), am));
  const head = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.2, 3), am); head.rotation.set(0, 0, -Math.PI / 2); arrow.add(head);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 900);
  return { S, cam, sun, cars, far, mt, piloto, top, arrow, am, head, bloom: [.3, .5, .92] };
}

// ============================================================ CENA: Avenida Paulista / MASP
function makePaul() {
  const S = new THREE.Scene(); S.background = skyTex('#8fb2d6', '#eedfc6'); S.fog = new THREE.Fog('#c9d0d8', 40, 330);
  const sun = new THREE.DirectionalLight('#ffe0b0', 3.3); sun.position.set(25, 35, 20); sun.target.position.set(0, 0, -4); S.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); sun.shadow.bias = -.0004;
  S.add(new THREE.HemisphereLight('#c9d6ea', '#7a6a5a', 1.0));
  rua(S, 0, 10, 600, 16, { faixas: 4, calc: 8, faixaPed: [14] });
  put(S, new THREE.PlaneGeometry(600, 60), mat('#a9a49b'), 0, .17, -36, { rot: [-Math.PI / 2, 0, 0], cast: false });   // esplanada do MASP
  // MASP: caixa de vidro suspensa por 4 pilares vermelhos e vigas
  const red = mat('#c3261f', { roughness: .55 }), mx = 34, mz = -34;
  for (const [x, z] of [[-37, -7], [37, -7], [-37, -21], [37, -21]]) put(S, new THREE.BoxGeometry(2.2, 18.8, 2.2), red, mx + x, 9.4, mz + z + 14);
  for (const z of [-7, -21]) { put(S, new THREE.BoxGeometry(76, 1.9, 1.6), red, mx, 17.9, mz + z + 14); put(S, new THREE.BoxGeometry(76, 1.4, 1.6), red, mx, 7.6, mz + z + 14); }
  const vid = ctex(1024, 256, g => { g.fillStyle = '#2b3846'; g.fillRect(0, 0, 1024, 256); for (let x = 0; x < 1024; x += 18) { g.fillStyle = '#4a5a6a'; g.fillRect(x, 0, 3, 256); } g.fillStyle = '#3e4c5a'; g.fillRect(0, 120, 1024, 6); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(220,230,240,${rnd() * .18})`; g.fillRect(rnd() * 1024, 0, 30 + rnd() * 80, 256); } });
  put(S, new THREE.BoxGeometry(72, 8.6, 13), mat('#fff', { map: vid, roughness: .15, metalness: .4 }), mx, 12.6, mz);
  put(S, new THREE.BoxGeometry(72, .5, 13.4), mat('#8a8a86'), mx, 8.2, mz);
  // prédios da Paulista atrás e dos lados
  let x = -120; while (x < 140) { if (x > -30 && x < 56) { x = 56; continue; } const w = 12 + rnd() * 14, h = 30 + rnd() * 70; predio(S, x + w / 2, -12 - rnd() * 4, w, h, 18, { loja: pick([['BANCO', '#2f5d8a'], ['CAFÉ', '#6b3e1f'], ['LIVRARIA', '#c9452f'], ['FARMÁCIA', '#2f7d4f']]) }); x += w + 1; }
  x = -40; while (x < 80) { const w = 14 + rnd() * 12, h = 50 + rnd() * 70; predio(S, x + w / 2, -66 - rnd() * 10, w, h, 18, { loja: false }); x += w + 2; }
  silhuetas(S, 20, -60, 90, 330, 140, '#8794a8', 150);
  for (const px of [-30, -6, 18, 42]) poste(S, px, 1.6, Math.PI);
  arvore(S, -14, -3.5, 1.2); arvore(S, 4, -4, 1.1); lixeira(S, 1.2, 1.2); orelhao(S, -7, 1.3); pontoOnibus(S, 10, 1.4, Math.PI);
  semaforo(S, 12.5, 1.6, Math.PI);
  // banca de jornal
  put(S, rbox(3, 2.4, 1.8, .06), mat('#2f6b4a'), -18, 1.38, -1.6); put(S, new THREE.BoxGeometry(3.2, .1, 2.2), mat('#2f6b4a'), -18, 2.62, -1.4);
  // trânsito
  const tr = [{ m: onibus('#c9452f'), x0: -40, v: 9, z: 8.5 }, { m: carro(), x0: 30, v: -10, z: 12.5, r: Math.PI }, { m: carro(), x0: -25, v: 12, z: 9 }, { m: taxi(), x0: 50, v: -11, z: 16, r: Math.PI }];
  tr.forEach(o => { o.m.rotation.y = o.r || 0; S.add(o.m); o.m.traverse(k => k.castShadow = true); });
  // multidão na calçada e no vão livre
  const peds = populacao(18).map((P, i) => new Pedestre(S, P, { x0: -14 + (i * 3.1) % 30, v: (i % 2 ? 1 : -1) * (1 + rnd() * .5), z: -1.8 - (i % 6) * 1.5, passo: 7, px: 480 }));
  const davi = new Boneco(S, MOTOBOY_MOCHILA, { px: 1300, ...DIA, L: [.6, .6] });
  const ladrao = new Boneco(S, LADRAO, { px: 1300, ...DIA, L: [.6, .6] });
  const bag = put(S, rbox(.36, .42, .22, .05), mat('#e0b341', { roughness: .6 }), 0, -5, 0);
  const cel = put(S, rbox(.08, .16, .015, .01), mat('#1b1d22', { roughness: .2, metalness: .3 }), 0, -5, 0);
  const cam = new THREE.PerspectiveCamera(40, W / H, .1, 600);
  return { S, cam, tr, peds, davi, ladrao, bag, cel, bloom: [.3, .5, .92] };
}

// ============================================================ CENA: sala do NUPOA
function makeNup() {
  const S = new THREE.Scene(); S.background = new THREE.Color('#0d1114');
  S.add(new THREE.HemisphereLight('#4a6a7a', '#101418', .6));
  const piso = ctex(256, 256, g => { g.fillStyle = '#23272b'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#30353a'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } grain(g, 256, 256, 3000, .06); }, [6, 6]);
  put(S, new THREE.PlaneGeometry(14, 14), mat('#fff', { map: piso, roughness: .35 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false });
  put(S, new THREE.PlaneGeometry(14, 5), mat('#1d2328'), 0, 2.5, -3, { cast: false }); put(S, new THREE.PlaneGeometry(14, 5), mat('#1d2328'), -4, 2.5, 0, { rot: [0, Math.PI / 2, 0], cast: false });
  // parede de monitores (3x3) com o radar
  const mc = document.createElement('canvas'); mc.width = 960; mc.height = 720; const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace;
  put(S, new THREE.BoxGeometry(4.4, 2.6, .1), mat('#111'), -.4, 2.1, -2.9);
  put(S, new THREE.PlaneGeometry(4.2, 2.4), new THREE.MeshBasicMaterial({ map: mt, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) }), -.4, 2.1, -2.84, { cast: false });
  const glowL = new THREE.RectAreaLight('#9fe8c0', 6, 4.2, 2.4); glowL.position.set(-.4, 2.1, -2.8); glowL.lookAt(-.4, 2.1, 0); S.add(glowL);
  put(S, rbox(3.6, .08, 1, .02), mat('#2a2f34', { roughness: .4 }), -.4, .95, -1.6); for (const x of [-2, 1.2]) put(S, new THREE.BoxGeometry(.08, .95, .9), mat('#2a2f34'), x, .47, -1.6);
  put(S, rbox(.5, .32, .03, .01), mat('#111'), -1.2, 1.2, -1.8); put(S, rbox(.45, .02, .16), mat('#222'), -.6, 1.0, -1.35);
  put(S, new THREE.CylinderGeometry(.04, .035, .1, 12), mat('#e8e2d8'), .4, 1.04, -1.4);
  const lamp = new THREE.SpotLight('#ffcf8f', 20, 8, .5, .6); lamp.position.set(1.5, 3.2, .5); lamp.target.position.set(.4, 1, -1.5); lamp.castShadow = true; S.add(lamp, lamp.target);
  const agente = new Boneco(S, AGENTE, { px: 1400, amb: [.45, .55, .55], front: [.2, .25, .22], rim: [.45, .9, .6], L: [-.7, .3] });
  agente.place(.9, 0, -.6);
  const cam = new THREE.PerspectiveCamera(40, W / H, .05, 60);
  return { S, cam, mc, mt, agente, bloom: [.6, .55, .8] };
}

function skyTex(a = '#86acd6', b = '#efe2c8') { return ctex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(.7, b); gr.addColorStop(1, '#d9d4cc'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }

const quarto = makeQuarto(), sci = makeSci(), pad = makePadaria(), marg = makeMarg(), paul = makePaul(), nup = makeNup(), rad = makeRadar();

// ============================================================ pós
const composer = new EffectComposer(renderer);
const rp = new RenderPass(quarto.S, quarto.cam); composer.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .4, .6, .85); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv; float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec4 c=texture2D(tDiffuse,vUv); float l=dot(c.rgb,vec3(.299,.587,.114));
      c.rgb += mix(vec3(-.008,-.006,.02), vec3(.015,.006,-.012), smoothstep(.2,.8,l));
      vec2 d=vUv-.5; d.x*=.6; c.rgb*=clamp(1.-dot(d,d)*.45,0.,1.); c.rgb += (r(vUv*vec2(1080.,1920.)+time)-.5)*.014; gl_FragColor=vec4(c.rgb,1.);}` });
composer.addPass(grade);

// ============================================================ linha do tempo
const SHOTS = [
  [0.0, 3.6, quarto, shotQuartoGeral], [3.6, 5.6, quarto, shotQuartoClose], [5.6, 9.6, sci, shotSci], [9.6, 12.6, quarto, shotQuartoChao],
  [12.6, 15.4, pad, shotPad], [15.4, 18.0, marg, shotMargLado], [18.0, 20.8, marg, shotMargCima], [20.8, 25.4, paul, shotPaul],
  [25.4, 28.4, rad, shotRadar], [28.4, 32, nup, shotNup],
];
const CAPS = [
  [0, .6, 'E SE CÊ'], [.6, 1.4, 'ACORDASSE'], [1.4, 2.0, 'AMANHÃ'], [2.0, 2.8, 'E VISSE O MUNDO'], [2.8, 3.6, 'EM <b>CÂMERA LENTA?</b>'],
  [3.6, 4.3, 'O <b>DAVI</b>'], [4.3, 5.6, 'É <b>MOTOBOY.</b>'],
  [5.6, 6.4, 'SEU OLHO MANDA'], [6.4, 7.2, 'UNS <b>60</b>'], [7.2, 8.0, 'IMAGENS POR SEGUNDO.'], [8.0, 8.6, 'A <b>MOSCA,</b>'], [8.6, 9.6, 'MAIS DE <b>250.</b>'],
  [9.6, 10.2, 'SÓ QUE'], [10.2, 10.9, 'QUEM ACELEROU'], [10.9, 11.7, 'FOI O <b>CÉREBRO.</b>'], [11.7, 12.6, 'O <b>CORPO,</b> NÃO.'],
  [12.6, 13.4, 'DEZ DA MANHÃ'], [13.4, 14.3, 'E ELE JÁ COMEU'], [14.3, 15.4, '<b>TRÊS MARMITAS.</b>'],
  [15.4, 16.1, 'AÍ ELE FOI'], [16.1, 16.9, 'PRA <b>MARGINAL.</b>'], [16.9, 18.0, 'A <b>80</b> POR HORA,'],
  [18.0, 18.9, 'ELE VÊ O CARRO'], [18.9, 19.8, 'MUDAR DE FAIXA'], [19.8, 20.8, '<b>ANTES</b> DO MOTORISTA.'],
  [20.8, 21.6, 'NA <b>PAULISTA,</b>'], [21.6, 22.4, 'UM CARA PUXOU'], [22.4, 23.2, 'UM CELULAR.'], [23.2, 24.2, 'O DAVI SÓ DEIXOU'], [24.2, 25.4, 'A <b>MOCHILA</b> CAIR.'],
  [25.4, 26.0, 'SÓ QUE'], [26.0, 26.9, 'UMA CÂMERA DE <b>RADAR</b>'], [26.9, 27.6, 'PEGOU TUDO'], [27.6, 28.4, 'EM <b>0,4 SEGUNDO.</b>'],
  [28.4, 29.3, 'E ALGUÉM'], [29.3, 30.0, 'JÁ TÁ'], [30.0, 32.0, '<b>ASSISTINDO.</b>'],
];
const LABS = [[6.4, 8.0, '60/s', 540, 380], [8.6, 9.6, '250/s', 540, 380], [5.8, 9.6, 'mosca', 540, 1180], [14.3, 15.4, '3', 700, 900], [16.9, 18.0, '80 km/h', 760, 520]];

// ---------------- planos
async function shotQuartoGeral(t) {
  const { cam, clock, davi } = quarto; const k = ease(seg(t, 0, 3.6));
  cam.fov = 42; cam.updateProjectionMatrix(); cam.position.set(.32 - .05 * k, 1.05, 3.45 - .35 * k); cam.lookAt(.12, 1.1, -1);
  clock.position.set(.75, 1.1 - t * .03, .7); clock.rotation.set(.35 + t * .05, -.5, .6 + t * .12);
  const ant = ease(seg(t, 1.0, 1.25)) * (1 - ease(seg(t, 1.25, 1.45))), look = ease(seg(t, 1.25, 1.65));
  davi.place(.25 - look * .1, 0, .2);
  await davi.draw({ vista: look > .3 ? 'tq' : 'frente', dir: 1, expr: look > .3 ? 'surpreso' : 'cansado', olhar: look * .6, corpo: -ant * 3 + look * -5, bracos: look > .3 ? [[30, -40, 0], [30, -40, 0]] : [[4, -2, 0], [4, -2, 0]], frente: [0, 0] });
  return {};
}
async function shotQuartoClose(t) {
  const { cam, clock, davi } = quarto; const k = ease(seg(t, 0, 2));
  cam.fov = 36; cam.updateProjectionMatrix(); cam.position.set(.27, 1.5, 1.8 - .15 * k); cam.lookAt(.24, 1.45, -1);
  clock.position.set(.75, .98 - t * .02, .7); davi.place(.25, 0, .2);
  const blink = t > 1.2 && t < 1.32;
  await davi.draw({ vista: 'frente', expr: t < .8 ? 'surpreso' : blink ? 'fechado' : 'focado', olhar: t < .8 ? .5 : 0, inclina: ease(seg(t, 1.3, 1.7)) * 4 });
  return {};
}
async function shotQuartoChao(t) {
  const { cam, clock, davi } = quarto;
  cam.fov = 50; cam.updateProjectionMatrix(); cam.position.set(1.15, .62, 2.5); cam.lookAt(.4, .68, .2);
  const reach = ease(seg(t, .4, 1.6)), fall = Math.min(1, t / 2.0);
  const cy = Math.max(.32, 1.0 - fall * fall * .7);
  clock.position.set(.82, cy, .45); clock.rotation.set(.3 + t * .4, -.8, t * .9);
  davi.place(.25, 0, .35);
  const ag = abaixar(reach * .95, 'lado', 1);
  await davi.draw({ vista: 'lado', dir: 1, expr: 'focado', ...ag, corpo: reach * 30, bracos: [[lerp(4, 40, reach), lerp(-4, -10, reach), 0], [lerp(4, 62, reach), lerp(-2, 4, reach), 0]], bracoTras: true, palma: true });
  return {};
}
async function shotPad(t) {
  const { cam, davi, marm, trafego, peds } = pad;
  const k = ease(seg(t, 0, 2.8)); cam.position.set(.25, 1.62, -2.3 + .3 * k); cam.lookAt(.1, 1.3, 4);
  for (const o of trafego) o.m.position.set(o.x0 + o.v * (t + 1.2), 0, o.z);
  for (const p of peds) await p.up(t, cam);
  const bite = (Math.sin(t * 4.2 - 1) + 1) / 2;
  await davi.draw({ vista: 'frente', expr: bite > .6 ? 'mastigando' : 'feliz', bracos: [[8, -6, 0], [lerp(12, 4, bite), lerp(-60, -150, bite), 0]], frente: [0, 1], olhar: -.2 });
  davi.root.rotation.y = Math.PI;
  return {};
}
function placeCars(list, t) { for (const o of list) { o.m.position.set(o.x0 + o.v * t, 0, o.z); } }
async function shotMargLado(t) {
  const { cam, cars, far, mt, piloto, top } = marg; top.visible = false; piloto.mesh.visible = true;
  const T = t + 2, bx = 22 * T; placeCars(cars, T); placeCars(far, T);
  const bump = Math.sin(t * 23) * .01;
  mt.position.set(bx, bump, 5.4); mt.rotation.set(0, 0, Math.sin(t * 7) * .01);
  piloto.place(bx - .2, .22 + bump, 5.62);
  await piloto.draw({ vista: 'lado', dir: 1, expr: 'focado', corpo: 18, bracos: [[64, -34, 0], [60, -30, 0]], ik: { quadril: 0, pes: [[165, -230], [150, -222]] }, bracoTras: true }, 'pil');
  cam.fov = 50; cam.updateProjectionMatrix(); cam.position.set(bx + .3 - t * .2, 1.5, 11.6); cam.lookAt(bx + .1, 1.7, 3);
  marg.sun.position.set(bx - 30, 25, 30); marg.sun.target.position.set(bx, 0, 0);
  return {};
}
async function shotMargCima(t) {
  const { cam, cars, far, mt, piloto, top, arrow, am, head } = marg; top.visible = true; piloto.mesh.visible = false;
  const T = t + 30, bx = 22 * T; placeCars(cars, T); placeCars(far, T);
  // carro-alvo muda de faixa na frente da moto
  const alvo = cars[3]; const lc = ease(seg(t, 1.2, 2.6)); alvo.m.position.set(bx + 6.5 - t * 1.2, 0, lerp(3.6, 1.8, lc)); alvo.m.rotation.y = Math.sin(lc * Math.PI) * -.12;
  const dodge = ease(seg(t, .6, 1.4)); const mz = lerp(1.8, -1.8, dodge);
  mt.position.set(bx, 0, mz); mt.rotation.set(0, Math.sin(dodge * Math.PI) * .25, 0); top.position.set(bx, 0, mz); top.rotation.y = mt.rotation.y;
  // seta: aparece antes da mudança de faixa
  const ap = Math.min(seg(t, .15, .5), 1 - seg(t, 2.0, 2.5)); am.opacity = ap * .95;
  arrow.children.forEach((m, i) => { if (i < 10) { const u = i / 10; m.position.set(bx + 4.2 + u * 5, .1, lerp(3.6, 1.8, ease(u))); m.rotation.y = .3 * Math.sin(u * Math.PI); } });
  head.position.set(bx + 9.8, .1, 1.8); head.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
  cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(bx + 3.6, 17, .6); cam.up.set(1, 0, 0); cam.lookAt(bx + 3.6, 0, .6);
  marg.sun.position.set(bx - 30, 25, 30); marg.sun.target.position.set(bx, 0, 0);
  return { after: () => cam.up.set(0, 1, 0) };
}
async function shotPaul(t) {
  const { cam, tr, peds, davi, ladrao, bag, cel } = paul;
  for (const o of tr) o.m.position.set(o.x0 + o.v * (t + 1), 0, o.z);
  const k = ease(seg(t, 0, 4.6)); cam.fov = 40; cam.updateProjectionMatrix(); const po = ease(seg(t, 2.8, 3.6)); cam.position.set(lerp(-.85, -1.0, k) - po * .1, 1.0 + po * .15, lerp(4.3, 3.8, k) + po * 1.6); cam.lookAt(lerp(-.85, -1.0, k) - po * .1, 1.75, -12);
  for (const p of peds) await p.up(t, cam);
  // Davi entra andando e para
  // anda até -1.5 m e para no fim de um passo (amplitude cai a zero)
  const passoD = 7.2, tStop = 1.55, ampD = 1 - sm2(seg(t, tStop - .45, tStop));
  const faseD = t * passoD, mD = marcha(faseD, 'andar', 'lado', 1, Math.max(.001, ampD));
  const walking = t < tStop;
  const vD = marcha(0, 'andar', 'lado', 1, 1).vel * passoD * UNIT;
  const dx = -1.5 - vD * Math.max(0, tStop - t) * (1 - .45 * seg(t, tStop - .45, tStop));
  const drop = seg(t, 2.4, 2.8), catchA = ease(seg(t, 3.3, 3.8)), turn = t > tStop + .15;
  await davi.draw({ vista: turn ? 'tq' : 'lado', dir: 1, expr: catchA > .6 ? 'feliz' : t > 1.6 ? 'focado' : 'neutro', ...(walking ? mD : {}), bracos: walking ? mD.bracos : [[lerp(4, 14, drop), lerp(-2, -8, drop), 0], [lerp(4, 150, catchA), lerp(-2, 10, catchA), 0]] });
  davi.P.bau = drop < .3 ? '#e0b341' : null;
  davi.place(dx, .18, -.15, cam);
  // mochila cai
  if (drop < .3) bag.position.set(0, -5, 0); else { const f = seg(t, 2.5, 2.9); bag.position.set(-.75, .18 + .21 + (1 - f) * .55, .35); bag.rotation.set(0, 0, f * 1.3); }
  // ladrão corre da direita, tropeça na mochila e cai
  const tr0 = 2.95, run = t < tr0, passoL = 9.5;
  const mL = marcha(t * passoL, 'correr', 'lado', -1), vL = mL.vel * passoL * UNIT;
  const fall = ease(seg(t, tr0, 3.45)), slide = ease(seg(t, tr0, 3.7));
  const lx = run ? -.45 + vL * (tr0 - t) : -.45 - slide * .3;
  // tropeça: o corpo gira a partir dos pés e cai para frente, braços protegem
  await ladrao.draw({ vista: 'lado', dir: -1, expr: run ? 'focado' : 'surpreso', ...(run ? mL : { ik: { quadril: lerp(0, 40, fall), pes: [[-20, -46], [lerp(-60, 60, fall), lerp(-46, -150, fall)]] } }), bracos: run ? [[mL.bracos[0][0], 95, 0], [65, -50, 0]] : [[lerp(70, 160, fall), -20, 0], [lerp(70, 150, fall), -10, 0]], bracoTras: true });
  ladrao.place(lx, .18, .9, cam); ladrao.mesh.visible = t > .6;
  ladrao.mesh.rotation.z = fall * 1.42; ladrao.mesh.position.y = fall * .1;
  // celular voa até a mão do Davi
  const fl = seg(t, tr0, 3.75);
  if (t < tr0) cel.position.set(lx - .25, 1.3, .95); else cel.position.set(lerp(-.7, dx + .35, fl), 1.3 + Math.sin(fl * Math.PI) * 1.3 + fl * .7, lerp(.7, .55, fl));
  cel.rotation.set(fl * 10, fl * 6, fl * 3);
  return {};
}
async function shotSci(t) {
  const { cam, pulses, fly, wings } = sci;
  pulses.forEach(p => p.pu.position.copy(p.cv.getPoint((p.off + t * .45) % 1)));
  wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 6) * .25; });
  fly.rotation.y = Math.sin(t * .7) * .25; fly.position.y = -.4 + Math.sin(t * 1.3) * .08;
  const k = ease(seg(t, 0, 4)); cam.position.set(lerp(-1.5, .5, k), lerp(.8, .3, k), lerp(13, 9.5, k)); cam.lookAt(0, -.2, 0);
  return { focus: cam.position.distanceTo(fly.position) };
}

async function shotRadar(t) { drawRadar(rad.c, t, true); rad.t.needsUpdate = true; return {}; }
async function shotNup(t) {
  const { cam, mc, mt, agente } = nup; drawRadar(mc, t + 3, false); mt.needsUpdate = true;
  const k = ease(seg(t, 0, 3.6)); cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(lerp(2.9, 2.4, k), 1.65, lerp(3.4, 2.7, k)); cam.lookAt(-.1, 1.65, -1.8);
  const lean = ease(seg(t, .4, 2.2));
  await agente.draw({ vista: 'tq', dir: -1, expr: t > 2.2 ? 'focado' : 'neutro', corpo: -lean * 6, bracos: [[8, -6, 0], [lerp(4, 20, lean), lerp(-2, -150, lean), 0]], frente: [0, 1], olhar: -.6 });
  agente.root.rotation.y = Math.atan2(cam.position.x - .9, cam.position.z + .6);
  return {};
}

// ============================================================ render de um quadro
const capEl = document.getElementById('cap'), labsEl = document.getElementById('labs');
window.renderFrame = async (T) => {
  const sh = SHOTS.find(s => T >= s[0] && T < s[1]) || SHOTS[SHOTS.length - 1];
  const t = T - sh[0], sc = sh[2];
  const r = await sh[3](t);
  if (sc.dust) sc.dust.up2 ? sc.dust.up2(T) : sc.dust.userData.up(T);
  rp.scene = sc.S; rp.camera = sc.cam; [bloom.strength, bloom.radius, bloom.threshold] = sc.bloom;
  grade.uniforms.time.value = T;
  composer.render(); if (r && r.after) r.after();
  const c = CAPS.find(c => T >= c[0] && T < c[1]);
  capEl.innerHTML = c ? c[2] : ''; const pop = c ? Math.min(1, (T - c[0]) / .12) : 1; capEl.style.transform = `scale(${(.9 + .1 * (1 - Math.pow(1 - pop, 3))).toFixed(3)})`;
  labsEl.innerHTML = LABS.filter(l => T >= l[0] && T < l[1]).map(l => `<div class="lab" style="left:${l[3]}px;top:${l[4]}px">${l[2]}</div>`).join('');
  return true;
};
window.ready = true;
