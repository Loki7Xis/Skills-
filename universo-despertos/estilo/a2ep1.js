// DESPERTOS: ARCO 2 EP1 "O barulho dos vivos" (Tainá). Cenário 3D + boneco 2D de recorte + pós no estilo de referência.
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

// ================================================ ARCO 2 EP1: cenários
const U = 1.70 / 1000;
function cano(g, a, b, r, mat) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), mat); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m); return m; }
function peca(g, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; }
S.background = new THREE.Color('#1a1d24');
S.fog = new THREE.Fog('#1a1d24', 200, 400);
const inox = std('#c9cdd2', { metalness: .8, roughness: .28 }), preto = std('#1c1d22', { roughness: .35 }), bancadaTopo = std('#22242a', { roughness: .25, metalness: .1 });
const vidroLab = new THREE.MeshStandardMaterial({ color: '#dff3f7', roughness: .05, metalness: .1, transparent: true, opacity: .38, depthWrite: false });
const CHAO = new THREE.Group(); S.add(CHAO);

// ---------- 1. LABORATÓRIO DE FISIOLOGIA da faculdade (origem). Sala x[-6,6] z[-5,5], pé-direito 3,2 m.
const LH = 3.2;
const pisoLab = ctex(1024, 1024, g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (x + y) % 2 ? 214 : 200; g.fillStyle = `rgb(${v - 6},${v + 4},${v})`; g.fillRect(x * 128, y * 128, 128, 128); }
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > .5 ? `rgba(255,255,255,${rnd() * .12})` : `rgba(60,70,65,${rnd() * .12})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(90,100,95,.45)'; g.lineWidth = 2; for (let i = 0; i <= 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(70,60,50,${.06 + rnd() * .08})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 60, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); } }, [3, 3]);
{ const p = add(new THREE.PlaneGeometry(12, 10), std('#fff', { map: pisoLab, roughness: .35 }), 0, 0, 0, false); p.rotation.x = -Math.PI / 2; }
// parede: azulejo branco até 1,4 m, tinta verde-menta em cima, rodapé
const paredeLabTex = ctex(1024, 512, g => { g.fillStyle = '#cfe2d6'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '80,100,90'},${rnd() * .06})`; g.fillRect(rnd() * 1024, rnd() * 290, 3, 3); }
  const y0 = 290; g.fillStyle = '#eef0ec'; g.fillRect(0, y0, 1024, 512 - y0); g.strokeStyle = 'rgba(150,160,155,.7)'; g.lineWidth = 2; for (let y = y0; y < 512; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } for (let x = 0; x < 1024; x += 36) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = '#4DB3A4'; g.fillRect(0, y0 - 10, 1024, 10); g.fillStyle = '#5b6b64'; g.fillRect(0, 490, 1024, 22); });
paredeLabTex.wrapS = THREE.RepeatWrapping;
const parLab = (w) => { const t = paredeLabTex.clone(); t.needsUpdate = true; t.repeat.set(w / 4, 1); return std('#fff', { map: t, roughness: .85 }); };
add(new THREE.BoxGeometry(12, LH, .2), parLab(12), 0, LH / 2, -5.1, false); add(new THREE.BoxGeometry(12, LH, .2), parLab(12), 0, LH / 2, 5.1, false);
add(new THREE.BoxGeometry(.2, LH, 10), parLab(10), 6.1, LH / 2, 0, false);
// parede da janela (x = -6): peitoril, janelões com vista do campus (árvores, prédio, céu), caixilhos
{ const vista = ctex(1024, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#8fc0e6'); gr.addColorStop(.6, '#d9ecf4'); gr.addColorStop(1, '#b8d0a8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#d8cdb8'; g.fillRect(560, 170, 380, 260); g.fillStyle = 'rgba(60,80,100,.5)'; for (let y = 190; y < 420; y += 44) for (let x = 580; x < 920; x += 50) g.fillRect(x, y, 30, 24);   // prédio do campus
    for (let i = 0; i < 14; i++) { const x = rnd() * 1024, y = 300 + rnd() * 120, r = 50 + rnd() * 60; g.fillStyle = ['#5f9a46', '#78b356', '#4e8a3a'][i % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#9a9a8a'; g.fillRect(0, 440, 1024, 72); g.filter = 'blur(2px)'; });
  add(new THREE.BoxGeometry(.2, .95, 10), std('#eef0ec'), -6.1, .475, 0, false);
  add(new THREE.BoxGeometry(.2, .55, 10), parLab(10), -6.1, LH - .275, 0, false);
  const vm = new THREE.MeshBasicMaterial({ map: vista, color: new THREE.Color(1.35, 1.32, 1.25) });
  const vj = add(new THREE.PlaneGeometry(10, 1.7), vm, -6.18, 1.8, 0, false, false); vj.rotation.y = Math.PI / 2;
  for (let z = -5; z <= 5; z += 2) add(new THREE.BoxGeometry(.12, 1.7, .1), std('#e9ebe6'), -6.0, 1.8, z);
  add(new THREE.BoxGeometry(.12, .08, 10), std('#e9ebe6'), -6.0, 2.62, 0); add(new THREE.BoxGeometry(.3, .06, 10), std('#e9ebe6'), -5.95, .96, 0);
  add(new THREE.BoxGeometry(.12, .06, 10), std('#e9ebe6'), -6.0, 1.95, 0); }
add(new THREE.BoxGeometry(12, .12, 10), std('#f1f2ee'), 0, LH + .06, 0, false);
const luzesLab = []; for (const x of [-3, 0, 3]) for (const z of [-3, 0, 3]) { add(new THREE.BoxGeometry(1.2, .04, .6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.25, 2.2) }), x, LH - .02, z, false, false); add(new THREE.BoxGeometry(1.26, .05, .66), std('#d7d9db'), x, LH, z, false, false); }
for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [0, 2]]) { const p = new THREE.PointLight('#f3fbff', 5, 9, 1.6); p.position.set(x, LH - .3, z); S.add(p); luzesLab.push(p); }
const solJanela = new THREE.SpotLight('#fff1d6', 40, 20, .7, .7); solJanela.position.set(-8.5, 3.6, 1); solJanela.target.position.set(0, 0, -.5); solJanela.castShadow = true; solJanela.shadow.mapSize.set(1024, 1024); S.add(solJanela, solJanela.target);
// quadro branco com a aula (o coração elétrico), pôster do coração, relógio, porta de madeira com maçaneta
const quadroTex = ctex(1024, 340, g => { g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, 1024, 340); g.fillStyle = 'rgba(160,170,190,.25)'; for (let i = 0; i < 6; i++) g.fillRect(rnd() * 900, rnd() * 300, 120 + rnd() * 120, 8);   // apagado
  g.fillStyle = '#1f3d7a'; g.font = 'bold 40px sans-serif'; g.fillText('AULA 3 — O CORAÇÃO É ELÉTRICO', 40, 60);
  g.strokeStyle = '#c0392b'; g.lineWidth = 5; g.beginPath(); let x = 40; g.moveTo(x, 200); for (let k = 0; k < 4; k++) { g.lineTo(x + 40, 200); g.quadraticCurveTo(x + 55, 180, x + 70, 200); g.lineTo(x + 90, 200); g.lineTo(x + 98, 215); g.lineTo(x + 108, 100); g.lineTo(x + 118, 235); g.lineTo(x + 126, 200); g.lineTo(x + 150, 200); g.quadraticCurveTo(x + 170, 170, x + 190, 200); x += 190; } g.stroke();
  g.fillStyle = '#1f3d7a'; g.font = 'bold 30px sans-serif'; g.fillText('P', 102, 172); g.fillText('QRS', 128, 92); g.fillText('T', 212, 162); g.fillStyle = '#2f9a5a'; g.fillText('60–100 bpm = normal', 40, 300); g.fillText('ECG = eletrocardiograma', 560, 300); });
add(new THREE.BoxGeometry(4.3, 1.45, .05), std('#c9cdd2', { metalness: .5, roughness: .3 }), -.6, 1.85, -4.98);
{ const q = add(new THREE.PlaneGeometry(4.2, 1.38), std('#fff', { map: quadroTex, roughness: .25 }), -.6, 1.85, -4.95, false, false); }
add(new THREE.BoxGeometry(4.2, .05, .1), std('#9aa0a6'), -.6, 1.1, -4.93);
const posterCor = ctex(256, 384, g => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#1f3d7a'; g.font = 'bold 26px sans-serif'; g.fillText('O CORAÇÃO', 56, 40);
  g.fillStyle = '#c4423a'; g.beginPath(); g.moveTo(128, 330); g.bezierCurveTo(30, 250, 30, 120, 100, 110); g.bezierCurveTo(120, 108, 128, 130, 128, 140); g.bezierCurveTo(128, 120, 150, 100, 175, 110); g.bezierCurveTo(240, 130, 220, 260, 128, 330); g.fill();
  g.fillStyle = '#3d6fb8'; g.fillRect(100, 70, 22, 50); g.fillStyle = '#c4423a'; g.fillRect(140, 60, 26, 60); g.strokeStyle = '#f3d36a'; g.lineWidth = 5; g.beginPath(); g.moveTo(110, 140); g.lineTo(128, 200); g.lineTo(115, 260); g.moveTo(128, 200); g.lineTo(150, 265); g.stroke();
  g.fillStyle = '#333'; g.font = '16px sans-serif'; g.fillText('nó sinusal', 10, 150); g.fillText('feixe de His', 150, 210); });
add(new THREE.PlaneGeometry(.75, 1.12), std('#fff', { map: posterCor, roughness: .7 }), 2.7, 1.8, -4.98, false, false);
const relogioLab = ctex(256, 256, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2b2d33'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#2b2d33'; g.fillRect(128 + Math.sin(a) * 96 - 3, 128 - Math.cos(a) * 96 - 10, 6, 20); }
  const pt = (a, l, w) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-w / 2, -l, w, l); g.restore(); }; g.fillStyle = '#2b2d33'; pt((10 + 20 / 60) / 12 * Math.PI * 2, 60, 10); pt(20 / 60 * Math.PI * 2, 92, 6); });
add(new THREE.CircleGeometry(.24, 32), std('#fff', { map: relogioLab }), 2.7, 2.75, -4.99, false, false);
// porta (parede do fundo, x = -4.5) com batente e maçaneta redonda de latão
const PORTA = { x: -4.5, z: -4.96 };
add(new THREE.BoxGeometry(1.1, 2.15, .06), std('#a0703f', { roughness: .55 }), PORTA.x, 1.075, PORTA.z);
add(new THREE.BoxGeometry(1.26, 2.25, .04), std('#e9ebe6'), PORTA.x, 1.12, -5.0);
{ const pv = ctex(128, 192, g => { g.fillStyle = '#cfe4ee'; g.fillRect(0, 0, 128, 192); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(20, 0, 18, 192); }); add(new THREE.PlaneGeometry(.32, .5), std('#fff', { map: pv, roughness: .1, emissive: '#223', emissiveMap: pv }), PORTA.x + .2, 1.6, PORTA.z + .035, false, false); }
const latao = std('#e2b84e', { metalness: .35, roughness: .3, emissive: '#3a2a08' });
const macaneta = add(new THREE.SphereGeometry(.045, 24, 18), latao, PORTA.x - .38, 1.0, PORTA.z + .1);
add(new THREE.CylinderGeometry(.02, .02, .07, 12), latao, PORTA.x - .38, 1.0, PORTA.z + .06).rotation.x = Math.PI / 2;
add(new THREE.CylinderGeometry(.05, .05, .012, 24), latao, PORTA.x - .38, 1.0, PORTA.z + .036).rotation.x = Math.PI / 2;
// bancada do professor (z = -3) com pia, modelo de coração e o MONITOR DE ECG no carrinho
function bancada(x0, x1, z, d = .8, pia = false) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  add(new THREE.BoxGeometry(w, .86, d - .06), std('#f1f2ef', { roughness: .6 }), cx, .43, z);
  add(new THREE.BoxGeometry(w + .04, .06, d + .02), bancadaTopo, cx, .89, z);
  for (let x = x0 + .3; x < x1 - .2; x += .6) { add(new THREE.BoxGeometry(.012, .7, .01), std('#b9bdb9'), x + .3, .42, z + d / 2 - .02); add(new THREE.BoxGeometry(.12, .02, .03), inox, x + .15, .74, z + d / 2); add(new THREE.BoxGeometry(.12, .02, .03), inox, x + .15, .74, z - d / 2); }
  add(new THREE.BoxGeometry(w, .08, d - .14), std('#3a3d44'), cx, .04, z);   // rodapé
  if (pia) { add(new THREE.BoxGeometry(.5, .02, .38), std('#9aa0a6', { metalness: .6, roughness: .3 }), x0 + .5, .925, z); const t = add(new THREE.CylinderGeometry(.015, .015, .32, 10), inox, x0 + .5, 1.08, z - .24); const b = add(new THREE.CylinderGeometry(.013, .013, .18, 10), inox, x0 + .5, 1.23, z - .16); b.rotation.x = Math.PI / 2; void t; }
}
bancada(-2.6, 1.3, -3.0, .8, true);
// modelo anatômico de coração em cima da bancada
const modeloCor = new THREE.Group(); modeloCor.position.set(-.7, 1.08, -3.0); S.add(modeloCor);
{ const carne = std('#b8443a', { roughness: .45 }), veia = std('#3f63a8', { roughness: .45 });
  const v = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 16), carne); v.scale.set(1, 1.15, .9); v.position.y = -.02; modeloCor.add(v);
  for (const [x, c] of [[-.07, veia], [.06, carne]]) { const a = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), c); a.position.set(x, .1, -.01); modeloCor.add(a); }
  const ao = new THREE.Mesh(new THREE.TorusGeometry(.06, .025, 10, 20, Math.PI), carne); ao.position.set(.01, .17, 0); modeloCor.add(ao);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .04, 20), std('#2b2d33')); base.position.y = -.17; modeloCor.add(base);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .08, 8), inox); haste.position.y = -.12; modeloCor.add(haste); }
// monitor de ECG (carrinho de rodinhas ao lado da bancada) com tela animada
const ecgCan = document.createElement('canvas'); ecgCan.width = 512; ecgCan.height = 384; const eg = ecgCan.getContext('2d');
const ecgTex = new THREE.CanvasTexture(ecgCan); ecgTex.colorSpace = THREE.SRGBColorSpace;
const ECG = new THREE.Group(); ECG.position.set(2.0, 0, -2.95); ECG.rotation.y = -.35; S.add(ECG);
{ const g = ECG; const cinza = std('#d9dcdf', { roughness: .45 });
  peca(g, new THREE.BoxGeometry(.5, .04, .45), cinza, 0, .1, 0); for (const [x, z] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) peca(g, new THREE.SphereGeometry(.04, 10, 8), preto, x, .05, z);
  peca(g, new THREE.CylinderGeometry(.025, .025, .85, 10), inox, 0, .54, 0); peca(g, new THREE.BoxGeometry(.4, .04, .32), cinza, 0, .98, 0);
  peca(g, rbox(.56, .44, .2, .04), std('#e8eaec', { roughness: .4 }), 0, 1.24, -.02);
  const tela = peca(g, new THREE.PlaneGeometry(.46, .345), new THREE.MeshBasicMaterial({ map: ecgTex, color: new THREE.Color(1.5, 1.5, 1.5) }), 0, 1.25, .081);
  peca(g, new THREE.BoxGeometry(.5, .04, .02), std('#4DB3A4', { emissive: '#103a34' }), 0, 1.03, .08);
  for (let k = 0; k < 3; k++) peca(g, new THREE.CylinderGeometry(.018, .018, .01, 12), std(['#c0392b', '#f3b734', '#2f9a5a'][k]), -.18 + k * .05, 1.065, .09).rotation.x = Math.PI / 2;
  void tela; }
const ecgPos = new THREE.Vector3(2.0, 1.25, -2.93);
// bancadas dos alunos com microscópios, estantes de tubos, béqueres coloridos, cadernos
bancada(-3.3, 3.3, -.55, .75); bancada(-3.3, 3.3, 1.75, .75);
function tuboEnsaio(x, y, z, cor, h = .14) { const g = new THREE.Group(); g.position.set(x, y, z); S.add(g); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, h, 12, 1, true), vidroLab)); const l = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, h * .55, 12), std(cor, { roughness: .1, emissive: cor, emissiveIntensity: .25 })); l.position.y = -h * .2; g.add(l); return g; }
function estante(x, z) { add(new THREE.BoxGeometry(.3, .02, .08), std('#2f6fb8'), x, 1.0, z); add(new THREE.BoxGeometry(.3, .02, .08), std('#2f6fb8'), x, .94, z); for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.02, .1, .08), std('#2f6fb8'), x + sx * .14, .97, z); for (let k = 0; k < 4; k++) tuboEnsaio(x - .1 + k * .066, 1.0, z, ['#e0533f', '#f3b734', '#4DB3A4', '#7c4ac9'][k]); }
function bequer(x, z, cor, h = .14) { add(new THREE.CylinderGeometry(.05, .05, h, 18, 1, true), vidroLab, x, .92 + h / 2, z, false); add(new THREE.CylinderGeometry(.047, .047, h * .6, 18), std(cor, { roughness: .1, emissive: cor, emissiveIntensity: .2 }), x, .92 + h * .3, z, false); }
function microscopio(x, z) { const g = new THREE.Group(); g.position.set(x, .92, z); g.rotation.y = rnd() * .6 - .3; S.add(g); const b = std('#f2f2ee', { roughness: .4 });
  peca(g, rbox(.16, .03, .2, .01), b, 0, .015, 0); const br = peca(g, new THREE.BoxGeometry(.04, .22, .04), b, 0, .13, -.07); br.rotation.x = .2; peca(g, new THREE.BoxGeometry(.12, .015, .12), preto, 0, .1, .01);
  const ob = peca(g, new THREE.CylinderGeometry(.022, .022, .14, 12), preto, 0, .2, 0); ob.rotation.x = -.6; peca(g, new THREE.CylinderGeometry(.014, .014, .05, 10), inox, 0, .14, .02); }
for (const z of [-.55, 1.75]) { microscopio(-2.6, z - .1); microscopio(.8, z - .1); estante(-1.1, z - .15); estante(2.4, z - .15); bequer(-.3, z - .05, '#4DB3A4'); bequer(-1.8, z - .05, '#f3b734', .12); bequer(1.6, z - .1, '#e0533f', .16);
  for (const x of [-2.05, .05, 2.05]) { const c = add(new THREE.BoxGeometry(.22, .015, .3), std(['#2f6fb8', '#c0392b', '#e3b23c'][Math.floor(rnd() * 3)]), x, .93, z + .15); c.rotation.y = rnd() - .5; } }
// banquetas
for (const z of [.05, 2.35]) for (const x of [-2.8, -1.1, .6, 2.3]) { add(new THREE.CylinderGeometry(.17, .17, .05, 20), std('#2b2d33'), x, .66, z + .5); add(new THREE.CylinderGeometry(.025, .03, .64, 10), inox, x, .32, z + .5); add(new THREE.TorusGeometry(.13, .01, 6, 20), inox, x, .25, z + .5).rotation.x = Math.PI / 2; }
// estante de vidraria e armário (parede x = 6), chuveiro de emergência, extintor
{ add(new THREE.BoxGeometry(.4, 2.2, 3.4), std('#eef0ec'), 5.85, 1.1, -2.2); for (const y of [.5, 1.0, 1.5, 2.0]) add(new THREE.BoxGeometry(.38, .03, 3.3), std('#c9ced4', { metalness: .3 }), 5.68, y, -2.2);
  for (const y of [.5, 1.0, 1.5]) for (let z = -3.7; z < -.7; z += .28) { const h = .08 + rnd() * .14; add(new THREE.CylinderGeometry(.04 + rnd() * .03, .05, h, 14, 1, true), vidroLab, 5.65, y + .015 + h / 2, z, false); if (rnd() > .5) add(new THREE.CylinderGeometry(.035, .045, h * .5, 14), std(['#4DB3A4', '#e0533f', '#f3b734', '#7c4ac9'][Math.floor(rnd() * 4)], { roughness: .1 }), 5.65, y + .015 + h * .25, z, false); }
  add(new THREE.BoxGeometry(.4, 2.2, 1.4), std('#2f6fb8', { roughness: .5 }), 5.85, 1.1, 1.2);
  const ch = add(new THREE.CylinderGeometry(.02, .02, 2.6, 8), std('#2f9a5a'), 5.8, 1.6, 3.3); void ch; add(new THREE.CylinderGeometry(.15, .1, .1, 16), std('#2f9a5a'), 5.65, 2.85, 3.3);
  add(new THREE.CylinderGeometry(.08, .08, .5, 14), std('#c0281e', { roughness: .4 }), 5.85, .6, 2.6); }
// parede da frente (z = 5): mural de avisos e tabela periódica
{ const mural = ctex(512, 256, g => { g.fillStyle = '#b98a52'; g.fillRect(0, 0, 512, 256); grain(g, 512, 256, 3000, .15); for (let i = 0; i < 9; i++) { g.fillStyle = ['#fff', '#f3e9a8', '#bfe3e8', '#f5c3c3'][i % 4]; const x = 20 + (i % 5) * 96 + rnd() * 10, y = 20 + Math.floor(i / 5) * 120 + rnd() * 10; g.save(); g.translate(x + 40, y + 45); g.rotate((rnd() - .5) * .2); g.fillRect(-40, -45, 80, 90); g.fillStyle = 'rgba(40,40,60,.5)'; for (let k = 0; k < 5; k++) g.fillRect(-30, -30 + k * 14, 50 + rnd() * 10, 4); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, -40, 5, 0, 7); g.fill(); g.restore(); } });
  const m = add(new THREE.PlaneGeometry(2.4, 1.2), std('#fff', { map: mural }), -2, 1.7, 4.99, false, false); m.rotation.y = Math.PI;
  const tp = ctex(512, 256, g => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 512, 256); for (let r = 0; r < 7; r++) for (let c = 0; c < 18; c++) { if (r === 0 && c > 0 && c < 17) continue; if ((r === 1 || r === 2) && c > 1 && c < 12) continue; g.fillStyle = ['#f5c3c3', '#f3e9a8', '#bfe3e8', '#c9e8c0', '#dcc9ef'][(c + r) % 5]; g.fillRect(12 + c * 27, 30 + r * 30, 25, 28); } g.fillStyle = '#1f3d7a'; g.font = 'bold 20px sans-serif'; g.fillText('TABELA PERIÓDICA', 150, 22); });
  const t2 = add(new THREE.PlaneGeometry(1.8, .9), std('#fff', { map: tp }), 2.2, 1.9, 4.99, false, false); t2.rotation.y = Math.PI; }
// o tubo de ensaio do monitor (cai e quebra)
const tuboCrush = tuboEnsaio(0, -50, 0, '#d6202c', .16);
const cacos = [...Array(14)].map(() => { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(.012 + rnd() * .01), vidroLab); m.userData = { a: rnd() * 6.28, v: .4 + rnd() * .8, s: rnd() * 6 }; m.visible = false; S.add(m); return m; });
const poca = add(new THREE.CircleGeometry(1, 32), std('#b0141e', { roughness: .05, metalness: .2, transparent: true, opacity: .85 }), 0, .004, 0, false, false); poca.rotation.x = -Math.PI / 2; poca.visible = false;

// ---------- 2. METRÔ (x = 200): plataforma A (z 0..6, Tainá), trilhos (z -4.4..0, piso -1.2), plataforma B (z -10.4..-4.4, Jéssica)
const MX = 200, MY0 = -1.2, MH = 4.3;
const pisoMetro = ctex(1024, 1024, g => { g.fillStyle = '#8d8a84'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 50000; i++) { g.fillStyle = rnd() > .5 ? `rgba(220,215,205,${rnd() * .14})` : `rgba(30,28,26,${rnd() * .16})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(50,48,45,.5)'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(30,28,26,${.08 + rnd() * .12})`; g.beginPath(); g.arc(rnd() * 1024, rnd() * 1024, 4 + rnd() * 10, 0, 7); g.fill(); } }, [16, 3]);   // chicletes
const amarelo = std('#e9c23c', { roughness: .6 }), tatil = ctex(128, 128, g => { g.fillStyle = '#e9c23c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#c9a22c'; for (let y = 10; y < 128; y += 24) for (let x = 10; x < 128; x += 24) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }, [120, 1]);
for (const [z0, z1, bordaZ, sinal] of [[0, 6.4, 0, 1], [-10.8, -4.4, -4.4, -1]]) {
  const w = z1 - z0, p = add(new THREE.PlaneGeometry(80, w), std('#fff', { map: pisoMetro, roughness: .45 }), MX, 0, (z0 + z1) / 2, false); p.rotation.x = -Math.PI / 2;
  const fx = add(new THREE.PlaneGeometry(80, .4), std('#fff', { map: tatil, roughness: .7 }), MX, .004, bordaZ + sinal * .3, false); fx.rotation.x = -Math.PI / 2;
  add(new THREE.BoxGeometry(80, -MY0, .2), std('#5a5853', { roughness: .9 }), MX, MY0 / 2, bordaZ - sinal * .1, false);                      // parede da borda até os trilhos
  add(new THREE.BoxGeometry(80, .08, .3), std('#cfcac0'), MX, -.04, bordaZ + sinal * .05);                                                     // pingadeira
}
// leito dos trilhos: brita, dormentes, trilhos, terceiro trilho
const brita = ctex(512, 512, g => { g.fillStyle = '#3a3835'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const v = 50 + rnd() * 80; g.fillStyle = `rgb(${v},${v - 4},${v - 8})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 0, 7); g.fill(); } }, [30, 2]);
{ const b = add(new THREE.PlaneGeometry(80, 4.4), std('#fff', { map: brita, roughness: 1 }), MX, MY0, -2.2, false); b.rotation.x = -Math.PI / 2; }
for (let x = MX - 40; x < MX + 40; x += .65) add(new THREE.BoxGeometry(.22, .1, 2.4), std('#4a4540', { roughness: .9 }), x, MY0 + .05, -2.2, false, true);
for (const z of [-1.48, -2.92]) { add(new THREE.BoxGeometry(80, .14, .07), std('#8a8d92', { metalness: .7, roughness: .35 }), MX, MY0 + .17, z, false); add(new THREE.BoxGeometry(80, .02, .06), std('#c9ccd0', { metalness: .9, roughness: .15 }), MX, MY0 + .245, z, false); }
add(new THREE.BoxGeometry(80, .12, .2), std('#6a5a3a'), MX, MY0 + .2, -.55, false);
// paredes de azulejo com nome da estação, teto abobadado, pilastras
const azulejoM = ctex(1024, 512, g => { g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = 'rgba(160,150,130,.6)'; g.lineWidth = 2; for (let y = 0; y < 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); }
  g.fillStyle = '#2b7f75'; g.fillRect(0, 230, 1024, 60); g.fillStyle = '#e9c23c'; g.fillRect(0, 290, 1024, 10);
  for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(80,70,55,${.05 + rnd() * .08})`; g.fillRect(rnd() * 1024, 300 + rnd() * 200, 4 + rnd() * 10, 30 + rnd() * 80); } }, [8, 1]);
azulejoM.wrapS = THREE.RepeatWrapping;
for (const z of [6.5, -10.9]) add(new THREE.BoxGeometry(80, MH, .2), std('#fff', { map: azulejoM, roughness: .4 }), MX, MH / 2, z, false);
const nomeEst = ctex(1024, 192, g => { g.fillStyle = '#1f2a33'; g.fillRect(0, 0, 1024, 192); g.fillStyle = '#fff'; g.font = '800 110px RC'; g.fillText('ESTAÇÃO CENTRAL', 70, 140); g.fillStyle = '#4DB3A4'; g.fillRect(0, 172, 1024, 20); });
for (const x of [-14, 0, 14]) { add(new THREE.PlaneGeometry(4.2, .8), std('#fff', { map: nomeEst, roughness: .5 }), MX + x, 2.4, 6.39, false, false).rotation.y = Math.PI; const m = add(new THREE.PlaneGeometry(4.2, .8), std('#fff', { map: nomeEst, roughness: .5 }), MX + x, 2.4, -10.79, false, false); void m; }
{ const t = add(new THREE.BoxGeometry(80, .3, 17.6), std('#d9d4ca', { roughness: .9 }), MX, MH + .15, -2.2, false); t.castShadow = false; }
for (let x = MX - 36; x <= MX + 36; x += 6) for (const z of [3.6, -7.6]) { add(new THREE.BoxGeometry(.7, MH, .7), std('#e8e4d8', { roughness: .5 }), x, MH / 2, z); add(new THREE.BoxGeometry(.72, .9, .72), std('#2b7f75'), x, .45, z); }
// luminárias lineares no teto e luzes da estação
const luzesMetro = [];
for (const z of [3.0, -2.2, -7.4]) { add(new THREE.BoxGeometry(76, .06, .22), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 2.2, 2.3) }), MX, MH - .05, z, false, false); }
for (let x = MX - 24; x <= MX + 24; x += 12) for (const z of [2.6, -7.2]) { const p = new THREE.PointLight('#eaf4ff', 9, 16, 1.5); p.position.set(x, MH - .5, z); S.add(p); luzesMetro.push(p); }
// painel "PRÓXIMO TREM 04:12" e a TV da plataforma (notícia da menina que flutuou)
const painel = ctex(512, 128, g => { g.fillStyle = '#0b0d10'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#ffb02e'; g.font = 'bold 44px monospace'; g.fillText('PRÓXIMO TREM', 14, 54); g.fillStyle = '#ff7a2e'; g.fillText('04:12', 330, 112); g.font = 'bold 30px monospace'; g.fillStyle = '#ffb02e'; g.fillText('SENTIDO ZONA SUL', 14, 108); });
for (const [x, z, ry] of [[MX - 4, 1.2, 0], [MX + 8, -6.0, Math.PI]]) { const m = add(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshBasicMaterial({ map: painel, color: new THREE.Color(1.6, 1.6, 1.6) }), x, 3.3, z, false, false); m.rotation.y = ry; add(new THREE.BoxGeometry(1.7, .48, .1), preto, x, 3.3, z + (ry ? .06 : -.06)); add(new THREE.CylinderGeometry(.015, .015, .9, 6), inox, x, 3.95, z); }
const tvCan = document.createElement('canvas'); tvCan.width = 640; tvCan.height = 360; const tvg = tvCan.getContext('2d'); const tvTex = new THREE.CanvasTexture(tvCan); tvTex.colorSpace = THREE.SRGBColorSpace;
const TV = { x: MX + 3.9, y: 3.0, z: .45 };                    // TV pendurada do teto sobre a borda, virada pra quem espera
add(rbox(1.36, .8, .1, .02), preto, TV.x, TV.y, TV.z - .06);
const tvTela = add(new THREE.PlaneGeometry(1.28, .72), new THREE.MeshBasicMaterial({ map: tvTex, color: new THREE.Color(1.35, 1.35, 1.35) }), TV.x, TV.y, TV.z, false, false);
for (const sx of [-.45, .45]) add(new THREE.CylinderGeometry(.015, .015, MH - TV.y - .4, 6), inox, TV.x + sx, (MH + TV.y + .4) / 2, TV.z - .06);
// bancos, lixeiras, mapa da linha
for (let x = MX - 30; x <= MX + 30; x += 12) { add(rbox(1.8, .08, .45, .03), std('#2b7f75', { roughness: .4 }), x + 3, .46, 5.9); for (const sx of [-.7, .7]) add(new THREE.BoxGeometry(.06, .44, .4), inox, x + 3 + sx, .22, 5.9); add(new THREE.CylinderGeometry(.2, .18, .7, 16), std('#3a3d44', { metalness: .3 }), x + 6, .35, 5.8); }
{ const mapa = ctex(512, 256, g => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 512, 256); g.lineWidth = 10; const L = [['#c0392b', 40], ['#2f6fb8', 110], ['#2b7f75', 180]]; for (const [c, y] of L) { g.strokeStyle = c; g.beginPath(); g.moveTo(20, y); g.lineTo(490, y + (rnd() - .5) * 40); g.stroke(); for (let x = 40; x < 490; x += 60) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y + (x - 20) / 470 * 0, 8, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 4; g.stroke(); g.lineWidth = 10; } } });
  add(new THREE.PlaneGeometry(2.2, 1.1), std('#fff', { map: mapa }), MX + 6, 1.7, 6.39, false, false).rotation.y = Math.PI; }
// túnel escuro nas pontas
for (const sx of [-1, 1]) add(new THREE.PlaneGeometry(4.4, 5), new THREE.MeshBasicMaterial({ color: '#050506' }), MX + sx * 39.9, 1.3, -2.2, false, false).rotation.y = -sx * Math.PI / 2;
// TREM: 3 carros com janelas acesas, portas, faixa, cabine com farol (anda ao longo de x)
const TREM = new THREE.Group(); S.add(TREM);
const janTrem = ctex(1024, 256, g => { g.fillStyle = '#c9ced4'; g.fillRect(0, 0, 1024, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
  for (let x = 30; x < 1024; x += 170) { g.fillStyle = '#fff6dc'; g.fillRect(x, 40, 120, 90); for (let k = 0; k < 2; k++) { g.fillStyle = `rgba(${40 + rnd() * 60},${30 + rnd() * 40},${30 + rnd() * 40},.85)`; const px = x + 15 + k * 55 + rnd() * 10; g.beginPath(); g.arc(px + 15, 75, 13, 0, 7); g.fill(); g.fillRect(px, 88, 30, 42); } g.strokeStyle = '#555'; g.lineWidth = 4; g.strokeRect(x, 40, 120, 90); }
  for (let x = 140; x < 1024; x += 340) { g.fillStyle = '#9aa0a6'; g.fillRect(x, 20, 70, 236); g.fillStyle = '#fff6dc'; g.fillRect(x + 8, 40, 24, 100); g.fillRect(x + 38, 40, 24, 100); g.strokeStyle = '#444'; g.lineWidth = 3; g.strokeRect(x, 20, 70, 236); g.beginPath(); g.moveTo(x + 35, 20); g.lineTo(x + 35, 256); g.stroke(); }
  g.fillStyle = '#c0392b'; g.fillRect(0, 160, 1024, 22); g.fillStyle = '#2b7f75'; g.fillRect(0, 186, 1024, 8); }, [2, 1]);
janTrem.wrapS = THREE.RepeatWrapping;
const corpoTrem = std('#fff', { map: janTrem, roughness: .3, metalness: .4, emissive: '#ffffff', emissiveMap: janTrem, emissiveIntensity: .25 });
for (let k = 0; k < 4; k++) { const x0 = k * 20.6;
  peca(TREM, rbox(20.2, 3.1, 2.9, .25), [std('#d9dde2', { metalness: .5, roughness: .3 }), std('#d9dde2', { metalness: .5, roughness: .3 }), std('#b9bec4', { metalness: .5, roughness: .3 }), std('#333'), corpoTrem, corpoTrem], x0, 1.0, 0);
  peca(TREM, new THREE.BoxGeometry(20, .3, 2.6), std('#2a2b30'), x0, -.7, 0);
  for (const dx of [-7, 7]) for (const dz of [-.9, .9]) { const r = peca(TREM, new THREE.CylinderGeometry(.42, .42, .2, 18), std('#3a3b40', { metalness: .6 }), x0 + dx, -.75, dz); r.rotation.x = Math.PI / 2; }
  peca(TREM, new THREE.BoxGeometry(.6, 2.6, 2.4), std('#3a3b40'), x0 + 10.3, .9, 0); }
{ const nariz = peca(TREM, rbox(1.6, 3.0, 2.85, .5), std('#d9dde2', { metalness: .5, roughness: .3 }), 4 * 20.6 - 10.3 + .5, 1.0, 0); void nariz;
  peca(TREM, new THREE.BoxGeometry(.05, 1.1, 2.3), std('#141a22', { roughness: .05, metalness: .3 }), 4 * 20.6 - 10.3 + 1.31, 1.7, 0);
  for (const dz of [-.95, .95]) { peca(TREM, new THREE.CylinderGeometry(.14, .14, .06, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.9, 2.5) }), 4 * 20.6 - 10.3 + 1.32, .25, dz).rotation.z = Math.PI / 2; }
  peca(TREM, new THREE.BoxGeometry(.06, .18, 2.0), std('#c0392b', { emissive: '#5a0808' }), 4 * 20.6 - 10.3 + 1.31, 2.75, 0); }
TREM.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
const faroTrem = new THREE.SpotLight('#fff8e0', 0, 40, .5, .5); S.add(faroTrem, faroTrem.target);
TREM.position.set(MX - 400, 0, -2.2);
// ================================================ personagens (bonecos 2D com luz de recorte)
function criaBoneco(mod, PXh = 2048) {
  const VB = mod.VB, CWb = Math.round(PXh * VB.w / VB.h);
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

// ================================================ ciência 1: o CORAÇÃO elétrico (cena SC) — onda elétrica do nó sinusal até a ponta, e o traçado do ECG
const SC = new THREE.Scene(); SC.background = ctex(16, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#120c14'); gr.addColorStop(.55, '#2a1420'); gr.addColorStop(1, '#0c0a10'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
SC.add(new THREE.HemisphereLight('#ffe2e2', '#20121a', 1.0)); { const l = new THREE.DirectionalLight('#ffe9e9', 2.0); l.position.set(2, 3, 4); SC.add(l); const r = new THREE.DirectionalLight('#7fe0d0', 1.6); r.position.set(-3, 1, -2); SC.add(r); }
const corU = { onda: { value: -1 }, brilho: { value: 0 } };
function matCoracao(cor, rough = .42) {
  const m = new THREE.MeshStandardMaterial({ color: cor, roughness: rough, metalness: .05 });
  m.onBeforeCompile = sh => { sh.uniforms.onda = corU.onda; sh.uniforms.brilho = corU.brilho;
    sh.vertexShader = 'varying vec3 vHp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vHp = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = 'uniform float onda, brilho; varying vec3 vHp;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float yc = mix(1.25, -1.35, onda); float banda = exp(-pow((vHp.y - yc) / .16, 2.)) * brilho;
      float rastro = smoothstep(yc, yc + .9, vHp.y) * step(.0, onda) * step(onda, 1.) * .18 * brilho;
      totalEmissiveRadiance += vec3(1., .86, .38) * banda * 1.6 + vec3(.95, .55, .25) * rastro;`); };
  return m;
}
const CORACAO = new THREE.Group(); CORACAO.position.set(0, .2, 0); SC.add(CORACAO);
const ventr = new THREE.Group(); CORACAO.add(ventr);
{ const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1 + y * .62 : 1 - y * y * .08; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .86); p.setY(i, y * (y < 0 ? 1.35 : 1.0)); }
  g.computeVertexNormals(); const v = new THREE.Mesh(g, matCoracao('#8e1f24')); v.scale.set(.95, 1, 1); ventr.add(v);
  const sulco = new THREE.Mesh(new THREE.TorusGeometry(1.0, .03, 8, 60, Math.PI * .9), matCoracao('#e2c36a', .6)); sulco.rotation.set(0, .3, -1.7); sulco.scale.set(.62, 1.15, .86); sulco.position.set(.05, -.1, .1); ventr.add(sulco); }
ventr.rotation.z = -.35;
const atrioD = new THREE.Mesh(new THREE.SphereGeometry(.48, 32, 24), matCoracao('#6e2a3e')); atrioD.position.set(-.62, .92, .18); CORACAO.add(atrioD);
const atrioE = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 24), matCoracao('#86242a')); atrioE.position.set(.5, .95, -.25); CORACAO.add(atrioE);
function vaso(pts, r, cor) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 48, r, 16), matCoracao(cor)); CORACAO.add(m); return m; }
vaso([[.12, .7, 0], [.15, 1.55, 0], [.45, 1.95, 0], [.95, 1.75, -.1], [1.1, 1.2, -.2]], .22, '#c23a30');     // aorta
vaso([[-.15, .75, .4], [-.25, 1.45, .35], [-.6, 1.75, .2], [-1.05, 1.6, .05]], .18, '#5a4a8a');                // tronco pulmonar
vaso([[-.75, .9, 0], [-.8, 1.9, -.05]], .17, '#3f5aa8');                                                       // veia cava
for (const p of [[[.3, .45, .85], [.55, -.2, .75], [.45, -.9, .45]], [[-.2, .4, .9], [-.35, -.3, .8], [-.2, -1.0, .4]]]) vaso(p, .022, '#5a1418');   // coronárias
// caminho de condução (nó sinusal → nó AV → feixe → ponta → paredes) que acende em sequência
const condU = { prog: { value: 0 } };
function caminho(pts, a, b) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, 80, .02, 8), new THREE.ShaderMaterial({ uniforms: condU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float prog; varying vec2 vUv; void main(){ float p=clamp((prog-${a.toFixed(2)})/${(b - a).toFixed(2)},0.,1.2); float aceso=step(vUv.x,p); float cab=exp(-pow((vUv.x-p)*12.,2.)); float a=aceso*.4*step(.001,prog-${a.toFixed(2)})+cab*1.5*step(.001,prog-${a.toFixed(2)})*step(p,1.); if(a<.01) discard; gl_FragColor=vec4(vec3(1.,.9,.45)*a, a); }` }));
  CORACAO.add(m); return m; }
caminho([[-.62, 1.15, .55], [-.35, .9, .7], [-.05, .55, .85]], 0, .3);                                          // átrio: nó sinusal → nó AV
caminho([[-.05, .55, .85], [.0, -.1, .92], [.05, -.75, .72], [.1, -1.25, .35]], .32, .62);                    // feixe de His pelo septo
caminho([[.1, -1.25, .35], [.6, -.8, .55], [.85, .0, .45]], .62, .9); caminho([[.1, -1.25, .35], [-.45, -.7, .62], [-.75, .05, .5]], .62, .9);
const noSinusal = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.2, 2, 1.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); noSinusal.position.set(-.62, 1.15, .6); CORACAO.add(noSinusal);
// ondas que saem do coração até a "pele" (anéis)
const ondaPele = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.98, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 2.2, 1.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.visible = false; SC.add(m); return m; });
// fita de ECG (papel quadriculado rosa + traçado que vai se formando)
const fitaCan = document.createElement('canvas'); fitaCan.width = 1024; fitaCan.height = 360; const fg = fitaCan.getContext('2d'); const fitaTex = new THREE.CanvasTexture(fitaCan); fitaTex.colorSpace = THREE.SRGBColorSpace;
const fita = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.2), new THREE.MeshBasicMaterial({ map: fitaTex, color: new THREE.Color(1.15, 1.15, 1.15) })); fita.position.set(0, -2.35, .4); SC.add(fita);
const PER = .92;                                                                                               // um batimento (s)
const ecgY = f => { const g = (c, w, a) => a * Math.exp(-Math.pow((f - c) / w, 2)); return g(.12, .035, .12) - g(.27, .012, .12) + g(.3, .014, 1) - g(.33, .014, .25) + g(.55, .05, .28); };   // P, Q, R, S, T
function desenhaFita(t, t0) {
  fg.fillStyle = '#fbe9ea'; fg.fillRect(0, 0, 1024, 360);
  fg.strokeStyle = 'rgba(220,120,130,.35)'; fg.lineWidth = 1; for (let x = 0; x < 1024; x += 16) { fg.beginPath(); fg.moveTo(x, 0); fg.lineTo(x, 360); fg.stroke(); } for (let y = 0; y < 360; y += 16) { fg.beginPath(); fg.moveTo(0, y); fg.lineTo(1024, y); fg.stroke(); }
  fg.strokeStyle = 'rgba(200,80,95,.6)'; fg.lineWidth = 2; for (let x = 0; x < 1024; x += 80) { fg.beginPath(); fg.moveTo(x, 0); fg.lineTo(x, 360); fg.stroke(); } for (let y = 0; y < 360; y += 80) { fg.beginPath(); fg.moveTo(0, y); fg.lineTo(1024, y); fg.stroke(); }
  const vel = 330, cab = Math.max(0, (t - t0) * vel), base = 250; fg.strokeStyle = '#2a0a10'; fg.lineWidth = 10; fg.lineJoin = 'round'; fg.beginPath();
  for (let x = 0; x <= Math.min(1024, cab); x += 2) { const tt = x / vel, y = base - ecgY((tt % PER) / PER) * 190; x ? fg.lineTo(x, y) : fg.moveTo(x, y); } fg.stroke();
  if (cab > 0 && cab < 1024) { const y = base - ecgY(((cab / vel) % PER) / PER) * 190; fg.fillStyle = '#c0392b'; fg.beginPath(); fg.arc(cab, y, 10, 0, 7); fg.fill(); }
  fg.fillStyle = '#7a2a35'; fg.font = 'bold 34px sans-serif'; fg.fillText('ECG', 18, 42); fitaTex.needsUpdate = true;
}
for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.0, .45, .55), transparent: true, opacity: .08 + rnd() * .14, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set((rnd() - .5) * 9, -4 + rnd() * 9, -2 - rnd() * 4); s.scale.setScalar(.2 + rnd() * .7); SC.add(s); }
function coracao(t, t0) {   // t0: início do ciclo; o ciclo do coração e o traçado andam juntos
  const f = (((t - t0) % PER) + PER) % PER / PER;
  condU.prog.value = f < .9 ? f / .9 : 1.2; corU.onda.value = f; corU.brilho.value = 1;
  const sq = Math.exp(-Math.pow((f - .42) / .09, 2)); ventr.scale.set(1 - .06 * sq, 1 - .05 * sq, 1 - .06 * sq);
  const sa = Math.exp(-Math.pow((f - .03) / .05, 2)); atrioD.scale.setScalar(1 - .07 * Math.exp(-Math.pow((f - .16) / .07, 2))); atrioE.scale.copy(atrioD.scale);
  noSinusal.scale.setScalar(.25 + .45 * sa); noSinusal.material.opacity = .5 + .5 * sa;
  CORACAO.rotation.y = Math.sin(t * .3) * .25;
}

// ================================================ ciência 2: o TUBARÃO no escuro do mar (cena SM) — poros do focinho e o peixe escondido na areia
const SM = new THREE.Scene(); SM.background = ctex(16, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1d6a8a'); gr.addColorStop(.35, '#0c3550'); gr.addColorStop(1, '#03101c'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
SM.fog = new THREE.FogExp2('#062a40', .085);
SM.add(new THREE.HemisphereLight('#7fc6e6', '#06121c', 1.2)); { const l = new THREE.DirectionalLight('#bfe8ff', 2.2); l.position.set(1, 6, 2); SM.add(l); }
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


// ================================================ planos (tempo = tempo da narração)
const TEMPOS = await fetch('../audio/a2ep1/tempos.json').then(r => r.json());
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

// ---------- luz geral
const sol = new THREE.DirectionalLight('#fff1dc', 1.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .03; sol.shadow.radius = 3;
S.add(sol, sol.target);
const hemi = new THREE.HemisphereLight('#e8f2ff', '#6a6458', .9); S.add(hemi);
function solEm(x, y, z) { sol.position.set(x - 4, y + 9, z + 3); sol.target.position.set(x, y, z); sol.target.updateMatrixWorld(); }
// acabamento ilustrado (textura pintada + contorno) nos objetos sem textura
{ const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .3 }); const cache = {};
  S.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'BufferGeometry' || m.geometry.type === 'CircleGeometry' || m.parent === TREM) return;
    m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) > 9.5) return;
    if (m.material.isMeshStandardMaterial && !m.material.map && !m.material.transparent && m.material.metalness < .2 && m.material.roughness > .3) { const hx = '#' + m.material.color.getHexString(); cache[hx] = cache[hx] || pint(hx); m.material = m.material.clone(); m.material.map = cache[hx]; m.material.color.set('#fff'); }
    if (!m.material.transparent && m.geometry.type !== 'SphereGeometry' && m.geometry.type !== 'TubeGeometry' && Math.max(s.x, s.y, s.z) < 6 && Math.max(s.x, s.y, s.z) > .08) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat)); }); }

// grade: "visão da Tainá" (escurece e tira a cor de tudo, menos o verde-água dos pulsos)
grade.uniforms.sentido = { value: 0 };
grade.material.fragmentShader = grade.material.fragmentShader.replace('uniform float time;', 'uniform float time, sentido;').replace('vec2 v=d; v.x*=.62;',
  'float tl=smoothstep(.12,.45,(c.g+c.b)*.5-c.r) + smoothstep(.25,.6,c.r-c.g)*step(.5,c.r); vec3 cinza=vec3(dot(c,vec3(.3,.5,.2)))*vec3(.5,.62,.68)*1.2+vec3(.02,.035,.04); c=mix(c, mix(cinza, c, clamp(tl,0.,1.)), sentido);\n      vec2 v=d; v.x*=.62;');
grade.material.uniforms = grade.uniforms; grade.material.needsUpdate = true;

// ---------------- elenco
const taina = criaBoneco(TAINA), jess = criaBoneco(JESS), crush = criaBoneco(PESSOA);
const CRUSH = { cabelo: 'curto', traje: 'jaleco', calca: true, paleta: { pele: '#c98a5e', peleSh: '#a86c44', peleLn: '#7a4a2c', cab: '#1e1512', cabLn: '#0b0807', cam: '#f3f5f4', camSh: '#c8d2d4', camLn: '#7f8c90', costura: '#9aa6aa', camisa: '#2f4a78', ber: '#2b2f3a', berSh: '#1f222b', berLn: '#111', sapato: '#2a2b30' } };
const ALUNOS_OP = [
  { cabelo: 'coque', calca: true, paleta: { pele: '#f0c09a', peleSh: '#d39c74', peleLn: '#9a6a48', cab: '#7a4a26', cabLn: '#4a2a12', cam: '#e05a7a', camSh: '#b8405e', camLn: '#7e2a40', ber: '#3a4a6a', berSh: '#2b3850', berLn: '#1a2236', sapato: '#f2f2ee' } },
  { cabelo: 'crespo', calca: true, paleta: { pele: '#8a5433', peleSh: '#6c3e22', peleLn: '#4a2812', cab: '#1d1512', cam: '#e3b23c', camSh: '#c0912a', camLn: '#8a6620', ber: '#2b2d33', berSh: '#1f2026', berLn: '#111', sapato: '#c0392b' } },
  { cabelo: 'curto', calca: true, paleta: { pele: '#e6b089', peleSh: '#c78e66', peleLn: '#94603e', cab: '#3a2416', cam: '#7c4ac9', camSh: '#5f37a0', camLn: '#3f2470', ber: '#4a5a7a', berSh: '#38465e', berLn: '#222b3a', sapato: '#2a2b30' } },
  { cabelo: 'liso', calca: true, paleta: { pele: '#d9996a', peleSh: '#b8784c', peleLn: '#875030', cab: '#5a3a22', cam: '#3aa06b', camSh: '#2c7f54', camLn: '#1d5a3a', ber: '#2f3340', berSh: '#22252f', berLn: '#111', sapato: '#f2f2ee' } },
  { cabelo: 'careca', calca: true, paleta: { pele: '#6e4128', peleSh: '#55301b', peleLn: '#3a1f10', peleLt: '#8a5638', cam: '#f0ece2', camSh: '#cfc9bc', camLn: '#8e887c', ber: '#3e5a86', berSh: '#2f4569', berLn: '#1f2f4a', sapato: '#2a2b30' } },
];
// o 110 é o terceiro da fileira da frente (cabelo liso, camiseta roxa)
const ALU_POS = [[-2.0, -.02], [0, -.02], [2.0, -.02], [-1.1, 2.28], [1.1, 2.28]];
const alunos = ALUNOS_OP.map(() => criaBoneco(PESSOA));
// multidão do metrô (resolução menor)
const PELES = [['#f0c09a', '#d39c74', '#9a6a48'], ['#e6b089', '#c78e66', '#94603e'], ['#d9996a', '#b8784c', '#875030'], ['#b97a4f', '#95603b', '#6a3f22'], ['#8a5433', '#6c3e22', '#4a2812'], ['#6e4128', '#55301b', '#3a1f10']];
const CABS = ['curto', 'coque', 'liso', 'crespo', 'careca', 'grisalho', 'bone', 'curto', 'liso', 'crespo'];
const CAMS = [['#c0392b', '#962a20', '#5a1a12'], ['#2f6fb8', '#245690', '#163a66'], ['#e3b23c', '#c0912a', '#8a6620'], ['#3aa06b', '#2c7f54', '#1d5a3a'], ['#f0ece2', '#cfc9bc', '#8e887c'], ['#2b2d33', '#1f2026', '#111'], ['#e05a7a', '#b8405e', '#7e2a40'], ['#8a6a4a', '#6a4e34', '#3e2c1c'], ['#7c4ac9', '#5f37a0', '#3f2470']];
const CALCAS = [['#2f3340', '#22252f', '#111'], ['#3a4a6a', '#2b3850', '#1a2236'], ['#5a4a3a', '#44382c', '#2a2219'], ['#26272b', '#1a1b1f', '#0b0b0d']];
const MULT = [];
for (let i = 0; i < 50; i++) { const pe = PELES[(i * 7) % 6], ca = CAMS[(i * 5) % 9], cl = CALCAS[(i * 3) % 4];
  MULT.push({ cabelo: CABS[(i * 3) % 10], calca: i % 5 !== 3, celular: i % 4 === 1, paleta: { pele: pe[0], peleSh: pe[1], peleLn: pe[2], cab: ['#1d1512', '#3a2416', '#7a4a26', '#c9a35b', '#2a1d16'][i % 5], cam: ca[0], camSh: ca[1], camLn: ca[2], ber: cl[0], berSh: cl[1], berLn: cl[2], sapato: ['#2a2b30', '#f2f2ee', '#5a3a22'][i % 3] } }); }
const multidao = MULT.map(() => criaBoneco(PESSOA, 1024));
// posições: Tainá na plataforma A, Jéssica na B; a multidão evita pilastras, bancos e os lugares das câmeras
const TP = [2.9, -3.3], CP = [5.0, -2.0], TA = [MX + 3, 1.5], JB = [MX + 4.2, -6.2];
const POS_A = [], POS_B = [];
{ const pil = (x, z, zp) => Math.abs(z - zp) < .65 && Math.abs(x - (MX - 36 + 6 * Math.round((x - MX + 36) / 6))) < .65;
  const livreA = (x, z) => POS_A.every(([a, b]) => Math.hypot(a - x, b - z) > .66) && !pil(x, z, 3.6) && z < 5.3 && !(x > TA[0] - 1.15 && x < TA[0] + 1.3 && z > .7 && z < 4.5) && !(x < MX - 5.5 && z > 4.2);
  let k = 0; while (POS_A.length < 40 && k < 9000) { k++; const x = MX - 7 + rnd() * 19, z = .9 + rnd() * 4.4; if (livreA(x, z)) POS_A.push([x, z]); }
  k = 0; while (POS_B.length < 10 && k < 9000) { k++; const x = MX - 4 + rnd() * 15, z = -9.8 + rnd() * 4.6; if (POS_B.every(([a, b]) => Math.hypot(a - x, b - z) > .9) && !pil(x, z, -7.6) && !(x > JB[0] - 1.2 && x < JB[0] + 1.8)) POS_B.push([x, z]); } }
POS_A.sort((a, b) => a[1] - b[1]);
// pulsos da visão: um por pessoa + "mil corações" (extras espalhados pelas plataformas)
const pulsoTex = ctex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(110,255,230,1)'); r.addColorStop(.25, 'rgba(40,220,200,.9)'); r.addColorStop(.6, 'rgba(40,180,170,.25)'); r.addColorStop(1, 'rgba(40,180,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const anelTex = ctex(128, 128, g => { g.strokeStyle = 'rgba(140,255,235,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); });
const mkS = (tex, c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: c, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.renderOrder = 10; s.visible = false; S.add(s); return s; };
const PUL = [...Array(40)].map(() => ({ p: mkS(pulsoTex, new THREE.Color(.12, 1.0, .85)), a: mkS(anelTex, new THREE.Color(.12, .95, .85)) }));
const VEIAS = [...Array(40 * 14)].map(() => mkS(glowTex, new THREE.Color(.15, 1.0, .85)));
const EXTRAS = [...Array(170)].map(() => { const s = mkS(pulsoTex, new THREE.Color(.12, .9, .78)); s.userData = { x: MX - 34 + rnd() * 68, z: rnd() > .45 ? .8 + rnd() * 5.2 : -10 + rnd() * 5.3, y: 1.0 + rnd() * .2, f: .9 + rnd() * 1.4, ph: rnd() }; return s; });
const anelBranco = ctex(128, 128, g => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); });
const BIP = mkS(glowTex, new THREE.Color(1.0, .14, .05)), BIPA = mkS(anelBranco, new THREE.Color(1.0, .2, .06));
// rótulos 3D: um pulso por pessoa (b = boneco, pose resolvida, bpm)
let iPul = 0, iVeia = 0;
function pulsar(t, b, pose, bpm, k, ph = 0, comBraco = true, cor = null) {
  if (k <= .02 || !b.grupo.visible || iPul >= PUL.length) return; const P = PUL[iPul++], c = b.grupo.position, f = ((t * bpm / 60 + ph) % 1 + 1) % 1, bate = Math.exp(-f * 7);
  const y = (pose && pose.sentado) ? .8 : 1.08; P.p.visible = P.a.visible = true; P.p.position.set(c.x, c.y + y, c.z); P.a.position.copy(P.p.position);
  P.p.scale.setScalar((.26 + .26 * bate) * k); P.p.material.opacity = .45 + .55 * bate; P.a.scale.setScalar((.2 + f * .9) * k); P.a.material.opacity = (1 - f) * .8 * k;
  P.p.material.color.copy(cor || new THREE.Color(.12, 1.0, .85)); P.a.material.color.copy(cor || new THREE.Color(.12, .95, .85));
  if (!comBraco || !pose) return;
  for (const sd of [-1, 1]) { const mao = naMao(b, pose, sd, [0, .03, .02]), ry = b.grupo.rotation.y, om = new THREE.Vector3(c.x + Math.cos(ry) * sd * .15, c.y + 1.2, c.z - Math.sin(ry) * sd * .15);
    for (let i = 0; i < 7 && iVeia < VEIAS.length; i++) { const s = VEIAS[iVeia++], u = ((i / 7 + t * bpm / 60 * .9 + ph) % 1); s.visible = true; s.position.lerpVectors(om, mao, u); s.scale.setScalar(.045 * k * (1 - .4 * u)); s.material.opacity = (.35 + .65 * bate) * (1 - u * .5); } }
}
const tvVazia = await (async () => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PESSOA.svg({ cabelo: 'liso', expr: 'susto', bracos: [[120, 20], [130, 10]], maos: [true, true], pernas: [[20, 30], [-10, 40]], paleta: { pele: '#e9b48c', peleSh: '#c98e66', peleLn: '#94603e', cab: '#b89ae6', cabLn: '#6f52a0', cam: '#c9b3f0', camSh: '#a88fd6', camLn: '#6f52a0', ber: '#4a3a6a', berSh: '#382c52', berLn: '#221a36' } })); await im.decode(); return im; })();
function desenhaTV(t) {   // plantão: "menina flutua em vagão" com imagem tremida de celular
  const g = tvg; g.fillStyle = '#10131a'; g.fillRect(0, 0, 640, 360);
  const gr = g.createLinearGradient(0, 40, 0, 290); gr.addColorStop(0, '#d9d2b8'); gr.addColorStop(1, '#8a8474'); g.fillStyle = gr; g.fillRect(150, 40, 340, 250);   // vagão
  g.fillStyle = '#b8b29e'; g.fillRect(150, 250, 340, 40); g.fillStyle = '#5f8fb0'; for (let x = 165; x < 480; x += 80) g.fillRect(x, 70, 60, 70); g.fillStyle = '#c9ced4'; g.fillRect(150, 52, 340, 6); for (let x = 180; x < 480; x += 70) g.fillRect(x, 52, 5, 50);
  const sy = Math.sin(t * 2.3) * 6; g.drawImage(tvVazia, 250, 70 + sy, 150, 158);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < 360; y += 4) g.fillRect(0, y, 640, 1);
  g.fillStyle = '#c0281e'; g.fillRect(0, 286, 640, 74); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.fillText('MENINA "FLUTUA" EM VAGÃO DO METRÔ', 16, 322); g.font = '20px sans-serif'; g.fillText('vídeo de passageiro viraliza · especialistas falam em montagem', 16, 348);
  g.fillStyle = '#c0281e'; g.fillRect(16, 14, 120, 34); g.fillStyle = '#fff'; g.font = 'bold 24px sans-serif'; g.fillText('PLANTÃO', 24, 40); g.fillStyle = (t * 2 % 1) < .5 ? '#ff3b30' : '#661510'; g.beginPath(); g.arc(560, 30, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText('AO VIVO', 576, 37);
  tvTex.needsUpdate = true;
}
function desenhaECG(t, morto) {
  eg.fillStyle = '#04110b'; eg.fillRect(0, 0, 512, 384); eg.strokeStyle = 'rgba(80,255,140,.12)'; eg.lineWidth = 1; for (let x = 0; x < 512; x += 32) { eg.beginPath(); eg.moveTo(x, 0); eg.lineTo(x, 384); eg.stroke(); } for (let y = 0; y < 384; y += 32) { eg.beginPath(); eg.moveTo(0, y); eg.lineTo(512, y); eg.stroke(); }
  eg.strokeStyle = morto ? '#5fd88a' : '#6dff9c'; eg.lineWidth = 4; eg.beginPath(); const vx = 220;
  for (let x = 0; x <= 512; x += 3) { const tt = t - (512 - x) / vx; const y = morto && tt > morto ? 230 : 230 - ecgY(((tt % .82) + .82) % .82 / .82) * 150; x ? eg.lineTo(x, y) : eg.moveTo(x, y); } eg.stroke();
  eg.fillStyle = '#6dff9c'; eg.font = 'bold 40px monospace'; eg.fillText('FC', 20, 50); eg.font = 'bold 56px monospace'; eg.fillText(morto && t > morto ? '---' : '72', 80, 56);
  if (morto && t > morto) { eg.fillStyle = (t * 3 % 1) < .5 ? '#ff5a46' : '#5a1a12'; eg.font = 'bold 34px monospace'; eg.fillText('SEM SINAL', 280, 50); }
  ecgTex.needsUpdate = true;
}
// faísca elétrica (raio em zigue-zague entre dois pontos)
const faiscaGeo = new THREE.BufferGeometry(); faiscaGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(13 * 3).fill(0), 3));
const faiscaL = [0, 1, 2].map(() => { const l = new THREE.Line(faiscaGeo.clone(), new THREE.LineBasicMaterial({ color: new THREE.Color(1.8, 2.2, 3.0), transparent: true, blending: THREE.AdditiveBlending, depthTest: false })); l.renderOrder = 12; l.visible = false; S.add(l); return l; });
const faiscaBrilho = mkS(glowTex, new THREE.Color(2.2, 2.6, 3.2));
function raio(a, b, k, t, esp = .012, br = .12) { faiscaL.forEach((l, j) => { l.visible = k > 0; if (!k) return; const p = l.geometry.attributes.position; for (let i = 0; i <= 12; i++) { const u = i / 12, j0 = Math.sin(t * 97 + i * 3.1 + j * 7) * esp * Math.sin(u * Math.PI) * (2 + j); p.setXYZ(i, a.x + (b.x - a.x) * u + j0, a.y + (b.y - a.y) * u + Math.cos(t * 83 + i * 2.3 + j) * esp * Math.sin(u * Math.PI) * (2 + j), a.z + (b.z - a.z) * u + j0 * .5); } p.needsUpdate = true; l.material.opacity = k * (j ? .55 : 1); });
  faiscaBrilho.visible = k > 0; if (!k) return; faiscaBrilho.position.lerpVectors(a, b, .5); faiscaBrilho.scale.setScalar(br * k + br * .4); faiscaBrilho.material.opacity = k * .8; }

// ambientes de luz
function ambiente(qual) {
  const lab = qual === 'lab', met = qual === 'metro';
  luzesLab.forEach(l => l.visible = lab); solJanela.visible = lab; luzesMetro.forEach(l => l.visible = met);
  if (lab) { sol.intensity = .7; sol.color.set('#fff1dc'); hemi.intensity = 1.0; hemi.color.set('#f2f7ff'); hemi.groundColor.set('#8a8676'); renderer.toneMappingExposure = 1.0; S.fog.color.set('#e8efe9'); S.fog.near = 30; S.fog.far = 80; }
  else { sol.intensity = .55; sol.color.set('#e6f0ff'); hemi.intensity = .75; hemi.color.set('#e4efff'); hemi.groundColor.set('#5a564e'); renderer.toneMappingExposure = 1.0; S.fog.color.set('#1b1f26'); S.fog.near = 22; S.fog.far = 70; }
}
const B = txt => { const v = TEMPOS.blocos[txt]; if (v === undefined) throw new Error('bloco? ' + txt); return v; };
const FALA = n => TEMPOS.falas[n];
const fala = (t, n) => { const f = FALA(n); return t > f[0] - .05 && t < f[1] + .05 && f[2].some(([w, a, b]) => t >= a && t <= b + .02); };
const bocaFala = (t, n) => fala(t, n) ? ((t * 7.5) % 1 < .5 ? 'O' : 'leve') : undefined;
const PW = (n, i) => FALA(n)[2][i][1];                         // início da i-ésima palavra da fala
const TAINA_LAB = { jaleco: true, calca: true }, TAINA_RUA = { calca: true };
const BPM_AL = [82, 70, 110, 76, 88];

window.renderFrame = async (t) => {
  let cp, lk, fov = 40, ap = .05, shake = 0, flash = 0, cena = S, foco = null, rola = 0, sentido = 0;
  const ROT = []; const poses = {}, depois = [], aluP = {}, mulP = {}; let det = false, bipK = 0;
  iPul = 0; iVeia = 0; PUL.forEach(p => { p.p.visible = p.a.visible = false; }); VEIAS.forEach(s => s.visible = false); EXTRAS.forEach(s => s.visible = false); BIP.visible = BIPA.visible = false;
  titulo.style.opacity = 0; detector.visible = false; tuboCrush.visible = false; cacos.forEach(c => c.visible = false); poca.visible = false; raio(null, null, 0, t);
  for (const b of [taina, jess, crush, ...alunos, ...multidao]) b.some();
  faiscas(-9, t, null); fumaca(t, null, 0);
  TREM.position.set(MX - 400, 0, -2.2); faroTrem.intensity = 0; ondaPele.forEach(m => m.visible = false);
  const pulsaAlunos = (k, braco = true) => alunos.forEach((a, i) => pulsar(t, a, aluP[i], BPM_AL[i], k, i * .37, braco));
  const poeAlunos = (olharT = true) => alunos.forEach((a, i) => { const [x, z] = ALU_POS[i]; const escreve = !olharT && i % 2 === 0;
    aluP[i] = { ...ALUNOS_OP[i], expr: 'neutro', olhar: olharT ? Math.max(-1, Math.min(1, (TP[0] - x) * .35)) : -.2, bracos: escreve ? [[30, -70], [24, -60]] : [[8, 0], [10, -10]], inclina: escreve ? 6 : 0 }; a.poe(x, 0, z, Math.PI); });
  const poeCrush = (extra = {}) => { poses.crush = { ...CRUSH, expr: 'sorriso', bracos: [[40, -80], [14, -20]], maos: [false, false], olhar: -.2, ...extra }; crush.poe(CP[0], 0, CP[1], -1.25); };
  const poeMultidao = (mexe = 0) => multidao.forEach((m, i) => { if (i >= POS_A.length + POS_B.length) return; const emA = i < POS_A.length, [x, z] = emA ? POS_A[i] : POS_B[i - POS_A.length];
    mulP[i] = { ...MULT[i], expr: ['neutro', 'focado', 'neutro', 'bocejo', 'neutro'][i % 5], olhar: MULT[i].celular ? -.4 : (i % 3 - 1) * .4, bracos: MULT[i].celular ? [[8, 0], [30, -110]] : [[8, 0], [10, -6]], maos: [false, !!MULT[i].celular], inclina: MULT[i].celular ? 8 : (i % 4 - 1.5) * 2 + mexe * Math.sin(t * 2 + i) };
    m.poe(x, 0, z, emA ? Math.PI + (i % 5 - 2) * .25 : (i % 5 - 2) * .25); });
  const pulsaMultidao = k => multidao.forEach((m, i) => pulsar(t, m, mulP[i], 70 + (i * 13) % 50, k, i * .21, false));
  const extras = k => { if (k <= .02) return; EXTRAS.forEach((s, i) => { const d = s.userData, f = (t * d.f + d.ph) % 1, bt = Math.exp(-f * 7); s.visible = true; s.position.set(d.x, d.y, d.z); s.scale.setScalar((.22 + .22 * bt) * k); s.material.opacity = (.3 + .6 * bt) * k; }); };

  if (t < B('A TAINÁ É MONITORA')) {                      // 1. GANCHO: o coração de um aluno pulsando em verde-água; a câmera recua e a sala inteira vira pulsos
    ambiente('lab'); poeAlunos(true); poeCrush(); desenhaECG(t, 0);
    poses.taina = { ...TAINA_LAB, expr: 'dormindo', bracos: [[8, 0], [8, 0]] }; taina.poe(TP[0], 0, TP[1], .15);
    const k = lin(t, .3, B('A TAINÁ É MONITORA') - .2), kk = eOut(k);
    cp = L3([0, 1.1, -.62], [-.2, 2.25, -4.55], kk); lk = L3([0, 1.06, -.02], [.4, 1.05, .6], kk); fov = 38 + 12 * kk; ap = .06 * (1 - k); foco = new THREE.Vector3(0, 1.06, -.02);
    sentido = 1 - lin(t, B('A TAINÁ É MONITORA') - .35, B('A TAINÁ É MONITORA'));
    depois.push(() => { pulsaAlunos(sentido); pulsar(t, crush, poses.crush, 74, sentido, .5); pulsar(t, taina, poses.taina, 64, sentido, .1); });
    solEm(0, 0, 0);
  } else if (t < B('NAQUELE DIA,')) {                     // 2. o laboratório da faculdade; Tainá de jaleco ajeitando o monitor de ECG
    ambiente('lab'); poeAlunos(false); poeCrush(); desenhaECG(t, 0);
    poses.taina = { ...TAINA_LAB, expr: 'sorriso', bracos: [[50, -40], [10, -10]], maos: [true, false], olhar: -.5 }; taina.poe(TP[0], 0, TP[1], -1.15);
    const k = lin(t, B('A TAINÁ É MONITORA'), B('NAQUELE DIA,'));
    cp = L3([-5.2, 1.7, -3.95], [-3.4, 1.6, -3.85], ease(k)); lk = L3([2.4, 1.15, -3.35], [2.9, 1.1, -3.3], ease(k)); fov = 36; ap = .01;
    solEm(0, 0, 0);
  } else if (t < B('OS CALOUROS FICARAM')) {              // 3. no meio da aula o ECG pifa (faísca, fumaça, linha reta); Tainá de perfil olhando
    ambiente('lab'); poeAlunos(true); poeCrush(); const tp = B('PIFOU.') + .05, k = lin(t, B('NAQUELE DIA,'), B('OS CALOUROS FICARAM'));
    poses.taina = { ...TAINA_LAB, expr: t > tp ? 'susto' : 'focado', bracos: t > tp ? [[30, -60], [28, -50]] : [[50, -40], [8, 0]], maos: [t > tp, t > tp], olhar: 0 }; taina.poe(TP[0], 0, TP[1], -1.2);
    cp = L3([.85, 1.48, -1.4], [1.05, 1.45, -1.7], k); lk = [2.35, 1.3, -2.95]; fov = 40; ap = .1; foco = ecgPos.clone();
    if (t > tp) { const dt = t - tp; shake = Math.exp(-dt * 6) * .012; flash = Math.max(0, .45 - dt * 2); faiscas(tp, t, [ecgPos.x + .1, ecgPos.y + .15, ecgPos.z + .1]); fumaca(t, [[ecgPos.x - .1, ecgPos.y + .25, ecgPos.z], [ecgPos.x + .15, ecgPos.y + .24, ecgPos.z + .05]], Math.min(1, dt * 2), .7);
      ROT.push(['pff', 'pfff!', [ecgPos.x - .1, ecgPos.y + .38, ecgPos.z], lin(t, tp, tp + .15) * (1 - lin(t, tp + 1, tp + 1.3))]); }
    desenhaECG(t, tp);
    solEm(1, 0, -2);
  } else if (t < B('ENTÃO ELA FECHOU')) {                 // 4. os calouros olham pra ela (por cima do ombro dela)
    ambiente('lab'); poeAlunos(true); poeCrush({ olhar: .6 }); fumaca(t, [[ecgPos.x, ecgPos.y + .25, ecgPos.z]], .4, .7); desenhaECG(t, 1);
    poses.taina = { ...TAINA_LAB, expr: 'medo', bracos: [[8, 0], [8, 0]] }; taina.poe(TP[0], 0, TP[1], .1);
    alunos.forEach((a, i) => { aluP[i].expr = ['susto', 'neutro', 'focado', 'neutro', 'susto'][i]; aluP[i].olhar = .7; });
    const k = lin(t, B('OS CALOUROS FICARAM'), B('ENTÃO ELA FECHOU'));
    cp = L3([2.3, 1.62, -2.85], [2.2, 1.6, -2.6], k); lk = [.4, 1.2, .3]; fov = 46; ap = .06; foco = new THREE.Vector3(0, 1.3, 0);
    solEm(0, 0, 0);
  } else if (t < B('DE CADA UM.')) {                      // 5. ela fecha os olhos... e o mundo dela vira pulsos
    ambiente('lab'); poeAlunos(true); poeCrush(); desenhaECG(t, 1);
    const fecha = t > B('OS OLHOS…') + .15; sentido = lin(t, B('E FOI DIZENDO'), B('O BATIMENTO') + .2);
    poses.taina = { ...TAINA_LAB, expr: fecha ? 'dormindo' : 'focado', bracos: [[8, 0], [8, 0]], inclina: fecha ? -3 : 0 }; taina.poe(TP[0], 0, TP[1], .2);
    const k = lin(t, B('ENTÃO ELA FECHOU'), B('DE CADA UM.'));
    cp = L3([2.55, 1.52, -1.75], [2.62, 1.52, -2.0], ease(k)); lk = [TP[0], 1.38, TP[1]]; fov = 38; ap = .16; foco = new THREE.Vector3(TP[0], 1.5, TP[1]);
    depois.push(() => { pulsar(t, taina, poses.taina, 64, sentido, .1); });
    solEm(TP[0], 0, TP[1]);
  } else if (t < B('O GAROTO DO')) {                      // 6. "oitenta e dois. setenta. cento e dez…" — travelling pela fileira com as etiquetas
    ambiente('lab'); poeAlunos(true); poeCrush(); desenhaECG(t, 1); sentido = 1;
    const w0 = PW('taina1', 0), w1 = PW('taina1', 3), w2 = PW('taina1', 4), w3 = PW('taina1', 7);
    poses.taina = { ...TAINA_LAB, expr: 'dormindo', bracos: [[8, 0], [92, -6]], maos: [false, false], boca: bocaFala(t, 'taina1') }; taina.poe(TP[0], 0, TP[1], -.25);
    if (t < w0 - .1) { const k = lin(t, B('DE CADA UM.'), w0); cp = L3([3.9, 1.5, -1.6], [3.7, 1.5, -1.8], k); lk = [TP[0] - .4, 1.4, TP[1]]; fov = 40; ap = .08; foco = new THREE.Vector3(TP[0], 1.4, TP[1]); }
    else { const xs = t < w1 ? L3([-2.6], [-2.0], lin(t, w0, w1))[0] : t < w2 ? L3([-2.0], [0], ease(lin(t, w1, w2)))[0] : t < w3 ? L3([0], [2.0], ease(lin(t, w2, w2 + .7)))[0] : 2.0;
      const perto = lin(t, w3, w3 + .8); cp = [xs + .05, 1.42, -2.3 + .7 * eOut(perto)]; lk = [xs, 1.25, -.02]; fov = 40 - 4 * perto; ap = .08; foco = new THREE.Vector3(xs, 1.3, -.02);
      if (t > w3) { aluP[2].expr = 'medo'; aluP[2].olhar = .3; } }
    const tags = [[0, '82', w0], [1, '70', w1], [2, '110', w2]];
    for (const [i, txt, tt] of tags) if (t > tt) ROT.push(['tag' + i, txt, [ALU_POS[i][0] + .36, 1.5, ALU_POS[i][1]], lin(t, tt, tt + .2)]);
    depois.push(() => { alunos.forEach((a, i) => pulsar(t, a, aluP[i], i === 2 ? 110 + 30 * lin(t, w3, w3 + 1) : BPM_AL[i], 1, i * .37, true)); pulsar(t, taina, poses.taina, 66, 1, .1); });
    solEm(0, 0, 0);
  } else if (t < B('AÍ ELA APONTOU')) {                   // 7. o garoto do 110 engole seco
    ambiente('lab'); poeAlunos(true); poeCrush(); desenhaECG(t, 1);
    aluP[2] = { ...aluP[2], expr: 'medo', olhar: .5, inclina: t > B('ENGOLIU SECO.') + .1 && t < B('ENGOLIU SECO.') + .5 ? -5 : 0, bracos: [[10, -20], [14, -30]] };
    poses.taina = { ...TAINA_LAB, expr: 'convencido', bracos: [[8, 0], [8, 0]] }; taina.poe(TP[0], 0, TP[1], -.25);
    const k = lin(t, B('O GAROTO DO'), B('AÍ ELA APONTOU')); cp = L3([2.0, 1.5, -1.75], [2.0, 1.5, -1.5], k); lk = [2.0, 1.4, -.02]; fov = 34; ap = .12; foco = new THREE.Vector3(2, 1.45, -.02);
    ROT.push(['glup', 'glup!', [2.3, 1.3, -.02], lin(t, B('ENGOLIU SECO.') + .1, B('ENGOLIU SECO.') + .25) * (1 - lin(t, B('AÍ ELA APONTOU') - .2, B('AÍ ELA APONTOU')))]);
    solEm(2, 0, 0);
  } else if (t < FALA('taina2')[0] - .15) {               // 8. ela aponta pro monitor do laboratório... o "bonitinho"
    ambiente('lab'); poeAlunos(true); desenhaECG(t, 1);
    if (t < B('AQUELE QUE ELA')) { poeCrush(); const k = lin(t, B('AÍ ELA APONTOU'), B('AQUELE QUE ELA'));
      poses.taina = { ...TAINA_LAB, expr: 'dormindo', bracos: [[8, 0], [96 * eOut(Math.min(1, k * 2.5)), -4]], maos: [false, false] }; taina.poe(TP[0], 0, TP[1], .3); sentido = .6;
      cp = L3([1.45, 1.5, -1.55], [1.6, 1.5, -1.75], k); lk = [TP[0] + .3, 1.4, TP[1]]; fov = 40; ap = .1; foco = new THREE.Vector3(TP[0], 1.45, TP[1]);
      depois.push(() => pulsar(t, taina, poses.taina, 72, .6, .1)); }
    else { const k = lin(t, B('AQUELE QUE ELA'), FALA('taina2')[0]); poeCrush({ expr: 'sorriso', olhar: -.4, bracos: [[46, -84], [36, -70]], maos: [false, false] });
      depois.push(() => { const m = naMao(crush, poses.crush, 1, [0, .02, .06]); tuboCrush.visible = true; tuboCrush.position.copy(m); tuboCrush.rotation.set(0, 0, .3); });
      cp = L3([3.75, 1.58, -.65], [3.95, 1.58, -.95], ease(k)); lk = [CP[0], 1.5, CP[1]]; fov = 36; ap = .12; foco = new THREE.Vector3(CP[0], 1.5, CP[1]);
      ROT.push(['brilho', '✦', [CP[0] - .22, 1.72, CP[1] + .1], lin(t, B('ACHAVA BONITINHO.'), B('ACHAVA BONITINHO.') + .2) * (.7 + .3 * Math.sin(t * 12))]); }
    solEm(3, 0, -2);
  } else if (t < B('ELE DERRUBOU')) {                     // 9. "e esse aí… cento e quarenta" (o coração dele dispara)
    ambiente('lab'); poeAlunos(true); desenhaECG(t, 1); const wc = PW('taina2', 3);
    if (t < wc - .05) { poeCrush();
      poses.taina = { ...TAINA_LAB, expr: 'dormindo', bracos: [[8, 0], [96, -4]], boca: bocaFala(t, 'taina2'), rubor: lin(t, FALA('taina2')[0], wc) * .6 }; taina.poe(TP[0], 0, TP[1], .3); sentido = .7;
      cp = L3([2.6, 1.52, -1.85], [2.64, 1.52, -2.05], lin(t, FALA('taina2')[0] - .15, wc)); lk = [TP[0], 1.38, TP[1]]; fov = 38; ap = .16; foco = new THREE.Vector3(TP[0], 1.5, TP[1]);
      depois.push(() => pulsar(t, taina, poses.taina, 80, .7, .1)); }
    else { poeCrush({ expr: 'sorriso', olhar: -.4, bracos: [[46, -84], [36, -70]] }); sentido = 1;
      depois.push(() => { const m = naMao(crush, poses.crush, 1, [0, .02, .06]); tuboCrush.visible = true; tuboCrush.position.copy(m); tuboCrush.rotation.set(0, 0, .3); pulsar(t, crush, poses.crush, 140, 1.25, 0); });
      const k = lin(t, wc, B('ELE DERRUBOU')); cp = L3([3.85, 1.5, -.75], [3.95, 1.5, -.95], k); lk = [CP[0], 1.3, CP[1]]; fov = 38; ap = .1; foco = new THREE.Vector3(CP[0], 1.35, CP[1]);
      ROT.push(['t140', '140', [CP[0] + .38, 1.62, CP[1]], lin(t, wc, wc + .2) * (1 + .15 * Math.sin(t * 15))]); }
    solEm(3, 0, -2);
  } else if (t < B('E ELA FICOU')) {                      // 10. ele derruba o tubo de ensaio (cai, quebra, poça vermelha)
    ambiente('lab'); poeAlunos(true); desenhaECG(t, 1); const t0 = B('ELE DERRUBOU') + .25, tq = t0 + .45;
    poeCrush({ expr: t > t0 ? 'susto' : 'sorriso', bracos: t > t0 ? [[38, -70], [44, -76]] : [[46, -84], [36, -70]], maos: [t > t0, t > t0], olhar: t > t0 ? -.6 : 0 });
    crush.poe(CP[0], 0, CP[1], -1.4);
    depois.push(() => { const m = naMao(crush, poses.crush, 1, [0, .02, .06]);
      if (t < t0) { tuboCrush.visible = true; tuboCrush.position.copy(m); tuboCrush.rotation.set(0, 0, .3); }
      else if (t < tq) { const k = (t - t0) / (tq - t0); tuboCrush.visible = true; tuboCrush.position.set(m.x - .15 * k, m.y - (m.y - .08) * k * k, m.z + .1 * k); tuboCrush.rotation.set(k * 2, 0, .3 + k * 3); }
      else { const dt = t - tq, P0 = new THREE.Vector3(m.x - .15, .01, m.z + .1); cacos.forEach(c => { const d = c.userData, f = Math.min(1, dt * 2.2); c.visible = true; c.position.set(P0.x + Math.cos(d.a) * d.v * .35 * f, .012 + Math.sin(f * Math.PI) * .12 * d.v, P0.z + Math.sin(d.a) * d.v * .35 * f); c.rotation.set(d.s + dt * 9 * (1 - f), d.s, 0); });
        poca.visible = true; poca.position.set(P0.x, .004, P0.z); poca.scale.setScalar(.05 + .2 * eOut(Math.min(1, dt * 1.4))); } });
    if (t > tq) { shake = Math.exp(-(t - tq) * 8) * .01; ROT.push(['crash', 'crash!', [CP[0] - .35, .75, CP[1] + .1], lin(t, tq, tq + .12) * (1 - lin(t, tq + .9, tq + 1.1))]); }
    cp = [CP[0] - 1.35, .72, CP[1] + 1.45]; lk = [CP[0] - .15, .62, CP[1] + .05]; fov = 52; ap = .03; foco = new THREE.Vector3(CP[0] - .1, .6, CP[1]);
    solEm(4, 0, -2);
  } else if (t < B('SABE AQUELE')) {                      // 11. ela fica mais vermelha que o tubo (e a poça vermelha no chão)
    ambiente('lab'); poeAlunos(true); desenhaECG(t, 1); poeCrush({ expr: 'susto', bracos: [[38, -70], [44, -76]], maos: [true, true] });
    poca.visible = true; poca.position.set(CP[0] - .15, .004, CP[1] + .1); poca.scale.setScalar(.25); cacos.forEach(c => { c.visible = true; });
    if (t < B('QUE O TUBO.')) { poses.taina = { ...TAINA_LAB, expr: 'sorriso', rubor: .5 + .5 * lin(t, B('E ELA FICOU'), B('MAIS VERMELHA') + .4), bracos: [[150, 145], [8, 0]], maos: [true, false], inclina: 6, olhar: .5 }; taina.poe(TP[0], 0, TP[1], .1);
      const k = lin(t, B('E ELA FICOU'), B('QUE O TUBO.')); cp = L3([2.62, 1.52, -1.8], [2.66, 1.52, -2.05], k); lk = [TP[0], 1.38, TP[1]]; fov = 38; ap = .16; foco = new THREE.Vector3(TP[0], 1.5, TP[1]); }
    else { const P0 = poca.position; cp = [P0.x - .62, .34, P0.z + .55]; lk = [P0.x + .05, .03, P0.z - .05]; fov = 40; ap = .2; foco = P0.clone();
      ROT.push(['verm', 'mais vermelha', [P0.x, .28, P0.z - .1], lin(t, B('QUE O TUBO.') + .1, B('QUE O TUBO.') + .3)]); }
    solEm(4, 0, -2);
  } else if (t < B('O TEU CORPO')) {                      // 12. o choquinho na maçaneta (tlec!) + câmera lenta da faísca
    ambiente('lab'); const tc = B('NA MAÇANETA?') + .45, K = macaneta.position;
    const k = lin(t, B('SABE AQUELE'), tc), estica = t < tc ? 40 + 45 * ease(k) : 85, recua = t > tc && t < B('É ELETRICIDADE.') ? lin(t, tc, tc + .2) : 0;
    poses.taina = { ...TAINA_LAB, expr: t > tc ? 'susto' : 'neutro', bracos: [[8, 0], [estica - 30 * recua, 8 + 20 * recua]], maos: [false, true], olhar: .3 }; taina.poe(K.x + .1, 0, K.z + .62, Math.PI);
    depois.push(() => { const h = naMao(taina, poses.taina, 1, [0, .05, .02]), alvo = new THREE.Vector3(K.x, K.y, K.z + .06), gap = t < tc ? .02 + .25 * (1 - k) : .02 + .1 * recua;   // encaixa a mão na maçaneta
      const dz = alvo.z + gap - h.z, dx = alvo.x - h.x; taina.grupo.position.x += dx * .9; taina.grupo.position.z += dz; taina.ao.position.x = taina.grupo.position.x; taina.ao.position.z = taina.grupo.position.z + .03; const h2 = naMao(taina, poses.taina, 1, [0, .05, .02]);
      if (t > tc - .03 && t < tc + .18) raio(h2, alvo, 1, t, .01);
      if (t >= B('É ELETRICIDADE.')) raio(new THREE.Vector3(alvo.x, alvo.y, alvo.z + .045), alvo, .9, t * .25, .005, .014); });
    if (t < B('É ELETRICIDADE.')) { cp = [K.x + 2.3, 1.28, K.z + .52]; lk = [K.x + .02, 1.12, K.z + .34]; fov = 34; ap = .06; foco = new THREE.Vector3(K.x, 1.05, K.z + .35);
      if (t > tc) { flash = Math.max(0, .5 - (t - tc) * 2.5); shake = Math.exp(-(t - tc) * 10) * .01; ROT.push(['tlec', 'tlec!', [K.x + .05, 1.32, K.z + .15], lin(t, tc, tc + .1) * (1 - lin(t, tc + .8, tc + 1))]); } }
    else { const k2 = lin(t, B('É ELETRICIDADE.'), B('O TEU CORPO')); cp = L3([K.x + .32, 1.06, K.z + .34], [K.x + .26, 1.05, K.z + .28], k2); lk = [K.x, 1.0, K.z + .06]; fov = 30; ap = .3; foco = new THREE.Vector3(K.x, 1.0, K.z + .08); }
    solEm(-4, 0, -4);
  } else if (t < B('CADA BATIDA')) {                      // 13. o teu corpo é elétrico (ela, vista "por dentro": coração e braços acesos)
    ambiente('lab'); sentido = .95; poeAlunos(true);
    poses.taina = { ...TAINA_LAB, expr: 'neutro', bracos: [[30, -10], [30, -10]], maos: [true, true], olhar: 0 }; taina.poe(-4.7, 0, -2.0, 0);
    const k = lin(t, B('O TEU CORPO'), B('CADA BATIDA')); cp = L3([-4.7, 1.15, .6], [-4.7, 1.1, .2], ease(k)); lk = [-4.7, .95, -2.0]; fov = 42; ap = .03; foco = new THREE.Vector3(-4.7, 1, -2);
    depois.push(() => { pulsar(t, taina, poses.taina, 72, 1.4, 0); pulsaAlunos(.5, false); });
    solEm(0, 0, 0);
  } else if (t < B('E O TUBARÃO')) {                      // 14. CIÊNCIA: coração elétrico (onda do nó sinusal à ponta) e o ECG lendo o pulso
    cena = SC; const t0 = B('CADA BATIDA') - .1; coracao(t, t0); desenhaFita(t, B('E CHEGA ATÉ') - .2);
    if (t < B('QUE SE ESPALHA')) { const k = lin(t, B('CADA BATIDA'), B('QUE SE ESPALHA')); cp = L3([1.1, 1.3, 5.6], [.7, 1.0, 4.6], ease(k)); lk = [0, .45, 0]; fov = 40; ap = .02; foco = new THREE.Vector3(0, .6, .6);
      ROT.push(['pul', 'pulso elétrico', [-.9, 1.75, .6], lin(t, B('É UM PULSO'), B('É UM PULSO') + .2)]); }
    else if (t < B('É ISSO QUE O')) { const k = lin(t, B('QUE SE ESPALHA'), B('É ISSO QUE O')); cp = L3([0, .5, 6.0], [0, .2, 7.0], ease(k)); lk = [0, -.1, 0]; fov = 44; ap = .01;
      ondaPele.forEach((m, i) => { const f = ((t - t0) / PER + i / 4) % 1; m.visible = true; m.position.set(0, .2, .2); m.scale.setScalar(.6 + f * 2.6); m.material.opacity = (1 - f) * .8; });
      ROT.push(['pele', 'até a pele', [1.9, 2.0, .3], lin(t, B('A PELE.'), B('A PELE.') + .2)]); }
    else { const k = lin(t, B('É ISSO QUE O'), B('E O TUBARÃO')); cp = L3([0, -.6, 6.4], [0, -1.9, 3.3], ease(k)); lk = L3([0, -.4, 0], [0, -2.35, .4], ease(k)); fov = 42; ap = .01;
      ROT.push(['ecg', 'o ECG lê esse pulso', [0, -1.45, .5], lin(t, B('ELETROCARDIOGRAMA LÊ.'), B('ELETROCARDIOGRAMA LÊ.') + .2)]); }
  } else if (t < B('A TAINÁ')) {                          // 15. CIÊNCIA: tubarão no escuro; poros do focinho acendem; peixe escondido na areia
    cena = SM;
    if (t < B('ELE TEM POROS')) { const k = lin(t, B('E O TUBARÃO'), B('ELE TEM POROS')); const xt = -3.2 + 1.6 * k; mar(t, 0, 0, xt, 0); cp = [xt - .4, .35, 5.6]; lk = [xt - .7, -.45, 0]; fov = 44; ap = .01; }
    else if (t < B('ATÉ DE UM PEIXE')) { const k = lin(t, B('ELE TEM POROS'), B('ATÉ DE UM PEIXE')), xt = -3.6 + .8 * k; mar(t, lin(t, B('NO FOCINHO'), B('QUE DETECTAM') + .3), 0, xt, 0);
      cp = L3([xt + 2.0, -.15, 1.7], [xt + 1.75, -.25, 1.35], ease(k)); lk = [xt + 1.05, -.5, 0]; fov = 36; ap = .06; foco = new THREE.Vector3(xt + 1.1, -.45, .15);
      ROT.push(['poros', 'poros que sentem eletricidade', [xt + 1.0, .45, .2], lin(t, B('QUE DETECTAM'), B('QUE DETECTAM') + .2)]); }
    else { const k = lin(t, B('ATÉ DE UM PEIXE'), B('A TAINÁ')); mar(t, 1, lin(t, B('ATÉ DE UM PEIXE') + .2, B('ESCONDIDO') + .3), -2.6 + 2.2 * ease(k), ease(lin(t, B('ESCONDIDO'), B('EMBAIXO DA AREIA.') + .6)));
      cp = L3([-.6, -.5, 4.6], [0, -.7, 3.9], ease(k)); lk = [1.0, -1.0, -.3]; fov = 52; ap = .02;
      ROT.push(['peixe', 'escondido', [2.4, -1.0, -.5], lin(t, B('ESCONDIDO'), B('ESCONDIDO') + .2)]); }
  } else if (t < B('SÓ QUE TEM')) {                       // 16. a Tainá sente igual
    ambiente('lab'); sentido = .85; poeAlunos(true); poeCrush(); desenhaECG(t, 1);
    poses.taina = { ...TAINA_LAB, expr: 'convencido', bracos: [[8, 0], [8, 0]], olhar: .2 }; taina.poe(TP[0], 0, TP[1], .2);
    const k = lin(t, B('A TAINÁ'), B('SÓ QUE TEM')); cp = L3([2.6, 1.52, -1.8], [2.66, 1.52, -2.05], k); lk = [TP[0], 1.38, TP[1]]; fov = 38; ap = .1; foco = new THREE.Vector3(TP[0], 1.5, TP[1]);
    depois.push(() => { pulsar(t, taina, poses.taina, 68, 1, .1); pulsaAlunos(.8, false); });
    solEm(TP[0], 0, TP[1]);
  } else if (t < B('NA TV DA PLATAFORMA,')) {             // 17. metrô na hora do rush; mil corações gritando
    ambiente('metro'); poeMultidao(); desenhaTV(t);
    poses.taina = { ...TAINA_RUA, expr: t > B('SÃO MIL CORAÇÕES') ? 'dor' : 'neutro', bracos: [[8, 0], [14, -20]], olhar: 0 }; taina.poe(TA[0], 0, TA[1], Math.PI);
    if (t < B('SÃO MIL CORAÇÕES')) { const k = lin(t, B('SÓ QUE TEM'), B('SÃO MIL CORAÇÕES')); cp = L3([TA[0] - .4, 3.6, -9.9], [TA[0], 3.2, -9.3], ease(k)); lk = [TA[0] + .3, .9, 2.6]; fov = 48; ap = .01; }
    else { const k = lin(t, B('SÃO MIL CORAÇÕES'), B('NA TV DA PLATAFORMA,')); sentido = Math.min(1, k * 3); shake = .004 * sentido;
      cp = L3([TA[0] + .25, 1.78, 3.5], [TA[0] + .15, 1.74, 3.0], ease(k)); lk = [TA[0] - .2, 1.3, -4]; fov = 50; ap = .01;
      depois.push(() => { pulsaMultidao(sentido); extras(sentido); pulsar(t, taina, poses.taina, 96, sentido, 0); }); }
    solEm(MX, 0, 2);
  } else if (t < B('ELA PÔS O FONE.')) {                  // 18. TV: "menina flutua em vagão"; "sensacionalismo."
    ambiente('metro'); poeMultidao(); desenhaTV(t); const f3 = FALA('taina3');
    if (t < f3[0] - .25) { poses.taina = { ...TAINA_RUA, expr: 'focado', bracos: [[8, 0], [14, -20]], olhar: .3 }; taina.poe(TA[0], 0, TA[1], Math.PI + .3);
      const k = lin(t, B('NA TV DA PLATAFORMA,'), f3[0]); cp = L3([TA[0] + .5, 1.72, 3.05], [TA[0] + .42, 1.74, 2.75], k); lk = [TV.x, TV.y - .25, TV.z]; fov = 48; ap = .08; foco = new THREE.Vector3(TV.x, TV.y, TV.z); }
    else { poses.taina = { ...TAINA_RUA, expr: 'convencido', bracos: [[8, 0], [20, -40]], olhar: -.3, inclina: -4, boca: bocaFala(t, 'taina3') }; taina.poe(TA[0], 0, TA[1], Math.PI + .3);
      cp = [TA[0] - .45, 1.52, .2]; lk = [TA[0], 1.42, TA[1]]; fov = 38; ap = .14; foco = new THREE.Vector3(TA[0], 1.5, TA[1]); }
    solEm(MX, 0, 2);
  } else if (t < B('E NO MEIO')) {                        // 19. fone; não adianta; a cabeça lateja, o óculos embaça, o nariz sangra
    ambiente('metro'); poeMultidao(1); desenhaTV(t);
    const tf = B('ELA PÔS O FONE.'), pondo = lin(t, tf, tf + .55), comFone = t > tf + .4, dor = t > B('A CABEÇA LATEJOU…');
    const kE = lin(t, B('O ÓCULOS EMBAÇOU…'), B('O ÓCULOS EMBAÇOU…') + .8), kS = lin(t, B('COMEÇOU A SANGRAR.') - .3, B('COMEÇOU A SANGRAR.') + 1.1);
    poses.taina = { ...TAINA_RUA, fone: comFone, embaca: kE, sangue: kS, expr: dor ? 'dor' : t > B('NÃO ADIANTOU.') ? 'medo' : 'focado', olhar: 0,
      bracos: dor ? [[150, 128], [8, 0]] : t < tf + .6 ? [[160 * Math.sin(pondo * Math.PI), 120 * Math.sin(pondo * Math.PI)], [160 * Math.sin(pondo * Math.PI), 120 * Math.sin(pondo * Math.PI)]] : [[8, 0], [8, 0]], maos: [dor, false], inclina: dor ? -6 + 2 * Math.sin(t * 9) : 0 };
    taina.poe(TA[0], 0, TA[1], Math.PI);
    sentido = t < B('O QUE ELA SENTE') ? .15 : .55 + .35 * Math.sin(t * 7) * Math.sin(t * 2.3);
    const k = lin(t, B('ELA PÔS O FONE.'), B('E NO MEIO')); cp = L3([TA[0] + .02, 1.52, .15], [TA[0] + .02, 1.52, .4], ease(k)); lk = [TA[0], 1.42, TA[1]]; fov = t < B('A CABEÇA LATEJOU…') ? 40 : 34; ap = .18; foco = new THREE.Vector3(TA[0], 1.5, TA[1]);
    shake = dor ? .0035 : 0; if (dor) flash = Math.max(0, Math.sin(t * 7)) * .05;
    depois.push(() => { pulsaMultidao(sentido); extras(sentido * .8); pulsar(t, taina, poses.taina, 120, sentido, 0); });
    solEm(MX, 0, 2);
  } else if (t < B('DO OUTRO LADO')) {                    // 20. no meio do barulho, um sinal diferente: um aparelho apitando do outro lado
    ambiente('metro'); poeMultidao(1); sentido = 1;
    poses.taina = { ...TAINA_RUA, fone: true, embaca: 1, sangue: 1, expr: 'dor', bracos: [[150, 128], [8, 0]], maos: [true, false] }; taina.poe(TA[0], 0, TA[1], Math.PI);
    poses.jess = { expr: 'focado', bracos: [[8, 0], [70, -70]], olhar: .5 }; jess.poe(JB[0], 0, JB[1], -Math.PI / 2); det = true;
    const k = lin(t, B('E NO MEIO'), B('DO OUTRO LADO')), kz = ease(lin(t, B('UM APARELHO'), B('PRA ELA.') + .3));
    cp = L3([TA[0] + .5, 1.78, 3.4], [TA[0] + .6, 1.72, 3.0], k); lk = L3([TA[0] + .4, 1.2, -4], [JB[0], 1.15, JB[1]], kz); fov = 46 - 32 * kz; ap = .01; shake = .002;
    bipK = lin(t, B('UM APARELHO'), B('UM APARELHO') + .2);
    if (t > B('PRA ELA.')) ROT.push(['pra', 'pra ela', [JB[0], 1.75, JB[1]], lin(t, B('PRA ELA.'), B('PRA ELA.') + .2)]);
    depois.push(() => { pulsaMultidao(1); extras(1); pulsar(t, taina, poses.taina, 120, 1, 0); });
    solEm(MX, 0, -2);
  } else if (t < B('O TREM PASSOU')) {                    // 21. a mulher de cinza (Jéssica) olha o aparelho e levanta a cabeça
    ambiente('metro'); poeMultidao(); const tl = B('LEVANTOU A CABEÇA.'), vira = lin(t, tl - .1, tl + .5);
    poses.jess = { expr: vira > .5 ? 'susto' : 'focado', bracos: [[8, 0], [70 - 20 * vira, -70 + 30 * vira]], olhar: vira > .5 ? 0 : .5 }; jess.poe(JB[0], 0, JB[1], -Math.PI / 2 + Math.PI / 2 * ease(vira)); det = true;
    poses.taina = { ...TAINA_RUA, fone: true, embaca: 1, sangue: 1, expr: 'dor', bracos: [[150, 128], [8, 0]], maos: [true, false] }; taina.poe(TA[0], 0, TA[1], Math.PI);
    const k = lin(t, B('DO OUTRO LADO'), B('O TREM PASSOU')); cp = L3([JB[0] + 1.1, 1.52, JB[1] + 1.35], [JB[0] + .9, 1.52, JB[1] + 1.15], ease(k)); lk = [JB[0], 1.45, JB[1]]; fov = 36; ap = .12; foco = new THREE.Vector3(JB[0], 1.4, JB[1]);
    bipK = 1; solEm(MX, 0, -6);
  } else if (t < B('A TAINÁ NÃO TAVA')) {                 // 22. o trem passa entre as duas
    ambiente('metro'); poeMultidao(); det = true; bipK = 1;
    poses.jess = { expr: 'focado', bracos: [[8, 0], [50, -40]], olhar: 0 }; jess.poe(JB[0], 0, JB[1], 0); jess.rumo = 0;
    const tt0 = B('O TREM PASSOU') - .15, xn = MX - 14 + (t - tt0) * 36; TREM.position.x = xn - 73.8; faroTrem.intensity = 60; faroTrem.position.set(xn + .5, .5, -2.2); faroTrem.target.position.set(xn + 20, 0, -2.2);
    const cobre = xn > TA[0] + 2;                         // depois que o trem tapa a vista, ela some
    if (!cobre) { poses.taina = { ...TAINA_RUA, fone: true, embaca: 1, sangue: 1, expr: 'dor', bracos: [[150, 128], [8, 0]], maos: [true, false] }; taina.poe(TA[0], 0, TA[1], Math.PI); }
    cp = [JB[0] + .95, 1.78, JB[1] - 1.7]; lk = [TA[0] - .3, 1.2, TA[1]]; fov = 40; ap = .02; foco = new THREE.Vector3(TA[0], 1.3, TA[1]); shake = cobre ? .006 : .002;
    solEm(MX, 0, -2);
  } else if (t < B('SEGUE PRA VER')) {                    // 23. quando o trem termina de passar, ela não tá mais lá
    ambiente('metro'); poeMultidao(); det = true; bipK = 0;
    poses.jess = { expr: 'medo', bracos: [[8, 0], [30, -20]], olhar: 0 }; jess.poe(JB[0], 0, JB[1] + .25 * lin(t, B('A TAINÁ NÃO TAVA'), B('SEGUE PRA VER')), 0);
    const k = lin(t, B('A TAINÁ NÃO TAVA'), B('SEGUE PRA VER')); cp = L3([JB[0] + .95, 1.78, JB[1] - 1.7], [JB[0] + .8, 1.74, JB[1] - 1.3], ease(k)); lk = [TA[0] - .3, 1.2, TA[1]]; fov = 40 - 8 * ease(k); ap = .03; foco = new THREE.Vector3(TA[0], 1.2, TA[1]);
    ROT.push(['vazio', '?', [TA[0], 1.4, TA[1]], lin(t, B('MAIS LÁ.'), B('MAIS LÁ.') + .2) * (1 - lin(t, B('SEGUE PRA VER') - .3, B('SEGUE PRA VER')))]);
    solEm(MX, 0, -2);
  } else {                                                // 24. "segue pra ver a parte dois"
    ambiente('metro'); poeMultidao(); poses.jess = { expr: 'medo', bracos: [[8, 0], [30, -20]], olhar: 0 }; jess.poe(JB[0], 0, JB[1] + .25, 0); det = true;
    cp = [JB[0] + .8, 1.74, JB[1] - 1.3]; lk = [TA[0] - .3, 1.2, TA[1]]; fov = 32; ap = .05; sentido = .6 * lin(t, B('SEGUE PRA VER'), B('SEGUE PRA VER') + 1);
    titulo.style.opacity = lin(t, B('SEGUE PRA VER'), B('SEGUE PRA VER') + .5); solEm(MX, 0, -2);
  }

  const resolve = (b, pose) => {
    let v = {}; if (b.rumo !== null) v = vistaPara(b.rumo, b.grupo.position.x, b.grupo.position.z, cp[0], cp[2]);
    const p = typeof pose === 'function' ? pose(v.vista ? v : { vista: 'frente', vd: 1 }) : pose;
    if (!b.fixo) b.grupo.rotation.y = Math.atan2(cp[0] - b.grupo.position.x, cp[2] - b.grupo.position.z);
    const r = { ...v, ...p }; if (p.vista === undefined && v.vista) { r.vista = v.vista; r.vd = v.vd; } return r;
  };
  for (const [b, k] of [[taina, 'taina'], [jess, 'jess'], [crush, 'crush']]) if (b.grupo.visible && poses[k]) poses[k] = resolve(b, poses[k]);
  alunos.forEach((a, i) => { if (a.grupo.visible && aluP[i]) aluP[i] = resolve(a, aluP[i]); });
  multidao.forEach((a, i) => { if (a.grupo.visible && mulP[i]) mulP[i] = resolve(a, mulP[i]); });
  if (det && jess.grupo.visible) { detector.visible = true; detector.position.copy(naMao(jess, poses.jess, 1)); desenhaTela(t, bipK ? 1 : .5, bipK > 0); detector.userData.led.material.color.set(bipK && (t * 4 % 1) < .5 ? '#ff3b2f' : '#3a1210'); }
  depois.forEach(f => f());
  if (bipK > 0 && detector.visible && sentido > .3) { const f = (t * 4) % 1; BIP.visible = BIPA.visible = true; BIP.position.copy(detector.position); BIPA.position.copy(detector.position); BIP.scale.setScalar(.45 + .35 * Math.exp(-f * 6)); BIPA.scale.setScalar(.3 + f * 1.6); BIPA.material.opacity = (1 - f) * .9; }

  if (poses.taina) await taina.desenha(poses.taina); if (poses.jess) await jess.desenha(poses.jess); if (poses.crush) await crush.desenha(poses.crush);
  for (let i = 0; i < alunos.length; i++) if (alunos[i].grupo.visible && aluP[i]) await alunos[i].desenha(aluP[i]);
  for (let i = 0; i < multidao.length; i++) if (multidao[i].grupo.visible && mulP[i]) await multidao[i].desenha(mulP[i]);
  if (detector.visible) detector.lookAt(cp[0], detector.position.y, cp[2]);
  renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]); if (rola) cam.rotateZ(rola);
  const alvoF = foco || new THREE.Vector3(...lk);
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  grade.uniforms.time.value = t; grade.uniforms.sentido.value = sentido;
  cam.updateMatrixWorld(); for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) if (txt && k > 0) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t >= B('SEGUE PRA VER') ? '' : txt;
  document.getElementById('flash').style.opacity = flash;
  composer.render(); return true;
};
window.ready = true;
