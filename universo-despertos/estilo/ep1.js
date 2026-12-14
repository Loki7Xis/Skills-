// DESPERTOS: EP1, abertura (quarto do Rafa). Cenário 3D + boneco 2D de recorte + pós no estilo de referência.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { svg, VB } from './rafa.mjs';

await document.fonts.load('800 80px RC');
const fontB64 = await fetch('rc800.woff2').then(r => r.arrayBuffer()).then(b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return 'data:font/woff2;base64,' + btoa(s); });

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
document.body.prepend(renderer.domElement);

let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const grain = (g, w, h, k, a) => { for (let i = 0; i < k; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,240,220' : '40,25,15'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
const S = new THREE.Scene();
S.background = new THREE.Color('#cfc3ad');
function add(geo, mat, x, y, z, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; S.add(m); return m; }
const box = (w, h, d) => { const r = Math.min(w, h, d) * .22; return r > .004 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, .035)) : new THREE.BoxGeometry(w, h, d); };
const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);

// ------------------------------------------------ quarto
const X0 = -2.3, X1 = 2.3, ZB = -1.9, ZF = 4, HT = 2.75;
const WIN = { x0: -.55, x1: .95, y0: .85, y1: 2.35 };

// piso de taco
const taco = ctex(512, 512, g => {
  const cols = ['#9c6238', '#a96d41', '#94592f', '#b07646', '#a0663a'], B = 128;
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    const v = (bx + by) % 2 === 0;
    for (let k = 0; k < 4; k++) {
      g.fillStyle = cols[(bx * 3 + by * 5 + k) % 5];
      if (v) g.fillRect(bx * B + k * 32, by * B, 32, B); else g.fillRect(bx * B, by * B + k * 32, B, 32);
      g.fillStyle = 'rgba(50,25,10,.5)'; if (v) g.fillRect(bx * B + k * 32, by * B, 2, B); else g.fillRect(bx * B, by * B + k * 32, B, 2);
      g.fillStyle = 'rgba(255,225,180,.14)'; if (v) g.fillRect(bx * B + k * 32 + 3, by * B, 3, B); else g.fillRect(bx * B, by * B + k * 32 + 3, B, 3);
      g.strokeStyle = 'rgba(70,35,12,.28)'; g.lineWidth = 1.4;                          // veios
      for (let q = 0; q < 3; q++) { g.beginPath(); const o = 7 + q * 8 + rnd() * 3;
        if (v) { g.moveTo(bx * B + k * 32 + o, by * B); for (let yy = 0; yy <= B; yy += 16) g.lineTo(bx * B + k * 32 + o + Math.sin(yy * .08 + q) * 2.2, by * B + yy); }
        else { g.moveTo(bx * B, by * B + k * 32 + o); for (let xx = 0; xx <= B; xx += 16) g.lineTo(bx * B + xx, by * B + k * 32 + o + Math.sin(xx * .08 + q) * 2.2); }
        g.stroke(); }
    }
    g.strokeStyle = 'rgba(45,22,8,.65)'; g.lineWidth = 3; g.strokeRect(bx * B, by * B, B, B);
  }
  grain(g, 512, 512, 3000, .06);
}, [6, 7]);
const piso = add(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), std('#fff', { map: taco, roughness: .5 }), 0, 0, (ZB + ZF) / 2, false);
piso.rotation.x = -Math.PI / 2;

// paredes azul-acinzentadas com textura de pintura
const tinta = ctex(1024, 1024, g => {
  g.fillStyle = '#AEBBC7'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(80,90,110,${rnd() * .05})`; g.beginPath(); g.arc(rnd() * 1024, rnd() * 1024, 40 + rnd() * 140, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { const x = rnd() * 1024, y = rnd() * 1024, l = 30 + rnd() * 70; g.strokeStyle = rnd() > .5 ? `rgba(235,240,245,${.04 + rnd() * .06})` : `rgba(70,80,100,${.03 + rnd() * .05})`; g.lineWidth = 3 + rnd() * 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (rnd() - .5) * 10, x + l, y + (rnd() - .5) * 8); g.stroke(); }
  const ao = g.createLinearGradient(0, 0, 0, 1024); ao.addColorStop(0, 'rgba(40,35,45,.28)'); ao.addColorStop(.12, 'rgba(40,35,45,0)'); ao.addColorStop(.85, 'rgba(40,35,45,0)'); ao.addColorStop(1, 'rgba(40,30,30,.32)'); g.fillStyle = ao; g.fillRect(0, 0, 1024, 1024);
  grain(g, 1024, 1024, 14000, .05);
}, [2, 1]);
const parede = std('#fff', { map: tinta, roughness: .95 });
const pw = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, .16), parede, (x0 + x1) / 2, (y0 + y1) / 2, ZB - .08);
pw(X0, WIN.x0, 0, HT); pw(WIN.x1, X1, 0, HT); pw(WIN.x0, WIN.x1, 0, WIN.y0); pw(WIN.x0, WIN.x1, WIN.y1, HT);
add(box(.16, HT, ZF - ZB), parede, X0 - .08, HT / 2, (ZB + ZF) / 2);
add(box(.16, HT, ZF - ZB), parede, X1 + .08, HT / 2, (ZB + ZF) / 2);
const teto = add(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), std('#e9e2d6'), 0, HT, (ZB + ZF) / 2, false); teto.rotation.x = Math.PI / 2;
add(new THREE.CylinderGeometry(.32, .32, .05, 40), std('#f4efe6', { emissive: '#fff3dc', emissiveIntensity: .25 }), .2, HT - .03, .6, false);
// rodapé
add(box(X1 - X0, .1, .03), std('#e8e0d2'), 0, .05, ZB + .01); for (const sx of [X0 + .01, X1 - .01]) add(box(.03, .1, ZF - ZB), std('#e8e0d2'), sx, .05, (ZB + ZF) / 2);

// janela: moldura branca + travessas + lá fora (céu estourado + árvores)
const moldura = std('#f3efe8');
add(box(WIN.x1 - WIN.x0 + .12, .08, .2), moldura, (WIN.x0 + WIN.x1) / 2, WIN.y0 - .02, ZB);
add(box(WIN.x1 - WIN.x0 + .12, .06, .2), moldura, (WIN.x0 + WIN.x1) / 2, WIN.y1 + .02, ZB);
for (const x of [WIN.x0, (WIN.x0 + WIN.x1) / 2, WIN.x1]) add(box(.06, WIN.y1 - WIN.y0, .2), moldura, x, (WIN.y0 + WIN.y1) / 2, ZB);
add(box(WIN.x1 - WIN.x0, .045, .12), moldura, (WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2 + .15, ZB);
const fora = ctex(512, 512, g => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.6, '#fff1d6'); gr.addColorStop(1, '#f6e2bf'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.filter = 'blur(6px)';
  for (const [x, w, h, cor] of [[20, 150, 150, '#e9d7bf'], [190, 120, 190, '#f1e3cf'], [330, 170, 130, '#e3cdb3']]) { g.fillStyle = cor; g.fillRect(x, 512 - h - 40, w, h + 40); g.fillStyle = '#c9775a'; g.beginPath(); g.moveTo(x - 10, 512 - h - 40); g.lineTo(x + w / 2, 512 - h - 90); g.lineTo(x + w + 10, 512 - h - 40); g.fill(); g.fillStyle = 'rgba(150,175,200,.7)'; g.fillRect(x + 20, 512 - h, 30, 30); g.fillRect(x + w - 50, 512 - h, 30, 30); }
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${120 + rnd() * 50},${165 + rnd() * 40},${90 + rnd() * 30},.75)`; g.beginPath(); g.arc(rnd() * 512, 250 + rnd() * 130, 35 + rnd() * 55, 0, 7); g.fill(); }
});
const foraM = add(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshBasicMaterial({ map: fora, color: new THREE.Color(2.4, 2.25, 2.0) }), .2, 1.6, ZB - 1.6, false, false);

// cortinas onduladas bege (semi-translúcidas)
const cortTex = ctex(256, 512, g => {
  for (let x = 0; x < 256; x++) { const v = .82 + .18 * Math.sin(x / 256 * Math.PI * 7) * Math.sin(x / 256 * Math.PI * 2.3 + 1); g.fillStyle = `rgb(${Math.round(240 * v)},${Math.round(226 * v)},${Math.round(196 * v)})`; g.fillRect(x, 0, 1, 512); }
  grain(g, 256, 512, 2500, .05);
});
function cortina(x, w) {
  const geo = new THREE.PlaneGeometry(w, 2.15, 40, 1); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .035);
  geo.computeVertexNormals();
  const m = add(geo, std('#fff', { map: cortTex, side: THREE.DoubleSide, transparent: true, opacity: .92, emissive: '#ffdcaa', emissiveIntensity: .18 }), x, 1.48, ZB + .14, true, true);
  return m;
}
cortina(WIN.x0 - .22, .62); cortina(WIN.x1 + .22, .62);
add(new THREE.CylinderGeometry(.015, .015, 2.6, 8), std('#2b2b2b'), .2, 2.58, ZB + .16).rotation.z = Math.PI / 2;
for (let i = 0; i < 10; i++) add(new THREE.TorusGeometry(.03, .007, 6, 16), std('#333'), WIN.x0 - .5 + (i < 5 ? i * .1 : 1.6 + i * .1), 2.58, ZB + .16);

// cama (esquerda) com coberta listrada vermelho/marrom
const listras = ctex(512, 256, g => { const c = ['#8e2f22', '#a8452c', '#6e2a1d', '#b8653a', '#7d3322']; for (let i = 0; i < 26; i++) { g.fillStyle = c[i % 5]; g.fillRect(i * 20, 0, 20, 256); } g.fillStyle = 'rgba(240,200,150,.5)'; for (let i = 0; i < 26; i += 3) g.fillRect(i * 20 + 8, 0, 3, 256); grain(g, 512, 256, 3000, .08); });
add(box(1.05, .32, 2.1), std('#6d4428'), X0 + .58, .16, -.65);
add(rbox(1.0, .2, 2.0, .06), std('#e9e5df'), X0 + .58, .42, -.65);
add(rbox(1.04, .1, 1.45, .05), std('#fff', { map: listras }), X0 + .58, .55, -.35);
add(rbox(.7, .14, .36, .07), std('#f1ede6'), X0 + .58, .58, -1.45);
add(box(1.05, .8, .07), std('#6d4428'), X0 + .58, .4, -1.68);

// escrivaninha + cadeira (direita)
const madeira = std('#b27a46', { roughness: .7 });
add(box(1.2, .05, .6), madeira, X1 - .7, .76, -1.45);
for (const [dx, dz] of [[-.55, -.25], [.55, -.25], [-.55, .25], [.55, .25]]) add(box(.05, .76, .05), madeira, X1 - .7 + dx, .38, -1.45 + dz);
const cadeira = new THREE.Group(); S.add(cadeira); cadeira.position.set(1.45, 0, -.5);
for (const [g, y, z] of [[box(.45, .04, .45), .46, 0], [box(.45, .5, .04), .72, -.21]]) { const m = new THREE.Mesh(g, madeira); m.position.set(0, y, z); m.castShadow = m.receiveShadow = true; cadeira.add(m); }
for (const [dx, dz] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) { const m = new THREE.Mesh(box(.035, .46, .035), madeira); m.position.set(dx, .23, dz); m.castShadow = true; cadeira.add(m); }
add(new THREE.CylinderGeometry(.05, .045, .12, 16), std('#c6392c'), X1 - .35, .84, -1.55);
for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(.006, .006, .16, 6), std(['#2e6fd0', '#f0c230', '#3da04a'][i]), X1 - .36 + i * .015, .93, -1.55);
add(box(.3, .01, .22), std('#f6f3ee'), X1 - .85, .79, -1.45);

// mural de cortiça com bilhetes + estante com livros (parede do fundo)
add(box(.62, .48, .03), std('#b98f5a'), X1 - .7, 1.6, ZB + .02);
for (let i = 0; i < 6; i++) add(box(.12, .1, .005), std(['#f5e46a', '#f4f0e6', '#86c3e8', '#f29bb5'][i % 4]), X1 - .9 + (i % 3) * .19, 1.5 + Math.floor(i / 3) * .2, ZB + .04);
add(box(.9, .03, .22), madeira, X0 + .75, 1.55, ZB + .11);
let bx = X0 + .36; for (let i = 0; i < 11; i++) { const h = .16 + rnd() * .1, w = .035 + rnd() * .03; add(box(w, h, .16), std(['#c0392b', '#2c5f9e', '#e8b33a', '#3b8a4a', '#7b4ea3', '#e06c2f'][i % 6]), bx + w / 2, 1.565 + h / 2, ZB + .11); bx += w + .006; }
add(new THREE.CylinderGeometry(.05, .04, .08, 12), std('#c46a3c'), X0 + 1.08, 1.6, ZB + .11);
add(new THREE.SphereGeometry(.07, 12, 8), std('#4f9a45'), X0 + 1.08, 1.69, ZB + .11);

// tapete redondo listrado
const tap = ctex(512, 512, g => { for (let r = 256, i = 0; r > 0; r -= 26, i++) { g.fillStyle = ['#3e5c8c', '#e9e1cf', '#2f4b78', '#d8cdb4'][i % 4]; g.beginPath(); g.arc(256, 256, r, 0, 7); g.fill(); } grain(g, 512, 512, 4000, .06); });
add(new THREE.CircleGeometry(.95, 48), std('#fff', { map: tap, transparent: true }), .3, .004, .35, false).rotation.x = -Math.PI / 2;

// ------------------------------------------------ detalhes do quarto
const pint = (base, { borda = .35, luz = .18 } = {}) => ctex(256, 256, g => {     // textura "pintada": chapado + pincel + borda escura + brilho
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) { g.strokeStyle = rnd() > .5 ? `rgba(255,240,220,${.03 + rnd() * .05})` : `rgba(40,20,10,${.03 + rnd() * .05})`; g.lineWidth = 2 + rnd() * 5; g.beginPath(); const x = rnd() * 256, y = rnd() * 256; g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 40, y + (rnd() - .5) * 6); g.stroke(); }
  g.strokeStyle = `rgba(35,18,8,${borda})`; g.lineWidth = 10; g.strokeRect(0, 0, 256, 256);
  g.fillStyle = `rgba(255,245,225,${luz})`; g.fillRect(6, 6, 244, 10);
  grain(g, 256, 256, 1500, .06);
});
const P = (cor, o = {}) => std('#fff', { map: pint(cor), roughness: .8, ...o });
// criado-mudo + abajur + despertador travado em 4:12
const noite = add(box(.42, .5, .36), P('#8a5a35'), -1.05, .25, -1.62); add(box(.36, .012, .02), P('#5e3a20'), -1.05, .33, -1.44);
add(new THREE.CylinderGeometry(.06, .08, .05, 20), P('#3f3a36'), -1.15, .525, -1.65);
add(new THREE.CylinderGeometry(.012, .012, .22, 8), P('#3f3a36'), -1.15, .66, -1.65);
add(new THREE.CylinderGeometry(.08, .13, .16, 24, 1, true), std('#f3e6cf', { emissive: '#ffd9a0', emissiveIntensity: .5, side: THREE.DoubleSide }), -1.15, .8, -1.65);
const relTex = ctex(256, 128, g => { g.fillStyle = '#1b1514'; g.fillRect(0, 0, 256, 128); g.font = 'bold 86px monospace'; g.fillStyle = '#ff4a36'; g.shadowColor = '#ff2a10'; g.shadowBlur = 14; g.textAlign = 'center'; g.fillText('4:12', 128, 96); });
const desp = add(box(.16, .08, .07), P('#2a2624'), -.93, .54, -1.6);
add(new THREE.PlaneGeometry(.13, .06), new THREE.MeshBasicMaterial({ map: relTex, color: new THREE.Color(1.6, 1.6, 1.6) }), -.93, .54, -1.564, false, false);
// mochila térmica amarela de entregador na cadeira + capacete na mesa
const moch = add(box(.36, .38, .26), P('#e4ab2e', {}), X1 - .3, .19, .9); add(box(.3, .06, .27), P('#c98f1d'), X1 - .3, .36, .9); add(box(.22, .1, .005), P('#2b2b2b'), X1 - .3, .22, 1.035);
const capacete = add(new THREE.SphereGeometry(.14, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), P('#2c2f38', { roughness: .35 }), X1 - .45, .79, -1.38);
add(new THREE.CylinderGeometry(.145, .145, .02, 24), P('#1d1f25'), X1 - .45, .79, -1.38);
add(box(.18, .06, .02), std('#9fc4e6', { roughness: .1, transparent: true, opacity: .7 }), X1 - .45, .86, -1.25);
// pôster, relógio de parede (também travado), tomada, interruptor
const poster = ctex(256, 360, g => { const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#2c3e6b'); gr.addColorStop(1, '#d26a3c'); g.fillStyle = gr; g.fillRect(0, 0, 256, 360); g.fillStyle = '#f3c24a'; g.beginPath(); g.arc(128, 150, 60, 0, 7); g.fill(); g.fillStyle = '#1b1b25'; g.fillRect(0, 230, 256, 130); g.fillStyle = '#f5efe2'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('MOTO', 128, 300); g.font = 'bold 24px sans-serif'; g.fillText('CLUBE SP', 128, 334); g.strokeStyle = '#f5efe2'; g.lineWidth = 10; g.strokeRect(0, 0, 256, 360); grain(g, 256, 360, 3000, .08); });
add(new THREE.PlaneGeometry(.42, .59), std('#fff', { map: poster }), X0 + .75, 2.1, ZB + .015, false);
const relP = ctex(256, 256, g => { g.fillStyle = '#f7f2e8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#c0392b'; g.stroke(); g.strokeStyle = '#333'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 95, 128 + Math.sin(a) * 95); g.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.stroke(); }
  const ah = (4 + 12 / 60) / 12 * Math.PI * 2 - Math.PI / 2, am = 12 / 60 * Math.PI * 2 - Math.PI / 2; g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(ah) * 55, 128 + Math.sin(ah) * 55); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(am) * 85, 128 + Math.sin(am) * 85); g.stroke(); });
add(new THREE.CircleGeometry(.15, 32), std('#fff', { map: relP }), X1 - .7, 2.15, ZB + .02, false);
for (const [x, y] of [[X0 + 1.4, .3], [1.3, 1.15]]) { add(box(.08, .11, .015), P('#f1ece2'), x, y, ZB + .01); }
// roupa jogada no chão e chinelos perto da cama
const roupa = ctex(256, 256, g => { g.fillStyle = '#4a6fa5'; g.beginPath(); g.moveTo(40, 70); g.quadraticCurveTo(128, 40, 216, 70); g.lineTo(240, 120); g.lineTo(200, 130); g.lineTo(205, 220); g.quadraticCurveTo(128, 240, 50, 215); g.lineTo(58, 130); g.lineTo(16, 118); g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,30,60,.6)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(70 + i * 25, 120); g.quadraticCurveTo(90 + i * 25, 160, 75 + i * 25, 200); g.stroke(); } });
const r1 = add(new THREE.PlaneGeometry(.42, .42), std('#fff', { map: roupa, transparent: true, alphaTest: .4 }), -.55, .008, .95, false); r1.rotation.set(-Math.PI / 2, 0, .6);
for (const [x, rz] of [[-1.05, .3], [-.88, -.1]]) { const ch = add(rbox(.1, .02, .25, .009), P('#2f74c9'), x, .012, .2); ch.rotation.y = rz; }
// peitoril da janela com vasinho
add(box(WIN.x1 - WIN.x0 + .3, .04, .22), P('#efe9df'), (WIN.x0 + WIN.x1) / 2, WIN.y0 - .06, ZB + .1);
add(new THREE.CylinderGeometry(.05, .04, .09, 14), P('#c46a3c'), WIN.x1 - .2, WIN.y0, ZB + .1);
for (let i = 0; i < 5; i++) { const f = add(new THREE.SphereGeometry(.035, 10, 8), std('#5aa34a'), WIN.x1 - .2 + (rnd() - .5) * .07, WIN.y0 + .07 + rnd() * .06, ZB + .1 + (rnd() - .5) * .05); f.scale.set(1, 1.5, .6); }
// franja do tapete
for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; const fr = add(box(.008, .002, .06), std('#e9e1cf'), .3 + Math.cos(a) * .98, .005, .35 + Math.sin(a) * .98, false); fr.rotation.y = -a + Math.PI / 2; }

// acabamento ilustrado: textura pintada nos móveis sem textura + contorno fino nas quinas
const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .42 });
const cacheP = {};
S.traverse(m => {
  if (!m.isMesh || m.material === parede || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'CircleGeometry') return;
  m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s);
  if (Math.max(s.x, s.y, s.z) > 2.2 || Math.max(s.x, s.y, s.z) < .03) return;
  if (m.material.isMeshStandardMaterial && !m.material.map && !m.material.transparent && m.material.emissiveIntensity < .2) {
    const hex = '#' + m.material.color.getHexString(); cacheP[hex] = cacheP[hex] || pint(hex); m.material = m.material.clone(); m.material.map = cacheP[hex]; m.material.color.set('#fff');
  }
  if (m.geometry.type !== 'SphereGeometry') m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat));
});

// ------------------------------------------------ luz (contraluz da janela)
const SOL = new THREE.Color('#ffcf8f');
const sol = new THREE.DirectionalLight(SOL, 5.2); sol.position.set(-1.3, 5.2, -9.5); sol.target.position.set(.4, 0, .8); S.add(sol, sol.target);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4;
S.add(new THREE.HemisphereLight('#b8c6e0', '#6b5140', 1.15));
const reb = new THREE.PointLight('#ffb978', 1.6, 0, 2); reb.position.set(.4, 1.0, 1.6); S.add(reb);
const janelaLuz = new THREE.PointLight('#ffe3b8', 2.2, 0, 2); janelaLuz.position.set(.2, 1.6, ZB + .3); S.add(janelaLuz);

// feixe volumétrico + poeira dentro dele
const sdir = new THREE.Vector3().subVectors(sol.target.position, sol.position).normalize();
{ const c = [[WIN.x0 + .04, WIN.y0 + .04], [WIN.x1 - .04, WIN.y0 + .04], [WIN.x1 - .04, WIN.y1 - .04], [WIN.x0 + .04, WIN.y1 - .04]], Lb = 4.2, pos = [], al = [];
  const P = (x, y, k) => { const v = new THREE.Vector3(x, y, ZB - .02).addScaledVector(sdir, k * Lb); pos.push(v.x, v.y, v.z); al.push(k); };
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; P(a[0], a[1], 0); P(b[0], b[1], 0); P(b[0], b[1], 1); P(a[0], a[1], 0); P(b[0], b[1], 1); P(a[0], a[1], 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('al', new THREE.Float32BufferAttribute(al, 1));
  S.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#ffd7a0') } },
    vertexShader: 'attribute float al; varying float vA; void main(){ vA=al; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 c; varying float vA; void main(){ gl_FragColor=vec4(c*.045*pow(1.-vA,1.3),1.); }' }))); }
const poeira = (() => {
  const N = 380, pos = new Float32Array(N * 3), base = [];
  for (let i = 0; i < N; i++) { const v = new THREE.Vector3(WIN.x0 + rnd() * (WIN.x1 - WIN.x0), WIN.y0 + rnd() * (WIN.y1 - WIN.y0), ZB).addScaledVector(sdir, rnd() * 4); base.push([v.x, v.y, v.z, rnd() * 6]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sp = ctex(32, 32, x => { const r = x.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,244,220,1)'); r.addColorStop(1, 'rgba(255,244,220,0)'); x.fillStyle = r; x.fillRect(0, 0, 32, 32); });
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .014, map: sp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.8, 1.6, 1.3) })); S.add(p);
  p.up = t => { base.forEach((q, i) => { pos[i * 3] = q[0] + Math.sin(t * .35 + q[3]) * .06; pos[i * 3 + 1] = q[1] + Math.sin(t * .22 + q[3] * 2) * .05 - (t * .02) % .1; pos[i * 3 + 2] = q[2]; }); g.attributes.position.needsUpdate = true; };
  return p;
})();

// ------------------------------------------------ boneco (plano com textura SVG + luz de recorte)
const U = 1.70 / 1000, PX = 2048, CW = Math.round(PX * VB.w / VB.h);
const can = document.createElement('canvas'); can.width = CW; can.height = PX; const cg = can.getContext('2d');
const ptex = new THREE.CanvasTexture(can); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
const pmat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
  uniforms: { map: { value: ptex }, uAmb: { value: new THREE.Color(.78, .74, .74) }, uRim: { value: new THREE.Color(1.25, .95, .6) }, uL: { value: new THREE.Vector2(-.6, .8) }, uTx: { value: new THREE.Vector2(1 / CW, 1 / PX) }, uRimK: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; uniform vec3 uAmb,uRim; uniform vec2 uL,uTx; uniform float uRimK; varying vec2 vUv;
    float A(vec2 o){ return texture2D(map, vUv+o*uTx).a; }
    void main(){ vec4 c=texture2D(map,vUv); if(c.a<.5) discard;
      vec2 l=normalize(uL); float e=0.; for(int i=1;i<=5;i++){ e+=1.-A(l*float(i)*3.); } e/=5.;
      float g=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; g+=1.-A(vec2(cos(a),sin(a))*4.); } g/=8.;
      vec3 col=c.rgb*uAmb + uRim*smoothstep(.05,.8,e)*.85*uRimK + vec3(1.,.85,.6)*smoothstep(.1,.9,g)*.12*uRimK;
      gl_FragColor=vec4(col,1.); }` });
const heroi = new THREE.Mesh(new THREE.PlaneGeometry(VB.w * U, VB.h * U), pmat); heroi.castShadow = true;
heroi.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: ptex, alphaTest: .5 });
heroi.position.set((VB.x + VB.w / 2) * U, -(VB.y + VB.h / 2) * U, 0);
const boneco = new THREE.Group(); boneco.rotation.order = 'YXZ'; boneco.add(heroi); S.add(boneco);   // origem do grupo = entre os pés
const ao = new THREE.Mesh(new THREE.PlaneGeometry(.8, .34), new THREE.MeshBasicMaterial({ map: ctex(128, 64, g => { const r = g.createRadialGradient(64, 32, 2, 64, 32, 62); r.addColorStop(0, 'rgba(25,14,8,.6)'); r.addColorStop(1, 'rgba(25,14,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 64); }), transparent: true, depthWrite: false }));
ao.rotation.x = -Math.PI / 2; S.add(ao);
let ultimo = '';
async function desenha(o) {
  const k = JSON.stringify(o); if (k === ultimo) return; ultimo = k;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg({ ...o, fontURL: fontB64 })); await img.decode();
  cg.clearRect(0, 0, CW, PX); cg.drawImage(img, 0, 0, CW, PX); ptex.needsUpdate = true;
}
// nuvens de poeira do tombo
const puffTex = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(235,215,185,.9)'); r.addColorStop(.6, 'rgba(225,200,170,.45)'); r.addColorStop(1, 'rgba(225,200,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const puffs = [...Array(9)].map((_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); sp.userData = { a: i / 9 * Math.PI * 2 + rnd() * .4, v: .35 + rnd() * .35 }; S.add(sp); return sp; });
const rastros = [...Array(10)].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); S.add(sp); return sp; });
function rastro(t, x, z, a, b) {   // fiapos de poeira que ficam pra trás dos pés durante o deslize
  rastros.forEach((p, i) => { const born = a + i * (b - a) / 10, age = (t - born) / .6; if (t < a || t > b + .6 || age < 0 || age > 1) { p.visible = false; return; }
    p.visible = true; const bx = -.35 + 1.45 * Math.min(1, Math.max(0, (born - a) / (b - a))) ; p.position.set(bx + (i % 2 ? .08 : -.08), .05 + age * .08, z + .05); p.scale.setScalar(.08 + age * .2); p.material.opacity = (1 - age) * .55; });
}
function poeiraTombo(t0, t, x, z) {
  const k = (t - t0) / .9;
  puffs.forEach(p => { if (k < 0 || k > 1) { p.visible = false; return; } p.visible = true; const d = Math.sqrt(k) * p.userData.v; p.position.set(x + Math.cos(p.userData.a) * d, .08 + k * .12 + Math.abs(Math.sin(p.userData.a)) * .05, z + Math.sin(p.userData.a) * d * .5); p.scale.setScalar(.15 + k * .35); p.material.opacity = (1 - k) * .8; });
}

// ------------------------------------------------ câmera e pós
const cam = new THREE.PerspectiveCamera(40, W / H, .05, 60);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(S, cam));
const bokeh = new BokehPass(S, cam, { focus: 2.5, aperture: .05, maxblur: .016 }); composer.addPass(bokeh);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .38, .65, .88));
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv;
    float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec2 d=vUv-.5; float ab=dot(d,d)*.006;
      vec3 c=vec3(texture2D(tDiffuse,vUv+d*ab).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d*ab).b);
      float l=dot(c,vec3(.299,.587,.114));
      c=mix(c, c*vec3(1.07,1.0,.86), .65);                                    // quente
      c+=mix(vec3(.025,.02,.05), vec3(.03,.012,-.02), smoothstep(.15,.85,l)); // sombras arroxeadas, luz dourada
      c=c*.94+.035;                                                            // preto levantado
      vec2 v=d; v.x*=.62; c*=clamp(1.-dot(v,v)*1.15,0.,1.);                    // vinheta
      c+=(r(vUv*vec2(1080.,1920.)+fract(time*7.31))-.5)*.065;                  // granulado
      gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade);

// ================================================ EP 1 completo (sincronizado com a narração)
const TEMPOS = await fetch('../audio/ep1-tempos-atual.json').then(r => r.json());
const ANC = TEMPOS.ancoras;   // [tempo da narração nova, tempo do roteiro original]
const WARP = T => { for (let i = 1; i < ANC.length; i++) if (T <= ANC[i][0]) { const [a0, b0] = ANC[i - 1], [a1, b1] = ANC[i]; return b0 + (b1 - b0) * (T - a0) / Math.max(1e-6, a1 - a0); } return T; };
const LEG = TEMPOS.legenda;
const cap = document.getElementById('cap'), labs = document.getElementById('labs'), titulo = document.getElementById('titulo');
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const back = x => { const c1 = 1.7; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lin = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const PISCA = [3.3, 7.95, 9.5, 13.0, 16.2, 30.4, 33.9, 39.0, 45.2];
const pisca = t => PISCA.some(p => t > p && t < p + .11);
const resp = t => Math.sin(t * 2.6);

// celular
const cel = add(rbox(.075, .15, .012, .01), std('#1c1d22', { roughness: .3 }), 0, 0, 0); cel.visible = false;
{ const tela = new THREE.Mesh(new THREE.BoxGeometry(.065, .13, .002), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .75, 1.3) })); tela.position.z = .007; cel.add(tela); }
// caneca na mesa
const caneca = new THREE.Group(); S.add(caneca);
{ const corpo = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .1, 24), P('#d8473a')); corpo.castShadow = true; caneca.add(corpo);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(.03, .009, 8, 20), P('#d8473a')); alca.position.x = .05; caneca.add(alca);
  const cafe = new THREE.Mesh(new THREE.CircleGeometry(.04, 20), std('#3b2416')); cafe.rotation.x = -Math.PI / 2; cafe.position.y = .045; caneca.add(cafe); }
const CAN0 = [1.22, .835, -1.25];

// fumaça e brilho nas mãos
const fumTex = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(225,220,215,.85)'); r.addColorStop(1, 'rgba(225,220,215,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const fumos = [...Array(24)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex, transparent: true, depthWrite: false })); S.add(s); s.visible = false; return s; });
const brasa = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexFn(), color: new THREE.Color(2.2, .9, .3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(s); s.visible = false; return s; });
function glowTexFn() { return ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); }
function fumaca(t, maos, k) {
  fumos.forEach((s, i) => { if (!maos || k <= 0) { s.visible = false; return; } const m = maos[i % 2], ph = ((t * .9 + i / 12) % 1);
    s.visible = true; s.position.set(m[0] + Math.sin(i * 7 + t * 2) * .03 * (1 + ph * 3), m[1] + ph * .5, m[2] + .02); s.scale.setScalar(.05 + ph * .22); s.material.opacity = k * (1 - ph) * .7; });
  brasa.forEach((s, i) => { if (!maos || k <= 0) { s.visible = false; return; } s.visible = true; s.position.set(maos[i][0], maos[i][1], maos[i][2] + .03); s.scale.setScalar(.12 + .03 * Math.sin(t * 20 + i)); s.material.opacity = k * .8; });
}

// caçadora lá fora (silhueta contra o sol, segurando o detector)
const jessSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -1060 400 1080" width="400" height="1080">
<g stroke="#1a1c26" stroke-width="5" stroke-linejoin="round">
<path d="M-70,-700 Q0,-720 70,-700 L96,-120 Q0,-100 -96,-120Z" fill="#525868"/>
<path d="M-10,-700 L0,-560 L10,-700" fill="#3c4150"/>
<path d="M-60,-690 C-90,-600 -96,-500 -40,-430 L20,-470" fill="none" stroke="#525868" stroke-width="34" stroke-linecap="round"/>
<path d="M60,-690 C90,-600 80,-520 34,-470" fill="none" stroke="#525868" stroke-width="34" stroke-linecap="round"/>
<rect x="-22" y="-520" width="66" height="96" rx="10" fill="#22252e"/><rect x="-12" y="-508" width="46" height="44" rx="4" fill="#7dff9a"/>
<path d="M-40,-120 L-42,0 M40,-120 L42,0" stroke="#2a2d38" stroke-width="30"/>
<circle cx="0" cy="-805" r="88" fill="#8a6650"/><path d="M-90,-805 C-96,-900 -40,-930 0,-928 C50,-930 96,-900 90,-820 C70,-860 30,-872 0,-860 C-30,-872 -70,-860 -90,-805Z" fill="#2b211c"/>
<circle cx="0" cy="-945" r="34" fill="#2b211c"/>
<path d="M-40,-806 L-14,-800 M14,-800 L40,-806" stroke="#1d1411" stroke-width="10" stroke-linecap="round"/><ellipse cx="-27" cy="-785" rx="6" ry="8" fill="#1d1411"/><ellipse cx="27" cy="-785" rx="6" ry="8" fill="#1d1411"/>
<path d="M-12,-748 L12,-748" stroke="#1d1411" stroke-width="5" stroke-linecap="round"/></g></svg>`;
const jessTex = await (async () => { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 1080; const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(jessSVG); await im.decode(); cv.getContext('2d').drawImage(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const jess = new THREE.Mesh(new THREE.PlaneGeometry(.4 * 1.65, 1.08 * 1.65), new THREE.MeshBasicMaterial({ map: jessTex, transparent: true, alphaTest: .5, color: new THREE.Color(.11, .1, .13) }));
jess.position.set(.15, .25 + .82, ZB - 1.1); S.add(jess);
const jessTela = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexFn(), color: new THREE.Color(.8, 3.5, 1.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); jessTela.position.set(.152, 1.07 + .35, ZB - 1.08); jessTela.scale.setScalar(.12); S.add(jessTela);

// ------------------------------------------------ cena de ciência (separada)
const SC = new THREE.Scene();
SC.background = new THREE.Color('#1b1420');
{ const bg = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), new THREE.MeshBasicMaterial({ map: ctex(512, 512, g => { const r = g.createRadialGradient(256, 220, 20, 256, 256, 360); r.addColorStop(0, '#6a4a3a'); r.addColorStop(.5, '#3a2830'); r.addColorStop(1, '#140f18'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 8000, .05); }) }));
  bg.position.set(0, 0, -8); SC.add(bg);
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexFn(), color: new THREE.Color(1.4, .9 + rnd() * .3, .5), transparent: true, opacity: .25 + rnd() * .3, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set((rnd() - .5) * 14, (rnd() - .5) * 8, -6 + rnd() * 2); s.scale.setScalar(.3 + rnd() * .8); SC.add(s); } }
SC.add(new THREE.HemisphereLight('#c9b8ff', '#3a2418', 1.3));
{ const k = new THREE.DirectionalLight('#ffd2a0', 3.2); k.position.set(-3, 5, 4); SC.add(k); const r = new THREE.DirectionalLight('#ff9e5e', 2.6); r.position.set(2, 2, -5); SC.add(r); }
// ruído de valor (fbm) para relevo microscópico realista
const hsh = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hsh(xi, yi, s), b = hsh(xi + 1, yi, s), c2 = hsh(xi, yi + 1, s), d = hsh(xi + 1, yi + 1, s); return a + (b - a) * u + (c2 - a) * v + (a - b - c2 + d) * u * v; };
const fbm = (x, y, s, o = 5) => { let f = 0, a = .5, k = 1; for (let i = 0; i < o; i++) { f += a * vnoise(x * k, y * k, s + i); k *= 2.03; a *= .5; } return f; };
function relevo(tipo, sinal, sd) {   // superfície vista no microscópio: picos irregulares (asperezas) + textura fina
  const L = 5, P = 1.6, g = new THREE.PlaneGeometry(L, P, 320, 100), p = g.attributes.position, cor = [], base = new THREE.Color(tipo === 'pele' ? '#e7a184' : '#8a5634');
  let hmax = 0; const hs = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    let h = Math.pow(fbm(x * 1.6 + 3, y * 1.6, sd), 2.2) * .9;                     // picos grandes
    h += fbm(x * 7, y * 7, sd + 9, 4) * .08;                                          // rugosidade média
    if (tipo === 'pele') h -= Math.max(0, .5 - fbm(x * 22, y * 22, sd + 3, 2)) * .05; // poros
    else h += Math.sin(y * 70 + fbm(x * 3, y * 3, sd + 5) * 6) * .012;                // fibras da madeira
    hs.push(h); hmax = Math.max(hmax, h); p.setZ(i, h);
  }
  for (const h of hs) { const k = .55 + .6 * (h / hmax); cor.push(base.r * k, base.g * k, base.b * k); }   // fundo dos vales mais escuro
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: tipo === 'pele' ? .5 : .8, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2 * sinal; return m;
}
const chao = relevo('madeira', 1, 7); SC.add(chao);
const topo = relevo('pele', -1, 31); topo.rotation.z = Math.PI; SC.add(topo);
const blocoTopo = new THREE.Mesh(new THREE.BoxGeometry(5, .9, 1.6), new THREE.MeshStandardMaterial({ color: '#c98a6e', roughness: .6 })); SC.add(blocoTopo);
const blocoChao = new THREE.Mesh(new THREE.BoxGeometry(5, .9, 1.6), new THREE.MeshStandardMaterial({ color: '#5e3a22', roughness: .85 })); blocoChao.position.y = -.45; SC.add(blocoChao);
SC.fog = new THREE.Fog('#1b1420', 5, 11);
{ const f = new THREE.DirectionalLight('#fff0dc', 1.2); f.position.set(0, 2, 6); SC.add(f); const b = new THREE.DirectionalLight('#ffc9a8', 2.2); b.position.set(-1, -4, 5); SC.add(b); }
// lagartixa (desenho em textura) e os pelinhos (cerdas)
const gTex = await (async () => { const im = new Image(); im.src = 'lagartixa.svg'; await im.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = 1024; cv.getContext('2d').drawImage(im, 0, 0, 1024, 1024); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const lagartixa = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: gTex, transparent: true, alphaTest: .3, roughness: .8 }));
const paredeL = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshStandardMaterial({ map: tinta, roughness: .9 }));
const grupoL = new THREE.Group(); grupoL.add(paredeL); lagartixa.position.z = .02; lagartixa.rotation.z = -.35; grupoL.add(lagartixa); SC.add(grupoL);
const fioGeo = (() => { const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.02, .35, 0), new THREE.Vector3(.09, .7, 0), new THREE.Vector3(.2, .95, 0)]);
  const g = new THREE.TubeGeometry(curva, 24, .022, 7, false), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = Math.max(0, Math.min(1, p.getY(i) / .95)), k = 1 - .7 * v; const c0 = curva.getPoint(v); p.setX(i, c0.x + (p.getX(i) - c0.x) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
const NCER = 1100, cerdas = new THREE.InstancedMesh(fioGeo, new THREE.MeshStandardMaterial({ color: '#d2b07a', roughness: .45, metalness: .05 }), NCER);
const espat = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 10, 6), new THREE.MeshStandardMaterial({ color: '#e8cf9c', roughness: .4 }), NCER * 4);
{ const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), tip = new THREE.Vector3(); let i = 0, j = 0;
  for (let a = 0; a < 33; a++) for (let b = 0; b < 33 && i < NCER; b++) {
    const h = .8 + rnd() * .5, pos = new THREE.Vector3((a - 16) * .1 + (rnd() - .5) * .06, 0, (b - 16) * .1 + (rnd() - .5) * .06);
    e.set((rnd() - .5) * .25, rnd() * Math.PI * .4 - .2, (rnd() - .5) * .25); q.setFromEuler(e); M.compose(pos, q, new THREE.Vector3(1, h, 1)); cerdas.setMatrixAt(i++, M);
    for (let k = 0; k < 4; k++) { tip.set(.2 + (rnd() - .5) * .06, .95 + (rnd() - .5) * .04, (rnd() - .5) * .06).applyMatrix4(M); const S = new THREE.Matrix4().compose(tip, new THREE.Quaternion(), new THREE.Vector3(1.4, .45, 1.4)); espat.setMatrixAt(j++, S); }
  } }
const pisoC = new THREE.Mesh(new THREE.PlaneGeometry(8, 8, 80, 80), new THREE.MeshStandardMaterial({ color: '#9c7b52', roughness: .8 })); pisoC.rotation.x = -Math.PI / 2; pisoC.position.y = -.02;
const grupoC = new THREE.Group(); grupoC.add(cerdas, espat, pisoC); SC.add(grupoC);
{ const vidro = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: '#7fc3c8', roughness: .15, transparent: true, opacity: .35, side: THREE.DoubleSide })); vidro.rotation.x = Math.PI / 2; vidro.position.y = 1.17; grupoC.add(vidro); }
const setaTex = ctex(256, 128, g => { g.fillStyle = '#f3b734'; g.strokeStyle = '#2a1f08'; g.lineWidth = 8; g.beginPath(); g.moveTo(10, 44); g.lineTo(170, 44); g.lineTo(170, 14); g.lineTo(246, 64); g.lineTo(170, 114); g.lineTo(170, 84); g.lineTo(10, 84); g.closePath(); g.fill(); g.stroke(); });
const seta = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshBasicMaterial({ map: setaTex, transparent: true, depthTest: false })); SC.add(seta);

// close da mão grudando na parede (peças planas encostadas na superfície da parede)
const svgTex = async (src, w, h) => { const im = new Image(); im.src = src; await im.decode(); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const [texMao, texAnt] = await Promise.all([svgTex('mao-parede.svg', 1024, 1024), svgTex('antebraco.svg', 512, 1194)]);
const PAR = X1 - .001;   // superfície da parede direita
const maoP = new THREE.Mesh(new THREE.PlaneGeometry(.26, .26), new THREE.MeshBasicMaterial({ map: texMao, transparent: true, alphaTest: .4, color: new THREE.Color(.92, .9, .88) }));
const antP = new THREE.Mesh(new THREE.PlaneGeometry(.2, .3), new THREE.MeshBasicMaterial({ map: texAnt, transparent: true, alphaTest: .4, color: new THREE.Color(.92, .9, .88) }));
maoP.rotation.y = antP.rotation.y = -Math.PI / 2; maoP.castShadow = antP.castShadow = true; S.add(maoP, antP);
const anelTex = ctex(128, 128, g => { g.strokeStyle = 'rgba(255,245,225,.95)'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); });
const aneis = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: anelTex, transparent: true, depthWrite: false })); s.visible = false; S.add(s); return s; });
const brilhoMao = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexFn(), color: new THREE.Color(2.4, 1.0, .35), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); brilhoMao.visible = false; S.add(brilhoMao);
const lascas = [...Array(10)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); s.visible = false; s.userData.a = rnd() * 6.28; s.userData.v = .1 + rnd() * .15; S.add(s); return s; });

// rótulos em 3D (texto amarelo em minúsculo, como na referência)
const labEls = {};
function rotulo(id, txt, pos, k, cena) {
  let el = labEls[id]; if (!el) { el = document.createElement('div'); el.className = 'lab'; labs.appendChild(el); labEls[id] = el; }
  if (k <= 0) { el.style.display = 'none'; return; }
  const v = new THREE.Vector3(...pos).project(cam); el.style.display = 'block'; el.textContent = txt;
  el.style.left = ((v.x + 1) / 2 * W) + 'px'; el.style.top = ((1 - v.y) / 2 * H) + 'px'; el.style.transform = `translate(-50%,-50%) scale(${.6 + .4 * Math.min(1, k)})`; el.style.opacity = Math.min(1, k * 2);
}
const ROT = [];   // pedidos do quadro: [id, txt, pos, k]

// ------------------------------------------------ planos
const renderPass = composer.passes[0];
window.renderFrame = async (T) => {
  const t = WARP(T);
  let o, x = .3, z = .3, cp, lk, fov = 40, ap = .05, queda = 0, amassa = 0, shake = 0, cai = 0, deitado = false, rola = 0, flash = 0, cena = S, maosFum = null, kFum = 0, foco = null;
  ROT.length = 0; cel.visible = false; maoP.visible = antP.visible = brilhoMao.visible = false; aneis.forEach(a => a.visible = false); lascas.forEach(a => a.visible = false); poeiraTombo(-9, t, -9, 0); rastro(-9, -9, 0, 0, 0);
  caneca.position.set(...CAN0); caneca.rotation.set(0, 0, 0); cadeira.position.set(1.45, 0, -.5); cadeira.rotation.set(0, 0, 0);
  jess.visible = jessTela.visible = t > 41 && t < 45; foraM.material.color.setRGB(...(t > 41.5 && t < 44.75 ? [1.15, 1.08, 1.0] : [2.4, 2.25, 2.0]));
  titulo.style.opacity = 0;

  if (t < 1.55) {                      // 1. close: cochilando em pé, acorda no susto
    const acorda = t > .44;
    o = { expr: !acorda ? 'dormindo' : (t < .6 ? 'susto' : 'neutro'), inclina: !acorda ? 7 * Math.sin(t * 2.2) + 4 : -2, olhar: acorda ? .4 * Math.sin(t * 14) : 0 };
    amassa = acorda ? Math.exp(-(t - .44) * 12) * -.5 : 0; shake = acorda && t < .62 ? .006 : 0;
    cp = L3([.36, 1.52, 1.3], [.35, 1.53, 1.12], ease(lin(t, 0, 1.55))); lk = [.3, 1.5, -1]; fov = 34; ap = .2;
  } else if (t < 3.5) {                // 2. câmera recua; espreguiça
    const ag = Math.sin(Math.PI * lin(t, 1.55, 1.85)) * .9, sobe = back(lin(t, 1.7, 2.3)), desce = ease(lin(t, 2.95, 3.4)), up = sobe * (1 - desce);
    const bal = Math.sin((t - 1.7) * 3.4) * 7 * up;
    o = { expr: t > 3.0 ? 'sorriso' : (up > .3 ? 'bocejo' : 'neutro'), bracos: [[6 + 158 * up + bal * .3, 14 * up - 4 * (1 - up)], [6 + 158 * up - bal * .3, 14 * up - 4 * (1 - up)]], maos: [up > .55, up > .55], pernas: [[2, 20 * ag], [2, 20 * ag]], corpo: bal * .5, inclina: bal * .6 };
    amassa = ag * .6 - up * .3 * Math.max(0, 1 - lin(t, 2.1, 2.5));
    const pull = eOut(lin(t, 1.55, 2.2)); cp = L3([.35, 1.5, 1.2], [.42, 1.28, 3.0], pull); cp[2] -= .2 * lin(t, 2.2, 3.5); lk = [.3, 1.5 - .22 * pull, -1]; fov = 34 + 6 * pull; ap = .2 - .13 * pull;
  } else if (t < 5.75) {               // 3. passo e escorregão, câmera baixa acompanhando
    x = -.35; z = .45;
    const peso = Math.sin(Math.PI * lin(t, 3.55, 3.9)), passo = Math.sin(Math.PI * lin(t, 3.85, 4.3));
    const sl = lin(t, 4.3, 5.75), mov = sl < .3 ? eIn(sl / .3) * .15 : .15 + (sl - .3) / .7 * .75; x += 1.45 * mov;
    const w = (t - 4.3) * 11;
    if (t < 4.3) o = { expr: pisca(t) ? 'dormindo' : 'neutro', pernas: [[2 + 4 * peso, 0], [2 + 8 * passo, 40 * passo]], bracos: [[6 + 14 * passo, -10 * passo], [6 + 6 * peso, 4 * passo]], corpo: -5 * peso + 4 * passo, inclina: -3 * peso + 2 * passo };
    else { const abre = eOut(lin(t, 4.3, 4.6));
      o = { expr: t < 4.45 ? 'medo' : 'susto', olhar: .6 * Math.sin(w * .3), bracos: [[60 + 55 * Math.sin(w) * abre, -40 + 35 * Math.sin(w + 1.2)], [60 + 55 * Math.sin(w + Math.PI) * abre, -40 + 35 * Math.sin(w + 2.4)]], maos: [true, true], pernas: [[8 + 26 * abre, 6], [-4 - 8 * abre, 4]], corpo: -6 * abre + Math.sin(w * .7) * 7, inclina: Math.sin(w * .9) * 5 };
      amassa = Math.exp(-(t - 4.3) * 10) * .6; rastro(t, x, z, 4.3, 5.75); }
    cp = [x - .3 + .1 * Math.sin(t), .78, 3.25]; lk = [x + .07, .95, -1]; fov = 42; ap = .035;
  } else if (t < 6.1) {                // 4. close nos pés: a perna escapa
    const k = lin(t, 5.75, 6.1); x = 1.05 + .55 * k; z = .45; const chuta = eOut(lin(t, 5.82, 6.08));
    o = { expr: 'susto', bracos: [[90, -30], [100, -40]], maos: [true, true], pernas: [[10 + 6 * chuta, 4], [-6 + 78 * chuta, 30 * chuta]], corpo: -10 * chuta };
    cp = [x + .02, .2, z + 1.25]; lk = [x + .02, .2, z]; fov = 50; ap = .1; shake = .004;
  } else if (t < 6.44) {               // 5. close no rosto, câmera inclina, ele despenca
    const k = lin(t, 6.1, 6.44); x = 1.6; z = .45;
    o = { expr: 'susto', bracos: [[150, 20], [160, 30]], maos: [true, true], pernas: [[20, 0], [40, 30]], olhar: -.4, inclina: -8 };
    cp = [x + .05, 1.42, z + 1.55]; lk = [x, 1.42, z]; fov = 38; ap = .1; cai = -eIn(k) * 1.5; rola = -.12 - .35 * eIn(k);
  } else if (t < 7.25) {               // 6. de cima: estatelado. TUM!
    const k = lin(t, 6.44, 7.25); x = .85; z = .9; deitado = true;
    o = { expr: t < 6.9 ? 'dor' : 'susto', bracos: [[100, 10], [95, -10]], maos: [true, true], pernas: [[22, 4], [30, 8]], olhar: Math.sin(t * 9) * .5, inclina: 6 };
    shake = Math.exp(-(t - 6.44) * 9) * .06; poeiraTombo(6.44, t, x, z - .7);
    cp = [x + .02, 2.55 - .25 * ease(k), z - .73]; lk = [x, 0, z - .78]; fov = 46; ap = .03;
  } else if (t < 7.85) {               // 7. contra-plongée: levanta cambaleando
    x = 1.1; z = .45; cai = -.95 * (1 - back(lin(t, 7.28, 7.7))); const coça = Math.sin(Math.PI * lin(t, 7.45, 7.85));
    o = { expr: 'dor', bracos: [[40 + 110 * coça, -30 + 110 * coça], [30 + 10 * Math.sin(t * 8), -20]], maos: [true, true], inclina: 6 * Math.sin(t * 6), corpo: 5 * Math.sin(t * 5) };
    cp = [x + .15, .55, z + 2.05]; lk = [x, 1.25, z]; fov = 44; ap = .06;
  } else if (t < 8.95) {               // 8. close: "SABÃO" com zoom seco
    const k = ease(lin(t, 7.85, 8.95)); x = 1.1; z = .45; const snap = eOut(lin(t, 8.1, 8.22));
    o = { expr: pisca(t) ? 'dormindo' : 'susto', bracos: [[45, -30], [45, -30]], maos: [true, true], inclina: -4 + Math.sin(t * 23) * 1.8 * lin(t, 8.1, 8.25), olhar: Math.sin(t * 5) * .6 };
    cp = L3([1.15, 1.45, 2.1], [1.13, 1.47, 1.85], k); lk = [1.1, 1.45, -1]; fov = 36 - 9 * snap; ap = .13; shake = t > 8.1 && t < 8.45 ? .008 * (1 - lin(t, 8.1, 8.45)) : 0;
  } else if (t < 12.35) {              // 9. o celular escapa e voa na lente
    x = .9; z = .45; const k = ease(lin(t, 8.95, 10.2));
    const aperta = Math.sin(Math.PI * lin(t, 10.55, 10.85)), voa = lin(t, 10.85, 11.6), lente = eIn(lin(t, 11.6, 12.0)), alc = eOut(lin(t, 10.95, 11.4));
    o = { expr: voa > 0 ? 'medo' : (aperta > .2 ? 'focado' : 'convencido'), olhar: voa > 0 ? .9 : .5, bracos: [[8 + 10 * alc, 0], [22 + 100 * alc + 6 * aperta, 112 - 112 * alc]], maos: [false, true], corpo: resp(t) * .5 - 4 * alc, inclina: -6 * alc };
    cel.visible = true; const hx = x + .5, hy = 1.27 - .01 * aperta, px = hx - voa * .05, py = hy + Math.sin(voa * Math.PI / 2) * .5, pz = z + .06 + voa * .15;
    const c0 = L3([1.3, 1.35, 2.95], [1.32, 1.38, 2.7], k); cp = [c0[0], c0[1] + .22 * eOut(voa), c0[2]]; lk = [1.3, 1.28 + .35 * eOut(voa), -1];
    const dv = new THREE.Vector3(lk[0] - cp[0], lk[1] - cp[1], lk[2] - cp[2]).normalize(), alvo = new THREE.Vector3(...cp).addScaledVector(dv, .2);
    cel.position.set(px + (alvo.x - px) * lente, py + (alvo.y - py) * lente, pz + (alvo.z - pz) * lente); cel.rotation.set(voa * 2 + lente * 2, voa * 1.5, -.2 - voa * 9 - lente * 4);
    fov = 38; ap = .09; shake = aperta * .004; flash = lin(t, 11.92, 12.0) * (1 - lin(t, 12.0, 12.35));
  } else if (t < 13.6) {               // 10. na mesa: estica a mão pro copo
    x = .78; z = -.85; const alc = ease(lin(t, 12.45, 13.4));
    o = { expr: 'focado', bracos: [[6, 0], [10 + 52 * alc, -6 - 10 * alc]], maos: [false, alc > .6], olhar: .8, inclina: -3 * alc, corpo: -4 * alc };
    cadeira.position.x = 2.6; cp = L3([.55, 1.25, 1.1], [.62, 1.18, .85], ease(lin(t, 12.35, 13.6))); lk = [1.0, 1.0, -1.2]; fov = 40; ap = .08;
  } else if (t < 15.9) {               // 11. close no copo: ele escapa, desliza a mesa toda e cai
    x = .78; z = -.85; const sl = lin(t, 14.6, 15.25), cai2 = lin(t, 15.25, 15.6);
    o = { expr: t > 14.6 ? 'susto' : 'focado', bracos: [[6, 0], [62 + 8 * Math.sin(lin(t, 14.4, 14.65) * Math.PI), -16]], maos: [false, true], olhar: 1 };
    const cx = CAN0[0] + eIn(Math.min(1, sl * 1.2)) * .95; caneca.position.set(cx + cai2 * .12, CAN0[1] - eIn(cai2) * .8, CAN0[2] + cai2 * .05); caneca.rotation.set(0, sl * 6, -cai2 * 2.4);
    cadeira.position.x = 2.6; cp = [1.25 + .55 * ease(sl), 1.0 - .25 * cai2, -.62]; lk = [cx, .84 - .35 * cai2, -1.25]; fov = 40; ap = .12;
    shake = t > 15.6 && t < 15.85 ? .01 : 0; if (t > 15.6) poeiraTombo(15.6, t * 1.0, 2.2, -1.2);
  } else if (t < 18.0) {               // 12. vai sentar... a cadeira dispara
    x = 1.45; z = -.3; const desce = ease(lin(t, 16.75, 17.45)), sobe0 = Math.sin(Math.PI * lin(t, 16.4, 16.75));
    o = { expr: t > 17.45 ? 'convencido' : 'neutro', bracos: [[16 + 10 * desce, -10], [16 + 10 * desce, -10]], pernas: [[8 + 10 * desce, 40 * desce], [8 + 10 * desce, 40 * desce]], corpo: resp(t) * .5 };
    cai = -.3 * desce + .03 * sobe0; const tiro = eOut(lin(t, 17.85, 18.0)); cadeira.position.z = -.5 - .7 * tiro; cadeira.rotation.y = tiro * .6;
    cp = [1.45, .95, 1.7]; lk = [1.45, .8, -1]; fov = 40; ap = .05;
  } else if (t < 18.35) {              // 13. ele cai sentado no nada
    x = 1.45; z = -.3; const k = lin(t, 18.0, 18.35); cai = -.3 - eIn(k) * 1.2;
    o = { expr: 'susto', bracos: [[150, 20], [150, 20]], maos: [true, true], pernas: [[30, 60], [30, 60]] };
    cadeira.position.z = -1.2; cadeira.rotation.y = .6; cp = [1.45, .95, 1.7]; lk = [1.45, .8 - .2 * k, -1]; fov = 40; ap = .05; rola = .15 * k;
  } else if (t < 19.75) {              // 14. de cima: no chão, a cadeira longe
    const k = lin(t, 18.35, 19.75); x = 1.3; z = .4; deitado = true; cadeira.position.z = -1.2; cadeira.rotation.y = .6;
    o = { expr: t < 19.0 ? 'dor' : 'medo', bracos: [[110, 10], [80, -10]], maos: [true, true], pernas: [[35, 10], [20, 5]], olhar: .7, inclina: -5 };
    shake = Math.exp(-(t - 18.35) * 9) * .05; poeiraTombo(18.35, t, x, z - .7);
    cp = [x, 2.7 - .2 * ease(k), z - .6]; lk = [x, 0, z - .66]; fov = 50; ap = .03;
  } else if (t < 21.95) {              // 15. close no pé encostado no piso
    x = .3; z = .45; const k = ease(lin(t, 19.75, 21.95));
    o = { expr: 'neutro', pernas: [[2, 0], [2, 0]] };
    cp = L3([.55, .2, 1.4], [.42, .08, .75], k); lk = [.36, .03, z]; fov = 40 - 14 * eIn(lin(t, 21.6, 21.95)); ap = .14;
    flash = lin(t, 21.85, 21.95) * .9;
  } else if (t < 30.1) {               // 16. CIÊNCIA: montanhas minúsculas se encaixam = atrito
    cena = SC; grupoL.visible = grupoC.visible = false; chao.visible = topo.visible = true; seta.visible = false;
    const k = lin(t, 21.95, 30.1);
    const desceT = ease(lin(t, 23.7, 25.4)), encaixa = eOut(lin(t, 25.9, 26.5)), empurra = lin(t, 27.0, 28.0);
    const trem = empurra > 0 && empurra < 1 ? Math.sin(t * 60) * .02 : 0;
    topo.position.set(.15 * empurra + trem, 2.6 - 1.9 * desceT - .25 * encaixa, 0); topo.visible = t > 23.4; blocoTopo.visible = false; blocoChao.visible = true;
    blocoTopo.position.set(topo.position.x, topo.position.y + .45, 0);
    chao.position.set(0, 0, 0);
    cp = L3([-1.4, .42, 3.4], [-.4, .38, 2.7], ease(k)); lk = [0, .32, 0]; fov = 36; ap = .006;
    if (t < 23.4) { cp = L3([-1.2, .9, 1.4], [-1.5, 1.2, 3.0], eOut(lin(t, 21.95, 23.4))); lk = [-.5, .25, 0]; }
    flash = (1 - lin(t, 21.95, 22.15)) * .9 + Math.max(0, 1 - Math.abs(t - 26.5) * 8) * .25;
    ROT.push(['m1', 'montanhas', [-.5, .75, .4], lin(t, 22.0, 22.25) * (t < 23.6 ? 1 : 0)]); ROT.push(['m6', 'piso', [1.3, -.3, .8], lin(t, 23.7, 23.9)]); ROT.push(['m7', 'pele', [1.3, topo.position.y + .5, .8], lin(t, 24.0, 24.2) * (t > 23.4 ? 1 : 0)]);
    if (t > 27.0 && t < 28.0) { seta.visible = true; seta.position.set(-1.6 + .1 * Math.sin(t * 30), topo.position.y + .5, .6); seta.lookAt(cam.position); }
    ROT.push(['m2', 'atrito', [0, 1.45, .4], lin(t, 27.5, 27.7)]);
    ROT.push(['m3', 'andar', [-1.3, 1.85, .4], lin(t, 28.95, 29.1)]); ROT.push(['m4', 'segurar', [0, 2.05, .4], lin(t, 29.2, 29.35)]); ROT.push(['m5', 'sentar', [1.3, 1.85, .4], lin(t, 29.68, 29.83)]);
  } else if (t < 31.3) {               // 17. raiva: encara a parede e prepara o tapa (a ponta dos dedos para na parede)
    x = 1.55; z = .3; const raiva = lin(t, 30.1, 30.9), arma = ease(lin(t, 30.85, 31.3));
    o = { expr: 'focado', bracos: [[10 + 6 * Math.sin(t * 30) * raiva, -10], [8 + 30 * arma, -20 - 70 * arma]], maos: [false, false], corpo: -6 * arma, inclina: -4 + 2 * Math.sin(t * 25) * raiva, olhar: 1 };
    cp = L3([.7, 1.3, 3.2], [.8, 1.32, 2.9], ease(lin(t, 30.1, 31.3))); lk = [1.75, 1.18, .2]; fov = 44; ap = .07; shake = raiva * .002;
  } else if (t < 33.2) {               // 18. close lateral na parede: a mão espalma, PÁ!, e gruda; o braço puxa e não sai
    x = -9; z = 0; o = { expr: 'neutro' };
    const MY = 1.2, MZ = .25, chega = eIn(lin(t, 31.3, 31.62)), impacto = 31.62, puxa = t > 32.45 ? ease(lin(t, 32.45, 32.75)) : 0;
    const vib = t > 32.5 ? Math.sin(t * 70) * .006 * (1 - lin(t, 33.0, 33.2)) : 0;
    maoP.visible = antP.visible = true;
    const d = (1 - chega) * .35;   // distância da parede antes do tapa
    maoP.position.set(PAR - d, MY + (1 - chega) * .05, MZ); maoP.scale.setScalar(1 + (1 - chega) * .25);
    if (t > impacto) { const k = Math.exp(-(t - impacto) * 18); maoP.scale.set(1 + k * .12, 1 - k * .08, 1); }
    // antebraço: sai da mão pra baixo/esquerda do quadro; ao puxar, estica e treme (a palma fica)
    { const ang = .35 + .08 * puxa, L = .3 * (1 + .12 * puxa), sc = maoP.scale.x, wy = maoP.position.y - .06 * sc, wz = MZ;   // punho
      antP.scale.set(1, 1 + .12 * puxa, 1); antP.rotation.set(0, -Math.PI / 2, ang);
      antP.position.set(maoP.position.x - .0015, wy - Math.cos(ang) * L / 2 + vib, wz + Math.sin(ang) * L / 2 + vib); }
    cp = [1.55 - .1 * puxa, 1.27, .62]; lk = [PAR, MY - .02, MZ + .05]; fov = 38 - 6 * eOut(lin(t, 32.78, 32.95)); ap = .05;
    if (t > impacto) {
      const k = t - impacto; shake = Math.exp(-k * 10) * .02 + (t > 32.78 && t < 33.0 ? .006 : 0);
      aneis.forEach((s, i) => { const kk = (k - i * .06) / .35; if (kk < 0 || kk > 1) return; s.visible = true; s.position.set(PAR - .01, MY + .02, MZ); s.scale.setScalar(.15 + kk * .45); s.material.opacity = (1 - kk) * .8; });
      lascas.forEach(s => { const kk = k / .6; if (kk > 1) return; s.visible = true; s.position.set(PAR - .02 - kk * .08, MY + Math.sin(s.userData.a) * s.userData.v * Math.sqrt(kk), MZ + Math.cos(s.userData.a) * s.userData.v * Math.sqrt(kk)); s.scale.setScalar(.03 + kk * .06); s.material.opacity = (1 - kk) * .7; });
      ROT.push(['pa', 'pá!', [PAR - .02, MY + .13, MZ + .12], lin(t, impacto, impacto + .08) * (1 - lin(t, 32.2, 32.35))]);
    }
    if (t > 32.6) { brilhoMao.visible = true; brilhoMao.position.set(PAR - .015, MY + .02, MZ); brilhoMao.scale.setScalar(.2 + .025 * Math.sin(t * 22)); brilhoMao.material.opacity = lin(t, 32.6, 32.9) * .35; }
  } else if (t < 35.55) {              // 19. close: a ficha cai. "ELE CONTROLA"
    x = 1.55; z = .3; const snap = eOut(lin(t, 34.62, 34.75));
    o = { expr: t < 34.62 ? (pisca(t) ? 'dormindo' : 'susto') : 'convencido', bracos: [[10, 0], [92, 0]], maos: [false, true], olhar: t < 34.1 ? 1 : -.2, inclina: t > 34.62 ? 5 : -2 };
    cp = L3([1.58, 1.48, 1.5], [1.57, 1.5, 1.25], ease(lin(t, 33.2, 35.55))); lk = [1.55, 1.47, -1]; fov = 36 - 8 * snap; ap = .14; shake = t > 34.62 && t < 34.9 ? .007 : 0;
  } else if (t < 38.55) {              // 20. CIÊNCIA: lagartixa e os milhões de pelinhos
    cena = SC; chao.visible = topo.visible = blocoTopo.visible = blocoChao.visible = false; seta.visible = false;
    if (t < 37.0) { grupoL.visible = true; grupoC.visible = false; grupoL.position.set(0, 0, -1);
      const k = ease(lin(t, 35.55, 37.0)); cp = L3([0, .05, 3.5], [-.26, .74, .75], k); lk = [cp[0], cp[1], -1]; fov = 40; ap = .02;
      ROT.push(['l1', 'lagartixa', [.9, .9, -.9], lin(t, 35.96, 36.15)]); flash = (1 - lin(t, 35.55, 35.75)) * .8; }
    else { grupoL.visible = false; grupoC.visible = true; grupoC.position.set(0, 0, 0);
      const k = ease(lin(t, 37.0, 38.55)); cp = L3([-.3, .75, 4.2], [.1, .8, 3.2], k); lk = [0, .75, 0]; fov = 40; ap = .015;
      ROT.push(['l2', 'milhões de pelinhos', [0, 1.45, .4], lin(t, 37.55, 37.75)]); flash = (1 - lin(t, 37.0, 37.15)) * .7; }
  } else if (t < 41.5) {               // 21. o preço: as mãos fumaçam
    x = .3; z = .45; const ergue = eOut(lin(t, 38.6, 39.1)), k = ease(lin(t, 38.55, 41.5));
    o = { expr: t < 39.4 ? 'susto' : 'dor', bracos: [[6 + 19 * ergue, 120 * ergue], [6 + 19 * ergue, 120 * ergue]], maos: [true, true], olhar: 0, inclina: Math.sin(t * 13) * 2 * lin(t, 39.4, 39.6) };
    const mE = [x - .41, 1.3 + .02 * Math.sin(t * 9), z + .05], mD = [x + .41, 1.3 + .02 * Math.sin(t * 9 + 1), z + .05];
    maosFum = [mE, mD]; kFum = lin(t, 39.9, 40.4);
    cp = t < 39.75 ? L3([.3, 1.3, 2.9], [.3, 1.3, 2.6], lin(t, 38.55, 39.75)) : L3([.3, 1.36, 2.75], [.3, 1.36, 2.5], lin(t, 39.75, 41.5)); lk = [.3, t < 39.75 ? 1.2 : 1.33, -1]; fov = t < 39.75 ? 40 : 50; ap = t < 39.75 ? .08 : .12;
    shake = kFum * .002;
  } else if (t < 44.75) {              // 22. do outro lado da rua... alguém medindo
    x = -9; z = 0; o = { expr: 'neutro' };
    const k = ease(lin(t, 41.5, 44.75)); cp = L3([.3, 1.45, .4], [.2, 1.42, -.9], k); lk = [.16, 1.42, ZB - 1.1]; fov = 34; ap = .05 + .1 * lin(t, 43.2, 43.6);
    foco = new THREE.Vector3(.15, 1.4, t < 43.2 ? ZB : ZB - 1.1);
    const bip = (t > 43.9 && t < 44.05) || (t > 44.25 && t < 44.4); jessTela.scale.setScalar(bip ? .22 : .12);
    ROT.push(['j1', 'sinal detectado', [.45, 1.75, ZB - 1.05], lin(t, 43.9, 44.05)]);
  } else {                             // 23. final: ele sente que tá sendo observado
    x = .3; z = .45; const k = ease(lin(t, 44.75, 48));
    o = { expr: t < 45.6 ? 'neutro' : 'medo', olhar: t < 45.6 ? -.8 : 0, inclina: t < 45.6 ? -5 : 2, bracos: [[8, 0], [8, 0]] };
    cp = L3([.32, 1.5, 1.6], [.32, 1.52, 1.25], k); lk = [.3, 1.48, -1]; fov = 36; ap = .16;
    titulo.style.opacity = lin(t, 46.6, 47.0);
  }

  // aplica pose/câmera
  if (o) {
    boneco.visible = x > -5; boneco.position.set(x, deitado ? .03 : cai, z); boneco.rotation.z = queda * Math.PI / 180; boneco.rotation.x = deitado ? -Math.PI / 2 : 0;
    boneco.scale.set(1 + amassa * .07, 1 - amassa * .09, 1);
    ao.visible = boneco.visible && cai > -.2; ao.position.set(x, .006, z + .03); ao.scale.set(1, 1, 1); if (deitado) { ao.position.set(x, .006, z - .85); ao.scale.set(1.6, 5, 1); }
    await desenha(o);
  }
  fumaca(t, maosFum, kFum);
  renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); if (deitado && cena === S) cam.up.set(0, 0, -1);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]);
  if (rola) cam.rotateZ(rola);
  boneco.rotation.y = deitado ? 0 : Math.atan2(cam.position.x - x, cam.position.z - z) * .6;
  const alvoF = foco || (cena === S ? new THREE.Vector3(x, 1.2, z) : new THREE.Vector3(...lk));
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  poeira.up(t); grade.uniforms.time.value = t;
  cam.updateMatrixWorld(); for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (T >= a) txt = s; cap.innerHTML = t > 46.6 ? '' : txt;
  document.getElementById('flash').style.opacity = flash;
  composer.render(); return true;
};
window.ready = true;
