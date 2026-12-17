// DESPERTOS: ARCO 3 EP1 "Atrasado" (Kauã). Cenário 3D + boneco 2D iluminado pela cena + pós no estilo de referência.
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
const glowTex = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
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
// ================================================ ARCO 3 EP1: cena principal S = QUARTO do Kauã (manhã)
const U = 1.70 / 1000;
const inox = std('#b4bcc3', { metalness: .55, roughness: .3 });
const grafite = std('#2a3036', { roughness: .5, metalness: .2 });
const emis = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
S.background = new THREE.Color('#d9e6ee'); S.fog = null;
{ const tab = ctex(1024, 1024, g => { for (let i = 0; i < 16; i++) { g.fillStyle = ['#b07a48', '#a66f40', '#ba8452', '#9e683c'][i % 4]; g.fillRect(0, i * 64, 1024, 64); g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, i * 64, 1024, 3);
      for (let k = 0; k < 3; k++) g.fillRect((i * 337 + k * 401) % 1024, i * 64, 3, 64); for (let k = 0; k < 20; k++) { g.strokeStyle = `rgba(80,40,15,${.08 + rnd() * .12})`; g.beginPath(); const y = i * 64 + rnd() * 64; g.moveTo(0, y); g.bezierCurveTo(300, y + 4, 700, y - 4, 1024, y); g.stroke(); } } grain(g, 1024, 1024, 8000, .06); }, [2, 2]);
  const p = add(new THREE.PlaneGeometry(8, 8), std('#fff', { map: tab, roughness: .55 }), 0, 0, 0, false, true); p.rotation.x = -Math.PI / 2;
  const par = ctex(512, 512, g => { g.fillStyle = '#8fb3c9'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x, 0, 32, 512); } grain(g, 512, 512, 4000, .05); }, [4, 2]);
  add(new THREE.PlaneGeometry(8, 3.2), std('#fff', { map: par, roughness: .8 }), 0, 1.6, -2.2, false, true);
  { const w = add(new THREE.PlaneGeometry(6, 3.2), std('#fff', { map: par.clone(), roughness: .8 }), -2.4, 1.6, .8, false, true); w.rotation.y = Math.PI / 2; }
  { const w = add(new THREE.PlaneGeometry(6, 3.2), std('#fff', { map: par.clone(), roughness: .8 }), 2.6, 1.6, .8, false, true); w.rotation.y = -Math.PI / 2; }
  const rod = add(new THREE.BoxGeometry(8, .1, .03), P('#f2ede2'), 0, .05, -2.18); rod.castShadow = false;
  // JANELA (atrás da cama) com o céu da manhã, telhados e uma árvore lá fora
  const fora = ctex(1024, 768, g => { const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, '#6fa8dc'); gr.addColorStop(.55, '#bfe0f2'); gr.addColorStop(1, '#f6e7c8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 768);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, r] of [[180, 140, 60], [250, 120, 80], [330, 150, 55], [700, 90, 50], [760, 80, 70], [830, 100, 45]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    const cores = ['#e9b96e', '#d98c6a', '#f0dca0', '#a9c3e0', '#e5a28c', '#c8b89a'];
    for (let k = 0; k < 9; k++) { const x = k * 120 - 20, w = 110, h = 140 + (k % 3) * 40, y = 768 - h; g.fillStyle = cores[k % 6]; g.fillRect(x, y, w, h); g.fillStyle = '#8a4a32'; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + w / 2, y - 50); g.lineTo(x + w + 8, y); g.fill();
      g.fillStyle = '#4a6a8a'; for (let q = 0; q < 2; q++) g.fillRect(x + 18 + q * 48, y + 30, 28, 30); }
    g.fillStyle = '#3f7a3a'; for (const [x, y, r] of [[560, 520, 120], [640, 470, 100], [500, 480, 90]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#5a3a22'; g.fillRect(580, 560, 26, 210); g.strokeStyle = '#333'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(512, 360, 1024, 290); g.stroke(); });
  const JAN = [-.55, 1.7];
  add(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: fora, color: new THREE.Color(1.25, 1.25, 1.25) }), JAN[0], JAN[1], -2.9, false, false);
  { const vao = new THREE.Shape(); vao.moveTo(-4, -1.6); vao.lineTo(4, -1.6); vao.lineTo(4, 1.6); vao.lineTo(-4, 1.6); vao.lineTo(-4, -1.6); const h = new THREE.Path(); h.moveTo(JAN[0] - .65, JAN[1] - 1.6 - .55); h.lineTo(JAN[0] + .65, JAN[1] - 1.6 - .55); h.lineTo(JAN[0] + .65, JAN[1] - 1.6 + .55); h.lineTo(JAN[0] - .65, JAN[1] - 1.6 + .55); vao.holes.push(h);
    const pw = new THREE.Mesh(new THREE.ShapeGeometry(vao), std('#fff', { map: par.clone(), roughness: .8 })); pw.position.set(0, 1.6, -2.195); pw.receiveShadow = true; S.add(pw); }
  for (const [w, h, x, y] of [[1.42, .07, JAN[0], JAN[1] + .58], [1.5, .09, JAN[0], JAN[1] - .58], [.07, 1.2, JAN[0] - .68, JAN[1]], [.07, 1.2, JAN[0] + .68, JAN[1]], [.04, 1.1, JAN[0], JAN[1]]]) add(new THREE.BoxGeometry(w, h, .1), P('#f4f1ea'), x, y, -2.17);
  for (const sd of [-1, 1]) { const c = add(new THREE.BoxGeometry(.34, 1.55, .05), P('#e7b84a'), JAN[0] + sd * .88, 1.62, -2.08); c.castShadow = false; }
  add(new THREE.CylinderGeometry(.015, .015, 2.2, 8), inox, JAN[0], 2.45, -2.08).rotation.z = Math.PI / 2;
  // pôsteres genéricos (formas, sem marca) e prateleira com bonequinhos/livros
  const post = (c1, c2, txt) => ctex(256, 360, g => { g.fillStyle = c1; g.fillRect(0, 0, 256, 360); g.fillStyle = c2; g.beginPath(); g.arc(128, 150, 80, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 36px RC'; g.textAlign = 'center'; g.fillText(txt, 128, 320); grain(g, 256, 360, 2000, .08); });
  add(new THREE.PlaneGeometry(.55, .78), std('#fff', { map: post('#2b3a6a', '#f3b734', 'GALÁXIA') }), .75, 2.05, -2.19, false, false);
  add(new THREE.PlaneGeometry(.45, .62), std('#fff', { map: post('#7a2a3a', '#5aa63f', 'SKATE') }), 1.45, 2.1, -2.19, false, false).rotation.z = .05;
  { const w = add(new THREE.PlaneGeometry(.5, .7), std('#fff', { map: post('#1f5a4a', '#e07ab0', 'BMX') }), -2.39, 1.95, -.35, false, false); w.rotation.y = Math.PI / 2; }
  add(new THREE.BoxGeometry(1.1, .04, .25), P('#8a5a34'), 1.95, 1.55, -2.08); for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(.05, .2 + (i % 3) * .04, .16), P(['#c0392b', '#2b3a6a', '#f3b734', '#5aa63f', '#8a6ad9', '#e07a2a', '#3a7ad9'][i]), 1.5 + i * .065, 1.68, -2.08);
  for (const [x, c] of [[2.05, '#e0602a'], [2.3, '#3a7ad9']]) { add(new THREE.CylinderGeometry(.05, .06, .12, 12), P(c), x, 1.63, -2.06); add(new THREE.SphereGeometry(.045, 12, 10), P('#f0c4a0'), x, 1.73, -2.06); }
  // guarda-roupa na parede da direita, tapete, mochila e tênis no chão
  add(rbox(.6, 2.0, 1.2, .03), P('#c9a06a'), 2.28, 1.0, -.9); for (const z of [-1.2, -.6]) add(new THREE.BoxGeometry(.02, 1.8, .56), P('#b88a52'), 1.97, 1.02, z); for (const z of [-.95, -.85]) add(new THREE.CylinderGeometry(.012, .012, .2, 8), inox, 1.95, 1.05, z);
  { const tap = ctex(256, 256, g => { g.fillStyle = '#c05a3a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f0dca0'; g.lineWidth = 10; g.strokeRect(16, 16, 224, 224); g.strokeStyle = '#2b3a6a'; g.lineWidth = 6; g.strokeRect(40, 40, 176, 176); grain(g, 256, 256, 3000, .1); });
    const t = add(new THREE.PlaneGeometry(1.4, 1.0), std('#fff', { map: tap, roughness: 1 }), -.6, .004, -.1, false, true); t.rotation.x = -Math.PI / 2; t.rotation.z = .1; }
  { const mo = add(rbox(.34, .42, .18, .06), P('#2f4a7a'), -.95, .21, .55); mo.rotation.y = .4; add(rbox(.24, .16, .06, .03), P('#2f4a7a'), -.93, .14, .66).rotation.y = .4; }
  for (const [x, z, r] of [[-1.1, .1, .3], [-.85, .2, -.4]]) { const te = add(rbox(.11, .08, .27, .03), P('#f07a2a'), x, .04, z); te.rotation.y = r; }
  add(rbox(.4, .03, .3, .01), P('#c0392b'), .4, .015, .7).rotation.y = .6; add(rbox(.35, .03, .25, .01), P('#3a5a8a'), 1.2, .015, .3).rotation.y = -.3;
  // CAMA encostada na parede da esquerda: cabeceira, estrado, colchão, travesseiro
  add(rbox(1.05, .75, .08, .03), P('#6a4a32'), -1.85, .5, -2.12); add(rbox(1.05, .32, .06, .03), P('#6a4a32'), -1.85, .3, -.07);
  add(rbox(1.0, .28, 2.0, .04), P('#6a4a32'), -1.85, .14, -1.1); add(rbox(.95, .18, 1.95, .06), P('#f2f2ee'), -1.85, .37, -1.1);
  const trav = add(rbox(.62, .12, .34, .06), P('#e8e2d4'), -1.85, .5, -1.86);
}
// lençol/coberta por cima das pernas (mexe quando ele acorda)
const coberta = new THREE.Group(); coberta.position.set(-1.85, .5, -.62); S.add(coberta);
{ const c = new THREE.Mesh(rbox(1.02, .035, 1.0, .015), P('#4f8a5a')); c.castShadow = c.receiveShadow = true; coberta.add(c);
  const d = new THREE.Mesh(rbox(.06, .35, 1.0, .03), P('#4f8a5a')); d.position.set(.5, -.16, 0); coberta.add(d); const dobra = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.02, 12), P('#5f9a6a')); dobra.rotation.z = Math.PI / 2; dobra.position.set(0, .02, -.5); coberta.add(dobra); }
// MESA de estudo, cadeira de rodinha, luminária, livros, despertador, celular, borracha
const MESA = [.8, -1.6];
const mesaG = new THREE.Group(); mesaG.position.set(MESA[0], 0, MESA[1]); S.add(mesaG);
{ const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; mesaG.add(o); return o; };
  m(rbox(1.5, .05, .7, .02), P('#d9c29a'), 0, .62, 0); for (const [x, z] of [[-.7, -.3], [.7, -.3], [-.7, .3], [.7, .3]]) m(new THREE.BoxGeometry(.05, .62, .05), P('#5a4630'), x, .31, z);
  for (let i = 0; i < 5; i++) m(new THREE.BoxGeometry(.05 + i % 2 * .02, .24 + (i % 3) * .03, .18), P(['#c0392b', '#2b3a6a', '#f3b734', '#5aa63f', '#8a6ad9'][i]), -.62 + i * .065, .77, -.22);
  m(new THREE.CylinderGeometry(.07, .08, .02, 16), P('#2a2c30'), .55, .655, -.2); m(new THREE.CylinderGeometry(.01, .01, .35, 8), inox, .55, .82, -.2); const cup = m(new THREE.ConeGeometry(.08, .1, 16, 1, true), P('#5aa63f'), .5, .98, -.15); cup.rotation.z = .6;
  m(rbox(.26, .03, .18, .01), P('#efe6d2'), -.1, .64, .05); }
// despertador digital (07:40) e celular (04:12)
const relCan = document.createElement('canvas'); relCan.width = 256; relCan.height = 128; const relG = relCan.getContext('2d'); const relTex = new THREE.CanvasTexture(relCan); relTex.colorSpace = THREE.SRGBColorSpace;
let relUlt = ''; function relogio(txt, on = true) { const k = txt + on; if (k === relUlt) return; relUlt = k; relG.fillStyle = '#120808'; relG.fillRect(0, 0, 256, 128); if (on) { relG.fillStyle = '#ff4a3a'; relG.font = '800 92px RC'; relG.textAlign = 'center'; relG.fillText(txt, 128, 102); } relTex.needsUpdate = true; }
relogio('07:40');
const despert = new THREE.Group(); despert.position.set(MESA[0] + .38, .645, MESA[1] + .12); despert.rotation.y = -.35; S.add(despert);
{ const c = new THREE.Mesh(rbox(.2, .11, .08, .02), P('#2a2c30')); c.position.y = .055; c.castShadow = true; despert.add(c); const t = new THREE.Mesh(new THREE.PlaneGeometry(.17, .085), new THREE.MeshBasicMaterial({ map: relTex, toneMapped: false })); t.position.set(0, .055, .041); despert.add(t); }
const celCan = document.createElement('canvas'); celCan.width = 256; celCan.height = 512; { const g = celCan.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#24304a'); gr.addColorStop(1, '#0b0f1a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#fff'; g.font = '800 70px RC'; g.textAlign = 'center'; g.fillText('04:12', 128, 140); g.font = '600 22px RC'; g.fillStyle = '#c9d4e6'; g.fillText('última leitura', 128, 190); g.fillStyle = '#f3b734'; g.fillRect(40, 230, 176, 6); g.fillStyle = '#c9d4e6'; g.font = '600 20px RC'; g.fillText('cap. 47 · 100%', 128, 270); g.fillText('🔋 3%', 128, 470); }
const celTex = new THREE.CanvasTexture(celCan); celTex.colorSpace = THREE.SRGBColorSpace;
const celular = new THREE.Group(); celular.position.set(MESA[0] - .3, .648, MESA[1] + .16); celular.rotation.y = .25; S.add(celular);
{ const c = new THREE.Mesh(rbox(.085, .012, .17, .006), P('#1a1a1e')); celular.add(c); const t = new THREE.Mesh(new THREE.PlaneGeometry(.077, .155), new THREE.MeshBasicMaterial({ map: celTex, toneMapped: false })); t.rotation.x = -Math.PI / 2; t.position.y = .0065; celular.add(t); }
// MANGÁ aberto, virado pra baixo (contracapa + lombada "JOJO"; sem arte de capa)
const capa = ctex(256, 384, g => { g.fillStyle = '#e8c23a'; g.fillRect(0, 0, 256, 384); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 256, rnd() * 384, 60, 2);
  g.fillStyle = '#2a1a08'; g.font = '600 15px RC'; for (let i = 0; i < 6; i++) g.fillText('· · · · · · · · · · · · · · · · ·', 26, 90 + i * 20); g.fillStyle = '#fff'; g.fillRect(150, 300, 86, 56); g.fillStyle = '#000'; for (let i = 0; i < 26; i++) g.fillRect(156 + i * 3, 306, i % 3 ? 1 : 2, 40); });
const lomb = ctex(64, 384, g => { g.fillStyle = '#c99a1e'; g.fillRect(0, 0, 64, 384); g.save(); g.translate(42, 360); g.rotate(-Math.PI / 2); g.fillStyle = '#2a1a08'; g.font = '800 34px RC'; g.fillText('JOJO  47', 0, 0); g.restore(); });
const manga = new THREE.Group(); S.add(manga);
{ const mat = new THREE.MeshStandardMaterial({ map: capa, roughness: .7 }), miolo = P('#f4efe2');
  for (const sd of [-1, 1]) { const h = new THREE.Group(); h.rotation.z = sd * .55; manga.add(h); const f = new THREE.Mesh(new THREE.BoxGeometry(.13, .004, .19), mat); f.position.x = sd * .065; f.castShadow = true; h.add(f); const pg = new THREE.Mesh(new THREE.BoxGeometry(.125, .016, .182), miolo); pg.position.set(sd * .064, -.01, 0); h.add(pg); }
  const l = new THREE.Mesh(new THREE.PlaneGeometry(.02, .19), new THREE.MeshBasicMaterial({ map: lomb })); l.rotation.x = -Math.PI / 2; l.rotation.z = Math.PI / 2; l.position.y = .003; manga.add(l); }
// BORRACHA que vira PASSARINHO (corpo, asas, bico, olho) + brilho verde
const BORR = [MESA[0] - .1, .66, MESA[1] + .05];
const borracha = new THREE.Mesh(rbox(.06, .022, .035, .006), P('#f07aa0')); borracha.position.set(...BORR); borracha.castShadow = true; S.add(borracha);
const passaro = new THREE.Group(); S.add(passaro);
{ const corpo = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), P('#f07aa0')); corpo.scale.set(1.3, 1, 1); passaro.add(corpo); const cab = new THREE.Mesh(new THREE.SphereGeometry(.033, 14, 10), P('#f07aa0')); cab.position.set(.06, .03, 0); passaro.add(cab);
  const bico = new THREE.Mesh(new THREE.ConeGeometry(.012, .035, 8), P('#f3b734')); bico.rotation.z = -Math.PI / 2; bico.position.set(.1, .028, 0); passaro.add(bico);
  for (const sd of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.007, 8, 6), new THREE.MeshBasicMaterial({ color: '#111' })); o.position.set(.075, .04, sd * .024); passaro.add(o); }
  passaro.userData.asas = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(0, .02, sd * .03); const w = new THREE.Mesh(new THREE.PlaneGeometry(.08, .05), new THREE.MeshStandardMaterial({ color: '#e0608a', side: THREE.DoubleSide })); w.rotation.x = Math.PI / 2; w.position.z = sd * .03; a.add(w); passaro.add(a); return a; });
  const rabo = new THREE.Mesh(new THREE.ConeGeometry(.02, .05, 6), P('#e0608a')); rabo.rotation.z = Math.PI / 2; rabo.position.x = -.08; passaro.add(rabo); }
passaro.visible = false; passaro.userData.base = 1.6;
// CADARÇO que vira COBRINHA (tubo dinâmico + cabecinha com olhos)
const cadarcoMat = P('#5aa63f');
let cadarcoMesh = null; const cobraCab = new THREE.Group();
{ const c = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 10), cadarcoMat); c.scale.set(1.3, .8, 1); cobraCab.add(c); for (const sd of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.0055, 8, 6), new THREE.MeshBasicMaterial({ color: '#111' })); o.position.set(.012, .009, sd * .009); cobraCab.add(o); }
  const lg = new THREE.Mesh(new THREE.BoxGeometry(.018, .002, .003), emis(1.6, .2, .2)); lg.position.set(.03, 0, 0); cobraCab.add(lg); cobraCab.userData.lingua = lg; }
function cobrinha(sc, pts, raio = .006) { if (cadarcoMesh) { cadarcoMesh.geometry.dispose(); cadarcoMesh.parent && cadarcoMesh.parent.remove(cadarcoMesh); }
  const curva = new THREE.CatmullRomCurve3(pts); cadarcoMesh = new THREE.Mesh(new THREE.TubeGeometry(curva, 64, raio, 8, false), cadarcoMat); cadarcoMesh.castShadow = true; sc.add(cadarcoMesh); return curva; }
// brilho verde das mãos (partículas de folha)
const folhaTex = ctex(64, 64, g => { g.fillStyle = '#7ee06a'; g.beginPath(); g.ellipse(32, 32, 26, 12, -.6, 0, 7); g.fill(); g.strokeStyle = '#2f7a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 46); g.lineTo(52, 18); g.stroke(); });
const VERDES = [...Array(60)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: rnd() > .5 ? folhaTex : glowTex, color: new THREE.Color(.5, 1.6, .5), transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; s.userData = { a: rnd() * 6.28, r: rnd(), v: .5 + rnd(), map0: s.material.map }; S.add(s); return s; });
const luzQuarto = new THREE.DirectionalLight('#ffe9c4', 2.2); luzQuarto.position.set(-.9, 3.4, -4.2); luzQuarto.target.position.set(-.6, .4, -.6); luzQuarto.castShadow = true; luzQuarto.shadow.mapSize.set(2048, 2048);
Object.assign(luzQuarto.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 12 }); luzQuarto.shadow.bias = -.0005; luzQuarto.shadow.radius = 4; S.add(luzQuarto, luzQuarto.target);
const hemiQ = new THREE.HemisphereLight('#eaf2ff', '#8a6a4a', .9); S.add(hemiQ);
const luzJan = new THREE.PointLight('#fff1d0', 4, 6, 1.5); luzJan.position.set(-.55, 1.8, -1.5); S.add(luzJan);
// CADEIRA de rodinha (onde ele dormiu)
const CAD = [MESA[0] + .05, MESA[1] + .78];
const cadG = new THREE.Group(); cadG.position.set(CAD[0], 0, CAD[1]); S.add(cadG);
{ const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; cadG.add(o); return o; };
  m(rbox(.5, .08, .48, .03), P('#2b3a6a'), 0, .34, 0); m(rbox(.48, .6, .07, .03), P('#2b3a6a'), 0, .7, -.25).rotation.x = .15; m(new THREE.CylinderGeometry(.03, .03, .26, 10), grafite, 0, .17, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28, b = m(new THREE.BoxGeometry(.3, .03, .04), grafite, Math.cos(a) * .15, .05, Math.sin(a) * .15); b.rotation.y = -a; m(new THREE.SphereGeometry(.03, 8, 6), grafite, Math.cos(a) * .3, .03, Math.sin(a) * .3); } }
// ================================================ TÊNIS 3D (closes dos pés), COBRINHA (cadarço vivo) e PASSARINHO (borracha viva) — design caprichado
// ---- tênis 3D: solado branco, cabedal colorido, bico arredondado, língua, ilhoses, gola; + barra da calça
function tenis3D(cor, corLn = '#5a2a0a') {
  const g = new THREE.Group(), m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const sola = P('#f4f2ec'), cab = P(cor), escuro = P(corLn);
  m(rbox(.11, .028, .29, .012), sola, 0, .014, 0); m(new THREE.BoxGeometry(.112, .006, .292), P('#d9d4c8'), 0, .03, 0);
  m(rbox(.1, .07, .2, .03), cab, 0, .065, -.035); const bico = m(new THREE.SphereGeometry(.052, 16, 12), cab, 0, .052, .085); bico.scale.set(1, .55, .95);
  const cano = m(rbox(.1, .085, .1, .03), cab, 0, .09, -.085); m(new THREE.TorusGeometry(.042, .009, 8, 20), escuro, 0, .13, -.085).rotation.x = Math.PI / 2;
  const lingua = m(rbox(.05, .012, .12, .006), P('#f4f2ec'), 0, .108, .0); lingua.rotation.x = -.35;
  g.userData.ilhoses = []; for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const e = m(new THREE.TorusGeometry(.006, .0022, 6, 12), inox, sd * .032, .094 + i * .006, .05 - i * .028); e.rotation.x = -Math.PI / 2 + .35; g.userData.ilhoses.push(e); }
  m(new THREE.BoxGeometry(.004, .03, .12), P('#f4f2ec'), .051, .06, -.02); m(new THREE.BoxGeometry(.004, .03, .12), P('#f4f2ec'), -.051, .06, -.02);
  const calca = m(new THREE.CylinderGeometry(.06, .058, .9, 18), P('#3a3e48'), 0, .58, -.08); g.userData.calca = calca;
  return g;
}
const TENIS_K = [tenis3D('#f07a2a'), tenis3D('#f07a2a')], TENIS_V = tenis3D('#d9433a', '#5a1a12');
TENIS_K.concat([TENIS_V]).forEach(t => { t.visible = false; S.add(t); });
// ---- COBRINHA: corpo afinando no rabo, escamas com barriga amarela, cabeça com focinho, olhos grandes, língua bifurcada
const COBRA = (() => {
  const NS = 72, NR = 12, pos = new Float32Array((NS + 1) * (NR + 1) * 3), uv = new Float32Array((NS + 1) * (NR + 1) * 2), idx = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NR; j++) { const k = i * (NR + 1) + j; uv[k * 2] = i / NS * 6; uv[k * 2 + 1] = j / NR; }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const esc = ctex(512, 128, g => { g.fillStyle = '#4f9a38'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#f2d24a'; g.fillRect(0, 0, 512, 34);                       // barriga amarela embaixo
    for (let x = 0; x < 512; x += 22) for (let y = 38; y < 128; y += 16) { g.strokeStyle = 'rgba(20,60,15,.55)'; g.lineWidth = 2.2; g.beginPath(); g.arc(x + (y % 32 ? 11 : 0), y, 10, Math.PI * .1, Math.PI * .9); g.stroke(); }
    g.fillStyle = 'rgba(30,80,20,.55)'; for (let x = 6; x < 512; x += 64) { g.beginPath(); g.ellipse(x, 84, 14, 9, 0, 0, 7); g.fill(); }                           // manchinhas
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 100, 512, 6); });
  esc.wrapS = esc.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({ map: esc, roughness: .45, metalness: 0, color: '#fff' });
  const branco = new THREE.MeshStandardMaterial({ color: '#f4f2ec', roughness: .7 });
  const corpo = new THREE.Mesh(geo, mat); corpo.castShadow = true; corpo.frustumCulled = false;
  const cab = new THREE.Group();
  { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat); c.scale.set(1.55, .72, 1.05); cab.add(c);
    const fo = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat); fo.scale.set(.9, .55, .8); fo.position.set(.95, -.08, 0); cab.add(fo);
    cab.userData.olhos = [-1, 1].map(sd => { const o = new THREE.Group(); o.position.set(.45, .48, sd * .62); cab.add(o);
      const w = new THREE.Mesh(new THREE.SphereGeometry(.42, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .3 })); o.add(w);
      const p = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), new THREE.MeshBasicMaterial({ color: '#111' })); p.position.set(.24, .02, sd * .14); o.add(p);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' })); b.position.set(.42, .14, sd * .1); o.add(b);
      const pal = new THREE.Mesh(new THREE.SphereGeometry(.45, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat); pal.scale.y = .2; o.add(pal); o.userData.pal = pal; return o; });
    for (const sd of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#1a3a12' })); n.position.set(1.55, .1, sd * .22); cab.add(n); }
    const lingua = new THREE.Group(); lingua.position.set(1.7, -.15, 0); cab.add(lingua); const lm = new THREE.MeshBasicMaterial({ color: '#e0303a' });
    const l0 = new THREE.Mesh(new THREE.BoxGeometry(.7, .06, .1), lm); l0.position.x = .35; lingua.add(l0);
    for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.35, .05, .07), lm); f.position.set(.82, 0, sd * .1); f.rotation.y = -sd * .45; lingua.add(f); }
    cab.userData.lingua = lingua; }
  const g = new THREE.Group(); g.add(corpo, cab); g.visible = false;
  const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _n = new THREE.Vector3(), _b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return { g, corpo, cab, mat, branco,
    // pts: pontos do rabo (0) até o pescoço (fim); R: raio máximo; cor: 0 = cadarço branco, 1 = cobra
    forma(pts, R, kCor = 1) {
      const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = geo.attributes.position;
      for (let i = 0; i <= NS; i++) { const u = i / NS; curva.getPointAt(u, _p); curva.getTangentAt(u, _t);
        _b.crossVectors(_t, up); if (_b.lengthSq() < 1e-6) _b.set(1, 0, 0); _b.normalize(); _n.crossVectors(_b, _t).normalize();
        const r = R * (kCor < 1 ? .55 + .45 * kCor : 1) * (u < .35 ? .18 + .82 * Math.sin(u / .35 * Math.PI / 2) : u > .92 ? .85 + .15 * Math.cos((u - .92) / .08 * Math.PI / 2) : 1);
        for (let j = 0; j <= NR; j++) { const a = j / NR * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), k = (i * (NR + 1) + j) * 3;
          P.array[k] = _p.x + (_b.x * c + _n.x * s) * r; P.array[k + 1] = _p.y + (_b.y * c + _n.y * s) * r * .85; P.array[k + 2] = _p.z + (_b.z * c + _n.z * s) * r; } }
      P.needsUpdate = true; geo.computeVertexNormals();
      mat.color.setRGB(1, 1, 1); mat.map = kCor < .5 ? null : esc; if (kCor < .5) mat.color.set('#f4f2ec'); mat.needsUpdate = true;
      return curva;
    },
    // cabeça no fim da curva, olhando pra direção 'dir' (ou pra frente da curva); tamanho s; língua e piscada
    cabeca(curva, s, t, dir = null, lingua = true) { const fim = curva.getPointAt(1), tg = curva.getTangentAt(1);
      this.cab.visible = s > .01; this.cab.position.copy(fim).addScaledVector(tg, s * .6); this.cab.scale.setScalar(Math.max(.001, s));
      const alvo = dir ? this.cab.position.clone().add(dir) : this.cab.position.clone().add(tg); this.cab.lookAt(alvo); this.cab.rotateY(-Math.PI / 2);
      const lf = lingua && (t * 2.2) % 1 < .28; this.cab.userData.lingua.visible = lf; this.cab.userData.lingua.scale.x = lf ? .6 + .4 * Math.sin((t * 2.2 % 1) / .28 * Math.PI) : 1;
      const pisca = (t * .7) % 1 > .94; this.cab.userData.olhos.forEach(o => { o.userData.pal.scale.y = pisca ? 1 : .2; o.userData.pal.position.y = pisca ? 0 : .03; }); }
  };
})();
S.add(COBRA.g);
// ---- PASSARINHO: corpo redondinho rosa com barriga clara, cabeça, olhos grandes com brilho, bico laranja que abre, bochecha, asas de penas, cauda em leque, perninhas
const PASS = (() => {
  const g = new THREE.Group(), rosa = P('#f07aa0'), claro = P('#fbd3df'), escRosa = P('#d9577f'), laranja = P('#f3a034');
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(.05, 20, 16), rosa); corpo.scale.set(1.15, 1, 1); corpo.castShadow = true; g.add(corpo);
  const barriga = new THREE.Mesh(new THREE.SphereGeometry(.04, 16, 12), claro); barriga.position.set(.016, -.012, 0); barriga.scale.set(1, .9, 1.02); g.add(barriga);
  const cab = new THREE.Group(); cab.position.set(.045, .045, 0); g.add(cab);
  { const c = new THREE.Mesh(new THREE.SphereGeometry(.036, 18, 14), rosa); c.castShadow = true; cab.add(c);
    const topete = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.007, .03, 6), escRosa); f.position.set(-.005 + i * .006, .036, (i - 1) * .006); f.rotation.z = .3 - i * .2; cab.add(f); topete.push(f); }
    cab.userData.olhos = [-1, 1].map(sd => { const o = new THREE.Group(); o.position.set(.022, .01, sd * .022); cab.add(o);
      const w = new THREE.Mesh(new THREE.SphereGeometry(.013, 12, 10), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .3 })); o.add(w);
      const p = new THREE.Mesh(new THREE.SphereGeometry(.008, 10, 8), new THREE.MeshBasicMaterial({ color: '#141414' })); p.position.set(.007, 0, sd * .004); o.add(p);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.0028, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff' })); b.position.set(.013, .004, sd * .003); o.add(b);
      const pal = new THREE.Mesh(new THREE.SphereGeometry(.0135, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), rosa); pal.scale.y = .15; pal.position.y = .002; o.add(pal); o.userData.pal = pal; return o; });
    for (const sd of [-1, 1]) { const bo = new THREE.Mesh(new THREE.SphereGeometry(.007, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff9fb8' })); bo.position.set(.022, -.012, sd * .028); bo.scale.set(1, .6, .4); cab.add(bo); }
    const bicoC = new THREE.Mesh(new THREE.ConeGeometry(.009, .024, 10), laranja); bicoC.rotation.z = -Math.PI / 2; bicoC.position.set(.045, .002, 0); bicoC.scale.y = 1; cab.add(bicoC);
    const bicoB = new THREE.Mesh(new THREE.ConeGeometry(.007, .018, 10), P('#e08a20')); bicoB.rotation.z = -Math.PI / 2; bicoB.position.set(.042, -.006, 0); cab.add(bicoB); cab.userData.bicoB = bicoB; }
  const pena = (L, W) => { const s = new THREE.Shape(); s.moveTo(0, -W / 2); s.quadraticCurveTo(L * .6, -W * .7, L, -W * .15); for (let k = 0; k < 3; k++) { const x0 = L - k * L * .18; s.quadraticCurveTo(x0 - L * .04, W * (-.05 + k * .22), x0 - L * .16, W * (.08 + k * .2)); } s.quadraticCurveTo(L * .3, W * .7, 0, W / 2); s.lineTo(0, -W / 2); return new THREE.ShapeGeometry(s); };
  const asas = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(-.005, .018, sd * .045); g.add(a);
    const w = new THREE.Mesh(pena(.075, .05), new THREE.MeshStandardMaterial({ color: '#e0608a', side: THREE.DoubleSide, roughness: .7 })); w.rotation.set(Math.PI / 2, 0, Math.PI); w.position.x = .01; w.castShadow = true; a.add(w);
    const w2 = new THREE.Mesh(pena(.05, .034), new THREE.MeshStandardMaterial({ color: '#f59ab8', side: THREE.DoubleSide, roughness: .7 })); w2.rotation.set(Math.PI / 2, 0, Math.PI); w2.position.set(.012, .001, 0); a.add(w2);
    a.scale.z = sd; return a; });
  const cauda = new THREE.Group(); cauda.position.set(-.05, .01, 0); g.add(cauda);
  for (let i = -1; i <= 1; i++) { const f = new THREE.Mesh(pena(.05, .02), new THREE.MeshStandardMaterial({ color: i ? '#e0608a' : '#d9577f', side: THREE.DoubleSide })); f.rotation.set(Math.PI / 2, i * .35, Math.PI - .35); cauda.add(f); }
  const pernas = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(.005, -.045, sd * .016); g.add(p); const l = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, .022, 6), laranja); l.position.y = -.011; p.add(l);
    for (const a of [-.5, 0, .5]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.002, .002, .012, 5), laranja); d.rotation.z = Math.PI / 2; d.rotation.y = a; d.position.set(.005, -.022, 0); p.add(d); } return p; });
  g.visible = false; S.add(g);
  return { g, corpo, cab, asas, cauda, pernas,
    // pose: asa (0 fechada → 1 aberta pra cima), bico (0..1), olhando (Vector3 ou null), pisca
    pose(t, { asa = 0, bico = 0, inclinaCab = 0, pisca = false, pernasK = 1 }) {
      asas.forEach((a, i) => { a.rotation.x = (i ? -1 : 1) * (.15 + 1.35 * asa); a.rotation.y = -.25 * asa; });
      cab.rotation.z = inclinaCab; cab.userData.bicoB.rotation.z = -Math.PI / 2 - .5 * bico; cab.userData.bicoB.position.y = -.006 - .006 * bico;
      cab.userData.olhos.forEach(o => o.userData.pal.scale.y = pisca ? 1 : .15); cauda.rotation.z = .1 * Math.sin(t * 7); pernas.forEach(p => p.scale.y = pernasK);
    } };
})();
const poeira = [...Array(24)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.6, 1.8, 1.4), transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; s.userData = { a: rnd() * 6.28, e: rnd() * 2 - 1, v: .6 + rnd() * .8 }; S.add(s); return s; });
function estouro(c, k, raio = .12, sc = S) {          // faísca verde de transformação (k: 0 → 1)
  poeira.forEach(s => { if (s.parent !== sc) sc.add(s); const d = s.userData; s.visible = k > 0 && k < 1; const r = raio * eOut(k) * d.v; s.position.set(c.x + Math.cos(d.a) * r, c.y + d.e * r * .8 + .05 * k, c.z + Math.sin(d.a) * r); s.scale.setScalar(.035 * (1 - k)); s.material.opacity = 1 - k; });
}
// ================================================ outras cenas: SB (lembrança do Breu, breu total), SK (cozinha: liquidificador × rádio), SF (festa: efeito coquetel), SE (vídeo viral: escola)
const mkAdd = sc => (geo, mat, x, y, z, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; sc.add(m); return m; };
// ---- ONDA: fita fina (sempre de frente pra câmera) que desenha sinal / ruído no ar
const ONDAS = [];
function onda(sc, cor, larg = .012, n = 220, op = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 2 * 3), 3));
  const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.frustumCulled = false; m.renderOrder = 8; m.visible = false; sc.add(m); const o = { m, n, larg }; ONDAS.push(o); return o;
}
const _t = new THREE.Vector3(), _o = new THREE.Vector3(), _vw = new THREE.Vector3();
function desenhaOnda(o, pts, larg = o.larg, op = 1) {   // pts: array de Vector3 (até n)
  const P = o.m.geometry.attributes.position, n = Math.min(o.n, pts.length);
  for (let i = 0; i < o.n; i++) { const k = Math.min(i, n - 1), p = pts[k], q = pts[Math.min(k + 1, n - 1)], r = pts[Math.max(k - 1, 0)];
    _t.copy(q).sub(r).normalize(); _vw.copy(cam.position).sub(p).normalize(); _o.crossVectors(_t, _vw).normalize().multiplyScalar(larg / 2 * (i >= n ? 0 : 1));
    P.setXYZ(i * 2, p.x + _o.x, p.y + _o.y, p.z + _o.z); P.setXYZ(i * 2 + 1, p.x - _o.x, p.y - _o.y, p.z - _o.z); }
  P.needsUpdate = true; o.m.visible = op > .01; o.m.material.opacity = op;
}
// ---- SE: pátio da escola (quadra de asfalto rachado, muro pintado, janelas, traves), a árvore que brota
const SE = new THREE.Scene(); SE.background = new THREE.Color('#9cc7e6'); SE.fog = new THREE.Fog('#b9d6ea', 18, 60); const addE = mkAdd(SE);
const hemiSE = new THREE.HemisphereLight('#dff0ff', '#7a6a50', 1.0); SE.add(hemiSE);
const solSE = new THREE.DirectionalLight('#fff1d6', 2.4); solSE.position.set(4, 9, 6); solSE.target.position.set(0, 0, -2); solSE.castShadow = true; solSE.shadow.mapSize.set(2048, 2048);
Object.assign(solSE.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); solSE.shadow.bias = -.0005; solSE.shadow.radius = 3; SE.add(solSE, solSE.target);
const camE = new THREE.PerspectiveCamera(46, 540 / 960, .05, 200);
{ const asf = ctex(1024, 1024, g => { g.fillStyle = '#5b5e63'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 40000; i++) { g.fillStyle = rnd() > .5 ? `rgba(180,180,185,${rnd() * .2})` : `rgba(20,20,24,${rnd() * .25})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
    g.strokeStyle = 'rgba(240,240,235,.8)'; g.lineWidth = 10; g.beginPath(); g.arc(512, 1024, 300, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(0, 700); g.lineTo(1024, 700); g.stroke();
    g.strokeStyle = 'rgba(214,176,58,.8)'; g.beginPath(); g.arc(512, 300, 120, 0, 7); g.stroke(); }, [2, 2]);
  const p = addE(new THREE.PlaneGeometry(24, 24), std('#fff', { map: asf, roughness: .9 }), 0, 0, -4, false, true); p.rotation.x = -Math.PI / 2;
  const muro = ctex(1024, 512, g => { g.fillStyle = '#f0d9a0'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#3f7fbf'; g.fillRect(0, 380, 1024, 132); g.fillStyle = 'rgba(90,70,40,.15)'; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 1024, 300 + rnd() * 80, 3, 40 + rnd() * 60);
    for (let x = 60; x < 1024; x += 230) { g.fillStyle = '#8fb7d6'; g.fillRect(x, 70, 150, 190); g.strokeStyle = '#f7f2e6'; g.lineWidth = 12; g.strokeRect(x, 70, 150, 190); g.beginPath(); g.moveTo(x + 75, 70); g.lineTo(x + 75, 260); g.stroke(); }
    g.fillStyle = '#f7f2e6'; g.font = '800 54px RC'; g.fillText('E.E. PROF.ª IRACEMA LOPES', 260, 460); grain(g, 1024, 512, 6000, .06); });
  addE(new THREE.PlaneGeometry(16, 6), std('#fff', { map: muro, roughness: .85 }), 0, 3, -9, false, true);
  for (const x of [-5.5, 5.5]) { addE(new THREE.CylinderGeometry(.06, .06, 3.2, 10), P('#d8d8d8'), x, 1.6, -7.6); addE(rbox(1.2, .8, .05, .02), P('#f4f4f4'), x, 3.1, -7.55); }
  for (let i = 0; i < 6; i++) { const b = addE(new THREE.BoxGeometry(1.4, .45, .4), P('#6a8a4a'), -6 + i * 2.4, .22, -8.6); b.castShadow = true; } }
// rachaduras + pedaços de asfalto levantados + a ÁRVORE (cresce do chão)
const ARV = [0, -3.2];
const rach = ctex(512, 512, g => { g.strokeStyle = 'rgba(12,12,14,.95)'; g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + rnd() * .4; let x = 256, y = 256; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += Math.cos(a + (rnd() - .5) * .9) * 30; y += Math.sin(a + (rnd() - .5) * .9) * 30; g.lineWidth = 9 - s; g.lineTo(x, y); } g.stroke(); } });
const rachM = addE(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: rach, transparent: true, depthWrite: false }), ARV[0], .004, ARV[1], false, false); rachM.rotation.x = -Math.PI / 2;
const placas = [...Array(9)].map((_, i) => { const a = i / 9 * 6.28, m = addE(new THREE.BoxGeometry(.32 + rnd() * .2, .08, .26 + rnd() * .15), std('#55585d', { roughness: .95 }), ARV[0] + Math.cos(a) * .42, .04, ARV[1] + Math.sin(a) * .42); m.userData = { a }; return m; });
const arvore = new THREE.Group(); arvore.position.set(ARV[0], 0, ARV[1]); SE.add(arvore);
{ const casca = P('#6a4a2e'), folha = [P('#3f8a3a'), P('#57a347'), P('#2f6e30')];
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(.16, .3, 2.6, 14), casca); tronco.position.y = 1.3; tronco.castShadow = true; arvore.add(tronco);
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.y = 1.6 + i * .2; g.rotation.set(0, i * 1.3, .7 + (i % 2) * .2); const r = new THREE.Mesh(new THREE.CylinderGeometry(.04, .08, 1.0, 8), casca); r.position.y = .5; r.castShadow = true; g.add(r); arvore.add(g); }
  arvore.userData.copa = [...Array(16)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.55 + rnd() * .35, 1), folha[i % 3]); const a = i / 16 * 6.28 * 2.3; m.position.set(Math.cos(a) * (.4 + rnd() * .9), 2.7 + rnd() * 1.1, Math.sin(a) * (.4 + rnd() * .7)); m.castShadow = true; arvore.add(m); m.userData.p = m.position.clone(); return m; });
  arvore.userData.raizes = [...Array(6)].map((_, i) => { const a = i / 6 * 6.28 + .3, m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .09, .9, 8), casca); m.position.set(Math.cos(a) * .35, .04, Math.sin(a) * .35); m.rotation.set(Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35); arvore.add(m); return m; }); }
const folhasVoando = [...Array(18)].map(() => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.07, .04), new THREE.MeshStandardMaterial({ color: '#57a347', side: THREE.DoubleSide })); s.userData = { a: rnd() * 6.28, v: .5 + rnd(), h: rnd() }; SE.add(s); return s; });
function cresceArvore(k, t) {   // k: 0 (semente) → 1 (árvore inteira)
  const kt = THREE.MathUtils.smoothstep(k, 0, .75), kc = THREE.MathUtils.smoothstep(k, .35, 1);
  arvore.visible = k > .01; arvore.scale.set(.25 + .75 * kt, Math.max(.01, kt), .25 + .75 * kt);
  arvore.userData.copa.forEach((m, i) => { const ki = THREE.MathUtils.smoothstep(kc, i / 24, i / 24 + .5); m.scale.setScalar(Math.max(.001, ki * (1 + .03 * Math.sin(t * 3 + i)))); });
  placas.forEach((m, i) => { const kk = THREE.MathUtils.smoothstep(k, .02, .3); m.position.set(ARV[0] + Math.cos(m.userData.a) * (.42 + .5 * kk), .04 + .12 * kk * (1 + (i % 3)), ARV[1] + Math.sin(m.userData.a) * (.42 + .5 * kk)); m.rotation.set(Math.sin(m.userData.a) * .6 * kk, 0, -Math.cos(m.userData.a) * .6 * kk); });
  rachM.material.opacity = THREE.MathUtils.smoothstep(k, 0, .15); rachM.scale.setScalar(.3 + .7 * THREE.MathUtils.smoothstep(k, 0, .3));
  folhasVoando.forEach((s, i) => { const d = s.userData, f = ((t * .3 * d.v + d.h) % 1); s.visible = kc > .6; s.position.set(ARV[0] + Math.cos(d.a + t * .5) * (1 + f * 2), 3.6 - f * 3.4, ARV[1] + Math.sin(d.a) * (1 + f)); s.rotation.set(t * 3 * d.v, t * 2, i); });
}
// ================================================ cenas extras: SG (feijão no algodão), ST (árvore no campo: a madeira vem do ar), SR (rua, portão da escola, van), SC (cantina) + tabela de basquete no pátio (SE)
// ---- SG: macro do copinho com algodão e feijão na janela
const SG = new THREE.Scene(); SG.background = new THREE.Color('#cfe3ee'); const addG = mkAdd(SG);
SG.add(new THREE.HemisphereLight('#f4fbff', '#9a8a6a', 1.0)); { const l = new THREE.DirectionalLight('#fff0d0', 2.2); l.position.set(-1, 2, 1.5); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -.5, right: .5, top: .5, bottom: -.5, near: .1, far: 5 }); l.shadow.radius = 4; SG.add(l, l.target); }
addG(new THREE.BoxGeometry(1.6, .04, .5), P('#f2efe8'), 0, 0, 0);
{ const ceuJ = ctex(512, 384, g => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#6fa8dc'); gr.addColorStop(.7, '#cfe6f3'); gr.addColorStop(1, '#eef2e6'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    g.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, r] of [[120, 90, 40], [170, 80, 55], [220, 95, 38], [380, 60, 35], [420, 55, 48]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#6a9a5a'; g.beginPath(); g.ellipse(256, 400, 320, 90, 0, 0, 7); g.fill(); });
  addG(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: ceuJ, color: new THREE.Color(1.05, 1.05, 1.05) }), 0, .6, -.3, false, false); }
addG(new THREE.CylinderGeometry(.075, .06, .14, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#eaf6f8', transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide, depthWrite: false }), 0, .09, 0);
addG(new THREE.CylinderGeometry(.06, .06, .004, 24), new THREE.MeshStandardMaterial({ color: '#eaf6f8', transparent: true, opacity: .35 }), 0, .022, 0);
for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, r = .03 + (i % 3) * .015, s = addG(new THREE.SphereGeometry(.03 + rnd() * .012, 10, 8), std('#fbfbf8', { roughness: 1 }), Math.cos(a) * r, .13 + rnd() * .02, Math.sin(a) * r); s.scale.y = .7; }
const feijao = addG(new THREE.SphereGeometry(.022, 16, 12), P('#6a3a26', { roughness: .4 }), .005, .165, .01); feijao.scale.set(1.35, .85, .9);
const broto = new THREE.Group(); broto.position.set(.005, .17, .01); SG.add(broto);
{ const caule = new THREE.Mesh(new THREE.CylinderGeometry(.004, .005, .1, 8), std('#9ccf6a')); caule.position.y = .05; broto.add(caule); broto.userData.caule = caule;
  broto.userData.folhas = [-1, 1].map(sd => { const f = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), std('#6fbf4a')); f.scale.set(1.4, .25, .8); f.position.set(sd * .022, .1, 0); f.rotation.z = sd * .4; broto.add(f); return f; }); }
const gota = addG(new THREE.SphereGeometry(.012, 12, 10), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: .8, roughness: .05 }), 0, .5, 0, false, false); gota.scale.y = 1.3;
const pulsoFeijao = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.5, 1.6, .5), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); pulsoFeijao.position.set(.005, .168, .03); SG.add(pulsoFeijao);
// ---- ST: campo aberto, uma árvore em time-lapse; partículas de gás carbônico (ar), água (raiz) e raios de sol
const ST = new THREE.Scene(); ST.background = new THREE.Color('#a9d3ef'); ST.fog = new THREE.Fog('#c4e1f2', 20, 70); const addT = mkAdd(ST);
ST.add(new THREE.HemisphereLight('#e6f4ff', '#7a8a4a', 1.0)); const solST = new THREE.DirectionalLight('#fff2d0', 2.0); solST.position.set(-6, 9, 4); solST.castShadow = true; solST.shadow.mapSize.set(2048, 2048); Object.assign(solST.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); ST.add(solST, solST.target);
{ const gram = ctex(512, 512, g => { g.fillStyle = '#6f9a4a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '150,190,90' : '50,80,30'},${rnd() * .35})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 5); } }, [8, 8]);
  const p = addT(new THREE.PlaneGeometry(60, 60), std('#fff', { map: gram, roughness: .95 }), 0, 0, -10, false, true); p.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 7; i++) { const m = addT(new THREE.SphereGeometry(5 + rnd() * 4, 16, 10), std('#7aa45a', { roughness: 1 }), -24 + i * 8, -2.5, -30 - rnd() * 6, false, false); m.scale.y = .5; } }
const arvT = new THREE.Group(); ST.add(arvT);
{ const casca = P('#6a4a2e'), folha = [P('#3f8a3a'), P('#57a347'), P('#2f6e30')];
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .3, 2.6, 14), casca); tr.position.y = 1.3; tr.castShadow = true; arvT.add(tr);
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.y = 1.6 + i * .2; g.rotation.set(0, i * 1.3, .7 + (i % 2) * .2); const r = new THREE.Mesh(new THREE.CylinderGeometry(.04, .08, 1.0, 8), casca); r.position.y = .5; g.add(r); arvT.add(g); }
  arvT.userData.copa = [...Array(16)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.55 + rnd() * .35, 1), folha[i % 3]); const a = i / 16 * 6.28 * 2.3; m.position.set(Math.cos(a) * (.4 + rnd() * .9), 2.7 + rnd() * 1.1, Math.sin(a) * (.4 + rnd() * .7)); m.castShadow = true; arvT.add(m); return m; }); }
const mkPart = (sc, c, n, tex = glowTex, s = .09) => [...Array(n)].map(() => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: c, transparent: true, depthWrite: false, toneMapped: false })); p.scale.setScalar(s); p.visible = false; p.userData = { a: rnd() * 6.28, h: rnd(), r: rnd() }; sc.add(p); ESC_DIN_PEND.push(p); return p; });
const ESC_DIN_PEND = [];
const co2Tex = ctex(64, 64, g => { g.fillStyle = 'rgba(200,215,235,.95)'; g.beginPath(); g.arc(32, 32, 13, 0, 7); g.fill(); g.fillStyle = 'rgba(120,130,150,.95)'; g.beginPath(); g.arc(14, 32, 9, 0, 7); g.arc(50, 32, 9, 0, 7); g.fill(); });
const PART_CO2 = mkPart(ST, new THREE.Color(1, 1, 1), 40, co2Tex, .3), PART_AGUA = mkPart(ST, new THREE.Color(.3, .7, 1.8), 30, glowTex, .2), RAIOS = mkPart(ST, new THREE.Color(1.6, 1.3, .5), 18, glowTex, .14);
// ---- SR: rua em frente à escola (calçada rachada, muro com portão de grade, faixa; do outro lado, a van branca)
const SR = new THREE.Scene(); SR.background = new THREE.Color('#9cc7e6'); SR.fog = new THREE.Fog('#b9d6ea', 25, 80); const addR = mkAdd(SR);
SR.add(new THREE.HemisphereLight('#dff0ff', '#7a6a50', 1.0)); const solSR = new THREE.DirectionalLight('#fff1d6', 2.3); solSR.position.set(5, 9, 5); solSR.castShadow = true; solSR.shadow.mapSize.set(2048, 2048); Object.assign(solSR.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); solSR.shadow.bias = -.0005; solSR.shadow.radius = 3; SR.add(solSR, solSR.target);
{ const calc = ctex(512, 512, g => { g.fillStyle = '#b3aca0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '230,225,215' : '60,55,50'},${rnd() * .14})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); } g.strokeStyle = 'rgba(60,52,45,.6)'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); } }, [10, 1.2]);
  const c = addR(new THREE.PlaneGeometry(40, 3), std('#fff', { map: calc, roughness: .9 }), 0, .12, -1.5, false, true); c.rotation.x = -Math.PI / 2; addR(new THREE.BoxGeometry(40, .14, .2), P('#9a948a'), 0, .07, 0);
  const asf = ctex(512, 512, g => { g.fillStyle = '#4c4f55'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 20000; i++) { g.fillStyle = rnd() > .5 ? `rgba(170,170,175,${rnd() * .2})` : `rgba(15,15,18,${rnd() * .3})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); } g.fillStyle = 'rgba(240,240,235,.8)'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 250, 70, 12); }, [8, 2]);
  const a = addR(new THREE.PlaneGeometry(40, 9), std('#fff', { map: asf, roughness: .9 }), 0, 0, 4.5, false, true); a.rotation.x = -Math.PI / 2;
  const muro = ctex(1024, 256, g => { g.fillStyle = '#f0d9a0'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#3f7fbf'; g.fillRect(0, 170, 1024, 86); g.fillStyle = '#f7f2e6'; g.font = '800 46px RC'; g.fillText('E.E. PROF.ª IRACEMA LOPES', 300, 120); grain(g, 1024, 256, 4000, .06); });
  for (const x of [-6.5, 6.5]) addR(new THREE.BoxGeometry(9, 2.4, .3), std('#fff', { map: muro, roughness: .85 }), x, 1.2, -3);
  for (let i = 0; i <= 20; i++) addR(new THREE.CylinderGeometry(.018, .018, 2.2, 6), P('#3a4a5a'), -2 + i * .2, 1.12, -3); for (const y of [.2, 2.1]) addR(new THREE.BoxGeometry(4, .06, .06), P('#3a4a5a'), 0, y, -3);
  for (let i = 0; i < 4; i++) { const tr = addR(new THREE.CylinderGeometry(.12, .16, 3, 10), P('#6a4a2e'), -9 + i * 6, 1.5, -2.2); const cp = addR(new THREE.IcosahedronGeometry(1.1, 1), P('#4f8a3a'), -9 + i * 6, 3.4, -2.2); } }
// rachadura na calçada (o broto que ele faz nascer correndo)
const brotoR = new THREE.Group(); brotoR.position.set(.3, .12, -.75); SR.add(brotoR);
{ const c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .012, .22, 8), std('#7ab84a')); c.position.y = .11; brotoR.add(c); for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), std('#5aa63f')); f.scale.set(1.3, .25, .7); f.position.set(sd * .05, .2, 0); f.rotation.z = sd * .4; brotoR.add(f); } }
// VAN branca do outro lado da rua (logo discreto da Vela na porta)
const van = new THREE.Group(); van.position.set(1.2, 0, 7.6); van.rotation.y = Math.PI; SR.add(van);
{ const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; van.add(o); return o; };
  m(rbox(4.6, 1.75, 1.95, .14), P('#eef0f2'), 0, 1.25, 0); m(rbox(1.0, .9, 1.9, .14), P('#eef0f2'), 2.55, .85, 0);
  const vid = new THREE.MeshStandardMaterial({ color: '#1a2026', roughness: .1, metalness: .4 });
  m(new THREE.BoxGeometry(.05, .6, 1.7), vid, 3.05, 1.25, 0); m(new THREE.BoxGeometry(.9, .55, .02), vid, 1.9, 1.55, .98); m(new THREE.BoxGeometry(1.6, .5, .02), vid, -.2, 1.65, .98);
  const vidJan = m(new THREE.BoxGeometry(.85, .5, .02), vid, 1.9, 1.55, .985); van.userData.janela = vidJan;
  const logo = ctex(256, 256, g => { g.fillStyle = '#9fb0b8'; g.beginPath(); g.ellipse(128, 120, 26, 56, 0, 0, 7); g.fill(); g.fillStyle = '#7a8c94'; g.font = '800 46px RC'; g.textAlign = 'center'; g.fillText('VELA', 128, 228); });
  m(new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: .6 }), .6, 1.15, .99);
  for (const [x, z] of [[1.7, .9], [1.7, -.9], [-1.5, .9], [-1.5, -.9]]) { const r = m(new THREE.CylinderGeometry(.36, .36, .26, 20), P('#1a1a1e'), x, .36, z); r.rotation.x = Math.PI / 2; const c = m(new THREE.CylinderGeometry(.18, .18, .27, 14), inox, x, .36, z); c.rotation.x = Math.PI / 2; }
  van.userData.lanternas = [-1, 1].map(sd => m(new THREE.BoxGeometry(.05, .3, .18), emis(.5, .1, .1), -2.32, 1.0, sd * .78));
  m(new THREE.BoxGeometry(.06, .2, .3), P('#2a2a2e'), 3.07, .62, 0); }
const fumaca = [...Array(14)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.75, .75, .78), transparent: true, depthWrite: false })); s.visible = false; s.userData = { h: rnd() }; SR.add(s); ESC_DIN_PEND.push(s); return s; });
// ---- SC: cantina (mesa comprida, bandejas, janela de serviço)
const SC = new THREE.Scene(); SC.background = new THREE.Color('#e8dcc4'); const addC = mkAdd(SC);
SC.add(new THREE.HemisphereLight('#fff4e0', '#7a6650', 1.0)); { const l = new THREE.DirectionalLight('#ffe8c0', 1.8); l.position.set(-3, 5, 4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 20 }); l.shadow.radius = 4; SC.add(l, l.target); }
{ const piso = ctex(512, 512, g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#d9d2c4' : '#b9b0a0'; g.fillRect(x * 64, y * 64, 64, 64); } grain(g, 512, 512, 6000, .06); }, [5, 5]);
  const p = addC(new THREE.PlaneGeometry(14, 14), std('#fff', { map: piso, roughness: .6 }), 0, 0, -2, false, true); p.rotation.x = -Math.PI / 2;
  const az = ctex(512, 512, g => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#5aa6a0'; g.fillRect(0, 300, 512, 30); grain(g, 512, 512, 3000, .05); }, [5, 1]);
  addC(new THREE.PlaneGeometry(14, 3.2), std('#fff', { map: az, roughness: .7 }), 0, 1.6, -4, false, true);
  addC(new THREE.BoxGeometry(2.4, .9, .1), P('#5a4a3a'), -1.8, 1.55, -3.94); addC(new THREE.BoxGeometry(2.6, .1, .5), inox, -1.8, 1.05, -3.7);
  addC(rbox(3.2, .06, .9, .02), P('#c9a06a'), 0, .5, -1.2); for (const x of [-1.4, 1.4]) addC(new THREE.BoxGeometry(.08, .5, .7), P('#5a4a3a'), x, .25, -1.2);
  for (const z of [-.55, -1.85]) addC(rbox(3.0, .05, .32, .02), P('#c9a06a'), 0, .32, z); }
const LANCHES = [-.35, 0, .35].map((x, i) => { const g = new THREE.Group(); g.position.set(x, .535, -1.0 + (i % 2) * .08); SC.add(g);
  const b = new THREE.Mesh(rbox(.32, .02, .24, .008), P(['#d9433a', '#3a7ad9', '#f3b734'][i])); g.add(b); const pao = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), P('#d9a066')); pao.scale.set(1.3, .55, .9); pao.position.set(-.04, .035, 0); g.add(pao);
  const suco = new THREE.Mesh(new THREE.CylinderGeometry(.03, .025, .1, 14), P('#f0a030')); suco.position.set(.1, .06, -.03); g.add(suco); g.userData = { pao, suco }; return g; });
// ---- tabela de basquete que despenca no pátio (SE): poste + tabela + aro; gira em torno da base
const TAB = [2.6, -3.3];
const tabela = new THREE.Group(); tabela.position.set(TAB[0], 0, TAB[1]); SE.add(tabela);
{ const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; tabela.add(o); return o; };
  m(new THREE.CylinderGeometry(.07, .08, 3.1, 12), P('#3a5a8a'), 0, 1.55, 0); m(new THREE.BoxGeometry(.5, .06, .06), P('#3a5a8a'), -.25, 2.95, 0);
  const tb = ctex(256, 180, g => { g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 256, 180); g.strokeStyle = '#d9433a'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 168); g.strokeRect(86, 70, 84, 66); });
  m(new THREE.BoxGeometry(.06, .8, 1.15), new THREE.MeshStandardMaterial({ map: tb, roughness: .5 }), -.52, 3.15, 0);
  const aro = m(new THREE.TorusGeometry(.2, .015, 8, 24), P('#e0602a'), -.78, 2.85, 0); aro.rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, f = m(new THREE.CylinderGeometry(.004, .004, .3, 4), std('#f4f4f4'), -.78 + Math.cos(a) * .18, 2.7, Math.sin(a) * .18); f.rotation.z = Math.cos(a) * .25; }
  m(new THREE.CylinderGeometry(.2, .22, .06, 16), P('#555'), 0, .03, 0); }
const parafuso = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .06, 8), inox); SE.add(parafuso); parafuso.visible = false;
const ondaChao = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.8, .5), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); ondaChao.rotation.x = -Math.PI / 2; ondaChao.visible = false; SE.add(ondaChao);
// ================================================ CÉU de verdade (gradiente + nuvens) e cenário completo nas cenas externas
function ceu(sc, topo = '#4f8fd0', meio = '#9cc9ea', horiz = '#e9f2f4', R = 140) {
  const tx = ctex(2048, 1024, g => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, topo); gr.addColorStop(.38, meio); gr.addColorStop(.5, horiz); gr.addColorStop(1, horiz); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
    for (let k = 0; k < 26; k++) { const x = rnd() * 2048, y = 250 + rnd() * 220, w = 90 + rnd() * 160; for (let i = 0; i < 7; i++) { const r = g.createRadialGradient(x + (i - 3) * w * .22, y - Math.sin(i / 6 * Math.PI) * w * .25, 0, x + (i - 3) * w * .22, y - Math.sin(i / 6 * Math.PI) * w * .25, w * .32);
      r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.7, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(x + (i - 3) * w * .22, y - Math.sin(i / 6 * Math.PI) * w * .25, w * .32, 0, 7); g.fill(); } } });
  const m = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; sc.add(m); sc.background = new THREE.Color(horiz); return m;
}
const ceuSR = ceu(SR), ceuSE = ceu(SE), ceuST = ceu(ST, '#3f86cf', '#8fc3ea', '#e6f1f2');
SR.fog = new THREE.Fog('#dfeaf0', 45, 130); SE.fog = new THREE.Fog('#dfeaf0', 40, 120); ST.fog = new THREE.Fog('#d8e9ef', 35, 120);
// casas do outro lado da rua (fachadas coloridas, janelas, portões), postes com fiação, carro parado, árvores
const fachada = (cor, porta) => ctex(512, 384, g => { g.fillStyle = cor; g.fillRect(0, 0, 512, 384); grain(g, 512, 384, 5000, .07);
  g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 330, 512, 54); for (const x of [40, 300]) { g.fillStyle = '#f4f1ea'; g.fillRect(x - 8, 92, 156, 116); g.fillStyle = '#5a7a9a'; g.fillRect(x, 100, 140, 100); g.strokeStyle = '#f4f1ea'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 70, 100); g.lineTo(x + 70, 200); g.stroke(); }
  g.fillStyle = porta; g.fillRect(205, 210, 90, 174); g.fillStyle = '#d9b25a'; g.beginPath(); g.arc(280, 300, 6, 0, 7); g.fill(); });
{ const cores = ['#e9b96e', '#9fc7a8', '#e5a28c', '#a9c3e0', '#f0dca0', '#d9a3c2', '#c8b89a', '#8fb5b0', '#e7c27a', '#b7d0a0'];
  for (let i = 0; i < 10; i++) { const x = -22 + i * 4.6, h = 2.8 + (i % 3) * .5, g = new THREE.Group(); g.position.set(x, 0, 12.5); SR.add(g);
    const f = new THREE.Mesh(new THREE.BoxGeometry(4.4, h, 3), [P(cores[i]), P(cores[i]), P('#8a4a32'), P(cores[i]), std('#fff', { map: fachada(cores[i], ['#7a4a2a', '#2b3a6a', '#5a8a4a'][i % 3]), roughness: .85 }), P(cores[i])]);
    f.position.y = h / 2; f.rotation.y = Math.PI; f.castShadow = f.receiveShadow = true; g.add(f);
    const tel = new THREE.Mesh(new THREE.CylinderGeometry(0, 3.3, 1.2, 4, 1), P('#a0523a')); tel.rotation.y = Math.PI / 4; tel.scale.set(1, 1, .7); tel.position.y = h + .6; tel.castShadow = true; g.add(tel);
    const muro = new THREE.Mesh(new THREE.BoxGeometry(4.4, .9, .12), P(['#f4f1ea', '#d9cbb0', '#c9b89a'][i % 3])); muro.position.set(0, .45, -1.9); muro.castShadow = true; g.add(muro);
    for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .5, 6), P('#3a3a3a')); b.position.set(-1.6 + k * .14, 1.15, -1.9); g.add(b); } }
  const calc2 = addR(new THREE.PlaneGeometry(50, 2.4), P('#b3aca0', { roughness: .9 }), 0, .12, 10.0, false, true); calc2.rotation.x = -Math.PI / 2; addR(new THREE.BoxGeometry(50, .14, .2), P('#9a948a'), 0, .07, 8.85);
  const asf2 = addR(new THREE.PlaneGeometry(50, 1.2), P('#4c4f55', { roughness: .9 }), 0, .002, 8.4, false, true); asf2.rotation.x = -Math.PI / 2;
  const fios = new THREE.LineBasicMaterial({ color: '#2a2a2a' });
  for (let i = 0; i < 6; i++) { const x = -15 + i * 6.5; addR(new THREE.CylinderGeometry(.09, .12, 7, 8), P('#9a948a'), x, 3.5, 9.4); addR(new THREE.BoxGeometry(1.2, .08, .08), P('#7a746a'), x, 6.6, 9.4);
    if (i < 5) for (const dy of [0, .3]) { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector3(x + 6.5 * u, 6.6 - dy - .45 * Math.sin(Math.PI * u), 9.4)); } SR.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), fios)); } }
  const carro = new THREE.Group(); carro.position.set(-6.5, 0, 7.9); SR.add(carro);
  { const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; carro.add(o); return o; };
    m(rbox(3.8, .7, 1.7, .2), P('#c0392b'), 0, .6, 0); m(rbox(2.0, .6, 1.5, .2), P('#c0392b'), -.2, 1.15, 0); m(new THREE.BoxGeometry(1.9, .45, 1.52), new THREE.MeshStandardMaterial({ color: '#2a3440', roughness: .1, metalness: .3 }), -.2, 1.17, 0);
    for (const [x, z] of [[1.2, .8], [1.2, -.8], [-1.2, .8], [-1.2, -.8]]) { const r = m(new THREE.CylinderGeometry(.33, .33, .22, 18), P('#1a1a1e'), x, .33, z); r.rotation.x = Math.PI / 2; } }
  for (const [x, z] of [[-12, 10.2], [4, 10.3], [13, 10.1]]) { addR(new THREE.CylinderGeometry(.12, .18, 2.6, 10), P('#6a4a2e'), x, 1.3, z); for (let k = 0; k < 4; k++) addR(new THREE.IcosahedronGeometry(.9 + rnd() * .4, 1), P(['#4f8a3a', '#57a347', '#3f7a30'][k % 3]), x + (rnd() - .5) * 1.2, 3.1 + rnd() * .6, z + (rnd() - .5) * 1.2); }
  for (let i = 0; i < 6; i++) { const b = addR(new THREE.BoxGeometry(5 + rnd() * 4, 10 + rnd() * 14, 5), P(['#c9cfd6', '#b9c3cc', '#d9d2c4'][i % 3]), -30 + i * 12, 6, 40 + rnd() * 10, false, false); b.material = b.material.clone(); } }
// escola: segundo andar atrás do muro, telhado, caixa d'água, árvores, banco, bebedouro, lixeira
{ const pr = ctex(1024, 256, g => { g.fillStyle = '#efd9a6'; g.fillRect(0, 0, 1024, 256); for (let x = 40; x < 1024; x += 160) { g.fillStyle = '#8fb7d6'; g.fillRect(x, 60, 110, 140); g.strokeStyle = '#f7f2e6'; g.lineWidth = 10; g.strokeRect(x, 60, 110, 140); } grain(g, 1024, 256, 3000, .06); }, [2, 1]);
  addE(new THREE.BoxGeometry(18, 3.2, 3), std('#fff', { map: pr, roughness: .85 }), 0, 7.6, -11);
  addE(new THREE.BoxGeometry(18.6, .35, 3.6), P('#a0523a'), 0, 9.35, -11); addE(new THREE.CylinderGeometry(1.0, 1.0, 1.4, 16), P('#5a7a9a'), 5, 10.3, -11.2);
  for (const [x, z] of [[-7.5, -7.6], [7.6, -7.8], [-9, -4]]) { addE(new THREE.CylinderGeometry(.14, .2, 3.2, 10), P('#6a4a2e'), x, 1.6, z); for (let k = 0; k < 5; k++) addE(new THREE.IcosahedronGeometry(1.0 + rnd() * .5, 1), P(['#4f8a3a', '#57a347', '#3f7a30'][k % 3]), x + (rnd() - .5) * 1.6, 3.7 + rnd() * .9, z + (rnd() - .5) * 1.6); }
  addE(rbox(1.8, .08, .4, .02), P('#a0723a'), -3.6, .45, -7.9); for (const x of [-4.3, -2.9]) addE(new THREE.BoxGeometry(.08, .45, .35), P('#4a4a4a'), x, .22, -7.9);
  addE(rbox(.5, .9, .4, .04), inox, 3.4, .45, -8.4); addE(new THREE.CylinderGeometry(.22, .2, .7, 16), P('#3a7a4a'), 4.2, .35, -8.3); }
// ================================================ ESCOLA completa: prédio de 2 andares (colunas, varanda, portas, janelas com caixilho e vidro, placa, telhado), mastro com bandeira, mural, bicicletário; cantina mais cheia
function escolaPredio(sc, z, larg = 20) {
  const g = new THREE.Group(); g.position.set(0, 0, z); sc.add(g);
  const m = (geo, mat, x, y, zz, sh = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, zz); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  const par = ctex(512, 512, gg => { gg.fillStyle = '#efd7a0'; gg.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { gg.fillStyle = `rgba(${rnd() > .5 ? '255,250,230' : '150,120,70'},${rnd() * .08})`; gg.fillRect(rnd() * 512, rnd() * 512, 2, 2); } }, [6, 2]);
  const pm = std('#fff', { map: par, roughness: .85 }), azul = P('#3f7fbf'), branco = P('#f6f2e8'), vidro = new THREE.MeshStandardMaterial({ color: '#8fb7d6', roughness: .15, metalness: .2 });
  m(new THREE.BoxGeometry(larg, 7.2, 3.2), pm, 0, 3.6, -1.6);                                                   // volume do prédio
  m(new THREE.BoxGeometry(larg + .4, .5, .4), azul, 0, .25, .05);                                              // rodapé azul
  m(new THREE.BoxGeometry(larg + .2, .22, 1.8), branco, 0, 3.55, .7);                                           // laje da varanda (separa os andares)
  for (let x = -larg / 2 + 1; x <= larg / 2 - 1; x += 3) m(new THREE.CylinderGeometry(.16, .16, 3.45, 14), branco, x, 1.72, 1.45);   // colunas
  m(new THREE.BoxGeometry(larg + .2, .12, 2.0), P('#b9b0a0'), 0, .06, .8, false);                              // piso da varanda
  // térreo: portas e janelas
  for (let x = -larg / 2 + 2.5; x < larg / 2 - 1; x += 3) { const porta = Math.round((x + larg / 2) / 3) % 3 === 1;
    if (porta) { m(new THREE.BoxGeometry(1.1, 2.3, .08), P('#2f5f9a'), x, 1.15, .02); m(new THREE.BoxGeometry(1.25, 2.4, .05), branco, x, 1.2, -.02); m(new THREE.SphereGeometry(.04, 8, 6), inox, x + .38, 1.1, .08); }
    else { m(new THREE.BoxGeometry(1.5, 1.1, .05), branco, x, 1.9, -.02); m(new THREE.BoxGeometry(1.36, .96, .04), vidro, x, 1.9, .02, false); m(new THREE.BoxGeometry(.04, .96, .06), branco, x, 1.9, .03); m(new THREE.BoxGeometry(1.4, .06, .14), branco, x, 1.33, .07); } }
  // 1º andar: janelas em fita com grade
  for (let x = -larg / 2 + 1.5; x < larg / 2 - .5; x += 2.2) { m(new THREE.BoxGeometry(1.7, 1.25, .05), branco, x, 5.25, -.02); m(new THREE.BoxGeometry(1.56, 1.1, .04), vidro, x, 5.25, .02, false);
    for (let k = 1; k < 4; k++) m(new THREE.BoxGeometry(.025, 1.1, .05), P('#3a4a5a'), x - .78 + k * .39, 5.25, .05); m(new THREE.BoxGeometry(1.8, .06, .16), branco, x, 4.6, .08); }
  m(new THREE.BoxGeometry(larg + .2, .9, .25), azul, 0, 3.12, 1.62);                                           // faixa azul da varanda (guarda-corpo)
  // placa com o nome
  const placa = ctex(1024, 160, gg => { gg.fillStyle = '#2f5f9a'; gg.fillRect(0, 0, 1024, 160); gg.fillStyle = '#fff'; gg.font = '800 72px RC'; gg.textAlign = 'center'; gg.fillText('E.E. PROF.ª IRACEMA LOPES', 512, 105); });
  m(new THREE.BoxGeometry(7.2, 1.1, .1), new THREE.MeshStandardMaterial({ map: placa, roughness: .5 }), 0, 6.45, .06);
  // telhado de telha
  const tel = ctex(512, 256, gg => { gg.fillStyle = '#a0523a'; gg.fillRect(0, 0, 512, 256); for (let y = 0; y < 256; y += 16) for (let x = 0; x < 512; x += 24) { gg.fillStyle = `rgba(${(x + y) % 48 ? '90,40,25' : '190,100,70'},.35)`; gg.beginPath(); gg.arc(x + (y % 32 ? 12 : 0), y + 14, 12, Math.PI, 0); gg.fill(); } }, [8, 2]);
  const t1 = m(new THREE.BoxGeometry(larg + 1, .12, 2.6), std('#fff', { map: tel, roughness: .8 }), 0, 7.75, -.4); t1.rotation.x = .38; const t2 = m(new THREE.BoxGeometry(larg + 1, .12, 2.6), std('#fff', { map: tel, roughness: .8 }), 0, 7.75, -2.8); t2.rotation.x = -.38;
  return g;
}
const predioSE = escolaPredio(SE, -8.6, 22), predioSR = escolaPredio(SR, -9.5, 22);
// pátio de dentro da escola visto pelo portão (rua): piso de cimento atrás do muro
{ const p = addR(new THREE.PlaneGeometry(30, 7), P('#a9a398', { roughness: .9 }), 0, .01, -6.3, false, true); p.rotation.x = -Math.PI / 2; }
// mastro com bandeira, mural, bicicletário, mais árvores e lixeiras coloridas no pátio (SE)
{ addE(new THREE.CylinderGeometry(.05, .06, 7, 10), inox, -6.2, 3.5, -6.5); const band = ctex(256, 180, g => { g.fillStyle = '#1f8a3a'; g.fillRect(0, 0, 256, 180); g.fillStyle = '#f3d23a'; g.beginPath(); g.moveTo(128, 18); g.lineTo(238, 90); g.lineTo(128, 162); g.lineTo(18, 90); g.fill(); g.fillStyle = '#1f3f8a'; g.beginPath(); g.arc(128, 90, 44, 0, 7); g.fill(); });
  const bf = addE(new THREE.PlaneGeometry(1.4, 1.0, 12, 4), new THREE.MeshStandardMaterial({ map: band, side: THREE.DoubleSide, roughness: .8 }), -5.5, 6.35, -6.5); SE.userData.bandeira = bf;
  const mural = ctex(1024, 400, g => { g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, 1024, 400); const c = ['#e0457a', '#3a7ad9', '#f3b734', '#5aa63f', '#8a6ad9']; for (let i = 0; i < 9; i++) { g.fillStyle = c[i % 5]; g.beginPath(); g.arc(80 + i * 110, 230 + 60 * Math.sin(i), 70, 0, 7); g.fill(); }
    g.fillStyle = '#2b3a6a'; g.font = '800 64px RC'; g.textAlign = 'center'; g.fillText('APRENDER É CRESCER', 512, 90); });
  const mu = addE(new THREE.PlaneGeometry(6, 2.3), std('#fff', { map: mural, roughness: .8 }), 8.6, 1.4, -4, false, true); mu.rotation.y = -Math.PI / 2;
  addE(new THREE.BoxGeometry(.3, 2.6, 9), P('#e9dcc0'), 8.8, 1.3, -4.2);
  for (let i = 0; i < 5; i++) { addE(new THREE.TorusGeometry(.32, .03, 8, 20), P('#2a2a2e'), -7.8 + i * .45, .35, -2.2).rotation.y = Math.PI / 2; addE(new THREE.TorusGeometry(.32, .03, 8, 20), P('#2a2a2e'), -7.8 + i * .45, .35, -3.2).rotation.y = Math.PI / 2;
    addE(new THREE.BoxGeometry(.04, .04, 1.0), P(['#d9433a', '#3a7ad9', '#5aa63f', '#f3b734', '#8a6ad9'][i]), -7.8 + i * .45, .55, -2.7); }
  for (const [x, c] of [[5.2, '#d9433a'], [5.7, '#3a7ad9'], [6.2, '#f3b734'], [6.7, '#5aa63f']]) addE(new THREE.CylinderGeometry(.22, .2, .7, 14), P(c), x, .35, -7.6);
  for (const [x, z] of [[-9.5, -1], [9.6, -9.5]]) { addE(new THREE.CylinderGeometry(.14, .2, 3.4, 10), P('#6a4a2e'), x, 1.7, z); for (let k = 0; k < 5; k++) addE(new THREE.IcosahedronGeometry(1.0 + rnd() * .5, 1), P(['#4f8a3a', '#57a347', '#3f7a30'][k % 3]), x + (rnd() - .5) * 1.6, 3.9 + rnd() * .9, z + (rnd() - .5) * 1.6); } }
// cantina: balcão com cubas de comida, cardápio, janelas com luz, mais mesas ao fundo
{ for (let i = 0; i < 4; i++) { addC(new THREE.BoxGeometry(.5, .08, .35), inox, -2.7 + i * .6, 1.13, -3.6); addC(new THREE.BoxGeometry(.44, .04, .3), P(['#e8c06a', '#c0623a', '#7ab84a', '#f2efe0'][i]), -2.7 + i * .6, 1.17, -3.6); }
  const card = ctex(512, 360, g => { g.fillStyle = '#20302a'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#f7f2e6'; g.font = '800 44px RC'; g.fillText('CARDÁPIO', 140, 60); g.font = '600 32px RC'; ['ARROZ E FEIJÃO', 'FRANGO ASSADO', 'SALADA', 'SUCO DE LARANJA'].forEach((s, i) => g.fillText('• ' + s, 40, 130 + i * 55)); });
  addC(new THREE.PlaneGeometry(1.3, .9), std('#fff', { map: card }), .6, 2.1, -3.94, false, false);
  for (const x of [2.2, 3.5]) { addC(new THREE.PlaneGeometry(.9, 1.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.7, 1.55) }), x, 2.0, -3.95, false, false); addC(new THREE.BoxGeometry(1.0, .06, .08), P('#f4f1ea'), x, 1.48, -3.92); }
  for (const z of [-3.0]) { addC(rbox(3.2, .06, .9, .02), P('#c9a06a'), 0, .5, z); for (const x of [-1.4, 1.4]) addC(new THREE.BoxGeometry(.08, .5, .7), P('#5a4a3a'), x, .25, z); }
  for (let i = 0; i < 6; i++) addC(rbox(.28, .02, .2, .008), P(['#d9433a', '#3a7ad9', '#f3b734'][i % 3]), -1.2 + i * .48, .53, -3.0); }
// ================================================ personagens: boneco 2D ILUMINADO PELA CENA
// Cada quadro a cena mede a luz que chega no peito do boneco (postes, lâmpadas, lua, luz ambiente) e passa pro shader:
// luz principal com direção (o boneco ganha volume: a borda virada pra luz acende, a de trás escurece), luz ambiente com a cor do lugar,
// contraluz (borda acesa quando a luz vem de trás), névoa da distância e borda macia (sem serrilhado de recorte).
const BONECOS = [];
const fumTex = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(220,215,210,.85)'); r.addColorStop(1, 'rgba(220,215,210,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
function criaBoneco(mod, PXh = 2048) {
  const VB = mod.VB, CWb = Math.round(PXh * VB.w / VB.h);
  const can = document.createElement('canvas'); can.width = CWb; can.height = PXh; const cg = can.getContext('2d');
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: true,
    uniforms: { map: { value: tex }, uAmb: { value: new THREE.Color(.8, .77, .76) }, uKey: { value: new THREE.Color(0, 0, 0) }, uKd: { value: new THREE.Vector3(-.5, .6, .6) },
      uRim: { value: new THREE.Color(0, 0, 0) }, uRd: { value: new THREE.Vector2(-.6, .8) }, uTx: { value: new THREE.Vector2(1 / CWb, 1 / PXh) }, uS: { value: PXh / 2048 },
      uFogC: { value: new THREE.Color(0, 0, 0) }, uFog: { value: 0 }, uBrilho: { value: new THREE.Color(0, 0, 0) }, uVisao: { value: 0 }, uVK: { value: .6 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 uAmb,uKey,uKd,uRim,uFogC,uBrilho; uniform vec2 uRd,uTx; uniform float uS,uFog,uVisao,uVK; varying vec2 vUv;
      float A(vec2 o){ return texture2D(map, vUv + o*uTx*uS).a; }
      void main(){ vec4 c = texture2D(map, vUv); if (c.a < .03) discard;
        vec2 gr = vec2(0.);
        for (int i=0;i<8;i++){ float a=float(i)*.7853982; vec2 d=vec2(cos(a),sin(a)); gr += d*(A(d*10.)*.55 + A(d*28.)*.45); }
        vec3 n = normalize(vec3(-gr*.42, 1.));                                  // normal "inflada" a partir da silhueta
        float dif = clamp((dot(n, normalize(uKd)) + .45) / 1.45, 0., 1.);          // luz principal envolvente (meio-tom macio)
        vec2 l = normalize(uRd + vec2(1e-4)); float e = 0.; for (int i=1;i<=4;i++){ e += 1. - A(l*float(i)*3.5); } e *= .25;
        vec3 col = c.rgb * (uAmb + uKey * dif) + uRim * smoothstep(.05, .75, e) + uBrilho * c.rgb;
        float lum = dot(c.rgb, vec3(.3,.55,.15));                               // visão da Tainá: o corpo vira um "raio-x" verde-água; vermelho forte (sangue) continua
        vec3 vis = vec3(.05,.85,.74) * pow(lum, 1.15) * uVK * (.55 + .6*dif) + uRim * smoothstep(.05,.75,e) + step(.5,c.r)*step(c.g,.32)*c.rgb*1.3;
        col = mix(col, vis, uVisao);
        col = mix(col, uFogC, uFog);
        gl_FragColor = vec4(col, smoothstep(.03, .55, c.a)); }` });
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(VB.w * U, VB.h * U), mat); plano.castShadow = true; plano.layers.enable(1);
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 }); depthMat.blending = THREE.NoBlending;
  plano.customDepthMaterial = depthMat;
  plano.position.set((VB.x + VB.w / 2) * U, -(VB.y + VB.h / 2) * U, 0);
  const grupo = new THREE.Group(); grupo.rotation.order = 'YXZ'; grupo.add(plano); S.add(grupo);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(.8, .34), new THREE.MeshBasicMaterial({ map: ctex(128, 64, g => { const r = g.createRadialGradient(64, 32, 2, 64, 32, 62); r.addColorStop(0, 'rgba(12,8,6,.62)'); r.addColorStop(1, 'rgba(12,8,6,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 64); }), transparent: true, depthWrite: false }));
  ao.rotation.x = -Math.PI / 2; S.add(ao);
  let ult = '';
  const b = { grupo, ao, plano, mat, depthMat, mod, rumo: null, fixo: false, luzMul: 1, respira: true, fase: rnd() * 6,
    async desenha(o) { const k = JSON.stringify(o); if (k === ult) return; ult = k; const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mod.svg({ ...o, fontURL: fontB64 })); await im.decode(); cg.clearRect(0, 0, CWb, PXh); cg.drawImage(im, 0, 0, CWb, PXh); tex.needsUpdate = true; },
    poe(x, y, z, rumo = null) { grupo.visible = ao.visible = true; grupo.position.set(x, y, z); grupo.rotation.set(0, 0, 0); grupo.scale.set(1, 1, 1); ao.position.set(x, y + .02, z + .03); this.rumo = rumo; this.fixo = false; },
    some() { grupo.visible = ao.visible = false; this.rumo = null; } };
  BONECOS.push(b); return b;
}
// --- medição da luz no ponto (mesmas fórmulas de atenuação do three: distância^decaimento com janela no alcance, cone do spot)
const LUZES_CENA = new Map();
const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _w = new THREE.Vector3();
const GANHO_LUZ = 1.0;
function luzNoPonto(cena, p) {
  if (!LUZES_CENA.has(cena)) { const L = []; cena.traverse(o => { if (o.isLight) L.push(o); }); LUZES_CENA.set(cena, { L }); }
  const amb = new THREE.Color(0, 0, 0), dirs = [];
  for (const l of LUZES_CENA.get(cena).L) {
    if (!l.visible || l.intensity <= 0) continue;
    if (l.isHemisphereLight) { amb.add(l.color.clone().lerp(l.groundColor, .4).multiplyScalar(l.intensity * .62)); continue; }
    if (l.isAmbientLight) { amb.add(l.color.clone().multiplyScalar(l.intensity)); continue; }
    let I; l.getWorldPosition(_w);
    if (l.isDirectionalLight) { _d.copy(_w).sub(l.target.position).normalize(); I = l.intensity * .55; }
    else { _d.copy(_w).sub(p); const dist = _d.length(); _d.divideScalar(dist || 1); I = l.intensity / Math.max(Math.pow(dist, l.decay), .01);
      if (l.distance > 0) I *= Math.pow(THREE.MathUtils.clamp(1 - Math.pow(dist / l.distance, 4), 0, 1), 2);
      if (l.isSpotLight) { _v.copy(l.target.position).sub(_w).normalize(); const cs = -_d.dot(_v), c0 = Math.cos(l.angle), c1 = Math.cos(l.angle * (1 - l.penumbra)); I *= THREE.MathUtils.smoothstep(cs, c0, c1); }
      I *= .32; }
    if (I > 1e-4) dirs.push({ L: _d.clone(), c: l.color.clone().multiplyScalar(I), I });
  }
  return { amb, dirs };
}
// aplica a luz medida no boneco (cam: câmera do plano). extra: { min, mul, rim } por plano
function iluminaBoneco(b, cena, cam, extra = {}) {
  const P = b.grupo.position, peito = new THREE.Vector3(P.x, P.y + 1.15, P.z), { amb, dirs } = luzNoPonto(cena, peito);
  const toCam = cam.position.clone().sub(peito).normalize(), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
  const key = new THREE.Color(0, 0, 0), kd = new THREE.Vector3(), rim = new THREE.Color(0, 0, 0), rd = new THREE.Vector2(); let kI = 0, rI = 0;
  for (const d of dirs) { const fr = d.L.dot(toCam);                     // >0 luz do lado da câmera, <0 luz por trás
    const sx = d.L.dot(right), sy = d.L.dot(up), w = d.I;
    if (fr > -.25) { key.add(d.c.clone().multiplyScalar(Math.min(1, fr + .6))); kd.add(new THREE.Vector3(sx, sy, Math.max(.15, fr)).multiplyScalar(w)); kI += w; }
    if (fr < .3) { const k = Math.min(1, .3 - fr); rim.add(d.c.clone().multiplyScalar(k)); rd.add(new THREE.Vector2(sx, sy).multiplyScalar(w * k)); rI += w * k; }
    amb.add(d.c.clone().multiplyScalar(.18)); }
  const g = GANHO_LUZ * b.luzMul * (extra.mul ?? 1), u = b.mat.uniforms;
  u.uAmb.value.copy(amb).multiplyScalar(g * .9); if (extra.min) { u.uAmb.value.r = Math.max(u.uAmb.value.r, extra.min[0]); u.uAmb.value.g = Math.max(u.uAmb.value.g, extra.min[1]); u.uAmb.value.b = Math.max(u.uAmb.value.b, extra.min[2]); }
  u.uKey.value.copy(key).multiplyScalar(g * .95); if (kI > 0) u.uKd.value.copy(kd.normalize()); else u.uKd.value.set(0, .5, .8);
  u.uRim.value.copy(rim).multiplyScalar(g * .7 * (extra.rim ?? 1)); if (rI > 0) u.uRd.value.copy(rd.normalize());
  // limita pra não estourar (o tone mapping cuida do resto) e névoa
  for (const c of [u.uAmb.value, u.uKey.value]) { const m = Math.max(c.r, c.g, c.b); if (m > 1.25) c.multiplyScalar(1.25 / m); }
  { const m = Math.max(u.uRim.value.r, u.uRim.value.g, u.uRim.value.b); if (m > 1.4) u.uRim.value.multiplyScalar(1.4 / m); }
  const f = cena.fog; if (f && f.isFog) { const dist = cam.position.distanceTo(peito); u.uFog.value = THREE.MathUtils.clamp((dist - f.near) / (f.far - f.near), 0, 1); u.uFogC.value.copy(f.color); } else u.uFog.value = 0;
  u.uBrilho.value.setRGB(0, 0, 0); u.uVisao.value = extra.visao || 0; u.uVK.value = extra.vk ?? .6;
}
// posição da mão no mundo (usa a geometria do SVG, já com a vista e a rotação do boneco)
function naMao(b, pose, lado, off = [.02, .07, .1]) {
  const p = RAFA.pulso(pose, lado > 0 ? 1 : -1), v = new THREE.Vector3(p[0] * U + off[0], -p[1] * U + off[1], off[2]);
  b.grupo.updateMatrixWorld(true); return b.grupo.localToWorld(v);
}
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

// grade: "visão da Tainá" (tira a cor, menos o verde-água dos pulsos e o vermelho forte) e "arquivo" (sépia, granulado grosso, tremida de projetor)
grade.uniforms.sentido = { value: 0 }; grade.uniforms.sepia = { value: 0 }; grade.uniforms.escuro = { value: 0 }; grade.uniforms.chiado = { value: 0 }; grade.uniforms.cinza = { value: 0 };
grade.material.fragmentShader = grade.material.fragmentShader.replace('uniform float time;', 'uniform float time, sentido, sepia, escuro, chiado, cinza;')
  .replace('void main(){ vec2 d=vUv-.5;', 'void main(){ vec2 uv=vUv+vec2((r(vec2(floor(vUv.y*150.),floor(time*24.)))-.5)*.03*chiado*chiado,0.); vec2 d=uv-.5;')
  .replace('texture2D(tDiffuse,vUv+d*ab).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d*ab).b', 'texture2D(tDiffuse,uv+d*ab).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-d*ab).b')
  .replace('vec2 v=d; v.x*=.62;',
  `float tl=smoothstep(.12,.45,(c.g+c.b)*.5-c.r) + smoothstep(.25,.6,c.r-c.g)*step(.5,c.r); vec3 cinza=vec3(dot(c,vec3(.3,.5,.2)))*vec3(.5,.62,.68)*1.2+vec3(.02,.035,.04); c=mix(c, mix(cinza*(1.-escuro*.85), c, clamp(tl,0.,1.)), sentido);
      float sl=dot(c,vec3(.3,.55,.15)); vec3 sp=vec3(sl)*vec3(1.12,.95,.72)+vec3(.04,.02,0.); sp*=.92+.08*r(vec2(floor(time*24.),1.)); c=mix(c, sp, sepia);
      c+=(r(floor(vUv*vec2(360.,640.))+fract(time*3.7))-.5)*.09*sepia;
      float st=r(floor(vUv*vec2(270.,480.))+vec2(floor(time*30.)*1.7,floor(time*30.)*.31)); float ln=.65+.35*step(.5,fract(vUv.y*220.-time*30.));
      c=mix(c, c*.35+vec3(.1,.95,.85)*st*ln*.62, chiado);
      c=mix(c, vec3(dot(c,vec3(.3,.55,.15)))*vec3(.92,.96,1.0), cinza);
      vec2 v=d; v.x*=.62;`);
grade.material.uniforms = grade.uniforms; grade.material.needsUpdate = true;
const ESC_DIN = [];   // sprites e fitas que trocam de cena (ficam fora da passada de profundidade)
// profundidade de campo sem "retângulo": na passada de profundidade os bonecos entram recortados pelo alfa, e sprites/brilhos ficam de fora
{ const orig = bokeh.render.bind(bokeh), escondidos = new Map();
  bokeh.render = function (renderer, writeBuffer, readBuffer) {
    const cena = this.scene; let lista = escondidos.get(cena);
    if (!lista) { lista = []; cena.traverse(o => { if (o.isSprite || o.isLine || o.isPoints || (o.isMesh && o.material && !Array.isArray(o.material) && o.material.transparent && !o.material.depthWrite)) lista.push(o); }); escondidos.set(cena, lista); }
    lista = [...new Set(lista.concat(BONECOS.map(b => b.plano), ESC_DIN))];
    const vis = lista.map(o => o.visible); lista.forEach(o => o.visible = false);
    // 1) profundidade da cena sem os bonecos
    this.scene.overrideMaterial = this.materialDepth; renderer.getClearColor(this._oldClearColor); const oa = renderer.getClearAlpha(), oac = renderer.autoClear; renderer.autoClear = false;
    renderer.setClearColor(0xffffff); renderer.setClearAlpha(1.0); renderer.setRenderTarget(this.renderTargetDepth); renderer.clear(); renderer.render(cena, this.camera); this.scene.overrideMaterial = null;
    lista.forEach((o, i) => o.visible = vis[i]);
    // 2) bonecos com o próprio material de profundidade (alfa recortado), só a camada 1
    const bg = cena.background, fog = cena.fog, ms = []; cena.background = null; cena.fog = null;
    for (const b of BONECOS) if (b.plano.visible && b.grupo.visible) { ms.push([b.plano, b.plano.material]); b.plano.material = b.depthMat; }
    const mask = this.camera.layers.mask; this.camera.layers.set(1); renderer.render(cena, this.camera); this.camera.layers.mask = mask;
    ms.forEach(([p, m]) => p.material = m); cena.background = bg; cena.fog = fog;
    // 3) composição do desfoque
    this.uniforms.tColor.value = readBuffer.texture; this.uniforms.nearClip.value = this.camera.near; this.uniforms.farClip.value = this.camera.far;
    if (this.renderToScreen) { renderer.setRenderTarget(null); this.fsQuad.render(renderer); } else { renderer.setRenderTarget(writeBuffer); renderer.clear(); this.fsQuad.render(renderer); }
    renderer.setClearColor(this._oldClearColor); renderer.setClearAlpha(oa); renderer.autoClear = oac; void orig; };
}
// ================================================ planos (tempo = tempo da narração)
const TEMPOS = await fetch('../audio/a3ep1/tempos.json').then(r => r.json());
const LEG = TEMPOS.legenda;
const cap = document.getElementById('cap'), labs = document.getElementById('labs'), titulo = document.getElementById('titulo');
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const back = x => { const c1 = 1.7; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lin = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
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
let ANEL = 1;
// pulsos da visão: um por pessoa + "mil corações" (extras espalhados pelas plataformas)
const pulsoTex = ctex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(110,255,230,1)'); r.addColorStop(.25, 'rgba(40,220,200,.9)'); r.addColorStop(.6, 'rgba(40,180,170,.25)'); r.addColorStop(1, 'rgba(40,180,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const anelTex = ctex(128, 128, g => { g.strokeStyle = 'rgba(140,255,235,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); });
const mkS = (tex, c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: c, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.renderOrder = 10; s.visible = false; S.add(s); return s; };
const PUL = [...Array(40)].map(() => ({ p: mkS(pulsoTex, new THREE.Color(.12, 1.0, .85)), a: mkS(anelTex, new THREE.Color(.12, .95, .85)) }));
const VEIAS = [...Array(40 * 14)].map(() => mkS(glowTex, new THREE.Color(.15, 1.0, .85)));
// rótulos 3D: um pulso por pessoa (b = boneco, pose resolvida, bpm)
let iPul = 0, iVeia = 0;
function pulsar(t, b, pose, bpm, k, ph = 0, comBraco = true, cor = null) {
  if (k <= .02 || !b.grupo.visible || iPul >= PUL.length) return; const P = PUL[iPul++], c = b.grupo.position, f = ((t * bpm / 60 + ph) % 1 + 1) % 1, bate = Math.exp(-f * 7);
  const y = (pose && pose.sentado) ? .8 : 1.08; P.p.visible = P.a.visible = true; P.p.position.set(c.x, c.y + y, c.z); P.a.position.copy(P.p.position);
  P.p.scale.setScalar((.26 + .26 * bate) * k * Math.sqrt(ANEL)); P.p.material.opacity = .45 + .55 * bate; P.a.scale.setScalar((.2 + f * .9) * k * ANEL); P.a.material.opacity = (1 - f) * .8 * k;
  P.p.material.color.copy(cor || new THREE.Color(.12, 1.0, .85)); P.a.material.color.copy(cor || new THREE.Color(.12, .95, .85));
  if (!comBraco || !pose) return;
  for (const sd of [-1, 1]) { const mao = naMao(b, pose, sd, [0, .03, .02]), ry = b.grupo.rotation.y, om = new THREE.Vector3(c.x + Math.cos(ry) * sd * .15, c.y + 1.2, c.z - Math.sin(ry) * sd * .15);
    for (let i = 0; i < 7 && iVeia < VEIAS.length; i++) { const s = VEIAS[iVeia++], u = ((i / 7 + t * bpm / 60 * .9 + ph) % 1); s.visible = true; s.position.lerpVectors(om, mao, u); s.scale.setScalar(.045 * k * (1 - .4 * u)); s.material.opacity = (.35 + .65 * bate) * (1 - u * .5); } }
}
// ---------------- elenco
const KAUA = { cabelo: 'curto', tufos: true, semShort: true, traje: 'moletom', calca: true, paleta: { pele: '#8d5a3b', peleSh: '#734429', peleLn: '#4a2a18', peleLt: '#a86c48', cab: '#1e1410', cabLn: '#050302', cabHi: '#4a3628', cam: '#5aa63f', camSh: '#468a30', camLn: '#1f4a18', cordao: '#f2f2ee', ber: '#3a3e48', berSh: '#2a2d35', berLn: '#14161a', sapato: '#f07a2a' } };
const KAUA_M = { ...KAUA, mochila: '#2f4a7a' };
const kaua = criaBoneco(PESSOA, 2048);
const PELES = [['#f0c4a0', '#d6a17c', '#9a6648'], ['#8d5a3b', '#734429', '#4a2a18'], ['#c98f6a', '#a8714f', '#6e4530'], ['#5e3a26', '#4a2c1c', '#2a160c'], ['#e6b089', '#c78e66', '#94603e'], ['#b97a4f', '#95603b', '#6a3f22'], ['#f3d0b4', '#dcae8e', '#a87a5a']];
const unif = (i, cab, ex = {}) => { const p = PELES[i % 7]; return { cabelo: cab, calca: true, cilios: cab === 'liso' || cab === 'coque', ...ex, paleta: { pele: p[0], peleSh: p[1], peleLn: p[2], cab: '#1e1410', cabLn: '#050302', cam: '#f4f4f1', camSh: '#d6d8da', camLn: '#7a7e84', ber: '#24324f', berSh: '#1a253c', berLn: '#0c1220', sapato: '#2a2a2e', ...(ex.paleta || {}) } }; };
const valentao = criaBoneco(PESSOA, 1600), menina = criaBoneco(PESSOA, 1600), filmador = criaBoneco(PESSOA, 1400);
const VAL = unif(5, 'bone', { paleta: { cab: '#c0392b', cabLn: '#5a1a12', cam: '#d9433a', camSh: '#b02f28', camLn: '#5a1a12' } });
const MEN = unif(6, 'liso', { paleta: { cab: '#5a3a22', cabLn: '#1a0e06' } });
const FIL = unif(2, 'crespo');
const ALUNOS = [[-1.6, -1.6, 'liso'], [-2.2, -3.8, 'crespo'], [2.3, -1.6, 'coque'], [-.9, -5.4, 'curto'], [1.1, -5.8, 'liso']].map(([x, z, c], i) => { const b = criaBoneco(PESSOA, 900); SE.add(b.grupo, b.ao); return { b, x, z, o: unif(i + 1, c) }; });
const COLEGAS = [[-.75, -1.95, 'coque'], [.8, -1.9, 'curto'], [.95, -.55, 'liso']].map(([x, z, c], i) => { const b = criaBoneco(PESSOA, 1100); SC.add(b.grupo, b.ao); return { b, x, z, o: unif(i + 3, c) }; });
const EXTRAS_SE = [[-4.2, -7.2, 'liso', 0], [-3.4, -7.4, 'curto', 2.6], [3.8, -6.8, 'coque', 3.5], [4.5, -6.6, 'crespo', -2.6], [-5.6, -4.6, 'curto', 1.2], [6.4, -3.0, 'liso', -1.4], [-6.6, -1.8, 'crespo', .6]].map(([x, z, c, r], i) => {
  const b = criaBoneco(PESSOA, 700); SE.add(b.grupo, b.ao); const p = PELES[(i + 3) % 7];
  return { b, x, z, r, o: { cabelo: c, calca: true, cilios: c === 'liso' || c === 'coque', paleta: { pele: p[0], peleSh: p[1], peleLn: p[2], cab: '#1e1410', cabLn: '#050302', cam: '#f4f4f1', camSh: '#d6d8da', camLn: '#7a7e84', ber: '#24324f', berSh: '#1a253c', berLn: '#0c1220', sapato: '#2a2a2e' } } }; });
const EXTRAS_SC = [[-1.0, -3.4, 'liso'], [-.2, -3.45, 'crespo'], [.7, -3.4, 'curto'], [1.3, -2.6, 'coque']].map(([x, z, c], i) => {
  const b = criaBoneco(PESSOA, 700); SC.add(b.grupo, b.ao); const p = PELES[(i + 1) % 7];
  return { b, x, z, o: { cabelo: c, calca: true, paleta: { pele: p[0], peleSh: p[1], peleLn: p[2], cab: '#1e1410', cabLn: '#050302', cam: '#f4f4f1', camSh: '#d6d8da', camLn: '#7a7e84', ber: '#24324f', berSh: '#1a253c', berLn: '#0c1220', sapato: '#2a2a2e' } } }; });
// ---------------- acabamento ilustrado (textura pintada + contorno) nos objetos sem textura
{ const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .26 }); const cache = {};
  for (const sc of [S, SG, ST, SR, SC, SE]) sc.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'BufferGeometry' || m.geometry.type === 'CircleGeometry' || m.geometry.type === 'RingGeometry' || m.layers.isEnabled(1)) return;
    m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) > 9.5) return;
    if (m.material.isMeshStandardMaterial && !m.material.map && !m.material.transparent && m.material.metalness < .2 && m.material.roughness > .3) { const hx = '#' + m.material.color.getHexString(); cache[hx] = cache[hx] || pint(hx); m.material = m.material.clone(); m.material.map = cache[hx]; m.material.color.set('#fff'); }
    if (!m.material.transparent && !['SphereGeometry', 'TubeGeometry', 'TorusGeometry', 'IcosahedronGeometry', 'ConeGeometry'].includes(m.geometry.type) && Math.max(s.x, s.y, s.z) < 6 && Math.max(s.x, s.y, s.z) > .08) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat)); }); }
function ambiente(qual) {
  const bloom = composer.passes[2]; bloom.threshold = 1.8; bloom.strength = .26;
  renderer.toneMappingExposure = { quarto: .95, feijao: .78, campo: 1.0, rua: .92, escola: .9, cantina: .95 }[qual] ?? 1;
}
const B = txt => { const v = TEMPOS.blocos[txt]; if (v === undefined) throw new Error('bloco? ' + txt); return v; };
const FALA = n => TEMPOS.falas[n];
const fala = (t, n) => { const f = FALA(n); return t > f[0] - .05 && t < f[1] + .05 && f[2].some(([w, a, b]) => t >= a && t <= b + .02); };
const bocaFala = (t, n) => fala(t, n) ? ((t * 7.5) % 1 < .5 ? 'O' : 'leve') : undefined;
const PW = (n, i) => FALA(n)[2][i][1];
const PALDEPOIS = (w, t0) => { const p = TEMPOS.palavras.find(x => x[1] >= t0 && x[0].toLowerCase().startsWith(w.toLowerCase())); if (!p) throw new Error('palavra? ' + w); return p[1]; };
ESC_DIN_PEND.forEach(s => ESC_DIN.push(s)); poeira.forEach(s => ESC_DIN.push(s)); VERDES.forEach(s => ESC_DIN.push(s)); ESC_DIN.push(pulsoFeijao);
const em = (b, sc) => { if (b.grupo.parent !== sc) sc.add(b.grupo, b.ao); };
// brilho verde em volta de um ponto (mãos)
function brilhoVerde(sc, c, k, t, raio = .18) { VERDES.forEach((s, i) => { if (s.parent !== sc) sc.add(s); const d = s.userData, f = (t * .6 * d.v + d.r) % 1; s.visible = k > .02; s.position.set(c.x + Math.cos(d.a + t * 1.5) * raio * (.4 + f), c.y + (f - .3) * raio * 2, c.z + Math.sin(d.a + t * 1.5) * raio * (.4 + f)); s.scale.setScalar((.03 + .03 * (1 - f)) * k); s.material.opacity = k * (1 - f); }); }
// ================================================ PLANOS
const videoUI = document.getElementById('video'), videoViews = document.getElementById('views');
const _m4 = new THREE.Matrix4();
function poeManga(pos, camPos, girar = 0) {          // mangá aberto "na cara": contracapa pra câmera, lombada na vertical
  const y = new THREE.Vector3(...camPos).sub(pos).normalize(), z0 = new THREE.Vector3(0, 1, 0), x = new THREE.Vector3().crossVectors(y, z0).normalize(), z = new THREE.Vector3().crossVectors(x, y);
  _m4.makeBasis(x, y, z); manga.quaternion.setFromRotationMatrix(_m4); manga.rotateY(girar); manga.rotateX(.3); manga.position.copy(pos); manga.scale.setScalar(1.75);
}
const KX = CAD[0], KZ = CAD[1] + .02;
const JANP = [-.55, 1.7];
function deitado(t, poses) {                                  // deitado de barriga pra cima na cama, cabeça no travesseiro, mangá aberto na cara, coberta nas pernas
  kaua.poe(-1.85, .55, -.3, null); kaua.fixo = true; kaua.respira = true; kaua.grupo.rotation.set(-Math.PI / 2, 0, .04); kaua.ao.visible = false;
  poses.kaua = { ...KAUA, expr: 'dormindo', boca: 'O', bracos: [[16, 4], [40, -100]], maos: [false, false], inclina: 8, vista: 'frente' };
  coberta.position.set(-1.85, .585, -.55); coberta.rotation.set(0, 0, 0);
  manga.visible = true; manga.rotation.set(0, Math.PI / 2, 0); manga.position.set(-1.85, .62 + .006 * Math.sin(t * 2.3), -1.72); manga.scale.setScalar(2.1);
  celular.position.set(-1.45, .47, -1.35); celular.rotation.set(0, .3, 0);
}
function poeTenis(par, sc, x, y, z, ry, abre = .12) {      // dois tênis 3D (esq./dir.) no lugar dos pés, bico apontando pra ry
  par.forEach((tn, i) => { if (tn.parent !== sc) sc.add(tn); tn.visible = true; const sd = i ? 1 : -1; tn.position.set(x + Math.cos(ry) * sd * .085, y, z - Math.sin(ry) * sd * .085); tn.rotation.set(0, ry + sd * abre, 0); });
}
function lacoPontos(tn, kl, t, kr, onda) {           // cadarço no tênis: solto no chão (kl=0, cabeça podendo levantar kr) → laço em cima do peito do pé (kl=1)
  const P = [], N = 16; tn.updateMatrixWorld(true);
  for (let i = 0; i < N; i++) { const u = i / (N - 1);
    const solto = new THREE.Vector3(.02 + .26 * u, .1 * Math.pow(1 - u, 2) + .007, .03 + .16 * u + .035 * Math.sin(u * 9 + t * 5 * onda) * onda);
    if (u > .7) solto.y += .085 * kr * THREE.MathUtils.smoothstep(u, .7, 1), solto.x -= .05 * kr * THREE.MathUtils.smoothstep(u, .7, 1);
    let laco; if (u < .45) { const a = u / .45 * Math.PI * 2; laco = new THREE.Vector3(-.036 * (1 - Math.cos(a)) * .9, .13 + .022 * Math.sin(a), .045); }
    else if (u < .9) { const a = (u - .45) / .45 * Math.PI * 2; laco = new THREE.Vector3(.036 * (1 - Math.cos(a)) * .9, .13 + .022 * Math.sin(a), .045); }
    else laco = new THREE.Vector3(0, .13 + .07 * (u - .9) / .1, .05 + .025 * (u - .9) / .1);
    const p = solto.lerp(laco, kl); P.push(tn.localToWorld(p)); }
  return P;
}
function extrasSE(t, kv = 0) {                        // alunos no fundo do pátio: conversando, mexendo os braços; com susto quando a árvore brota
  EXTRAS_SE.forEach((e, i) => { em(e.b, SE); const a = kv > .1 ? .3 * eOut(lin(kv, .1, .5)) : 0; e.b.poe(e.x - Math.sign(e.x) * 0 + Math.sign(e.x) * a, 0, e.z - a * .5, kv > .1 ? Math.atan2(-e.x, -(e.z + 3)) : e.r);
    const fala = Math.sin(t * (3 + i * .4) + i) > .2; e.pose = { ...e.o, expr: kv > .1 ? 'susto' : i % 3 ? 'sorriso' : 'neutro', boca: kv > .1 ? 'O' : fala ? 'O' : 'leve', bracos: kv > .1 ? [[40, -100], [40, -100]] : [[8 + 6 * Math.sin(t * 1.3 + i), -10], [20 + 25 * Math.max(0, Math.sin(t * 2 + i)), -40 * Math.max(0, Math.sin(t * 2 + i))]], maos: [kv > .1, kv > .1] }; });
}
function extrasSC(t) { EXTRAS_SC.forEach((e, i) => { em(e.b, SC); e.b.poe(e.x, -.165, e.z, i % 2 ? 0 : Math.PI); e.b.frente = .1; e.pose = sentado({ ...e.o, expr: i % 2 ? 'sorriso' : 'neutro', boca: Math.sin(t * 4 + i) > .3 ? 'O' : 'leve', bracos: [[20, -100 + 30 * Math.sin(t * 3 + i)], [8, -32]] }); }); }
function poeBaguncado() { cadG.position.set(1.75, 0, .35); cadG.rotation.set(0, .8, 0); coberta.position.set(-1.3, .22, -.9); coberta.rotation.set(.1, .3, -.5); manga.visible = true; manga.position.set(-1.0, .02, .45); manga.rotation.set(0, .7, 0); manga.scale.setScalar(1.75); celular.position.set(-1.45, .47, -1.35); }
function lacoPts(k, t, base, lado = 1) {             // cadarço: solto no chão (k=0) → laço em cima do tênis (k=1), com ondinha de cobra
  const P = [];
  for (let i = 0; i < 14; i++) { const u = i / 13;
    const solto = new THREE.Vector3(base.x + lado * (.02 + u * .22), .006, base.z + .05 + .06 * Math.sin(u * 7 + t * 6) * (1 - k));
    const a = u * Math.PI * 2.2, laco = new THREE.Vector3(base.x + Math.cos(a) * .035 * (u < .5 ? 1 : -1) + lado * .005, .05 + Math.sin(a) * .025 + u * .01, base.z + .045);
    P.push(solto.lerp(laco, k)); }
  return P;
}
window.renderFrame = async (t) => {
  let cp, lk, fov = 40, ap = .05, shake = 0, flash = 0, cena = S, foco = null, rola = 0, sentido = 0, sepia = 0, escuro = 0, chiado = 0, cinza = 0, flashCor = '#fff8ea';
  const ROT = [], poses = {}, depois = [], posCam = [], luzX = new Map(); ANEL = 1;
  iPul = 0; iVeia = 0; PUL.forEach(p => { p.p.visible = p.a.visible = false; }); VEIAS.forEach(s => s.visible = false);
  titulo.style.opacity = 0; videoUI.style.opacity = 0; VERDES.forEach(s => { s.visible = false; s.material.color.setRGB(.5, 1.6, .5); s.material.map = s.userData.map0; });
  for (const b of BONECOS) { b.some(); b.frente = 0; b.respira = true; b.fixo = false; b.grupo.rotation.set(0, 0, 0); }
  manga.visible = true; passaro.visible = false; borracha.visible = true; cobraCab.visible = false; if (cadarcoMesh) cadarcoMesh.visible = false; PASS.g.visible = false; COBRA.g.visible = false; TENIS_K.concat([TENIS_V]).forEach(t => t.visible = false); poeira.forEach(s => s.visible = false); borracha.position.set(...BORR); borracha.rotation.set(0, 0, 0); borracha.scale.set(1, 1, 1);
  cadG.position.set(CAD[0], 0, CAD[1]); cadG.rotation.set(0, 0, 0); despert.position.y = .645; relogio('07:40', true);
  tabela.rotation.set(0, 0, 0); parafuso.visible = false; ondaChao.visible = false; cresceArvore(0, t); fumaca.forEach(s => s.visible = false);
  van.userData.lanternas.forEach(l => l.material.color.setRGB(.5, .1, .1)); van.position.y = 0; van.userData.janela.position.y = 1.55;
  PART_CO2.concat(PART_AGUA, RAIOS).forEach(p => p.visible = false); ST.background.set('#a9d3ef'); solST.intensity = 2.0;
  brotoR.scale.setScalar(.001); broto.scale.setScalar(.001); gota.visible = false; pulsoFeijao.visible = false; LANCHES.forEach(l => l.userData.pao.scale.set(1.3, .55, .9));
  const vK = p => poses.kaua = p;

  if (t < FALA('mae1')[0] - .05) {                            // 1. GANCHO: deitado na cama, de boca aberta, com o mangá aberto na cara; o celular do lado: última leitura 04:12
    ambiente('quarto'); em(kaua, S); deitado(t, poses);
    if (t < B('QUATRO E DOZE…') - .1 || t > B('COM O MANGÁ NA CARA.')) { const k = lin(t, 0, FALA('mae1')[0]); cp = L3([-1.6, 2.75, .55], [-1.68, 2.3, .15], ease(k)); lk = [-1.85, .5, -1.3]; fov = 40; ap = .05; foco = new THREE.Vector3(-1.85, .55, -1.5); }
    else { const c = celular.position; cp = [c.x + .14, c.y + .34, c.z + .16]; lk = [c.x, c.y, c.z]; fov = 36; ap = .14; foco = c.clone(); }
    if (t > 1.0) ROT.push(['zz', 'zzz…', [-1.55, 1.0, -1.85], lin(t, 1, 1.4) * (1 - lin(t, B('QUATRO E DOZE…') - .3, B('QUATRO E DOZE…') - .1)) + lin(t, B('COM O MANGÁ NA CARA.'), B('COM O MANGÁ NA CARA.') + .3) * (1 - lin(t, FALA('mae1')[0] - .3, FALA('mae1')[0]))]);
  } else if (t < B('FAZ UM MÊS')) {                         // 2. "KAUÃ! SETE E QUARENTA!": senta num pulo, o mangá voa; o despertador; ele cai da cama
    ambiente('quarto'); em(kaua, S); const tj = PW('mae1', 0), tc = PW('mae1', 1) - .1;
    if (t < tj) { deitado(t, poses); cp = [-1.68, 2.3, .15]; lk = [-1.85, .5, -1.3]; fov = 40; ap = .05; }
    else if (t < tc) {                                       // senta num pulo (antecipação + passa do ponto + assenta), o mangá voa girando
      const kj = lin(t, tj, tj + .35), pulo = back(kj);
      kaua.poe(-1.85, -.05 + .14 * Math.sin(Math.PI * Math.min(1, kj * 1.2)), -1.6, 0); vK(sentado({ ...KAUA, expr: 'susto', bracos: [[120 - 30 * pulo, -40], [130 - 30 * pulo, -50]], maos: [true, true], inclina: -4 * (1 - kj) }));
      coberta.position.set(-1.85, .62 + .05 * Math.sin(Math.PI * kj), -1.15); coberta.rotation.x = -.08 * kj;
      const km = lin(t, tj, tc + .2), mp = new THREE.Vector3(-1.85 + .5 * km, .62 + 1.3 * Math.sin(Math.PI * km), -1.6 + .7 * km);
      posCam.push(() => poeManga(mp, cp, km * 11));
      cp = [-1.45, 1.3, .7]; lk = [-1.8, 1.1, -1.5]; fov = 42; ap = .05; foco = new THREE.Vector3(-1.85, 1.2, -1.6); shake = .006 * (1 - kj);
      ROT.push(['grito', 'KAUÃ!', [-.9, 2.05, -1.5], lin(t, tj, tj + .1)]);
    } else if (t < tc + 1.0) {                               // o despertador piscando 07:40, tremendo
      relogio('07:40', Math.sin(t * 14) > -.75); despert.position.y = .645 + .006 * Math.abs(Math.sin(t * 60)); manga.visible = false;
      const d = despert.position; cp = [d.x + .12, d.y + .2, d.z + .42]; lk = [d.x, d.y + .05, d.z]; fov = 36; ap = .16; foco = d.clone(); shake = .002;
      ROT.push(['trim', 'trrrim!', [d.x + .02, d.y + .15, d.z], 1]);
    } else {                                                 // embolado na coberta, caiu sentado no chão do lado da cama
      const kq = lin(t, tc + 1.0, tc + 1.25);
      kaua.poe(-1.05, -.43, -1.0, Math.PI / 2); vK({ ...KAUA, sentado: true, pernas: [[90, 0], [84, 6]], vista: 'lado', vd: 1, expr: 'medo', bracos: [[30, 20], [20, 30]], maos: [true, true], inclina: -6 });
      coberta.position.set(-1.3, .22, -.9); coberta.rotation.set(.1, .3, -.5);
      manga.position.set(-.55, .02, -.35); manga.rotation.set(0, .7, 0); manga.scale.setScalar(1.75);
      if (kq < 1) shake = .008 * (1 - kq);
      cp = [.35, 1.15, 1.25]; lk = [-1.1, .68, -1.0]; fov = 42; ap = .05; foco = new THREE.Vector3(-1.05, .6, -1.0);
      ROT.push(['tum0', 'tum!', [-.8, 1.25, -1.0], lin(t, tc + 1.0, tc + 1.1) * (1 - lin(t, tc + 1.6, tc + 1.8))]);
    }
  } else if (t < B('O CADARÇO VIROU')) {                     // 3. faz um mês: as mãos brilham verde (tudo que ele toca pode ganhar vida)
    ambiente('quarto'); em(kaua, S); poeBaguncado();
    const kb = lin(t, B('DESDE ENTÃO,'), B('PODE GANHAR VIDA.') + .3);
    kaua.poe(-.55, 0, -.15, .1); vK({ ...KAUA, expr: t > B('PODE GANHAR VIDA.') ? 'convencido' : 'focado', bracos: [[26, -150], [26, -150]], maos: [true, true], olhar: -.2 });
    depois.push(() => { const a = naMao(kaua, poses.kaua, -1), b = naMao(kaua, poses.kaua, 1); brilhoVerde(S, a.lerp(b, .5), .7 + .6 * kb, t, .16 + .1 * kb); });
    const k = lin(t, B('FAZ UM MÊS'), B('O CADARÇO VIROU')); cp = L3([.05, 1.55, 1.85], [-.05, 1.48, 1.55], ease(k)); lk = [-.55, 1.3, -.15]; fov = 40; ap = .08; foco = new THREE.Vector3(-.55, 1.3, -.15);
  } else if (t < B('A BORRACHA VIROU')) {                     // 4. o cadarço vira cobrinha (brilha → engrossa e ganha escamas → a cabeça nasce, levanta e olha) e se amarra sozinho num laço
    ambiente('quarto'); poeBaguncado();
    const tA = B('COBRINHA') - .25, tS = B('E SE AMARROU SOZINHO.'), tF = B('A BORRACHA VIROU') - .35;
    const kc = eOut(lin(t, tA, tA + .45)), kh = back(lin(t, tA + .25, tA + .7)), kr = ease(lin(t, tA + .6, tA + 1.1)) * (1 - ease(lin(t, tS, tS + .5))), kl = ease(lin(t, tS + .2, tF));
    poeTenis(TENIS_K, S, -.55, 0, -.15, 0);
    const pts = lacoPontos(TENIS_K[1], kl, t, kr, 1 - kl);
    const curva = COBRA.forma(pts, .005 + .0065 * kc, kc); COBRA.g.visible = true; if (COBRA.g.parent !== S) S.add(COBRA.g);
    const fimDir = kl > .9 ? cam.position.clone().sub(pts[pts.length - 1]).normalize() : kr > .4 ? new THREE.Vector3(.2, .1, 1) : null;
    posCam.push(() => COBRA.cabeca(curva, .019 * kh, t, kl > .9 || kr > .4 ? cam.position.clone().sub(pts[pts.length - 1]).normalize() : null, kh > .5));
    const ponta = pts[pts.length - 1];
    depois.push(() => { brilhoVerde(S, ponta, lin(t, B('O CADARÇO VIROU') + .2, tA) * (1 - lin(t, tA + .3, tA + .6)) * .9, t, .05); estouro(ponta, lin(t, tA, tA + .5), .09); });
    if (t > tA + .7) ROT.push(['ssss', 'sss…', [ponta.x + .02, ponta.y + .12, ponta.z], lin(t, tA + .7, tA + .85) * (1 - lin(t, tS - .1, tS + .1))]);
    if (t > tF - .1) ROT.push(['laco', 'tcharã!', [-.47, .32, -.1], lin(t, tF - .1, tF + .1)]);
    const k = lin(t, B('O CADARÇO VIROU'), B('A BORRACHA VIROU')); const kz = lin(t, tS, tF); cp = L3([-.15, .42, .78], [-.36, .34, .52], ease(kz)); lk = L3([-.36, .08, -.04], [-.47, .11, -.1], ease(kz)); fov = 36; ap = .1; foco = new THREE.Vector3(-.42, .09, -.06);
  } else if (t < FALA('kaua1')[0] - .05) {                    // 5. a borracha treme, estoura em passarinho; ele sacode, pia, pula e sai voando pela janela
    ambiente('quarto'); em(kaua, S); poeBaguncado(); manga.visible = false;
    const tB = B('A BORRACHA VIROU'), tP = B('PASSARINHO…') - .15, tF = B('E FUGIU PELA JANELA.') - .05, tE = FALA('kaua1')[0];
    const A = new THREE.Vector3(BORR[0], BORR[1] - .012, BORR[2]);
    if (t < tP) { const kw = lin(t, tB, tP); borracha.position.set(BORR[0], BORR[1] + .02 * kw * Math.abs(Math.sin(t * 25)), BORR[2]); borracha.rotation.set(0, .15 * kw * Math.sin(t * 31), .2 * kw * Math.sin(t * 23)); borracha.scale.set(1, 1 + .3 * kw * Math.max(0, Math.sin(t * 19)), 1);
      depois.push(() => brilhoVerde(S, A, .3 + .7 * kw, t, .07)); }
    else borracha.visible = false;
    const kp = lin(t, tP, tP + .3);
    if (t > tP) { PASS.g.visible = true; const esc = 1.35 * back(kp), sq = t < tP + .3 ? 1 + .35 * Math.sin(kp * Math.PI) : 1;
      depois.push(() => estouro(A.clone().add(new THREE.Vector3(0, .05, 0)), kp, .14));
      let pos = A.clone().add(new THREE.Vector3(0, .066 * esc / 1.35, 0)), olha = cam.position.clone(), asa = 0, bico = 0, incl = 0, pern = 1;
      if (t < tF) {                                          // vivo na mesa: sacode a cabeça, olha pra câmera, pia, dá dois pulinhos pro lado da janela
        const kv = lin(t, tP + .3, tF - .45), h1 = lin(t, tP + .9, tP + 1.25), h2 = lin(t, tP + 1.35, tP + 1.7);
        incl = .35 * Math.sin((t - tP) * 22) * (1 - lin(t, tP + .3, tP + .7)); bico = (t > tP + .55 && t < tP + .85) || (t > tF - .6 && t < tF - .35) ? 1 : 0;
        pos.x -= .07 * ease(h1) + .07 * ease(h2); pos.y += .045 * Math.sin(Math.PI * h1) + .045 * Math.sin(Math.PI * h2); pern = 1 - .3 * (Math.sin(Math.PI * h1) + Math.sin(Math.PI * h2));
        if (t > tF - .35) { asa = ease(lin(t, tF - .35, tF)); pern = .7; }
        olha = t < tP + .9 ? cam.position.clone() : new THREE.Vector3(JANP[0], 1.75, -2.4);
        if (bico) ROT.push(['piu', 'piu!', [pos.x + .02, pos.y + .17, pos.z], 1]);
      } else {                                              // voo: sobe batendo as asas e faz a curva até a janela
        const kf = lin(t, tF, tE + .25), P0 = A.clone().add(new THREE.Vector3(-.14, .07, 0)), P1 = new THREE.Vector3(.2, 1.45, -1.2), P2 = new THREE.Vector3(JANP[0], 1.8, -2.75);
        const u = ease(kf), a = P0.clone().lerp(P1, u), b = P1.clone().lerp(P2, u); pos = a.lerp(b, u); pos.y += .03 * Math.sin(t * 19);
        const u2 = Math.min(1, u + .05), a2 = P0.clone().lerp(P1, u2), b2 = P1.clone().lerp(P2, u2); olha = a2.lerp(b2, u2).add(new THREE.Vector3(0, .02, 0)); asa = .5 + .5 * Math.sin(t * 40); pern = .3;
      }
      PASS.g.position.copy(pos); PASS.g.lookAt(olha); PASS.g.rotateY(-Math.PI / 2); PASS.g.scale.set(esc, esc * sq, esc); PASS.pose(t, { asa, bico, inclinaCab: incl, pisca: (t * .9) % 1 > .93, pernasK: pern });
    }
    kaua.poe(MESA[0] - .6, 0, MESA[1] + 1.0, -2.4); vK({ ...KAUA, expr: t > tF ? 'susto' : t > tP + .3 ? 'sorriso' : 'focado', bracos: t > tF ? [[8, 0], [100, -30]] : [[8, 0], [60, -40]], maos: [false, true], olhar: -.3 });
    if (t < tF - .1) { cp = [BORR[0] - .1, BORR[1] + .3, BORR[2] + .95]; lk = [BORR[0] - .1, BORR[1] + .1, BORR[2]]; fov = 36; ap = .12; foco = new THREE.Vector3(BORR[0] - .05, BORR[1] + .05, BORR[2]); }
    else { cp = [2.1, 1.6, 1.5]; lk = [PASS.g.position.x * .6 + JANP[0] * .4, PASS.g.position.y * .5 + .85, PASS.g.position.z * .6 - 1.0]; fov = 50; ap = .03; foco = PASS.g.position.clone(); }
  } else if (t < B('SABE O FEIJÃO')) {                       // 6. "volta aqui, borracha!" — ele corre pra janela; lá fora o passarinho some no céu
    ambiente('quarto'); em(kaua, S); poeBaguncado(); manga.visible = false; borracha.visible = false;
    const k = lin(t, FALA('kaua1')[0], B('SABE O FEIJÃO')), x = .25 - .75 * ease(k), z = .3 - 1.7 * ease(k), corre = 1 - lin(k, .8, 1);
    kaua.poe(x, bob(t, 11, corre), z, Math.PI * .95); vK(anda(t, 11, 1.1 * corre, { ...KAUA, expr: 'susto', boca: bocaFala(t, 'kaua1') || 'O', bracos: [[8, 0], [125, -30]], maos: [false, true] }));
    cp = [-.25, 1.45, -2.0]; lk = [x, 1.2, z]; fov = 52; ap = .05; foco = new THREE.Vector3(x, 1.2, z);
  } else if (t < B('E SABE DE ONDE VEM')) {                  // 7. CIÊNCIA: feijão no algodão — vivo, dormindo; a água acorda
    ambiente('feijao'); cena = SG; const ta = B('A ÁGUA ACORDA ELA.') + .15;
    pulsoFeijao.visible = t > B('A SEMENTE SECA'); const bp = Math.exp(-((t * .7) % 1) * 5); pulsoFeijao.scale.setScalar(.04 + .05 * bp * (t > ta + .4 ? 1.6 : 1)); pulsoFeijao.material.opacity = .5 + .5 * bp;
    if (t > ta && t < ta + .45) { gota.visible = true; gota.position.y = .5 - .33 * eIn(lin(t, ta, ta + .4)); }
    if (t > ta + .4) { const kb = eOut(lin(t, ta + .4, B('E SABE DE ONDE VEM') + .2)); broto.scale.setScalar(Math.max(.001, kb)); broto.rotation.z = .08 * Math.sin(t * 3); }
    if (t > B('JÁ TÁ VIVA.')) ROT.push(['viva', 'viva', [.05, .26, .02], lin(t, B('JÁ TÁ VIVA.'), B('JÁ TÁ VIVA.') + .2) * (1 - lin(t, ta - .3, ta))]);
    if (t > B('SÓ TÁ DORMINDO.')) ROT.push(['zzf', 'zzz', [-.05, .23, .02], lin(t, B('SÓ TÁ DORMINDO.'), B('SÓ TÁ DORMINDO.') + .2) * (1 - lin(t, ta - .3, ta))]);
    if (t > ta + .4) ROT.push(['plic', 'plic!', [.04, .3, .02], lin(t, ta + .4, ta + .5) * (1 - lin(t, ta + 1.1, ta + 1.3))]);
    const k = lin(t, B('SABE O FEIJÃO'), B('E SABE DE ONDE VEM')); cp = L3([.26, .36, .72], [.18, .3, .55], ease(k)); lk = [0, .13, 0]; fov = 36; ap = .1; foco = new THREE.Vector3(0, .14, 0);
  } else if (t < B('O KAUÃ PULA')) {                         // 8. CIÊNCIA: a madeira vem do ar (gás carbônico + água + luz), em anos
    ambiente('campo'); cena = ST; const t0 = B('E SABE DE ONDE VEM'), kg = .12 + .88 * ease(lin(t, t0, B('LEVA ANOS.') + .6));
    arvT.scale.set(.3 + .7 * kg, Math.max(.05, kg), .3 + .7 * kg); arvT.userData.copa.forEach((m, i) => m.scale.setScalar(Math.max(.001, THREE.MathUtils.smoothstep(kg, .3 + i * .02, .7 + i * .015))));
    const tAr = B('É QUASE TODA'), tAg = B('JUNTA COM ÁGUA'), tSol = B('E LUZ DO SOL…'), tAnos = B('SÓ QUE ISSO');
    PART_CO2.forEach((p, i) => { const d = p.userData, f = (t * .25 + d.h) % 1, a = d.a; p.visible = t > tAr; const de = new THREE.Vector3(Math.cos(a) * 4.5, 2.5 + d.r * 3, Math.sin(a) * 3 - 1), para = new THREE.Vector3(Math.cos(a) * .6, 3.0 * kg, Math.sin(a) * .4);
      p.position.copy(de.lerp(para, ease(f))); p.material.opacity = Math.min(1, lin(t, tAr, tAr + .4)) * (1 - f * f); });
    PART_AGUA.forEach(p => { const d = p.userData, f = (t * .35 + d.h) % 1; p.visible = t > tAg; p.position.set(Math.cos(d.a) * .9 * (1 - f) * (f < .3 ? 1 : .2), -.05 + f * 2.6 * kg, Math.sin(d.a) * .5 * (1 - f)); p.material.opacity = Math.min(1, lin(t, tAg, tAg + .4)) * (1 - f); });
    RAIOS.forEach(p => { const d = p.userData, f = (t * .5 + d.h) % 1; p.visible = t > tSol; p.position.set(-6 + 6 * f + d.r, 9 - 6 * f * kg, 4 - 4 * f); p.material.opacity = Math.min(1, lin(t, tSol, tSol + .4)) * (1 - f); });
    if (t > B('NÃO É DA TERRA.')) ROT.push(['terra', 'terra ✗', [1.1, .25, .6], lin(t, B('NÃO É DA TERRA.'), B('NÃO É DA TERRA.') + .2) * (1 - lin(t, tAr, tAr + .3))]);
    if (t > B('DO AR.')) ROT.push(['ar', t > B('O GÁS CARBÔNICO,') ? 'gás carbônico' : 'ar', [-.2, 4.9, 1.2], lin(t, B('DO AR.'), B('DO AR.') + .2)]);
    if (t > tAg) ROT.push(['agua', 'água', [.7, .4, .5], lin(t, tAg, tAg + .2)]);
    if (t > tSol) ROT.push(['luz', 'luz', [-1.0, 5.6, 1.5], lin(t, tSol, tSol + .2)]);
    if (t > tAnos) { ROT.push(['anos', 'anos…', [.6, 5.4, .6], lin(t, B('LEVA ANOS.'), B('LEVA ANOS.') + .2)]); const d = (Math.sin((t - tAnos) * 9) + 1) / 2; ST.background.setRGB(.66 * d + .06, .83 * d + .08, .94 * d + .2); solST.intensity = .3 + 1.7 * d; }
    if (t > B('E VIRA TRONCO.')) ROT.push(['tronco', 'tronco', [.55, 1.3, .4], lin(t, B('E VIRA TRONCO.'), B('E VIRA TRONCO.') + .2) * (1 - lin(t, tAnos, tAnos + .2))]);
    const k = lin(t, t0, B('O KAUÃ PULA')); const ang = .45 - .7 * k; cp = [Math.sin(ang) * 7.5, 2.1, Math.cos(ang) * 7.5]; lk = [0, 2.6, 0]; fov = 46; ap = .02;
  } else if (t < B('NO PORTÃO DA ESCOLA,')) {                // 9. "o Kauã pula essa parte": correndo pela calçada, um broto nasce da rachadura
    ambiente('rua'); cena = SR; em(kaua, SR); const k = lin(t, B('O KAUÃ PULA'), B('NO PORTÃO DA ESCOLA,')), x = -3.2 + 4.4 * k;
    kaua.poe(x, .12 + bob(t, 10, 1), -1.0, Math.PI / 2); vK(anda(t, 10, 1, { ...KAUA_M, expr: 'convencido' }));
    const kb = eOut(lin(t, B('ESSA PARTE.') - .4, B('ESSA PARTE.') + .1)); brotoR.scale.setScalar(Math.max(.001, kb));
    depois.push(() => brilhoVerde(SR, brotoR.position.clone().add(new THREE.Vector3(0, .1, 0)), kb * (1 - lin(t, B('ESSA PARTE.') + .1, B('ESSA PARTE.') + .6)), t, .12));
    cp = [x - .3, .9, 2.6]; lk = [x + .2, .8, -1.0]; fov = 42; ap = .04; foco = new THREE.Vector3(x, .9, -1);
  } else if (t < B('AÍ A TABELA DE BASQUETE')) {             // 10. no portão: o valentão pisa na cobrinha… e sente no próprio pé
    ambiente('rua'); cena = SR; em(kaua, SR); em(valentao, SR); brotoR.scale.setScalar(1);
    const tp = B('PISOU NA COBRINHA.') + .25, ts = B('E SENTIU O PISÃO');
    kaua.poe(-.32, .12, -1.6, Math.PI / 2 + .3); valentao.poe(.42, .12, -1.8, -Math.PI / 2 + .3); valentao.grupo.scale.multiplyScalar(1.12);
    const levanta = t < tp ? lin(t, B('PISOU NA COBRINHA.') - .3, tp - .15) : 0;
    poses.valentao = { ...VAL, expr: t > ts ? 'medo' : 'convencido', pernas: [[2, 0], [-30 * levanta, 40 * levanta]], bracos: t > ts ? [[60, -90], [60, -90]] : [[8, -30], [8, -30]], maos: [t > ts, t > ts], inclina: t > ts ? 8 * Math.sin(t * 14) : 0 };
    vK({ ...KAUA_M, expr: t > B('NO PRÓPRIO PÉ.') ? 'convencido' : 'neutro', bracos: [[8, 0], [8, 0]] });
    if (t > ts) depois.push(() => { valentao.grupo.position.y = .12 + .06 * Math.abs(Math.sin(t * 9)); });
    if (t < B('PISOU NA COBRINHA.')) { const k = lin(t, B('NO PORTÃO DA ESCOLA,'), B('PISOU NA COBRINHA.')); cp = L3([.15, 1.75, 2.0], [.1, 1.7, 1.7], k); lk = [.05, 1.4, -1.7]; fov = 40; ap = .05; }
    else if (t < ts) {                                       // close dos pés (3D): o tênis vermelho do valentão desce e pisa na cobrinha (laço) do tênis do Kauã
      kaua.some(); valentao.some(); const ryK = Math.PI / 2 + .3; poeTenis(TENIS_K, SR, -.32, .12, -1.6, ryK, .1);
      const kd = eIn(lin(t, tp - .45, tp)), amassa = t > tp ? 1 - .55 * Math.exp(-(t - tp) * 3) : 1;
      const pts = lacoPontos(TENIS_K[1], 1, t, 0, 0); const cen = pts[13].clone(); if (t > tp) pts.forEach(p => { p.y = cen.y + (p.y - cen.y) * amassa; });
      const curva = COBRA.forma(pts, .0115, 1); COBRA.g.visible = true; if (COBRA.g.parent !== SR) SR.add(COBRA.g);
      posCam.push(() => COBRA.cabeca(curva, .019, t, t > tp ? new THREE.Vector3(0, .3, 1) : cam.position.clone().sub(pts[pts.length - 1]).normalize(), t < tp));
      if (TENIS_V.parent !== SR) SR.add(TENIS_V); TENIS_V.visible = true; TENIS_V.position.set(cen.x + .02, .2 + .55 * (1 - kd) - (t > tp ? .02 : 0), cen.z - .05); TENIS_V.rotation.set(0, -Math.PI / 2 + .3, .15 * (1 - kd));
      const P0 = TENIS_K[1].position; cp = [P0.x + .55 * Math.sin(ryK) + .1, .42, P0.z + .55 * Math.cos(ryK) + .25]; lk = [P0.x, .24, P0.z]; fov = 40; ap = .1; foco = P0.clone().setY(.22);
      if (t > tp) { shake = .006 * (1 - lin(t, tp, tp + .35)); ROT.push(['pisa', 'pof!', [cen.x, cen.y + .35, cen.z], lin(t, tp, tp + .1)]); }
    } else { const k = lin(t, ts, B('AÍ A TABELA DE BASQUETE')); cp = L3([.15, 1.85, 1.6], [.12, 1.83, 1.4], k); lk = [.15, 1.7, -1.7]; fov = 40; ap = .05; foco = new THREE.Vector3(.42, 1.4, -1.8);
      ROT.push(['ai', 'AI!', [.5, 2.2, -1.8], lin(t, ts, ts + .1) * (1 - lin(t, B('NO PRÓPRIO PÉ.') + .3, B('NO PRÓPRIO PÉ.') + .5))]); }
  } else if (t < B('MAS TODO PODER COBRA.')) {                // 11–12. o pátio: a tabela se solta em cima da menina; ele bate a mão no asfalto; a árvore segura
    ambiente('escola'); cena = SE; em(kaua, SE); em(menina, SE); extrasSE(t, lin(t, B('NO ASFALTO.') + .25, B('E SEGUROU') + .5));
    const tsol = B('SE SOLTOU.') + .1, tbat = B('NO ASFALTO.') + .15, tseg = B('E SEGUROU') + .3;
    const th = t < tsol ? 0 : t < tseg ? .56 * Math.pow(lin(t, tsol, tseg), 1.6) : .56 + .03 * Math.sin((t - tseg) * 8) * Math.exp(-(t - tseg) * 2);
    tabela.rotation.z = th; if (t > tsol && t < tsol + .8) { parafuso.visible = true; const f = t - tsol; parafuso.position.set(TAB[0] + .2 + f * .8, .4 + 1.5 * f - 4 * f * f, TAB[1] + .1); parafuso.rotation.x = f * 20; }
    const kv = lin(t, tbat + .1, tseg + .2); cresceArvore(Math.min(1, kv * 1.05), t); arvore.userData.copa && null;
    menina.poe(.55, 0, -2.95, .3); poses.menina = { ...MEN, expr: t > tseg + .5 ? 'susto' : t > B('BEM EM CIMA') ? 'medo' : 'neutro', bracos: t > B('BEM EM CIMA') && t < tseg + .5 ? [[150, -150], [150, -150]] : [[8, 0], [8, 0]], maos: [true, true], olhar: .4 };
    ALUNOS.forEach((a, i) => { const recua = kv > .1 ? .4 * eOut(lin(kv, .1, .5)) : 0; a.b.poe(a.x - Math.sign(a.x) * 0 + (a.x > 0 ? recua : -recua), 0, a.z, Math.atan2(-a.x, -(a.z + 3))); a.pose = { ...a.o, expr: kv > .1 ? 'susto' : 'neutro', bracos: kv > .1 ? [[40, -100], [40, -100]] : [[8, 0], [8, 0]], maos: [kv > .1, kv > .1] }; });
    const agach = t > B('BATEU A MÃO') - .3;
    if (!agach) { const kr = lin(t, B('ELE NÃO PENSOU.'), B('BATEU A MÃO') - .3); kaua.poe(-.6 + .65 * kr, bob(t, 10, kr > 0 ? 1 : 0), -.3 - 1.5 * kr, Math.PI); vK(kr > 0 ? anda(t, 10, 1, { ...KAUA_M, expr: 'focado' }) : { ...KAUA_M, expr: 'susto', bracos: [[8, 0], [8, 0]] }); }
    else { const ks = lin(t, tbat - .3, tbat); kaua.poe(.05, -.23, -1.9, Math.PI); vK({ ...KAUA_M, agacha: true, bracos: [[10, 0], [22 + 30 * (1 - ks), 18 - 40 * (1 - ks)]], maos: [false, true], inclina: 6, corpo: 4, expr: 'focado' }); }
    if (t > tbat) { ondaChao.visible = true; const f = lin(t, tbat, tbat + .9); ondaChao.position.set(.15, .01, -2.0); ondaChao.scale.setScalar(.5 + 8 * f); ondaChao.material.opacity = 1 - f; if (t < tbat + .4) shake = .008 * (1 - lin(t, tbat, tbat + .4)); }
    if (t > tbat - .1) depois.push(() => brilhoVerde(SE, new THREE.Vector3(.15, .1, -2.0), 1 - lin(t, tbat + .5, tbat + 1.5), t, .25));
    if (t > tsol) ROT.push(['plec', 'plec!', [TAB[0] + .3, .7, TAB[1]], lin(t, tsol, tsol + .1) * (1 - lin(t, tsol + .8, tsol + 1))]);
    if (t > tbat) ROT.push(['tum', 'TUM!', [.15, .6, -1.9], lin(t, tbat, tbat + .1) * (1 - lin(t, tbat + .7, tbat + .9))]);
    if (t < B('BEM EM CIMA')) { cp = [1.2, .7, -1.0]; lk = [TAB[0] - .3, 2.6, TAB[1]]; fov = 50; ap = .02; }                                          // contra-plongée da tabela
    else if (t < B('ELE NÃO PENSOU.')) { cp = [-.6, .8, -.9]; lk = [1.1, 2.0, -3.1]; fov = 52; ap = .02; }                                          // a menina embaixo
    else if (t < B('E UMA ÁRVORE INTEIRA')) { const k = lin(t, B('ELE NÃO PENSOU.'), B('E UMA ÁRVORE INTEIRA')); cp = L3([1.4, 1.6, 1.6], [1.0, 1.05, .9], k); lk = [.1, .55, -2.0]; fov = 46; ap = .05; foco = new THREE.Vector3(.05, .4, -1.9); }
    else { const k = lin(t, B('E UMA ÁRVORE INTEIRA'), B('MAS TODO PODER COBRA.')); cp = L3([.35, .45, .25], [2.2, 2.1, 3.6], ease(k)); lk = L3([.1, 1.0, -3.0], [.9, 2.5, -3.2], ease(k)); fov = 50; ap = .02; }
  } else if (t < B('E ELE COMEU O LANCHE')) {                 // 13. o custo: a mão roxa e gelada, tremendo
    ambiente('escola'); cena = SE; em(kaua, SE); cresceArvore(1, t); tabela.rotation.z = .56; extrasSE(t, 1);
    kaua.poe(.05, 0, -1.5, .2); const kr = lin(t, B('A MÃO DELE FICOU'), B('ROXA E GELADA.') + .2);
    vK({ ...KAUA_M, expr: kr > .3 ? 'medo' : 'susto', bracos: [[8, 0], [60 + 3 * Math.sin(t * 40), 95]], maos: [false, true], maoCor: kr > .2 ? '#8a6aa8' : undefined, olhar: .5 });
    depois.push(() => { const m = naMao(kaua, poses.kaua, 1); VERDES.forEach((s, i) => { if (s.parent !== SE) SE.add(s); const d = s.userData, f = (t * .4 * d.v + d.r) % 1; s.visible = kr > .2 && i % 2 === 0; s.position.set(m.x + Math.cos(d.a) * .08, m.y + f * .2, m.z + .05); s.scale.setScalar(.03 * (1 - f)); s.material.color.setRGB(1.6, 1.7, 1.9); s.material.map = glowTex; s.material.opacity = .8 * (1 - f); }); });
    const k = lin(t, B('MAS TODO PODER COBRA.'), B('E ELE COMEU O LANCHE')); cp = L3([.05, 1.6, 1.05], [.05, 1.58, .8], k); lk = [.3, 1.45, -1.5]; fov = 44; ap = .12; foco = new THREE.Vector3(.1, 1.4, -1.5);
  } else if (t < B('SÓ QUE ALGUÉM')) {                        // 14. a cantina: o lanche de três pessoas; "que foi? eu tô em fase de crescimento."
    ambiente('cantina'); cena = SC; em(kaua, SC); extrasSC(t);
    const kc = lin(t, B('E ELE COMEU O LANCHE'), FALA('kaua2')[0]); LANCHES.forEach((l, i) => { const ki = THREE.MathUtils.clamp(kc * 3 - i, 0, 1); l.userData.pao.scale.set(1.3 * (1 - ki) + .001, .55 * (1 - ki) + .001, .9 * (1 - ki) + .001); });
    kaua.poe(0, -.165, -1.85, 0); kaua.frente = .12; vK(sentado({ ...KAUA_M, expr: fala(t, 'kaua2') ? 'convencido' : 'sorriso', boca: bocaFala(t, 'kaua2') || (Math.sin(t * 12) > 0 ? 'O' : 'leve'), bracos: [[20, -172 + 8 * Math.sin(t * 6)], [26, -120]], maos: [true, true], rubor: .3 }));
    COLEGAS.forEach((c, i) => { c.b.poe(c.x, i < 2 ? -.165 : 0, c.z, i < 2 ? 0 : Math.PI); c.pose = i < 2 ? sentado({ ...c.o, expr: 'susto', bracos: [[8, -32], [8, -32]], olhar: i ? -.7 : .7 }) : { ...c.o, expr: 'susto', bracos: [[8, 0], [40, -60]] }; c.b.frente = i < 2 ? .12 : 0; });
    const k = lin(t, B('E ELE COMEU O LANCHE'), B('SÓ QUE ALGUÉM')); cp = L3([.25, 1.25, .9], [.15, 1.2, .55], k); lk = [0, 1.05, -1.6]; fov = 40; ap = .06; foco = new THREE.Vector3(0, 1.1, -1.8);
    if (t < FALA('kaua2')[0]) ROT.push(['nham', 'nham nham', [.35, 1.75, -1.8], lin(t, B('E ELE COMEU O LANCHE') + .2, B('E ELE COMEU O LANCHE') + .4)]);
  } else if (t < B('UM MILHÃO DE VISUALIZAÇÕES')) {           // 15. alguém filmou (por cima do ombro do aluno com celular)
    ambiente('escola'); cena = SE; em(filmador, SE); em(kaua, SE); extrasSE(t, 1); cresceArvore(1, t); tabela.rotation.z = .56;
    kaua.poe(.05, -.23, -1.9, Math.PI); vK({ ...KAUA_M, agacha: true, bracos: [[10, 0], [22, 18]], maos: [false, true], inclina: 6, corpo: 4 });
    filmador.poe(-1.0, 0, -.2, Math.PI * .92); poses.filmador = { ...FIL, expr: 'susto', bracos: [[8, 0], [34, -150]], celular: true, maos: [false, true] };
    cp = [-1.5, 1.55, -2.45]; lk = [-1.0, 1.25, -.2]; fov = 40; ap = .05; foco = new THREE.Vector3(-.2, 1.4, -2.5);
    ROT.push(['rec', '● REC', [-.75, 2.1, -.2], lin(t, B('FILMOU.'), B('FILMOU.') + .1) * (Math.sin(t * 8) > 0 ? 1 : .4)]);
  } else if (t < B('E DO OUTRO LADO DA RUA,')) {              // 16. o vídeo em tela cheia: um milhão de visualizações em uma hora
    ambiente('escola'); cena = SE; em(kaua, SE); cresceArvore(1, t); tabela.rotation.z = .56; videoUI.style.opacity = 1; extrasSE(t, 1);
    const kn = lin(t, B('UM MILHÃO DE VISUALIZAÇÕES'), B('EM UMA HORA.') + .5); videoViews.textContent = (kn < 1 ? (Math.round(50 + 950 * ease(kn)) + ' mil') : '1,0 mi') + ' visualizações';
    kaua.poe(.05, -.23, -1.9, Math.PI); vK({ ...KAUA_M, agacha: true, bracos: [[10, 0], [22, 18]], maos: [false, true], inclina: 6, corpo: 4 });
    ALUNOS.forEach(a => { a.b.poe(a.x + (a.x > 0 ? .4 : -.4), 0, a.z, Math.atan2(-a.x, -(a.z + 3))); a.pose = { ...a.o, expr: 'susto', bracos: [[40, -100], [40, -100]], maos: [true, true] }; });
    menina.poe(.55, 0, -2.95, .3); em(menina, SE); poses.menina = { ...MEN, expr: 'susto', bracos: [[8, 0], [8, 0]] };
    const k = lin(t, B('UM MILHÃO DE VISUALIZAÇÕES'), B('E DO OUTRO LADO DA RUA,')); cp = L3([.9, 1.55, 3.6], [.7, 1.7, 4.4], ease(k)); lk = [.3, 1.9, -3]; fov = 48; ap = .02; shake = .004;
  } else if (t < B('SEGUE PRA VER')) {                       // 17. do outro lado da rua: a van branca com a vela na porta… liga o motor
    ambiente('rua'); cena = SR; em(kaua, SR); brotoR.scale.setScalar(1);
    const tm = B('LIGOU O MOTOR.') + .2;
    if (t > tm) { van.userData.lanternas.forEach(l => l.material.color.setRGB(2.6, .3, .25)); van.position.y = .008 * Math.sin(t * 50); van.userData.janela.position.y = 1.55 - .1 * lin(t, tm + .3, tm + 1.2);
      fumaca.forEach((s, i) => { const f = ((t - tm) * .8 + s.userData.h) % 1; s.visible = true; s.position.set(1.2 + 2.4 + f * .6, .3 + f * .5, 7.6 + .4 + f * .3); s.scale.setScalar(.2 + f * .6); s.material.opacity = .5 * (1 - f); }); }
    if (t < B('COM UMA VELA')) { kaua.poe(-1.55, .12, .9, .3); vK({ ...KAUA_M, expr: 'neutro', bracos: [[8, 0], [8, 0]] });
      const k = lin(t, B('E DO OUTRO LADO DA RUA,'), B('COM UMA VELA')); cp = L3([-2.1, 1.7, -1.9], [-2.0, 1.65, -1.6], k); lk = [1.2, 1.1, 7.6]; fov = 40; ap = .05; foco = new THREE.Vector3(1.2, 1.2, 7.6); }
    else if (t < B('LIGOU O MOTOR.')) { const k = lin(t, B('COM UMA VELA'), B('LIGOU O MOTOR.')); cp = L3([.6, 1.3, 4.6], [.6, 1.22, 5.4], ease(k)); lk = [.6, 1.15, 6.61]; fov = 40; ap = .1; foco = new THREE.Vector3(.6, 1.15, 6.61); }
    else { cp = [7.6, 1.45, 3.6]; lk = [3.0, 1.0, 7.6]; fov = 44; ap = .04; foco = new THREE.Vector3(3.4, 1.0, 7.6); }
  } else {                                                   // 18. título
    ambiente('rua'); cena = SR; brotoR.scale.setScalar(1); van.userData.lanternas.forEach(l => l.material.color.setRGB(2.6, .3, .25));
    cp = [-1.6, 1.25, 3.6]; lk = [1.2, 1.1, 7.6]; fov = 44; ap = .04;
    titulo.style.opacity = lin(t, B('SEGUE PRA VER'), B('SEGUE PRA VER') + .4);
  }

  const resolve = (b, pose) => {
    let v = {}; if (b.rumo !== null) v = vistaPara(b.rumo, b.grupo.position.x, b.grupo.position.z, cp[0], cp[2]);
    const p = typeof pose === 'function' ? pose(v.vista ? v : { vista: 'frente', vd: 1 }) : pose;
    if (!b.fixo) b.grupo.rotation.y = Math.atan2(cp[0] - b.grupo.position.x, cp[2] - b.grupo.position.z);
    const r = { ...v, ...p }; if (p.vista === undefined && v.vista) { r.vista = v.vista; r.vd = v.vd; } return r;
  };
  const LISTA = [[kaua, 'kaua'], [valentao, 'valentao'], [menina, 'menina'], [filmador, 'filmador']];
  for (const [b, k] of LISTA) if (b.grupo.visible && poses[k]) poses[k] = resolve(b, poses[k]);
  for (const a of ALUNOS.concat(COLEGAS, EXTRAS_SE, EXTRAS_SC)) if (a.b.grupo.visible && a.pose) a.pose = resolve(a.b, a.pose);
  for (const b of BONECOS) if (b.grupo.visible && b.frente && b.rumo !== null) { const P = b.grupo.position, d = new THREE.Vector3(cp[0] - P.x, 0, cp[2] - P.z).normalize(), k = Math.max(0, d.x * Math.sin(b.rumo) + d.z * Math.cos(b.rumo)); P.addScaledVector(d, b.frente * k); b.ao.position.x = P.x; b.ao.position.z = P.z + .03; }
  depois.forEach(f => f());
  for (const [b, k] of LISTA) if (b.grupo.visible && poses[k]) await b.desenha(poses[k]);
  for (const a of ALUNOS.concat(COLEGAS, EXTRAS_SE, EXTRAS_SC)) if (a.b.grupo.visible && a.pose) await a.b.desenha(a.pose);
  for (const b of BONECOS) if (b.grupo.visible) { const r = b.respira ? Math.sin(t * 2.3 + b.fase) : 0; b.grupo.scale.set(1 - .0025 * r, 1 + .006 * r, 1); }
  if (valentao.grupo.visible) valentao.grupo.scale.multiplyScalar(1.1);
  renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]); if (rola) cam.rotateZ(rola);
  cam.updateMatrixWorld(); posCam.forEach(f => f());
  for (const b of BONECOS) if (b.grupo.visible) { const ex = { ...(luzX.get(b) || {}) }; if (ex.mul === undefined) ex.mul = [SE, SR].includes(b.grupo.parent) ? .78 : .85; iluminaBoneco(b, b.grupo.parent, cam, ex);
    if (ex.rimC) { b.mat.uniforms.uRim.value.setRGB(...ex.rimC).multiplyScalar(ex.rim || 1); b.mat.uniforms.uRd.value.set(...(ex.rd || [-.5, .8])); } }
  const alvoF = foco || new THREE.Vector3(...lk);
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  grade.uniforms.time.value = t; grade.uniforms.sentido.value = sentido; grade.uniforms.sepia.value = sepia; grade.uniforms.escuro.value = escuro; grade.uniforms.chiado.value = chiado; grade.uniforms.cinza.value = cinza;
  for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) if (txt && k > 0) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t >= B('SEGUE PRA VER') ? '' : txt;
  const fl = document.getElementById('flash'); fl.style.opacity = flash; fl.style.background = flashCor;
  composer.render(); return true;
};
window.dbgEval = s => eval(s);
window.ready = true;
