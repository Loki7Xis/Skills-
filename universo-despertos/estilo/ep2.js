// DESPERTOS: EP2 "A mulher do aparelho". Cenário 3D + boneco 2D de recorte + pós no estilo de referência.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as RAFA from './rafa.mjs';
import { vistaPara } from './vista.mjs';
import * as JESS from './jessica.mjs';
import * as TAINA from './taina.mjs';
import * as PESSOA from './pessoa.mjs';

await document.fonts.load('800 80px RC');
const fontB64 = await fetch('rc800.woff2').then(r => r.arrayBuffer()).then(b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return 'data:font/woff2;base64,' + btoa(s); });

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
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

const pint = (base, { borda = .35, luz = .18 } = {}) => ctex(256, 256, g => {     // textura "pintada": chapado + pincel + borda escura + brilho
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) { g.strokeStyle = rnd() > .5 ? `rgba(255,240,220,${.03 + rnd() * .05})` : `rgba(40,20,10,${.03 + rnd() * .05})`; g.lineWidth = 2 + rnd() * 5; g.beginPath(); const x = rnd() * 256, y = rnd() * 256; g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 40, y + (rnd() - .5) * 6); g.stroke(); }
  g.strokeStyle = `rgba(35,18,8,${borda})`; g.lineWidth = 10; g.strokeRect(0, 0, 256, 256);
  g.fillStyle = `rgba(255,245,225,${luz})`; g.fillRect(6, 6, 244, 10);
  grain(g, 256, 256, 1500, .06);
});
const P = (cor, o = {}) => std('#fff', { map: pint(cor), roughness: .8, ...o });


// ================================================ EP 2: cenários
S.background = new THREE.Color('#bcd3e6');
S.fog = new THREE.Fog('#e4dccb', 60, 230);
const U = 1.70 / 1000;
const pmetal = std('#8a9099', { roughness: .5, metalness: .3 });

// ---------- rua da Zona Leste (eixo z), plana até z=10 e depois ladeira abaixo
const LAD0 = 10, LADK = .16;
const chaoY = z => z > LAD0 ? -(z - LAD0) * LADK : 0;
function faixaChao(x0, x1, mat, y0 = 0, z0 = -40, z1 = 70) {
  const n = 110, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, y = chaoY(z) + y0; pos.push(x0, y, z, x1, y, z); uv.push(0, i / 4, 1, i / 4); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; S.add(m); return m;
}
// asfalto gasto: base escura, agregado, remendos, rachaduras, buracos, faixa amarela apagada; sarjeta com sujeira
const asfalto = ctex(1024, 1024, g => {
  g.fillStyle = '#44464c'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40000; i++) { const v = rnd(); g.fillStyle = v > .5 ? `rgba(170,170,175,${rnd() * .22})` : `rgba(15,15,18,${rnd() * .3})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '30,30,34' : '80,80,86'},.55)`; const x = rnd() * 900, y = rnd() * 900, w = 60 + rnd() * 160, h = 40 + rnd() * 120; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(20,20,22,.6)'; g.lineWidth = 3; g.strokeRect(x, y, w, h); }   // remendos
  g.strokeStyle = 'rgba(18,18,20,.75)'; for (let i = 0; i < 18; i++) { g.lineWidth = 1 + rnd() * 2.5; g.beginPath(); let x = rnd() * 1024, y = rnd() * 1024; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd() - .5) * 70; y += (rnd() - .3) * 50; g.lineTo(x, y); } g.stroke(); }   // rachaduras
  for (let i = 0; i < 4; i++) { const x = 100 + rnd() * 800, y = rnd() * 1000, r = 14 + rnd() * 22; g.fillStyle = 'rgba(12,12,14,.85)'; g.beginPath(); g.ellipse(x, y, r * 1.4, r, rnd(), 0, 7); g.fill(); g.strokeStyle = 'rgba(120,115,105,.5)'; g.lineWidth = 3; g.stroke(); }   // buracos
  g.fillStyle = 'rgba(214,176,58,.75)'; for (let y = 0; y < 1024; y += 128) { g.fillRect(500, y, 22, 74); g.fillStyle = 'rgba(40,40,44,.35)'; for (let i = 0; i < 30; i++) g.fillRect(500 + rnd() * 22, y + rnd() * 74, 4, 4); g.fillStyle = 'rgba(214,176,58,.75)'; }
  for (const x of [0, 1000]) { const gr = g.createLinearGradient(x ? 1024 : 0, 0, x ? 940 : 84, 0); gr.addColorStop(0, 'rgba(70,60,45,.7)'); gr.addColorStop(1, 'rgba(70,60,45,0)'); g.fillStyle = gr; g.fillRect(x ? 940 : 0, 0, 84, 1024); }   // sarjeta suja
  for (let i = 0; i < 60; i++) { g.fillStyle = ['#c9b27a', '#7a5a3a', '#e8e4dc', '#c0392b'][i % 4]; const x = rnd() > .5 ? 8 + rnd() * 50 : 960 + rnd() * 50; g.fillRect(x, rnd() * 1024, 6 + rnd() * 10, 3 + rnd() * 6); }   // lixo e folhas na sarjeta
}, [1, 1]);
asfalto.wrapS = asfalto.wrapT = THREE.RepeatWrapping;
// calçada de cimento: placas com junta, rachaduras, manchas, mato nas frestas e folhas
const calcada = ctex(512, 512, g => {
  g.fillStyle = '#a49c90'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '220,215,205' : '60,55,50'},${rnd() * .14})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(70,62,55,${.1 + rnd() * .15})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 20 + rnd() * 50, 12 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }   // manchas
  g.strokeStyle = 'rgba(55,48,42,.7)'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.lineWidth = 1.6; for (let i = 0; i < 8; i++) { g.beginPath(); let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 50; y += (rnd() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i <= 512; i += 128) for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(${70 + rnd() * 40},${120 + rnd() * 40},${50 + rnd() * 20},.9)`; g.lineWidth = 2; const x = rnd() * 512; g.beginPath(); g.moveTo(x, i); g.lineTo(x + (rnd() - .5) * 8, i - 6 - rnd() * 8); g.stroke(); }   // matinho na junta
  for (let i = 0; i < 25; i++) { g.fillStyle = ['#b98a3e', '#8a6a2e', '#6f8a3a'][i % 3]; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 6, 3, rnd() * 3, 0, 7); g.fill(); }   // folhas
}, [1, 1]);
calcada.wrapS = calcada.wrapT = THREE.RepeatWrapping;
faixaChao(-3, 3, std('#fff', { map: asfalto, roughness: .95 }));
faixaChao(3, 5.4, std('#fff', { map: calcada, roughness: .92 }), .14); faixaChao(-5.4, -3, std('#fff', { map: calcada, roughness: .92 }), .14);
// guia (meio-fio) pintada de branco e amarelo, com degrau
for (const sx of [3, -3]) { const n = 110, z0 = -40, z1 = 70; for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + .5) / n; add(new THREE.BoxGeometry(.14, .16, (z1 - z0) / n + .01), std(i % 2 ? '#e8e4da' : '#e3b23c', { roughness: .8 }), sx, chaoY(z) + .07, z, false, true).rotation.x = z > LAD0 ? Math.atan(LADK) : 0; } }

// fachadas: casas coloridas com janela, portão e muro
const CORES = ['#e9b96e', '#9fc7a8', '#e5a28c', '#a9c3e0', '#f0dca0', '#d9a3c2', '#c8b89a', '#8fb5b0'];
// ---- texturas de fachada da periferia (autoconstrução): tijolo baiano aparente, reboco descascando, pixo, grades, portões
function tijolos(g, x0, y0, w, h, esc = 1) {
  g.fillStyle = '#8f8a80'; g.fillRect(x0, y0, w, h);                                  // argamassa
  const bw = 34 * esc, bh = 15 * esc;
  for (let y = y0; y < y0 + h; y += bh) for (let x = x0 - ((Math.round((y - y0) / bh) % 2) ? bw / 2 : 0); x < x0 + w; x += bw) {
    g.fillStyle = `rgb(${172 + rnd() * 30},${82 + rnd() * 22},${48 + rnd() * 16})`; g.fillRect(Math.max(x0, x + 1.5), y + 1.5, Math.min(bw - 3, x0 + w - x - 1.5), bh - 3);
    if (rnd() < .5) { g.fillStyle = 'rgba(60,25,10,.35)'; g.fillRect(x + bw * .25, y + bh * .35, bw * .12, bh * .3); g.fillRect(x + bw * .6, y + bh * .35, bw * .12, bh * .3); }   // furinhos do tijolo baiano
  }
  g.fillStyle = 'rgba(40,40,45,.25)'; for (let i = 0; i < 4; i++) g.fillRect(x0 + rnd() * w, y0, 3 + rnd() * 6, h * (.2 + rnd() * .5));   // escorrido
}
function pixo(g, x, y, s, cor = '#151518') {        // letras altas e angulosas no estilo pixação paulistana
  g.strokeStyle = cor; g.lineWidth = 4 * s; g.lineCap = 'square';
  for (let i = 0; i < 6 + rnd() * 4; i++) { const lx = x + i * 22 * s, h = (38 + rnd() * 16) * s; g.beginPath(); g.moveTo(lx, y); g.lineTo(lx, y - h); g.lineTo(lx + 12 * s, y - h + (rnd() - .5) * 12 * s);
    if (rnd() < .6) g.lineTo(lx + 12 * s, y); if (rnd() < .5) { g.moveTo(lx, y - h / 2); g.lineTo(lx + 12 * s, y - h / 2 - 6 * s); } g.stroke(); }
}
function fachadaTex(cor, k) {
  const tipo = ['tijolo', 'reboco', 'sobrado', 'tijolo', 'reboco', 'garagem'][k % 6];
  return ctex(512, 1024, g => {
    // térreo (baixo da textura) e andares de cima
    if (tipo === 'tijolo') tijolos(g, 0, 0, 512, 1024);
    else { g.fillStyle = cor; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,250,240' : '60,40,30'},${rnd() * .08})`; g.fillRect(rnd() * 512, rnd() * 1024, 20 + rnd() * 60, 6 + rnd() * 20); } }
    if (tipo === 'reboco') for (let i = 0; i < 4; i++) { const x = rnd() * 400, y = 300 + rnd() * 600, w = 50 + rnd() * 80, h = 30 + rnd() * 50; tijolos(g, x, y, w, h, .8); }   // reboco caído
    if (tipo !== 'tijolo') tijolos(g, 0, 0, 512, 300);                                    // puxadinho de cima sem reboco
    g.fillStyle = 'rgba(70,60,55,.35)'; g.fillRect(0, 900, 512, 124);                       // barrado sujo
    // janela com grade (andar de cima e de baixo)
    for (const [wx, wy, ww, wh] of [[60, 150, 150, 110], [300, 460, 150, 120]]) { g.fillStyle = '#e9e5dc'; g.fillRect(wx - 8, wy - 8, ww + 16, wh + 16); g.fillStyle = '#7fa6c4'; g.fillRect(wx, wy, ww, wh); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(wx + 8, wy + 6, ww * .3, wh - 12);
      g.strokeStyle = '#2d2f36'; g.lineWidth = 5; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(wx + i * ww / 6, wy - 4); g.lineTo(wx + i * ww / 6, wy + wh + 4); g.stroke(); } g.beginPath(); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke(); }
    // térreo: portão de garagem basculante OU portão de grade + porta
    if (tipo === 'garagem' || k % 2) { g.fillStyle = ['#4b4e58', '#7a2e2a', '#2f5d3a', '#3a4c7a'][k % 4]; g.fillRect(40, 680, 300, 344); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(40, 690 + i * 21, 300, 4); } g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(40, 680, 300, 8); }
    else { g.fillStyle = '#2d2f36'; for (let i = 0; i < 13; i++) g.fillRect(40 + i * 23, 700, 6, 324); g.fillRect(40, 700, 300, 8); g.fillStyle = '#6b4a30'; g.fillRect(380, 760, 100, 264); }
    // pixo e número da casa
    if (k % 3 !== 1) pixo(g, 30 + rnd() * 100, 640, .9); if (k % 4 === 2) pixo(g, 200, 340, .7, '#1d2a55');
    g.fillStyle = '#f2efe6'; g.fillRect(400, 690, 60, 40); g.fillStyle = '#222'; g.font = 'bold 30px sans-serif'; g.fillText(String(100 + k * 7), 404, 720);
    // fio de luz entrando na casa e relógio de energia
    g.fillStyle = '#d9d4c8'; g.fillRect(440, 600, 50, 70); g.fillStyle = '#333'; g.fillRect(452, 612, 26, 18);
    grain(g, 512, 1024, 6000, .08);
  });
}
const casas = [];
const LOJAS = [['PADARIA', 'PÃO DE OURO', '#c0392b', '#f3c24a'], ['BAR DO ZÉ', 'CERVEJA GELADA', '#1f6f3f', '#f2efe6'], ['MERCADINHO', 'DO BAIRRO', '#2c5fa8', '#f3c24a'], ['AÇAÍ', 'NA TIGELA', '#6b2d7a', '#f2efe6'], ['FARMÁCIA', 'POPULAR', '#1d8a8a', '#f2efe6'], ['LANCHES', 'X-TUDO', '#d35400', '#2b2d33']];
function lojaTex(nome, sub, cor, txt) {
  return ctex(512, 512, g => {
    g.fillStyle = '#e8e1d2'; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 3000, .08);
    g.fillStyle = cor; g.fillRect(20, 70, 472, 110); g.fillStyle = txt; g.font = 'bold 66px sans-serif'; g.textAlign = 'center'; g.fillText(nome, 256, 140); g.font = 'bold 26px sans-serif'; g.fillText(sub, 256, 172);
    g.fillStyle = '#2a2723'; g.fillRect(40, 230, 432, 282);                                                  // porta de aço aberta: interior escuro
    for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) { g.fillStyle = ['#e0b13a', '#c0392b', '#3aa0c0', '#6cc24a', '#f2efe6'][(i * 7 + k) % 5]; g.fillRect(60 + k * 58, 260 + i * 52, 44, 34); }   // prateleiras
    g.fillStyle = '#8e8a82'; g.fillRect(40, 214, 432, 18); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(40, 216 + i * 3, 432, 1); }
  });
}
const tijoloLaje = ctex(256, 128, g => { g.fillStyle = '#a5543a'; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 128; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 256; x += 32) { g.fillStyle = `rgb(${160 + rnd() * 30},${80 + rnd() * 20},${55 + rnd() * 15})`; g.fillRect(x + 1, y + 1, 30, 14); } });
const fibro = ctex(128, 128, g => { for (let x = 0; x < 128; x++) { const v = 150 + 40 * Math.sin(x / 128 * Math.PI * 8); g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(x, 0, 1, 128); } grain(g, 128, 128, 800, .1); });
const ferroM = std('#5a3d2e', { roughness: .6 });
function casa(lado, z, w, h, k) {
  const y0 = chaoY(z), x = lado * 6.4, loja = (k % 5 === 2) && Math.abs(z) > 2;
  const fx = loja ? std('#fff', { map: lojaTex(...LOJAS[(k >> 1) % LOJAS.length]), roughness: .9 }) : std('#fff', { map: fachadaTex(CORES[k % 8], k), roughness: .92 });
  const lateral = std('#fff', { map: ctex(64, 128, g => tijolos(g, 0, 0, 64, 128, .5)), roughness: .95 });
  const m = add(new THREE.BoxGeometry(2, h, w), [0, 1, 2, 3, 4, 5].map(f => f === (lado > 0 ? 1 : 0) ? fx : (f === 2 ? std('#8a8378') : lateral)), x, y0 + h / 2 - .1, z);
  // telhado de fibrocimento levemente inclinado ou laje com ferros de espera
  if (k % 3 !== 0) { const t = add(new THREE.PlaneGeometry(2.4, w + .2), std('#fff', { map: fibro, side: THREE.DoubleSide, roughness: .7 }), x, y0 + h + .05, z); t.rotation.set(-Math.PI / 2, lado * .12, 0); }
  else { add(box(2, .12, w), std('#9a958c'), x, y0 + h - .04, z); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(.012, .012, .6, 4), ferroM, x + lado * (-.7 + (i % 2) * 1.4), y0 + h + .28, z - w / 2 + .2 + Math.floor(i / 2) * (w - .4)); }
  if (loja) { const t = add(new THREE.PlaneGeometry(1.1, w * .9), std('#fff', { map: ctex(64, 256, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f2efe6' : LOJAS[(k >> 1) % LOJAS.length][2]; g.fillRect(0, i * 16, 64, 16); } }), side: THREE.DoubleSide }), x - lado * 1.45, y0 + 2.3, z); t.rotation.set(0, 0, lado * .55); t.rotation.order = 'ZYX'; t.rotateY(Math.PI / 2); }
  if (k % 4 === 1 || k % 7 === 3) { add(new THREE.CylinderGeometry(.42, .42, .55, 18), std('#2f6fb8', { roughness: .5 }), x + lado * .3, y0 + h + .35, z + w * .25); add(new THREE.CylinderGeometry(.44, .44, .06, 18), std('#2a5c9c'), x + lado * .3, y0 + h + .65, z + w * .25); }   // caixa d'água azul
  if (k % 4 === 3) { add(new THREE.CylinderGeometry(.015, .015, 1.4, 6), pmetal, x, y0 + h + .7, z - w * .3); const d = add(new THREE.SphereGeometry(.22, 12, 8, 0, Math.PI), std('#e8e6e0', { side: THREE.DoubleSide }), x - lado * .2, y0 + h + .5, z + w * .3); d.rotation.y = lado * Math.PI / 2; }
  if (k % 5 === 4 && h > 4) for (let i = 0; i < 7; i++) add(box(.32, .14, .5), std('#fff', { map: ctex(32, 32, g => tijolos(g, 0, 0, 32, 32, .4)) }), x - lado * 1.17, y0 + .2 + i * h / 9, z - w / 2 + .3 + i * .22);   // escada externa sem reboco
  if (k % 6 === 4) { const vy = y0 + Math.min(h, 3.4) - .4; add(new THREE.CylinderGeometry(.008, .008, w * .8, 4), std('#333'), x - lado * 1.08, vy, z).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const r = add(new THREE.PlaneGeometry(.32, .4), std(['#e74c3c', '#f1c40f', '#3498db', '#ecf0f1'][i], { side: THREE.DoubleSide }), x - lado * 1.08, vy - .22, z - w * .3 + i * w * .2); r.rotation.y = Math.PI / 2; } }
  // rampa de garagem quebrando a calçada
  if (k % 2 && !loja) { const r = add(new THREE.BoxGeometry(1.3, .14, 1.6), std('#9e978b', { roughness: .95 }), lado * 4.6, y0 + .07, z - w * .2); r.rotation.z = lado * .1; }
  casas.push(m);
}
let kz = 0; for (let z = -38; z < 68; z += 3.3) { casa(1, z, 3.25, 3.0 + Math.floor(rnd() * 3) * 1.4 + rnd() * .5, kz++); casa(-1, z + 1.1, 3.25, 2.9 + Math.floor(rnd() * 3) * 1.4 + rnd() * .5, kz++); }
// bar com mesas e cadeiras de plástico na calçada; salão; igrejinha
function mesaPlastico(x, z, cor) { const y0 = chaoY(z) + .14; add(new THREE.CylinderGeometry(.35, .35, .04, 20), std(cor, { roughness: .5 }), x, y0 + .72, z); add(new THREE.CylinderGeometry(.05, .2, .7, 10), std(cor, { roughness: .5 }), x, y0 + .35, z);
  for (const [dx, dz] of [[.5, 0], [-.5, 0], [0, .5]]) { add(rbox(.38, .05, .38, .02), std(cor, { roughness: .5 }), x + dx, y0 + .42, z + dz); add(rbox(.38, .4, .05, .02), std(cor, { roughness: .5 }), x + dx * 1.2, y0 + .62, z + dz * 1.2 + (dz ? .0 : 0)); } }
mesaPlastico(4.2, -12.5, '#d63a2e'); mesaPlastico(-4.2, 12.7, '#e8b32c'); mesaPlastico(-4.3, 13.9, '#e8b32c'); mesaPlastico(4.3, 27.5, '#d63a2e');
// faixa de pedestre, bueiro, placa de rua, ponto de ônibus, motos, bicicletas, cones, lixeiras
for (let i = 0; i < 7; i++) add(new THREE.PlaneGeometry(.45, 2.2), std('#f2efe6', { roughness: .8 }), -2.5 + i * .82, .006, 2.6, false).rotation.x = -Math.PI / 2;
add(new THREE.CircleGeometry(.32, 20), std('#3a3b40', { roughness: .6 }), -.8, .007, -3, false).rotation.x = -Math.PI / 2;
{ add(new THREE.CylinderGeometry(.04, .04, 2.6, 8), pmetal, 3.3, 1.3, 3.4); const pl = add(box(.9, .26, .03), std('#fff', { map: ctex(256, 72, g => { g.fillStyle = '#1e6f3c'; g.fillRect(0, 0, 256, 72); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 64); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('R. DA ESPERANÇA', 128, 46); }) }), 3.3, 2.55, 3.4); pl.rotation.y = Math.PI / 2; }
{ const z0 = 8.2; for (const dz of [-.9, .9]) add(new THREE.CylinderGeometry(.04, .04, 2.3, 8), pmetal, 3.6, 1.15, z0 + dz); add(box(.9, .06, 2.2), std('#9fc4e6', { transparent: true, opacity: .55, roughness: .1 }), 3.95, 2.3, z0); add(box(.06, .3, 1.4), P('#e3b23c'), 3.55, 2.05, z0); add(box(.4, .06, 1.5), P('#8a8f99'), 4.15, .55, z0); }
// MOTO de entregador (150/160 cc genérica, sem marca). Frente = +z do grupo. Parada no descanso lateral, inclinada.
const cromo2 = std('#d7dade', { metalness: .85, roughness: .22 }), pretoF = std('#17181c', { roughness: .55 }), borr = std('#141416', { roughness: .9 }), alum = std('#9ea3aa', { metalness: .6, roughness: .35 });
function cano(g, a, b, r, mat) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), mat); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m); return m; }
function peca(g, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; }
function roda(g, z, frente) {
  const w = new THREE.Group(); w.position.set(0, .31, z); w.rotation.y = Math.PI / 2; g.add(w);
  peca(w, new THREE.TorusGeometry(.255, .058, 10, 28), borr, 0, 0, 0);                                     // pneu
  for (const zz of [-.045, .045]) peca(w, new THREE.TorusGeometry(.232, .006, 4, 32), std('#2c2d31', { roughness: .8 }), 0, 0, zz);   // friso lateral do pneu de rua
  peca(w, new THREE.TorusGeometry(.2, .016, 6, 28), alum, 0, 0, 0);                                         // aro
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, r = peca(w, new THREE.BoxGeometry(.2, .022, .018), pretoF, Math.cos(a) * .1, Math.sin(a) * .1, 0); r.rotation.z = a; }   // raios de liga
  const cubo = peca(w, new THREE.CylinderGeometry(.045, .045, .12, 12), alum, 0, 0, 0); cubo.rotation.x = Math.PI / 2;
  if (frente) { const d = peca(w, new THREE.CylinderGeometry(.12, .12, .008, 24), cromo2, 0, 0, .06); d.rotation.x = Math.PI / 2; peca(w, new THREE.BoxGeometry(.07, .09, .05), pretoF, .08, .07, .07); }   // disco e pinça
  else { const t = peca(w, new THREE.CylinderGeometry(.1, .1, .05, 16), alum, 0, 0, -.06); t.rotation.x = Math.PI / 2; }   // tambor traseiro
}
function moto(x, z, cor, rumo = 0) {
  const g = new THREE.Group(), tinta = std(cor, { roughness: .35, metalness: .15 }), y0 = chaoY(z);
  roda(g, .66, true); roda(g, -.66, false);
  // garfo dianteiro inclinado, mesa, guidão, manoplas, retrovisores, farol e painel
  for (const sx of [-.07, .07]) { cano(g, [sx, .31, .66], [sx, .98, .44], .022, cromo2); cano(g, [sx, .52, .59], [sx, .31, .66], .028, pretoF); }
  peca(g, new THREE.BoxGeometry(.2, .04, .08), alum, 0, .99, .44);
  cano(g, [-.34, 1.08, .38], [.34, 1.08, .38], .014, pretoF); cano(g, [-.1, 1.0, .43], [-.24, 1.08, .38], .014, pretoF); cano(g, [.1, 1.0, .43], [.24, 1.08, .38], .014, pretoF);
  for (const sx of [-1, 1]) { cano(g, [sx * .28, 1.08, .38], [sx * .37, 1.08, .37], .024, borr); cano(g, [sx * .22, 1.08, .38], [sx * .27, 1.36, .34], .007, cromo2); const esp = peca(g, new THREE.CylinderGeometry(.05, .05, .015, 16), pretoF, sx * .28, 1.4, .34); esp.rotation.x = Math.PI / 2; }
  const far = peca(g, new THREE.CylinderGeometry(.09, .075, .1, 20), cromo2, 0, .9, .53); far.rotation.x = Math.PI / 2 - .35;
  const lente = peca(g, new THREE.CircleGeometry(.075, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.3) }), 0, .91, .585); lente.rotation.x = -.35;
  peca(g, new THREE.BoxGeometry(.16, .08, .07), pretoF, 0, 1.03, .4).rotation.x = -.5;                    // painel
  for (const sx of [-1, 1]) peca(g, new THREE.BoxGeometry(.05, .025, .04), std('#f39c12', { emissive: '#5a3000' }), sx * .14, .9, .5);   // piscas
  const pl = peca(g, new THREE.CylinderGeometry(.29, .29, .1, 20, 1, false, -.4, 1.5), tinta, 0, .31, .66); pl.rotation.z = Math.PI / 2; pl.rotation.y = Math.PI / 2;   // para-lama dianteiro
  // quadro tubular, tanque, carenagens, banco
  cano(g, [0, .98, .42], [0, .95, -.1], .03, pretoF); cano(g, [0, .98, .42], [0, .42, .12], .03, pretoF); cano(g, [0, .95, -.1], [0, .85, -.55], .025, pretoF);
  const tanque = peca(g, new THREE.SphereGeometry(.2, 20, 14), tinta, 0, .97, .14); tanque.scale.set(.85, .62, 1.45);
  const faixa = peca(g, new THREE.SphereGeometry(.201, 20, 14, 0, Math.PI * 2, 1.2, .25), std('#f4f1ea', { roughness: .4 }), 0, .97, .14); faixa.scale.copy(tanque.scale);
  peca(g, new THREE.CylinderGeometry(.04, .04, .02, 14), cromo2, 0, 1.1, .16);                              // tampa do tanque
  { const sh = new THREE.Shape(); sh.moveTo(-.04, .12); sh.lineTo(-.4, .14); sh.quadraticCurveTo(-.42, .02, -.34, -.04); sh.lineTo(-.1, -.06); sh.quadraticCurveTo(-.02, -.02, -.04, .12);
    const tg = new THREE.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 });
    for (const sx of [-1, 1]) { const tp = peca(g, tg, tinta, sx * .1 - (sx < 0 ? .025 : 0), .8, 0); tp.rotation.y = -Math.PI / 2; tp.position.z = 0; }
    peca(g, new THREE.BoxGeometry(.02, .03, .12), std('#f4f1ea'), .126, .84, -.22); }   // tampas laterais triangulares com friso
  const banco = peca(g, rbox(.24, .1, .74, .05), borr, 0, .96, -.36); banco.rotation.x = .05;
  peca(g, new THREE.BoxGeometry(.25, .015, .6), std('#2a2b30'), 0, 1.008, -.36);                            // costura do banco
  // motor: cárter, cilindro com aletas, tampa lateral; escapamento cromado com protetor; corrente
  const blocoM = std('#3b3d43', { roughness: .45, metalness: .4 });
  peca(g, rbox(.22, .24, .34, .06), blocoM, 0, .44, .02); const tmp = peca(g, new THREE.CylinderGeometry(.1, .1, .04, 20), alum, -.12, .44, .06); tmp.rotation.z = Math.PI / 2;
  peca(g, rbox(.13, .2, .13, .03), blocoM, 0, .64, .2).rotation.x = .45; for (let k = 0; k < 6; k++) { const f = peca(g, new THREE.BoxGeometry(.19, .012, .17), alum, 0, .57 + k * .03, .21); f.rotation.x = .45; }
  const tl = peca(g, new THREE.CylinderGeometry(.11, .11, .03, 20), cromo2, .13, .44, .02); tl.rotation.z = Math.PI / 2;
  cano(g, [-.08, .58, .26], [-.12, .3, .2], .028, cromo2); cano(g, [-.12, .3, .2], [-.15, .3, -.3], .028, cromo2); cano(g, [-.15, .3, -.3], [-.16, .44, -.75], .06, cromo2);
  cano(g, [-.2, .36, -.38], [-.21, .47, -.7], .045, pretoF);
  cano(g, [.1, .32, -.04], [.1, .3, -.66], .012, std('#3a3a3f', { metalness: .5 })); const capa = peca(g, rbox(.03, .07, .5, .02), pretoF, .12, .36, -.34); capa.rotation.x = .02;
  for (const sx of [-1, 1]) cano(g, [sx * .09, .4, -.08], [sx * .09, .31, -.66], .022, pretoF);              // balança
  for (const sx of [-1, 1]) cano(g, [sx * .1, .86, -.52], [sx * .1, .34, -.62], .025, std('#c0392b', { metalness: .3 }));   // amortecedores
  for (const sx of [-1, 1]) cano(g, [sx * .12, .34, .04], [sx * .24, .34, .04], .015, pretoF);              // pedaleiras
  // traseira: para-lama, lanterna, placa, bagageiro + BAÚ de entrega
  const plt = peca(g, new THREE.CylinderGeometry(.3, .3, .12, 20, 1, false, .3, 1.6), pretoF, 0, .31, -.66); plt.rotation.z = Math.PI / 2; plt.rotation.y = Math.PI / 2;
  peca(g, new THREE.BoxGeometry(.12, .05, .03), std('#d63a2e', { emissive: '#5a0808' }), 0, .9, -.94);
  const placa = ctex(128, 48, t => { t.fillStyle = '#eef0f2'; t.fillRect(0, 0, 128, 48); t.fillStyle = '#1f4fa0'; t.fillRect(0, 0, 128, 10); t.fillStyle = '#111'; t.font = 'bold 26px monospace'; t.fillText('DSP2E25', 6, 40); t.strokeStyle = '#333'; t.lineWidth = 3; t.strokeRect(1, 1, 126, 46); });
  const pm = peca(g, new THREE.PlaneGeometry(.2, .075), new THREE.MeshStandardMaterial({ map: placa, roughness: .5 }), 0, .78, -.96); pm.rotation.y = Math.PI; pm.rotation.x = -.15;
  cano(g, [-.12, 1.0, -.62], [-.12, 1.0, -1.0], .012, pretoF); cano(g, [.12, 1.0, -.62], [.12, 1.0, -1.0], .012, pretoF);
  const corBau = ['#e4ab2e', '#d63a2e', '#e4ab2e'][Math.abs(Math.round(z)) % 3];
  const bau = peca(g, rbox(.44, .42, .44, .05), P(corBau), 0, 1.23, -.8);
  peca(g, new THREE.BoxGeometry(.452, .02, .452), pretoF, 0, 1.33, -.8);                                     // linha da tampa
  peca(g, new THREE.BoxGeometry(.452, .05, .452), std('#e6ecf0', { roughness: .3, emissive: '#222' }), 0, 1.14, -.8);   // faixa refletiva
  peca(g, new THREE.BoxGeometry(.06, .04, .02), alum, 0, 1.3, -.58);                                          // trava
  // descanso lateral e inclinação da moto apoiada nele
  cano(g, [.1, .36, -.05], [.3, .02, -.12], .016, pretoF);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.rotation.order = 'YXZ'; g.rotation.set(z > LAD0 ? Math.atan(LADK) : 0, rumo, -.11); g.position.set(x, y0 + .02, z); S.add(g); return g;
}
moto(-2.6, -2, '#c0392b'); moto(2.6, 21, '#2c6fb0'); moto(-2.6, 37, '#1d1d22');
function bike(x, z) { const y0 = chaoY(z) + .14; for (const dz of [-.45, .45]) { const r = add(new THREE.TorusGeometry(.3, .025, 6, 24), std('#222'), x, y0 + .3, z + dz); r.rotation.y = Math.PI / 2; } add(box(.04, .04, .9), std('#c0392b'), x, y0 + .55, z).rotation.x = .2; }
bike(4.9, -4); bike(-4.9, 26);
for (const [x, z] of [[2.9, 12], [2.9, 12.6], [-2.9, 40]]) add(new THREE.ConeGeometry(.13, .45, 14), std('#e8602c'), x, chaoY(z) + .23, z);
for (const [x, z] of [[5.0, 5.5], [-5.0, -2.5], [5.0, 30], [-5.0, 46]]) add(rbox(.45, .7, .45, .05), P('#e67e22'), x, chaoY(z) + .5, z);
// fundo: céu com nuvens e morro com casinhas (dos dois lados da rua)
let ceu;
{ // CÉU pintado (equirretangular 4096x2048: 1 grau ≈ 11 px). Sol baixo da manhã atrás da rua (mesma direção da luz), cúmulos com volume.
  const SW = 4096, SH = 2048, ceuCan = document.createElement('canvas'); ceuCan.width = SW; ceuCan.height = SH; const g = ceuCan.getContext('2d');
  const sd = new THREE.Vector3(-6, 9, -10).normalize(), phi = Math.atan2(sd.z, -sd.x), theta = Math.acos(sd.y);
  const SX = ((phi / (2 * Math.PI)) % 1 + 1) % 1 * SW, SY = theta / Math.PI * SH, HZ = SH / 2;   // sol e horizonte no canvas
  const gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, '#1f5fb8'); gr.addColorStop(.2, '#3478cc'); gr.addColorStop(.36, '#5f9ad8'); gr.addColorStop(.45, '#9ec3e6'); gr.addColorStop(.49, '#e9e2cf'); gr.addColorStop(.5, '#f3dfbe'); gr.addColorStop(.56, '#eed3a8'); gr.addColorStop(1, '#d9bf98');
  g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
  const brilho = (x, y, r, cor) => { for (const dx of [-SW, 0, SW]) { const rg = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); rg.addColorStop(0, cor); rg.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = rg; g.fillRect(x + dx - r, y - r, 2 * r, 2 * r); } };
  brilho(SX, SY, 520, 'rgba(255,214,150,.32)'); brilho(SX, SY, 200, 'rgba(255,236,190,.7)');                 // céu esquenta perto do sol
  { const hz = g.createLinearGradient(0, HZ - 120, 0, HZ + 40); hz.addColorStop(0, 'rgba(255,226,180,0)'); hz.addColorStop(1, 'rgba(255,226,180,.55)'); g.fillStyle = hz; g.fillRect(0, HZ - 120, SW, 160); }   // névoa quente no horizonte
  // cirros: véus finos e borrados lá no alto
  for (let i = 0; i < 16; i++) { const x = rnd() * SW, y = 180 + rnd() * 380, L = 300 + rnd() * 500; g.save(); g.filter = 'blur(7px)'; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(255,255,255,${.08 + rnd() * .12})`; g.lineWidth = 10 + rnd() * 18; g.beginPath(); const yy = y + k * 14; g.moveTo(x + k * 30, yy); g.bezierCurveTo(x + L * .3, yy - 26, x + L * .7, yy + 22, x + L - k * 40, yy - 8); g.stroke(); } g.restore(); }
  // cúmulos: forma desenhada num canvas próprio; sombreamento só por dentro da forma (source-atop)
  function nuvem(cx, by, w, h) {
    const PW = Math.ceil(w + 260), PH = Math.ceil(h * 2.4 + 80), c = document.createElement('canvas'); c.width = PW; c.height = PH; const q = c.getContext('2d');
    const ox = PW / 2 - cx, oy = PH - 40 - by, bol = [], n = 6 + Math.floor(w / 70);
    for (let i = 0; i < n; i++) { const k = i / (n - 1), a = Math.sin(k * Math.PI); bol.push([cx - w / 2 + k * w + (rnd() - .5) * 26, by - h * (.2 + .55 * a), h * (.26 + .42 * a) * (.85 + rnd() * .35)]); }
    for (let i = 0; i < n / 2; i++) bol.push([cx + (rnd() - .5) * w * .55, by - h * (.65 + rnd() * .45), h * (.22 + rnd() * .22)]);
    const path = (dx = 0, dy = 0, e = 1) => { q.beginPath(); for (const [x, y, r] of bol) { const X = x + ox + dx, Y = Math.min(y + oy + dy, by + oy - r * .25); q.moveTo(X + r * e, Y); q.arc(X, Y, r * e, 0, 7); } q.rect(cx - w / 2 + ox + dx - 6, by + oy - h * .32, w + 12, h * .32); };
    const lado = Math.sign(((SX - cx + SW * 1.5) % SW) - SW / 2) || 1, perto = Math.max(0, 1 - Math.abs(((SX - cx + SW * 1.5) % SW) - SW / 2) / 700);
    q.save(); q.beginPath(); q.rect(0, 0, PW, by + oy); q.clip();
    q.filter = 'blur(10px)'; q.fillStyle = 'rgba(255,255,255,.45)'; path(0, 0, 1.06); q.fill(); q.filter = 'blur(1.2px)';      // borda macia
    q.fillStyle = '#ffffff'; path(); q.fill();
    q.globalCompositeOperation = 'source-atop';
    q.filter = 'blur(9px)'; q.fillStyle = 'rgba(176,192,220,.5)'; path(-lado * 26, 30, .95); q.fill(); q.filter = 'blur(1.2px)';                                                   // sombra própria (deixa a borda do lado do sol acesa)
    const gb = q.createLinearGradient(0, by + oy - h * .9, 0, by + oy); gb.addColorStop(0, 'rgba(150,168,204,0)'); gb.addColorStop(.55, 'rgba(150,168,204,.12)'); gb.addColorStop(1, 'rgba(150,168,204,.55)'); q.fillStyle = gb; q.fillRect(0, 0, PW, PH);   // base azulada
    if (perto > 0) { q.fillStyle = `rgba(255,214,150,${.35 * perto})`; q.fillRect(0, 0, PW, PH); }                                // perto do sol esquenta
    q.restore(); g.drawImage(c, cx - PW / 2, by - (PH - 40));
  }
  const nuv = []; for (let i = 0; i < 24; i++) { const x = (i + rnd() * .7) / 24 * SW, el = 7 + rnd() * 30, esc = 1 - el / 75, by = HZ - el * SH / 180; if (Math.abs(x - SX) < 380 && by < SY + 260) continue; nuv.push([x, by, (200 + rnd() * 420) * esc, (90 + rnd() * 130) * esc]); }
  nuv.sort((a, b) => a[1] - b[1]);                                                     // as mais altas (longe) primeiro
  for (const [x, by, w, h] of nuv) { nuvem(x, by, w, h); if (x < 500) nuvem(x + SW, by, w, h); if (x > SW - 500) nuvem(x - SW, by, w, h); }
  // disco do sol por cima de tudo
  brilho(SX, SY, 160, 'rgba(255,250,225,1)'); g.fillStyle = '#fffaf0'; for (const dx of [-SW, 0, SW]) { g.beginPath(); g.arc(SX + dx, SY, 52, 0, 7); g.fill(); }
  grain(g, SW, SH, 30000, .03);
  const ceuTex = new THREE.CanvasTexture(ceuCan); ceuTex.colorSpace = THREE.SRGBColorSpace; ceuTex.anisotropy = 8;
  ceu = new THREE.Mesh(new THREE.SphereGeometry(140, 64, 32), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: ceuTex, color: new THREE.Color(.74, .76, .8) })); S.add(ceu);
  for (const [zc, dirz, n0] of [[-70, -1, 0], [100, 1, 1]]) {
    const base = chaoY(zc), alt = (x, d) => Math.max(0, 16 - Math.abs(x) * .22 + 6 * Math.sin(x * .09 + n0) ) * Math.min(1, (d + 2) / 14) - 1;   // altura da encosta
    const g = new THREE.PlaneGeometry(120, 30, 120, 30); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), d = p.getY(i) + 15; p.setXYZ(i, x, base + alt(x, d) + Math.sin(x * .7) * .3 + Math.cos(d * .9) * .25 - .35, zc + dirz * d); }   // já na posição do mundo
    g.computeVertexNormals(); const terra = new THREE.Mesh(g, std('#fff', { map: ctex(512, 512, t => { t.fillStyle = '#6f8a48'; t.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { t.fillStyle = ['rgba(90,120,60,.5)', 'rgba(140,110,70,.4)', 'rgba(60,90,40,.5)'][i % 3]; t.fillRect(rnd() * 512, rnd() * 512, 6, 6); } }, [6, 2]) }));
    terra.material.side = THREE.DoubleSide; terra.receiveShadow = true; S.add(terra);
    // fachadas das casinhas distantes: reboco ou tijolo aparente, janelas com grade/vidro, porta, laje marcada
    const facM = [...Array(10)].map((_, k) => { const cor = k < 4 ? ['#b5663e', '#a8583a', '#c27a50', '#9a5236'][k] : CORES[k % 8]; return std('#fff', { roughness: 1, map: ctex(128, 128, t => {
      t.fillStyle = cor; t.fillRect(0, 0, 128, 128);
      if (k < 4) { for (let y = 0; y < 128; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < 128; x += 16) { t.fillStyle = `rgba(${rnd() > .5 ? '255,220,190' : '60,25,10'},${.08 + rnd() * .1})`; t.fillRect(x + 1, y + 1, 14, 6); } }
      t.fillStyle = 'rgba(70,60,55,.35)'; t.fillRect(0, 0, 128, 7); t.fillRect(0, 64, 128, 4);              // laje de cada andar
      for (const yy of [16, 80]) for (const xx of [12, 50, 88]) { if (rnd() < .3) continue; t.fillStyle = '#e9e2d4'; t.fillRect(xx - 2, yy - 2, 30, 30); t.fillStyle = rnd() > .4 ? '#2c3440' : '#6d8fb0'; t.fillRect(xx, yy, 26, 26); t.strokeStyle = 'rgba(30,30,30,.7)'; t.lineWidth = 2; for (let g = xx + 6; g < xx + 26; g += 7) { t.beginPath(); t.moveTo(g, yy); t.lineTo(g, yy + 26); t.stroke(); } }
      t.fillStyle = ['#3d5a86', '#6b3d2a', '#2b2d33', '#7a7f87'][k % 4]; t.fillRect(54, 92, 22, 36);              // porta/portão
      for (let i = 0; i < 6; i++) { t.fillStyle = `rgba(40,30,25,${rnd() * .18})`; t.fillRect(rnd() * 128, 0, 3 + rnd() * 6, 128); }   // escorrido
    }) }); });
    const lajeM = std('#9a958c', { roughness: 1 }), telhaM = std('#8f8a82', { roughness: 1 });
    for (let i = 0; i < 420; i++) {                                                  // casas grudadas na encosta, de baixo pra cima
      const x = (rnd() - .5) * 90, d = rnd() * 26, h = alt(x, d); if (h < .2) continue;
      const w = 1.2 + rnd() * 1.2, hh = 1.4 + rnd() * 2.2, z = zc + dirz * d;
      const cor = i % 4 ? ['#b5663e', '#a8583a', '#c27a50', '#9a5236'][i % 4] : CORES[(i + n0) % 8];
      const dd = 1.6 + rnd(), bx = add(new THREE.BoxGeometry(w, hh, dd), facM[(i * 7 + n0 * 3) % 10], x, base + h + hh / 2 - .3, z, false, false); void cor;
      const topo = base + h + hh - .3;
      if (i % 5 === 1) { const tl = add(new THREE.BoxGeometry(w + .3, .06, dd + .4), telhaM, x, topo + .18, z, false, false); tl.rotation.x = dirz * .18; }   // telhado de fibrocimento
      else add(new THREE.BoxGeometry(w + .14, .14, dd + .14), lajeM, x, topo + .07, z, false, false);                                                   // laje
      if (i % 3 === 0) add(new THREE.CylinderGeometry(.35, .3, .45, 10), std('#2f6fb8'), x + .2, topo + .36, z, false, false);
      if (i % 9 === 0) add(new THREE.SphereGeometry(1 + rnd(), 10, 8), std('#4e8a3a'), x + 1.5, base + h + 1, z + dirz, false, false);   // árvore no meio das casas
    }
  } }
// postes de concreto com transformador; fiação densa, cruzando a rua, e fios descendo pras casas
const fioM = new THREE.LineBasicMaterial({ color: '#232327' });
function fio(a, b, flecha = .35) { const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * flecha, a[2] + (b[2] - a[2]) * k)); } S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), fioM)); }
const POSTES = []; for (let z = -34; z < 68; z += 8) for (const sx of [5.0, -5.0]) { const zz = z + (sx > 0 ? 0 : 4), y0 = chaoY(zz); add(new THREE.CylinderGeometry(.08, .12, 7.5, 8), std('#b7b1a6'), sx, y0 + 3.75, zz); add(box(1.4, .1, .1), std('#8a857c'), sx - Math.sign(sx) * .5, y0 + 6.9, zz);
  if (Math.round(z / 8) % 3 === 0) { add(new THREE.CylinderGeometry(.28, .28, .7, 14), std('#5d636b', { roughness: .5 }), sx + Math.sign(sx) * .25, y0 + 5.9, zz); }   // transformador
  POSTES.push([sx, y0, zz]); }
for (const [sx, y0, zz] of POSTES) { const prox = POSTES.find(p => p[0] === sx && p[2] > zz); if (prox) for (const dy of [0, .22, .44, .7]) fio([sx - Math.sign(sx) * .4, y0 + 6.85 - dy, zz], [sx - Math.sign(sx) * .4, prox[1] + 6.85 - dy, prox[2]], .3 + dy * .4);
  if (Math.round(zz) % 3 === 0) fio([sx, y0 + 6.6, zz], [-sx, chaoY(zz + 4) + 6.6, zz + 4], .9);                              // fio cruzando a rua
  for (let i = 0; i < 2; i++) fio([sx, y0 + 6.2, zz], [Math.sign(sx) * 5.45, chaoY(zz + 1.5 + i * 1.7) + 3.4 + rnd() * .5, zz + 1.5 + i * 1.7], .25); }   // ramais pras casas
// carros estacionados, árvores, lixeiras
// CARRO popular hatch (genérico): carroceria com capô e porta-malas, cabine de vidro com colunas, portas, maçanetas, retrovisores, faróis, lanternas, para-choques, placa e rodas com calota
function carro(x, z, cor) {
  const g = new THREE.Group(), y0 = chaoY(z), tinta = std(cor, { roughness: .3, metalness: .25 }), vidro = std('#22303d', { roughness: .08, metalness: .2 }), plast = std('#26272b', { roughness: .7 });
  const corpo = peca(g, rbox(1.66, .5, 3.7, .14), tinta, 0, .52, 0);
  peca(g, rbox(1.6, .08, 1.0, .04), tinta, 0, .8, 1.25).rotation.x = .1;                                   // capô
  const cab = peca(g, rbox(1.5, .5, 1.9, .16), tinta, 0, 1.0, -.3);                                         // cabine
  const pb = peca(g, new THREE.PlaneGeometry(1.36, .5), vidro, 0, 1.02, .66); pb.rotation.x = -.95;        // para-brisa
  const tv = peca(g, new THREE.PlaneGeometry(1.3, .4), vidro, 0, 1.02, -1.26); tv.rotation.x = Math.PI + .7;   // vidro traseiro
  for (const sx of [-1, 1]) {
    for (const [zc, w] of [[.12, .78], [-.7, .74]]) { const jn = peca(g, new THREE.PlaneGeometry(w, .34), vidro, sx * .752, 1.05, zc); jn.rotation.y = sx * Math.PI / 2; }   // janelas laterais
    peca(g, new THREE.BoxGeometry(.02, .42, .08), tinta, sx * .755, 1.04, -.3);                              // coluna do meio
    peca(g, new THREE.BoxGeometry(.012, .4, .012), plast, sx * .832, .58, -.3); peca(g, new THREE.BoxGeometry(.012, .4, .012), plast, sx * .832, .58, .5);   // vãos das portas
    peca(g, new THREE.BoxGeometry(.02, .025, .1), alum, sx * .84, .68, .3); peca(g, new THREE.BoxGeometry(.02, .025, .1), alum, sx * .84, .68, -.5);   // maçanetas
    const rv = peca(g, rbox(.14, .09, .06, .02), tinta, sx * .86, .9, .62); rv.rotation.y = sx * .3;          // retrovisor
    peca(g, new THREE.BoxGeometry(.03, .06, 3.3), plast, sx * .835, .36, 0);                                  // friso de baixo
  }
  for (const sx of [-1, 1]) { peca(g, rbox(.32, .12, .05, .03), std('#f4f1e6', { emissive: '#3a3528' }), sx * .55, .62, 1.86); peca(g, rbox(.3, .12, .05, .03), std('#c0281e', { emissive: '#3a0606' }), sx * .58, .66, -1.86); }   // faróis e lanternas
  peca(g, rbox(1.68, .16, .12, .05), plast, 0, .36, 1.86); peca(g, rbox(1.68, .16, .12, .05), plast, 0, .36, -1.86);   // para-choques
  peca(g, new THREE.BoxGeometry(.7, .1, .02), plast, 0, .5, 1.9);                                            // grade
  const placaC = ctex(128, 48, t => { t.fillStyle = '#eef0f2'; t.fillRect(0, 0, 128, 48); t.fillStyle = '#1f4fa0'; t.fillRect(0, 0, 128, 10); t.fillStyle = '#111'; t.font = 'bold 26px monospace'; t.fillText('RUA' + (Math.abs(Math.round(z)) % 9) + 'B' + (10 + Math.abs(Math.round(x * 7)) % 89), 4, 40); });
  for (const zz of [1.93, -1.93]) { const pl = peca(g, new THREE.PlaneGeometry(.36, .12), new THREE.MeshStandardMaterial({ map: placaC }), 0, .46, zz); if (zz < 0) pl.rotation.y = Math.PI; }
  for (const [dx, dz] of [[-.78, 1.2], [.78, 1.2], [-.78, -1.2], [.78, -1.2]]) {
    const w = new THREE.Group(); w.position.set(dx, .31, dz); w.rotation.z = Math.PI / 2; g.add(w);
    peca(w, new THREE.CylinderGeometry(.31, .31, .2, 24), borr, 0, 0, 0); const cal = peca(w, new THREE.CylinderGeometry(.2, .2, .21, 20), alum, 0, 0, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; peca(w, new THREE.BoxGeometry(.03, .215, .03), plast, Math.cos(a) * .13, 0, Math.sin(a) * .13); }
    peca(g, new THREE.TorusGeometry(.36, .04, 6, 20, Math.PI), plast, dx * 1.02, .31, dz).rotation.y = Math.PI / 2;   // caixa de roda
  }
  void corpo; void cab;
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.position.set(x, y0, z); g.rotation.x = z > LAD0 ? Math.atan(LADK) : 0; S.add(g); return g;
}
carro(-2.1, -6, '#c0392b'); carro(-2.1, 16, '#2c6fb0'); carro(-2.1, 30, '#e3b23c'); carro(-2.1, 44, '#e8e4dc');
function arvore(x, z) { const y0 = chaoY(z); add(new THREE.CylinderGeometry(.09, .13, 2.2, 8), std('#6b4a30'), x, y0 + 1.1, z); for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(.7 + rnd() * .3, 12, 10), std(['#5f9a46', '#78b356', '#4e8a3a'][i % 3]), x + (rnd() - .5) * .7, y0 + 2.6 + rnd() * .5, z + (rnd() - .5) * .7); }
for (const z of [-18, 7, 24, 39, 55]) arvore(4.6, z); for (const z of [-10, 14, 33, 50]) arvore(-4.6, z);
// portão da casa do Rafa (azul) em z=0, lado direito
add(box(.08, 1.9, 1.6), P('#2f6fb8'), 5.3, 1.05, 0);

// ---------- beco (x=20): paredes altas, fundo fechado, canos, lixeiras; sai pra uma rua iluminada
const BX = 20;
const tijolo = ctex(512, 512, g => { g.fillStyle = '#8f5a44'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) { g.fillStyle = `rgb(${130 + rnd() * 40},${70 + rnd() * 25},${50 + rnd() * 20})`; g.fillRect(x + 2, y + 2, 60, 28); } grain(g, 512, 512, 6000, .12);
  g.fillStyle = 'rgba(30,40,60,.75)'; g.font = 'bold 70px sans-serif'; g.save(); g.rotate(-.1); g.fillText('DESPERTE', 40, 300); g.restore(); }, [2, 2]);
tijolo.wrapS = tijolo.wrapT = THREE.RepeatWrapping;
const parTij = std('#fff', { map: tijolo, roughness: .95 });
add(box(.3, 5, 9), parTij, BX - .95, 2.5, -4); add(box(.3, 5, 9), parTij, BX + .95, 2.5, -4); add(box(2.2, 5, .3), parTij, BX, 2.5, -8.4);
add(new THREE.PlaneGeometry(1.6, 9), std('#4c4d52', { roughness: .95 }), BX, .005, -4, false).rotation.x = -Math.PI / 2;
add(new THREE.CylinderGeometry(.05, .05, 5, 8), pmetal, BX + .75, 2.5, -6); add(new THREE.CylinderGeometry(.05, .05, 5, 8), pmetal, BX - .75, 2.5, -3);
add(rbox(.5, .8, .5, .06), P('#2e6b3a'), BX - .55, .4, .1); add(rbox(.45, .7, .45, .06), P('#4a4f5c'), BX - .58, .35, -5.5);
add(new THREE.PlaneGeometry(16, 10), std('#bdb6aa'), BX, .002, 4, false).rotation.x = -Math.PI / 2;      // rua lá fora
for (const sx of [-1, 1]) add(box(6, 4.5, 1), std(CORES[sx > 0 ? 3 : 6]), BX + sx * 4.1, 2.25, 0);       // fachadas de esquina
add(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.45), map: fachadaTex('#e9e1d2', 1) }), BX, 4, 9, false).rotation.y = Math.PI;

// ---------- ônibus por dentro (x=40): ônibus urbano de SP, 2+2 bancos, catraca, alças, campainhas, anúncios
const OX = 40, BL = 11;   // comprimento interno (frente = +z)
const busG = new THREE.Group(); S.add(busG); busG.position.set(OX, 0, 0);
const bAdd = (geo, mat, x, y, z, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = sh; busG.add(m); return m; };
// piso de borracha canelada com faixa amarela no corredor
const pisoBus = ctex(256, 1024, g => { g.fillStyle = '#3c3f46'; g.fillRect(0, 0, 256, 1024); for (let y = 0; y < 1024; y += 8) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 256, 3); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y + 3, 256, 1); }
  g.fillStyle = '#d9a823'; g.fillRect(74, 0, 6, 1024); g.fillRect(176, 0, 6, 1024); grain(g, 256, 1024, 5000, .12); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(20,15,10,${rnd() * .2})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 1024, 6 + rnd() * 20, 4 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); } });
bAdd(new THREE.BoxGeometry(2.6, .05, BL), std('#fff', { map: pisoBus, roughness: .9 }), 0, -.025, 0);
// teto com faixas de luz e saídas de ar
bAdd(new THREE.BoxGeometry(2.6, .06, BL), P('#e9e6de'), 0, 2.28, 0);
for (const sx of [-1, 1]) { bAdd(new THREE.BoxGeometry(.5, .14, BL), P('#dedad0'), sx * 1.05, 2.18, 0).rotation.z = sx * .35; bAdd(new THREE.BoxGeometry(.16, .02, BL - .6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.9) }), sx * .74, 2.2, 0, false); }
for (let z = -4.5; z <= 4.5; z += 1.5) bAdd(new THREE.BoxGeometry(.5, .03, .22), std('#9da2a8'), 0, 2.245, z);
// paisagem que passa (duas camadas com paralaxe): casas ao fundo + postes/árvores perto
const foraBus = ctex(2048, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#cfe3f2'); gr.addColorStop(.6, '#fff1d8'); gr.addColorStop(1, '#d8c7aa'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let x = 0; x < 2048;) { const w = 70 + rnd() * 110, h = 120 + rnd() * 170; g.fillStyle = CORES[Math.floor(rnd() * 8)]; g.fillRect(x, 400 - h, w, h + 112); g.fillStyle = 'rgba(40,30,25,.55)'; for (let yy = 400 - h + 24; yy < 380; yy += 52) for (let xx = x + 12; xx < x + w - 26; xx += 34) g.fillRect(xx, yy, 18, 24);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + w - 8, 400 - h, 8, h + 112); if (rnd() > .5) { g.fillStyle = '#3d7bc0'; g.fillRect(x + w * .3, 400 - h - 22, 34, 22); } x += w + 2; }
  g.fillStyle = '#6f6a64'; g.fillRect(0, 430, 2048, 82); g.fillStyle = '#cfc6b6'; g.fillRect(0, 418, 2048, 14); });
foraBus.wrapS = THREE.RepeatWrapping;
const pertoBus = ctex(2048, 512, g => { for (let i = 0; i < 9; i++) { const x = 60 + i * 225 + rnd() * 60; if (i % 3 === 1) { g.fillStyle = 'rgba(60,110,50,.95)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(x + (rnd() - .5) * 150, 150 + (rnd() - .5) * 110, 55 + rnd() * 30, 0, 7); g.fill(); } g.fillStyle = '#5a4030'; g.fillRect(x - 9, 200, 18, 312); }
    else { g.fillStyle = '#8d8f91'; g.fillRect(x - 10, 0, 20, 512); g.fillStyle = '#6c6e70'; g.fillRect(x - 40, 60, 80, 10); } }
  g.strokeStyle = 'rgba(30,30,30,.8)'; g.lineWidth = 3; for (const y of [40, 64, 90]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, y + 14 * Math.sin(x / 2048 * Math.PI * 9) ** 2); g.stroke(); } });
pertoBus.wrapS = THREE.RepeatWrapping;
const janelaM = new THREE.MeshBasicMaterial({ map: foraBus, color: new THREE.Color(1.75, 1.7, 1.6) });
const pertoM = new THREE.MeshBasicMaterial({ map: pertoBus, transparent: true, alphaTest: .4, color: new THREE.Color(1.1, 1.1, 1.1) });
const painel = P('#d8d4cb'), borracha = std('#1d1e22', { roughness: .7 });
for (const sx of [-1, 1]) {
  bAdd(new THREE.BoxGeometry(.06, .86, BL), painel, sx * 1.3, .43, 0);                    // parede de baixo
  bAdd(new THREE.BoxGeometry(.06, .52, BL), painel, sx * 1.3, 2.0, 0);                    // faixa de cima
  const j = bAdd(new THREE.PlaneGeometry(BL, .9), janelaM, sx * 1.36, 1.31, 0, false); j.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
  const jp = bAdd(new THREE.PlaneGeometry(BL, .9), pertoM, sx * 1.34, 1.31, 0, false); jp.rotation.y = j.rotation.y;
  for (let z = -BL / 2 + .2; z <= BL / 2; z += 1.35) bAdd(rbox(.1, .92, .1, .03), borracha, sx * 1.28, 1.31, z);   // colunas das janelas
  bAdd(rbox(.08, .05, BL, .02), borracha, sx * 1.28, .86, 0); bAdd(rbox(.08, .05, BL, .02), borracha, sx * 1.28, 1.76, 0);
  bAdd(rbox(.05, .03, BL, .01), borracha, sx * 1.29, 1.55, 0);                             // trilho da janela de correr
  // painéis de anúncio acima das janelas
  for (let z = -4.3, i = 0; z <= 4.3; z += 1.35, i++) { const ad = ctex(256, 96, g => { g.fillStyle = ['#e94f37', '#2f7fd0', '#f2c230', '#3aa06b', '#ffffff', '#7c4ac9'][i % 6]; g.fillRect(0, 0, 256, 96); g.fillStyle = i % 6 === 4 ? '#e94f37' : '#fff'; g.font = 'bold 34px sans-serif'; g.fillText(['CURSO TÉCNICO', 'BILHETE ÚNICO', 'CELULAR NOVO', 'ACADEMIA', 'DISQUE 156', 'PIZZA 2x1'][i % 6], 12, 46); g.font = '20px sans-serif'; g.fillText('ligue já · (11) 4002-8922', 12, 78); });
    const m = bAdd(new THREE.PlaneGeometry(.95, .3), new THREE.MeshBasicMaterial({ map: ad, color: new THREE.Color(.95, .93, .9) }), sx * 1.26, 1.96, z, false); m.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; }
}
// bancos 2+2 (estofado azul estampado, encosto com pega de metal)
const assento = ctex(256, 256, g => { g.fillStyle = '#26467e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = ['#e0b13a', '#c0392b', '#3aa0c0', '#18315c'][i % 4]; g.save(); g.translate(rnd() * 256, rnd() * 256); g.rotate(rnd() * 3); g.fillRect(-4, -1.5, 8, 3); g.restore(); } grain(g, 256, 256, 2000, .1); });
const estofado = std('#fff', { map: assento, roughness: .95 }), cromo = std('#c9ccd1', { metalness: .6, roughness: .3 }), amarelo = std('#e3b23c', { metalness: .35, roughness: .35 });
const SEAT_Y = .42, FILEIRAS = [-4.2, -3.4, -2.6, -1.8, -1.0, -.2, .6, 1.4];
for (const z of FILEIRAS) for (const x of [-.95, -.5, .5, .95]) {
  if (x > 0 && z > 1) continue;                     // espaço da catraca
  bAdd(rbox(.42, .1, .44, .04), estofado, x, SEAT_Y - .05, z); bAdd(rbox(.42, .5, .08, .04), estofado, x, SEAT_Y + .22, z - .24);
  bAdd(rbox(.4, .04, .42, .02), std('#2b2d33'), x, SEAT_Y - .12, z); bAdd(new THREE.CylinderGeometry(.025, .025, SEAT_Y - .12, 8), cromo, x, (SEAT_Y - .12) / 2, z);
  const pega = bAdd(new THREE.TorusGeometry(.12, .014, 6, 16, Math.PI), cromo, x, SEAT_Y + .5, z - .27); }
// barras: verticais amarelas, horizontais no teto com alças penduradas, campainhas vermelhas
for (const z of [-3.8, -2.2, -.6, 1.0]) for (const sx of [-.26, .26]) { bAdd(new THREE.CylinderGeometry(.022, .022, 2.25, 10), amarelo, sx, 1.12, z); if (z === -2.2 || z === 1.0) bAdd(rbox(.06, .09, .05, .015), std('#d4302b', { emissive: '#5a0a08' }), sx + (sx > 0 ? -.03 : .03), 1.45, z); }
const alcas = [];
for (const sx of [-.3, .3]) { const b = bAdd(new THREE.CylinderGeometry(.018, .018, BL - .5, 10), cromo, sx, 1.98, 0); b.rotation.x = Math.PI / 2;
  for (let z = -4.6; z <= 4.6; z += .42) { const a = new THREE.Group(); a.position.set(sx, 1.98, z); busG.add(a); const fita = new THREE.Mesh(new THREE.BoxGeometry(.03, .2, .008), std('#1b1c20')); fita.position.y = -.11; a.add(fita); const alca = new THREE.Mesh(new THREE.TorusGeometry(.055, .012, 6, 3), std('#e8e4da', { roughness: .5 })); alca.position.y = -.25; alca.rotation.z = Math.PI / 2; a.add(alca); alcas.push(a); } }
// catraca + cadeira do cobrador
{ const cz = 2.3; bAdd(rbox(.4, .9, .5, .04), P('#8c9096'), .62, .45, cz); bAdd(rbox(.34, .12, .3, .03), std('#2b2d33'), .62, .96, cz); bAdd(rbox(.16, .1, .06, .02), std('#3d7bc0', { emissive: '#163a66' }), .62, 1.06, cz + .1);
  for (let i = 0; i < 3; i++) { const br = bAdd(new THREE.CylinderGeometry(.02, .02, .42, 8), cromo, .4, .86, cz); br.rotation.set(0, 0, Math.PI / 2); br.rotateX(i * Math.PI * 2 / 3); br.position.x = .22; }
  bAdd(rbox(.46, .08, .44, .03), P('#4a4f5c'), 1.0, .62, cz + .7); bAdd(rbox(.46, .5, .08, .03), P('#4a4f5c'), 1.0, .9, cz + .48); }
// fundo e frente fechados (vidro de trás claro; frente com o motorista em silhueta)
bAdd(new THREE.BoxGeometry(2.6, 2.3, .06), painel, 0, 1.15, -BL / 2);
{ const f = bAdd(new THREE.PlaneGeometry(2.4, .9), janelaM, 0, 1.4, -BL / 2 + .04, false); f.rotation.y = 0; }
bAdd(new THREE.BoxGeometry(2.6, 2.3, .06), P('#c9c4b9'), 0, 1.15, BL / 2);
{ const f = bAdd(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.85, 1.7), map: foraBus }), 0, 1.45, BL / 2 - .04, false); f.rotation.y = Math.PI; }
// manchas de sol que entram pelas janelas e correm pelo chão/bancos (o ônibus andando)
const solJan = ctex(512, 128, g => { for (let i = 0; i < 6; i++) { const x = i * 85 + 10, gr = g.createLinearGradient(x, 0, x + 60, 0); gr.addColorStop(0, 'rgba(255,214,150,0)'); gr.addColorStop(.2, 'rgba(255,214,150,.75)'); gr.addColorStop(.8, 'rgba(255,214,150,.75)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(x, 0, 60, 128); } });
solJan.wrapS = THREE.RepeatWrapping;
const manchasSol = [];
for (const [x, y, w] of [[-.75, .01, .9], [.75, .01, .9]]) { const m = bAdd(new THREE.PlaneGeometry(BL, w), new THREE.MeshBasicMaterial({ map: solJan, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false }), x, y, 0, false); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); manchasSol.push(m); }

// ---------- luz (sol baixo da manhã, contraluz quente)
const sol = new THREE.DirectionalLight('#ffd49a', 3.1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .03; sol.shadow.radius = 3;
S.add(sol, sol.target);
S.add(new THREE.HemisphereLight('#cfe0f5', '#6a5646', .95));
const luzBus = new THREE.PointLight('#fff2dc', 2.2, 0, 2); luzBus.position.set(OX, 2.0, 0); S.add(luzBus);
function solEm(x, y, z) { sol.position.set(x - 6, y + 9, z - 10); sol.target.position.set(x, y, z); sol.target.updateMatrixWorld(); }

// acabamento ilustrado nos objetos sem textura
{ const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .35 }); const cache = {};
  S.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'BufferGeometry') return;
    m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) > 9.5) return;
    if (m.material.isMeshStandardMaterial && !m.material.map && m.material.metalness < .2 && m.material.roughness > .3) { const hx = '#' + m.material.color.getHexString(); cache[hx] = cache[hx] || pint(hx); m.material = m.material.clone(); m.material.map = cache[hx]; m.material.color.set('#fff'); }
    if (m.geometry.type !== 'SphereGeometry' && Math.max(s.x, s.y, s.z) < 6) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat)); }); }

// ================================================ personagens (bonecos 2D com luz de recorte)
const glowTex = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
function criaBoneco(mod) {
  const VB = mod.VB, PXh = 2048, CWb = Math.round(PXh * VB.w / VB.h);
  const can = document.createElement('canvas'); can.width = CWb; can.height = PXh; const cg = can.getContext('2d');
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    uniforms: { map: { value: tex }, uAmb: { value: new THREE.Color(.8, .77, .76) }, uRim: { value: new THREE.Color(1.25, .95, .6) }, uL: { value: new THREE.Vector2(-.6, .8) }, uTx: { value: new THREE.Vector2(1 / CWb, 1 / PXh) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 uAmb,uRim; uniform vec2 uL,uTx; varying vec2 vUv;
      float A(vec2 o){ return texture2D(map, vUv+o*uTx).a; }
      void main(){ vec4 c=texture2D(map,vUv); if(c.a<.5) discard;
        vec2 l=normalize(uL); float e=0.; for(int i=1;i<=5;i++){ e+=1.-A(l*float(i)*3.); } e/=5.;
        float g=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; g+=1.-A(vec2(cos(a),sin(a))*4.); } g/=8.;
        gl_FragColor=vec4(c.rgb*uAmb + uRim*smoothstep(.05,.8,e)*.8 + vec3(1.,.85,.6)*smoothstep(.1,.9,g)*.1,1.); }` });
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(VB.w * U, VB.h * U), mat); plano.castShadow = true;
  plano.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 });
  plano.position.set((VB.x + VB.w / 2) * U, -(VB.y + VB.h / 2) * U, 0);
  const grupo = new THREE.Group(); grupo.rotation.order = 'YXZ'; grupo.add(plano); S.add(grupo);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(.8, .34), new THREE.MeshBasicMaterial({ map: ctex(128, 64, g => { const r = g.createRadialGradient(64, 32, 2, 64, 32, 62); r.addColorStop(0, 'rgba(25,14,8,.55)'); r.addColorStop(1, 'rgba(25,14,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 64); }), transparent: true, depthWrite: false }));
  ao.rotation.x = -Math.PI / 2; S.add(ao);
  let ult = '';
  return { grupo, ao, mod, rumo: null, fixo: false, async desenha(o) { const k = JSON.stringify(o); if (k === ult) return; ult = k; const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mod.svg({ ...o, fontURL: fontB64 })); await im.decode(); cg.clearRect(0, 0, CWb, PXh); cg.drawImage(im, 0, 0, CWb, PXh); tex.needsUpdate = true; },
    poe(x, y, z, rumo = null) { grupo.visible = ao.visible = true; grupo.position.set(x, y, z); grupo.rotation.set(0, 0, 0); ao.position.set(x, y + .02, z + .03); this.rumo = rumo; this.fixo = false; },
    some() { grupo.visible = ao.visible = false; this.rumo = null; } };
}
const rafa = criaBoneco(RAFA), jess = criaBoneco(JESS), taina = criaBoneco(TAINA);
const PALETAS = [
  { cabelo: 'bone', paleta: { pele: '#9b5f3a', peleSh: '#7c4626', peleLn: '#5a3018', cab: '#c0392b', cabLn: '#7a1d14', cam: '#2b2d33', camSh: '#1f2026', camLn: '#111', ber: '#4a5a7a' } },
  { cabelo: 'coque', paleta: { pele: '#f0c09a', peleSh: '#d39c74', peleLn: '#9a6a48', cab: '#c9a35b', cabLn: '#8a6a30', cam: '#e05a7a', camSh: '#b8405e', camLn: '#7e2a40', ber: '#2f3340' } },
  { cabelo: 'careca', paleta: { pele: '#6e4128', peleSh: '#55301b', peleLn: '#3a1f10', peleLt: '#8a5638', cam: '#f0ece2', camSh: '#cfc9bc', camLn: '#8e887c', ber: '#3e5a86' } },
  { cabelo: 'liso', paleta: { pele: '#e6b089', peleSh: '#c78e66', peleLn: '#94603e', cab: '#3a2416', cam: '#4f7fd0', camSh: '#3c66ac', camLn: '#25427a', ber: '#6b4a30' } },
  { cabelo: 'crespo', paleta: { pele: '#8a5433', peleSh: '#6c3e22', peleLn: '#4a2812', cam: '#e3b23c', camSh: '#c0912a', camLn: '#8a6620', ber: '#2b2d33' } },
  { cabelo: 'curto', paleta: { pele: '#d9996a', peleSh: '#b8784c', peleLn: '#875030', cab: '#5a3a22', cam: '#3aa06b', camSh: '#2c7f54', camLn: '#1d5a3a', ber: '#3e5a86' } },
];
// figurantes na ladeira e na rua: [x, z, paleta, expressão]
const FIG = [[-4.4, 20.5, 0, 'susto'], [-4.3, 25, 1, 'susto'], [-4.5, 28.6, 2, 'sorriso'], [-4.4, 33.5, 3, 'susto'], [-4.2, 37.2, 4, 'susto'], [-4.2, 41, 5, 'sorriso'], [-4.4, 7.5, 2, 'neutro'], [4.6, 9.5, 1, 'neutro']];
const figs = FIG.map(([x, z, p, e]) => { const b = criaBoneco(PESSOA); b.dados = { x, z, op: { ...PALETAS[p], expr: e, celular: z > 15, bracos: z > 15 ? [[10, 0], [26, 112]] : [[6, 0], [6, 0]], maos: [false, false], olhar: 0 } }; return b; });

// posição da mão no mundo (usa a geometria do SVG, já com a vista e a rotação do boneco)
function naMao(b, pose, lado, off = [.02, .07, .1]) {
  const p = RAFA.pulso(pose, lado > 0 ? 1 : -1), v = new THREE.Vector3(p[0] * U + off[0], -p[1] * U + off[1], off[2]);
  b.grupo.updateMatrixWorld(true); return b.grupo.localToWorld(v);
}
// mão de encontro à parede (inserto): manga da jaqueta + punho + mão aberta, desenhada pelo mesmo código do Rafa
const maoParedeTex = await (async () => { const c = document.createElement('canvas'); c.width = 512; c.height = 1138; const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(RAFA.maoParedeSVG()); await im.decode(); c.getContext("2d").drawImage(im, 0, 0, 512, 1138); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
// ---------- detector da DIVISA (objeto 3D com tela animada)
const telaCan = document.createElement('canvas'); telaCan.width = 256; telaCan.height = 160; const tg = telaCan.getContext('2d');
const telaTex = new THREE.CanvasTexture(telaCan); telaTex.colorSpace = THREE.SRGBColorSpace;
const detector = new THREE.Group();
{ const corpo = new THREE.Mesh(rbox(.075, .13, .025, .008), std('#23262f', { roughness: .4 })); detector.add(corpo);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(.06, .042), new THREE.MeshBasicMaterial({ map: telaTex, color: new THREE.Color(1.6, 1.6, 1.6) })); tela.position.set(0, .025, .0131); detector.add(tela);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .07, 6), std('#3a3d48')); ant.position.set(.025, .1, 0); detector.add(ant);
  const led = new THREE.Mesh(new THREE.SphereGeometry(.006, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3b2f' })); led.position.set(.025, .137, 0); detector.add(led); detector.userData.led = led; }
S.add(detector);
function desenhaTela(t, nivel, alerta) {
  tg.fillStyle = alerta ? '#2a0606' : '#03140a'; tg.fillRect(0, 0, 256, 160);
  tg.strokeStyle = alerta ? 'rgba(255,90,70,.25)' : 'rgba(80,255,140,.2)'; tg.lineWidth = 1; for (let x = 0; x < 256; x += 32) { tg.beginPath(); tg.moveTo(x, 0); tg.lineTo(x, 160); tg.stroke(); }
  tg.strokeStyle = alerta ? '#ff5a46' : '#6dff9c'; tg.lineWidth = 4; tg.beginPath();
  for (let x = 0; x <= 256; x += 3) { const ph = x / 256 * 14 - t * 9, pico = Math.exp(-Math.pow((x - 180) / 18, 2)) * nivel; const y = 90 - Math.sin(ph) * 8 - pico * 70 * Math.abs(Math.sin(ph * 2.3)); x ? tg.lineTo(x, y) : tg.moveTo(x, y); } tg.stroke();
  tg.fillStyle = alerta ? '#ff5a46' : '#6dff9c'; tg.font = 'bold 22px monospace'; tg.fillText(alerta ? 'SINAL!' : 'DIVISA', 10, 28); tg.fillText((nivel * 4.12).toFixed(2), 160, 28);
  telaTex.needsUpdate = true;
}

// ---------- efeitos: faíscas, fumaça, linhas de velocidade, ondas do coração
const fumTex = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(220,215,210,.85)'); r.addColorStop(1, 'rgba(220,215,210,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const fumos = [...Array(30)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex, transparent: true, depthWrite: false })); s.visible = false; S.add(s); return s; });
function fumaca(t, pts, k, sobe = .5) { fumos.forEach((s, i) => { if (!pts || k <= 0) { s.visible = false; return; } const p = pts[i % pts.length], ph = (t * .9 + i / 15) % 1; s.visible = true; s.position.set(p[0] + Math.sin(i * 7 + t * 2) * .03 * (1 + ph * 3), p[1] + ph * sobe, p[2] + .02); s.scale.setScalar(.05 + ph * .25); s.material.opacity = k * (1 - ph) * .7; }); }
const fagulhas = [...Array(40)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(3, 1.6, .4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; s.userData = { a: rnd() * Math.PI, v: 1 + rnd() * 2.5, h: rnd() }; S.add(s); return s; });
function faiscas(t0, t, p) { const k = (t - t0) / .7; fagulhas.forEach(s => { if (k < 0 || k > 1 || !p) { s.visible = false; return; } s.visible = true; const d = s.userData, tt = k * .7; s.position.set(p[0] + Math.cos(d.a) * d.v * tt * .8, p[1] + Math.sin(d.a) * d.v * tt * .9 - 4.9 * tt * tt * .5, p[2] + (d.h - .5) * d.v * tt * .6); s.scale.setScalar(.035 * (1 - k)); s.material.opacity = 1 - k; }); }
const brasas = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.4, 1.0, .35), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; S.add(s); return s; });
function brasa(pts, k, t) { brasas.forEach((s, i) => { if (!pts || !pts[i] || k <= 0) { s.visible = false; return; } s.visible = true; s.position.set(...pts[i]); s.scale.setScalar(.14 + .03 * Math.sin(t * 20 + i)); s.material.opacity = k * .75; }); }
const marcaTex = ctex(64, 256, g => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(15,12,10,0)'); gr.addColorStop(1, 'rgba(15,12,10,.85)'); g.fillStyle = gr; g.fillRect(10, 0, 44, 256); });
const marca = new THREE.Mesh(new THREE.PlaneGeometry(.14, 1.6), new THREE.MeshBasicMaterial({ map: marcaTex, transparent: true, depthWrite: false })); marca.rotation.x = -Math.PI / 2; marca.visible = false; S.add(marca);
const aneisTex = ctex(128, 128, g => { g.strokeStyle = 'rgba(120,255,220,.95)'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); });
const aneis = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: aneisTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; S.add(s); return s; });

// ================================================ ciência: calor do atrito (visão térmica das mãos esfregando)
const SC = new THREE.Scene(); SC.background = new THREE.Color('#06040c');
const termShader = (tex) => new THREE.ShaderMaterial({ transparent: true, uniforms: { map: { value: tex }, calor: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; uniform float calor,t; varying vec2 vUv;
    vec3 paleta(float v){ v=clamp(v,0.,1.); vec3 a=vec3(.05,.02,.25), b=vec3(.2,.1,.85), c=vec3(.9,.1,.55), d=vec3(1.,.55,.05), e=vec3(1.,1.,.75);
      if(v<.25) return mix(a,b,v/.25); if(v<.5) return mix(b,c,(v-.25)/.25); if(v<.75) return mix(c,d,(v-.5)/.25); return mix(d,e,(v-.75)/.25); }
    void main(){ vec4 c=texture2D(map,vUv); if(c.a<.4) discard;
      float palma=1.-smoothstep(.0,.55,distance(vUv,vec2(.5,.42)));
      float v=.08+.18*dot(c.rgb,vec3(.3,.5,.2))+calor*(.12+.62*palma)+.03*sin(t*9.+vUv.y*30.);
      gl_FragColor=vec4(paleta(v),1.); }` });
const maoSvg = await (async () => { const im = new Image(); im.src = 'mao-parede.svg'; await im.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = 1024; cv.getContext('2d').drawImage(im, 0, 0, 1024, 1024); const tx = new THREE.CanvasTexture(cv); return tx; })();
const maoA = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), termShader(maoSvg)), maoB = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), termShader(maoSvg));
maoA.rotation.z = -1.35; maoB.rotation.z = 1.35; maoB.scale.x = -1; SC.add(maoA, maoB);
const moleculas = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb35a' }), 120); SC.add(moleculas);
const molBase = [...Array(120)].map(() => [(rnd() - .5) * 1.6, (rnd() - .5) * 1.2, .3 + rnd() * .2]);
for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.6, .3, 1.2), transparent: true, opacity: .15 + rnd() * .2, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set((rnd() - .5) * 8, (rnd() - .5) * 12, -3 - rnd() * 3); s.scale.setScalar(.5 + rnd()); SC.add(s); }
// ------------------------------------------------ câmera e pós
const cam = new THREE.PerspectiveCamera(40, W / H, .05, 320);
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


// ================================================ EP 2: planos (tempo = tempo da narração)
const TEMPOS = await fetch('../audio/ep2/tempos.json').then(r => r.json());
const LEG = TEMPOS.legenda;
const cap = document.getElementById('cap'), labs = document.getElementById('labs'), titulo = document.getElementById('titulo');
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const back = x => { const c1 = 1.7; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lin = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const PISCA = [3.6, 9.9, 15.1, 27.4, 38.9, 44.0, 47.6];
const pisca = t => PISCA.some(p => t > p && t < p + .11);
// caminhada/corrida vista de FRENTE ou de COSTAS: o joelho vai pra frente (na direção do passo), então a coxa
// encurta na perspectiva e o pé sobe; nada de joelho abrindo pro lado. Braços balançam ao contrário das pernas.
function andar(t, f, amp, extra = {}) {
  const s = Math.sin(t * f), c = Math.cos(t * f), L = k => Math.min(1, 1.15 * amp * Math.max(0, k));
  return { pernas: [[3, 0, L(s)], [3, 0, L(-s)]],
    bracos: [[7, -6 - 24 * amp * Math.max(0, -s)], [7, -6 - 24 * amp * Math.max(0, s)]], corpo: 1.5 * amp * s, inclina: 1.5 * amp * c, ...extra };
}
const bob = (t, f, amp) => Math.abs(Math.sin(t * f)) * .03 * amp;

const labEls = {};
function rotulo(id, txt, pos, k) {
  let el = labEls[id]; if (!el) { el = document.createElement('div'); el.className = 'lab'; labs.appendChild(el); labEls[id] = el; }
  if (k <= 0) { el.style.display = 'none'; return; }
  const v = new THREE.Vector3(...pos).project(cam); el.style.display = 'block'; el.textContent = txt;
  el.style.left = ((v.x + 1) / 2 * W) + 'px'; el.style.top = ((1 - v.y) / 2 * H) + 'px'; el.style.transform = `translate(-50%,-50%) scale(${.6 + .4 * Math.min(1, k)})`; el.style.opacity = Math.min(1, k * 2);
}
const renderPass = composer.passes[0];

// caminhada/corrida de PERFIL: pernas e braços vão pra frente e pra trás
function andarLado(t, f, amp, v, extra = {}) {
  const s = Math.sin(t * f), c = Math.cos(t * f), A = 26 * amp, d = v.vd || 1;
  return { pernas: [[A * s, 6 + 48 * amp * Math.max(0, c)], [-A * s, 6 + 48 * amp * Math.max(0, -c)]],   // joelho dobra quando a perna volta pra frente
    bracos: [[-A * 1.1 * s, Math.min(100, 18 + 46 * amp)], [A * 1.1 * s, Math.min(100, 18 + 46 * amp)]], corpo: d * (2 + 5 * amp), inclina: d * 2 * amp, ...extra };
}
// pose que se adapta à vista escolhida para o plano
const anda = (t, f, amp, extra = {}) => v => v.vista === 'lado' ? andarLado(t, f, amp, v, extra) : v.vista === 'tq' ? { ...andarLado(t, f, amp * .8, v, extra), passo: true } : andar(t, f, amp, extra);
const sentado = (extra = {}, lado = {}) => v => v.vista === 'lado' ? { sentado: true, pernas: [[90, 90], [84, 92]], bracos: [[22, 48], [14, 52]], maos: [false, false], ...extra, ...lado } : { sentado: true, pernas: [[4, 0], [4, 0]], bracos: [[8, -32], [8, -32]], ...extra };

// passageiros do ônibus
const figsBus = [[-.5, -1.8, 2, 'neutro', 0, true], [.95, -1.8, 1, 'dormindo', 0, true], [-.95, .6, 3, 'neutro', 0, true], [.5, -2.6, 5, 'neutro', 0, true], [.05, -3.3, 0, 'neutro', .3, false]].map(([x, z, p, e, r, sen]) => { const b = criaBoneco(PESSOA); b.dados = { x, z, r, sen, op: { ...PALETAS[p], expr: e, celular: x === -.5, bracos: x === -.5 ? [[10, 0], [26, 112]] : sen ? [[8, -32], [8, -32]] : [[6, 0], [172, -8]], maos: [false, false], olhar: 0 } }; return b; });

// mão grudada na parede (inserto) + brilho de aderência
const maoParede = add(new THREE.PlaneGeometry(.2, .444), new THREE.MeshBasicMaterial({ map: maoParedeTex, transparent: true, alphaTest: .5, color: new THREE.Color(.9, .86, .82) }), BX + .42, 2.62, -8.24, true, true); maoParede.visible = false;
const brilhoTex = ctex(128, 128, g => { const r = g.createRadialGradient(64, 64, 10, 64, 64, 62); r.addColorStop(0, 'rgba(255,220,140,.0)'); r.addColorStop(.55, 'rgba(255,200,90,.0)'); r.addColorStop(.75, 'rgba(255,205,100,.95)'); r.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const brilhos = [...Array(4)].map(() => { const m = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: brilhoTex, color: new THREE.Color(2.2, 1.6, .7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0, false, false); m.visible = false; return m; });
const halo = brilhos.map(() => { const m = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(1.6, 1.1, .45), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0, false, false); m.visible = false; return m; });
function brilhaParede(i, p, kRing, kHalo, esc = 1) {
  const b = brilhos[i], h = halo[i];
  b.visible = kRing > 0 && kRing < 1; if (b.visible) { b.position.set(p[0], p[1], -8.245); b.scale.setScalar((.05 + kRing * .3) * esc); b.material.opacity = (1 - kRing) * .9; }
  h.visible = kHalo > 0; if (h.visible) { h.position.set(p[0], p[1], -8.243); h.scale.setScalar(.16 * esc); h.material.opacity = kHalo; }
}

window.renderFrame = async (t) => {
  let cp, lk, fov = 40, ap = .05, shake = 0, flash = 0, cena = S, foco = null, rola = 0;
  const ROT = []; const poses = {}, depois = []; let det = null;
  let maosF = null, kF = 0, sobeF = .5, brasaP = null, kB = 0, faisc = null, fT0 = -9, anelK = -1, anelP = null;
  detector.visible = false; marca.visible = false; titulo.style.opacity = 0; maoParede.visible = false; brilhos.forEach(b => b.visible = false); halo.forEach(b => b.visible = false);
  rafa.some(); jess.some(); taina.some(); figs.forEach(f => f.some()); figsBus.forEach(f => f.some()); let rua = false, pov = 0, onibus = false;
  ceu.rotation.y = t * .0025;
  foraBus.offset.x = -t * .12; pertoBus.offset.x = -t * .55; solJan.offset.x = -t * .9;
  busG.rotation.z = .006 * Math.sin(t * 1.7) + .003 * Math.sin(t * 4.3); alcas.forEach((a, i) => { a.rotation.x = .12 * Math.sin(t * 1.9 + i * .07); a.rotation.z = .05 * Math.sin(t * 1.7 + .5); });
  const alertaLed = (on, f) => detector.userData.led.material.color.set(on && (t * f % 1) < .5 ? '#ff3b2f' : '#3a1210');

  if (t < 2.95) {                                    // 1. macro no detector: o sinal sobe em "SENTIR"
    const nivel = lin(t, 1.3, 1.7) * (.6 + .4 * Math.sin(t * 12));
    const jx = -4.2, jz = 4; poses.jess = { vista: 'tq', vd: 1, expr: 'focado', bracos: [[6, 0], [24, 102]], maos: [false, false], olhar: .3 }; jess.poe(jx, .14, jz); jess.fixo = true; jess.grupo.rotation.y = .35;
    detector.visible = true; detector.position.copy(naMao(jess, poses.jess, 1)); detector.rotation.set(-.15, .45, -.15);
    desenhaTela(t, nivel, t > 1.5); alertaLed(t > 1.5, 6);
    const d = detector.position; cp = L3([d.x + .05, d.y + .02, d.z + .5], [d.x + .03, d.y + .02, d.z + .3], ease(lin(t, 0, 2.95))); lk = [d.x, d.y + .02, d.z]; fov = 38; ap = .25; foco = d.clone();
    solEm(-3, 0, 2); shake = t > 1.4 && t < 1.7 ? .002 : 0;
  } else if (t < 5.95) {                             // 2. Rafa sai pelo portão e caminha (câmera recuando na calçada, em 3/4)
    const k = lin(t, 2.95, 5.95), z = -.4 + 2.6 * k;
    poses.rafa = anda(t, 7.5, .8, { expr: pisca(t) ? 'dormindo' : 'neutro', olhar: -.2 }); rafa.poe(4.3, .14 + bob(t, 7.5, .8), z, 0);
    cp = [3.05, .45, z + 2.5]; lk = [4.3, 1.4, z]; fov = 44; ap = .04; rola = .05; solEm(4, 0, z); rua = true;
  } else if (t < 8.2) {                              // 3. do outro lado da rua: ela ergue o aparelho, que APITA
    const jx = -4.2, jz = 4, ergue = eOut(lin(t, 6.1, 6.7));
    poses.jess = { expr: t > 7.3 ? 'focado' : 'neutro', bracos: [[6, 0], [6 + 18 * ergue, 102 * ergue]], maos: [false, false], olhar: t > 7.3 ? .5 : 0 }; jess.poe(jx, .14, jz, 1.0); det = [jess];
    detector.rotation.set(-.1, .3, -.1);
    const alerta = t > 7.24; desenhaTela(t, alerta ? 1 : .2, alerta); alertaLed(alerta, 7);
    cp = L3([-3.6, 1.45, 6.6], [-3.75, 1.5, 6.0], ease(lin(t, 5.95, 8.2))); lk = [-4.15, 1.3, jz]; fov = 40; ap = .08; solEm(-4, 0, 4); rua = true;
    if (alerta) ROT.push(['bip', 'bip! bip!', [jx + .55, 1.85, jz], lin(t, 7.24, 7.34)]);
  } else if (t < 10.95) {                            // 4. ela atravessa a rua (de perfil), ele a vê de lado
    const k = lin(t, 8.2, 10.95), jx = -4.2 + 6.5 * ease(k), jz = 4 - 1.5 * k;
    poses.jess = anda(t, 6.5, .7, { expr: 'focado', bracos: [[8 + 10 * Math.sin(t * 6.5), -10], [24, 102]], olhar: .3 }); jess.poe(jx, (jx < -3 ? .14 : 0) + bob(t, 6.5, .7), jz, 1.75); det = [jess]; desenhaTela(t, 1, true); alertaLed(true, 7);
    poses.rafa = { expr: 'neutro', olhar: .3 }; rafa.poe(4.3, .14, 2.2, -1.3);
    cp = L3([5.05, 2.55, 1.2], [4.98, 2.45, 1.45], ease(k)); lk = [jx * .45 + .9, .85, 3.0]; fov = 46; ap = .05; foco = new THREE.Vector3(jx, 1.1, jz); rua = true; solEm(1, 0, 3);
  } else if (t < 12.2) {                             // 5. "O Rafa correu": susto (3/4) e arranca na direção da câmera
    const k = lin(t, 11.2, 12.2), z = 2.2 + 2.2 * eIn(k);
    if (t < 11.2) { poses.rafa = { expr: 'susto', bracos: [[30, -20], [30, -20]], maos: [true, true], olhar: .2 }; rafa.poe(4.3, .14, z, -.9); }
    else { poses.rafa = anda(t, 13, 1.7, { expr: 'medo', maos: [true, true] }); rafa.poe(4.3, .14 + bob(t, 13, 1), z, .5); }
    poses.jess = anda(t, 6.5, .7, { expr: 'focado' }); jess.poe(1.8, bob(t, 6.5, .7), 2.6, Math.PI / 2);
    if (t < 11.2) { cp = [4.3, 1.5, z + 2.0]; lk = [4.3, 1.48, z]; fov = 40 - 14 * eOut(lin(t, 10.95, 11.08)); ap = .12; } else { cp = [3.15, 1.35, z + 3.3]; lk = [4.3, 1.0, z]; fov = 44; ap = .04; foco = new THREE.Vector3(4.3, 1.0, z); } shake = t < 11.3 ? .004 : 0; solEm(4, 0, z); rua = true;
  } else if (t < 16.6) {                             // 6. corre e não sai do lugar: de PERFIL, pernas girando no vazio; depois braços em moinho
    const z = 4.4;
    if (t < 14.2) {
      poses.rafa = anda(t, 30, 1.7, { expr: 'medo', maos: [true, true] }); rafa.poe(4.3, .14 + bob(t, 30, .6), z, 0);
      cp = [5.7, .55, z + .25]; lk = [4.3, .55, z]; fov = 44; ap = .08; shake = .003;
      ROT.push(['zap', 'zzzzzz', [4.3, .45, z + .3], lin(t, 12.4, 12.6)]);
      maosF = [[4.3, .17, z + .05], [4.15, .17, z + .05]]; kF = .45; sobeF = .25;
    } else {
      const w = t * 11; poses.rafa = { vista: 'frente', expr: 'medo', pernas: [[14 + 10 * Math.sin(w * 3), 20], [14 - 10 * Math.sin(w * 3), 20]], bracos: [[70 + 55 * Math.sin(w), -40 + 35 * Math.sin(w + 1.2)], [70 + 55 * Math.sin(w + Math.PI), -40 + 35 * Math.sin(w + 2.4)]], maos: [true, true], corpo: Math.sin(w * .7) * 6, olhar: -.6 };
      rafa.poe(4.3, .14, z); poses.jess = anda(t, 6.5, .7, { expr: 'focado' }); jess.poe(2.6 + .4 * lin(t, 14.2, 16.6), bob(t, 6.5, .7), 3.2, Math.PI / 2);
      cp = [4.1, 1.35, z + 2.6]; lk = [3.8, 1.2, z - 1]; fov = 44; ap = .03; rola = .13;
    }
    solEm(4, 0, z); rua = true;
  } else if (t < 18.35) {                            // 7. escorrega... e entende: "e usou isso"
    const z = 4.4 + 1.2 * eIn(lin(t, 16.7, 18.35)), deu = lin(t, 17.7, 18.3);
    poses.rafa = deu < .1 ? { expr: 'susto', pernas: [[30, 4], [-10, 0]], bracos: [[100, -10], [110, 10]], maos: [true, true], corpo: -12 + Math.sin(t * 20) * 4 } : { expr: 'convencido', pernas: [[20, 10], [16, 10]], bracos: [[80, -20], [80, -20]], maos: [true, true], corpo: -4 };
    rafa.poe(4.3, .14, z, .35); cp = [3.4, 1.25, z + 2.4]; lk = [4.3, 1.1, z]; fov = 40; ap = .05; solEm(4, 0, z); rua = true;
    shake = deu > 0 && deu < .3 ? .003 : 0;
  } else if (t < 23.45) {                            // 8. surfando a ladeira inteira: base de surfista de lado, câmera em vários ângulos
    const k = lin(t, 18.35, 23.45), z = 5.6 + 42 * (k < .2 ? eIn(k / .2) * .1 : .1 + (k - .2) / .8 * .9);
    const y = chaoY(z) + .14, rx = 4.2 - 1.6 * Math.sin(k * Math.PI), bal = Math.sin(t * 2.2);
    poses.rafa = v => v.vista === 'lado' ? { expr: k > .55 ? 'sorriso' : 'convencido', pernas: [[30, 18], [-26, 8]], bracos: [[70 + 8 * bal, -20], [-60 - 8 * bal, 20]], maos: [true, true], corpo: -(v.vd || 1) * (3 + 3 * bal), inclina: 3 * bal }
      : { expr: k > .55 ? 'sorriso' : 'convencido', pernas: [[20, 12], [16, 12]], bracos: [[85 + 6 * Math.sin(t * 3), -15], [85 - 6 * Math.sin(t * 3), -15]], maos: [true, true], corpo: -4 + 5 * bal, inclina: 4 * bal };
    rafa.poe(rx, y, z, Math.PI / 2 - .2); rafa.grupo.rotation.x = -Math.atan(LADK) * (z > LAD0 ? 1 : 0);
    if (t < 20.05) { cp = [.6, y + 6.2, z + 8.0]; lk = [rx, y + .5, z]; fov = 40; ap = .01; rola = -.04; }                       // drone
    else if (t < 21.5) { cp = [rx + 1.9, y + .32, z + 2.4]; lk = [rx, y + 1.0, z - .5]; fov = 50; ap = .03; rola = -.09; }            // rente ao chão
    else { pov = 1; const ox = -3.4, oz = 40.5, oy = chaoY(oz) + 1.62; cp = [ox, oy, oz]; lk = [rx, y + .9, z]; fov = 36; ap = .02; rola = .03 * Math.sin(t * 7); }   // tela do celular de quem filma
    solEm(3, y, z); rua = true; maosF = [[rx, y - .1, z - .1]]; kF = .25; sobeF = .2;
    shake = .0025 + .002 * k + (pov ? .002 : 0);
    if (t > 21.56 && t < 23.0 && !pov) ROT.push(['vel', 'mais rápido que qualquer um', [rx, y + 2.15, z], 1]);
  } else if (t < 26.0) {                             // 9. GRUDA o pé no chão: de perfil, faíscas, fumaça, tranco pra frente
    const zf = 47.6, y = chaoY(zf) + .14, freia = t > 24.48;
    if (t < 24.9) {                                   // close no pé batendo no asfalto
      const zz = freia ? zf : zf - 2 + 2 * lin(t, 23.45, 24.48);
      poses.rafa = { vista: 'lado', vd: 1, expr: 'focado', pernas: freia ? [[34, 0], [-22, 30]] : [[30, 18], [-26, 8 + 20 * lin(t, 24.2, 24.48)]], bracos: [[70, -20], [-60, 20]], maos: [true, true], corpo: freia ? -6 : -3 };
      rafa.poe(2.6, chaoY(zz) + .14, zz); rafa.grupo.rotation.x = -Math.atan(LADK);
      cp = [2.85, chaoY(zz) + .35, zz + 1.25]; lk = [2.72, chaoY(zz) + .2, zz]; fov = 46; ap = .12;
      if (freia) { faisc = [2.95, chaoY(zf) + .05, zf + .05]; fT0 = 24.48; shake = Math.exp(-(t - 24.48) * 9) * .03; flash = Math.max(0, 1 - (t - 24.48) * 10) * .5; }
    } else {                                          // o corpo é jogado pra frente (de perfil) e volta
      const k = t - 24.9, tr = 26 * Math.exp(-k * 4) * Math.cos(k * 9);
      poses.rafa = { vista: 'lado', vd: 1, expr: 'dor', pernas: [[34, 0], [-22, 30]], bracos: [[120 - 40 * eOut(lin(t, 24.9, 25.5)), 30], [100 - 60 * eOut(lin(t, 24.9, 25.5)), 20]], maos: [true, true], corpo: tr, inclina: 8 * Math.exp(-k * 4) };
      rafa.poe(2.6, y, zf); rafa.grupo.rotation.x = -Math.atan(LADK);
      cp = [3.25, y + .55, zf + 2.4]; lk = [2.6, y + 1.1, zf]; fov = 46; ap = .04; rola = .06; maosF = [[2.95, y + .08, zf + .1], [2.5, y + .08, zf + .1]]; kF = .8; faisc = [2.95, y - .09, zf + .05]; fT0 = 24.48;
    }
    solEm(2.6, y, zf); rua = true;
  } else if (t < 28.2) {                             // 10. as mãos e os pés queimaram (3/4)
    const zf = 47.6, y = chaoY(zf) + .14, x = 2.6;
    poses.rafa = { expr: 'dor', bracos: [[25, 115], [25, 115]], maos: [true, true], inclina: Math.sin(t * 13) * 2 }; rafa.poe(x, y, zf, -.6); rafa.grupo.rotation.x = -Math.atan(LADK);
    depois.push(() => { const mE = naMao(rafa, poses.rafa, -1, [0, 0, .05]), mD = naMao(rafa, poses.rafa, 1, [0, 0, .05]); maosF = [mE.toArray(), mD.toArray(), [x - .07, y + .05, zf + .1], [x + .07, y + .05, zf + .1]]; brasaP = maosF; });
    kF = 1; kB = lin(t, 26.2, 26.6);
    cp = L3([x + .2, y + 1.25, zf + 2.3], [x + .15, y + 1.2, zf + 1.95], ease(lin(t, 26, 28.2))); lk = [x, y + 1.05, zf]; fov = 46; ap = .1; solEm(x, y, zf); rua = true;
  } else if (t < 33.15) {                            // 11. CIÊNCIA: atrito vira calor (visão térmica das mãos esfregando)
    cena = SC; const esf = Math.sin((t - 28.2) * 14) * .22, calor = lin(t, 29.0, 32.6);
    maoA.position.set(-.32, esf, 0); maoB.position.set(.32, -esf, .01);
    maoA.material.uniforms.calor.value = maoB.material.uniforms.calor.value = calor; maoA.material.uniforms.t.value = maoB.material.uniforms.t.value = t;
    const M = new THREE.Matrix4(), agita = .01 + calor * .09; molBase.forEach((p, i) => { M.makeTranslation(p[0] + Math.sin(t * 40 + i) * agita, p[1] + Math.cos(t * 37 + i * 2) * agita, p[2]); moleculas.setMatrixAt(i, M); }); moleculas.instanceMatrix.needsUpdate = true;
    moleculas.visible = t > 30.0; moleculas.material.color.setRGB(1, .45 + .3 * (1 - calor), .15);
    cp = L3([0, 0, 3.1], [0, 0, 2.6], ease(lin(t, 28.2, 33.15))); lk = [0, 0, 0]; fov = 40; ap = .002; flash = (1 - lin(t, 28.2, 28.4)) * .8;
    ROT.push(['c1', 'movimento', [0, 1.05, .3], lin(t, 29.6, 29.8) * (1 - lin(t, 30.3, 30.4))]); ROT.push(['c2', 'calor', [0, 1.05, .3], lin(t, 30.4, 30.6)]);
    ROT.push(['c3', 'moléculas agitadas', [0, -1.05, .3], lin(t, 31.2, 31.4)]);
  } else if (t < 37.45) {                            // 12. replay em câmera lenta: a sola em brasa e a marca preta no asfalto
    const zf = 47.6, y = chaoY(zf) + .14, x = 2.6, k = lin(t, 33.15, 37.45);
    poses.rafa = { vista: 'frente', expr: 'dor', pernas: [[4, 0], [4, 0]], bracos: [[60, -20], [60, -20]], maos: [true, true] }; rafa.poe(x, y, zf); rafa.grupo.rotation.x = -Math.atan(LADK);
    marca.visible = true; marca.position.set(x + .11, chaoY(zf - .8) + .02, zf - .8); marca.rotation.set(-Math.PI / 2 + Math.atan(LADK), 0, 0);
    brasaP = [[x + .11, y - .1, zf + .06], [x - .11, y - .1, zf + .06]]; kB = 1; maosF = [[x + .11, y - .08, zf], [x + .11, chaoY(zf - .5) + .05, zf - .5]]; kF = .7;
    cp = L3([x + .95, y + .32, zf + 1.3], [x + .75, y + .26, zf + 1.0], ease(k)); lk = [x + .04, y + .05, zf - .15]; fov = 40; ap = .1; solEm(x, y, zf);
    ROT.push(['r1', 'atrito → calor', [x + .1, y + .45, zf], lin(t, 34.7, 34.9)]);
    flash = (1 - lin(t, 33.15, 33.3)) * .6;
  } else if (t < 40.3) {                             // 13. se esconde no beco: corre de costas, salta girando, GRUDA na parede
    if (t < 38.3) {                                   // a. entra correndo no beco (de costas pra câmera)
      const k = lin(t, 37.45, 38.3), z = 1.2 - 8.2 * k;
      poses.rafa = anda(t, 17, 1.4, { expr: 'medo', maos: [true, true] }); rafa.poe(BX + .05, bob(t, 17, 1), z, Math.PI);
      cp = L3([BX + .3, 1.0, 3.0], [BX + .25, 1.1, 2.4], ease(k)); lk = [BX, 1.2, -6]; fov = 42; ap = .02; foco = new THREE.Vector3(BX, 1, z); solEm(BX, 0, -2);
      maosF = [[BX, .05, z + .25]]; kF = .35; sobeF = .2;
    } else if (t < 38.72) {                           // b. salta e gira no ar (costas → perfil → 3/4 → frente)
      const k = lin(t, 38.3, 38.72), z = -7.0 - 1.05 * eOut(k), y = 1.9 * eOut(k) + .25 * Math.sin(k * Math.PI);
      const vs = k < .3 ? { vista: 'costas' } : k < .55 ? { vista: 'lado', vd: 1 } : k < .78 ? { vista: 'tq', vd: 1 } : { vista: 'frente' };
      poses.rafa = { ...vs, expr: 'medo', bracos: [[150 - 35 * k, 10 + 10 * k], [150 - 35 * k, 10 + 10 * k]], pernas: [[30 - 14 * k, 50 - 50 * k], [20 - 4 * k, 40 - 40 * k]], maos: [true, true] };
      rafa.poe(BX, y, z); rafa.fixo = true; rafa.grupo.rotation.y = 0; rafa.ao.visible = false;
      cp = [BX + .3, 1.15 + .6 * k, -3.4]; lk = [BX, 1.3 + y * .75, -7.7]; fov = 44; ap = .02; solEm(BX, 0, -4);
    } else if (t < 39.42) {                           // c. inserto: a mão bate no tijolo e gruda (brilho de aderência + poeira)
      const k = lin(t, 38.72, 38.79), hp = [BX + .42, 2.62];
      maoParede.visible = true; maoParede.position.set(hp[0], hp[1], -8.0 - .238 * eIn(k)); maoParede.rotation.set(0, 0, Math.PI - .35); maoParede.scale.setScalar(1 + .25 * (1 - k));
      brilhaParede(0, hp, lin(t, 38.79, 39.25), (.35 + .15 * Math.sin(t * 9)) * lin(t, 38.79, 38.85));
      cp = [BX + .22, 2.52, -7.74]; lk = [hp[0], hp[1] + .02, -8.24]; fov = 40; ap = .1; foco = new THREE.Vector3(hp[0], hp[1], -8.24); solEm(BX, 0, -4);
      shake = t > 38.79 ? Math.exp(-(t - 38.79) * 10) * .012 : 0; flash = t > 38.79 ? Math.max(0, 1 - (t - 38.79) * 8) * .35 : 0;
      maosF = [[hp[0], hp[1] - .1, -8.2], [hp[0] - .08, hp[1] + .05, -8.2]]; kF = .5 * (1 - lin(t, 38.9, 39.4)) * (t > 38.79 ? 1 : 0); sobeF = -.35;
      ROT.push(['gr', 'gruda!', [hp[0] - .1, hp[1] + .1, -8.2], lin(t, 38.85, 38.95) * (1 - lin(t, 39.3, 39.4))]);
    } else {                                          // d. aberto: lá no alto da parede, de frente, olhando pros lados
      const k = lin(t, 39.42, 40.3);
      poses.rafa = { vista: 'frente', expr: 'medo', bracos: [[115, 20], [115, 20]], maos: [true, true], pernas: [[16, 0], [16, 0]], olhar: -.6 + 1.2 * Math.sin(t * 2.2), corpo: .8 * Math.sin(t * 5) };
      rafa.poe(BX, 1.9 + .012 * Math.sin(t * 5), -8.05); rafa.fixo = true; rafa.ao.visible = false;
      depois.push(() => { for (const [i, l] of [[0, -1], [1, 1]]) { const m = naMao(rafa, poses.rafa, l, [0, -.06, 0]); brilhaParede(i, [m.x, m.y], -1, .3 + .1 * Math.sin(t * 7 + i), .8); } });
      brilhaParede(2, [BX - .12, 1.93], -1, .22, .6); brilhaParede(3, [BX + .12, 1.93], -1, .22, .6);
      cp = L3([BX + .2, .6, -4.6], [BX + .15, .75, -5.3], ease(k)); lk = [BX, 2.7, -8]; fov = 50; ap = .04; solEm(BX, 0, -4);
    }
  } else if (t < 42.7) {                             // 14. vista da rua: ela passa de perfil pela entrada do beco, para e se vira pra dentro
    const anda1 = lin(t, 40.3, 41.65), jx = BX - 2.9 + 2.8 * eOut(anda1), vira = eOut(lin(t, 41.7, 42.15));
    poses.jess = anda1 < 1 ? anda(t, 6.5, .7, { expr: 'focado', bracos: [[8 + 10 * Math.sin(t * 6.5), -10], [24, 102]] }) : { expr: 'focado', bracos: [[6, 0], [24, 102]], olhar: .4 };
    jess.poe(jx, anda1 < 1 ? bob(t, 6.5, .7) : 0, 1.8, Math.PI / 2 + Math.PI / 2 * vira); det = [jess]; desenhaTela(t, 1, true); alertaLed(true, 8);
    poses.rafa = { vista: 'frente', expr: 'medo', bracos: [[115, 20], [115, 20]], maos: [true, true], pernas: [[16, 0], [16, 0]], olhar: 0 }; rafa.poe(BX, 1.9, -8.05); rafa.fixo = true; rafa.ao.visible = false;
    cp = [BX + .3, 1.5, 5.6]; lk = [BX - .1, 1.75, -4]; fov = 38; ap = .07; solEm(BX, 0, 2);
    foco = new THREE.Vector3(...L3([jx, 1.3, 1.8], [BX, 2.7, -8.05], ease(lin(t, 41.9, 42.5))));
  } else if (t < 45.2) {                             // 15. close nela: "Eu sei que você tá aqui."
    poses.jess = { expr: 'focado', bracos: [[6, 0], [24, 102]], olhar: -.3, inclina: -4 * lin(t, 42.8, 43.6) };
    jess.poe(BX, 0, 1.8, Math.PI - .45); det = [jess]; desenhaTela(t, 1, true); alertaLed(true, 8);
    cp = L3([BX + .06, 1.6, .3], [BX + .04, 1.6, .62], ease(lin(t, 42.7, 45.2))); lk = [BX, 1.47, 1.8]; fov = 34; ap = .18; solEm(BX, 0, 2);
  } else if (t < 50.6) {                             // 16. no ônibus: a garota sente o coração dele
    onibus = true;
    const R = [OX - .95, -.05, -1.0], T2 = [OX + .5, -.05, -.2], olha = eOut(lin(t, 46.1, 46.6));
    poses.rafa = sentado({ expr: pisca(t) ? 'dormindo' : 'neutro', olhar: -.3 }); rafa.poe(R[0], R[1], R[2] - .03, -.15); rafa.ao.visible = false;
    poses.taina = sentado({ expr: t > 46.0 ? 'susto' : 'neutro', olhar: t > 46.0 ? 0 : .4 }); taina.poe(T2[0], T2[1], T2[2] - .03, -2.05 * olha); taina.ao.visible = false;
    if (t < 46.6) { cp = L3([OX + .2, 1.62, 3.5], [OX + .15, 1.55, 3.1], ease(lin(t, 45.2, 46.6))); lk = [OX - .2, 1.0, -1.5]; fov = 50; ap = .03; }
    else if (t < 48.4) { cp = L3([OX + .1, 1.4, .85], [OX + .16, 1.4, .62], ease(lin(t, 46.6, 48.4))); lk = [T2[0] - .05, 1.38, T2[2]]; fov = 34; ap = .15; foco = new THREE.Vector3(T2[0], 1.38, T2[2]); }
    else { cp = L3([OX - .15, 1.36, -.15], [OX - .25, 1.34, -.3], ease(lin(t, 48.4, 50.6))); lk = [R[0] - .1, 1.25, R[2]]; fov = 36; ap = .14; foco = new THREE.Vector3(R[0], 1.25, R[2]); anelK = (t - 48.6); anelP = [R[0] + .05, 1.05, R[2] + .05]; }
    shake = .0015; solEm(OX, 0, 0);
  } else {                                           // 17. título
    onibus = true;
    poses.rafa = sentado({ expr: 'medo', olhar: .6 }); rafa.poe(OX - .95, -.05, -1.03, .25); rafa.ao.visible = false;
    cp = [OX - .9, 1.36, .3]; lk = [OX - .95, 1.3, -1.0]; fov = 34; ap = .16; titulo.style.opacity = lin(t, 50.8, 51.3); solEm(OX, 0, 0); shake = .0015;
  }

  // passageiros do ônibus e figurantes da rua (viram para a ação)
  if (onibus) for (const f of figsBus) { const d = f.dados; f.poe(OX + d.x, d.sen ? -.05 : 0, d.z - .03, d.r); f.ao.visible = !d.sen; }
  if (rua) { const alvo = rafa.grupo.visible ? rafa.grupo.position : new THREE.Vector3(2, 0, 30); for (const f of figs) f.poe(f.dados.x, chaoY(f.dados.z) + .14, f.dados.z, Math.atan2(alvo.x - f.dados.x, alvo.z - f.dados.z)); }

  // vistas: cada boneco é desenhado no ângulo certo para a câmera deste plano
  const resolve = (b, pose) => {
    let v = {}; if (b.rumo !== null) v = vistaPara(b.rumo, b.grupo.position.x, b.grupo.position.z, cp[0], cp[2]);
    const p = typeof pose === 'function' ? pose(v.vista ? v : { vista: 'frente', vd: 1 }) : pose;
    if (!b.fixo) b.grupo.rotation.y = Math.atan2(cp[0] - b.grupo.position.x, cp[2] - b.grupo.position.z);
    return { ...v, ...p };
  };
  for (const [b, k] of [[rafa, 'rafa'], [jess, 'jess'], [taina, 'taina']]) if (b.grupo.visible && poses[k]) poses[k] = resolve(b, poses[k]);
  for (const f of [...figs, ...figsBus]) if (f.grupo.visible) f.pose = resolve(f, f.dados.sen ? sentado(f.dados.op) : f.dados.op);
  if (det) { detector.visible = true; detector.position.copy(naMao(det[0], poses.jess, 1)); }
  depois.forEach(f => f());

  const cel = document.getElementById('cel'); cel.style.opacity = pov; if (pov) document.getElementById('rec').textContent = '● REC  00:0' + Math.floor(3 + (t - 21.5) * 2);
  // desenha os bonecos visíveis
  if (poses.rafa) await rafa.desenha({ roupa: 'entregador', capacete: t < 11.2, ...poses.rafa }); if (poses.jess) await jess.desenha(poses.jess); if (poses.taina) await taina.desenha(poses.taina);
  for (const f of [...figs, ...figsBus]) if (f.grupo.visible) await f.desenha(f.pose);
  if (detector.visible) detector.lookAt(cp[0], detector.position.y, cp[2]);
  fumaca(t, maosF, kF, sobeF); brasa(brasaP, kB, t); faiscas(fT0, t, faisc);
  aneis.forEach((s, i) => { const kk = anelK < 0 ? -1 : ((anelK + i * .27) % .8) / .8; if (kk < 0 || !anelP) { s.visible = false; return; } s.visible = true; s.position.set(...anelP); s.scale.setScalar(.08 + kk * .45); s.material.opacity = (1 - kk) * .8; });
  renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]); if (rola) cam.rotateZ(rola);
  const alvoF = foco || (cena === S ? new THREE.Vector3(...lk) : new THREE.Vector3(0, 0, 0));
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  grade.uniforms.time.value = t;
  cam.updateMatrixWorld(); for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t > 50.6 ? '' : txt;
  document.getElementById('flash').style.opacity = flash;
  composer.render(); return true;
};
let rastroPos = null;
window.ready = true;
