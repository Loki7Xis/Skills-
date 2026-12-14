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
add(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshBasicMaterial({ map: fora, color: new THREE.Color(2.4, 2.25, 2.0) }), .2, 1.6, ZB - 1.6, false, false);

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
add(box(.45, .04, .45), madeira, X1 - .8, .46, -.95); add(box(.45, .5, .04), madeira, X1 - .8, .72, -.74);
for (const [dx, dz] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) add(box(.035, .46, .035), madeira, X1 - .8 + dx, .23, -.95 + dz);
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
const moch = add(box(.36, .38, .26), P('#e4ab2e', {}), X1 - .8, .67, -.98); add(box(.3, .06, .27), P('#c98f1d'), X1 - .8, .84, -.98);
add(box(.22, .1, .005), P('#2b2b2b'), X1 - .8, .7, -.845);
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

// ------------------------------------------------ roteiro da abertura (11 s)
const cap = document.getElementById('cap');
const LEG = [[.15, 'E SE TU'], [.75, '<b>ACORDASSE</b>'], [1.45, 'SEM <b>ATRITO</b>?'],
  [2.7, 'O <b>RAFA</b>'], [3.3, 'DEU UM PASSO'], [3.95, 'E <b>DESLIZOU</b>'], [4.65, 'PELO QUARTO'], [5.42, '<b>TUM!</b>'],
  [6.15, 'O PISO'], [6.8, 'VIROU'], [7.4, '<b>SABÃO.</b>'],
  [8.3, 'E QUANDO'], [8.95, 'ELE PEGOU'], [9.55, 'O <b>CELULAR</b>...']];
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const back = x => { const c1 = 1.7; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lin = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const PISCA = [.0, 2.35, 3.05, 6.3, 7.9, 8.6];
const pisca = t => PISCA.some(p => t > p && t < p + .11);
const resp = t => Math.sin(t * 2.6);   // respiração

// celular
const cel = add(rbox(.075, .15, .012, .01), std('#1c1d22', { roughness: .3 }), 0, 0, 0); cel.visible = false;
{ const tela = new THREE.Mesh(new THREE.BoxGeometry(.065, .13, .002), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .75, 1.3) })); tela.position.z = .007; cel.add(tela); }

window.renderFrame = async (t) => {
  let o, x = .3, z = .3, cp, lk, fov = 40, ap = .05, queda = 0, amassa = 0, shake = 0;
  cel.visible = false; poeiraTombo(-9, t, -9, 0); rastro(-9, -9, 0, 0, 0);
  if (t < .95) {                       // A0: close extremo no rosto: dormindo em pé... abre o olho
    x = .3; z = .3;
    const acorda = t > .5;
    o = { expr: !acorda ? 'dormindo' : (t < .62 ? 'susto' : 'neutro'), inclina: !acorda ? 7 * Math.sin(t * 2.2) + 4 : -2, olhar: acorda ? .4 * Math.sin(t * 14) : 0, corpo: acorda ? 0 : 2 };
    amassa = acorda ? Math.exp(-(t - .5) * 12) * -.5 : 0;
    cp = L3([.36, 1.52, 1.3], [.35, 1.53, 1.15], ease(lin(t, 0, .95))); lk = [.3, 1.5, -1]; fov = 34; ap = .2;
    shake = acorda && t < .7 ? .006 : 0;
  } else if (t < 2.6) {                // A1: puxa a câmera pra trás enquanto ele se espreguiça (antecipação, estica, solta)
    x = .3; z = .3;
    const ag = Math.sin(Math.PI * lin(t, .95, 1.25)) * .9;
    const sobe = back(lin(t, 1.1, 1.7)), desce = ease(lin(t, 2.15, 2.55)), up = sobe * (1 - desce);
    const bal = Math.sin((t - 1.1) * 3.4) * 7 * up;
    o = { expr: t > 2.2 ? (pisca(t) ? 'dormindo' : 'sorriso') : (up > .3 ? 'bocejo' : 'neutro'), bracos: [[6 + 158 * up + bal * .3, 14 * up - 4 * (1 - up)], [6 + 158 * up - bal * .3, 14 * up - 4 * (1 - up)]],
      maos: [up > .55, up > .55], pernas: [[2, 20 * ag], [2, 20 * ag]], corpo: bal * .5, inclina: bal * .6 };
    amassa = ag * .6 - up * .3 * Math.max(0, 1 - lin(t, 1.5, 1.9));
    const pull = eOut(lin(t, .95, 1.6));
    cp = L3([.35, 1.5, 1.2], [.42, 1.28, 3.0], pull); cp[2] -= .2 * lin(t, 1.6, 2.6); lk = [.3, 1.5 - .22 * pull, -1]; fov = 34 + 6 * pull; ap = .2 - .13 * pull;
  } else if (t < 4.65) {               // B1: transfere o peso, passo, escorregão; câmera baixa acompanhando de lado
    x = -.35; z = .45;
    const peso = Math.sin(Math.PI * lin(t, 2.7, 3.05)), passo = Math.sin(Math.PI * lin(t, 2.95, 3.4));
    const sl = lin(t, 3.4, 4.65), mov = sl < .3 ? eIn(sl / .3) * .15 : .15 + (sl - .3) / .7 * .75;
    x += 1.45 * mov;
    const w = (t - 3.4) * 11;
    if (t < 3.4) o = { expr: pisca(t) ? 'dormindo' : 'neutro', pernas: [[2 + 4 * peso, 0], [2 + 8 * passo, 40 * passo]], bracos: [[6 + 14 * passo, -10 * passo], [6 + 6 * peso, 4 * passo]], corpo: -5 * peso + 4 * passo, inclina: -3 * peso + 2 * passo };
    else {
      const abre = eOut(lin(t, 3.4, 3.7));
      o = { expr: t < 3.55 ? 'medo' : 'susto', olhar: .6 * Math.sin(w * .3),
        bracos: [[60 + 55 * Math.sin(w) * abre, -40 + 35 * Math.sin(w + 1.2)], [60 + 55 * Math.sin(w + Math.PI) * abre, -40 + 35 * Math.sin(w + 2.4)]],
        maos: [true, true], pernas: [[8 + 26 * abre, 6], [-4 - 8 * abre, 4]], corpo: -6 * abre + Math.sin(w * .7) * 7, inclina: Math.sin(w * .9) * 5 };
      amassa = Math.exp(-(t - 3.4) * 10) * .6;
      rastro(t, x, z, 3.4, 4.65);
    }
    const seg = x - .05;   // câmera baixa, desliza junto (paralaxe com os móveis)
    cp = [seg - .25 + .1 * Math.sin(t), .78, 3.25]; lk = [seg + .12, .95, -1]; fov = 42; ap = .035;
  } else if (t < 5.1) {                // B2: close nos pés, rente ao chão: o pé escapa e chuta pro alto
    const k = lin(t, 4.65, 5.1); x = 1.05 + .55 * k; z = .45;
    const chuta = eOut(lin(t, 4.78, 5.05));
    o = { expr: 'susto', bracos: [[90, -30], [100, -40]], maos: [true, true], pernas: [[10 + 6 * chuta, 4], [-6 + 78 * chuta, 30 * chuta]], corpo: -10 * chuta };
    cp = [x + .02, .2, z + 1.25]; lk = [x + .02, .2, z]; fov = 50; ap = .1;
    shake = .004;
  } else if (t < 5.42) {               // B3: close no rosto, câmera inclina e ele despenca pra fora do quadro
    const k = lin(t, 5.1, 5.42); x = 1.6; z = .45;
    o = { expr: 'susto', bracos: [[150, 20], [160, 30]], maos: [true, true], pernas: [[20, 0], [40, 30]], olhar: -.4, inclina: -8 };
    cp = [x + .05, 1.42, z + 1.55]; lk = [x, 1.42, z]; fov = 38; ap = .1;
    boneco.position.y = 0; queda = 0;
    var cai = -eIn(k) * 1.5, rola = -.12 - .35 * eIn(k);
  } else if (t < 6.0) {                // B4: plongée: estatelado de costas no chão
    const k = lin(t, 5.42, 6.0); x = .85; z = .9;
    o = { expr: t < 5.75 ? 'dor' : 'susto', bracos: [[100, 10], [95, -10]], maos: [true, true], pernas: [[22, 4], [30, 8]], olhar: Math.sin(t * 9) * .5, inclina: 6 };
    var deitado = true;
    shake = Math.exp(-(t - 5.42) * 9) * .06;
    poeiraTombo(5.42, t, x, z - .7);
    cp = [x + .02, 2.55 - .25 * ease(k), z - .75 + .02]; lk = [x, 0, z - .78]; fov = 46; ap = .03;
  } else if (t < 6.75) {               // C1: contra-plongée: ele levanta e entra no quadro, cambaleando
    const k = lin(t, 6.0, 6.75); x = 1.1; z = .45;
    var cai = -.95 * (1 - back(lin(t, 6.05, 6.5)));
    const coça = Math.sin(Math.PI * lin(t, 6.3, 6.75));
    o = { expr: 'dor', bracos: [[40 + 110 * coça, -30 + 110 * coça], [30 + 10 * Math.sin(t * 8), -20]], maos: [true, true], inclina: 6 * Math.sin(t * 6), corpo: 5 * Math.sin(t * 5) };
    cp = [x + .15, .55, z + 2.1 - .2 * k]; lk = [x, 1.25, z]; fov = 44; ap = .06;
  } else if (t < 8.2) {                // C2: close, treme; "SABÃO" com zoom seco
    const k = ease(lin(t, 6.75, 8.2)); x = 1.1; z = .45;
    o = { expr: pisca(t) ? 'dormindo' : 'susto', bracos: [[45, -30], [45, -30]], maos: [true, true],
      inclina: -4 + Math.sin(t * 23) * 1.8 * lin(t, 7.35, 7.5), olhar: Math.sin(t * 5) * .6 };
    const snap = eOut(lin(t, 7.38, 7.5));
    cp = L3([1.15, 1.45, 2.15], [1.13, 1.47, 1.85], k); lk = [1.1, 1.45, -1]; fov = 36 - 9 * snap; ap = .13;
    shake = t > 7.38 && t < 7.75 ? .008 * (1 - lin(t, 7.38, 7.75)) : 0;
  } else {                             // D: o celular escapa, a câmera sobe atrás dele e ele voa na lente
    const k = ease(lin(t, 8.2, 9.4)); x = .9; z = .45;
    const aperta = Math.sin(Math.PI * lin(t, 9.15, 9.45)), voa = lin(t, 9.45, 10.15), lente = eIn(lin(t, 10.15, 10.6));
    const alcança = eOut(lin(t, 9.55, 10.0));
    o = { expr: voa > 0 ? 'medo' : (aperta > .2 ? 'focado' : 'convencido'), olhar: voa > 0 ? .9 : .5, bracos: [[8 + 10 * alcança, 0], [22 + 100 * alcança + 6 * aperta, 112 - 112 * alcança]], maos: [false, true], corpo: resp(t) * .5 - 4 * alcança, inclina: -6 * alcança };
    cel.visible = true;
    const hx = x + .5, hy = 1.27 - .01 * aperta;
    const px = hx - voa * .05, py = hy + Math.sin(voa * Math.PI / 2) * .5, pz = z + .06 + voa * .15;
    let cam0 = L3([1.3, 1.35, 2.95], [1.32, 1.38, 2.7], k);
    cp = [cam0[0], cam0[1] + .22 * eOut(voa), cam0[2]]; lk = [1.3, 1.28 + .35 * eOut(voa), -1];
    const dv = new THREE.Vector3(lk[0] - cp[0], lk[1] - cp[1], lk[2] - cp[2]).normalize(), alvo = new THREE.Vector3(...cp).addScaledVector(dv, .2);
    cel.position.set(px + (alvo.x - px) * lente, py + (alvo.y - py) * lente, pz + (alvo.z - pz) * lente);
    cel.rotation.set(voa * 2 + lente * 2, voa * 1.5, -.2 - voa * 9 - lente * 4);
    fov = 38; ap = .09; shake = aperta * .004;
    var flash = lin(t, 10.5, 10.6) * (1 - lin(t, 10.75, 11));
  }
  boneco.position.set(x, typeof cai === 'number' ? cai : 0, z); boneco.rotation.z = queda * Math.PI / 180;
  boneco.rotation.x = (typeof deitado !== 'undefined' && deitado) ? -Math.PI / 2 : 0;
  if (boneco.rotation.x) boneco.position.y = .03;
  boneco.scale.set(1 + amassa * .07, 1 - amassa * .09, 1);
  ao.position.set(x, .006, z + .03); ao.scale.set(1, 1, 1); ao.visible = !(typeof cai === 'number');
  if (boneco.rotation.x) { ao.position.set(x, .006, z - .85); ao.scale.set(1.6, 5, 1); }
  await desenha(o);
  cam.fov = fov; cam.updateProjectionMatrix();
  cam.up.set(0, 1, 0); if (boneco.rotation.x) cam.up.set(0, 0, -1);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]);
  if (typeof rola === 'number') cam.rotateZ(rola);
  boneco.rotation.y = boneco.rotation.x ? 0 : Math.atan2(cam.position.x - x, cam.position.z - z) * .6;
  bokeh.uniforms.focus.value = cam.position.distanceTo(new THREE.Vector3(x, 1.2, z)); bokeh.uniforms.aperture.value = ap * .02;
  poeira.up(t); grade.uniforms.time.value = t;
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t > 10.5 ? '' : txt;
  document.getElementById('flash').style.opacity = typeof flash === 'number' ? flash : 0;
  composer.render(); return true;
};
window.ready = true;
