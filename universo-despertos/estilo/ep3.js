// DESPERTOS: EP3 "O preço" (fim do Arco 1). Cenário 3D + boneco 2D de recorte + pós no estilo de referência.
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
S.background = new THREE.Color('#bcd3e6');
S.fog = new THREE.Fog('#e4dccb', 60, 230);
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
carro(-2.1, -6, '#c0392b'); carro(-2.1, 16, '#2c6fb0'); carro(-2.1, 30, '#e3b23c'); carro(-2.1, 44, '#e8e4dc');
function arvore(x, z) { const y0 = chaoY(z); add(new THREE.CylinderGeometry(.09, .13, 2.2, 8), std('#6b4a30'), x, y0 + 1.1, z); for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(.7 + rnd() * .3, 12, 10), std(['#5f9a46', '#78b356', '#4e8a3a'][i % 3]), x + (rnd() - .5) * .7, y0 + 2.6 + rnd() * .5, z + (rnd() - .5) * .7); }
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
}
// ================================================ EP 3: cenários
// ---------- 1. AVENIDA comercial com o prédio de vidro da VELA BIOSSISTEMAS (origem; rua ao longo de z, prédio à direita, x > 5.4)
faixaChao(-3, 3, std('#fff', { map: asfalto, roughness: .95 }), 0, -40, 40);
faixaChao(3, 5.4, std('#fff', { map: calcada, roughness: .92 }), .14, -40, 40); faixaChao(-5.4, -3, std('#fff', { map: calcada, roughness: .92 }), .14, -40, 40);
for (const sx of [3, -3]) add(new THREE.BoxGeometry(.16, .16, 80), std('#cfc9bd'), sx, .07, 0);                       // meio-fio
// fachada de vidro (cortina de vidro azul-esverdeada com reflexo do céu pintado, montantes de alumínio)
const vidroFach = ctex(1024, 2048, g => {
  const gr = g.createLinearGradient(0, 0, 0, 2048); gr.addColorStop(0, '#9cc4dd'); gr.addColorStop(.5, '#6f9fbf'); gr.addColorStop(1, '#3e6680'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 2048);
  g.filter = 'blur(14px)'; for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(255,255,255,${.12 + rnd() * .18})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1300, 120 + rnd() * 160, 40 + rnd() * 50, 0, 0, 7); g.fill(); }   // nuvens refletidas
  for (let x = 0; x < 1024; x += 90 + rnd() * 60) { g.fillStyle = `rgba(40,55,70,${.25 + rnd() * .2})`; const h = 300 + rnd() * 600; g.fillRect(x, 2048 - h, 70 + rnd() * 60, h); }   // prédios refletidos
  g.filter = 'none';
  for (let i = 0; i < 12; i++) { const x = rnd() * 1024; const gg = g.createLinearGradient(x, 0, x + 200, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,.16)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gg; g.save(); g.translate(x, 0); g.rotate(.35); g.fillRect(0, -200, 120, 2600); g.restore(); }   // brilho diagonal
  g.fillStyle = '#c9ced4'; for (let x = 0; x <= 1024; x += 128) g.fillRect(x - 5, 0, 10, 2048); for (let y = 0; y <= 2048; y += 160) g.fillRect(0, y - 6, 1024, 12);   // montantes
  g.fillStyle = 'rgba(20,30,40,.35)'; for (let x = 0; x <= 1024; x += 128) g.fillRect(x + 5, 0, 4, 2048);
}, [3, 4]);
vidroFach.wrapS = vidroFach.wrapT = THREE.RepeatWrapping;
const vidroM = std('#ffffff', { map: vidroFach, roughness: .12, metalness: .2, emissive: '#ffffff', emissiveMap: vidroFach, emissiveIntensity: .42 });
const VELA_Z0 = -8, VELA_Z1 = 8, VELA_X = 6.2;
add(new THREE.BoxGeometry(.4, 44, VELA_Z1 - VELA_Z0), vidroM, VELA_X, 22, 0, false, true);                      // torre
add(new THREE.BoxGeometry(.5, 1.2, VELA_Z1 - VELA_Z0 + .2), std('#2b2f36', { roughness: .4, metalness: .5 }), VELA_X - .05, 4.6, 0);   // faixa escura acima da entrada
// térreo recuado: pele de vidro transparente da portaria + portas
const lobbyVidro = ctex(1024, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#d7d0bf'); gr.addColorStop(1, '#8c8577'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255,240,200,.7)'; for (let x = 60; x < 1024; x += 160) { g.beginPath(); g.ellipse(x, 30, 40, 10, 0, 0, 7); g.fill(); }   // luzes do teto lá dentro
  g.fillStyle = '#5a4a3a'; g.fillRect(380, 250, 300, 140); g.fillStyle = '#e8dcc0'; g.font = 'bold 44px sans-serif'; g.fillText('VELA', 470, 330);   // balcão lá dentro
  g.fillStyle = 'rgba(255,255,255,.25)'; g.save(); g.rotate(.3); g.fillRect(200, -200, 60, 900); g.fillRect(700, -400, 30, 900); g.restore();
  g.fillStyle = '#c9ced4'; for (let x = 0; x <= 1024; x += 256) g.fillRect(x - 4, 0, 8, 512); });
add(new THREE.BoxGeometry(.1, 4, VELA_Z1 - VELA_Z0), std('#fff', { map: lobbyVidro, roughness: .1, metalness: .2, emissive: '#151310' }), VELA_X + .9, 2, 0, false, true);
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
const lojaTex3 = (nome, cor) => ctex(512, 128, g => { g.fillStyle = '#2b2f36'; g.fillRect(0, 0, 512, 128); g.fillStyle = cor; g.fillRect(0, 0, 512, 40); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.fillText(nome, 14, 30); g.fillStyle = 'rgba(255,230,170,.75)'; g.fillRect(16, 52, 230, 68); g.fillRect(266, 52, 230, 68); g.fillStyle = 'rgba(40,40,40,.5)'; for (let x = 20; x < 500; x += 12) g.fillRect(x, 52, 2, 68); });
const telhadoM = std('#5f5a55', { roughness: 1 });
function predio(x, z, w, d, h, estilo, cor, loja) {
  const tex = modFachada(estilo, cor), faceM = (lw) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(lw / 5.6, h / 6); return std('#fff', { map: t, roughness: estilo === 'vidro' ? .2 : .9, metalness: estilo === 'vidro' ? .3 : 0, emissive: estilo === 'vidro' ? '#16303f' : '#000' }); };
  const mats = [faceM(d), faceM(d), telhadoM, telhadoM, faceM(w), faceM(w)];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, h / 2, z); m.castShadow = false; m.receiveShadow = true; S.add(m);
  // topo: platibanda, caixas d'água, antena, ar-condicionado
  add(new THREE.BoxGeometry(w + .3, .5, d + .3), std('#d9d4ca'), x, h + .25, z, false, false);
  if (h < 60) { add(new THREE.BoxGeometry(2.2, 1.6, 2.2), std('#8f9196'), x + (rnd() - .5) * (w - 3), h + 1.3, z + (rnd() - .5) * (d - 3), false, false); add(new THREE.CylinderGeometry(.04, .04, 4, 6), std('#b9bcc0'), x + (rnd() - .5) * w * .6, h + 2.5, z + (rnd() - .5) * d * .6, false, false); }
  if (loja) { const lm = new THREE.MeshBasicMaterial({ map: lojaTex3(loja[0], loja[1]), color: new THREE.Color(1.1, 1.1, 1.1) }); const lp = add(new THREE.PlaneGeometry(Math.min(w, 9), 2.6), lm, x - Math.sign(x) * (w / 2 + .02), 1.5, z, false, false); lp.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; }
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
for (const z of [-20, -6, 8, 22]) { add(new THREE.CylinderGeometry(.07, .1, 7, 10), std('#5b6068', { metalness: .4 }), -3.3, 3.5, z); add(box(1.6, .08, .08), std('#5b6068'), -2.6, 6.9, z); add(rbox(.5, .12, .25, .04), std('#dfe3e6'), -1.9, 6.85, z); }
// faixa de pedestre na frente da Vela e a moto do Rafa no meio-fio
for (let k = 0; k < 8; k++) { const m = add(new THREE.PlaneGeometry(.5, 4.0), std('#e9e6de', { roughness: .8 }), -2.4 + k * .7, .005, -11, false); m.rotation.x = -Math.PI / 2; }
const motoRafa = moto(2.4, 3.2, '#c0392b', Math.PI);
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
{ const rua = ctex(1024, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#bcd8ee'); gr.addColorStop(.55, '#f3e3c4'); gr.addColorStop(1, '#a9a196'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let x = 0; x < 1024; x += 90 + rnd() * 60) { g.fillStyle = ['#c9c1b2', '#b7b9bd', '#d6c8a8', '#9fa8b3'][Math.floor(rnd() * 4)]; const h = 150 + rnd() * 220; g.fillRect(x, 330 - h, 80, h); g.fillStyle = 'rgba(40,55,70,.5)'; for (let y = 340 - h; y < 320; y += 30) for (let xx = x + 8; xx < x + 70; xx += 20) g.fillRect(xx, y, 12, 16); }
    g.fillStyle = '#6a6660'; g.fillRect(0, 380, 1024, 132); g.fillStyle = '#5f9a46'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 180, 300, 50, 0, 7); g.fill(); }
    g.fillStyle = '#c9ced4'; for (let x = 0; x <= 1024; x += 205) g.fillRect(x - 5, 0, 10, 512); });
  const vj = add(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ map: rua, color: new THREE.Color(1.25, 1.22, 1.15) }), PX, 2.0, 5.95, false, false); vj.rotation.y = Math.PI;
  const vj2 = add(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ map: rua, color: new THREE.Color(1.25, 1.22, 1.15) }), PX + 6.84, 2.0, 0, false, false); vj2.rotation.y = -Math.PI / 2; }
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
add(rbox(.5, .32, .04, .01), std('#1b1c20'), PX + .6, 1.42, -1.55).rotation.y = -.3;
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

// ---------- 3. GARAGEM subterrânea G1 (x = 120): pilastras, vagas, luz fluorescente, canos, vans da DIVISA
const GX = 120, GH = 3.0;
const concretoPiso = ctex(1024, 1024, g => { g.fillStyle = '#6e6c68'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 50000; i++) { g.fillStyle = rnd() > .5 ? `rgba(200,195,185,${rnd() * .12})` : `rgba(30,28,26,${rnd() * .16})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(20,18,16,${.15 + rnd() * .25})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 20 + rnd() * 60, 12 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }   // manchas de óleo
  g.strokeStyle = 'rgba(40,38,35,.4)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); let x = rnd() * 1024, y = rnd() * 1024; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 90; y += (rnd() - .5) * 90; g.lineTo(x, y); } g.stroke(); } }, [6, 8]);
concretoPiso.wrapS = concretoPiso.wrapT = THREE.RepeatWrapping;
const pisoG = add(new THREE.PlaneGeometry(32, 44), std('#fff', { map: concretoPiso, roughness: .55, metalness: .05 }), GX, 0, 0, false); pisoG.rotation.x = -Math.PI / 2;
// faixas das vagas, setas e numeração
const tinta = std('#e8e2c8', { roughness: .7 }), amareloG = std('#e3b23c', { roughness: .7 });
for (const sx of [-1, 1]) for (let z = -18; z <= 18; z += 2.5) { const m = add(new THREE.PlaneGeometry(5, .1), tinta, GX + sx * 6.5, .006, z, false); m.rotation.x = -Math.PI / 2; }
for (let z = -18; z <= 18; z += 3) { const m = add(new THREE.PlaneGeometry(.15, 1.6), amareloG, GX, .006, z, false); m.rotation.x = -Math.PI / 2; }
{ const cor = std('#3d7a5a', { roughness: .6 }); const fx = add(new THREE.PlaneGeometry(7.4, 44), cor, GX, .004, 0, false); fx.rotation.x = -Math.PI / 2; fx.material = fx.material.clone(); fx.material.transparent = true; fx.material.opacity = .28; }
const setaTex = ctex(128, 256, g => { g.clearRect(0, 0, 128, 256); g.fillStyle = '#f2efe6'; g.beginPath(); g.moveTo(64, 10); g.lineTo(118, 90); g.lineTo(84, 90); g.lineTo(84, 246); g.lineTo(44, 246); g.lineTo(44, 90); g.lineTo(10, 90); g.fill(); });
for (const z of [-12, 4]) { const m = add(new THREE.PlaneGeometry(.9, 1.8), new THREE.MeshStandardMaterial({ map: setaTex, transparent: true, roughness: .6 }), GX + 1.8, .007, z, false); m.rotation.x = -Math.PI / 2; }
const numVaga = (n) => ctex(128, 64, g => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 128, 64); g.fillStyle = '#e8e2c8'; g.font = 'bold 48px sans-serif'; g.fillText(n, 22, 50); });
for (const sx of [-1, 1]) for (let i = 0; i < 14; i++) { const z = -16.75 + i * 2.5; const m = add(new THREE.PlaneGeometry(.8, .4), new THREE.MeshStandardMaterial({ map: numVaga((sx > 0 ? 'B' : 'A') + (i + 1)), transparent: true }), GX + sx * 8.4, .007, z, false); m.rotation.set(-Math.PI / 2, 0, sx > 0 ? Math.PI / 2 : -Math.PI / 2); }
// teto com vigas, paredes de concreto
const tetoTex = ctex(1024, 1024, g => { g.fillStyle = '#7f7b74'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 40000; i++) { g.fillStyle = rnd() > .5 ? `rgba(220,215,205,${rnd() * .08})` : `rgba(20,18,15,${rnd() * .14})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(35,32,28,.45)'; g.lineWidth = 3; for (let y = 0; y <= 1024; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }   // marcas da forma de madeira
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(40,32,22,${.15 + rnd() * .2})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 40 + rnd() * 90, 20 + rnd() * 50, rnd() * 3, 0, 7); g.fill(); } }, [5, 6]);
tetoTex.wrapS = tetoTex.wrapT = THREE.RepeatWrapping;
const tetoG = add(new THREE.BoxGeometry(32, .3, 44), std('#fff', { map: tetoTex, roughness: 1 }), GX, GH + .15, 0, false, true); tetoG.castShadow = false;
for (let z = -20; z <= 20; z += 8) { const v = add(new THREE.BoxGeometry(32, .45, .5), std('#9a968f', { roughness: 1 }), GX, GH - .22, z, false, true); v.castShadow = false; }
const paredeG = ctex(1024, 512, g => { g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 30000; i++) { g.fillStyle = rnd() > .5 ? `rgba(255,255,250,${rnd() * .1})` : `rgba(40,36,30,${rnd() * .12})`; g.fillRect(rnd() * 1024, rnd() * 512, 2, 2); }
  for (let i = 0; i < 14; i++) { const x = rnd() * 1024, gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, 'rgba(60,50,40,.25)'); gr.addColorStop(1, 'rgba(60,50,40,0)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + rnd() * 20, 200 + rnd() * 120); }   // escorridos
  g.fillStyle = '#2f5f9a'; g.fillRect(0, 300, 1024, 212); g.fillStyle = '#f2efe6'; g.fillRect(0, 288, 1024, 12); g.fillStyle = '#e3b23c'; g.fillRect(0, 470, 1024, 14);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '800 150px RC'; g.fillText('G1', 60, 470); g.font = 'bold 40px sans-serif'; g.fillText('VAGAS 1 — 14  →', 560, 380);
  g.fillStyle = '#c0281e'; g.fillRect(860, 150, 60, 90); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('EXTINTOR', 846, 140);
  g.strokeStyle = 'rgba(30,30,30,.35)'; g.lineWidth = 3; for (let x = 0; x <= 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 288); g.stroke(); } }, [8, 1]);
paredeG.wrapS = THREE.RepeatWrapping;
const paredeGM = std('#fff', { map: paredeG, roughness: .95 }), paredeGM2 = std('#fff', { map: (() => { const t = paredeG.clone(); t.repeat.set(6, 1); t.needsUpdate = true; return t; })(), roughness: .95 });
for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.3, GH, 44), paredeGM, GX + sx * 16, GH / 2, 0, false);
add(new THREE.BoxGeometry(32, GH, .3), paredeGM2, GX, GH / 2, -22, false); add(new THREE.BoxGeometry(32, GH, .3), paredeGM2, GX, GH / 2, 22, false);
// pilastras com faixa zebrada e placa
const zebra = ctex(128, 128, g => { for (let i = -128; i < 256; i += 32) { g.fillStyle = (i / 32) % 2 ? '#1d1d1f' : '#e3b23c'; g.beginPath(); g.moveTo(i, 128); g.lineTo(i + 32, 128); g.lineTo(i + 160, 0); g.lineTo(i + 128, 0); g.fill(); } }, [2, 1]);
const pilastraM = std('#b9b4aa', { roughness: .95 }), zebraM = std('#fff', { map: zebra, roughness: .8 });
const PILAS = []; for (const x of [-4, 4]) for (let z = -16; z <= 16; z += 8) PILAS.push([GX + x, z]);
for (const [x, z] of PILAS) { add(new THREE.BoxGeometry(.6, GH, .6), pilastraM, x, GH / 2, z); add(new THREE.BoxGeometry(.62, .7, .62), zebraM, x, .35, z);
  const pl = ctex(128, 128, g => { g.fillStyle = '#1f4fa0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.font = 'bold 50px sans-serif'; g.fillText('G1', 30, 56); g.font = 'bold 40px sans-serif'; g.fillText((x < GX ? 'A' : 'B') + (Math.round((z + 16) / 8) + 1), 38, 108); });
  for (const s of [-1, 1]) { const m = add(new THREE.PlaneGeometry(.4, .4), std('#fff', { map: pl, roughness: .5 }), x, 1.9, z + s * .305, false); if (s < 0) m.rotation.y = Math.PI; } }
// canos vermelhos de sprinkler e eletrocalha no teto
const canoV = std('#b3262a', { roughness: .45, metalness: .2 });
for (const x of [-2.2, 2.2]) { const c = add(new THREE.CylinderGeometry(.06, .06, 44, 10), canoV, GX + x, GH - .15, 0); c.rotation.x = Math.PI / 2; for (let z = -20; z <= 20; z += 3) add(new THREE.CylinderGeometry(.02, .02, .14, 6), canoV, GX + x, GH - .27, z); }
add(new THREE.BoxGeometry(.4, .08, 44), std('#9fa4a9', { metalness: .5 }), GX + 6, GH - .12, 0);
// LUZES fluorescentes (podem apagar uma a uma no final)
const LUZES = [];
for (let z = -18; z <= 18; z += 4) for (const x of [-6, 0, 6]) {
  const tubo = add(new THREE.BoxGeometry(.18, .06, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.5, 2.6) }), GX + x, GH - .05, z, false, false);
  const caixa = add(new THREE.BoxGeometry(.26, .05, 1.36), std('#d7d9db', { metalness: .3 }), GX + x, GH - .01, z, false, false);
  LUZES.push({ tubo, x: GX + x, z });
}
const PONTOS = []; for (let z = -16; z <= 16; z += 8) { const p = new THREE.PointLight('#e6f2ff', 7, 13, 1.7); p.position.set(GX, GH - .3, z); S.add(p); PONTOS.push(p); }
// carros nas vagas e as duas VANS da DIVISA
for (const [x, z, c] of [[-6.5, -13.75, '#c0392b'], [-6.5, -6.25, '#e8e4dc'], [6.5, -8.75, '#2c6fb0'], [6.5, 3.75, '#e3b23c'], [-6.5, 11.25, '#4a4f5c'], [6.5, 13.75, '#7a8a6a']]) { const g = carro(GX + x, z, c); g.rotation.y = Math.PI / 2 * Math.sign(-x); }
function van(x, z, ry) { const g = new THREE.Group(); const preto = std('#17191e', { roughness: .3, metalness: .3 }), vidro = std('#0e141b', { roughness: .05 });
  peca(g, rbox(2.0, 1.9, 5.2, .2), preto, 0, 1.25, 0); peca(g, rbox(1.9, .7, 1.2, .2), preto, 0, .75, 2.7);
  const pb = peca(g, new THREE.PlaneGeometry(1.7, .8), vidro, 0, 1.7, 2.62); pb.rotation.x = -.35;
  for (const sx of [-1, 1]) { peca(g, new THREE.BoxGeometry(.02, .1, 5.2), std('#1f4fa0', { emissive: '#0a1a3a' }), sx * 1.005, 1.0, 0);
    const lt = ctex(512, 96, t => { t.clearRect(0, 0, 512, 96); t.fillStyle = '#F3B734'; t.font = '800 72px RC'; t.fillText('DIVISA', 120, 74); t.fillStyle = '#1f4fa0'; t.beginPath(); t.arc(60, 48, 38, 0, 7); t.fill(); t.fillStyle = '#F3B734'; t.beginPath(); t.moveTo(40, 48); t.lineTo(60, 26); t.lineTo(80, 48); t.lineTo(60, 70); t.fill(); });
    const lm = peca(g, new THREE.PlaneGeometry(2.2, .42), new THREE.MeshBasicMaterial({ map: lt, transparent: true, color: new THREE.Color(.9, .9, .9) }), sx * 1.012, 1.45, -.4); lm.rotation.y = sx * Math.PI / 2;
    for (const zz of [-1.6, 1.8]) { const r = peca(g, new THREE.CylinderGeometry(.38, .38, .28, 20), borr, sx * .9, .38, zz); r.rotation.z = Math.PI / 2; const cl = peca(g, new THREE.CylinderGeometry(.22, .22, .29, 16), alum, sx * .9, .38, zz); cl.rotation.z = Math.PI / 2; } }
  for (const sx of [-1, 1]) peca(g, rbox(.3, .14, .05, .03), std('#f4f1e6', { emissive: '#3a3528' }), sx * .65, .85, 3.31);
  peca(g, new THREE.BoxGeometry(.5, .08, .2), std('#1f4fa0', { emissive: '#1f4fa0' }), -.25, 2.22, .5); peca(g, new THREE.BoxGeometry(.5, .08, .2), std('#c0281e', { emissive: '#c0281e' }), .25, 2.22, .5);   // giroflex
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); return g; }
van(GX - 1.6, 17.5, Math.PI * .92); van(GX + 2.0, 18.4, Math.PI * 1.08);
// porta da escada (saída verde) e porta do elevador por onde o Rafa chega
add(new THREE.BoxGeometry(1.3, 2.2, .12), std('#3f6e4a', { roughness: .6 }), GX - 10, 1.1, -21.8);
{ const sx = ctex(256, 96, g => { g.fillStyle = '#1f8a4c'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#fff'; g.font = 'bold 56px sans-serif'; g.fillText('SAÍDA', 50, 68); g.beginPath(); g.arc(30, 30, 10, 0, 7); g.fill(); });
  add(new THREE.PlaneGeometry(.7, .26), new THREE.MeshBasicMaterial({ map: sx, color: new THREE.Color(1.6, 1.6, 1.6) }), GX - 10, 2.45, -21.82, false, false); }
for (const x of [2, 3.3]) add(new THREE.BoxGeometry(1.1, 2.2, .08), inox, GX + x, 1.1, -21.8);
add(new THREE.BoxGeometry(3.2, .3, .1), std('#7a7f87'), GX + 2.65, 2.35, -21.8);
// faixa "ESTACIONAMENTO G1" na parede
{ const fx = ctex(1024, 128, g => { g.fillStyle = '#1f4fa0'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#fff'; g.font = '800 80px RC'; g.fillText('G1 · ESTACIONAMENTO VELA', 60, 96); }); add(new THREE.PlaneGeometry(6, .75), std('#fff', { map: fx }), GX - 3, 2.1, -21.83, false, false); }
// o chão que vira GELO (onda brilhante que se espalha a partir das mãos do Rafa)
const geloTex = ctex(512, 512, g => { const r = g.createRadialGradient(256, 256, 180, 256, 256, 256); r.addColorStop(0, 'rgba(190,240,255,.25)'); r.addColorStop(.82, 'rgba(210,250,255,.5)'); r.addColorStop(.92, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(200,245,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .5})`; const a = rnd() * 7, rr = rnd() * 240; g.fillRect(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, 2, 2); } });
const gelo = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: geloTex, transparent: true, depthWrite: false, roughness: .02, metalness: .4, emissive: '#22404a', emissiveMap: geloTex }), GX, .012, 0, false, false); gelo.rotation.x = -Math.PI / 2; gelo.visible = false;
// sombra roxa do BREU no fim (silhueta escura com contorno roxo) é um boneco; o escuro é feito apagando as luzes

// ---------- luz (sol baixo da manhã, contraluz quente)
const sol = new THREE.DirectionalLight('#ffd49a', 3.1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .03; sol.shadow.radius = 3;
S.add(sol, sol.target);
const hemi = new THREE.HemisphereLight('#cfe0f5', '#6a5646', .95); S.add(hemi);
function solEm(x, y, z) { sol.position.set(x - 6, y + 9, z - 10); sol.target.position.set(x, y, z); sol.target.updateMatrixWorld(); }

// acabamento ilustrado nos objetos sem textura
{ const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .35 }); const cache = {};
  S.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'BufferGeometry') return;
    m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) > 9.5) return;
    if (m.material.isMeshStandardMaterial && !m.material.map && m.material.metalness < .2 && m.material.roughness > .3) { const hx = '#' + m.material.color.getHexString(); cache[hx] = cache[hx] || pint(hx); m.material = m.material.clone(); m.material.map = cache[hx]; m.material.color.set('#fff'); }
    if (m.geometry.type !== 'SphereGeometry' && Math.max(s.x, s.y, s.z) < 6) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat)); }); }

// ================================================ personagens (bonecos 2D com luz de recorte)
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
// posição da mão no mundo (usa a geometria do SVG, já com a vista e a rotação do boneco)
function naMao(b, pose, lado, off = [.02, .07, .1]) {
  const p = RAFA.pulso(pose, lado > 0 ? 1 : -1), v = new THREE.Vector3(p[0] * U + off[0], -p[1] * U + off[1], off[2]);
  b.grupo.updateMatrixWorld(true); return b.grupo.localToWorld(v);
}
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

// ================================================ ciência: dedo enruga no banho → pneu de chuva → digital que queima
const SC = new THREE.Scene(); SC.background = ctex(16, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0d1420'); gr.addColorStop(.6, '#1d3550'); gr.addColorStop(1, '#0b1018'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
SC.add(new THREE.HemisphereLight('#cfe4ff', '#2a2018', 1.1)); const scLuz = new THREE.DirectionalLight('#fff1dc', 2.6); scLuz.position.set(2, 4, 3); SC.add(scLuz);
const scRim = new THREE.DirectionalLight('#9fd8ff', 1.6); scRim.position.set(-3, 1, -2); SC.add(scRim);
// A) PONTA DO DEDO saindo da água (x = 0): cápsula de pele com rugas que crescem (deslocamento no shader)
const dedoU = { rugas: { value: 0 } };
const dedoM = new THREE.MeshStandardMaterial({ color: '#d99a6c', roughness: .55 });
dedoM.onBeforeCompile = sh => { sh.uniforms.rugas = dedoU.rugas; sh.vertexShader = 'uniform float rugas;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  float w = sin(position.y * 38. + sin(position.x * 9.) * 1.5) * .5 + sin(position.y * 71. + position.x * 23.) * .25;
  transformed += normal * w * .03 * rugas * smoothstep(-.3, .35, position.y);`);
  sh.fragmentShader = 'uniform float rugas;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 1. - rugas * .06;')
    .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n vec3 nG = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); normal = normalize(mix(normal, nG, .85 * rugas));'); };
const perfilDedo = [[0, -1.4], [.3, -1.4], [.31, -.6], [.33, -.2], [.335, .05], [.32, .3], [.3, .45], [.26, .58], [.19, .68], [.1, .74], [0, .76]].map(([r, y]) => new THREE.Vector2(r, y));
const curvaDedo = new THREE.SplineCurve(perfilDedo); const dedo = new THREE.Mesh(new THREE.LatheGeometry(curvaDedo.getPoints(260), 220), dedoM); dedo.visible = false; void dedo;
const polpaU = { rugas: { value: 0 }, t: { value: 0 } };
const polpa = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), new THREE.ShaderMaterial({ uniforms: polpaU, transparent: true,
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 vUv; uniform float rugas, t;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*ns(p); p*=2.03; a*=.5; } return v; }
    float sulco(vec2 p){ vec2 c=p-vec2(.5,.62); float r=length(c*vec2(1.,1.2)); float a=atan(c.y,c.x); return .5+.5*sin(r*120.+a*1.1+sin(a*3.)*1.4); }
    float ridged(vec2 p){ float v=0., a=.55; for(int i=0;i<4;i++){ v+=a*(1.-abs(ns(p)*2.-1.)); p=p*2.1+vec2(3.1,1.7); a*=.5; } return v; }
    float H(vec2 p){ vec2 q=p*vec2(4.5,6.5); q+=vec2(fbm(q*.9),fbm(q*.9+5.2))*.9; float sul=smoothstep(.62,.9,ridged(q)); return -sul*rugas + sulco(p)*.12; }
    void main(){
      vec2 d=(vUv-vec2(.5,.52))*vec2(1.,.78); float rr = vUv.y > .52 ? length(d) : abs(d.x); float borda=smoothstep(.37,.35,rr); if(borda<.01) discard;   // ponta redonda, laterais retas
      vec2 dd = vUv.y > .52 ? d : vec2(d.x, 0.); vec3 dome=normalize(vec3(dd*2.6, sqrt(max(.02,1.-dot(dd*2.6,dd*2.6)))));   // volume do dedo
      float e=.0025, h0=H(vUv), hx=H(vUv+vec2(e,0.)), hy=H(vUv+vec2(0.,e));
      vec3 n=normalize(dome+vec3(-(hx-h0)/e, -(hy-h0)/e, 0.)*.012);
      vec3 L=normalize(vec3(-.45,.6,.75)); float dif=max(0.,dot(n,L)), spec=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),24.);
      vec3 base=mix(vec3(.62,.37,.25),vec3(.80,.52,.37),vUv.y);
      float dobra=smoothstep(.012,.0,abs(vUv.y-.36-.01*sin(vUv.x*9.)))*.45;                     // dobrinha da articulação
      vec3 pele=base*(.3+.7*dif)*(1.-dobra)+vec3(1.,.9,.8)*spec*.25*(1.-rugas*.5);
      pele*=1.-smoothstep(.22,.37,rr)*.45;                                                        // borda escurece (volume)
      float agua=smoothstep(.27,.25,vUv.y+.01*sin(vUv.x*40.+t*3.));
      pele=mix(pele, pele*vec3(.55,.75,.95)+vec3(.02,.06,.1), agua*.75);
      float brilho=0.;
      gl_FragColor=vec4(pele+brilho,borda); }` }));
polpa.position.set(0, .55, .05); SC.add(polpa);
const unhaBorda = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .32), new THREE.MeshBasicMaterial({ map: ctex(256, 64, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(250,232,220,1)'); gr.addColorStop(1, 'rgba(240,200,180,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(128, 64, 120, 60, 0, Math.PI, 0); g.fill(); }), transparent: true })); unhaBorda.visible = false; SC.add(unhaBorda);
for (const y of [-.55, -.48]) { const d = new THREE.Mesh(new THREE.TorusGeometry(.325, .012, 6, 48, Math.PI), std('#b97a52', { roughness: .7 })); d.position.y = y; d.rotation.x = Math.PI / 2; d.scale.set(1, .82, 1); dedo.add(d); }   // dobrinha da junta

const agua = new THREE.Mesh(new THREE.PlaneGeometry(6, 6, 64, 64), new THREE.MeshStandardMaterial({ color: '#4a86b0', roughness: .05, metalness: .3, transparent: true, opacity: .75 })); agua.rotation.x = -Math.PI / 2; agua.position.y = -.35; agua.visible = false; SC.add(agua);
const gotas = [...Array(14)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.03 + rnd() * .025, 16, 12), new THREE.MeshStandardMaterial({ color: '#bfe2ff', roughness: 0, metalness: .4, transparent: true, opacity: .42, emissive: '#18304a' })); m.scale.y = 1.35; m.userData = { a: rnd() * 6.28, h: rnd(), v: .3 + rnd() * .5 }; SC.add(m); return m; });
// B) PNEU DE CHUVA (x = 6): pneu com sulcos rodando sobre asfalto molhado, água saindo pelos sulcos
const pneuTex = ctex(1024, 256, g => { g.fillStyle = '#3a3c42'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#060607'; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 40, 20); g.lineTo(x + 56, 20); g.lineTo(x + 16, 128); g.lineTo(x + 56, 236); g.lineTo(x + 40, 236); g.fill(); } g.fillRect(0, 118, 1024, 20); }, [1, 1]);
const pneu = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .7, 96, 1, true), new THREE.MeshStandardMaterial({ map: pneuTex, roughness: .55, bumpMap: pneuTex, bumpScale: 8 })); { const sp = new THREE.SpotLight('#cfe8ff', 40, 9, .6, .5); sp.position.set(8.5, 3.2, 2.6); sp.target.position.set(6, .8, 0); SC.add(sp, sp.target); } pneu.rotation.z = Math.PI / 2; pneu.position.set(6, 1, 0); SC.add(pneu);
for (const sx of [-1, 1]) { const lat = new THREE.Mesh(new THREE.CircleGeometry(1, 48), std('#26272b', { roughness: .7 })); lat.position.set(6 + sx * .35, 1, 0); lat.rotation.y = sx * Math.PI / 2; SC.add(lat); const ar = new THREE.Mesh(new THREE.CircleGeometry(.55, 40), std('#9ea3aa', { metalness: .7, roughness: .3 })); ar.position.set(6 + sx * .36, 1, 0); ar.rotation.y = sx * Math.PI / 2; SC.add(ar); }
const chaoMol = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: asfalto, roughness: .08, metalness: .2, color: '#8a93a0' })); chaoMol.rotation.x = -Math.PI / 2; chaoMol.position.set(6, 0, 0); SC.add(chaoMol);
const spray = [...Array(160)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.8, .95, 1.2), transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending })); s.userData = { ph: rnd(), lado: rnd() > .5 ? 1 : -1, sp: .6 + rnd() * .8, h: rnd() }; SC.add(s); return s; });
// C) DIGITAL em macro (x = 12): sulcos em espiral com relevo, que esquentam, fazem bolha e derretem
const digU = { calor: { value: 0 }, liso: { value: 0 }, t: { value: 0 } };
const digM = new THREE.ShaderMaterial({ uniforms: digU, vertexShader: `varying vec2 vUv; varying vec3 vN; uniform float liso; 
    float sulco(vec2 p){ vec2 c=p-vec2(.5,.45); float r=length(c*vec2(1.,1.25)); float a=atan(c.y,c.x); return .5+.5*sin(r*150.+a*1.2+sin(a*3.)*1.5); }
    void main(){ vUv=uv; vec3 p=position; float h=sulco(uv)*(1.-liso)*.05; p.z+=h; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader: `varying vec2 vUv; uniform float calor, liso, t;
    float sulco(vec2 p){ vec2 c=p-vec2(.5,.45); float r=length(c*vec2(1.,1.25)); float a=atan(c.y,c.x); return .5+.5*sin(r*150.+a*1.2+sin(a*3.)*1.5); }
    void main(){ float s=sulco(vUv), sx=sulco(vUv+vec2(.002,0.)), sy=sulco(vUv+vec2(0.,.002)); vec3 n=normalize(vec3((s-sx)*8.*(1.-liso),(s-sy)*8.*(1.-liso),1.));
      float luz=.55+.45*dot(n,normalize(vec3(-.5,.6,.7)));
      vec3 pele=mix(vec3(.85,.58,.42),vec3(.62,.36,.24),s*(1.-liso)*.6)*luz;
      vec3 quente=mix(vec3(1.,.35,.1),vec3(1.,.85,.4),s); float pulsa=.85+.15*sin(t*14.+vUv.y*20.);
      vec3 c=mix(pele, pele*.5+quente*pulsa*.9, smoothstep(.0,1.,calor));
      c=mix(c, vec3(.55,.2,.12)*luz, liso*.55);                                   // pele lisa e vermelha depois de queimada
      float borda=smoothstep(.5,.42,length((vUv-.5)*vec2(1.,1.25))); if(borda<.01) discard;
      gl_FragColor=vec4(c,borda); }`, transparent: true });
const digital = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3, 220, 280), digM); digital.position.set(12, 1, 0); SC.add(digital);
const bolhas = [...Array(9)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.16 + rnd() * .14, 20, 14), new THREE.MeshStandardMaterial({ color: '#ff9e86', roughness: .08, transparent: true, opacity: .78, emissive: '#5a1a10' })); m.position.set(12 + (rnd() - .5) * 1.4, 1 + (rnd() - .5) * 1.8, .02); m.scale.set(1, 1, .5); m.userData.t0 = i / 9; SC.add(m); return m; });
const fumoSC = [...Array(30)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex, transparent: true, depthWrite: false, color: new THREE.Color(.8, .78, .76) })); s.userData = { ph: rnd(), x: (rnd() - .5) * 1.6, y: (rnd() - .5) * 2 }; SC.add(s); return s; });
for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.35, .55, 1.0), transparent: true, opacity: .1 + rnd() * .15, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(-4 + rnd() * 22, -2 + rnd() * 5, -3 - rnd() * 3); s.scale.setScalar(.3 + rnd() * .8); SC.add(s); }   // bokeh de fundo
function ciencia(t, k, fase) {   // fase: 'dedo' | 'pneu' | 'digital'
  dedoU.rugas.value = fase === 'dedo' ? Math.min(1, k * 1.6) : 1;
  polpaU.rugas.value = fase === 'dedo' ? Math.min(1, k * 1.5) : 1; polpaU.t.value = t;
  gotas.forEach((m, i) => { const d = m.userData, f = ((t * d.v * .4 + d.h) % 1); m.position.set(Math.cos(d.a * 3) * .75, 1.7 - f * 1.6, .12); m.visible = f < .85; });
  pneu.rotation.x = -t * 3.2;
  spray.forEach(s => { const d = s.userData, f = (t * d.sp + d.ph) % 1; s.position.set(6 + d.lado * (.35 + f * 2.2), .05 + Math.sin(f * Math.PI) * (.4 + d.h * .5), .9 - f * 1.4); s.scale.setScalar(.06 + f * .12); s.material.opacity = (1 - f) * .75; });
  const kd = fase === 'digital' ? k : 0;
  digU.calor.value = Math.min(1, kd * 1.6); digU.liso.value = Math.max(0, (kd - .45) / .55); digU.t.value = t;
  bolhas.forEach(m => { const g = Math.max(0, Math.min(1, (kd - .3 - m.userData.t0 * .3) * 4)); m.visible = g > 0; m.scale.set(g, g, g * .5); });
  fumoSC.forEach(s => { const d = s.userData, f = (t * .5 + d.ph) % 1; s.visible = kd > .25; s.position.set(12 + d.x + Math.sin(t + d.ph * 9) * .1, 1 + d.y + f * 1.5, .3 + f); s.scale.setScalar(.3 + f * .8); s.material.opacity = (1 - f) * .45 * Math.min(1, (kd - .25) * 3); });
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


// ================================================ EP 3: planos (tempo = tempo da narração)
const TEMPOS = await fetch('../audio/ep3/tempos.json').then(r => r.json());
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

// ---------------- elenco do EP3
const ADEMIR = { cabelo: 'grisalho', bigode: true, rugas: true, traje: 'porteiro', calca: true, paleta: { pele: '#b97a4f', peleSh: '#95603b', peleLn: '#6a3f22', peleLt: '#d39468', cab: '#c9c4bc', cabLn: '#8a857c', cam: '#e8dcc0', camSh: '#cbbd9c', camLn: '#9a8b68', ber: '#5a4636', berSh: '#46362a', berLn: '#2e231b', sapato: '#2a1d14' } };
const TERNO = { cam: '#26324a', camSh: '#1b2436', camLn: '#0f1522', ber: '#1f2738', berSh: '#161c28', berLn: '#0c1018' };
const AGENTES_OP = [
  { cabelo: 'curto', paleta: { ...TERNO, pele: '#e6b089', peleSh: '#c78e66', peleLn: '#94603e', cab: '#2a1d16' } },
  { cabelo: 'careca', paleta: { ...TERNO, pele: '#6e4128', peleSh: '#55301b', peleLn: '#3a1f10', peleLt: '#8a5638' } },
  { cabelo: 'crespo', paleta: { ...TERNO, pele: '#8a5433', peleSh: '#6c3e22', peleLn: '#4a2812', cab: '#1d1512' } },
  { cabelo: 'coque', paleta: { ...TERNO, pele: '#f0c09a', peleSh: '#d39c74', peleLn: '#9a6a48', cab: '#3a2416', cabLn: '#1d120b' } },
  { cabelo: 'curto', paleta: { ...TERNO, pele: '#d9996a', peleSh: '#b8784c', peleLn: '#875030', cab: '#5a3a22' } },
].map(o => ({ ...o, traje: 'terno', calca: true, expr: 'focado' }));
const ademir = criaBoneco(PESSOA), breu = criaBoneco(PESSOA), agentes = AGENTES_OP.map(() => criaBoneco(PESSOA));
const BREU = { cabelo: 'curto', calca: true, traje: 'terno', expr: 'focado', paleta: { pele: '#0d0b12', peleSh: '#08070c', peleLn: '#000', peleLt: '#151220', cab: '#050408', cabLn: '#000', cabHi: '#1a1426', cam: '#0b0a10', camSh: '#07060a', camLn: '#000', ber: '#09080d', berSh: '#060509', berLn: '#000', sapato: '#000', olho: '#b48cff', sob: '#000', boca: '#000' } };
{ const u = breu.grupo.children[0].material.uniforms; u.uRim.value.setRGB(1.1, .45, 2.4); u.uAmb.value.setRGB(.5, .5, .55); }
// adereços: caixa da entrega, pistola de dardo da Jéssica, pulsos da "visão da Tainá", giroflex
const papelao = ctex(256, 256, g => { g.fillStyle = '#b98a52'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 3000, .12); g.fillStyle = '#d9c9a0'; g.fillRect(0, 112, 256, 32); g.fillStyle = '#2a2420'; g.font = 'bold 22px sans-serif'; g.fillText('FRÁGIL ▲ VELA', 40, 70); g.strokeStyle = '#7a5a30'; g.strokeRect(20, 170, 110, 60); g.fillText('#0412', 32, 210); });
const caixa = add(rbox(.42, .32, .34, .03), std('#fff', { map: papelao, roughness: .9 }), 0, -50, 0);
const pistola = new THREE.Group(); S.add(pistola);
{ const pm = std('#22252c', { roughness: .4, metalness: .4 }); const g1 = new THREE.Mesh(rbox(.035, .11, .05, .01), pm); g1.position.set(0, -.04, -.01); g1.rotation.x = .25; const g2 = new THREE.Mesh(rbox(.04, .05, .2, .01), pm); g2.position.set(0, .02, .06);
  const ponta = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .04, 10), std('#ff7a1a', { emissive: '#6a2a00' })); ponta.rotation.x = Math.PI / 2; ponta.position.set(0, .02, .18);
  const tanque = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .1, 10), std('#c9ced4', { metalness: .7, roughness: .3 })); tanque.rotation.x = Math.PI / 2; tanque.position.set(0, -.015, .08); pistola.add(g1, g2, ponta, tanque); }
const pulsoTex = ctex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(160,255,240,1)'); r.addColorStop(.25, 'rgba(70,230,210,.9)'); r.addColorStop(.6, 'rgba(40,180,170,.25)'); r.addColorStop(1, 'rgba(40,180,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const pulsos = [...Array(8)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pulsoTex, color: new THREE.Color(1.6, 2.2, 2.0), transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 10; s.visible = false; S.add(s); return s; });
const giro = [new THREE.PointLight('#3a6bff', 0, 9, 1.6), new THREE.PointLight('#ff2a2a', 0, 9, 1.6)]; giro[0].position.set(GX - 1.6, 2.4, 17); giro[1].position.set(GX + 2.0, 2.4, 18); S.add(...giro);
const poeiraQueda = [...Array(24)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex, transparent: true, depthWrite: false, color: new THREE.Color(.75, .72, .68) })); s.userData = { a: rnd() * 6.28, v: .5 + rnd() }; s.visible = false; S.add(s); return s; });

// grade: "visão da Tainá" (escurece e tira a cor de tudo, menos o verde-água dos pulsos)
grade.uniforms.sentido = { value: 0 };
grade.material.fragmentShader = grade.material.fragmentShader.replace('uniform float time;', 'uniform float time, sentido;').replace('vec2 v=d; v.x*=.62;',
  'float tl=smoothstep(.12,.45,(c.g+c.b)*.5-c.r); vec3 cinza=vec3(dot(c,vec3(.3,.5,.2)))*vec3(.32,.42,.48)*.75; c=mix(c, mix(cinza, c, tl), sentido);\n      vec2 v=d; v.x*=.62;');
grade.material.uniforms = grade.uniforms; grade.material.needsUpdate = true;

// ambientes de luz
function ambiente(qual) {
  if (qual === 'rua') { sol.color.set('#ffd49a'); sol.intensity = 3.1; hemi.intensity = .95; hemi.color.set('#cfe0f5'); renderer.toneMappingExposure = 1.02; ceu.visible = true; S.fog.color.set('#b9cadb'); S.fog.near = 25; S.fog.far = 175; }
  else if (qual === 'lobby') { sol.color.set('#ffe2b8'); sol.intensity = .9; hemi.intensity = .75; hemi.color.set('#fff0dc'); renderer.toneMappingExposure = 1.0; ceu.visible = false; S.fog.near = 200; S.fog.far = 400; }
  else { sol.color.set('#d8ecff'); sol.intensity = 1.25; hemi.intensity = .55; hemi.color.set('#cfe6ff'); renderer.toneMappingExposure = .95; ceu.visible = false; S.fog.color.set('#151a22'); S.fog.near = 9; S.fog.far = 42; }
  luzLobby.forEach(l => l.visible = qual === 'lobby'); solLobby.visible = qual === 'lobby'; PONTOS.forEach(p => p.visible = qual === 'garagem');
}
const B = txt => { const v = TEMPOS.blocos[txt]; if (v === undefined) throw new Error('bloco? ' + txt); return v; };
const FALA = n => TEMPOS.falas[n];                   // [início, fim, palavras]
const fala = (t, n) => { const f = FALA(n); return t > f[0] - .05 && t < f[1] + .05 && f[2].some(([w, a, b]) => t >= a && t <= b + .02); };
const bocaFala = (t, n) => fala(t, n) ? ((t * 7.5) % 1 < .5 ? 'O' : 'leve') : undefined;
const AG_POS = [[GX - 4.6, 3.2], [GX + 3.4, 5.2], [GX - 1.2, 7.4], [GX + 4.8, 9.8], [GX + .8, 11.6]];
const RAFA_G = [GX + .3, -15.5];
const pilastraTeto = [GX + 4, -8];
const penduraY = GH - 1.73, hangX = GX + 2.6;
// LED vermelho do rastreador dentro da caixa (pisca pelas frestas)
const luzBreu = new THREE.PointLight('#9a6bff', 0, 4, 1.6); S.add(luzBreu);
const ledCaixa = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(3, .25, .15), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); ledCaixa.visible = false; S.add(ledCaixa);
// van da DIVISA que chega na frente do prédio
const vanRua = van(1.5, -30, 0); vanRua.visible = false;
const polaroid = document.getElementById('polaroid');
const fotoFilho = await (async () => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PESSOA.svg({ cabelo: 'crespo', expr: 'sorriso', paleta: { pele: '#e9a774', peleSh: '#c98552', peleLn: '#995a33', cab: '#2e1e17', cabLn: '#150d09', cam: '#3aa06b', camSh: '#2c7f54', camLn: '#1d5a3a', ber: '#3e5a86' }, bracos: [[30, -40], [150, -20]], maos: [false, true] })); await im.decode(); return im.src; })();
document.getElementById('fotoimg').src = fotoFilho;

window.renderFrame = async (t) => {
  let cp, lk, fov = 40, ap = .05, shake = 0, flash = 0, cena = S, foco = null, rola = 0, sentido = 0;
  const ROT = []; const poses = {}, depois = []; let det = null, arma = false, caixaNaMao = false, caixaChao = null, bip = 0;
  let maosF = null, kF = 0, sobeF = .5, brasaP = null, kB = 0;
  detector.visible = false; marca.visible = false; titulo.style.opacity = 0; gelo.visible = false; caixa.visible = false; pistola.visible = false; ledCaixa.visible = false; vanRua.visible = false; polaroid.style.opacity = 0;
  pulsos.forEach(p => p.visible = false); poeiraQueda.forEach(p => p.visible = false); luzBreu.intensity = 0;
  for (const b of [rafa, jess, taina, ademir, breu, ...agentes]) b.some();
  giro.forEach(g => g.intensity = 0); LUZES.forEach(l => l.tubo.visible = true); PONTOS.forEach(p => p.intensity = 7);
  ceu.rotation.y = t * .0025;
  const agPose = {};
  const giroflex = () => giro.forEach((g, i) => g.intensity = (Math.sin(t * 9 + i * Math.PI) > 0 ? 6 : 0));
  const tela = (nivel, al) => { det = [jess]; desenhaTela(t, nivel, al); detector.userData.led.material.color.set(al && (t * 7 % 1) < .5 ? '#ff3b2f' : '#3a1210'); };

  if (t < B('O RAFA DESCOBRIU')) {                     // 1. GANCHO: pendurado no teto, mãos fumaçando
    ambiente('garagem');
    poses.rafa = { vista: 'frente', expr: 'dor', bracos: [[172, -4], [172, -4]], maos: [true, true], pernas: [[6 + 5 * Math.sin(t * 2.2), 0], [6 - 5 * Math.sin(t * 2.2), 4]], olhar: .2 * Math.sin(t * 3) };
    rafa.poe(hangX, penduraY, pilastraTeto[1]); rafa.ao.visible = false;
    depois.push(() => { const a = naMao(rafa, poses.rafa, -1, [0, .1, .05]), b = naMao(rafa, poses.rafa, 1, [0, .1, .05]); maosF = [a.toArray(), b.toArray()]; brasaP = maosF; });
    kF = .8; kB = .6 + .4 * Math.sin(t * 9);
    const k = lin(t, 0, B('O RAFA DESCOBRIU')); cp = L3([hangX + 1.6, .5, pilastraTeto[1] + 3.0], [hangX + 1.1, .7, pilastraTeto[1] + 2.2], ease(k)); lk = [hangX, 2.15, pilastraTeto[1]]; fov = 52; ap = .05; shake = .002; rola = -.06; solEm(GX, 0, -8);
  } else if (t < B('NO CAMINHO, A CAIXA')) {           // 2. entrega comum: tira a caixa do baú, "FRÁGIL", a torre de vidro da Vela
    ambiente('rua');
    if (t < B('UMA CAIXA ESCRITO')) {                  // 2a. moto parada no meio-fio, ele tira a caixa do baú
      const k = lin(t, B('O RAFA DESCOBRIU'), B('UMA CAIXA ESCRITO'));
      poses.rafa = { expr: 'neutro', bracos: [[55 + 25 * Math.sin(k * 3), -50], [50, -40]], maos: [true, false], olhar: -.3 }; rafa.poe(3.5, .14, 4.55, -1.9);
      cp = L3([-1.9, 2.3, 15.5], [-1.4, 1.9, 13.2], ease(k)); lk = L3([1.6, 3.2, -6], [2.6, 1.5, 2.5], ease(k)); fov = 44; ap = .015;
    } else if (t < B('PRÉDIO DE VIDRO:')) {             // 2b. inserto: a caixa "FRÁGIL" nas mãos dele
      poses.rafa = { expr: 'neutro', bracos: [[28, -62], [28, -62]], maos: [false, false], olhar: .5 }; rafa.poe(3.4, .14, 1.0, Math.PI / 2 - .9); caixaNaMao = true;
      depois.push(() => { const c = caixa.position; cp = [c.x - 1.05, c.y + .35, c.z + 1.05]; lk = [c.x, c.y + .12, c.z]; foco = c.clone(); });
      cp = [2.6, 1.3, 1.8]; lk = [3.4, 1.0, 1.0]; fov = 36; ap = .25;
    } else {                                           // 2c. grua sobe e revela a torre de vidro com o letreiro
      const k = lin(t, B('PRÉDIO DE VIDRO:'), B('NO CAMINHO, A CAIXA')), x = 3.4 + 1.6 * k, z = 1.0 - 1.0 * k;
      poses.rafa = anda(t, 7.5, .7, { expr: 'neutro', bracos: [[28, -62], [28, -62]], maos: [false, false] }); rafa.poe(x, .14 + bob(t, 7.5, .7), z, Math.PI / 2 - .35); caixaNaMao = true;
      const kc = ease(k); cp = L3([-1.2, 1.1, 6.0], [-2.6, 2.2, 3.4], kc); lk = L3([x, 1.2, z], [VELA_X, 5.6, 0], kc); fov = 46 + 6 * kc; ap = .03;
    }
    solEm(3, 0, 0);
  } else if (t < B('NA PORTARIA, O')) {                // 3. no caminho a caixa apita... "coisa da minha cabeça"
    ambiente('rua'); caixaNaMao = true; const t1 = B('COMEÇOU A APITAR'), t2 = B('E ELE ACHOU QUE ERA');
    bip = t > t1 + .3 ? 1 : 0;
    if (t < t2) { const k = lin(t, B('NO CAMINHO, A CAIXA'), t2), x = 3.6 + 1.2 * k;
      poses.rafa = anda(t, 7.5, .6, { expr: bip && (t - t1) > .6 ? 'susto' : 'neutro', bracos: [[28, -62], [28, -62]], maos: [false, false], olhar: bip ? .6 : 0 }); rafa.poe(x, .14 + bob(t, 7.5, .6), -1.2, Math.PI / 2 - .2);
      cp = [x + .2, 1.45, -1.2 + 2.3]; lk = [x + .1, 1.15, -1.2]; fov = 40; ap = .06; }
    else { const k = lin(t, t2, B('NA PORTARIA, O'));          // levanta a caixa até o ouvido, dá de ombros
      poses.rafa = { expr: k < .55 ? 'focado' : 'convencido', bracos: k < .55 ? [[70, -110], [62, -100]] : [[28, -62], [28, -62]], maos: [false, false], olhar: .7, inclina: k < .55 ? 10 : -4 }; rafa.poe(4.9, .14, -1.2, -.8);
      cp = [4.5, 1.6, .7]; lk = [4.9, 1.55, -1.2]; fov = 34; ap = .1; foco = new THREE.Vector3(4.9, 1.5, -1.2); bip = k < .55 ? 1 : 0; }
    if (bip) ROT.push(['bip', 'bip… bip…', [0, 0, 0], 0]);
    solEm(4, 0, 0);
  } else if (t < B('O RAFA DESCEU')) {                 // 4. portaria: assina devagar; "cada um tem o seu tempo"; "não sai pela frente"
    ambiente('lobby'); const xa = PX, za = -2.0, fa = FALA('ademir');
    const escreve = .5 + .5 * Math.sin(t * .35);
    poses.ademir = { ...ADEMIR, expr: t > B('QUE PARECIA VIVER') ? 'sorriso' : 'neutro', olhar: t > B('QUE PARECIA VIVER') ? .5 : -.2, bracos: [[34, -78], [40 + 4 * escreve, -86]], maos: [false, false], inclina: 3, boca: bocaFala(t, 'ademir') };
    ademir.poe(xa, 0, za - .25, 0);
    const imp = Math.sin(t * 16) > 0;
    poses.rafa = { expr: t > fa[0] ? 'susto' : 'convencido', bracos: [[10, -30], [24, 40]], maos: [false, true], pernas: [[3, 0], [8 + (imp && t < fa[0] ? 10 : 0), imp && t < fa[0] ? 18 : 0]], olhar: -.4 };
    rafa.poe(xa + 1.25, 0, -1.05, -2.33);
    caneta.position.set(PX + .1 + .05 * Math.sin(t * .35), 1.25, -1.33);
    if (t < B('O RECIBO TÃO DEVAGAR…')) { cp = L3([PX - 3.2, 1.6, 2.6], [PX - 2.8, 1.55, 2.1], lin(t, B('NA PORTARIA, O'), B('O RECIBO TÃO DEVAGAR…'))); lk = [PX + .45, 1.2, -1.5]; fov = 44; ap = .03; }
    else if (t < B('QUE PARECIA VIVER')) { cp = L3([PX + .75, 1.85, -.35], [PX + .65, 1.8, -.5], lin(t, B('O RECIBO TÃO DEVAGAR…'), B('QUE PARECIA VIVER'))); lk = [PX + .05, 1.25, -1.45]; fov = 38; ap = .12; foco = caneta.position.clone(); }
    else if (t < B('E QUANDO O RAFA')) { cp = L3([PX + .25, 1.6, -.4], [PX + .2, 1.58, -.75], ease(lin(t, B('QUE PARECIA VIVER'), B('E QUANDO O RAFA')))); lk = [xa, 1.62, za - .25]; fov = 32; ap = .12; foco = new THREE.Vector3(xa, 1.6, za - .25);
      if (t > fa[0] - .2) ROT.push(['tempo', '04:12', [PX - .55, 1.5, -1.4], lin(t, fa[0], fa[0] + .2)]); }
    else if (t < B('NÃO SAI PELA FRENTE.')) {          // ele vira pra sair; o Ademir acompanha com os olhos
      const k = lin(t, B('E QUANDO O RAFA'), B('NÃO SAI PELA FRENTE.'));
      poses.rafa = anda(t, 7, .6, { expr: 'neutro' }); rafa.poe(xa + 1.4 + 1.2 * k, bob(t, 7, .6), -.6 + 2.2 * k, .5); poses.ademir.olhar = .9; poses.ademir.expr = 'focado';
      cp = [PX - 1.8, 1.45, 3.2]; lk = [PX + .6, 1.3, -.8]; fov = 44; ap = .04; }
    else {                                             // lá fora, uma van preta da DIVISA encosta na frente do prédio
      ambiente('rua'); const k = lin(t, B('NÃO SAI PELA FRENTE.'), B('O RAFA DESCEU'));
      vanRua.visible = true; vanRua.position.set(1.5, 0, -14 + 13 * eOut(k)); giroflex(); giro[0].position.set(1.2, 2.4, vanRua.position.z); giro[1].position.set(1.8, 2.4, vanRua.position.z);
      cp = [-2.4, 1.2, 6.5]; lk = [1.5, 1.2, -2]; fov = 40; ap = .03; solEm(2, 0, 0); }
    if (t < B('NÃO SAI PELA FRENTE.')) solEm(PX, 0, 0);
  } else if (t < B('ELE NÃO ESPEROU')) {               // 5. garagem cheia de agentes; o apito era um rastreador; a Jéssica fala
    ambiente('garagem'); giroflex(); caixaNaMao = true;
    agentes.forEach((a, i) => { const [x, z] = AG_POS[i]; agPose[i] = { ...AGENTES_OP[i], bracos: i % 2 ? [[14, -40], [20, -30]] : [[8, 0], [30, -60]] }; a.poe(x, 0, z - 14 + 4 * lin(t, B('E ELA TAVA CHEIA'), B('ELE NÃO ESPEROU')), Math.PI); });
    const fj = FALA('jessica'), falando = t > fj[0] - .3;
    poses.jess = { expr: 'focado', bracos: falando ? [[40, -30], [24, 102]] : [[6, 0], [24, 102]], maos: [falando, false], olhar: 0, boca: bocaFala(t, 'jessica') }; jess.poe(GX + 1.6, 0, 6 - 14 + 4 * lin(t, B('E ELA TAVA CHEIA'), B('ELE NÃO ESPEROU')) + (falando ? 1.2 * lin(t, fj[0] - .3, fj[1]) : 0) * -1, Math.PI);
    const rastreia = t > B('O APITO DA CAIXA'); tela(rastreia ? 1 : .6, true); bip = rastreia ? 2 : 1;
    if (t < B('E ELA TAVA CHEIA')) { const k = lin(t, B('O RAFA DESCEU'), B('E ELA TAVA CHEIA')); poses.rafa = anda(t, 7, .7, { expr: 'neutro', olhar: .2, bracos: [[28, -62], [28, -62]], maos: [false, false] }); rafa.poe(GX + 2.6, bob(t, 7, .7), -21 + 4.2 * k, -.25);
      cp = [GX + 1.5, .8, -21 + 4.2 * k + 3.0]; lk = [GX + 2.4, 1.1, -21 + 4.2 * k]; fov = 44; ap = .05; }
    else {
      poses.rafa = { expr: 'susto', bracos: [[28, -62], [28, -62]], maos: [false, false], olhar: 0 }; rafa.poe(GX + 2.6, 0, -16.8, .2);
      if (t < B('O APITO DA CAIXA')) { const k = lin(t, B('E ELA TAVA CHEIA'), B('O APITO DA CAIXA')); cp = L3([GX + 3.6, 1.45, -18.6], [GX + 3.4, 1.5, -18.9], ease(k)); lk = [GX + 1.2, 1.1, -6]; fov = 40; ap = .06; foco = new THREE.Vector3(GX + 1, 1.2, -7); }
      else if (t < B('E ELE MESMO TINHA')) {           // a caixa pisca e o aparelho dela pulsa no mesmo ritmo
        const alt = Math.floor((t - B('O APITO DA CAIXA')) / .9) % 2;
        if (alt === 0) depois.push(() => { const c = caixa.position; cp = [c.x - .25, c.y + .25, c.z + .95]; lk = [c.x, c.y + .03, c.z]; foco = c.clone(); }); else depois.push(() => { const d = detector.position; cp = [d.x + .05, d.y + .03, d.z + .42]; lk = [d.x, d.y, d.z]; foco = d.clone(); });
        cp = [GX + 2.6, 1.2, -16]; lk = [GX + 2.6, 1.0, -16.8]; fov = 36; ap = .12;
        ROT.push(['ras', 'rastreador', [0, 0, 0], 0]);
      } else if (t < fj[0] - .3) { poses.rafa.expr = 'medo'; poses.rafa.olhar = -.6; cp = L3([GX + 3.0, 1.6, -14.9], [GX + 2.9, 1.6, -15.2], lin(t, B('E ELE MESMO TINHA'), fj[0])); lk = [GX + 2.6, 1.6, -16.8]; fov = 38; ap = .12; foco = new THREE.Vector3(GX + 2.6, 1.55, -16.8); }
      else { cp = L3([GX + 1.2, 1.58, -10.8], [GX + 1.25, 1.58, -11.3], lin(t, fj[0], B('ELE NÃO ESPEROU'))); const jz = jess.grupo.position.z; lk = [GX + 1.6, 1.5, jz]; fov = 34; ap = .14; foco = new THREE.Vector3(GX + 1.6, 1.5, jz); }
    }
    solEm(GX, 0, -10);
  } else if (t < B('DEPOIS SUBIU')) {                  // 6. solta a caixa, mãos no chão: GELO; agentes caem igual pino de boliche
    ambiente('garagem'); giroflex(); const tg = B('NO CHÃO E DEIXOU') - .1, tb = B('OS AGENTES CAÍRAM');
    caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2];
    const kGelo = Math.max(0, (t - tg) / 1.2);
    if (t < B('ENCOSTOU AS MÃOS')) { const k = ease(lin(t, B('ELE NÃO ESPEROU'), B('ENCOSTOU AS MÃOS'))); poses.rafa = { vista: 'lado', vd: 1, expr: 'focado', bracos: [[28, -60 + 70 * k], [28, -60 + 70 * k]], maos: [true, true], pernas: [[8 + 72 * k, 90 * k], [2 - 7 * k, 85 * k]], corpo: 32 * k }; rafa.poe(RAFA_G[0], -.255 * k, RAFA_G[1]); caixaChao = k > .3 ? caixaChao : null; caixaNaMao = k <= .3; }
    else poses.rafa = { vista: 'lado', vd: 1, expr: t < tg ? 'focado' : 'convencido', bracos: [[34, 8], [30, 12]], maos: [true, true], pernas: [[80, 90], [-5, 85]], corpo: 36 };
    if (t >= B('ENCOSTOU AS MÃOS')) rafa.poe(RAFA_G[0], -.255, RAFA_G[1]);
    if (kGelo > 0) { gelo.visible = true; const r = 1 + Math.min(1, kGelo) * 30; gelo.scale.set(r, r, 1); gelo.position.set(RAFA_G[0] + .4, .012, RAFA_G[1]); gelo.material.opacity = 1 - Math.max(0, kGelo - 1.2) * .4; flash = Math.max(0, 1 - (t - tg) * 6) * .35; }
    agentes.forEach((a, i) => { const [x0, z0] = AG_POS[i]; const kk = lin(t, B('ENCOSTOU AS MÃOS'), tb + .2), z = z0 - 10 - 6 * eOut(kk) - (t > tb ? 1.8 * eOut(lin(t, tb, tb + .6)) : 0);
      if (t < tb) agPose[i] = { ...AGENTES_OP[i], ...andar(t + i, 9, 1.1), expr: 'focado' };
      else if (t < tb + .45) agPose[i] = { ...AGENTES_OP[i], expr: 'susto', bracos: [[130 + 20 * Math.sin(t * 20 + i), -20], [120 + 25 * Math.sin(t * 22 + i), 10]], maos: [true, true], pernas: [[25 + 15 * Math.sin(t * 18 + i), 0], [-12, 0]], corpo: (i % 2 ? 1 : -1) * 18 * lin(t, tb, tb + .45) };
      else agPose[i] = { ...AGENTES_OP[i], vista: 'lado', vd: i % 2 ? 1 : -1, sentado: true, expr: 'dor', pernas: [[80, 10], [70, 0]], bracos: [[-30, 20], [-20, 30]], maos: [true, true], corpo: (i % 2 ? -1 : 1) * 22 };
      a.poe(x0 + (t > tb + .45 ? (i - 2) * .25 : 0), t > tb + .45 ? -.3 : 0, z, Math.PI); });
    poses.jess = { expr: t > tb ? 'susto' : 'focado', bracos: [[40, -20], [24, 102]], olhar: 0 }; jess.poe(GX + 1.6, 0, -6, Math.PI); tela(1, true);
    if (t < tb) { cp = L3([RAFA_G[0] - 2.4, .5, RAFA_G[1] + 1.0], [RAFA_G[0] - 2.2, .42, RAFA_G[1] + 1.6], lin(t, B('ELE NÃO ESPEROU'), tb)); lk = [RAFA_G[0] + .4, .55, RAFA_G[1] + .25]; fov = 48; ap = .04; foco = new THREE.Vector3(RAFA_G[0], .4, RAFA_G[1]); }
    else { cp = [GX - 5.6, 1.25, -9.6]; lk = [GX + .5, .6, -10.8]; fov = 44; ap = .02; shake = t > tb + .4 && t < tb + .8 ? .006 : 0;
      ROT.push(['strike', 'STRIKE!', [GX + .5, 1.9, -10.5], lin(t, tb + .45, tb + .6) * (1 - lin(t, B('DEPOIS SUBIU') - .3, B('DEPOIS SUBIU')))]); }
    solEm(GX, 0, -12);
  } else if (t < B('SABE POR QUE O TEU')) {            // 7. sobe pela pilastra e gruda no teto
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2];
    agentes.forEach((a, i) => { agPose[i] = { ...AGENTES_OP[i], vista: 'tq', vd: i % 2 ? 1 : -1, expr: 'susto', bracos: [[30, -40], [60, -20]], olhar: 0 }; a.poe(GX + 5.6 + (i % 3) * .8, 0, pilastraTeto[1] + 1.2 - i * .9, -1.6); });
    if (t < B('E SE GRUDOU NO TETO,')) { const k = lin(t, B('DEPOIS SUBIU'), B('E SE GRUDOU NO TETO,')), sobe = Math.sin(t * 9);
      poses.rafa = { vista: 'costas', expr: 'focado', bracos: [[160 + 15 * sobe, 10], [160 - 15 * sobe, 10]], maos: [true, true], pernas: [[20 + 25 * Math.max(0, sobe), 40 * Math.max(0, sobe)], [20 + 25 * Math.max(0, -sobe), 40 * Math.max(0, -sobe)]] };
      rafa.poe(pilastraTeto[0], .1 + 1.15 * ease(k), pilastraTeto[1] + .36); rafa.fixo = true; rafa.ao.visible = false;
      cp = L3([pilastraTeto[0] - 2.2, .7, pilastraTeto[1] + 3.6], [pilastraTeto[0] - 1.9, 1.1, pilastraTeto[1] + 3.2], k); lk = [pilastraTeto[0], 1.5 + .7 * k, pilastraTeto[1]]; fov = 48; ap = .03; }
    else { poses.rafa = { vista: 'frente', expr: 'convencido', bracos: [[172, -4], [172, -4]], maos: [true, true], pernas: [[6 + 5 * Math.sin(t * 2.2), 0], [6 - 5 * Math.sin(t * 2.2), 4]], olhar: -.3 };
      rafa.poe(hangX, penduraY, pilastraTeto[1]); rafa.ao.visible = false;
      const k = lin(t, B('E SE GRUDOU NO TETO,'), B('SABE POR QUE O TEU')); cp = L3([hangX - 1.4, .5, pilastraTeto[1] + 3.0], [hangX - 1.0, .45, pilastraTeto[1] + 2.4], ease(k)); lk = [hangX, 2.1, pilastraTeto[1]]; fov = 54; ap = .03; rola = .06; }
    solEm(GX, 0, -8);
  } else if (t < B('E O RAFA TAVA')) {                 // 8. CIÊNCIA: dedo enrugado → pneu de chuva → digital = sulco do pneu da mão
    cena = SC;
    if (t < B('COISA MOLHADA,')) { const k = lin(t, B('SABE POR QUE O TEU'), B('COISA MOLHADA,')); ciencia(t, k, 'dedo'); cp = L3([0, .85, 6.4], [0, .85, 5.2], ease(k)); lk = [0, .7, 0]; fov = 38; ap = .05; foco = new THREE.Vector3(0, .5, .3);
      ROT.push(['enr', 'rugas', [.0, 2.3, .2], lin(t, B('DEDO ENRUGA NO BANHO?') + .6, B('DEDO ENRUGA NO BANHO?') + .8)]); }
    else if (t < B('AS DIGITAIS SÃO')) { const k = lin(t, B('COISA MOLHADA,'), B('AS DIGITAIS SÃO')); ciencia(t, k, 'pneu'); cp = L3([8.9, 1.25, 3.6], [8.5, 1.05, 3.1], ease(k)); lk = [6, .75, .2]; fov = 40; ap = .03; foco = new THREE.Vector3(6, .5, .6);
      ROT.push(['sul', 'sulcos tiram a água', [6, 2.4, .5], lin(t, B('QUE TEM SULCOS'), B('QUE TEM SULCOS') + .2)]); }
    else { const k = lin(t, B('AS DIGITAIS SÃO'), B('E O RAFA TAVA')); ciencia(t, 0, 'digital'); cp = L3([12, 1, 4.0], [12, 1, 2.6], ease(k)); lk = [12, 1, 0]; fov = 38; ap = .02; foco = new THREE.Vector3(12, 1, 0);
      ROT.push(['dig', 'digital = pneu da mão', [12, 2.75, .2], lin(t, B('OS SULCOS DO PNEU'), B('OS SULCOS DO PNEU') + .2)]); }
    flash = (1 - lin(t, B('SABE POR QUE O TEU'), B('SABE POR QUE O TEU') + .15)) * .7;
  } else if (t < B('ELE CAIU.')) {                     // 9. gastando o pneu: esquenta, bolha, digital queimada
    if (t < B('MAIS AS MÃOS')) { ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2];
      poses.rafa = { vista: 'frente', expr: 'dor', bracos: [[172, -4], [172, -4]], maos: [true, true], pernas: [[6, 0], [8, 6]], inclina: 3 * Math.sin(t * 13) }; rafa.poe(hangX, penduraY, pilastraTeto[1]); rafa.ao.visible = false;
      depois.push(() => { const a = naMao(rafa, poses.rafa, -1, [0, .1, .05]), b = naMao(rafa, poses.rafa, 1, [0, .1, .05]); maosF = [a.toArray(), b.toArray()]; brasaP = maosF; });
      kF = .5 + .5 * lin(t, B('E O RAFA TAVA'), B('MAIS AS MÃOS')); kB = lin(t, B('E O RAFA TAVA'), B('MAIS AS MÃOS')); shake = .0025;
      agentes.forEach((a, i) => { agPose[i] = { ...AGENTES_OP[i], expr: 'focado', bracos: [[10, 0], [30, -50]], olhar: 0 }; a.poe(GX + .6 + i * .9, 0, pilastraTeto[1] + 2.4 + (i % 2) * .8, Math.PI); });
      if (t < B('QUANTO MAIS ELE GRUDAVA,')) { cp = L3([hangX + .9, 1.0, pilastraTeto[1] + 1.5], [hangX + .7, 1.15, pilastraTeto[1] + 1.2], lin(t, B('E O RAFA TAVA'), B('QUANTO MAIS ELE GRUDAVA,'))); lk = [hangX, 2.55, pilastraTeto[1]]; fov = 46; ap = .06; foco = new THREE.Vector3(hangX, 2.6, pilastraTeto[1]); }
      else { cp = [pilastraTeto[0] - 3.4, .9, pilastraTeto[1] + 5.2]; lk = [pilastraTeto[0] - .4, 1.6, pilastraTeto[1]]; fov = 42; ap = .03; }        // aberto: agentes se levantando lá embaixo
      solEm(GX, 0, -8); }
    else { cena = SC; const k = lin(t, B('MAIS AS MÃOS'), B('ELE CAIU.') - .1); ciencia(t, k, 'digital'); cp = L3([12.4, 1.2, 2.4], [12.1, 1.05, 1.7], ease(k)); lk = [12, 1, 0]; fov = 40; ap = .02; foco = new THREE.Vector3(12, 1, 0); shake = .002 * k;
      ROT.push(['bo', 'bolhas', [12.7, 2.2, .3], lin(t, B('FIZERAM BOLHA…'), B('FIZERAM BOLHA…') + .2) * (1 - lin(t, B('E AS DIGITAIS QUEIMARAM.'), B('E AS DIGITAIS QUEIMARAM.') + .2))]); ROT.push(['qu', 'digitais queimadas', [12, 2.75, .3], lin(t, B('E AS DIGITAIS QUEIMARAM.') + .3, B('E AS DIGITAIS QUEIMARAM.') + .5)]); }
  } else if (t < B('A AGENTE DE CINZA')) {             // 10. ele caiu
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2]; const tq = B('ELE CAIU.') + .12, kq = lin(t, tq, tq + .42), noChao = kq >= 1;
    poses.rafa = noChao ? { vista: 'tq', vd: 1, sentado: true, expr: 'dor', pernas: [[80, 20], [60, 30]], bracos: [[60, 70], [55, 80]], maos: [true, true], corpo: -6 } : { vista: 'frente', expr: 'susto', bracos: [[150 - 60 * kq, 10], [150 - 60 * kq, 10]], maos: [true, true], pernas: [[14, 20 * kq], [10, 30 * kq]] };
    rafa.poe(hangX, noChao ? -.06 : penduraY * (1 - eIn(kq)), pilastraTeto[1]); rafa.fixo = !noChao; if (!noChao) rafa.ao.visible = false;
    if (noChao) { const dt = t - (tq + .42); shake = Math.exp(-dt * 8) * .025; flash = Math.max(0, .3 - dt); poeiraQueda.forEach(p => { const d = p.userData, f = Math.min(1, dt * d.v); p.visible = f < 1; p.position.set(hangX + Math.cos(d.a) * f * 1.2, .1 + f * .3, pilastraTeto[1] + Math.sin(d.a) * f * 1.2); p.scale.setScalar(.2 + f * .6); p.material.opacity = (1 - f) * .6; }); }
    depois.push(() => { if (noChao) { const a = naMao(rafa, poses.rafa, -1, [0, 0, .05]), b = naMao(rafa, poses.rafa, 1, [0, 0, .05]); maosF = [a.toArray(), b.toArray()]; kF = .7; sobeF = .4; } });
    cp = [pilastraTeto[0] - .2, .5, pilastraTeto[1] + 2.8]; lk = [hangX, noChao ? .7 : 1.4, pilastraTeto[1]]; fov = 48; ap = .04; solEm(GX, 0, -8);
  } else if (t < B('AÍ VEIO UMA VOZ.')) {              // 11. mira o dardo; de perto, só um garoto, da idade do filho dela; hesita
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2]; const R = [hangX, pilastraTeto[1]];
    poses.rafa = { vista: 'lado', vd: 1, sentado: true, expr: 'dor', pernas: [[80, 20], [70, 30]], bracos: [[50, 80], [40, 90]], maos: [true, true], corpo: -8 }; rafa.poe(R[0], -.06, R[1]);
    depois.push(() => { const a = naMao(rafa, poses.rafa, -1, [0, 0, .05]), b = naMao(rafa, poses.rafa, 1, [0, 0, .05]); maosF = [a.toArray(), b.toArray()]; brasaP = maosF; }); kF = .5; kB = .5;
    const hes = lin(t, B('E ELA HESITOU.'), B('E ELA HESITOU.') + .6), abaixa = 14 * hes;
    poses.jess = { vista: 'lado', vd: -1, expr: hes > .3 ? 'medo' : 'focado', bracos: [[8, 0], [84 - abaixa, 4]], olhar: 0, inclina: 3 * hes }; jess.poe(R[0] + .6, 0, R[1] + 2.6); jess.fixo = true; jess.grupo.rotation.y = -Math.PI / 2; arma = true;
    if (t < B('MAS DE PERTO,')) { poses.rafa.vd = -1; cp = L3([R[0] - 7.6, 1.5, R[1] + 1.2], [R[0] - 7.0, 1.45, R[1] + 1.2], lin(t, B('A AGENTE DE CINZA'), B('MAS DE PERTO,'))); lk = [R[0] + .3, 1.0, R[1] + .95]; fov = 46; ap = .03; foco = new THREE.Vector3(R[0] + .3, 1.1, R[1] + 1.3); }
    else if (t < B('DA IDADE DO')) {                  // o que ela vê: um garoto assustado, de perto (POV pela mira)
      poses.rafa = { vista: 'tq', vd: 1, sentado: true, expr: 'medo', olhar: .5, pernas: [[4, 0], [4, 0]], bracos: [[40, 90], [40, 90]], maos: [true, true] }; rafa.poe(R[0], -.06, R[1]); cp = L3([R[0] + .55, 1.45, R[1] + 1.75], [R[0] + .5, 1.44, R[1] + 1.5], lin(t, B('MAS DE PERTO,'), B('DA IDADE DO'))); lk = [R[0], 1.4, R[1]]; fov = 34; ap = .14; foco = new THREE.Vector3(R[0], 1.36, R[1]); }
    else { jess.grupo.rotation.y = Math.PI * .85; poses.jess.vista = 'tq'; poses.jess.vd = -1; poses.jess.bracos = [[8, 0], [30 - 10 * hes, 60]];
      cp = L3([R[0] + .1, 1.58, R[1] + 1.0], [R[0] + .15, 1.58, R[1] + 1.2], lin(t, B('DA IDADE DO'), B('AÍ VEIO UMA VOZ.'))); lk = [R[0] + .6, 1.55, R[1] + 2.6]; fov = 36; ap = .14; foco = new THREE.Vector3(R[0] + .6, 1.5, R[1] + 2.6);
      polaroid.style.opacity = lin(t, B('DA IDADE DO'), B('DA IDADE DO') + .3) * (1 - lin(t, B('E ELA HESITOU.'), B('E ELA HESITOU.') + .4)); }
    solEm(GX, 0, -8);
  } else if (t < B('ERA A GAROTA')) {                  // 12. "aí veio uma voz": a Tainá + VISÃO DA TAINÁ
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2]; const R = [hangX, pilastraTeto[1]], PT = [GX - 10, -20.6], ft = FALA('taina'), TT = ft[0];
    poses.taina = { expr: 'focado', olhar: 0, bracos: [[10, 0], [60, -20]], maos: [false, true], boca: bocaFala(t, 'taina') }; taina.poe(PT[0], 0, PT[1], .3);
    poses.rafa = { vista: 'tq', vd: 1, sentado: true, expr: 'susto', pernas: [[80, 20], [60, 30]], bracos: [[60, 70], [55, 80]], maos: [true, true], corpo: -6, olhar: -1 }; rafa.poe(R[0], -.06, R[1], .4);
    poses.jess = { vista: 'tq', vd: -1, expr: 'susto', bracos: [[8, 0], [60, 4]], olhar: 0 }; jess.poe(R[0] + .6, 0, R[1] + 2.6, Math.PI); arma = true;
    agentes.forEach((a, i) => { const pos = [[GX - 4.4, -11.2], [GX - 4.7, -10.6], [GX + 4.4, -4.6], [GX - .8, 1.2], [GX + 4.5, 3.6]][i]; agPose[i] = { ...AGENTES_OP[i], expr: 'focado', bracos: [[10, 0], [30, -50]] }; a.poe(pos[0], 0, pos[1], Math.PI + .4); });
    if (t < TT + .1) { const k = lin(t, B('AÍ VEIO UMA VOZ.'), TT); cp = L3([PT[0] + 2.2, 1.4, PT[1] + 4.6], [PT[0] + 1.6, 1.5, PT[1] + 3.4], ease(k)); lk = [PT[0], 1.45, PT[1]]; fov = 38; ap = .1; foco = new THREE.Vector3(PT[0], 1.4, PT[1]); }
    else { sentido = Math.min(1, (t - TT) * 3) * (1 - lin(t, B('ERA A GAROTA') - .3, B('ERA A GAROTA')));
      const tE = ft[2][4][1];                          // "A escada tá livre"
      cp = t < tE ? L3([GX - 1, 2.4, -19.5], [GX - 1.6, 2.3, -19.2], lin(t, TT, tE)) : L3([GX - 3, 1.8, -17.5], [GX - 6, 1.6, -19.5], ease(lin(t, tE, B('ERA A GAROTA')))); lk = t < tE ? [GX - 4.5, 1.1, -10.9] : [GX - 10, 1.2, -21]; fov = 44; ap = .01;
      ROT.push(['p2', 'dois', [GX - 4.5, 2.2, -10.9], lin(t, TT + .6, TT + .8) * (t < tE ? 1 : 0)]);
      if (t > ft[2][ft[2].length - 1][1]) ROT.push(['corre', 'corre!', [GX - 8, 2.2, -20], 1]); }
    solEm(GX, 0, -12);
  } else if (t < B('OS DOIS FUGIRAM')) {               // 13. a garota do ônibus: guia sem ver; ele foge desviando
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2]; const PT = [GX - 10, -20.6];
    if (t < B('ELA SABIA ONDE')) { poses.taina = { expr: 'focado', olhar: 0, bracos: [[10, 0], [70, -10]], maos: [false, true], inclina: -3 }; taina.poe(PT[0], 0, PT[1], .3);
      cp = L3([PT[0] + .6, 1.52, PT[1] + 1.9], [PT[0] + .5, 1.52, PT[1] + 1.55], lin(t, B('ERA A GAROTA'), B('ELA SABIA ONDE'))); lk = [PT[0], 1.48, PT[1]]; fov = 34; ap = .16; foco = new THREE.Vector3(PT[0], 1.5, PT[1]); sentido = .25; }
    else { const k = lin(t, B('ELA SABIA ONDE'), B('OS DOIS FUGIRAM')), k1 = Math.min(1, k / .55), k2 = Math.max(0, (k - .55) / .45), x = k < .55 ? GX + 1 - 2.0 * k1 + .35 * Math.sin(k1 * 9) : GX - 1.0 - 8.4 * k2, z = k < .55 ? -6 - 11.5 * k1 : -17.5 - 2.3 * k2;
      poses.rafa = anda(t, 15, 1.5, { expr: 'medo', maos: [true, true] }); rafa.poe(x, bob(t, 15, 1), z, k < .55 ? Math.PI + .2 * Math.cos(k1 * 9) : -1.85);
      depois.push(() => { const a = naMao(rafa, poses.rafa, -1, [0, 0, .05]); maosF = [a.toArray()]; kF = .35; });
      agentes.forEach((a, i) => { const pos = [[GX - 3.1, -11.2], [GX + 3.0, -10.6], [GX + 2.4, -4.6], [GX + 1.9, -13.6], [GX - 6, -16.4]][i]; const perto = Math.hypot(pos[0] - x, pos[1] - z) < 2.6;
        agPose[i] = { ...AGENTES_OP[i], expr: perto ? 'susto' : 'focado', bracos: perto ? [[80, -10], [90, -20]] : [[10, 0], [30, -50]], maos: [perto, perto] }; a.poe(pos[0], 0, pos[1], Math.atan2(x - pos[0], z - pos[1])); });
      if (k < .55) { cp = [x + 1.6, 1.35, z + 3.4]; lk = [x, 1.05, z - .5]; } else { cp = [GX - 6.6, 1.45, -21.2]; lk = [x + .3, 1.05, z]; } fov = 48; ap = .03; shake = .002; }
    solEm(GX, 0, -14);
  } else if (t < B('MAS ATRÁS DELES,')) {              // 14. fogem pela escada
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2]; const PT = [GX - 10, -20.6], k = lin(t, B('OS DOIS FUGIRAM'), B('MAS ATRÁS DELES,'));
    poses.rafa = anda(t, 14, 1.4, { expr: 'medo' }); rafa.poe(PT[0] + .4 + 1.2 * (1 - k), bob(t, 14, 1), PT[1] + 1.8 * (1 - k), Math.PI);
    poses.taina = anda(t, 14, 1.3, { expr: 'focado' }); taina.poe(PT[0] - .3, bob(t, 14, 1), PT[1] + .4 - .6 * k, Math.PI);
    cp = [PT[0] + 1.6, 1.45, PT[1] + 6.2]; lk = [PT[0] + .2, 1.15, PT[1]]; fov = 42; ap = .03; solEm(GX, 0, -16);
  } else if (t < B('FIM DA PRIMEIRA PARTE.')) {        // 15. as luzes apagam uma por uma... e alguém pega a caixa (BREU)
    ambiente('garagem'); caixaChao = [RAFA_G[0] - .5, RAFA_G[1] + .2];
    const ka = lin(t, B('AS LUZES DA GARAGEM'), B('E ALGUÉM PEGOU') - .2), ordem = [...LUZES].sort((a, b) => b.z - a.z), apagadas = Math.floor(ka * ordem.length);
    ordem.forEach((l, i) => { const pisca = i === apagadas && (t * 25 % 1) < .5; l.tubo.visible = i > apagadas || (i === apagadas && pisca); });
    PONTOS.forEach(p => { const n = ordem.filter(l => l.tubo.visible && Math.abs(l.z - p.position.z) < 4.5).length; p.intensity = 7 * n / 6; });
    sol.intensity = 1.25 * (1 - ka); hemi.intensity = .55 * (1 - .85 * ka);
    agentes.forEach((a, i) => { agPose[i] = { ...AGENTES_OP[i], vista: 'tq', vd: i % 2 ? 1 : -1, expr: 'medo', bracos: [[10, 0], [20, -30]], olhar: Math.sin(t * 2 + i) }; a.poe(GX - 2.4 + i * 1.2, 0, -6 + (i % 2) * 3, Math.PI); });
    if (t < B('E ALGUÉM PEGOU')) { cp = L3([GX - .6, 1.55, -20.6], [GX - .4, 1.5, -19.8], ease(ka)); lk = [GX + .2, 1.45, 10]; fov = 44; ap = .02; }
    else {                                             // close: uma mão escura de contorno roxo pega a caixa do chão
      const kp = lin(t, B('E ALGUÉM PEGOU') + .3, B('A CAIXA DO CHÃO.') + .6), C = caixaChao;
      LUZES.forEach(l => l.tubo.visible = false); PONTOS.forEach(p => p.intensity = 0); PONTOS[0].intensity = 1.2; sol.intensity = .1; hemi.intensity = .06;
      poses.breu = { ...BREU, vista: 'lado', vd: -1, bracos: [[10, 0], [70 - 40 * kp, -20 - 30 * kp]], maos: [false, kp < .4], corpo: -18 * (1 - kp), expr: 'focado' }; breu.poe(C[0] + .62, 0, C[1] - .1); breu.fixo = true; breu.grupo.rotation.y = 0; breu.ao.visible = false;
      caixaChao = null; depois.push(() => { const m = naMao(breu, poses.breu, 1, [0, -.12, .05]); caixa.visible = true; caixa.position.copy(kp < .25 ? new THREE.Vector3(C[0], .17, C[1]) : m); });
      luzBreu.intensity = 3.5; luzBreu.position.set(C[0] - .4, .8, C[1] + .9);
      cp = [C[0] - .7, .42, C[1] + 1.5]; lk = [C[0] + .2, .55, C[1]]; fov = 42; ap = .06; foco = new THREE.Vector3(C[0], .3, C[1]); }
    solEm(GX, 0, 0);
  } else {                                             // 16. fim do arco 1
    ambiente('garagem'); LUZES.forEach(l => l.tubo.visible = false); PONTOS.forEach(p => p.intensity = 0); sol.intensity = 0; hemi.intensity = .05;
    cp = [GX - 9.0, 1.45, -19.9]; lk = [GX - 2, 1.4, 8]; fov = 42; ap = .02; titulo.style.opacity = lin(t, B('FIM DA PRIMEIRA PARTE.'), B('FIM DA PRIMEIRA PARTE.') + .5);
  }

  const resolve = (b, pose) => {
    let v = {}; if (b.rumo !== null) v = vistaPara(b.rumo, b.grupo.position.x, b.grupo.position.z, cp[0], cp[2]);
    const p = typeof pose === 'function' ? pose(v.vista ? v : { vista: 'frente', vd: 1 }) : pose;
    if (!b.fixo) b.grupo.rotation.y = Math.atan2(cp[0] - b.grupo.position.x, cp[2] - b.grupo.position.z);
    return { ...v, ...p };
  };
  for (const [b, k] of [[rafa, 'rafa'], [jess, 'jess'], [taina, 'taina'], [ademir, 'ademir'], [breu, 'breu']]) if (b.grupo.visible && poses[k]) poses[k] = resolve(b, poses[k]);
  agentes.forEach((a, i) => { if (a.grupo.visible && agPose[i]) agPose[i] = resolve(a, agPose[i]); });
  if (det) { detector.visible = true; detector.position.copy(naMao(det[0], poses.jess, 1)); }
  if (arma && jess.grupo.visible) { pistola.visible = true; pistola.position.copy(naMao(jess, poses.jess, 1, [0, .03, .08])); const alvo = rafa.grupo.position.clone(); alvo.y += .6; pistola.lookAt(alvo); }
  if (caixaNaMao && rafa.grupo.visible) { const a = naMao(rafa, poses.rafa, -1, [0, 0, .12]), b = naMao(rafa, poses.rafa, 1, [0, 0, .12]); caixa.visible = true; caixa.position.copy(a).add(b).multiplyScalar(.5); caixa.position.y += .06; caixa.rotation.set(0, rafa.grupo.rotation.y, 0); }
  if (caixaChao) { caixa.visible = true; caixa.position.set(caixaChao[0], .17, caixaChao[1]); caixa.rotation.set(0, .5, 0); }
  depois.forEach(f => f());
  if (caixa.visible && (bip || caixaChao)) { const on = (t * (bip === 2 ? 4 : 1.6)) % 1 < .18; ledCaixa.visible = on; ledCaixa.position.copy(caixa.position); ledCaixa.position.y += .17; ledCaixa.scale.setScalar(.12); if (bip) for (const r of ROT) if (r[0] === 'bip' || r[0] === 'ras') { r[2] = [caixa.position.x, caixa.position.y + .35, caixa.position.z]; r[3] = on ? 1 : .6; } }
  if (sentido > .05) agentes.forEach((a, i) => { if (!a.grupo.visible) return; const p = pulsos[i]; p.visible = true; p.position.copy(a.grupo.position); p.position.y += 1.15; const bpm = 1.6 + i * .17, f = (t * bpm + i * .3) % 1; p.scale.setScalar((.35 + .3 * Math.exp(-f * 6)) * sentido); p.material.opacity = .4 + .6 * Math.exp(-f * 5); });
  if (sentido > .05 && rafa.grupo.visible) { const p = pulsos[6]; p.visible = true; p.position.copy(rafa.grupo.position); p.position.y += .8; const f = (t * 2.3) % 1; p.scale.setScalar((.4 + .35 * Math.exp(-f * 6)) * sentido); p.material.color.setRGB(2.2, 1.8, .6); }

  if (poses.rafa) await rafa.desenha({ roupa: 'entregador', ...poses.rafa }); if (poses.jess) await jess.desenha(poses.jess); if (poses.taina) await taina.desenha(poses.taina);
  if (poses.ademir) await ademir.desenha(poses.ademir); if (poses.breu) await breu.desenha(poses.breu);
  for (let i = 0; i < agentes.length; i++) if (agentes[i].grupo.visible && agPose[i]) await agentes[i].desenha(agPose[i]);
  if (detector.visible) detector.lookAt(cp[0], detector.position.y, cp[2]);
  fumaca(t, maosF, kF, sobeF); brasa(brasaP, kB, t);
  renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]); if (rola) cam.rotateZ(rola);
  const alvoF = foco || (cena === S ? new THREE.Vector3(...lk) : new THREE.Vector3(0, 0, 0));
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  grade.uniforms.time.value = t; grade.uniforms.sentido.value = sentido;
  cam.updateMatrixWorld(); for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) if (txt && k > 0) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t >= B('FIM DA PRIMEIRA PARTE.') ? '' : txt;
  document.getElementById('flash').style.opacity = flash;
  composer.render(); return true;
};
window.ready = true;

