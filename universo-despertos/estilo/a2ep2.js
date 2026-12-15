// DESPERTOS: ARCO 2 EP2 "Tubarão no escuro" (Tainá e Rafa). Cenário 3D + boneco 2D iluminado pela cena + pós no estilo de referência.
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
// ================================================ EP 3: cenários
S.background = new THREE.Color('#0b1020');
S.fog = new THREE.Fog('#141a2c', 40, 200);
const U = 1.70 / 1000;
const pmetal = std('#8a9099', { roughness: .5, metalness: .3 });
const LAD0 = 1e9, LADK = 0; const chaoY = () => 0;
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
const CORES = ['#e9b96e', '#9fc7a8', '#e5a28c', '#a9c3e0', '#f0dca0', '#d9a3c2', '#c8b89a', '#8fb5b0'];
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
carro(-2.1, 16, '#2c6fb0'); carro(-2.1, 30, '#e3b23c'); carro(-2.1, 44, '#e8e4dc');
function arvore(x, z) { const y0 = chaoY(z); add(new THREE.CylinderGeometry(.09, .13, 2.2, 8), std('#6b4a30'), x, y0 + 1.1, z); for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(.7 + rnd() * .3, 12, 10), std(['#5f9a46', '#78b356', '#4e8a3a'][i % 3]), x + (rnd() - .5) * .7, y0 + 2.6 + rnd() * .5, z + (rnd() - .5) * .7); }
// ---------- CÉU DE NOITE (equirretangular): azul-marinho em cima, brilho alaranjado da cidade no horizonte, estrelas fracas, lua
let ceu; const LUA = new THREE.Vector3(8, 9, 14).normalize();
{ const SW = 4096, SH = 2048, c = document.createElement('canvas'); c.width = SW; c.height = SH; const g = c.getContext('2d'), HZ = SH / 2;
  const gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, '#03050c'); gr.addColorStop(.25, '#0a1022'); gr.addColorStop(.42, '#18203a'); gr.addColorStop(.48, '#3a3445'); gr.addColorStop(.5, '#5a4436'); gr.addColorStop(.52, '#1a1612'); gr.addColorStop(1, '#0a0908');
  g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 1600; i++) { const y = rnd() * HZ * .85, a = rnd() * (1 - y / HZ) * .8; g.fillStyle = `rgba(230,235,255,${a})`; const r = rnd() < .03 ? 2.2 : 1.1; g.beginPath(); g.arc(rnd() * SW, y, r, 0, 7); g.fill(); }
  g.save(); g.filter = 'blur(18px)'; for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(120,100,110,${.08 + rnd() * .1})`; g.beginPath(); g.ellipse(rnd() * SW, HZ - 120 - rnd() * 380, 300 + rnd() * 400, 30 + rnd() * 40, 0, 0, 7); g.fill(); } g.restore();   // nuvens baixas iluminadas pela cidade
  const phi = Math.atan2(LUA.z, -LUA.x), th = Math.acos(LUA.y), MX0 = ((phi / (2 * Math.PI)) % 1 + 1) % 1 * SW, MY0 = th / Math.PI * SH;
  for (const dx of [-SW, 0, SW]) { const rg = g.createRadialGradient(MX0 + dx, MY0, 0, MX0 + dx, MY0, 260); rg.addColorStop(0, 'rgba(200,215,255,.35)'); rg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = rg; g.fillRect(MX0 + dx - 260, MY0 - 260, 520, 520); g.fillStyle = '#f1f3ff'; g.beginPath(); g.arc(MX0 + dx, MY0, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(150,160,190,.35)'; g.beginPath(); g.arc(MX0 + dx - 9, MY0 - 6, 9, 0, 7); g.arc(MX0 + dx + 10, MY0 + 9, 6, 0, 7); g.fill(); }
  grain(g, SW, SH, 20000, .03);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  ceu = new THREE.Mesh(new THREE.SphereGeometry(140, 64, 32), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: t, color: new THREE.Color(.9, .9, .95) })); S.add(ceu);
}
// ================================================ EP 3: cenários
// ---------- 1. AVENIDA comercial com o prédio de vidro da VELA BIOSSISTEMAS (origem; rua ao longo de z, prédio à direita, x > 5.4)
faixaChao(-3, 3, std('#fff', { map: asfalto, roughness: .95 }), 0, -40, 40);
faixaChao(3, 5.4, std('#fff', { map: calcada, roughness: .92 }), .14, -40, 40); faixaChao(-5.4, -3, std('#fff', { map: calcada, roughness: .92 }), .14, -40, 40);
for (const sx of [3, -3]) add(new THREE.BoxGeometry(.16, .16, 80), std('#cfc9bd'), sx, .07, 0);                       // meio-fio
// fachada de vidro (cortina de vidro azul-esverdeada com reflexo do céu pintado, montantes de alumínio)
const vidroFach = ctex(1024, 2048, g => {
  const gr = g.createLinearGradient(0, 0, 0, 2048); gr.addColorStop(0, '#0e1a2e'); gr.addColorStop(.6, '#16243a'); gr.addColorStop(1, '#22304a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 2048);
  for (let y = 0; y < 2048; y += 160) for (let x = 0; x < 1024; x += 128) { const r = rnd(); if (r < .22) { g.fillStyle = `rgba(255,${222 + rnd() * 20},${160 + rnd() * 40},${.55 + rnd() * .35})`; g.fillRect(x + 8, y + 14, 112, 132); g.fillStyle = 'rgba(40,30,20,.35)'; g.fillRect(x + 8 + rnd() * 60, y + 80, 30 + rnd() * 30, 66); }
    else if (r < .32) { g.fillStyle = `rgba(170,220,255,${.25 + rnd() * .2})`; g.fillRect(x + 8, y + 14, 112, 132); } }
  g.filter = 'blur(12px)'; for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(120,150,200,${.05 + rnd() * .06})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1500, 160, 50, 0, 0, 7); g.fill(); } g.filter = 'none';
  g.fillStyle = '#4a5260'; for (let x = 0; x <= 1024; x += 128) g.fillRect(x - 5, 0, 10, 2048); for (let y = 0; y <= 2048; y += 160) g.fillRect(0, y - 6, 1024, 12);
}, [3, 4]);
vidroFach.wrapS = vidroFach.wrapT = THREE.RepeatWrapping;
const vidroM = std('#ffffff', { map: vidroFach, roughness: .12, metalness: .2, emissive: '#ffffff', emissiveMap: vidroFach, emissiveIntensity: 1.0 });
const VELA_Z0 = -8, VELA_Z1 = 8, VELA_X = 6.2;
add(new THREE.BoxGeometry(.4, 44, VELA_Z1 - VELA_Z0), vidroM, VELA_X, 22, 0, false, true);                      // torre
add(new THREE.BoxGeometry(.5, 1.2, VELA_Z1 - VELA_Z0 + .2), std('#2b2f36', { roughness: .4, metalness: .5 }), VELA_X - .05, 4.6, 0);   // faixa escura acima da entrada
// térreo recuado: pele de vidro transparente da portaria + portas
const lobbyVidro = ctex(1024, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#d7d0bf'); gr.addColorStop(1, '#8c8577'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255,240,200,.7)'; for (let x = 60; x < 1024; x += 160) { g.beginPath(); g.ellipse(x, 30, 40, 10, 0, 0, 7); g.fill(); }   // luzes do teto lá dentro
  g.fillStyle = '#5a4a3a'; g.fillRect(380, 250, 300, 140); g.fillStyle = '#e8dcc0'; g.font = 'bold 44px sans-serif'; g.fillText('VELA', 470, 330);   // balcão lá dentro
  g.fillStyle = 'rgba(255,255,255,.25)'; g.save(); g.rotate(.3); g.fillRect(200, -200, 60, 900); g.fillRect(700, -400, 30, 900); g.restore();
  g.fillStyle = '#c9ced4'; for (let x = 0; x <= 1024; x += 256) g.fillRect(x - 4, 0, 8, 512); });
add(new THREE.BoxGeometry(.1, 4, VELA_Z1 - VELA_Z0), std('#fff', { map: lobbyVidro, roughness: .1, metalness: .2, emissive: '#ffffff', emissiveMap: lobbyVidro, emissiveIntensity: .5 }), VELA_X + .9, 2, 0, false, true);
add(new THREE.BoxGeometry(1.4, .25, 6), std('#2b2f36', { roughness: .4, metalness: .5 }), VELA_X - .2, 3.6, 0);   // marquise
add(new THREE.BoxGeometry(1.0, .02, 5.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.3) }), VELA_X - .25, 3.47, 0, false, false);   // luz da marquise
// letreiro VELA BIOSSISTEMAS (logo fictício: chama/folha estilizada)
const logoVela = ctex(1024, 256, g => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 1024, 256);
  g.fillStyle = '#e9f3f5'; g.font = '800 120px RC'; g.fillText('VELA', 230, 160); g.font = '500 44px sans-serif'; g.fillStyle = '#bfe3e8'; g.fillText('BIOSSISTEMAS', 236, 222);
  g.fillStyle = '#7fe0d0'; g.beginPath(); g.moveTo(120, 210); g.bezierCurveTo(40, 150, 90, 70, 130, 30); g.bezierCurveTo(150, 90, 210, 130, 120, 210); g.fill(); g.fillStyle = '#e9f3f5'; g.beginPath(); g.moveTo(122, 190); g.bezierCurveTo(95, 160, 110, 120, 128, 90); g.bezierCurveTo(140, 130, 150, 160, 122, 190); g.fill(); });
{ const m = add(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: logoVela, transparent: true, color: new THREE.Color(1.5, 1.5, 1.5) }), VELA_X - .58, 4.62, 0, false, false); m.rotation.y = -Math.PI / 2; }
// jardineiras, balizadores, árvores, banco
for (const z of [-6.5, -4.2, 4.2, 6.5]) { add(rbox(.9, .5, .9, .05), std('#6c6f75', { roughness: .8 }), 5.0, .39, z); for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(.28 + rnd() * .1, 10, 8), std(['#4e8a3a', '#5f9a46', '#3f7a32'][k % 3]), 5.0 + (rnd() - .5) * .5, .78 + rnd() * .2, z + (rnd() - .5) * .5); }
for (let z = -9; z <= 9; z += 1.8) add(new THREE.CylinderGeometry(.07, .08, .7, 12), std('#3a3d44', { metalness: .4, roughness: .4 }), 3.35, .49, z);
function arvoreUrb(x, z) { add(new THREE.CylinderGeometry(.08, .12, 2.4, 8), std('#5a4030'), x, 1.34, z); for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(.55 + rnd() * .3, 12, 10), std(['#5f9a46', '#78b356', '#4e8a3a'][i % 3]), x + (rnd() - .5) * .8, 2.9 + rnd() * .6, z + (rnd() - .5) * .8); add(new THREE.BoxGeometry(.9, .04, .9), std('#3a2f25'), x, .16, z); }
for (const z of [-14, 14, -24, 24]) arvoreUrb(4.4, z); for (const z of [-18, -6, 6, 18]) arvoreUrb(-4.4, z);
// prédios comerciais vizinhos (concreto e janelas em grade) e do outro lado da avenida
function predioTex(cor, k) { return ctex(512, 1024, g => { g.fillStyle = cor; g.fillRect(0, 0, 512, 1024); grain(g, 512, 1024, 4000, .08);
  for (let y = 40; y < 1000; y += 92) for (let x = 24; x < 500; x += 96) { g.fillStyle = '#2e3a46'; g.fillRect(x, y, 70, 60); g.fillStyle = rnd() > .7 ? 'rgba(255,230,170,.55)' : 'rgba(150,190,220,.35)'; g.fillRect(x + 3, y + 3, 64, 26); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, y + 60, 70, 6); }
  if (k % 2) { g.fillStyle = '#c0392b'; g.fillRect(0, 960, 512, 64); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.fillText(['FARMÁCIA', 'PADARIA', 'ÓTICA'][k % 3], 150, 1005); } }); }
// ---- CIDADE em camadas: módulos de fachada repetidos na escala certa (janela ~1,4 m, andar 3 m) em todas as faces
const FACH = {};
function modFachada(estilo, cor) {          // um módulo de 2 colunas x 2 andares (5,6 m x 6 m)
  const k = estilo + cor; if (FACH[k]) return FACH[k];
  const t = ctex(256, 256, g => {
    g.fillStyle = cor; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 1600, .08);
    if (estilo === 'vidro') { const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#9ec3dc'); gr.addColorStop(1, '#4f7c9a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(30, 0, 40, 256); g.fillStyle = '#c9ced4'; for (const x of [0, 128]) g.fillRect(x, 0, 6, 256); for (const y of [0, 128]) g.fillRect(0, y, 256, 8); return; }
    for (const [cx, cy] of [[0, 0], [128, 0], [0, 128], [128, 128]]) {
      if (estilo === 'comercial') { g.fillStyle = '#2b3846'; g.fillRect(cx + 14, cy + 20, 100, 70); g.fillStyle = rnd() > .75 ? 'rgba(255,226,160,.6)' : 'rgba(150,190,220,.42)'; g.fillRect(cx + 18, cy + 24, 92, 30); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx + 10, cy + 92, 108, 8); }
      else if (estilo === 'residencial') { g.fillStyle = '#34404c'; g.fillRect(cx + 22, cy + 18, 84, 66); g.fillStyle = rnd() > .6 ? 'rgba(255,220,150,.55)' : 'rgba(160,190,210,.4)'; g.fillRect(cx + 26, cy + 22, 76, 26);
        g.fillStyle = 'rgba(240,240,235,.9)'; g.fillRect(cx + 12, cy + 84, 104, 8); g.strokeStyle = 'rgba(240,240,235,.9)'; g.lineWidth = 3; for (let x = cx + 16; x < cx + 116; x += 12) { g.beginPath(); g.moveTo(x, cy + 84); g.lineTo(x, cy + 112); g.stroke(); } g.fillRect(cx + 12, cy + 110, 104, 4);   // sacada
        if (rnd() > .7) { g.fillStyle = ['#c0392b', '#2f6fb8', '#e3b23c'][Math.floor(rnd() * 3)]; g.fillRect(cx + 30, cy + 92, 30, 14); } }       // roupa no varal / toldo
      else { g.fillStyle = '#3a3029'; g.beginPath(); g.moveTo(cx + 36, cy + 100); g.lineTo(cx + 36, cy + 40); g.arc(cx + 64, cy + 40, 28, Math.PI, 0); g.lineTo(cx + 92, cy + 100); g.fill(); g.fillStyle = 'rgba(160,190,210,.35)'; g.fillRect(cx + 40, cy + 30, 48, 30); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(cx + 30, cy + 100, 68, 6); }
    }
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 5; i++) g.fillRect(rnd() * 256, 0, 3 + rnd() * 5, 256);   // manchas de chuva
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; FACH[k] = t; return t;
}
const NOITE_J = {};
function janelasNoite(estilo) {           // mesmas posições das janelas do módulo, só que acesas (quente) ou com TV (azul) em parte delas
  if (NOITE_J[estilo]) return NOITE_J[estilo];
  const t = ctex(512, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    for (let oy = 0; oy < 512; oy += 256) for (let ox = 0; ox < 512; ox += 256) for (const [cx, cy] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { const r = rnd(); if (r > .42) continue;
      const cor = r < .07 ? `rgba(140,190,255,${.5 + rnd() * .3})` : `rgba(255,${200 + rnd() * 40},${120 + rnd() * 60},${.55 + rnd() * .4})`; g.fillStyle = cor;
      const X = ox + cx, Y = oy + cy;
      if (estilo === 'vidro') g.fillRect(X + 8, Y + 10, 112, 108); else if (estilo === 'comercial') g.fillRect(X + 18, Y + 24, 92, 62); else if (estilo === 'residencial') g.fillRect(X + 26, Y + 22, 76, 58); else g.fillRect(X + 40, Y + 30, 48, 66);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 30 + rnd() * 40, Y + 50, 18, 36); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.5, .5); NOITE_J[estilo] = t; return t;
}
const lojaTex3 = (nome, cor) => ctex(512, 128, g => { g.fillStyle = '#2b2f36'; g.fillRect(0, 0, 512, 128); g.fillStyle = cor; g.fillRect(0, 0, 512, 40); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.fillText(nome, 14, 30); g.fillStyle = 'rgba(255,230,170,.75)'; g.fillRect(16, 52, 230, 68); g.fillRect(266, 52, 230, 68); g.fillStyle = 'rgba(40,40,40,.5)'; for (let x = 20; x < 500; x += 12) g.fillRect(x, 52, 2, 68); });
const telhadoM = std('#5f5a55', { roughness: 1 });
function predio(x, z, w, d, h, estilo, cor, loja) {
  const tex = modFachada(estilo, cor), faceM = (lw) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(lw / 5.6, h / 6); const e = janelasNoite(estilo).clone(); e.needsUpdate = true; e.repeat.copy(t.repeat); e.offset.set(rnd(), rnd()); return std('#fff', { map: t, roughness: estilo === 'vidro' ? .2 : .9, metalness: estilo === 'vidro' ? .3 : 0, emissive: '#ffffff', emissiveMap: e, emissiveIntensity: 1.0 }); };
  const mats = [faceM(d), faceM(d), telhadoM, telhadoM, faceM(w), faceM(w)];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, h / 2, z); m.castShadow = false; m.receiveShadow = true; S.add(m);
  // topo: platibanda, caixas d'água, antena, ar-condicionado
  add(new THREE.BoxGeometry(w + .3, .5, d + .3), std('#d9d4ca'), x, h + .25, z, false, false);
  if (h < 60) { add(new THREE.BoxGeometry(2.2, 1.6, 2.2), std('#8f9196'), x + (rnd() - .5) * (w - 3), h + 1.3, z + (rnd() - .5) * (d - 3), false, false); add(new THREE.CylinderGeometry(.04, .04, 4, 6), std('#b9bcc0'), x + (rnd() - .5) * w * .6, h + 2.5, z + (rnd() - .5) * d * .6, false, false); }
  if (loja) { const lm = new THREE.MeshBasicMaterial({ map: lojaTex3(loja[0], loja[1]), color: new THREE.Color(.62, .58, .55) }); const lp = add(new THREE.PlaneGeometry(Math.min(w, 9), 2.6), lm, x - Math.sign(x) * (w / 2 + .02), 1.5, z, false, false); lp.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; }
  return m;
}
// 1ª camada: os dois lados da avenida (quarteirão contínuo, alturas variadas)
const ESTILOS = ['comercial', 'residencial', 'antigo', 'vidro'], CORES_P = ['#d8cbb0', '#b9c2c9', '#e2d4b8', '#a8a29a', '#c7bba5', '#d6b9a0', '#bfc9b8', '#e6dfd2'];
const LOJAS3 = [['FARMÁCIA', '#2f9a5a'], ['PADARIA PÃO DE OURO', '#c0392b'], ['ÓTICA VISÃO', '#2f6fb8'], ['LANCHONETE', '#e3a32c'], ['BANCO', '#1f4fa0'], ['ACADEMIA', '#7c4ac9']];
let iP = 0;
for (const [z0, z1] of [[-60, VELA_Z0 - .5], [VELA_Z1 + .5, 60]]) { let z = z0; while (z < z1) { const w = Math.min(z1 - z, 7 + rnd() * 6), h = 12 + rnd() * 30, est = ESTILOS[iP % 3]; predio(9.0, z + w / 2, 7, w, h, est, CORES_P[iP % 8], iP % 2 ? LOJAS3[iP % 6] : null); z += w + .2; iP++; } }
{ let z = -60; while (z < 60) { const w = 6 + rnd() * 7, h = 10 + rnd() * 34, est = ESTILOS[(iP + 1) % 4]; predio(-9.2, z + w / 2, 7, w, h, est, CORES_P[iP % 8], iP % 3 === 0 ? LOJAS3[iP % 6] : null); z += w + .2; iP++; } }
// 2ª camada: quadras de trás, mais altas
for (let i = 0; i < 26; i++) { const lado = i % 2 ? 1 : -1, x = lado * (22 + rnd() * 14), z = -70 + i * 5.6 + rnd() * 3, w = 9 + rnd() * 8, h = 25 + rnd() * 55; predio(x, z, 10, w, h, ESTILOS[i % 4], CORES_P[(i * 3) % 8], null); }
// 3ª camada: horizonte (torres) ao fundo da avenida e dos lados
for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = 85 + rnd() * 40, h = 30 + rnd() * 90, w = 10 + rnd() * 12; predio(Math.cos(a) * r, Math.sin(a) * r, w, w, h, ESTILOS[(i + 2) % 4], CORES_P[i % 8], null); }
// rua com mais vida: semáforo, árvores ao longo, carros nas duas mãos
for (const z of [-11.8]) { add(new THREE.CylinderGeometry(.07, .07, 5, 10), std('#2b2d33', { metalness: .4 }), 3.4, 2.5, z); add(box(2.4, .1, .1), std('#2b2d33'), 2.2, 4.9, z); const sem = add(rbox(.32, .8, .28, .05), std('#1b1c20'), 1.2, 4.5, z); for (let k = 0; k < 3; k++) add(new THREE.CircleGeometry(.09, 16), new THREE.MeshBasicMaterial({ color: k === 2 ? new THREE.Color(.2, 2, .6) : new THREE.Color(.25, .2, .2) }), 1.2, 4.78 - k * .26, z + .15, false, false); }
for (const z of [-34, -44, 34, 44]) arvoreUrb(4.4, z); for (const z of [-30, -42, 30, 42]) arvoreUrb(-4.4, z);
for (const [x, z, c] of [[-1.5, -26, '#c0392b'], [1.5, -34, '#e8e4dc'], [-1.5, 22, '#4a4f5c'], [1.5, 30, '#e3b23c'], [-2.1, -40, '#2c6fb0'], [2.1, 40, '#7a8a6a']]) { const g = carro(x, z, c); if (x > 0) g.rotation.y = Math.PI; }
// poste de iluminação da avenida
const POSTES = [], brilhoPosteTex = glowTex;
for (const [px, z, sx] of [[-3.3, -20, 1], [-3.3, -6, 1], [-3.3, 8, 1], [-3.3, 22, 1], [3.45, -16, -1], [3.45, 14, -1]]) {
  add(new THREE.CylinderGeometry(.07, .1, 7, 10), std('#5b6068', { metalness: .4 }), px, 3.5, z); add(box(1.6, .08, .08), std('#5b6068'), px + sx * .7, 6.9, z); add(rbox(.5, .12, .25, .04), std('#3a3d44'), px + sx * 1.4, 6.85, z);
  add(new THREE.BoxGeometry(.42, .02, .18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.1) }), px + sx * 1.4, 6.785, z, false, false);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.6, 1.0, .45), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.set(px + sx * 1.4, 6.7, z); gl.scale.setScalar(2.2); S.add(gl);
  const sp = new THREE.SpotLight('#ffb067', 90, 16, .95, .7, 1.5); sp.position.set(px + sx * 1.4, 6.7, z); sp.target.position.set(px + sx * .3, 0, z); S.add(sp, sp.target); POSTES.push(sp); }
POSTES[1].castShadow = true; POSTES[1].shadow.mapSize.set(1024, 1024); POSTES[1].shadow.bias = -.0008; POSTES[1].shadow.radius = 4;
// faixa de pedestre na frente da Vela e a moto do Rafa no meio-fio
for (let k = 0; k < 8; k++) { const m = add(new THREE.PlaneGeometry(.5, 4.0), std('#e9e6de', { roughness: .8 }), -2.4 + k * .7, .005, -11, false); m.rotation.x = -Math.PI / 2; }
const motoRafa = moto(-2.45, -9.4, '#c0392b', Math.PI);
carro(-2.1, -14, '#e8e4dc'); carro(-2.1, 19, '#2c6fb0');

// ---------- 2. PORTARIA da Vela (interior em x = 60): granito polido, balcão com logo, rádio AM, relógio 4:12, elevadores
const PX = 60;
const granito = ctex(1024, 1024, g => { g.fillStyle = '#d9d4cb'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 60000; i++) { g.fillStyle = ['rgba(60,55,50,.35)', 'rgba(150,140,130,.3)', 'rgba(255,255,255,.35)', 'rgba(120,90,70,.25)'][i % 4]; g.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 3, 1 + rnd() * 3); }
  g.strokeStyle = 'rgba(80,70,60,.35)'; g.lineWidth = 2; for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); } }, [4, 4]);
granito.wrapS = granito.wrapT = THREE.RepeatWrapping;
{ const p = add(new THREE.PlaneGeometry(14, 12), std('#fff', { map: granito, roughness: .18, metalness: .05 }), PX, 0, 0, false); p.rotation.x = -Math.PI / 2; }
const pedraTex = ctex(1024, 1024, g => { for (let y = 0; y < 1024; y += 256) for (let x = 0; x < 1024; x += 512) { const v = 205 + rnd() * 25; g.fillStyle = `rgb(${v},${v - 12},${v - 30})`; g.fillRect(x, y, 512, 256); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '120,100,80' : '255,250,240'},${rnd() * .18})`; g.fillRect(x + rnd() * 512, y + rnd() * 256, 3 + rnd() * 10, 1 + rnd() * 2); } } g.strokeStyle = 'rgba(90,75,60,.6)'; g.lineWidth = 4; for (let y = 0; y <= 1024; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } for (let y = 0; y < 1024; y += 256) for (let x = 0; x <= 1024; x += 512) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 256); g.stroke(); } }, [3, 1.2]);
pedraTex.wrapS = pedraTex.wrapT = THREE.RepeatWrapping;
const paredeLobby = std('#fff', { map: pedraTex, roughness: .7 }), madeira = std('#8a5a36', { roughness: .55 }), inox = std('#c9cdd2', { metalness: .8, roughness: .28 });
add(new THREE.BoxGeometry(14, 4.2, .3), paredeLobby, PX, 2.1, -6); add(new THREE.BoxGeometry(.3, 4.2, 12), paredeLobby, PX - 7, 2.1, 0); add(new THREE.BoxGeometry(.3, 4.2, 12), paredeLobby, PX + 7, 2.1, 0);
add(new THREE.BoxGeometry(14, .2, 12), std('#f4f1ea'), PX, 4.2, 0, false);
{ const rua = ctex(1024, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#070b16'); gr.addColorStop(.55, '#1b2236'); gr.addColorStop(1, '#2a2620'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let x = 0; x < 1024; x += 90 + rnd() * 60) { g.fillStyle = ['#1c2130', '#232838', '#1a1d28'][Math.floor(rnd() * 3)]; const h = 150 + rnd() * 220; g.fillRect(x, 330 - h, 80, h); for (let y = 340 - h; y < 320; y += 30) for (let xx = x + 8; xx < x + 70; xx += 20) { g.fillStyle = rnd() > .6 ? 'rgba(255,210,140,.8)' : 'rgba(10,14,22,.8)'; g.fillRect(xx, y, 12, 16); } }
    g.fillStyle = '#2a2724'; g.fillRect(0, 380, 1024, 132); for (let i = 0; i < 5; i++) { const rg = g.createRadialGradient(100 + i * 210, 330, 0, 100 + i * 210, 330, 90); rg.addColorStop(0, 'rgba(255,180,100,.55)'); rg.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = rg; g.fillRect(0, 200, 1024, 312); }
    g.fillStyle = '#4a5260'; for (let x = 0; x <= 1024; x += 205) g.fillRect(x - 5, 0, 10, 512); });
  const vj = add(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ map: rua, color: new THREE.Color(1.1, 1.1, 1.1) }), PX, 2.0, 5.95, false, false); vj.rotation.y = Math.PI;
  const vj2 = add(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ map: rua, color: new THREE.Color(1.1, 1.1, 1.1) }), PX + 6.84, 2.0, 0, false, false); vj2.rotation.y = -Math.PI / 2; }
const solLobby = new THREE.SpotLight('#ffe7c2', 30, 16, .7, .6); solLobby.position.set(PX + 6.5, 3.5, 3); solLobby.target.position.set(PX - 1, 0, -2); S.add(solLobby, solLobby.target);
for (let x = -5; x <= 5; x += 2.5) for (const z of [-3.5, 0, 3.5]) add(new THREE.CylinderGeometry(.16, .16, .03, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.85, 1.5) }), PX + x, 4.09, z, false, false);   // spots
// painel de madeira ripada atrás do balcão com o logo
{ const rip = ctex(512, 256, g => { g.fillStyle = '#7a4c2c'; g.fillRect(0, 0, 512, 256); for (let x = 0; x < 512; x += 16) { g.fillStyle = x % 32 ? '#8f5c37' : '#6a4024'; g.fillRect(x, 0, 12, 256); } grain(g, 512, 256, 3000, .1); }, [3, 1]);
  add(new THREE.BoxGeometry(6, 3.4, .12), std('#fff', { map: rip, roughness: .6 }), PX, 2.0, -5.8);
  const lg = add(new THREE.PlaneGeometry(3.4, .85), new THREE.MeshBasicMaterial({ map: logoVela, transparent: true, color: new THREE.Color(1.3, 1.28, 1.2) }), PX, 2.75, -5.72, false, false); }
// balcão curvo de recepção
{ const sh = new THREE.Shape(); sh.absarc(0, 0, 1.6, Math.PI * 1.1, Math.PI * 1.9, false); sh.absarc(0, 0, 1.25, Math.PI * 1.9, Math.PI * 1.1, true);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelSize: .02, bevelThickness: .02 }); const b = add(bg, std('#efe7da', { roughness: .3 }), PX, 0, -2.75); b.rotation.x = -Math.PI / 2; b.scale.set(1, 1, 1);
  const tampo = new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false }); const tp = add(tampo, std('#2b2724', { roughness: .2, metalness: .2 }), PX, 1.12, -2.75); tp.rotation.x = -Math.PI / 2; tp.scale.set(1.04, 1.04, 1);
  const fr = add(new THREE.PlaneGeometry(1.4, .35), new THREE.MeshBasicMaterial({ map: logoVela, transparent: true, color: new THREE.Color(.45, .55, .55) }), PX, .7, -1.13, false, false); }
// em cima do balcão: rádio AM, livro de protocolo, caneta, monitor
const radio = new THREE.Group(); radio.position.set(PX - .55, 1.2, -1.45); S.add(radio);
{ const c = new THREE.Mesh(rbox(.34, .2, .12, .03), std('#6e4a2e', { roughness: .5 })); c.position.y = .1; radio.add(c);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(.14, .08), std('#e8d9a8', { emissive: '#3a2f10' })); d.position.set(.06, .12, .061); radio.add(d);
  const al = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .005, 20), std('#c9c1b0', { metalness: .3 })); al.rotation.x = Math.PI / 2; al.position.set(-.09, .1, .062); radio.add(al);
  const an = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .45, 6), inox); an.position.set(.14, .4, 0); an.rotation.z = -.3; radio.add(an);
  const vis = ctex(256, 128, g => { g.fillStyle = '#e8d9a8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#3a2f10'; g.font = 'bold 30px monospace'; g.fillText('AM 1040', 40, 50); g.fillText('04:12', 70, 100); }); d.material.map = vis; }
const livro = add(new THREE.BoxGeometry(.42, .03, .3), std('#1f3d7a'), PX + .1, 1.215, -1.35); const folha = add(new THREE.BoxGeometry(.38, .005, .28), std('#f4f1e8'), PX + .1, 1.235, -1.35);
const caneta = add(new THREE.CylinderGeometry(.006, .006, .14, 8), std('#1a1a1a'), PX + .15, 1.25, -1.3); caneta.rotation.z = Math.PI / 2;
add(rbox(.5, .32, .04, .01), std('#1b1c20'), PX + 1.05, 1.42, -1.6).rotation.y = -.45;
// elevadores de inox, relógio na parede (4:12), plantas, sofá de espera
for (const x of [-4.2, -2.6]) { add(new THREE.BoxGeometry(1.1, 2.3, .06), inox, PX + x, 1.15, -5.82); add(new THREE.BoxGeometry(.012, 2.3, .07), std('#5a5e64'), PX + x, 1.15, -5.8); add(new THREE.BoxGeometry(.3, .08, .02), std('#111', { emissive: '#ff6a2a' }), PX + x, 2.5, -5.8); }
const relogio = ctex(256, 256, g => { g.fillStyle = '#f7f4ee'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2b2724'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#2b2724'; g.fillRect(128 + Math.sin(a) * 96 - 3, 128 - Math.cos(a) * 96 - 10, 6, 20); }
  const ang = (h, l, w) => { g.save(); g.translate(128, 128); g.rotate(h); g.fillStyle = '#2b2724'; g.fillRect(-w / 2, -l, w, l); g.restore(); }; ang((4 + 12 / 60) / 12 * Math.PI * 2, 60, 10); ang(12 / 60 * Math.PI * 2, 90, 6); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill(); });
{ const r = add(new THREE.CircleGeometry(.36, 32), std('#fff', { map: relogio, roughness: .5 }), PX + 4.2, 3.1, -5.82, false); }
for (const [x, z] of [[-6.2, -5.2], [6.2, -5.2], [6.2, 3]]) { add(new THREE.CylinderGeometry(.3, .24, .6, 16), std('#2b2724'), PX + x, .3, z); for (let k = 0; k < 7; k++) { const f = add(new THREE.ConeGeometry(.12, 1.1, 6), std(['#3f7a32', '#5f9a46'][k % 2]), PX + x + Math.sin(k * 2.4) * .18, 1.1, z + Math.cos(k * 2.4) * .18); f.rotation.set(Math.sin(k) * .35, 0, Math.cos(k * 1.7) * .35); } }
add(rbox(2.2, .45, .8, .1), std('#4a4f5c'), PX + 4.6, .4, 2.2); add(rbox(2.2, .5, .2, .08), std('#4a4f5c'), PX + 4.6, .8, 2.6);
// poeira suspensa (parada no "tempo do Ademir")
const poeiraLobby = [...Array(70)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.4, 1.25, 1.0), transparent: true, opacity: .25 + rnd() * .3, depthWrite: false })); s.position.set(PX + (rnd() - .5) * 6, .8 + rnd() * 2.6, -3 + rnd() * 5); s.scale.setScalar(.012 + rnd() * .02); s.userData.v = rnd(); S.add(s); return s; });
const luzLobby = [new THREE.PointLight('#ffe2b8', 6, 12, 1.6), new THREE.PointLight('#ffe9c8', 4, 10, 1.6)]; luzLobby[0].position.set(PX, 3.6, -1.5); luzLobby[1].position.set(PX + 3, 3.6, 2.5); S.add(...luzLobby);

// ---------- 3. CORREDOR do 2º andar da Vela (x = 300): eixo +z, largura 2,6 m, pé-direito 2,8 m; luminárias que apagam uma a uma
const preto = std('#1c1d22', { roughness: .35 });
const CX = 300, CH = 2.8, CZ0 = -2, CZ1 = 27;
const vinil = ctex(512, 512, g => { g.fillStyle = '#b9bcbc'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > .5 ? `rgba(255,255,255,${rnd() * .12})` : `rgba(50,55,60,${rnd() * .14})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  g.strokeStyle = 'rgba(80,85,90,.35)'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(60,55,50,${.05 + rnd() * .06})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 60, 10 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } }, [2.2, 24]);
{ const p = add(new THREE.PlaneGeometry(2.6, CZ1 - CZ0), std('#fff', { map: vinil, roughness: .22, metalness: .05 }), CX, 0, (CZ0 + CZ1) / 2, false); p.rotation.x = -Math.PI / 2; }
const paredeCorTex = ctex(1024, 512, g => { g.fillStyle = '#e7e2d6'; g.fillRect(0, 0, 1024, 512); grain(g, 1024, 512, 9000, .05);
  g.fillStyle = '#3f5a62'; g.fillRect(0, 330, 1024, 182); g.fillStyle = '#2f454c'; g.fillRect(0, 326, 1024, 10); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 338, 1024, 4);
  g.fillStyle = '#23262b'; g.fillRect(0, 494, 1024, 18); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(60,50,40,${.04 + rnd() * .05})`; g.fillRect(rnd() * 1024, 340 + rnd() * 140, 30 + rnd() * 80, 4 + rnd() * 10); } });
paredeCorTex.wrapS = THREE.RepeatWrapping; paredeCorTex.repeat.set((CZ1 - CZ0) / 5, 1);
for (const sx of [-1, 1]) { const w = add(new THREE.PlaneGeometry(CZ1 - CZ0, CH), std('#fff', { map: paredeCorTex, roughness: .8 }), CX + sx * 1.3, CH / 2, (CZ0 + CZ1) / 2, false); w.rotation.y = -sx * Math.PI / 2; }
const forroTex = ctex(256, 256, g => { g.fillStyle = '#e9e8e3'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(120,120,115,${rnd() * .18})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } g.strokeStyle = '#b9b9b2'; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256); }, [4.3, 48]);
{ const f = add(new THREE.PlaneGeometry(2.6, CZ1 - CZ0), std('#fff', { map: forroTex, roughness: .9 }), CX, CH, (CZ0 + CZ1) / 2, false, false); f.rotation.x = Math.PI / 2; }
// parede do fundo com porta dupla e a placa SAÍDA (fica acesa no escuro)
add(new THREE.BoxGeometry(2.6, CH, .1), std('#e7e2d6', { roughness: .8 }), CX, CH / 2, CZ1 + .05, false);
for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(.62, 2.1, .05), std('#7d8a8f', { roughness: .4, metalness: .3 }), CX + sx * .32, 1.05, CZ1 - .03); add(new THREE.BoxGeometry(.04, .3, .04), inox, CX + sx * .06, 1.05, CZ1 - .08); }
add(new THREE.BoxGeometry(.04, 2.1, .06), std('#2b2d33'), CX, 1.05, CZ1 - .04);
const saidaTex = ctex(256, 96, g => { g.fillStyle = '#0d7a3a'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#eafff0'; g.font = '800 54px RC'; g.fillText('SAÍDA', 60, 66); g.beginPath(); g.moveTo(22, 48); g.lineTo(46, 28); g.lineTo(46, 68); g.fill(); });
const saidaMat = new THREE.MeshBasicMaterial({ map: saidaTex, color: new THREE.Color(1.5, 1.5, 1.5) });
add(new THREE.BoxGeometry(.56, .22, .06), std('#e9e9e4'), CX, 2.42, CZ1 - .05); add(new THREE.PlaneGeometry(.5, .19), saidaMat, CX, 2.42, CZ1 - .085, false, false).rotation.y = Math.PI;
const luzSaida = new THREE.PointLight('#38ff8a', .5, 9, 1.4); luzSaida.position.set(CX, 2.3, CZ1 - .4); S.add(luzSaida);
// portas de madeira com visor de vidro aramado (salas escuras) e placas
const placaTex = (txt) => ctex(256, 64, g => { g.fillStyle = '#2b2f36'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#e9f3f5'; g.font = 'bold 30px sans-serif'; g.fillText(txt, 16, 43); g.fillStyle = '#7fe0d0'; g.fillRect(0, 58, 256, 6); });
const visorTex = ctex(64, 128, g => { g.fillStyle = '#0c1118'; g.fillRect(0, 0, 64, 128); g.strokeStyle = 'rgba(160,170,180,.35)'; g.lineWidth = 1; for (let i = -128; i < 128; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); } });
[[-1, 3.2, 'LAB 01'], [1, 6.0, 'ARQUIVO'], [-1, 10.4, 'LAB 02'], [1, 13.0, 'SALA 204'], [-1, 17.6, 'LAB 03'], [1, 21.5, 'RESTRITO'], [-1, 24.0, 'DEPÓSITO']].forEach(([sx, z, txt]) => {
  const x = CX + sx * 1.27, ry = -sx * Math.PI / 2;
  add(new THREE.BoxGeometry(.06, 2.2, 1.04), std('#d9d6cc'), CX + sx * 1.29, 1.1, z); add(new THREE.BoxGeometry(.05, 2.08, .9), std('#8a5a36', { roughness: .5 }), x, 1.04, z);
  const v = add(new THREE.PlaneGeometry(.18, .42), std('#fff', { map: visorTex, roughness: .1, metalness: .3 }), x - sx * .03, 1.5, z + .22, false, false); v.rotation.y = ry;
  add(new THREE.SphereGeometry(.035, 12, 10), std('#c9cdd2', { metalness: .8, roughness: .25 }), x - sx * .05, 1.02, z - .34);
  const pl = add(new THREE.PlaneGeometry(.42, .105), new THREE.MeshBasicMaterial({ map: placaTex(txt), color: new THREE.Color(.9, .9, .9) }), x - sx * .035, 1.72, z - .18, false, false); pl.rotation.y = ry; });
// extintor, bebedouro, banco, quadro de avisos, câmera de segurança, eletrocalha
add(new THREE.BoxGeometry(.08, .7, .4), std('#a3241b'), CX - 1.25, 1.25, 8.4); add(new THREE.CylinderGeometry(.08, .08, .5, 14), std('#d22b20', { roughness: .35 }), CX - 1.15, 1.22, 8.4);
add(rbox(.32, 1.0, .32, .03), std('#dcdcd6'), CX - 1.1, .5, 12.2); add(new THREE.CylinderGeometry(.13, .13, .38, 16), std('#9fd3e6', { transparent: true, opacity: .7, roughness: .1 }), CX - 1.1, 1.2, 12.2);
add(rbox(1.4, .08, .4, .02), std('#5b4a3c'), CX + 1.0, .45, 8.2); for (const dz of [-.6, .6]) add(new THREE.BoxGeometry(.32, .45, .06), std('#2b2d33'), CX + 1.0, .22, 8.2 + dz);
{ const qa = ctex(512, 256, g => { g.fillStyle = '#b98a52'; g.fillRect(0, 0, 512, 256); grain(g, 512, 256, 2400, .14); for (let i = 0; i < 7; i++) { g.fillStyle = ['#fff', '#f3e9a8', '#bfe3e8'][i % 3]; g.fillRect(20 + i * 70, 30 + (i % 2) * 90, 60, 80); } });
  add(new THREE.PlaneGeometry(1.3, .65), std('#fff', { map: qa }), CX + 1.29, 1.55, 16.0, false, false).rotation.y = -Math.PI / 2; }
add(new THREE.BoxGeometry(.18, .1, CZ1 - CZ0), std('#9aa0a6', { metalness: .5, roughness: .4 }), CX + 1.05, CH - .18, (CZ0 + CZ1) / 2);
// obstáculos no escuro: carrinho de limpeza (desvia pra ESQUERDA) e placa do forro caída (ABAIXA)
const OBST_Z1 = 10.6, OBST_Z2 = 11.55;
{ const c = new THREE.Group(); c.position.set(CX - .62, 0, OBST_Z1); S.add(c); peca(c, rbox(.5, .5, .8, .04), std('#2f6fb8', { roughness: .5 }), 0, .45, 0); peca(c, new THREE.CylinderGeometry(.17, .15, .42, 16), std('#f3b734'), 0, .9, -.18);
  peca(c, new THREE.CylinderGeometry(.012, .012, 1.1, 6), std('#c9cdd2'), .12, 1.1, .2).rotation.z = .2; for (const [x, z] of [[-.2, -.32], [.2, -.32], [-.2, .32], [.2, .32]]) peca(c, new THREE.SphereGeometry(.05, 10, 8), preto, x, .05, z); }
const forroCaido = add(new THREE.BoxGeometry(1.5, .03, .62), std('#e9e8e3', { roughness: .9 }), CX + .05, 1.68, OBST_Z2); forroCaido.rotation.set(.32, 0, .1);
// LUMINÁRIAS: placa acesa + luz; cada uma pode apagar
const LUM_CORR = [];
for (let z = 0.5; z < CZ1 - .5; z += 3) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 2.35, 2.3) });
  add(new THREE.BoxGeometry(.62, .05, 1.22), std('#d7d9db'), CX, CH - .01, z, false, false); const p = add(new THREE.BoxGeometry(.56, .02, 1.16), m, CX, CH - .04, z, false, false);
  const l = new THREE.PointLight('#f2f7ff', 3.2, 7.5, 1.5); l.position.set(CX, CH - .35, z); S.add(l); LUM_CORR.push({ z, mat: m, luz: l, base: 3.2 }); void p; }
function luzesCorredor(nApagadas, piscando = -1, t = 0) {   // apaga a partir do fundo (z grande) vindo na direção da câmera
  const ord = [...LUM_CORR].sort((a, b) => b.z - a.z);
  hemi.intensity = .025 + .115 * (1 - nApagadas / LUM_CORR.length);
  ord.forEach((L, i) => { let on = i >= nApagadas ? 1 : 0; if (i === piscando) on = (Math.sin(t * 61) > .2 || Math.sin(t * 23) > .7) ? 1 : 0; L.luz.intensity = L.base * on; L.mat.color.setRGB(2.3 * on + .06, 2.35 * on + .06, 2.3 * on + .06); });
}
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
  for (const c of [u.uAmb.value, u.uKey.value]) { const m = Math.max(c.r, c.g, c.b); if (m > 1.6) c.multiplyScalar(1.6 / m); }
  { const m = Math.max(u.uRim.value.r, u.uRim.value.g, u.uRim.value.b); if (m > 1.4) u.uRim.value.multiplyScalar(1.4 / m); }
  const f = cena.fog; if (f && f.isFog) { const dist = cam.position.distanceTo(peito); u.uFog.value = THREE.MathUtils.clamp((dist - f.near) / (f.far - f.near), 0, 1); u.uFogC.value.copy(f.color); } else u.uFog.value = 0;
  u.uBrilho.value.setRGB(0, 0, 0); u.uVisao.value = extra.visao || 0; u.uVK.value = extra.vk ?? .6;
}
// posição da mão no mundo (usa a geometria do SVG, já com a vista e a rotação do boneco)
function naMao(b, pose, lado, off = [.02, .07, .1]) {
  const p = RAFA.pulso(pose, lado > 0 ? 1 : -1), v = new THREE.Vector3(p[0] * U + off[0], -p[1] * U + off[1], off[2]);
  b.grupo.updateMatrixWorld(true); return b.grupo.localToWorld(v);
}
// ================================================ ciência 2: o TUBARÃO no escuro do mar (cena SM) — poros do focinho e o peixe escondido na areia
const SM = new THREE.Scene(); SM.background = ctex(16, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1d6a8a'); gr.addColorStop(.35, '#0c3550'); gr.addColorStop(1, '#03101c'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
SM.fog = new THREE.FogExp2('#062a40', .085);
const hemiSM = new THREE.HemisphereLight('#7fc6e6', '#06121c', 1.2); SM.add(hemiSM); const dirSM = new THREE.DirectionalLight('#bfe8ff', 2.2); dirSM.position.set(1, 6, 2); SM.add(dirSM);
const areiaTex = ctex(1024, 1024, g => { g.fillStyle = '#9a8a66'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 40000; i++) { g.fillStyle = rnd() > .5 ? `rgba(230,215,180,${rnd() * .18})` : `rgba(60,50,35,${rnd() * .18})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(70,60,40,.35)'; g.lineWidth = 6; for (let y = 0; y < 1024; y += 40) { g.beginPath(); for (let x = 0; x <= 1024; x += 16) { const yy = y + Math.sin(x * .02 + y) * 8; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } }, [6, 6]);
const areia = new THREE.Mesh(new THREE.PlaneGeometry(60, 60, 80, 80), new THREE.MeshStandardMaterial({ map: areiaTex, roughness: 1 }));
{ const p = areia.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * .4) * .12 + Math.sin(y * .3 + 1) * .15 + .35 * Math.exp(-((x - 3) ** 2 + (y - .5) ** 2) / .6)); } areia.geometry.computeVertexNormals(); }
areia.rotation.x = -Math.PI / 2; areia.position.y = -2; SM.add(areia);
for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.3 + rnd() * .5), new THREE.MeshStandardMaterial({ color: '#4a4f52', roughness: .9 })); r.position.set(-8 + rnd() * 16, -2, -3 - rnd() * 6); r.scale.y = .6; SM.add(r); }
for (let i = 0; i < 14; i++) { const a = new THREE.Group(); a.position.set(-9 + rnd() * 18, -2, -2 - rnd() * 8); SM.add(a); for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.05, .8 + rnd() * .8, 5), new THREE.MeshStandardMaterial({ color: ['#2f6a4a', '#3f7a52', '#1f5a3a'][k % 3], roughness: .8 })); f.position.set((rnd() - .5) * .4, .4, (rnd() - .5) * .4); f.rotation.z = (rnd() - .5) * .5; a.add(f); } }   // algas
const raioTex = ctex(64, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(200,240,255,.55)'); gr.addColorStop(1, 'rgba(200,240,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 64, 512); });
const raios = [...Array(8)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + rnd(), 14), new THREE.MeshBasicMaterial({ map: raioTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .35, fog: false })); m.position.set(-6 + i * 1.8, 4, -4 + rnd() * 3); m.rotation.z = .25; m.userData.f = rnd() * 6; SM.add(m); return m; });
const neve = [...Array(120)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.8, .95, 1), transparent: true, opacity: .35, depthWrite: false })); s.userData = { x: (rnd() - .5) * 16, y: rnd() * 7 - 2.5, z: (rnd() - .5) * 10, v: .05 + rnd() * .1 }; s.scale.setScalar(.03 + rnd() * .04); SM.add(s); return s; });
// TUBARÃO: corpo fusiforme (torno) com contra-sombreamento, nadadeiras, guelras, olho, boca, poros no focinho
const TUB = new THREE.Group(); SM.add(TUB);
const rTub = x => { const u = (x + 3) / 4.3; if (u < .7) return .05 + .5 * Math.sin(Math.PI / 2 * Math.pow(Math.max(0, u) / .7, .8)); const v = Math.min(1, (u - .7) / .3); return .55 * Math.cos(v * Math.PI / 2 * .96) * (1 - .25 * v) + .02; };
const caudaG = new THREE.Group(); TUB.add(caudaG); caudaG.position.x = -1.2;
{ const perfil = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = -3.0 + u * 4.3; let r; if (u < .7) r = .05 + .5 * Math.sin(Math.PI / 2 * Math.pow(u / .7, .8)); else { const v = (u - .7) / .3; r = .55 * Math.cos(v * Math.PI / 2 * .96) * (1 - .25 * v) + .02; } perfil.push(new THREE.Vector2(r, y)); }
  const geo = new THREE.LatheGeometry(perfil, 48); const p = geo.attributes.position, cor = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const cima = -x; const k = THREE.MathUtils.smoothstep(cima, -.12, .12); const c = new THREE.Color('#f2f0e8').lerp(new THREE.Color('#5a6f84'), k); if (y > .9) c.lerp(new THREE.Color('#6d8396'), .2); cor.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); geo.rotateZ(-Math.PI / 2); geo.scale(1, .92, .8); geo.computeVertexNormals();
  const corpo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .05 })); TUB.add(corpo); }
const pele = new THREE.MeshStandardMaterial({ color: '#5a6f84', roughness: .55, side: THREE.DoubleSide });
function barbatana(pts, esp = .05) { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) sh.quadraticCurveTo(...pts[i]); return new THREE.ExtrudeGeometry(sh, { depth: esp, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }); }
{ const d = new THREE.Mesh(barbatana([[-.5, 0], [-.1, .2, .1, .85], [.35, .05, .45, 0]]), pele); d.position.set(-.1, .38, -.025); TUB.add(d);            // dorsal
  for (const sz of [-1, 1]) { const p = new THREE.Mesh(barbatana([[0, 0], [-.3, -.2, -.85, -.55], [-.2, -.15, .3, -.05]]), pele); p.position.set(.45, -.25, sz * .32); p.rotation.x = sz * .5; TUB.add(p); }   // peitorais
  const c = new THREE.Mesh(barbatana([[0, .05], [-.5, .4, -.95, 1.0], [-.6, .3, -.5, .02], [-.6, -.2, -.75, -.6], [-.3, -.2, 0, -.05]]), pele); c.position.set(-1.75, 0, -.025); caudaG.add(c);   // caudal (lobo de cima maior)
  const sd = new THREE.Mesh(barbatana([[0, 0], [-.1, .15, -.2, .3], [.05, .05, .15, 0]], .03), pele); sd.position.set(-1.0, .2, -.015); caudaG.add(sd); }
for (const sz of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.034, 16, 12), new THREE.MeshStandardMaterial({ color: '#050608', roughness: .1, metalness: .3 })); o.position.set(.95, .06, sz * rTub(.95) * .8 * .93); TUB.add(o);
  for (let k = 0; k < 5; k++) { const gl = new THREE.Mesh(new THREE.BoxGeometry(.012, .2, .02), new THREE.MeshStandardMaterial({ color: '#2a3542' })); gl.position.set(.55 - k * .07, -.02, sz * rTub(.55 - k * .07) * .8 * .98); gl.rotation.z = .2; TUB.add(gl); } }
{ const b = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 6, 24, Math.PI * .8), new THREE.MeshStandardMaterial({ color: '#3a2a2e' })); b.position.set(.95, -.18, 0); b.rotation.set(Math.PI / 2, 0, Math.PI * 1.1); TUB.add(b); }
// poros (ampolas de Lorenzini): pontinhos escuros no focinho que acendem
const POROS = [], porosLuz = [];
for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 2, x = .9 + rnd() * .34; const r = rTub(x) * 1.01; const p = new THREE.Vector3(x, Math.cos(a) * r * .92, Math.sin(a) * r * .8);
  if (Math.cos(a) > .35 && rnd() > .25) continue; POROS.push(p);
  const d = new THREE.Mesh(new THREE.SphereGeometry(.011, 8, 6), new THREE.MeshStandardMaterial({ color: '#1a1e24' })); d.position.copy(p); TUB.add(d);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.5, 2.4, 2.1), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false })); s.position.set(p.x + .01, p.y * 1.04, p.z * 1.04); s.scale.setScalar(.06); s.visible = false; TUB.add(s); porosLuz.push(s); }
// PEIXE enterrado na areia (só os olhos e o lombo de fora) + campo elétrico pulsando
const PEIXE = new THREE.Group(); PEIXE.position.set(3, -2 + Math.sin(3 * .4) * .12 + Math.sin(.5 * .3 + 1) * .15 + .35 - .06, -.5); SM.add(PEIXE);
{ const c = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 16), new THREE.MeshStandardMaterial({ color: '#b9a37a', roughness: .8 })); c.scale.set(1.4, .32, .9); PEIXE.add(c);
  for (const sz of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 10), new THREE.MeshStandardMaterial({ color: '#f2efe0', roughness: .3 })); o.position.set(.18, .08, sz * .08); PEIXE.add(o); const pu = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), new THREE.MeshStandardMaterial({ color: '#050505' })); pu.position.set(.2, .1, sz * .09); PEIXE.add(pu); } }
const campo = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 6, 80), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 2.4, 2.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.rotation.x = Math.PI / 2; m.visible = false; PEIXE.add(m); return m; });
const linhasCampo = [];
for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * Math.sin(u) * .9, Math.sin(u) * .55 - .05, Math.sin(a) * Math.sin(u) * .9).add(new THREE.Vector3(Math.cos(u) * .35, 0, 0))); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .008, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(.4, 2.0, 1.7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); PEIXE.add(m); linhasCampo.push(m); }
function mar(t, kPoros, kCampo, xTub, virar) {
  raios.forEach(r => { r.material.opacity = .22 + .12 * Math.sin(t * .8 + r.userData.f); r.position.x += 0; });
  neve.forEach(s => { const d = s.userData; s.position.set(d.x + Math.sin(t * .3 + d.z) * .2, d.y - ((t * d.v) % 7) + (d.y - ((t * d.v) % 7) < -2.5 ? 7 : 0), d.z); });
  TUB.position.set(xTub, -.4 + Math.sin(t * .7) * .06, 0); TUB.rotation.set(0, -virar * .55 + Math.sin(t * 2.2) * .05, -virar * .1); caudaG.rotation.y = Math.sin(t * 4.4) * .3;
  porosLuz.forEach((s, i) => { const on = kPoros > (i % 10) / 10; s.visible = on && kPoros > 0; s.material.opacity = .5 + .5 * Math.sin(t * 9 + i); s.scale.setScalar(.022 + .012 * kPoros); });
  campo.forEach((m, i) => { const f = (t * .9 + i / 5) % 1; m.visible = kCampo > 0; m.scale.setScalar(.3 + f * 1.8); m.material.opacity = kCampo * (1 - f) * .9; });
  linhasCampo.forEach((m, i) => { m.material.opacity = kCampo * (.35 + .35 * Math.sin(t * 6 + i)); });
}
// ================================================ ciência 3: cena SA — (a) ARQUIVO anos 70: aquário com fios na areia (sépia), (b) água × ar, (c) banheira e secador
const SA = new THREE.Scene(); SA.background = new THREE.Color('#15120f');
const hemiSA = new THREE.HemisphereLight('#fff1da', '#3a3026', 1.0); SA.add(hemiSA);
const keySA = new THREE.DirectionalLight('#fff0d8', 1.8); keySA.position.set(-3, 6, 5); SA.add(keySA, keySA.target);
const addA = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); SA.add(m); return m; };
const vidroA = new THREE.MeshStandardMaterial({ color: '#e8f4f2', roughness: .05, metalness: .1, transparent: true, opacity: .22, depthWrite: false });
const aguaA = new THREE.MeshStandardMaterial({ color: '#3f7f78', roughness: .1, transparent: true, opacity: .42, depthWrite: false });
// (a) laboratório antigo: piso de vinil xadrez, azulejo verde-claro, bancada de madeira, prateleiras, pôster do tubarão, luminária
{ const piso = ctex(512, 512, g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#c9b28a' : '#7a5f45'; g.fillRect(x * 64, y * 64, 64, 64); } grain(g, 512, 512, 8000, .1); }, [4, 4]);
  const p = addA(new THREE.PlaneGeometry(10, 8), std('#fff', { map: piso, roughness: .5 }), 0, 0, 0); p.rotation.x = -Math.PI / 2;
  const az = ctex(512, 512, g => { g.fillStyle = '#b9d3b4'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(80,100,80,.5)'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } grain(g, 512, 512, 6000, .08); }, [3, 1]);
  addA(new THREE.PlaneGeometry(10, 3.2), std('#fff', { map: az, roughness: .4 }), 0, 1.6, -2.6);
  const tabua = std('#8a5a36', { roughness: .6 });
  addA(new THREE.BoxGeometry(3.6, .06, 1.1), tabua, 0, .85, -1.25); for (const [x, z] of [[-1.7, -.75], [1.7, -.75], [-1.7, -1.75], [1.7, -1.75]]) addA(new THREE.BoxGeometry(.07, .85, .07), std('#3a2a1c'), x, .42, z);
  for (const y of [2.0, 2.5]) { addA(new THREE.BoxGeometry(2.4, .04, .3), tabua, -2.6, y, -2.42); for (let k = 0; k < 6; k++) addA(new THREE.CylinderGeometry(.05 + rnd() * .03, .06, .16 + rnd() * .1, 12), [vidroA, std('#7a5f45'), std('#c9b28a')][k % 3], -3.6 + k * .4, y + .1, -2.42); }
  const pos = ctex(256, 384, g => { g.fillStyle = '#efe3c8'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#3a2a1c'; g.font = 'bold 22px serif'; g.fillText('ELASMOBRÂNQUIOS', 26, 40); g.fillStyle = '#6a7a86';
    g.beginPath(); g.moveTo(30, 200); g.quadraticCurveTo(110, 140, 220, 190); g.lineTo(240, 170); g.lineTo(236, 210); g.quadraticCurveTo(120, 240, 30, 200); g.fill(); g.beginPath(); g.moveTo(110, 160); g.lineTo(130, 120); g.lineTo(150, 165); g.fill();
    g.fillStyle = '#3a2a1c'; g.font = '15px serif'; g.fillText('ampolas de Lorenzini', 40, 280); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(215 + (i % 3) * 7, 185 + Math.floor(i / 3) * 6, 2, 0, 7); g.fill(); } });
  addA(new THREE.PlaneGeometry(.75, 1.12), std('#fff', { map: pos, roughness: .8 }), 2.6, 1.85, -2.58);
  addA(new THREE.BoxGeometry(1.4, .06, .22), std('#d9d4ca'), 0, 2.75, -1.2); addA(new THREE.BoxGeometry(1.3, .02, .16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.95, 1.75) }), 0, 2.715, -1.2);
  const lp = new THREE.PointLight('#fff3dc', 6, 7, 1.5); lp.position.set(0, 2.5, -1.0); SA.add(lp); }
// aquário: vidro, água, areia, bolhas
const AQ = { x: 0, y: .88, z: -1.25, w: 2.0, h: .78, d: .66 };
{ const { x, y, z, w, h, d } = AQ;
  for (const [sx, sz, ww, dd] of [[0, d / 2, w, .012], [0, -d / 2, w, .012], [w / 2, 0, .012, d], [-w / 2, 0, .012, d]]) addA(new THREE.BoxGeometry(ww, h, dd), vidroA, x + sx, y + h / 2, z + sz);
  for (const [sx, sz, ww, dd] of [[0, d / 2, w + .03, .03], [0, -d / 2, w + .03, .03], [w / 2, 0, .03, d], [-w / 2, 0, .03, d]]) { addA(new THREE.BoxGeometry(ww, .035, dd), std('#2b2d33', { metalness: .4 }), x + sx, y + h, z + sz); addA(new THREE.BoxGeometry(ww, .035, dd), std('#2b2d33', { metalness: .4 }), x + sx, y + .018, z + sz); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) addA(new THREE.BoxGeometry(.03, h, .03), std('#2b2d33', { metalness: .4 }), x + sx * w / 2, y + h / 2, z + sz * d / 2);
  addA(new THREE.BoxGeometry(w - .02, h - .12, d - .02), aguaA, x, y + (h - .12) / 2 + .02, z);
  const sup = addA(new THREE.PlaneGeometry(w - .02, d - .02), new THREE.MeshStandardMaterial({ color: '#cfe8e2', roughness: .05, transparent: true, opacity: .35, depthWrite: false }), x, y + h - .1, z); sup.rotation.x = -Math.PI / 2;
  addA(new THREE.BoxGeometry(w - .02, .1, d - .02), std('#fff', { map: areiaTex, roughness: 1 }), x, y + .07, z); }
const AREIA_Y = AQ.y + .12;
// eletrodos (dois fios enterrados) ligados no aparelho; isca de peixe do outro lado
const ELET = [[-.62, -1.2], [-.44, -1.32]];
const cobre = std('#c8783a', { metalness: .7, roughness: .3 }), fioPreto = std('#151515', { roughness: .6 });
const APAR = new THREE.Vector3(1.45, .88, -1.15);
ELET.forEach(([ex, ez], i) => { addA(new THREE.CylinderGeometry(.02, .02, .012, 16), cobre, ex, AREIA_Y - .003, ez); addA(new THREE.SphereGeometry(.014, 10, 8), cobre, ex, AREIA_Y + .006, ez);
  const zb = AQ.z - AQ.d / 2, rim = AQ.y + AQ.h, mat = i ? std('#a8231b') : fioPreto;
  const cam = [[ex, AREIA_Y, ez], [ex + .02, AREIA_Y + .08, zb + .05], [ex + .04, rim - .02, zb + .04], [ex + .07, rim + .05, zb], [ex + .12, rim - .05, zb - .04], [ex + .4, AQ.y + .06, zb - .07 - .02 * i], [APAR.x - .2, APAR.y + .02, zb - .05], [APAR.x - .12, APAR.y + .12, APAR.z - .05 + i * .05]];
  for (let k = 0; k < cam.length - 1; k++) cano(SA, cam[k], cam[k + 1], .006, mat); });
// isca: pedaço de filé de peixe (carne rosada com a pele prateada por cima)
const isca = new THREE.Group(); isca.position.set(.58, AREIA_Y + .02, -1.18); SA.add(isca);
{ const prata = std('#c3ccd2', { metalness: .45, roughness: .3 }), corpo = new THREE.Mesh(new THREE.SphereGeometry(.05, 24, 14), prata); corpo.scale.set(1.6, .28, .62); isca.add(corpo);   // sardinha deitada de lado
  const dorso = new THREE.Mesh(new THREE.SphereGeometry(.05, 24, 14, 0, Math.PI * 2, 0, Math.PI * .3), std('#4a5f72', { metalness: .3, roughness: .35 })); dorso.scale.set(1.58, .3, .64); dorso.position.y = .002; dorso.rotation.x = .2; isca.add(dorso);
  const rabo = new THREE.Mesh(new THREE.ConeGeometry(.032, .05, 3), prata); rabo.rotation.z = -Math.PI / 2; rabo.scale.set(1, 1, .25); rabo.position.set(-.1, 0, 0); isca.add(rabo);
  const olho = new THREE.Mesh(new THREE.SphereGeometry(.008, 10, 8), std('#111')); olho.position.set(.058, .009, .016); isca.add(olho);
  const corte = new THREE.Mesh(new THREE.CircleGeometry(.03, 16), std('#d9907c', { roughness: .5 })); corte.position.set(.082, 0, 0); corte.rotation.y = Math.PI / 2; corte.scale.set(.45, 1, 1); isca.add(corte); isca.rotation.y = .5; }
const cheiro = [...Array(18)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex, color: new THREE.Color(.95, .85, .75), transparent: true, depthWrite: false, opacity: .25 })); s.userData = { ph: rnd(), a: rnd() * 6 }; SA.add(s); return s; });
const bolhas = [...Array(16)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.9, 1, 1), transparent: true, opacity: .5, depthWrite: false })); s.scale.setScalar(.012 + rnd() * .01); s.userData = { ph: rnd() }; SA.add(s); return s; });
const nuvemAreia = [...Array(26)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex, color: new THREE.Color(.85, .76, .58), transparent: true, depthWrite: false })); s.userData = { a: rnd() * 6.28, v: .4 + rnd() * .8 }; s.visible = false; SA.add(s); return s; });
// aparelho (estimulador): caixa bege com mostrador de ponteiro, botões e chaves
const ponteiro = new THREE.Group();
{ const c = new THREE.Group(); c.position.copy(APAR); c.rotation.y = -.35; SA.add(c);
  peca(c, rbox(.5, .32, .34, .02), std('#d9cfb4', { roughness: .5 }), 0, .16, 0);
  const mostr = ctex(256, 160, g => { g.fillStyle = '#f2ead2'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#3a2a1c'; g.lineWidth = 3; g.beginPath(); g.arc(128, 150, 110, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.15 + .07 * i); g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 150 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 112, 150 + Math.sin(a) * 112); g.stroke(); } g.fillStyle = '#3a2a1c'; g.font = 'bold 18px serif'; g.fillText('µV', 116, 120); });
  peca(c, new THREE.PlaneGeometry(.2, .125), std('#fff', { map: mostr }), -.1, .21, .172); ponteiro.position.set(-.1, .155, .175); c.add(ponteiro); peca(ponteiro, new THREE.BoxGeometry(.003, .085, .002), std('#a8231b'), 0, .042, 0);
  for (let k = 0; k < 3; k++) { const b = peca(c, new THREE.CylinderGeometry(.022, .022, .02, 16), std('#2b2724'), .07 + k * .06, .22, .18); b.rotation.x = Math.PI / 2; }
  for (let k = 0; k < 3; k++) { peca(c, new THREE.CylinderGeometry(.006, .006, .04, 8), inox, .07 + k * .06, .1, .19).rotation.x = 1.2; }
  const plq = ctex(256, 48, g => { g.fillStyle = '#2b2724'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#e8dcc0'; g.font = 'bold 26px monospace'; g.fillText('ESTIMULADOR', 24, 34); }); peca(c, new THREE.PlaneGeometry(.3, .055), std('#fff', { map: plq }), 0, .05, .172); }
// tubarão-de-aquário (cação): cópia do tubarão do mar, pequeno
function copiaTub(esc) { const g = TUB.clone(true); g.scale.setScalar(esc); g.traverse(o => { if (o.isSprite) o.visible = false; }); const cauda = g.children.find(o => o.isGroup); return { g, cauda, poros: [] }; }
const cacao = copiaTub(.15); SA.add(cacao.g);
// (b) ÁGUA × AR (x = 20): dois tanques lado a lado num estúdio escuro; o peixinho é a fonte do campo, o focinho do tubarão é o sensor
const CMP = 20;
{ const p = addA(new THREE.PlaneGeometry(8, 6), std('#1b1d22', { roughness: .4 }), CMP, 0, 0); p.rotation.x = -Math.PI / 2; addA(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: '#0b0d12' }), CMP, 2.5, -2.4);
 }
renderer.localClippingEnabled = true;
const TANQ = [{ y: 1.42, agua: true }, { y: .42, agua: false }];
const aneisCmp = [], tubCmp = [];
addA(new THREE.BoxGeometry(1.6, .05, .62), std('#2b2d33', { metalness: .3 }), CMP, 1.39, 0); addA(new THREE.BoxGeometry(1.6, .05, .62), std('#2b2d33', { metalness: .3 }), CMP, .39, 0);
for (const sx of [-1, 1]) addA(new THREE.BoxGeometry(.05, 2.2, .05), std('#2b2d33', { metalness: .3 }), CMP + sx * .8, 1.1, .28);
TANQ.forEach(T => { const y = T.y, x = CMP, w = 1.3, h = .62, d = .48;
  for (const [sx, sz, ww, dd] of [[0, d / 2, w, .01], [0, -d / 2, w, .01], [w / 2, 0, .01, d], [-w / 2, 0, .01, d]]) addA(new THREE.BoxGeometry(ww, h, dd), vidroA, x + sx, y + h / 2, sz);
  for (const yy of [y + .01, y + h]) addA(new THREE.BoxGeometry(w + .02, .02, d + .02), std('#c9cdd2', { metalness: .6, roughness: .3 }), x, yy, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) addA(new THREE.BoxGeometry(.02, h, .02), std('#c9cdd2', { metalness: .6, roughness: .3 }), x + sx * w / 2, y + h / 2, sz * d / 2);
  if (T.agua) addA(new THREE.BoxGeometry(w - .02, h - .08, d - .02), new THREE.MeshStandardMaterial({ color: '#2f86b8', roughness: .1, transparent: true, opacity: .45, depthWrite: false }), x, y + (h - .08) / 2 + .01, 0);
  const yc = y + .3, pe = addA(new THREE.SphereGeometry(.07, 20, 14), std('#d9a35a', { roughness: .5 }), x - .42, yc, 0); pe.scale.set(1.6, .7, .6);
  addA(new THREE.ConeGeometry(.05, .09, 3), std('#d9a35a'), x - .56, yc, 0).rotation.z = Math.PI / 2;
  const tb = copiaTub(.09); tb.g.position.set(x + .36, yc, 0); tb.g.rotation.y = Math.PI; SA.add(tb.g); tubCmp.push(tb);
  const an = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(.4, 2.2, 1.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); m.position.set(x - .42, yc, .01); m.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y + .02)), new THREE.Plane(new THREE.Vector3(0, -1, 0), y + h - .03), new THREE.Plane(new THREE.Vector3(1, 0, 0), -(x - w / 2 + .01)), new THREE.Plane(new THREE.Vector3(-1, 0, 0), x + w / 2 - .01)]; SA.add(m); return m; });
  aneisCmp.push(an); });
const lCmp = new THREE.SpotLight('#dfe9ff', 40, 9, .7, .6); lCmp.position.set(CMP, 4, 3); lCmp.target.position.set(CMP, 1.0, 0); SA.add(lCmp, lCmp.target);
const brilhoFocinho = TANQ.map(T => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.4, 2.4, 2.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.position.set(CMP + .27, T.y + .3, .02); s.visible = false; SA.add(s); return s; });
function comparacao(t, k) {   // na água o campo chega longe e acende o focinho; no ar morre logo
  aneisCmp.forEach((an, j) => an.forEach((m, i) => { const f = (t * .7 + i / 5) % 1, alc = j === 0 ? .72 : .14; m.scale.setScalar(.03 + f * alc); m.material.opacity = k * (1 - f) * (j === 0 ? .9 : .6); m.visible = k > 0; }));
  tubCmp.forEach((tb, j) => { tb.cauda.rotation.y = Math.sin(t * 4 + j) * .25; tb.g.position.y = TANQ[j].y + .3 + Math.sin(t * 1.3 + j) * .01; });
  brilhoFocinho.forEach((s, j) => { s.visible = j === 0 && k > 0; s.scale.setScalar(.16 + .06 * Math.sin(t * 9)); s.material.opacity = k * (.6 + .4 * Math.sin(t * 9)); });
}
// (c) BANHEIRA (x = 40): azulejo, banheira cheia, secador ligado na tomada em cima da borda (perigo)
const BX = 40;
{ const az = ctex(512, 512, g => { g.fillStyle = '#eef2f3'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(150,165,170,.8)'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } g.fillStyle = '#2f86b8'; g.fillRect(0, 300, 512, 22); grain(g, 512, 512, 4000, .05); }, [3, 2]);
  addA(new THREE.PlaneGeometry(6, 3), std('#fff', { map: az, roughness: .25 }), BX, 1.5, -1.0); const pz = ctex(256, 256, g => { g.fillStyle = '#d9dcd8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#9aa0a0'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [6, 6]);
  const p = addA(new THREE.PlaneGeometry(6, 5), std('#fff', { map: pz, roughness: .3 }), BX, 0, 1.0); p.rotation.x = -Math.PI / 2;
  const louca = std('#f7f7f4', { roughness: .15 });
  addA(rbox(1.7, .55, .1, .04), louca, BX, .275, .05); addA(rbox(1.7, .55, .1, .04), louca, BX, .275, -.85); addA(rbox(.1, .55, .9, .04), louca, BX - .8, .275, -.4); addA(rbox(.1, .55, .9, .04), louca, BX + .8, .275, -.4);
  addA(new THREE.BoxGeometry(1.6, .05, .8), louca, BX, .03, -.4);
  const ag = addA(new THREE.PlaneGeometry(1.52, .74), new THREE.MeshStandardMaterial({ color: '#9fd3e6', roughness: .05, metalness: .1, transparent: true, opacity: .75 }), BX, .44, -.4); ag.rotation.x = -Math.PI / 2;
  addA(new THREE.CylinderGeometry(.025, .025, .2, 10), inox, BX - .6, .7, -.92); const bic = addA(new THREE.CylinderGeometry(.02, .02, .16, 10), inox, BX - .6, .8, -.84); bic.rotation.x = Math.PI / 2;
  const tom = addA(rbox(.12, .16, .03, .01), std('#f2f2ee'), BX + 1.1, .9, -.985); for (const dx of [-.02, .02]) addA(new THREE.CylinderGeometry(.006, .006, .02, 8), preto, BX + 1.1 + dx, .92, -.965).rotation.x = Math.PI / 2; void tom; }
const SECADOR = new THREE.Group(); SECADOR.position.set(BX + .45, .58, .03); SECADOR.rotation.set(0, -.6, .15); SA.add(SECADOR);
{ const pl = std('#c0392b', { roughness: .35 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .22, 20), pl); c.rotation.z = Math.PI / 2; SECADOR.add(c);
  const bc = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .07, 16), std('#2b2d33')); bc.rotation.z = Math.PI / 2; bc.position.x = -.14; SECADOR.add(bc);
  const cabo = new THREE.Mesh(rbox(.05, .16, .05, .015), pl); cabo.position.set(.06, -.1, 0); cabo.rotation.z = -.25; SECADOR.add(cabo);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(.055, 20), std('#2b2d33')); gr.position.x = .111; gr.rotation.y = Math.PI / 2; SECADOR.add(gr); }
cano(SA, [BX + .5, .43, .05], [BX + .8, .1, .2], .006, fioPreto); cano(SA, [BX + .8, .1, .2], [BX + 1.1, .02, -.6], .006, fioPreto); cano(SA, [BX + 1.1, .02, -.6], [BX + 1.1, .86, -.96], .006, fioPreto);
const lBan = new THREE.PointLight('#fff2dc', 7, 8, 1.5); lBan.position.set(BX - .5, 2.4, 1.0); SA.add(lBan);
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
grade.uniforms.sentido = { value: 0 }; grade.uniforms.sepia = { value: 0 }; grade.uniforms.escuro = { value: 0 };
grade.material.fragmentShader = grade.material.fragmentShader.replace('uniform float time;', 'uniform float time, sentido, sepia, escuro;').replace('vec2 v=d; v.x*=.62;',
  `float tl=smoothstep(.12,.45,(c.g+c.b)*.5-c.r) + smoothstep(.25,.6,c.r-c.g)*step(.5,c.r); vec3 cinza=vec3(dot(c,vec3(.3,.5,.2)))*vec3(.5,.62,.68)*1.2+vec3(.02,.035,.04); c=mix(c, mix(cinza*(1.-escuro*.85), c, clamp(tl,0.,1.)), sentido);
      float sl=dot(c,vec3(.3,.55,.15)); vec3 sp=vec3(sl)*vec3(1.12,.95,.72)+vec3(.04,.02,0.); sp*=.92+.08*r(vec2(floor(time*24.),1.)); c=mix(c, sp, sepia);
      c+=(r(floor(vUv*vec2(360.,640.))+fract(time*3.7))-.5)*.09*sepia;
      vec2 v=d; v.x*=.62;`);
grade.material.uniforms = grade.uniforms; grade.material.needsUpdate = true;
// profundidade de campo sem "retângulo": na passada de profundidade os bonecos entram recortados pelo alfa, e sprites/brilhos ficam de fora
{ const orig = bokeh.render.bind(bokeh), escondidos = new Map();
  bokeh.render = function (renderer, writeBuffer, readBuffer) {
    const cena = this.scene; let lista = escondidos.get(cena);
    if (!lista) { lista = []; cena.traverse(o => { if (o.isSprite || o.isLine || o.isPoints || (o.isMesh && o.material && !Array.isArray(o.material) && o.material.transparent && !o.material.depthWrite) || (o.isMesh && o.layers.isEnabled(1))) lista.push(o); }); escondidos.set(cena, lista); }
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
const TEMPOS = await fetch('../audio/a2ep2/tempos.json').then(r => r.json());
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

// ---------- luz geral: lua (direcional azulada com sombra) + céu noturno
const sol = new THREE.DirectionalLight('#9db4ff', .5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .03; sol.shadow.radius = 3;
S.add(sol, sol.target);
const hemi = new THREE.HemisphereLight('#2e3b5c', '#1a1612', .45); S.add(hemi);
function solEm(x, y, z) { sol.position.set(x + LUA.x * 12, y + LUA.y * 12, z + LUA.z * 12); sol.target.position.set(x, y, z); sol.target.updateMatrixWorld(); }
// acabamento ilustrado (textura pintada + contorno) nos objetos sem textura
{ const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .3 }); const cache = {};
  S.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'BufferGeometry' || m.geometry.type === 'CircleGeometry' || m.layers.isEnabled(1)) return;
    m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) > 9.5) return;
    if (m.material.isMeshStandardMaterial && !m.material.map && !m.material.transparent && m.material.metalness < .2 && m.material.roughness > .3) { const hx = '#' + m.material.color.getHexString(); cache[hx] = cache[hx] || pint(hx); m.material = m.material.clone(); m.material.map = cache[hx]; m.material.color.set('#fff'); }
    if (!m.material.transparent && m.geometry.type !== 'SphereGeometry' && m.geometry.type !== 'TubeGeometry' && Math.max(s.x, s.y, s.z) < 6 && Math.max(s.x, s.y, s.z) > .08) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat)); }); }

function ambiente(qual) {
  const rua = qual === 'rua', lob = qual === 'lobby', cor = qual === 'corredor';
  ceu.visible = rua; POSTES.forEach(p => p.visible = rua); luzLobby.forEach(l => l.visible = lob); solLobby.visible = false; LUM_CORR.forEach(L => L.luz.visible = cor); luzSaida.visible = cor; luzBreu.visible = cor;
  if (rua) { sol.visible = true; sol.intensity = .55; hemi.intensity = .5; hemi.color.set('#2e3b5c'); hemi.groundColor.set('#2a2018'); renderer.toneMappingExposure = 1.1; S.fog.color.set('#151b2c'); S.fog.near = 30; S.fog.far = 170; }
  else if (lob) { sol.visible = false; hemi.intensity = .35; hemi.color.set('#ffe6c4'); hemi.groundColor.set('#3a3026'); luzLobby[0].intensity = 4.5; luzLobby[1].intensity = 2.5; renderer.toneMappingExposure = 1.05; S.fog.near = 200; S.fog.far = 400; }
  else { sol.visible = false; hemi.intensity = .14; hemi.color.set('#dfe6ee'); hemi.groundColor.set('#2a2a2a'); renderer.toneMappingExposure = 1.0; S.fog.near = 200; S.fog.far = 400; }
}
const B = txt => { const v = TEMPOS.blocos[txt]; if (v === undefined) throw new Error('bloco? ' + txt); return v; };
const FALA = n => TEMPOS.falas[n];
const fala = (t, n) => { const f = FALA(n); return t > f[0] - .05 && t < f[1] + .05 && f[2].some(([w, a, b]) => t >= a && t <= b + .02); };
const bocaFala = (t, n) => fala(t, n) ? ((t * 7.5) % 1 < .5 ? 'O' : 'leve') : undefined;
const PW = (n, i) => FALA(n)[2][i][1];
const PAL = w => { const p = TEMPOS.palavras.find(x => x[0].toLowerCase().startsWith(w.toLowerCase()) && x[1] > 0); return p ? p[1] : 0; };
const PALDEPOIS = (w, t0) => { const p = TEMPOS.palavras.find(x => x[1] >= t0 && x[0].toLowerCase().startsWith(w.toLowerCase())); if (!p) throw new Error('palavra? ' + w); return p[1]; };
const TAINA_RUA = { calca: true };

// ---------------- elenco
const rafa = criaBoneco(RAFA), taina = criaBoneco(TAINA), ademir = criaBoneco(PESSOA), breu = criaBoneco(PESSOA), cientista = criaBoneco(PESSOA);
SA.add(cientista.grupo, cientista.ao);
const ADEMIR = { cabelo: 'grisalho', bigode: true, rugas: true, traje: 'porteiro', calca: true, paleta: { pele: '#b97a4f', peleSh: '#95603b', peleLn: '#6a3f22', peleLt: '#d39468', cab: '#c9c4bc', cabLn: '#8a857c', cam: '#e8dcc0', camSh: '#cbbd9c', camLn: '#9a8b68', ber: '#5a4636', berSh: '#46362a', berLn: '#2e231b', sapato: '#2a1d14' } };
const BREU = { cabelo: 'curto', calca: true, traje: 'terno', expr: 'medo', paleta: { pele: '#0d0b12', peleSh: '#08070c', peleLn: '#000', peleLt: '#151220', cab: '#050408', cabLn: '#000', cabHi: '#1a1426', cam: '#0b0a10', camSh: '#07060a', camLn: '#000', ber: '#09080d', berSh: '#060509', berLn: '#000', sapato: '#000', olho: '#b48cff', sob: '#000', boca: '#000' } };
const CIENT = { cabelo: 'curto', bigode: true, traje: 'jaleco', calca: true, paleta: { pele: '#e6b089', peleSh: '#c78e66', peleLn: '#94603e', cab: '#5a3a22', cabLn: '#2e1d10', cam: '#f3f5f4', camSh: '#c8d2d4', camLn: '#7f8c90', costura: '#9aa6aa', camisa: '#8a6a3a', ber: '#5a4a3a', berSh: '#44382c', berLn: '#2a2219', sapato: '#3a2a1c' } };
const luzBreu = new THREE.PointLight('#a77bff', 0, 7, 1.4); S.add(luzBreu);
// cadeira do porteiro e os lugares fixos
const ADE = [PX + .15, -2.2], ADE_Y = -.12;
add(new THREE.CylinderGeometry(.22, .22, .06, 20), std('#2b2724'), ADE[0], .5, ADE[1] - .05); add(new THREE.CylinderGeometry(.03, .03, .5, 10), inox, ADE[0], .25, ADE[1] - .05); add(rbox(.42, .5, .06, .03), std('#2b2724'), ADE[0], .85, ADE[1] - .3);
const POLE = [-3.3, -6], RAF0 = [-3.32, -5.58], TAI0 = [-3.78, -4.32];
// ---------- adereços e funções dos planos
radio.children[1].material.emissive.set('#d8b870'); radio.children[1].material.emissiveMap = radio.children[1].material.map; radio.children[1].material.needsUpdate = true;
const maosJuntas = mkS(glowTex, new THREE.Color(.15, 1.0, .85));
const VISAO = { visao: 1, vk: .62, rimC: [.1, .9, .8], rim: .45, rd: [-.55, .75] }, ESCURO_B = { mul: 0, min: [0, 0, 0], rimC: [0, 0, 0], rim: 0 };
const ESC_PARA = 14.6;
const escZ = t => { const a = 4.4 + .7 * (Math.min(t, 74.6) - 63.81); return Math.min(ESC_PARA, t < 74.6 ? a : a + 1.0 * (t - 74.6)); };
// o cação no aquário (arquivo): nada de um lado pro outro; no "ataque" passa por cima do peixe e morde a areia onde estão os fios
function aquario(t, modo, t0 = 0, ta = 0) {
  bolhas.forEach((s, i) => { const f = (t * .35 + s.userData.ph) % 1; s.position.set(AQ.x + .86 + Math.sin(t * 3 + i) * .01, AREIA_Y + f * (AQ.h - .2), AQ.z - .22); s.material.opacity = .5 * (1 - f * .5); });
  cheiro.forEach((s, i) => { const f = (t * .12 + s.userData.ph) % 1; s.position.set(isca.position.x + Math.sin(s.userData.a + t * .6) * .05 * (1 + f * 3), isca.position.y + .03 + f * .45, isca.position.z + Math.cos(s.userData.a + t * .5) * .04); s.scale.setScalar(.04 + f * .16); s.material.opacity = .22 * (1 - f); });
  const C = cacao.g; cacao.cauda.rotation.y = Math.sin(t * 5.2) * .32; let agu = 0;
  if (modo === 'nada') { const x = .55 * Math.sin(t * .4), vx = Math.cos(t * .4); C.position.set(x, AQ.y + .48 + Math.sin(t * .9) * .02, AQ.z + .06 * Math.sin(t * .3)); C.rotation.set(0, Math.PI * (1 - THREE.MathUtils.smoothstep(vx, -.25, .25)), 0); }
  else { const k = ease(lin(t, t0, ta)), kd = eIn(lin(t, ta - .8, ta)), x = .78 - 1.31 * k;
    C.position.set(x, AQ.y + .46 - .3 * kd, AQ.z + .03 * Math.sin(t * 2)); C.rotation.set(0, Math.PI, -.42 * kd + (t > ta ? .08 * Math.sin(t * 22) : 0)); if (t > ta) { cacao.cauda.rotation.y = Math.sin(t * 14) * .5; agu = 1; }
    if (t > ta) nuvemAreia.forEach(s => { const d = s.userData, f = Math.min(1, (t - ta) * 1.1); s.visible = true; s.position.set(-.53 + Math.cos(d.a) * d.v * .18 * f, AREIA_Y + .02 + d.v * .12 * f, -1.26 + Math.sin(d.a) * d.v * .1 * f); s.scale.setScalar(.05 + .16 * f); s.material.opacity = .55 * (1 - f * .7); }); }
  ponteiro.rotation.z = .55 - .05 * Math.sin(t * 7) - 1.0 * agu * (.8 + .2 * Math.sin(t * 30));
}

// ================================================ PLANOS
const arquivo = document.getElementById('arquivo');
const radioTela = radio.children[1];
window.renderFrame = async (t) => {
  let cp, lk, fov = 40, ap = .05, shake = 0, flash = 0, cena = S, foco = null, rola = 0, sentido = 0, sepia = 0, escuro = 0, flashCor = '#fff8ea';
  const ROT = [], poses = {}, depois = [], luzX = new Map(); ANEL = 1;
  iPul = 0; iVeia = 0; PUL.forEach(p => { p.p.visible = p.a.visible = false; }); VEIAS.forEach(s => s.visible = false);
  titulo.style.opacity = 0; arquivo.style.opacity = 0; luzBreu.intensity = 0; nuvemAreia.forEach(s => s.visible = false); maosJuntas.visible = false;
  for (const b of BONECOS) b.some();
  luzesCorredor(0); radioTela.material.emissiveIntensity = 1;
  hemiSM.intensity = 1.2; dirSM.intensity = 2.2;
  const vRafa = (pos) => poses.rafa = pos, vTai = (pos) => poses.taina = pos;

  if (t < B('COM CARA DE QUEM')) {                         // 1. GANCHO: o Rafa encostado no poste, "disfarçando"; o cotovelo escorrega (sem atrito)
    ambiente('rua'); const ts = B('ENCOSTADO NO POSTE,') + .3, k = lin(t, ts, ts + .3), k2 = lin(t, ts + .3, ts + .85);
    if (t < ts) vRafa({ expr: 'convencido', bracos: [[8, 0], [128, -122]], maos: [false, true], corpo: 7, pernas: [[-4, 0], [12, 6]], olhar: -.3, inclina: 3 });
    else if (t < ts + .3) vRafa({ expr: 'susto', bracos: [[40 + 60 * k, -20], [128 - 70 * k, -122 + 90 * k]], maos: [true, true], corpo: 7 + 20 * eIn(k), pernas: [[-4 - 10 * k, 0], [12 + 14 * k, 6]], olhar: 0 });
    else vRafa({ expr: t < ts + 1.0 ? 'susto' : 'medo', bracos: [[150 - 110 * k2, 40 - 40 * k2], [150 - 120 * k2, -40 * (1 - k2)]], maos: [true, true], corpo: 27 * (1 - back(k2)) , pernas: [[-14 + 10 * k2, 10 * (1 - k2)], [26 - 18 * k2, 6]], olhar: 0, inclina: -4 * (1 - k2) });
    rafa.poe(RAF0[0], .14, RAF0[1], .42);
    if (t >= ts) depois.push(() => { const tilt = t < ts + .3 ? -.28 * eIn(k) : -.28 * (1 - eOut(k2)) + .06 * Math.sin(k2 * Math.PI); rafa.grupo.rotation.z = tilt; rafa.grupo.position.y = .14 - .12 * Math.sin(Math.min(1, (t - ts) / .85) * Math.PI); });
    if (t > ts) ROT.push(['zip', 'zíp!', [POLE[0] + .05, 1.25, POLE[1] + .05], lin(t, ts, ts + .1) * (1 - lin(t, ts + .8, ts + 1))]);
    const kc = lin(t, 0, B('COM CARA DE QUEM')); cp = L3([-.9, 1.3, -4.05], [-1.15, 1.28, -4.4], ease(kc)); lk = [-3.3, 1.08, -5.75]; fov = 40; ap = .08; foco = new THREE.Vector3(RAF0[0], 1.2, RAF0[1]);
    if (t > ts && t < ts + .4) shake = .006 * (1 - lin(t, ts, ts + .4));
    solEm(-3, 0, -5);
  } else if (t < FALA('taina1')[0] - .05) {               // 2. fingindo que nada aconteceu; a Tainá chega por trás e já viu tudo
    ambiente('rua'); const k = lin(t, B('COM CARA DE QUEM'), FALA('taina1')[0]);
    vRafa({ expr: 'neutro', boca: 'O', bracos: [[150, 148], [8, 0]], maos: [true, false], olhar: .6, inclina: 5, corpo: 2 }); rafa.poe(RAF0[0], .14, RAF0[1], Math.PI / 2 + .25);
    const tc = B('NINGUÉM.') - .25, kw = lin(t, B('COM CARA DE QUEM') - .3, tc), zT = -1.2 + (TAI0[1] + 1.2) * kw;
    if (t < tc) { vTai(anda(t, 7.2, .7, { ...TAINA_RUA, expr: 'convencido', bracos: [[8, 0], [10, 0]] })); taina.poe(TAI0[0] - .1 * (1 - kw), .14 + bob(t, 7.2, .7), zT, Math.PI); }
    else { vTai({ ...TAINA_RUA, expr: 'convencido', bracos: [[30, -112], [30, -112]], maos: [false, false], olhar: .2, inclina: -3 }); taina.poe(TAI0[0], .14, TAI0[1], 2.79); }
    cp = L3([-.25, 1.5, -1.9], [-.45, 1.45, -2.3], ease(k)); lk = [-3.55, 1.0, -5.0]; fov = 44; ap = .03; foco = new THREE.Vector3(RAF0[0], 1.1, RAF0[1]);
    solEm(-3, 0, -5);
  } else if (t < FALA('rafa1')[0] - .05) {                // 3. "teu coração tá a cento e trinta… tu tá nervoso ou tá apaixonado?"
    ambiente('rua'); const f = FALA('taina1'), tT = PW('taina1', 6), tN = PW('taina1', 7);
    vTai({ ...TAINA_RUA, expr: t > tN ? 'convencido' : 'sorriso', bracos: [[30, -112], [30, -112]], olhar: .2, inclina: t > tN ? -5 : -2, boca: bocaFala(t, 'taina1') }); taina.poe(TAI0[0], .14, TAI0[1], 2.79);
    vRafa({ expr: 'neutro', bracos: [[10, -10], [8, 0]], olhar: -.2, rubor: .25 * lin(t, tT, tT + .5) }); rafa.poe(RAF0[0], .14, RAF0[1], -.35);
    if (t < tN - .15) {                                     // por cima do ombro dela: o peito dele pulsa (a visão começa)
      cp = L3([-3.62, 1.62, -3.3], [-3.6, 1.6, -3.5], lin(t, f[0], tN)); lk = [-3.3, 1.2, -5.6]; fov = 38; ap = .14; foco = new THREE.Vector3(RAF0[0], 1.2, RAF0[1]);
      sentido = .6 * lin(t, f[0] + .2, f[0] + .8);
      depois.push(() => pulsar(t, rafa, poses.rafa, 130, sentido / .6, 0, false));
      if (t > tT) ROT.push(['b130', '130', [RAF0[0] + .1, 1.55, RAF0[1] + .25], lin(t, tT, tT + .2)]);
    } else { const k = lin(t, tN - .15, FALA('rafa1')[0]); cp = L3([-3.04, 1.56, -5.1], [-3.08, 1.55, -5.0], k); lk = [TAI0[0], 1.47, TAI0[1]]; fov = 38; ap = .16; foco = new THREE.Vector3(TAI0[0], 1.5, TAI0[1]); }
    solEm(-3, 0, -5);
  } else if (t < B('CENTO E QUARENTA.')) {                // 4. "nenhum dos dois!"
    ambiente('rua');
    vRafa({ expr: t < PW('rafa1', 2) ? 'susto' : 'medo', bracos: [[42, -104], [42, -104]], maos: [true, true], corpo: -3, olhar: 0, rubor: .7, boca: bocaFala(t, 'rafa1') }); rafa.poe(RAF0[0], .14, RAF0[1], -.35);
    vTai({ ...TAINA_RUA, expr: 'convencido', bracos: [[30, -112], [30, -112]], olhar: .2 }); taina.poe(TAI0[0], .14, TAI0[1], 2.79);
    const k = lin(t, FALA('rafa1')[0], B('CENTO E QUARENTA.')); cp = L3([-3.22, 1.54, -4.55], [-3.24, 1.53, -4.65], k); lk = [RAF0[0], 1.47, RAF0[1]]; fov = 38; ap = .16; foco = new THREE.Vector3(RAF0[0], 1.5, RAF0[1]);
    solEm(-3, 0, -5);
  } else if (t < B('DEPOIS DA GARAGEM,')) {               // 5. "cento e quarenta." — de perfil, o coração dele dispara
    ambiente('rua'); sentido = 1;
    vRafa({ expr: 'medo', bracos: [[12, -20], [8, 0]], olhar: 0, rubor: 1 }); rafa.poe(RAF0[0], .14, RAF0[1], -.35);
    vTai({ ...TAINA_RUA, expr: 'sorriso', bracos: [[30, -112], [30, -112]], olhar: .2, rubor: .3 }); taina.poe(TAI0[0], .14, TAI0[1], 2.79);
    const t0 = B('CENTO E QUARENTA.');
    depois.push(() => { pulsar(t, rafa, poses.rafa, 140, 1.35, 0, true); pulsar(t, taina, poses.taina, 72, .8, .3, false); });
    ROT.push(['b140', '140', [RAF0[0], 2.02, RAF0[1] + .32], lin(t, t0 + .1, t0 + .25) * (1 + .12 * Math.sin(t * 16))]);
    shake = .003; const k = lin(t, t0, B('DEPOIS DA GARAGEM,')); cp = L3([-1.0, 1.5, -1.85], [-1.15, 1.48, -2.05], k); lk = [-3.62, 1.15, -4.85]; fov = 40; ap = .04; foco = new THREE.Vector3(-3.55, 1.2, -4.95);
    solEm(-3, 0, -5);
  } else if (t < B('E FORAM ATRÁS')) {                    // 6. "depois da garagem, os dois viraram dupla" — de costas, andando juntos
    ambiente('rua'); const k = lin(t, B('DEPOIS DA GARAGEM,'), B('E FORAM ATRÁS')), z = -7.3 - 2.9 * k;
    vTai(anda(t, 7.4, .75, { ...TAINA_RUA, expr: 'neutro' })); taina.poe(-3.88, .14 + bob(t, 7.4, .75), z, Math.PI);
    vRafa(anda(t + .3, 7.4, .75, { expr: 'sorriso' })); rafa.poe(-3.3 + .02, .14 + bob(t + .3, 7.4, .75), z + .18, Math.PI - .05);
    cp = [-4.45 + .1 * Math.sin(t * .8), 1.85, z + 3.7]; lk = [-3.0, 1.2, z - 6]; fov = 44; ap = .02; foco = new THREE.Vector3(-3.6, 1.2, z);
    solEm(-3, 0, z);
  } else if (t < B('DE NOITE,')) {                        // 7. atravessam a avenida; a grua sobe e revela a torre de vidro da Vela
    ambiente('rua'); const k = lin(t, B('E FORAM ATRÁS'), B('DE NOITE,')), x = -2.9 + 6.4 * lin(t, B('E FORAM ATRÁS'), B('DE NOITE,') - .2);
    vTai(anda(t, 7.6, .8, { ...TAINA_RUA, expr: 'focado' })); taina.poe(x, (x > 3 ? .14 : 0) + bob(t, 7.6, .8), -11.25, Math.PI / 2);
    vRafa(anda(t + .3, 7.6, .8, { expr: 'neutro' })); rafa.poe(x - .55, (x - .55 > 3 ? .14 : 0) + bob(t + .3, 7.6, .8), -10.75, Math.PI / 2);
    const kc = ease(lin(t, B('E FORAM ATRÁS') + .6, B('DE NOITE,') - .15));
    cp = L3([-5.6, 1.35, -15.0], [-2.4, 3.6, -8.6], kc); lk = L3([x, 1.1, -11], [5.6, 4.9, -.3], kc); fov = 46 + 4 * kc; ap = .01;
    solEm(0, 0, -8);
  } else if (t < B('SÓ O PORTEIRO,')) {                   // 8. portaria vazia, de noite; os dois entram
    ambiente('lobby'); const k = lin(t, B('DE NOITE,'), B('SÓ O PORTEIRO,'));
    vTai(anda(t, 7, .65, { ...TAINA_RUA, expr: 'focado' })); taina.poe(PX + 1.9 - .5 * k, bob(t, 7, .65), 3.6 - 2.7 * k, Math.PI + .15);
    vRafa(anda(t + .3, 7, .65, { expr: 'neutro' })); rafa.poe(PX + 2.5 - .5 * k, bob(t + .3, 7, .65), 4.2 - 2.7 * k, Math.PI + .15);
    ademir.respira = false; poses.ademir = { ...ADEMIR, expr: 'neutro', bracos: [[22, -60], [22, -60]], olhar: 0 }; ademir.poe(ADE[0], ADE_Y, ADE[1], 0);
    cp = L3([PX + 5.0, 2.25, 5.4], [PX + 4.8, 2.15, 5.2], k); lk = [PX + .9, 1.0, -1.4]; fov = 48; ap = .01;
  } else if (t < B('COM O CORAÇÃO BATENDO')) {            // 9. o porteiro: sentado, parado (até a poeira parada no ar)
    ambiente('lobby'); ademir.respira = false; poses.ademir = { ...ADEMIR, expr: 'neutro', bracos: [[22, -60], [22, -60]], olhar: 0 }; ademir.poe(ADE[0], ADE_Y, ADE[1], 0);
    const k = lin(t, B('SÓ O PORTEIRO,'), B('COM O CORAÇÃO BATENDO')); cp = L3([PX + .32, 1.5, 1.0], [PX + .24, 1.47, .45], ease(k)); lk = [ADE[0], 1.3, ADE[1]]; fov = 36; ap = .1; foco = new THREE.Vector3(ADE[0], 1.25, ADE[1]);
  } else if (t < B('NINGUÉM VIVE ASSIM.')) {              // 10. na visão dela: 6 batidas por minuto
    ambiente('lobby'); sentido = 1; ademir.respira = false; poses.ademir = { ...ADEMIR, expr: 'neutro', bracos: [[22, -60], [22, -60]], olhar: 0 }; ademir.poe(ADE[0], ADE_Y, ADE[1], 0);
    const tb = PALDEPOIS('seis', B('COM O CORAÇÃO BATENDO')) + .1, ph = 1 - ((tb * 6 / 60) % 1);
    depois.push(() => pulsar(t, ademir, poses.ademir, 6, 1.3, ph, true, null, .7));
    ROT.push(['b6', '6 bpm', [ADE[0] - .2, 1.62, ADE[1] + .3], lin(t, tb - .1, tb + .1)]);
    const k = lin(t, B('COM O CORAÇÃO BATENDO'), B('NINGUÉM VIVE ASSIM.')); cp = L3([PX + .75, 1.5, .25], [PX + .65, 1.48, -.15], k); lk = [ADE[0], 1.2, ADE[1]]; fov = 40; ap = .06; foco = new THREE.Vector3(ADE[0], 1.1, ADE[1]);
  } else if (t < B('MAS ELE <b>PISCOU</b>'.replace(/<[^>]+>/g, ''))) {   // 11. "ninguém vive assim. nem dormindo." — ela, de perfil, com medo
    ambiente('lobby'); ademir.respira = false; poses.ademir = { ...ADEMIR, expr: 'neutro', bracos: [[22, -60], [22, -60]], olhar: 0 }; ademir.poe(ADE[0], ADE_Y, ADE[1], 0);
    const T = [PX + .9, .25]; vTai({ ...TAINA_RUA, expr: 'medo', bracos: [[8, 0], [12, -12]], olhar: 0 }); taina.poe(T[0], 0, T[1], Math.atan2(ADE[0] - T[0], ADE[1] - T[1]));
    vRafa({ expr: 'neutro', bracos: [[8, 0], [8, 0]], olhar: -.3 }); rafa.poe(PX + .2, 0, 1.25, Math.PI + .3);
    const k = lin(t, B('NINGUÉM VIVE ASSIM.'), B('MAS ELE PISCOU')); cp = L3([PX + 2.05, 1.5, -.12], [PX + 2.0, 1.5, -.02], k); lk = [T[0], 1.46, T[1]]; fov = 38; ap = .16; foco = new THREE.Vector3(T[0], 1.5, T[1]);
  } else if (t < B('E O RÁDIO')) {                        // 12. "mas ele piscou pra ela."
    ambiente('lobby'); const tw = PALDEPOIS('piscou', B('MAS ELE PISCOU')) + .1, kp = lin(t, tw, tw + .12) * (1 - lin(t, tw + .55, tw + .7));
    ademir.respira = false; poses.ademir = { ...ADEMIR, expr: 'neutro', pisca: kp > .5, boca: t > tw + .4 ? 'canto' : undefined, bracos: [[22, -60], [22, -60]], olhar: .15, inclina: 3 * lin(t, tw, tw + .3) }; ademir.poe(ADE[0], ADE_Y, ADE[1], 0);
    const k = lin(t, B('MAS ELE PISCOU'), B('E O RÁDIO')); cp = L3([ADE[0] + .04, 1.42, -.85], [ADE[0] + .02, 1.42, -1.05], k); lk = [ADE[0], 1.36, ADE[1]]; fov = 32; ap = .14; foco = new THREE.Vector3(ADE[0], 1.4, ADE[1]);
  } else if (t < B('AÍ AS <b>LUZES</b>'.replace(/<[^>]+>/g, ''))) {   // 13. o rádio chia quando ela passa na frente (ela borrada em primeiro plano)
    ambiente('lobby'); const tc = B('CHIOU'), kx = lin(t, tc - .55, tc + .75);
    ademir.respira = false; poses.ademir = { ...ADEMIR, expr: 'neutro', bracos: [[22, -60], [22, -60]], olhar: .4 }; ademir.poe(ADE[0], ADE_Y, ADE[1], 0);
    vTai(anda(t, 7.4, .7, { ...TAINA_RUA, expr: 'focado' })); taina.poe(PX + .55 - 2.2 * kx, bob(t, 7.4, .7), -.55, -Math.PI / 2);
    if (kx <= 0 || kx >= 1) taina.some();
    const chia = t > tc - .2 && t < tc + 1.2; radioTela.material.emissiveIntensity = chia ? (Math.random() > .5 ? 4 : .3) : 1;
    if (chia) ROT.push(['chh', 'chhh…', [radio.position.x + .02, radio.position.y + .38, radio.position.z], lin(t, tc - .2, tc) * (1 - lin(t, tc + .9, tc + 1.2))]);
    const k = lin(t, B('E O RÁDIO'), B('AÍ AS LUZES')); cp = L3([PX - .4, 1.34, -.12], [PX - .45, 1.33, -.25], k); lk = [radio.position.x, radio.position.y + .12, radio.position.z]; fov = 30; ap = .2; foco = radio.position.clone();
    shake = chia ? .0015 : 0;
  } else if (t < B('ESCURO TOTAL.')) {                    // 14. corredor: as luzes apagam uma por uma, vindo na direção deles
    ambiente('corredor'); const t0 = B('COMEÇARAM A APAGAR.') + .35, dt = (B('ESCURO TOTAL.') - .05 - t0) / LUM_CORR.length, n = t < t0 ? 0 : Math.min(LUM_CORR.length, Math.floor((t - t0) / dt) + 1);
    luzesCorredor(n, n < LUM_CORR.length ? n : -1, t);
    if (t < B('UMA POR UMA.')) { const k = lin(t, B('AÍ AS LUZES'), B('UMA POR UMA.')), z = 1.0 + 2.8 * k;
      vTai(anda(t, 7.2, .7, { ...TAINA_RUA, expr: 'focado' })); taina.poe(CX - .32, bob(t, 7.2, .7), z, 0);
      vRafa(anda(t + .3, 7.2, .7, { expr: 'neutro' })); rafa.poe(CX + .3, bob(t + .3, 7.2, .7), z - .2, 0);
      cp = [CX + .12, 1.55, z - 2.7]; lk = [CX, 1.35, z + 7]; fov = 48; ap = .01; }
    else { const k = lin(t, B('UMA POR UMA.'), B('ESCURO TOTAL.')), z = 3.8 + .4 * eOut(Math.min(1, k * 3));
      vTai({ ...TAINA_RUA, expr: 'focado', bracos: [[8, 0], [14, -10]], olhar: .5 }); taina.poe(CX - .32, 0, z, Math.PI * .2 * lin(t, B('VINDO NA DIREÇÃO'), B('DELES.')));
      vRafa({ expr: 'medo', bracos: [[16, -20], [16, -20]], olhar: -.4 }); rafa.poe(CX + .3, 0, z - .2, Math.PI - .4 * lin(t, B('VINDO NA DIREÇÃO'), B('DELES.')));
      cp = L3([CX + .2, 1.5, 8.4], [CX + .15, 1.45, 7.6], ease(k)); lk = [CX, 1.25, z]; fov = 44; ap = .05; foco = new THREE.Vector3(CX, 1.3, z); }
  } else if (t < B('MAS SABE QUEM')) {                    // 15. escuro total (só a placa de SAÍDA lá no fundo)
    ambiente('corredor'); luzesCorredor(LUM_CORR.length);
    vTai({ ...TAINA_RUA, expr: 'medo', bracos: [[8, 0], [14, -10]] }); taina.poe(CX - .32, 0, 4.2, Math.PI * .2);
    vRafa({ expr: 'medo', bracos: [[16, -20], [16, -20]] }); rafa.poe(CX + .3, 0, 4.0, Math.PI - .4);
    cp = [CX + .15, 1.45, 7.6]; lk = [CX, 1.25, 4.1]; fov = 44; ap = .02;
  } else if (t < B('NOS ANOS SETENTA,')) {                // 16. CIÊNCIA: no escuro do mar, quem não precisa de luz: o tubarão
    cena = SM; hemiSM.intensity = .35; dirSM.intensity = .5; const k = lin(t, B('MAS SABE QUEM'), B('NOS ANOS SETENTA,')), kp = lin(t, B('O TUBARÃO.'), B('O TUBARÃO.') + .5);
    const xs = -3.6 + 2.6 * k; mar(t, kp, 0, xs, 0); cp = [xs + 1.9, -.05, 2.7 - .4 * k]; lk = [xs + .4, -.4, 0]; fov = 44; ap = .02;
  } else if (t < B('O TUBARÃO IGNOROU')) {                // 17. ARQUIVO (anos 70): aquário com dois fios enterrados na areia + pedaço de peixe
    cena = SA; sepia = 1; arquivo.style.opacity = 1; aquario(t, 'nada');
    poses.cientista = { ...CIENT, expr: 'focado', bracos: [[8, 0], [58, -62]], maos: [false, true], olhar: .5 }; cientista.poe(-.92, 0, -.52, Math.PI * .85);
    if (t < B('DOIS <b>FIOS ELÉTRICOS</b>'.replace(/<[^>]+>/g, ''))) { const k = lin(t, B('NOS ANOS SETENTA,'), B('DOIS FIOS ELÉTRICOS')); cp = L3([.35, 1.55, 2.2], [.2, 1.45, 1.7], ease(k)); lk = [-.55, 1.1, -.9]; fov = 50; ap = .02; }
    else if (t < B('E ESCONDEU')) { const k = lin(t, B('DOIS FIOS ELÉTRICOS'), B('E ESCONDEU')); cp = L3([-.18, 1.12, -.42], [-.26, 1.09, -.52], k); lk = [-.53, AREIA_Y + .05, -1.26]; fov = 38; ap = .1; foco = new THREE.Vector3(-.53, AREIA_Y + .02, -1.26);
      ROT.push(['fios', 'fios', [-.42, AREIA_Y + .12, -1.05], lin(t, B('DOIS FIOS ELÉTRICOS') + .2, B('DOIS FIOS ELÉTRICOS') + .4)]); }
    else { const k = lin(t, B('E ESCONDEU'), B('O TUBARÃO IGNOROU')); cp = L3([.78, 1.12, -.6], [.72, 1.1, -.68], k); lk = [.58, AREIA_Y + .04, -1.18]; fov = 38; ap = .12; foco = isca.position.clone();
      ROT.push(['isca', 'peixe', [.6, AREIA_Y + .17, -1.18], lin(t, B('UM PEDAÇO DE PEIXE') + .3, B('UM PEDAÇO DE PEIXE') + .5)]); }
  } else if (t < B('PORQUE ELE CAÇA')) {                  // 18. o tubarão passa pelo cheiro do peixe… e ataca o fio
    cena = SA; sepia = 1; arquivo.style.opacity = 1; const ta = PALDEPOIS('atacou', B('E ATACOU')) + .25;
    aquario(t, 'ataque', B('O TUBARÃO IGNOROU'), ta);
    cp = [.05, 1.3, 1.25]; lk = [0, 1.2, -1.25]; fov = 50; ap = .02; foco = new THREE.Vector3(0, 1.15, -1.25);
    if (t > ta) { shake = Math.exp(-(t - ta) * 7) * .008; ROT.push(['nhac', 'nhac!', [-.53, AREIA_Y + .3, -1.15], lin(t, ta, ta + .1) * (1 - lin(t, ta + .8, ta + 1))]); }
  } else if (t < B('E NA <b>ÁGUA</b>'.replace(/<[^>]+>/g, ''))) {   // 19. ele caça pelo campo elétrico dos músculos da presa (cor de volta)
    cena = SM; const k = lin(t, B('PORQUE ELE CAÇA'), B('E NA ÁGUA'));
    mar(t, 1, lin(t, B('PELO CAMPO ELÉTRICO') - .2, B('PELO CAMPO ELÉTRICO') + .4), -2.6 + 2.0 * ease(k), ease(lin(t, B('QUE OS MÚSCULOS'), B('DA PRESA FAZEM.') + .5)));
    cp = L3([-.6, -.5, 4.6], [0, -.7, 3.9], ease(k)); lk = [1.0, -1.0, -.3]; fov = 52; ap = .02;
    ROT.push(['campo', 'campo elétrico', [3.0, -.55, -.5], lin(t, B('PELO CAMPO ELÉTRICO'), B('PELO CAMPO ELÉTRICO') + .2)]);
  } else if (t < B('É O MESMO MOTIVO')) {                 // 20. água × ar: na água o campo chega até o focinho; no ar, morre
    cena = SA; const k = lin(t, B('E NA ÁGUA'), B('É O MESMO MOTIVO')); comparacao(t, 1);
    cp = L3([CMP + .1, 1.25, 3.0], [CMP + .05, 1.22, 2.7], ease(k)); lk = [CMP, 1.12, 0]; fov = 46; ap = .02;
    ROT.push(['agua', 'água', [CMP + .0, 2.14, .1], lin(t, B('E NA ÁGUA'), B('E NA ÁGUA') + .2)]); ROT.push(['ar', 'ar', [CMP + .0, 1.14, .1], lin(t, B('E NA ÁGUA') + .4, B('E NA ÁGUA') + .6)]);
    if (t > B('CONDUZ ELETRICIDADE.')) ROT.push(['conduz', 'conduz!', [CMP - .1, 1.55, .3], lin(t, B('CONDUZ ELETRICIDADE.'), B('CONDUZ ELETRICIDADE.') + .2)]);
  } else if (t < B('A TAINÁ TAMBÉM')) {                   // 21. "nunca use secador perto da banheira"
    cena = SA; const k = lin(t, B('É O MESMO MOTIVO'), B('A TAINÁ TAMBÉM')), ts = B('SECADOR');
    cp = L3([BX - 1.0, 1.3, 2.2], [BX - .3, 1.05, 1.55], ease(k)); lk = [BX + .45, .5, -.25]; fov = 44; ap = .03;
    if (t > ts) ROT.push(['perigo', '⚠ perigo', [BX + .45, .95, .05], lin(t, ts, ts + .2) * (1 + .06 * Math.sin(t * 14))]);
  } else if (t < B('ELA SEGUROU')) {                      // 22. no escuro, ela via o coração dele
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); sentido = 1; escuro = .9; const zT = escZ(t);
    vTai(anda(t, 6.4, .5, { ...TAINA_RUA, expr: 'focado' })); taina.poe(CX - .15, bob(t, 6.4, .5), zT, 0);
    vRafa(anda(t + .3, 6.4, .5, { expr: 'medo' })); rafa.poe(CX + .22, bob(t + .3, 6.4, .5), zT - .75, 0);
    ANEL = .6; const k = lin(t, B('A TAINÁ TAMBÉM'), B('ELA SEGUROU')); cp = [CX + .1, 1.5, zT + 3.0 - .5 * k]; lk = [CX + .05, 1.2, zT - .4]; fov = 44; ap = .03; foco = new THREE.Vector3(CX, 1.2, zT - .4);
    const kR = lin(t, PALDEPOIS('coração', B('ELA VIA O CORAÇÃO')), PALDEPOIS('coração', B('ELA VIA O CORAÇÃO')) + .4);
    depois.push(() => { pulsar(t, taina, poses.taina, 92, lin(t, B('A TAINÁ TAMBÉM'), B('A TAINÁ TAMBÉM') + .5), .2, true); pulsar(t, rafa, poses.rafa, 118, kR * 1.15, 0, true); });
    for (const b of [taina, rafa]) luzX.set(b, VISAO);
  } else if (t < FALA('taina2')[0] - .05) {                // 23. ela segura a mão dele e vai guiando (de perfil; as veias se encontram nas mãos)
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); sentido = 1; escuro = .9; const zT = escZ(t);
    vTai(anda(t, 6.4, .5, { ...TAINA_RUA, expr: 'focado', bracos: [[8, 0], [-40, -10]], maos: [false, true] })); taina.poe(CX - .05, bob(t, 6.4, .5), zT, 0);
    vRafa(anda(t + .3, 6.4, .5, { expr: 'medo', bracos: [[8, 0], [42, -12]], maos: [false, true] })); rafa.poe(CX - .05, bob(t + .3, 6.4, .5), zT - .75, 0);
    depois.push(() => { // encaixa a mão dele na dela
      const hT = naMao(taina, poses.taina, 1, [0, .03, 0]), hR = naMao(rafa, poses.rafa, 1, [0, .03, 0]); rafa.grupo.position.z += hT.z - hR.z; rafa.ao.position.z = rafa.grupo.position.z + .03;
      const h = naMao(taina, poses.taina, 1, [0, .03, 0]); maosJuntas.visible = true; maosJuntas.position.copy(h); maosJuntas.scale.setScalar(.22 + .06 * Math.sin(t * 8));
      pulsar(t, taina, poses.taina, 96, 1, .2, true); pulsar(t, rafa, poses.rafa, 118, 1, 0, true); });
    ANEL = .45; const k = lin(t, B('ELA SEGUROU'), FALA('taina2')[0]); cp = [CX + 1.1, 1.3, zT + 1.25 - .2 * k]; lk = [CX - .05, 1.0, zT - .4]; fov = 48; ap = .05; foco = new THREE.Vector3(CX - .05, 1.0, zT - .38);
    for (const b of [taina, rafa]) luzX.set(b, VISAO);
  } else if (t < B('A CADA PASSO,')) {                    // 24. "três passos. esquerda. abaixa." — desvia do carrinho e abaixa sob a placa do forro
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); sentido = 1; escuro = .78; const zT = escZ(t), tE = PW('taina2', 2), tA = PW('taina2', 3);
    const xL = CX - .1 + .5 * ease(lin(t, tE - .1, tE + .6)), kAb = lin(zT, OBST_Z2 - 1.0, OBST_Z2 - .5) * (1 - lin(zT, OBST_Z2 + .5, OBST_Z2 + 1.0)), kAbR = lin(zT - .75, OBST_Z2 - 1.0, OBST_Z2 - .5) * (1 - lin(zT - .75, OBST_Z2 + .5, OBST_Z2 + 1.0));
    const agach = (pose, k) => v => { const p = pose(v); if (k > 0) { p.pernas = p.pernas.map(pp => [pp[0], pp[1], Math.max(pp[2] || 0, k)]); p.inclina = (p.inclina || 0) + 6 * k; } return p; };
    vTai(agach(anda(t, 6.4, .5, { ...TAINA_RUA, expr: 'focado', bracos: [[8, 0], [-40, -10]], boca: bocaFala(t, 'taina2') }), kAb)); taina.poe(xL, bob(t, 6.4, .5) - .13 * kAb, zT, 0);
    vRafa(agach(anda(t + .3, 6.4, .5, { expr: 'medo', bracos: [[8, 0], [42, -12]] }), kAbR)); rafa.poe(xL + .12, bob(t + .3, 6.4, .5) - .13 * kAbR, zT - .75, 0);
    depois.push(() => { pulsar(t, taina, poses.taina, 104, 1, .2, true); pulsar(t, rafa, poses.rafa, 124, 1, 0, true); });
    ANEL = .6; cp = [CX - .85, 1.62, zT + 2.1]; lk = [CX + .2, 1.1, zT - .5]; fov = 50; ap = .02;
    for (const b of [taina, rafa]) luzX.set(b, VISAO);
  } else if (t < B('ATÉ QUE ELA SENTIU')) {               // 25. "a cada passo, o nariz dela sangrava mais"
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); sentido = 1; escuro = .9; const zT = escZ(t), k = lin(t, B('A CADA PASSO,'), B('ATÉ QUE ELA SENTIU'));
    const kAb = 1 - lin(zT, OBST_Z2 + .5, OBST_Z2 + 1.0), base = anda(t, 6.4, .45, { ...TAINA_RUA, expr: 'dor', sangue: .35 + .65 * lin(t, B('SANGRAVA MAIS.') - .5, B('SANGRAVA MAIS.') + .6), bracos: [[8, 0], [-40, -10]] });
    vTai(v => { const p = base(v); if (kAb > 0) p.pernas = p.pernas.map(pp => [pp[0], pp[1], Math.max(pp[2] || 0, kAb)]); return p; }); taina.poe(CX + .4, bob(t, 6.4, .45) - .13 * kAb, zT, -.15);
    ANEL = .35; depois.push(() => pulsar(t, taina, poses.taina, 112, .55, .2, false));
    cp = L3([CX + .55, 1.5 - .13 * kAb, zT + 1.25], [CX + .52, 1.5 - .13 * kAb, zT + 1.05], k); lk = [CX + .4, 1.48 - .13 * kAb, zT]; fov = 38; ap = .14; foco = new THREE.Vector3(CX + .4, 1.5, zT);
    luzX.set(taina, VISAO);
  } else if (t < B('BATENDO <b>RÁPIDO.</b>'.replace(/<[^>]+>/g, ''))) {   // 26. mais um coração, bem atrás do Rafa
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); sentido = 1; escuro = .92; const zT = ESC_PARA, k = lin(t, B('ATÉ QUE ELA SENTIU'), B('BATENDO RÁPIDO.'));
    const tb = PALDEPOIS('coração', B('MAIS UM CORAÇÃO.')) + .15;
    vTai({ ...TAINA_RUA, expr: t > tb ? 'medo' : 'dor', sangue: 1, bracos: [[8, 0], [-30, -10]], maos: [false, true] }); taina.poe(CX + .55, 0, zT, -.15);
    vRafa({ expr: 'medo', bracos: [[8, 0], [36, -12]], maos: [false, true] }); rafa.poe(CX + .28, 0, zT - .75, 0);
    poses.breu = { ...BREU, bracos: [[64, -8], [64, -8]], maos: [true, true] }; breu.poe(CX - .12, 0, zT - 1.6, .25);
    depois.push(() => { pulsar(t, taina, poses.taina, 104, .9, .2, false); pulsar(t, rafa, poses.rafa, 124, 1, 0, true); if (t > tb) pulsar(t, breu, poses.breu, 168, 1.5 * lin(t, tb, tb + .3), .1, true); });
    ANEL = .7; cp = L3([CX - .45, 1.62, zT + 2.4], [CX - .6, 1.78, zT + 3.4], ease(k)); lk = [CX + .25, 1.15, zT - .8]; fov = 46; ap = .02;
    for (const b of [taina, rafa]) luzX.set(b, VISAO); luzX.set(breu, ESCURO_B);
  } else if (t < B('E ESSE CORAÇÃO…')) {                  // 27. batendo rápido, muito rápido (por cima do ombro do Rafa)
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); sentido = 1; escuro = .92; const zT = ESC_PARA;
    vRafa({ expr: 'medo', bracos: [[8, 0], [36, -12]] }); rafa.poe(CX + .28, 0, zT - .75, 0);
    poses.breu = { ...BREU, bracos: [[64 + 6 * Math.sin(t * 3), -8], [64, -8]], maos: [true, true] }; breu.poe(CX - .12, 0, zT - 1.6, .25);
    depois.push(() => { pulsar(t, rafa, poses.rafa, 124, .8, 0, false); pulsar(t, breu, poses.breu, 172, 1.7, .1, true); });
    ANEL = .55; const k = lin(t, B('BATENDO RÁPIDO.'), B('E ESSE CORAÇÃO…')); cp = L3([CX + 1.05, 1.58, zT - .25], [CX + .98, 1.55, zT - .45], k); lk = [CX - .12, 1.22, zT - 1.6]; fov = 38; ap = .14; foco = new THREE.Vector3(CX - .12, 1.2, zT - 1.6);
    luzX.set(rafa, VISAO); luzX.set(breu, ESCURO_B);
  } else if (t < B('SEGUE PRA VER')) {                    // 28. "e esse coração… tava com medo." — um clarão roxo mostra o Breu por um instante; preto
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); const zT = ESC_PARA, tf = PALDEPOIS('medo', B('TAVA COM MEDO.')) + .05, kf = t > tf && t < tf + .22;
    vTai({ ...TAINA_RUA, expr: kf ? 'susto' : 'medo', sangue: 1, bracos: [[8, 0], [-30, -10]] }); taina.poe(CX + .55, 0, zT, -.15);
    vRafa({ expr: kf ? 'susto' : 'medo', bracos: [[8, 0], [36, -12]] }); rafa.poe(CX + .28, 0, zT - .75, Math.PI * .1);
    poses.breu = { ...BREU, bracos: [[64, -8], [64, -8]], maos: [true, true] }; breu.poe(CX - .12, 0, zT - 1.6, .25);
    if (t < tf) { sentido = 1; escuro = .92; depois.push(() => { pulsar(t, taina, poses.taina, 110, .8, .2, false); pulsar(t, rafa, poses.rafa, 130, .9, 0, false); pulsar(t, breu, poses.breu, 176, 1.6, .1, true); }); for (const b of [taina, rafa]) luzX.set(b, VISAO); luzX.set(breu, ESCURO_B); }
    else if (kf) { luzBreu.intensity = 22; luzBreu.position.set(CX - .12, 1.9, zT - 1.3); flash = .22 * (1 - (t - tf) / .22); flashCor = '#d9c2ff'; luzX.set(breu, { rim: 2.2, rimC: [1.1, .45, 2.4], min: [.02, .02, .03] }); shake = .006; }
    else { escuro = 1; sentido = 1; for (const b of BONECOS) b.some(); }
    ANEL = .7; const k = lin(t, B('E ESSE CORAÇÃO…'), B('SEGUE PRA VER')); cp = L3([CX - .55, 1.55, zT + 2.0], [CX - .5, 1.52, zT + 1.7], k); lk = [CX + .3, 1.3, zT - .9]; fov = 46; ap = .03;
  } else {                                                // 29. preto + "segue pra ver a parte três"
    ambiente('corredor'); luzesCorredor(LUM_CORR.length); escuro = 1; sentido = 1; cp = [CX, 1.5, 10]; lk = [CX, 1.4, 20];
    titulo.style.opacity = lin(t, B('SEGUE PRA VER'), B('SEGUE PRA VER') + .4);
  }

  const resolve = (b, pose) => {
    let v = {}; if (b.rumo !== null) v = vistaPara(b.rumo, b.grupo.position.x, b.grupo.position.z, cp[0], cp[2]);
    const p = typeof pose === 'function' ? pose(v.vista ? v : { vista: 'frente', vd: 1 }) : pose;
    if (!b.fixo) b.grupo.rotation.y = Math.atan2(cp[0] - b.grupo.position.x, cp[2] - b.grupo.position.z);
    const r = { ...v, ...p }; if (p.vista === undefined && v.vista) { r.vista = v.vista; r.vd = v.vd; } return r;
  };
  for (const [b, k] of [[rafa, 'rafa'], [taina, 'taina'], [ademir, 'ademir'], [breu, 'breu'], [cientista, 'cientista']]) if (b.grupo.visible && poses[k]) poses[k] = resolve(b, poses[k]);
  depois.forEach(f => f());
  if (poses.rafa && rafa.grupo.visible) await rafa.desenha(poses.rafa); if (poses.taina && taina.grupo.visible) await taina.desenha(poses.taina);
  if (poses.ademir && ademir.grupo.visible) await ademir.desenha(poses.ademir); if (poses.breu && breu.grupo.visible) await breu.desenha(poses.breu); if (poses.cientista && cientista.grupo.visible) await cientista.desenha(poses.cientista);
  // respiração (o peito sobe e desce de leve; quem está "parado no tempo" não respira)
  for (const b of BONECOS) if (b.grupo.visible) { const r = b.respira ? Math.sin(t * 2.3 + b.fase) : 0; b.grupo.scale.set(1 - .0025 * r, 1 + .006 * r, 1); }
  ademir.respira = true;
  renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]); if (rola) cam.rotateZ(rola);
  cam.updateMatrixWorld();
  for (const b of BONECOS) if (b.grupo.visible) { const ex = luzX.get(b) || {}; const sc = b === cientista ? SA : S; iluminaBoneco(b, sc, cam, ex);
    if (ex.rimC) { b.mat.uniforms.uRim.value.setRGB(...ex.rimC).multiplyScalar(ex.rim || 1); b.mat.uniforms.uRd.value.set(...(ex.rd || [-.5, .8])); } }
  const alvoF = foco || new THREE.Vector3(...lk);
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  grade.uniforms.time.value = t; grade.uniforms.sentido.value = sentido; grade.uniforms.sepia.value = sepia; grade.uniforms.escuro.value = escuro;
  for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) if (txt && k > 0) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t >= B('SEGUE PRA VER') ? '' : txt;
  const fl = document.getElementById('flash'); fl.style.opacity = flash; fl.style.background = flashCor;
  composer.render(); return true;
};
window.dbgEval = s => eval(s);
window.ready = true;
