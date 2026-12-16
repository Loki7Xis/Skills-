// DESPERTOS: ARCO 2 EP3 "Sinal e ruído" (Tainá). Cenário 3D + boneco 2D iluminado pela cena + pós no estilo de referência.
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
// ================================================ EP3: cena principal S = LABORATÓRIO DA VELA (branco, frio, cápsulas, anel magnético)
const U = 1.70 / 1000;
S.background = new THREE.Color('#0e1418');
S.fog = new THREE.Fog('#b9c6cc', 26, 90);
const inox = std('#b4bcc3', { metalness: .55, roughness: .3 });
const grafite = std('#2a3036', { roughness: .5, metalness: .2 });
const vidro = new THREE.MeshStandardMaterial({ color: '#dff3f6', roughness: .03, metalness: .1, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide });
const brilhoVidro = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .22, depthWrite: false });
const emis = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: true });
// piso de epóxi: placas grandes, junta fina, faixa amarela de segurança no corredor, reflexo suave
{ const piso = ctex(1024, 1024, g => {
    g.fillStyle = '#bcc5c8'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '90,100,105'},${rnd() * .1})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 2); }
    g.strokeStyle = 'rgba(120,132,138,.55)'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(150,160,165,${.05 + rnd() * .06})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 40 + rnd() * 90, 20 + rnd() * 40, rnd() * 3, 0, 7); g.fill(); }
  }, [3.5, 4.5]);
  const p = add(new THREE.PlaneGeometry(14, 18), std('#fff', { map: piso, roughness: .32, metalness: .05 }), 0, 0, -4, false, true); p.rotation.x = -Math.PI / 2;
  for (const x of [-1.08, 1.08]) { const f = add(new THREE.PlaneGeometry(.07, 14.5), std('#e2b93a', { roughness: .6 }), x, .003, -4.2, false, true); f.rotation.x = -Math.PI / 2; }
  // paredes: painéis brancos com junta, faixa verde-água, logo da Vela no fundo
  const painel = ctex(512, 512, g => { g.fillStyle = '#dde3e5'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#9fadb3'; g.fillRect(0, 330, 512, 182); g.strokeStyle = 'rgba(140,152,158,.6)'; g.lineWidth = 4; g.strokeRect(2, 2, 508, 508);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(120,130,135,${rnd() * .05})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
    g.fillStyle = 'rgba(40,170,160,.55)'; g.fillRect(0, 300, 512, 22); }, [10, 3]);
  const fundo = add(new THREE.PlaneGeometry(14, 4.2), std('#fff', { map: painel, roughness: .6 }), 0, 2.1, -12.5, false, true);
  for (const sd of [-1, 1]) { const w = add(new THREE.PlaneGeometry(18, 4.2), std('#fff', { map: painel.clone(), roughness: .6 }), sd * 4.6, 2.1, -4, false, true); w.rotation.y = -sd * Math.PI / 2; }
  { const w = add(new THREE.PlaneGeometry(14, 4.2), std('#fff', { map: painel.clone(), roughness: .6 }), 0, 2.1, 5); w.rotation.y = Math.PI; }
  const logo = ctex(1024, 256, g => { g.fillStyle = '#2b3a40'; g.font = '800 150px RC'; g.textAlign = 'center'; g.fillText('VELA', 512, 160); g.font = '600 46px RC'; g.fillStyle = '#5d7c82'; g.fillText('B I O S S I S T E M A S', 512, 225);
    g.fillStyle = '#2bb3a3'; g.beginPath(); g.ellipse(250, 95, 22, 46, 0, 0, 7); g.fill(); });
  add(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: .5 }), 0, 3.1, -12.45, false, false);
  // teto com painéis de LED
  const teto = add(new THREE.PlaneGeometry(14, 18), std('#cfd6d9', { roughness: .8 }), 0, 3.9, -4, false, false); teto.rotation.x = Math.PI / 2;
  for (let z = 3; z > -12; z -= 2.2) for (const x of [-2.4, 0, 2.4]) add(new THREE.BoxGeometry(1.4, .04, .5), emis(2.2, 2.35, 2.45), x, 3.87, z, false, false);
}
// luzes: frias de teto (pontuais) + uma direcional suave com sombra
const LUZ_LAB = [];
for (const [x, z] of [[0, 1.8], [0, -2.6], [0, -7.0], [0, -10.6]]) { const l = new THREE.PointLight('#eaf4ff', 9, 11, 1.4); l.position.set(x, 3.5, z); S.add(l); LUZ_LAB.push(l); }
const dirLab = new THREE.DirectionalLight('#eef6ff', .9); dirLab.position.set(-3, 8, 4); dirLab.target.position.set(0, 0, -4); dirLab.castShadow = true;
dirLab.shadow.mapSize.set(2048, 2048); Object.assign(dirLab.shadow.camera, { left: -8, right: 8, top: 10, bottom: -10, near: 1, far: 30 }); dirLab.shadow.bias = -.0005; dirLab.shadow.normalBias = .03; dirLab.shadow.radius = 3; S.add(dirLab, dirLab.target);
const hemiLab = new THREE.HemisphereLight('#e6f0f5', '#8a949a', .75); S.add(hemiLab);
// CÁPSULAS: base com anel de LED, vidro aberto, tampa e mangueiras até o teto, placa com o código
const CAPS = [];
function capsula(x, z, cod) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
  const m = (geo, mat, px, py, pz, sh = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  m(new THREE.CylinderGeometry(.6, .66, .2, 40), grafite, 0, .1, 0);
  const led = m(new THREE.TorusGeometry(.56, .018, 8, 48), emis(.3, 2.2, 2.0), 0, .205, 0, false); led.rotation.x = Math.PI / 2;
  m(new THREE.CylinderGeometry(.5, .5, .04, 40), inox, 0, .22, 0);
  const vd = m(new THREE.CylinderGeometry(.5, .5, 2.12, 40, 1, true), vidro, 0, 1.3, 0, false);
  m(new THREE.CylinderGeometry(.58, .58, .24, 40), inox, 0, 2.48, 0); m(new THREE.CylinderGeometry(.36, .5, .14, 40), grafite, 0, 2.66, 0);
  for (const a of [0, 2.1, 4.2]) { const tb = m(new THREE.CylinderGeometry(.035, .035, 1.2, 10), grafite, Math.cos(a) * .22, 3.3, Math.sin(a) * .22); tb.rotation.z = Math.cos(a) * .1; }
  for (const k of [-1, 1]) m(new THREE.BoxGeometry(.012, 1.9, .012), brilhoVidro, k * .5 * Math.sin(.7), 1.3, .5 * Math.cos(.7) * (k > 0 ? 1 : 1), false).position.x = k * .34;
  const pl = ctex(256, 96, gg => { gg.fillStyle = '#20262b'; gg.fillRect(0, 0, 256, 96); gg.fillStyle = '#7de3d6'; gg.font = '800 54px RC'; gg.textAlign = 'center'; gg.fillText(cod, 128, 68); });
  const placa = m(new THREE.PlaneGeometry(.32, .12), new THREE.MeshBasicMaterial({ map: pl }), 0, .1, .675, false); g.userData = { led, placa, vd };
  CAPS.push({ g, x, z, cod, led }); return g;
}
const CAP_Z = [-1.0, -3.2, -5.4, -7.6];
CAP_Z.forEach((z, i) => { capsula(-1.85, z, 'D-0' + (2 * i + 1)); capsula(1.85, z, 'D-0' + (2 * i + 2)); });
CAPS.forEach(c => { c.g.rotation.y = c.x < 0 ? Math.PI / 2 : -Math.PI / 2; });     // placa virada pro corredor
const RAFA_CAP = CAPS.find(c => c.cod === 'D-05');                                  // o Rafa: fila da esquerda, terceira cápsula
// ANEL MAGNÉTICO da Lívia no fundo do corredor: plataforma, dois anéis com bobinas, brilho lilás
const ANEL_Z = -10.4, ANEL_Y = 1.55;
const anelG = new THREE.Group(); anelG.position.set(0, ANEL_Y, ANEL_Z); S.add(anelG);
add(new THREE.CylinderGeometry(1.25, 1.35, .22, 48), grafite, 0, .11, ANEL_Z); { const r = add(new THREE.TorusGeometry(1.18, .02, 8, 64), emis(1.6, .9, 2.4), 0, .225, ANEL_Z, false, false); r.rotation.x = Math.PI / 2; }
const aneis = [0, 1].map(i => { const a = new THREE.Group(); anelG.add(a);
  const t = new THREE.Mesh(new THREE.TorusGeometry(1.12 - i * .14, .075, 16, 72), inox); t.castShadow = true; a.add(t);
  const gl = new THREE.Mesh(new THREE.TorusGeometry(1.12 - i * .14, .03, 8, 72), emis(1.7, 1.0, 2.6)); gl.position.z = .07; a.add(gl);
  for (let k = 0; k < 12; k++) { const ang = k / 12 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(.16, .2, .2), grafite); b.position.set(Math.cos(ang) * (1.12 - i * .14), Math.sin(ang) * (1.12 - i * .14), 0); b.rotation.z = ang; a.add(b); }
  return a; });
for (const sd of [-1, 1]) { add(new THREE.BoxGeometry(.18, ANEL_Y, .3), grafite, sd * 1.25, ANEL_Y / 2, ANEL_Z); }
const luzLivia = new THREE.PointLight('#c79bff', 2, 6, 1.5); luzLivia.position.set(0, 1.6, ANEL_Z + 1.2); S.add(luzLivia);
// CADEIRAS com algema (a da Tainá e a vazia do Rafa), de frente pro corredor
const CAD_T = [0, 1.75], CAD_R = [-1.05, 1.75];
const algemas = [];
function cadeira(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
  const m = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  m(rbox(.52, .07, .5, .03), grafite, 0, .36, 0); m(rbox(.5, .62, .06, .03), grafite, 0, .72, .25);
  for (const [a, b] of [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]]) m(new THREE.CylinderGeometry(.022, .022, .36, 10), inox, a, .18, b);
  const al = [];
  for (const sd of [-1, 1]) { m(rbox(.07, .05, .44, .02), inox, sd * .29, .6, -.02); m(new THREE.CylinderGeometry(.018, .018, .24, 8), inox, sd * .29, .48, .14);
    const c = new THREE.Group(); c.position.set(sd * .29, .645, -.1); g.add(c);                     // algema: aro aberto que gira
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.06, .012, 8, 24, Math.PI * 1.6), inox); aro.rotation.y = Math.PI / 2; c.add(aro); al.push(c); }
  algemas.push(al); return g;
}
const cadT = cadeira(...CAD_T), cadR = cadeira(...CAD_R);
// CONSOLE da doutora (monitor com o gráfico) e o BOTÃO do bloqueador; o BLOQUEADOR: torre com antena e anéis
const monCan = document.createElement('canvas'); monCan.width = 768; monCan.height = 480; const monG = monCan.getContext('2d');
const monTex = new THREE.CanvasTexture(monCan); monTex.colorSpace = THREE.SRGBColorSpace;
let monUlt = '';
function telaMonitor(modo, t) {   // 'ecg' | 'ruido' | 'isolado' | 'aprovada'
  const k = modo + Math.floor(t * 12); if (k === monUlt) return; monUlt = k; const g = monG;
  g.fillStyle = '#0b1418'; g.fillRect(0, 0, 768, 480); g.fillStyle = '#7de3d6'; g.font = '800 34px RC'; g.fillText('PROTOCOLO SENTIDO · TESTE 07', 28, 52);
  g.strokeStyle = 'rgba(125,227,214,.18)'; g.lineWidth = 1; for (let x = 0; x < 768; x += 32) { g.beginPath(); g.moveTo(x, 80); g.lineTo(x, 400); g.stroke(); } for (let y = 80; y <= 400; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(768, y); g.stroke(); }
  g.lineWidth = 4; g.strokeStyle = modo === 'ruido' ? '#9aa8ad' : '#2fe3c8'; g.beginPath();
  for (let x = 0; x < 768; x += 3) { const u = x / 768 * 6 + t * .8; let y = 240;
    if (modo === 'ruido') y += (Math.sin(x * .9 + t * 40) * 50 + Math.sin(x * .37 + t * 17) * 40) * (.6 + .4 * Math.sin(x * .05));
    else { const f = u % 1; y -= f > .42 && f < .47 ? -50 : f > .47 && f < .52 ? 130 : f > .52 && f < .56 ? -40 : 8 * Math.sin(f * 6.28); }
    x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  if (modo === 'isolado' || modo === 'aprovada') { g.fillStyle = '#2fe3c8'; g.font = '800 46px RC'; g.fillText('SINAL ISOLADO ✓', 28, 455); }
  if (modo === 'aprovada') { g.save(); g.translate(560, 300); g.rotate(-.2); g.strokeStyle = '#ff5a4a'; g.lineWidth = 8; g.strokeRect(-150, -48, 300, 96); g.fillStyle = '#ff5a4a'; g.font = '800 56px RC'; g.textAlign = 'center'; g.fillText('APROVADA', 0, 20); g.restore(); }
  if (modo === 'ruido') { g.fillStyle = '#ffb347'; g.font = '800 40px RC'; g.fillText('BLOQUEADOR: LIGADO', 28, 455); }
  monTex.needsUpdate = true;
}
telaMonitor('ecg', 0);
const CONS = [1.35, 2.55], CEC_P = [CONS[0] - .48 * .62, CONS[1] - .88 * .62];
{ const g = new THREE.Group(); g.position.set(CONS[0], 0, CONS[1]); g.rotation.y = Math.PI + .5; S.add(g);
  const m = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  m(rbox(1.3, .08, .62, .03), std('#e4e9eb', { roughness: .4 }), 0, .9, 0); m(rbox(1.22, .86, .56, .03), grafite, 0, .45, 0);
  m(rbox(.9, .58, .05, .02), grafite, 0, 1.36, -.2); const tela = m(new THREE.PlaneGeometry(.84, .52), new THREE.MeshBasicMaterial({ map: monTex, toneMapped: false }), 0, 1.36, -.172); tela.castShadow = false;
  m(new THREE.CylinderGeometry(.03, .04, .3, 10), grafite, 0, 1.05, -.2);
  // botão vermelho com anel zebrado
  const zeb = ctex(128, 128, gg => { for (let i = 0; i < 16; i++) { gg.fillStyle = i % 2 ? '#1a1a1a' : '#f2c230'; gg.beginPath(); gg.moveTo(64, 64); gg.arc(64, 64, 64, i / 16 * 6.283, (i + 1) / 16 * 6.283); gg.fill(); } });
  const zb = m(new THREE.CylinderGeometry(.11, .11, .02, 32), std('#fff', { map: zeb, roughness: .5 }), .38, .95, .12);
  const bt = m(new THREE.CylinderGeometry(.065, .07, .05, 32), std('#d8261e', { roughness: .35 }), .38, .985, .12); g.userData = { bt, zb, tela }; S.userData.console = g; }
const BLOQ = [1.25, .3];
const bloq = new THREE.Group(); bloq.position.set(BLOQ[0], 0, BLOQ[1]); S.add(bloq);
{ const m = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; bloq.add(o); return o; };
  m(new THREE.CylinderGeometry(.28, .34, .3, 24), grafite, 0, .15, 0); m(new THREE.CylinderGeometry(.06, .06, 1.6, 12), inox, 0, 1.05, 0);
  for (let i = 0; i < 4; i++) { const r = m(new THREE.TorusGeometry(.2 - i * .03, .022, 8, 32), inox, 0, 1.0 + i * .22, 0); r.rotation.x = Math.PI / 2; }
  bloq.userData.luzes = [0, 1, 2, 3].map(i => { const r = m(new THREE.TorusGeometry(.2 - i * .03, .01, 6, 32), emis(.2, .2, .2), 0, 1.025 + i * .22, 0); r.rotation.x = Math.PI / 2; return r; });
  m(new THREE.SphereGeometry(.08, 16, 12), inox, 0, 1.92, 0); bloq.userData.topo = m(new THREE.SphereGeometry(.05, 12, 10), emis(.3, .3, .3), 0, 2.0, 0); }
const luzBloq = new THREE.PointLight('#ffa040', 0, 4, 1.5); luzBloq.position.set(BLOQ[0], 1.6, BLOQ[1] + .2); S.add(luzBloq);
function bloqueador(on, t) {
  bloq.userData.luzes.forEach((r, i) => { const k = on ? .6 + .4 * Math.sin(t * 14 - i * 1.3) : 0; r.material.color.setRGB(.15 + 2.6 * k, .12 + 1.3 * k, .1 + .3 * k); });
  bloq.userData.topo.material.color.setRGB(on ? 2.8 : .3, on ? 1.2 : .3, on ? .3 : .3); luzBloq.intensity = on ? 2.2 + .6 * Math.sin(t * 14) : 0;
}
// TABLET da doutora: a tela mostra o vídeo viral (render target da cena da escola)
const rtVideo = new THREE.WebGLRenderTarget(540, 960, { colorSpace: THREE.SRGBColorSpace });
const tablet = new THREE.Group(); S.add(tablet);
{ const c = new THREE.Mesh(rbox(.2, .32, .012, .01), grafite); tablet.add(c); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.18, .3), new THREE.MeshBasicMaterial({ map: rtVideo.texture, toneMapped: false })); sc.position.z = .007; tablet.add(sc); tablet.userData.sc = sc; }
const luzTablet = new THREE.PointLight('#bfe6ff', 0, 1.2, 1.5); S.add(luzTablet);
// SERINGA (picada no pescoço)
const seringa = new THREE.Group(); seringa.scale.setScalar(1.6); S.add(seringa);
{ const corpo = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .12, 12), new THREE.MeshStandardMaterial({ color: '#e8f4f6', transparent: true, opacity: .7, roughness: .1 })); corpo.rotation.z = Math.PI / 2; seringa.add(corpo);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .08, 10), emis(.4, 1.6, 2.0)); liq.rotation.z = Math.PI / 2; liq.position.x = .01; seringa.add(liq); seringa.userData.liq = liq;
  const ag = new THREE.Mesh(new THREE.CylinderGeometry(.002, .002, .06, 6), inox); ag.rotation.z = Math.PI / 2; ag.position.x = .09; seringa.add(ag);
  const em = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .05, 6), inox); em.rotation.z = Math.PI / 2; em.position.x = -.08; seringa.add(em); }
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
// ---- SB: a lembrança (preto, só o Breu com contorno roxo)
const SB = new THREE.Scene(); SB.background = new THREE.Color('#020203');
const luzSB = new THREE.PointLight('#a77bff', 3, 6, 1.4); luzSB.position.set(-.6, 2.0, -.6); SB.add(luzSB); SB.add(new THREE.HemisphereLight('#1a1426', '#000', .3));
// ---- SK: cozinha de dia (bancada, azulejo, janela com sol); liquidificador (esq.) e rádio (dir.)
const SK = new THREE.Scene(); SK.background = new THREE.Color('#e8dcc4'); const addK = mkAdd(SK);
const hemiSK = new THREE.HemisphereLight('#fff4e0', '#7a6650', 1.1); SK.add(hemiSK);
const solSK = new THREE.DirectionalLight('#ffe2b0', 2.2); solSK.position.set(-2.5, 3.5, 2.5); solSK.target.position.set(0, .9, 0); solSK.castShadow = true; solSK.shadow.mapSize.set(2048, 2048);
Object.assign(solSK.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .5, far: 10 }); solSK.shadow.bias = -.0004; solSK.shadow.radius = 4; SK.add(solSK, solSK.target);
const KZ = 0;
{ const az = ctex(512, 512, g => { g.fillStyle = '#d8e6e0'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.fillStyle = `rgba(255,255,255,${.1 + rnd() * .15})`; g.fillRect(x + 4, y + 4, 56, 56); }
    g.strokeStyle = '#b9c8c2'; g.lineWidth = 5; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } grain(g, 512, 512, 3000, .05); }, [4, 2]);
  addK(new THREE.PlaneGeometry(3, 1.5), std('#fff', { map: az, roughness: .35 }), 0, 1.5, KZ - .42, false, true);
  addK(new THREE.PlaneGeometry(3, 1.4), P('#e9dcc0'), 0, 2.9, KZ - .42, false, true);
  const mad = ctex(512, 128, g => { g.fillStyle = '#b07a48'; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(90,50,20,${.1 + rnd() * .2})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = rnd() * 128; g.moveTo(0, y); g.bezierCurveTo(170, y + rnd() * 8, 340, y - rnd() * 8, 512, y); g.stroke(); } }, [2, 1]);
  addK(rbox(3, .06, .76, .02), std('#fff', { map: mad, roughness: .45 }), 0, .9, KZ - .04);
  addK(rbox(3, .86, .7, .02), P('#5f8f86'), 0, .43, KZ - .06);
  for (let x = -1.2; x <= 1.2; x += .6) { addK(new THREE.BoxGeometry(.56, .76, .01), P('#6fa39a'), x, .45, KZ + .3); addK(new THREE.BoxGeometry(.12, .02, .02), inox, x, .74, KZ + .31); }
  // janela à esquerda com luz do dia + vaso
  addK(new THREE.PlaneGeometry(.7, .6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.8) }), -1.05, 1.62, KZ - .41, false, false);
  for (const [w, h, x, y] of [[.78, .05, -1.05, 1.94], [.78, .05, -1.05, 1.3], [.05, .66, -1.43, 1.62], [.05, .66, -.67, 1.62], [.03, .6, -1.05, 1.62]]) addK(new THREE.BoxGeometry(w, h, .05), P('#f3efe6'), x, y, KZ - .39);
  addK(new THREE.CylinderGeometry(.06, .05, .12, 16), P('#c0623a'), -.9, .99, KZ - .25); for (let i = 0; i < 5; i++) { const f = addK(new THREE.SphereGeometry(.05, 10, 8), P('#4f8a3a'), -.9 + (i - 2) * .025, 1.1 + (i % 2) * .04, KZ - .25); f.scale.y = 1.4; }
  // potes e pano de prato à direita
  for (let i = 0; i < 3; i++) addK(new THREE.CylinderGeometry(.045, .045, .14 - i * .02, 16), P(['#e6d6b0', '#d9a066', '#f1e6cf'][i]), .95 + i * .11, .99 - i * .01, KZ - .28);
}
// liquidificador: base, jarra de vidro, vitamina de morango que gira, tampa, botões
const LQ = [-.19, KZ - .06];
const liquid = new THREE.Group(); liquid.position.set(LQ[0], .93, LQ[1]); SK.add(liquid);
{ const m = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; liquid.add(o); return o; };
  m(rbox(.2, .16, .2, .03), std('#2a2c30', { roughness: .4 }), 0, .08, 0); for (let i = 0; i < 3; i++) m(new THREE.CylinderGeometry(.012, .012, .01, 12), std(i === 2 ? '#e33' : '#bbb'), -.05 + i * .05, .1, .1).rotation.x = Math.PI / 2;
  m(new THREE.CylinderGeometry(.085, .07, .04, 24), std('#2a2c30'), 0, .18, 0);
  const vit = m(new THREE.CylinderGeometry(.068, .056, .2, 24), std('#e8737a', { roughness: .5 }), 0, .3, 0); liquid.userData.vit = vit;
  m(new THREE.CylinderGeometry(.088, .072, .34, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#eaf6f8', transparent: true, opacity: .28, roughness: .05, depthWrite: false, side: THREE.DoubleSide }), 0, .37, 0);
  m(new THREE.CylinderGeometry(.092, .092, .03, 24), std('#2a2c30'), 0, .555, 0); m(new THREE.CylinderGeometry(.03, .03, .03, 16), std('#2a2c30'), 0, .58, 0);
  const alca = m(new THREE.TorusGeometry(.07, .014, 8, 20, Math.PI), std('#2a2c30'), .1, .38, 0); alca.rotation.z = -Math.PI / 2;
  liquid.userData.bolhas = [...Array(14)].map(() => { const b = m(new THREE.SphereGeometry(.012, 8, 6), std('#f7c2c4', { roughness: .4 }), 0, .3, 0); b.castShadow = false; b.userData = { a: rnd() * 6, r: .02 + rnd() * .04, y: rnd() }; return b; }); }
// rádio antigo: caixa de madeira, tela de alto-falante, dial e antena
const RD = [.18, KZ - .1];
const radioK = new THREE.Group(); radioK.position.set(RD[0], .93, RD[1]); SK.add(radioK);
{ const m = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; radioK.add(o); return o; };
  m(rbox(.32, .2, .14, .03), P('#8a5a34'), 0, .1, 0);
  const tel = ctex(128, 128, g => { g.fillStyle = '#d9c9a2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#7a6a4a'; for (let y = 6; y < 128; y += 10) for (let x = 6; x < 128; x += 10) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } });
  m(new THREE.PlaneGeometry(.15, .14), std('#fff', { map: tel }), -.07, .1, .071);
  const dial = ctex(128, 64, g => { g.fillStyle = '#f3e6c0'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#5a4630'; g.font = '700 12px RC'; for (let i = 0; i < 6; i++) { g.fillRect(10 + i * 21, 30, 2, 12); g.fillText(String(88 + i * 4), 4 + i * 21, 58); } g.fillStyle = '#d33'; g.fillRect(60, 18, 3, 30); });
  m(new THREE.PlaneGeometry(.1, .06), new THREE.MeshStandardMaterial({ map: dial, emissive: '#ffe9b0', emissiveIntensity: .35, emissiveMap: dial }), .08, .13, .071);
  for (const x of [.05, .11]) m(new THREE.CylinderGeometry(.018, .018, .02, 16), std('#3a2a1c'), x, .05, .075).rotation.x = Math.PI / 2;
  const ant = m(new THREE.CylinderGeometry(.004, .004, .34, 6), inox, .12, .34, -.03); ant.rotation.z = -.35; }
const ondaSinal = onda(SK, new THREE.Color(1.0, .78, .22), .016), ondaRuido = onda(SK, new THREE.Color(.62, .64, .66), .011, 320), ondaSinal2 = onda(SK, new THREE.Color(1.0, .8, .3), .03, 220, .25);
const notas = [...Array(5)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(64, 64, g => { g.fillStyle = '#f3b734'; g.strokeStyle = '#3a2a08'; g.lineWidth = 5; g.font = '800 54px serif'; g.textAlign = 'center'; g.strokeText('♪', 32, 50); g.fillText('♪', 32, 50); }), transparent: true, depthWrite: false })); s.scale.setScalar(.06); SK.add(s); return s; });
// ---- SF: festa à noite (sala escura, varal de lâmpadas, gente conversando em grupinhos)
const SF = new THREE.Scene(); SF.background = new THREE.Color('#120d14'); SF.fog = new THREE.Fog('#1a1220', 6, 22); const addF = mkAdd(SF);
const hemiSF = new THREE.HemisphereLight('#5a4466', '#1a1218', .55); SF.add(hemiSF);
{ const p = addF(new THREE.PlaneGeometry(14, 14), P('#3a2a26', { roughness: .6 }), 0, 0, -3, false, true); p.rotation.x = -Math.PI / 2;
  const pr = ctex(512, 512, g => { g.fillStyle = '#3d2c3e'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, 0, 30, 512); } grain(g, 512, 512, 3000, .06); }, [6, 2]);
  addF(new THREE.PlaneGeometry(14, 4), std('#fff', { map: pr, roughness: .8 }), 0, 2, -7.5, false, true);
  for (const sd of [-1, 1]) { const w = addF(new THREE.PlaneGeometry(14, 4), std('#fff', { map: pr.clone(), roughness: .8 }), sd * 4.2, 2, -2, false, true); w.rotation.y = -sd * Math.PI / 2; }
  addF(rbox(1.6, .06, .7, .02), P('#6a4a32'), 2.4, .82, -5.2); addF(rbox(1.5, .8, .6, .02), P('#4a3426'), 2.4, .4, -5.2);
  for (let i = 0; i < 7; i++) addF(new THREE.CylinderGeometry(.04, .03, .12, 12), P(['#d9433a', '#3a7ad9', '#f3b734'][i % 3]), 1.8 + i * .18, .91, -5.2 + (i % 2) * .15); }
const LAMP_F = [];
for (let i = 0; i < 26; i++) { const x = -3.8 + i * .3, y = 3.0 - .35 * Math.sin(i / 25 * Math.PI * 2.2) ** 2, z = -6.8 + (i % 2) * .4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.4, 1.7, .9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, y, z); s.scale.setScalar(.22); SF.add(s); LAMP_F.push(s); }
for (const [x, z, c] of [[-2.2, -4.5, '#ffb070'], [1.8, -2.5, '#ff8fb0'], [0, -1.0, '#ffc890'], [-1.0, 1.5, '#b090ff']]) { const l = new THREE.PointLight(c, 6, 7, 1.6); l.position.set(x, 2.8, z); SF.add(l); }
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
const TEMPOS = await fetch('../audio/a2ep3/tempos.json').then(r => r.json());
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
const rafa = criaBoneco(RAFA), taina = criaBoneco(TAINA), breu = criaBoneco(PESSOA), cecilia = criaBoneco(PESSOA), livia = criaBoneco(PESSOA, 1600);
const BREU = { cabelo: 'curto', calca: true, traje: 'terno', expr: 'medo', paleta: { pele: '#0d0b12', peleSh: '#08070c', peleLn: '#000', peleLt: '#151220', cab: '#050408', cabLn: '#000', cabHi: '#1a1426', cam: '#0b0a10', camSh: '#07060a', camLn: '#000', ber: '#09080d', berSh: '#060509', berLn: '#000', sapato: '#000', olho: '#b48cff', sob: '#000', boca: '#000' } };
const CEC = { cabelo: 'coque', traje: 'jaleco', calca: true, cilios: true, brinco: '#f4efe6', paleta: { pele: '#f0c4a0', peleSh: '#d6a17c', peleLn: '#9a6648', peleLt: '#fbdcc0', cab: '#2c2420', cabLn: '#120e0c', cabHi: '#6a5e58', cam: '#fbfcfc', camSh: '#d4dde0', camLn: '#7f8c90', costura: '#9aa6aa', camisa: '#2c3a5a', ber: '#2a2e3a', berSh: '#1e212a', berLn: '#101218', sapato: '#1a1a1e' } };
const LIV = { cabelo: 'liso', calca: true, cilios: true, paleta: { pele: '#c98f6a', peleSh: '#a8714f', peleLn: '#6e4530', peleLt: '#e0a984', cab: '#2a1c22', cabLn: '#0e080b', cabHi: '#6a4a62', cam: '#b89ae0', camSh: '#9a7cc4', camLn: '#5c4486', ber: '#6a5a8a', berSh: '#544870', berLn: '#2e2640', sapato: '#e8e4f0' } };
const TAI = { calca: true };
// Despertos dormindo nas cápsulas (bata cinza-azulada de paciente)
const PELES = [['#f0c4a0', '#d6a17c', '#9a6648'], ['#8d5a3b', '#734429', '#4a2a18'], ['#c98f6a', '#a8714f', '#6e4530'], ['#5e3a26', '#4a2c1c', '#2a160c'], ['#e6b089', '#c78e66', '#94603e'], ['#b97a4f', '#95603b', '#6a3f22'], ['#f3d0b4', '#dcae8e', '#a87a5a']];
const CABS = [['crespo', '#1e1410'], ['curto', '#3a2a1c'], ['liso', '#5a3a22'], ['coque', '#121010'], ['careca', '#000'], ['curto', '#7a6a5a'], ['liso', '#c9a060']];
const bata = (i) => ({ cabelo: CABS[i][0], calca: true, cilios: CABS[i][0] === 'liso' || CABS[i][0] === 'coque', paleta: { pele: PELES[i][0], peleSh: PELES[i][1], peleLn: PELES[i][2], cab: CABS[i][1], cabLn: '#0a0806', cam: '#aac0cb', camSh: '#8ea6b3', camLn: '#5a707c', ber: '#93aab6', berSh: '#7a909c', berLn: '#4a5e68', sapato: '#dfe6ea' } });
const DORM = CAPS.filter(c => c !== RAFA_CAP).map((c, i) => ({ b: criaBoneco(PESSOA, 1024), o: bata(i % 7), c, ph: rnd() * 6 }));
// festa: grupinhos conversando; "tu" de costas no meio
const FESTA = [[-1.6, -3.6, '#d9433a', 'liso'], [-1.0, -3.9, '#3a7ad9', 'curto'], [-1.35, -4.4, '#f3b734', 'crespo'], [1.2, -3.2, '#6fbf73', 'coque'], [1.75, -3.55, '#e07ab0', 'curto'], [1.4, -4.1, '#8a6ad9', 'bone'],
  [-1.2, -5.4, '#e8e4dc', 'liso'], [.35, -5.8, '#d97a3a', 'crespo'], [2.6, -5.9, '#4ab0b0', 'curto']].map(([x, z, cor, cab], i) => {
  const p = PELES[i % 7]; const b = criaBoneco(PESSOA, 900); SF.add(b.grupo, b.ao);
  return { b, x, z, o: { cabelo: cab, calca: true, cilios: cab === 'liso' || cab === 'coque', paleta: { pele: p[0], peleSh: p[1], peleLn: p[2], cab: ['#1e1410', '#3a2a1c', '#7a4a2a'][i % 3], cabLn: '#0a0806', cam: cor, camSh: cor, camLn: '#2a1a14', ber: '#2e3442', berSh: '#22262f', berLn: '#101218', sapato: '#efe8dc' } }, ph: rnd() * 6 }; });
const TU = criaBoneco(PESSOA, 1400); SF.add(TU.grupo, TU.ao);
const TU_O = { cabelo: 'curto', calca: true, paleta: { pele: '#c98f6a', peleSh: '#a8714f', peleLn: '#6e4530', cab: '#2a1c14', cabLn: '#0a0806', cam: '#f3b734', camSh: '#d99a1e', camLn: '#6a4a08', ber: '#3a4a6a', berSh: '#2a364e', berLn: '#141a26', sapato: '#efe8dc' } };
const CHAMA = FESTA[6];          // quem chama o nome (lá no fundo)
// escola: o Kauã (de costas, moletom verde-folha) agachado com a mão no asfalto + alunos de uniforme
const kaua = criaBoneco(PESSOA, 1400); SE.add(kaua.grupo, kaua.ao);
const KAUA = { cabelo: 'curto', tufos: true, semShort: true, traje: 'moletom', mochila: '#2f4a7a', calca: true, paleta: { pele: '#8d5a3b', peleSh: '#734429', peleLn: '#4a2a18', peleLt: '#a86c48', cab: '#1e1410', cabLn: '#050302', cabHi: '#4a3628', cam: '#5aa63f', camSh: '#468a30', camLn: '#1f4a18', cordao: '#f2f2ee', ber: '#3a3e48', berSh: '#2a2d35', berLn: '#14161a', sapato: '#f07a2a' } };
const ALUNOS = [[-1.6, -1.6], [1.5, -1.4], [-2.2, -3.8], [2.3, -3.4], [-.9, -5.4], [1.1, -5.6]].map(([x, z], i) => { const p = PELES[(i + 2) % 7], b = criaBoneco(PESSOA, 900); SE.add(b.grupo, b.ao);
  return { b, x, z, o: { cabelo: ['liso', 'curto', 'crespo', 'coque', 'curto', 'liso'][i], calca: true, cilios: i % 3 === 0, paleta: { pele: p[0], peleSh: p[1], peleLn: p[2], cab: '#1e1410', cabLn: '#050302', cam: '#f4f4f1', camSh: '#d6d8da', camLn: '#7a7e84', ber: '#24324f', berSh: '#1a253c', berLn: '#0c1220', sapato: '#2a2a2e' } } }; });
// ---------------- luz geral e acabamento ilustrado (textura pintada + contorno) nos objetos sem textura
{ const linhaMat = new THREE.LineBasicMaterial({ color: '#2a170c', transparent: true, opacity: .26 }); const cache = {};
  for (const sc of [S, SK, SF, SE]) sc.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'BufferGeometry' || m.geometry.type === 'CircleGeometry' || m.layers.isEnabled(1) || ONDAS.some(o => o.m === m)) return;
    m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) > 9.5) return;
    if (m.material.isMeshStandardMaterial && !m.material.map && !m.material.transparent && m.material.metalness < .2 && m.material.roughness > .3) { const hx = '#' + m.material.color.getHexString(); cache[hx] = cache[hx] || pint(hx); m.material = m.material.clone(); m.material.map = cache[hx]; m.material.color.set('#fff'); }
    if (!m.material.transparent && m.geometry.type !== 'SphereGeometry' && m.geometry.type !== 'TubeGeometry' && m.geometry.type !== 'TorusGeometry' && m.geometry.type !== 'IcosahedronGeometry' && Math.max(s.x, s.y, s.z) < 6 && Math.max(s.x, s.y, s.z) > .08) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 35), linhaMat)); }); }
let ESC_LAB = 0;
function ambiente(qual) {
  const bloom = composer.passes[2]; bloom.threshold = qual === 'lab' ? .97 : .88; bloom.strength = qual === 'lab' ? .28 : .38;
  if (qual === 'lab') { renderer.toneMappingExposure = .82 - .6 * ESC_LAB; LUZ_LAB.forEach(l => l.intensity = 9 * (1 - ESC_LAB)); dirLab.intensity = .9 * (1 - ESC_LAB); hemiLab.intensity = .75 * (1 - .8 * ESC_LAB); }
  else if (qual === 'breu') renderer.toneMappingExposure = 1.0;
  else if (qual === 'cozinha') renderer.toneMappingExposure = 1.0;
  else if (qual === 'festa') renderer.toneMappingExposure = 1.15;
  else if (qual === 'escola') renderer.toneMappingExposure = .88;
}
const B = txt => { const v = TEMPOS.blocos[txt]; if (v === undefined) throw new Error('bloco? ' + txt); return v; };
const FALA = n => TEMPOS.falas[n];
const fala = (t, n) => { const f = FALA(n); return t > f[0] - .05 && t < f[1] + .05 && f[2].some(([w, a, b]) => t >= a && t <= b + .02); };
const bocaFala = (t, n) => fala(t, n) ? ((t * 7.5) % 1 < .5 ? 'O' : 'leve') : undefined;
const PW = (n, i) => FALA(n)[2][i][1];
const PALDEPOIS = (w, t0) => { const p = TEMPOS.palavras.find(x => x[1] >= t0 && x[0].toLowerCase().startsWith(w.toLowerCase())); if (!p) throw new Error('palavra? ' + w); return p[1]; };
// pulsos/veias trocam de cena junto com o plano
[...PUL.flatMap(p => [p.p, p.a]), ...VEIAS].forEach(s => ESC_DIN.push(s)); ONDAS.forEach(o => ESC_DIN.push(o.m));
let cenaSprites = S;
function spritesPara(cena) { if (cena === cenaSprites) return; PUL.forEach(p => cena.add(p.p, p.a)); VEIAS.forEach(s => cena.add(s)); cenaSprites = cena; }
const VISAO = { visao: 1, vk: .62, rimC: [.1, .9, .8], rim: .45, rd: [-.55, .75] }, CINZA_B = { visao: 1, vk: .5, rimC: [.35, .38, .4], rim: .3 };
// ================================================ PLANOS
const videoUI = document.getElementById('video'), videoViews = document.getElementById('views');
const em = (b, sc) => { if (b.grupo.parent !== sc) sc.add(b.grupo, b.ao); };
const ondasF = FESTA.map(() => onda(SF, new THREE.Color(.78, .76, .82), .013, 90, .8)), ondaNome = onda(SF, new THREE.Color(1.05, .78, .22), .024, 240);
const cons = S.userData.console;
const capY = 0.27;                                                     // pés dentro da cápsula (em cima da base)
const tWarp = t => t + .16 * Math.sin(t * 3.3) + .07 * Math.sin(t * 7.9);   // o coração "esquisito" do Rafa: ritmo irregular
function dormentes(t, k, bpm = 38, mostra = true) {                   // os Despertos nas cápsulas, flutuando de leve
  for (const d of DORM) { if (!mostra) continue; const c = d.c; em(d.b, S); d.b.poe(c.x, capY + .025 * Math.sin(t * .8 + d.ph), c.z, c.x < 0 ? Math.PI / 2 : -Math.PI / 2); d.pose = { ...d.o, expr: 'dormindo', bracos: [[10, 0], [10, 0]], inclina: 4 * Math.sin(d.ph) };
    if (k > 0) d.pulsa = [bpm + d.ph * 2, k]; else d.pulsa = null; }
}
function rafaNaCapsula(t, extra = {}) { em(rafa, S); const c = RAFA_CAP; rafa.poe(c.x, capY + .025 * Math.sin(t * .8), c.z, Math.PI / 2); return { expr: 'dormindo', bracos: [[10, 0], [10, 0]], inclina: 5, ...extra }; }
function anelLivia(t) { aneis[0].rotation.set(.25 * Math.sin(t * .5), .3 * Math.sin(t * .4), t * .4); aneis[1].rotation.set(-.3 * Math.sin(t * .45 + 1), .25 * Math.sin(t * .6), -t * .3); }
function liviaFlutua(t, rumo = 0) { em(livia, S); livia.poe(0, ANEL_Y - .78 + .06 * Math.sin(t * 1.1), ANEL_Z, rumo); return { ...LIV, expr: 'dormindo', bracos: [[34, -10], [34, -10]], pernas: [[6, 14], [-4, 22]], inclina: 3 * Math.sin(t * .7), corpo: 2 * Math.sin(t * .5) }; }
function escola(t, kv, camRef) {                                      // o vídeo viral: a árvore brota do asfalto
  cresceArvore(kv, t); const susto = kv > .12;
  kaua.poe(ARV[0] + .05, -.23, ARV[1] + 1.3, Math.PI); kaua.respira = true;
  const pK = { ...KAUA, agacha: true, pernas: [[4, 0], [4, 0]], bracos: [[10, 0], [22, 18]], maos: [false, true], inclina: 6, corpo: 4, vista: 'costas' };
  ALUNOS.forEach((a, i) => { const recua = susto ? .5 * eOut(lin(kv, .12, .5)) : 0, dx = a.x - ARV[0], dz = a.z - ARV[1], dl = Math.hypot(dx, dz);
    a.b.poe(a.x + dx / dl * recua, 0, a.z + dz / dl * recua, Math.atan2(-dx, -dz));
    a.pose = { ...a.o, expr: susto ? (i % 2 ? 'susto' : 'medo') : 'neutro', bracos: susto ? (i === 1 ? [[8, 0], [128, -140]] : [[40 + 10 * i, -100], [40 + 10 * i, -100]]) : [[8, 0], [8, 0]], celular: i === 1, maos: susto ? [true, true] : [false, false] }; });
  return pK;
}
window.renderFrame = async (t) => {
  let tabModo = 'ots', cp, lk, fov = 40, ap = .05, shake = 0, flash = 0, cena = S, foco = null, rola = 0, sentido = 0, sepia = 0, escuro = 0, chiado = 0, cinza = 0, flashCor = '#fff8ea', vid = 0, camVideo = false;
  const ROT = [], poses = {}, depois = [], posCam = [], luzX = new Map(); ANEL = 1; ESC_LAB = 0;
  iPul = 0; iVeia = 0; PUL.forEach(p => { p.p.visible = p.a.visible = false; }); VEIAS.forEach(s => s.visible = false); ONDAS.forEach(o => o.m.visible = false);
  titulo.style.opacity = 0; videoUI.style.opacity = 0; tablet.visible = false; seringa.visible = false; luzTablet.intensity = 0;
  for (const b of BONECOS) { b.some(); b.frente = 0; } for (const d of DORM) d.pulsa = null;
  bloqueador(false, t); telaMonitor('ecg', t); anelLivia(t); luzLivia.intensity = 2 + .4 * Math.sin(t * 2.2);
  cons.userData.bt.position.y = .985; algemas[0].forEach(c => c.rotation.x = 0); algemas[1].forEach(c => c.rotation.x = -1.3);
  liquid.userData.vit.rotation.y = 0; notas.forEach(s => s.visible = false);
  const vT = p => poses.taina = p;
  const sentaT = (ex = {}) => { em(taina, S); taina.poe(CAD_T[0], -.115, CAD_T[1], Math.PI); taina.frente = .2; vT(sentado({ ...TAI, ...ex }, ex.lado || {})); };

  if (t < B('A ÚLTIMA COISA')) {                             // 1. GANCHO: a Tainá acorda presa numa cadeira; a cadeira do lado (do Rafa) está vazia
    ambiente('lab'); dormentes(t, 0);
    const ta = B('ACORDOU,') + .1, kAc = lin(t, ta, ta + .5);
    if (t < B('E O RAFA')) {
      sentaT({ expr: t < ta ? 'dormindo' : t < ta + .7 ? 'susto' : 'medo', inclina: 14 * (1 - eOut(kAc)), sangue: .25, bracos: [[8, -32], [8, -32]], olhar: t > B('PRESAS NUMA CADEIRA.') ? .7 * Math.sin((t - B('PRESAS NUMA CADEIRA.')) * 4) : 0 });
      if (t > B('PRESAS NUMA CADEIRA.')) shake = .002 * Math.max(0, Math.sin(t * 18));
      const k = ease(lin(t, 0, B('E O RAFA'))); cp = L3([.15, 2.65, -.35], [.32, 2.2, .1], k); lk = [0, .85, 1.75]; fov = 38; ap = .04; foco = new THREE.Vector3(CAD_T[0], .9, CAD_T[1]);
      if (t > B('PRESAS NUMA CADEIRA.')) ROT.push(['alg', 'trec! trec!', [-.02, 1.0, 1.45], lin(t, B('PRESAS NUMA CADEIRA.'), B('PRESAS NUMA CADEIRA.') + .15) * (1 - lin(t, B('E O RAFA') - .3, B('E O RAFA')))]);
    } else {                                                 // ela olha pro lado: a cadeira do Rafa, algemas abertas
      sentaT({ expr: 'medo', sangue: .25, bracos: [[8, -32], [8, -32]], olhar: -1, inclina: -3 });
      const k = lin(t, B('E O RAFA'), B('A ÚLTIMA COISA')); cp = L3([-.15, 1.25, .25], [-.2, 1.22, .45], k); lk = [-.55, .9, 1.75]; fov = 42; ap = .08; foco = new THREE.Vector3(CAD_R[0], .8, CAD_R[1]);
    }
  } else if (t < B('EM VOLTA DELA,')) {                     // 2. a lembrança: no escuro, o coração do Breu… com medo
    ambiente('breu'); cena = SB; spritesPara(SB); sentido = 1; escuro = .85; em(breu, SB);
    poses.breu = { ...BREU, expr: 'medo', bracos: [[30, -8], [64, -8]], maos: [true, true], olhar: -.3 }; breu.poe(0, 0, 0, .2);
    luzSB.intensity = 2.5 + 1.5 * Math.sin(t * 9) * Math.sin(t * 3.1);
    depois.push(() => pulsar(t, breu, poses.breu, 176, 1.3, .1, true, new THREE.Color(.75, .45, 1.0)));
    luzX.set(breu, { rim: 2.0, rimC: [.9, .4, 2.0], min: [.02, .02, .03] });
    const k = lin(t, B('A ÚLTIMA COISA'), B('EM VOLTA DELA,')); cp = L3([.4, 1.45, 3.6], [.25, 1.55, 2.2], ease(k)); lk = [0, 1.25, 0]; fov = 40; ap = .02;
    if (t > B('COM MEDO.')) { cp = [.15, 1.6, 1.35]; lk = [0, 1.55, 0]; }
    shake = .002; ROT.push(['m176', '176 bpm', [-.05, 2.15, 0], lin(t, B('ERA O CORAÇÃO'), B('ERA O CORAÇÃO') + .2)]);
  } else if (t < B('E LÁ NO FUNDO,')) {                     // 3. em volta dela: dezenas de corações dormindo (visão) → as cápsulas (cor)
    ambiente('lab'); const tc = B('ERAM DESPERTOS.');
    const kv = t < tc ? lin(t, B('EM VOLTA DELA,'), B('EM VOLTA DELA,') + .6) : 1 - lin(t, tc, tc + .5); sentido = kv; escuro = .6 * kv;
    dormentes(t, kv); rafaNaCapsula(t); poses.rafa = rafaNaCapsula(t);
    if (t < B('BATENDO DEVAGAR…')) {                         // por cima do ombro dela: as fileiras acendem
      sentaT({ expr: 'focado', sangue: .25, bracos: [[8, -32], [8, -32]], vista: 'costas' });
      const k = lin(t, B('EM VOLTA DELA,'), B('BATENDO DEVAGAR…')); cp = L3([1.15, 1.75, 1.75], [1.05, 1.7, 1.45], k); lk = [-1.85, 1.25, -4.6]; fov = 50; ap = .03; foco = new THREE.Vector3(-1.85, 1.2, -3.2);
    } else if (t < tc) {                                     // travelling pela fileira da direita, rosto dormindo atrás do vidro
      const k = lin(t, B('BATENDO DEVAGAR…'), tc); escuro = .3; cp = L3([-.35, 1.78, -2.0], [-.2, 1.76, -2.2], ease(k)); lk = [1.85, 1.68, -3.2]; fov = 40; ap = .1; foco = new THREE.Vector3(1.85, 1.7, -3.2);
    } else {                                                 // a cor volta: o corredor de cápsulas
      const k = lin(t, tc, B('E LÁ NO FUNDO,')); cp = L3([0, 3.0, 2.6], [0, 2.8, 1.9], ease(k)); lk = [0, .9, -5]; fov = 58; ap = .02;
    }
    ANEL = 1.1; depois.push(() => { for (const d of DORM) if (d.pulsa) pulsar(t, d.b, d.pose, d.pulsa[0], d.pulsa[1], d.ph, false); if (sentido > .05) pulsar(tWarp(t), rafa, poses.rafa, 96, sentido * .9, 0, false); });
    for (const d of DORM) luzX.set(d.b, sentido > .5 ? VISAO : {}); if (sentido > .5) luzX.set(rafa, VISAO);
  } else if (t < FALA('cecilia1')[0] - .1) {                // 4. lá no fundo: a Lívia flutuando no anel de ímãs
    ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t);
    const k = lin(t, B('E LÁ NO FUNDO,'), FALA('cecilia1')[0]); poses.livia = liviaFlutua(t, Math.PI * (1 - .78 * ease(lin(t, B('UMA MENINA FLUTUANDO'), B('ANEL DE ÍMÃS.') + .5))));
    cp = L3([0, 1.7, -4.2], [0, 1.62, -6.8], ease(k)); lk = [0, 1.45, ANEL_Z]; fov = 40; ap = .05; foco = new THREE.Vector3(0, 1.4, ANEL_Z);
    luzX.set(livia, { rim: .6, rimC: [.8, .5, 1.2] });
  } else if (t < FALA('taina1')[0] - .05) {                 // 5. "fica calma. a gente só quer ajudar." (a doutora se abaixa até ela)
    ambiente('lab'); dormentes(t, 0); em(cecilia, S);
    sentaT({ expr: 'medo', sangue: .25, bracos: [[8, -32], [8, -32]], olhar: .7 });
    poses.cecilia = { ...CEC, expr: 'sorriso', boca: bocaFala(t, 'cecilia1'), bracos: [[30, -110], [30, -110]], maos: [false, false], inclina: -4, corpo: 6 }; cecilia.poe(.62, 0, 1.0, -.62);
    const k = lin(t, FALA('cecilia1')[0], FALA('taina1')[0]); cp = L3([.3, 1.52, 2.9], [.28, 1.5, 2.75], k); lk = [.62, 1.5, 1.0]; fov = 36; ap = .14; foco = new THREE.Vector3(.62, 1.5, 1.0);
  } else if (t < B('AÍ A DOUTORA')) {                       // 6. "teu coração tá a cinquenta e oito… tu acredita mesmo nisso. isso é pior."
    ambiente('lab'); dormentes(t, 0); em(cecilia, S);
    poses.cecilia = { ...CEC, expr: t > PW('taina1', 8) ? 'convencido' : 'sorriso', bracos: [[30, -110], [30, -110]], inclina: -4, corpo: 6 }; cecilia.poe(.62, 0, 1.0, -.62);
    const t58 = PW('taina1', 4), tAc = PW('taina1', 7), tPi = PW('taina1', 11);
    if (t < tAc) {                                           // por cima do ombro da Tainá: o peito da doutora bate a 58, calmo
      sentaT({ expr: 'convencido', sangue: .25, bracos: [[8, -32], [8, -32]], boca: bocaFala(t, 'taina1'), vista: 'costas' });
      sentido = .55 * lin(t, FALA('taina1')[0], FALA('taina1')[0] + .6); depois.push(() => pulsar(t, cecilia, poses.cecilia, 58, sentido / .55, 0, false));
      if (t > t58) ROT.push(['c58', '58 bpm', [.5, 1.95, 1.0], lin(t, t58, t58 + .2)]);
      cp = [.3, 1.48, 2.85]; lk = [.62, 1.38, 1.0]; fov = 36; ap = .1; foco = new THREE.Vector3(.62, 1.3, 1.0);
    } else {                                                 // close da Tainá: seca… e depois com medo
      sentaT({ expr: t > tPi - .1 ? 'medo' : 'convencido', sangue: .25, bracos: [[8, -32], [8, -32]], boca: bocaFala(t, 'taina1'), olhar: .6, inclina: t > tPi ? 4 : -3 });
      const k = lin(t, tAc, B('AÍ A DOUTORA')); cp = L3([.5, 1.28, .85], [.46, 1.27, .95], k); lk = [0, 1.22, 1.75]; fov = 36; ap = .16; foco = new THREE.Vector3(0, 1.25, 1.75);
    }
  } else if (t < B('SABE QUANDO ALGUÉM')) {                 // 7. a doutora aperta o botão… e o mundo da Tainá vira chiado
    ambiente('lab'); dormentes(t, 0); em(cecilia, S); const tb = PALDEPOIS('botão', B('APERTOU UM BOTÃO…')) + .15, on = t > tb;
    bloqueador(on, t); telaMonitor(on ? 'ruido' : 'ecg', t); if (t > tb && t < tb + .25) cons.userData.bt.position.y = .97;
    if (t < B('E O MUNDO DA TAINÁ')) {                        // close do botão e da mão (a doutora, de 3/4, aperta)
      poses.cecilia = { ...CEC, expr: t > tb ? 'convencido' : 'focado', bracos: [[8, 0], [62 - 12 * lin(t, tb - .3, tb), -40]], maos: [false, true] }; cecilia.poe(CEC_P[0], 0, CEC_P[1], .5);
      const btW = cons.userData.bt.getWorldPosition(new THREE.Vector3());
      if (t < tb - .45) { const k = lin(t, B('AÍ A DOUTORA'), tb - .45); cp = L3([CONS[0] + 1.7, 1.75, CONS[1] - 1.3], [CONS[0] + 1.55, 1.7, CONS[1] - 1.15], k); lk = [CEC_P[0] + .15, 1.2, CEC_P[1] + .25]; fov = 42; ap = .06; foco = new THREE.Vector3(CEC_P[0], 1.3, CEC_P[1]); }
      else { cp = [btW.x + .32, btW.y + .3, btW.z - .38]; lk = [btW.x, btW.y, btW.z]; fov = 40; ap = .16; foco = btW.clone(); }
      if (on) { ROT.push(['clic', 'clic!', [btW.x + .05, btW.y + .14, btW.z], lin(t, tb, tb + .1) * (1 - lin(t, tb + .7, tb + .9))]); shake = .003 * (1 - lin(t, tb, tb + .5)); }
    } else {                                                 // a Tainá: o mundo vira estática verde-água
      cecilia.poe(.62, 0, 1.0, -.62); poses.cecilia = { ...CEC, expr: 'sorriso', bracos: [[8, 0], [8, 0]] };
      const kc = lin(t, B('E O MUNDO DA TAINÁ'), B('VIROU CHIADO.') + .3); sentido = 1; chiado = .25 + .4 * kc;
      sentaT({ expr: 'dor', sangue: .35 + .5 * kc, bracos: [[8, -32], [8, -32]], inclina: 6 * Math.sin(t * 9) * kc });
      cp = L3([.08, 1.33, .95], [.06, 1.31, 1.12], kc); lk = [0, 1.28, 1.75]; fov = 38; ap = .12; foco = new THREE.Vector3(0, 1.3, 1.75); shake = .004 * kc;
      luzX.set(taina, VISAO);
    }
  } else if (t < B('SÓ QUE O TEU CÉREBRO')) {               // 8. CIÊNCIA (dia a dia): liquidificador do lado do rádio; a música afunda no chiado
    ambiente('cozinha'); cena = SK; const tl = PALDEPOIS('liquidificador', B('LIGA O LIQUIDIFICADOR')) + .25, onL = t > tl;
    const kr = lin(t, B('E A MÚSICA SOME'), B('ISSO É RUÍDO.')), kI = lin(t, B('MAS TEM TANTA'), B('QUE TU NÃO ACHA ELA.')), ruido = onL ? Math.min(1, .25 + .75 * kr) * (1 + .35 * kI) : 0;
    if (onL) { liquid.userData.vit.rotation.y = t * 40; liquid.userData.bolhas.forEach((b, i) => { const d = b.userData, f = (t * 2.3 + d.y) % 1; b.position.set(Math.cos(d.a + t * 30) * d.r, .22 + f * .17, Math.sin(d.a + t * 30) * d.r); }); liquid.position.x = LQ[0] + Math.sin(t * 93) * .002; }
    const y0 = 1.6, x0 = RD[0] + .02, x1 = LQ[0] - .18, pS = [], pR = [], NS = 200;
    for (let i = 0; i < NS; i++) { const u = i / (NS - 1), x = x0 + (x1 - x0) * u; pS.push(new THREE.Vector3(x, y0 + .045 * Math.sin(u * 26 - t * 9) * Math.min(1, u * 6), KZ + .1)); }
    desenhaOnda(ondaSinal, pS, .016, 1); if (t > B('A MÚSICA CONTINUA LÁ.') && t < B('MAS TEM TANTA')) desenhaOnda(ondaSinal2, pS, .045, .35 + .15 * Math.sin(t * 8));
    if (ruido > 0) { for (let i = 0; i < 320; i++) { const u = i / 319, x = x1 + (x0 - x1) * u, fr = Math.floor(t * 24);
        const a = (Math.sin(u * 211 + fr * 1.7) + Math.sin(u * 97 - fr * 2.3) * .8 + Math.sin(u * 431 + fr) * .6) * .035 * ruido * Math.min(1, (1 - u) * 5 + .2);
        pR.push(new THREE.Vector3(x, y0 + a, KZ + .11)); } ondaRuido.m.material.color.setRGB(.5, .52, .55); desenhaOnda(ondaRuido, pR, .0045 + .002 * ruido, Math.min(.9, .45 + ruido)); }
    notas.forEach((s, i) => { if (onL && kr > .6) return; const f = (t * .5 + i / 5) % 1; s.visible = true; s.position.set(RD[0] - .02 - f * .25, 1.3 + f * .3 + .02 * Math.sin(t * 4 + i), KZ + .02); s.material.opacity = 1 - f; });
    if (t > B('ISSO É RUÍDO.')) { ROT.push(['ruido', 'ruído', [x1 + .12, y0 + .11, KZ + .1], lin(t, B('ISSO É RUÍDO.'), B('ISSO É RUÍDO.') + .2)]); }
    if (t > B('A MÚSICA CONTINUA LÁ.')) ROT.push(['sinal', 'música', [RD[0] - .02, y0 - .1, KZ + .1], lin(t, B('A MÚSICA CONTINUA LÁ.'), B('A MÚSICA CONTINUA LÁ.') + .2)]);
    const k = lin(t, B('SABE QUANDO ALGUÉM'), B('SÓ QUE O TEU CÉREBRO')); cp = L3([0, 1.3, 1.85], [0, 1.3, 1.65], ease(k)); lk = [0, 1.24, 0]; fov = 40; ap = .05; foco = new THREE.Vector3(0, 1.1, 0);
    if (onL) shake = .0015;
  } else if (t < B('E A TAINÁ CONHECIA')) {                 // 9. CIÊNCIA: festa barulhenta; o teu nome atravessa o ruído (efeito coquetel)
    ambiente('festa'); cena = SF; const tn = B('O TEU NOME.') - .55, kf = lin(t, B('ELE FILTRA'), B('ELE FILTRA') + .8), kn = lin(t, tn, tn + .7);
    FESTA.forEach((f, i) => { f.b.poe(f.x, 0, f.z, Math.atan2(-(f.x - (FESTA[(i % 3 === 2 ? i - 2 : i + 1)].x)), -(f.z - FESTA[(i % 3 === 2 ? i - 2 : i + 1)].z)));
      const fl = Math.sin(t * (5 + i) + f.ph) > 0; poses['f' + i] = { ...f.o, expr: i % 4 === 0 ? 'sorriso' : i % 4 === 1 ? 'convencido' : 'neutro', boca: fl ? 'O' : 'leve', bracos: [[8 + 18 * (i % 2), -20 * (i % 3)], [30 + 20 * Math.sin(t * 2 + i), -60 - 20 * (i % 2)]], maos: [false, i % 2 === 0] };
      const h = new THREE.Vector3(f.x, 1.72, f.z), pts = []; for (let j = 0; j < 90; j++) { const u = j / 89; pts.push(new THREE.Vector3(h.x + (u - .5) * .55, h.y + .18 + .05 * Math.sin(u * 40 + t * 16 + i) * Math.sin(u * 3.14) + .02 * Math.sin(u * 140 + t * 30), h.z)); }
      desenhaOnda(ondasF[i], pts, .013, .85 * (1 - .8 * kf)); });
    CHAMA.b.poe(CHAMA.x, 0, CHAMA.z, 0); poses.f6 = { ...CHAMA.o, expr: 'sorriso', boca: t > tn && t < tn + .7 ? 'O' : 'leve', bracos: [[8, 0], [150, -150]], maos: [false, true] };
    TU.poe(.2, 0, -2.4, Math.PI); const vira = lin(t, B('O TEU NOME.') + .1, B('O TEU NOME.') + .5);
    poses.tu = { ...TU_O, expr: vira > .5 ? 'susto' : 'neutro', bracos: [[8, 0], [40, -60]], maos: [false, true], vista: vira > .5 ? 'tq' : 'costas', vd: -1 };
    if (t > tn) { const a = new THREE.Vector3(CHAMA.x, 1.85, CHAMA.z), b = new THREE.Vector3(.15, 1.8, -2.4), pts = [], m = Math.min(1, kn * 1.2);
      for (let j = 0; j < 240; j++) { const u = j / 239 * m, p = a.clone().lerp(b, u); p.y += .25 * Math.sin(u * Math.PI) + .04 * Math.sin(u * 60 - t * 14); pts.push(p); } desenhaOnda(ondaNome, pts, .024 + .01 * kf, 1);
      ROT.push(['nome', 'teu nome', [(CHAMA.x + .2) / 2, 2.45, (CHAMA.z - 2.4) / 2], lin(t, tn + .3, tn + .6)]); }
    if (t > B('ISSO SE CHAMA')) ROT.push(['coq', 'efeito coquetel', [0, 2.6, -3.4], lin(t, B('EFEITO COQUETEL.'), B('EFEITO COQUETEL.') + .2)]);
    LAMP_F.forEach((s, i) => s.material.opacity = .8 + .2 * Math.sin(t * 3 + i));
    if (t < B('TU AINDA ESCUTA')) { const k = lin(t, B('SÓ QUE O TEU CÉREBRO'), B('TU AINDA ESCUTA')); cp = L3([0, 2.4, 1.6], [0, 2.2, .9], ease(k)); lk = [0, 1.4, -4.2]; fov = 46; ap = .03; }
    else { const k = lin(t, B('TU AINDA ESCUTA'), B('E A TAINÁ CONHECIA')); cp = L3([.75, 1.85, 1.4], [.65, 1.85, .95], ease(k)); lk = [-.25, 1.65, -3.8]; fov = 44; ap = .05; foco = new THREE.Vector3(.2, 1.6, -2.4); }
  } else if (t < B('ELA ENCOSTOU')) {                        // 10. no meio do chiado, um coração esquisito; ela solta a algema e vai atrás
    ambiente('lab'); sentido = 1; dormentes(t, 1, 38); bloqueador(true, t); telaMonitor('ruido', t); poses.rafa = rafaNaCapsula(t);
    em(cecilia, S); cecilia.poe(CEC_P[0], 0, CEC_P[1], -2.6); poses.cecilia = { ...CEC, expr: 'focado', bracos: [[8, 0], [30, -100]] };
    const tE = B('ESQUISITO…'), tO = B('DESDE O ÔNIBUS.'), tP = B('ELA PUXOU A MÃO'), tS = B('E SEGUIU AQUELE CORAÇÃO'), tC = B('ATÉ A CÁPSULA');
    escuro = .55; chiado = t < tE ? .6 : t < tP ? .6 - .2 * lin(t, tO, tP) : .4 - .1 * lin(t, tS, tC + 1);
    ANEL = .8; depois.push(() => { for (const d of DORM) if (d.pulsa) pulsar(t, d.b, d.pose, d.pulsa[0], d.pulsa[1] * .35, d.ph, false); if (t > tE - .2) pulsar(tWarp(t), rafa, poses.rafa, 96, 2.4 * lin(t, tE - .2, tE + .3), 0, true); pulsar(tWarp(t) + .03, rafa, poses.rafa, 96, 1.6 * lin(t, tE - .2, tE + .3), 0, false); });
    for (const d of DORM) luzX.set(d.b, VISAO); luzX.set(rafa, VISAO); luzX.set(cecilia, VISAO);
    if (t < tE) {                                            // olhos fechados, concentrada, no chiado
      sentaT({ expr: 'dormindo', sangue: .7, bracos: [[8, -32], [8, -32]], inclina: -2 }); luzX.set(taina, VISAO);
      const k = lin(t, B('E A TAINÁ CONHECIA'), tE); cp = L3([.12, 1.32, 1.12], [.1, 1.31, 1.22], k); lk = [0, 1.28, 1.75]; fov = 38; ap = .12; foco = new THREE.Vector3(0, 1.3, 1.75);
    } else if (t < tP) {                                     // por trás dela: no fundo do chiado, UM pulso irregular
      sentaT({ expr: 'focado', sangue: .7, bracos: [[8, -32], [8, -32]], vista: 'costas' }); luzX.set(taina, VISAO);
      const k = lin(t, tE, tP); cp = L3([.75, 1.65, 1.6], [.6, 1.6, 1.0], ease(k)); lk = [-1.85, 1.35, -5.4]; fov = 40; ap = .05; foco = new THREE.Vector3(-1.85, 1.3, -5.4);
      chiado = .25; escuro = .7; if (t > tO) ROT.push(['raf', 'esquisito', [-1.6, 2.15, -5.4], lin(t, tO, tO + .2)]);
    } else if (t < tS) {                                     // a mão escorrega da algema frouxa
      const kp = lin(t, tP + .3, B('DA ALGEMA FROUXA.') + .2); algemas[0][0].rotation.x = -1.3 * eOut(kp);
      sentaT({ expr: 'focado', sangue: .7, bracos: [[8 + 30 * kp, -32 - 60 * kp], [8, -32]], maos: [kp > .5, false], olhar: -.4 }); luzX.set(taina, VISAO);
      cp = [-.8, 1.38, -.15]; lk = [-.1, 1.0, 1.75]; fov = 44; ap = .08; foco = new THREE.Vector3(-.2, .95, 1.7);
      if (kp > .3) ROT.push(['clac', 'clac!', [-.35, 1.0, 1.6], lin(kp, .3, .45) * (1 - lin(t, B('E SEGUIU AQUELE CORAÇÃO') - .3, B('E SEGUIU AQUELE CORAÇÃO')))]);
    } else {                                                 // andando no corredor, seguindo o coração; a cápsula do Rafa
      const k = lin(t, tS, B('ELA ENCOSTOU')), zT = 1.0 - 6.4 * k, xT = -1.05 * THREE.MathUtils.smoothstep(k, .6, 1);
      em(taina, S); vT(anda(t, 6.5, .7, { ...TAI, expr: 'focado', sangue: .8 })); taina.poe(xT, bob(t, 6.5, .7), zT, Math.PI - (k > .6 ? 1.3 * lin(k, .6, 1) : 0)); luzX.set(taina, VISAO);
      if (t < tC) { cp = [xT * .5 + .55, 1.95, zT + 3.3]; lk = [xT - .35, 1.05, zT - 3]; fov = 44; ap = .04; foco = new THREE.Vector3(xT, 1.2, zT); }
      else { sentido = 1 - lin(t, B('DO RAFA.'), B('ELA ENCOSTOU')); chiado *= sentido; cp = [.7, 1.6, -3.4]; lk = [-1.85, 1.35, -5.45]; fov = 40; ap = .08; foco = new THREE.Vector3(-1.85, 1.4, -5.4);
        if (sentido < .5) { for (const d of DORM) luzX.delete(d.b); luzX.delete(rafa); luzX.delete(taina); luzX.delete(cecilia); } }
    }
  } else if (t < FALA('cecilia2')[0] - .05) {                // 11. a mão no vidro… e o chiado PARA
    ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t); const tp = PALDEPOIS('parou', B('E O CHIADO PAROU.')), on = t < tp; bloqueador(on, t); telaMonitor(on ? 'ruido' : 'isolado', t);
    if (on) { sentido = .7; chiado = .4; luzX.set(taina, VISAO); luzX.set(rafa, VISAO); }
    em(taina, S); vT({ ...TAI, expr: on ? 'focado' : 'susto', sangue: .8, bracos: [[8, 0], [78, -8]], maos: [false, true], olhar: -.2 }); taina.poe(-1.08, 0, -5.4, -Math.PI / 2);
    depois.push(() => { if (on) pulsar(tWarp(t), rafa, poses.rafa, 96, .9, 0, false); });
    const k = lin(t, B('ELA ENCOSTOU'), FALA('cecilia2')[0]); cp = L3([-.35, 1.48, -4.35], [-.42, 1.46, -4.6], k); lk = [-1.6, 1.38, -5.45]; fov = 36; ap = .12; foco = new THREE.Vector3(-1.4, 1.4, -5.4);
  } else if (t < B('A ALGEMA FROUXA.')) {                    // 12. "obrigada. era exatamente isso que eu queria ver." (aplaude devagar)
    ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t); telaMonitor('isolado', t); em(cecilia, S);
    em(taina, S); vT({ ...TAI, expr: 'medo', sangue: .6, bracos: [[8, 0], [20, -10]], olhar: .4 }); taina.poe(-1.08, 0, -5.4, .9);
    const ap1 = Math.max(0, Math.sin((t - FALA('cecilia2')[0]) * 5)); poses.cecilia = { ...CEC, expr: 'sorriso', boca: bocaFala(t, 'cecilia2'), bracos: [[46 - 14 * ap1, -118], [46 - 14 * ap1, -118]], maos: [true, true] }; cecilia.poe(.15, 0, -2.6, Math.PI * .92);
    if (t < PW('cecilia2', 1)) ROT.push(['clap', 'clap… clap…', [.15, 2.0, -2.6], lin(t, FALA('cecilia2')[0] - .2, FALA('cecilia2')[0])]);
    const k = lin(t, FALA('cecilia2')[0], B('A ALGEMA FROUXA.')); cp = L3([-1.25, 1.52, -6.6], [-1.15, 1.5, -6.3], k); lk = [.05, 1.45, -2.6]; fov = 34; ap = .1; foco = new THREE.Vector3(.15, 1.45, -2.6);
  } else if (t < B('UMA PICADA')) {                          // 13. era tudo um teste: algema frouxa / bloqueador / tela "aprovada"
    ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t);
    if (t < B('O BLOQUEADOR.')) { algemas[0][0].rotation.x = -1.3; cp = [-.5, 1.5, .5]; lk = [-.35, .7, 1.75]; fov = 36; ap = .1; foco = new THREE.Vector3(-.29, .78, 1.65); }
    else if (t < B('ERA TUDO UM TESTE.')) { bloqueador(t < (B('O BLOQUEADOR.') + B('ERA TUDO UM TESTE.')) / 2, t); cp = [BLOQ[0] - .6, 1.55, BLOQ[1] + .9]; lk = [BLOQ[0], 1.45, BLOQ[1]]; fov = 36; ap = .1; foco = new THREE.Vector3(BLOQ[0], 1.4, BLOQ[1]); }
    else { const ok = t > B('E ELA PASSOU.'); telaMonitor(ok ? 'aprovada' : 'isolado', t); const g = cons, pw = new THREE.Vector3(0, 1.36, -.17); g.localToWorld(pw); const fw = new THREE.Vector3(0, 1.3, 2.15); g.localToWorld(fw);
      const k = lin(t, B('ERA TUDO UM TESTE.'), B('UMA PICADA')); cp = L3([fw.x, fw.y, fw.z], [fw.x * .9 + pw.x * .1, fw.y, fw.z * .9 + pw.z * .1], k); lk = [pw.x, pw.y, pw.z]; fov = 40; ap = .03;
      if (ok) shake = .003 * (1 - lin(t, B('E ELA PASSOU.'), B('E ELA PASSOU.') + .3)); }
  } else if (t < B('MAS TODO PODER COBRA.')) {               // 14. a picada no pescoço (o Breu sai do escuro); o coração do Rafa fica longe e devagar
    ambiente('lab'); const tp = B('UMA PICADA') + .25, kp = lin(t, tp - .25, tp);
    ESC_LAB = .3 * lin(t, B('UMA PICADA') - .2, B('UMA PICADA') + .2); ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t);
    if (t < B('O CORAÇÃO DO RAFA')) {
      em(taina, S); vT({ ...TAI, expr: t > tp ? 'susto' : 'medo', sangue: .6, bracos: [[8, 0], [20, -10]], olhar: -.5, inclina: t > tp ? 6 : 0 }); taina.poe(-1.08, 0, -5.4, .9);
      em(breu, S); poses.breu = { ...BREU, expr: 'medo', bracos: [[8, 0], [70 - 20 * kp, -60 - 30 * kp]], maos: [false, true] }; breu.poe(-.78, 0, -6.2, .4);
      luzX.set(breu, { rim: 1.6, rimC: [.8, .4, 1.8], min: [.02, .02, .03] });
      seringa.visible = t > tp - .3; posCam.push(() => { const rt = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), tc = cam.position.clone().sub(taina.grupo.position).setY(0).normalize(), pn = taina.grupo.position.clone().add(new THREE.Vector3(0, 1.24, 0)).addScaledVector(rt, .1).addScaledVector(tc, .02);
        seringa.position.copy(pn).addScaledVector(rt, .17 + .12 * (1 - kp)).add(new THREE.Vector3(0, .05, 0)); seringa.lookAt(pn.clone().addScaledVector(rt, -1)); seringa.rotateY(-Math.PI / 2); seringa.rotateZ(.25); ROT.push(['tsc', t > tp ? 'tsc!' : '', [pn.x, pn.y + .22, pn.z], lin(t, tp, tp + .1) * (1 - lin(t, tp + .8, tp + 1))]); });
      const pn = taina.grupo.position.clone().add(new THREE.Vector3(0, 1.24, 0));
      seringa.userData.liq.scale.y = 1 - .9 * lin(t, tp, tp + .5);
      if (t > tp) shake = .004 * (1 - lin(t, tp, tp + .4));
      cp = [-.5, 1.42, -4.35]; lk = [-.95, 1.3, -5.65]; fov = 38; ap = .1; foco = new THREE.Vector3(-1.05, 1.4, -5.4);
    } else {                                                 // o que ela sente: o pulso do Rafa se afasta, desacelera; a imagem cai de lado
      const k = lin(t, B('O CORAÇÃO DO RAFA'), B('MAS TODO PODER COBRA.')); sentido = 1; escuro = .4 * k;
      const bpm = 96 - 60 * k; depois.push(() => pulsar(t * bpm / 96, rafa, poses.rafa, 96, 1.2 * (1 - .75 * k), 0, false));
      luzX.set(rafa, VISAO); for (const d of DORM) luzX.set(d.b, VISAO);
      cp = L3([-1.0, 1.55, -4.4], [-.85, .8, -3.95], ease(k)); lk = [-1.85, 1.55 - .3 * k, -5.4]; fov = 38 + 6 * k; ap = .1 + .5 * k; foco = new THREE.Vector3(-1.85, 1.3, -6.6 + 4 * k); rola = -.5 * eIn(k);
    }
  } else if (t < B('NA TELA DA DOUTORA,')) {                 // 15. ECO: ela no chão, encostada na cápsula; o mundo cinza, sem pulso nenhum
    ESC_LAB = .4; ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t); sentido = 1; escuro = .25; cinza = lin(t, B('A TAINÁ NÃO SENTIA'), B('NINGUÉM.') + .3) * .6;
    em(taina, S); vT({ ...TAI, sentado: true, chao: true, expr: 'dormindo', sangue: 1, bracos: [[8, -40], [8, -40]], inclina: 14, olhar: -.3 }); taina.poe(-1.02, -.47, -5.4, Math.PI / 2 - .2);
    em(breu, S); poses.breu = { ...BREU, expr: 'medo', bracos: [[8, 0], [8, 0]] }; breu.poe(-.15, 0, -6.7, -1.9);
    em(cecilia, S); poses.cecilia = { ...CEC, expr: 'neutro', bracos: [[8, 0], [8, 0]] }; cecilia.poe(.5, 0, -6.2, -1.7);
    for (const b of [taina, rafa, breu, cecilia, ...DORM.map(d => d.b)]) luzX.set(b, CINZA_B);
    const kv = THREE.MathUtils.clamp(1 - lin(t, B('NEM ELA MESMA.'), B('NEM ELA MESMA.') + .9), 0, 1), pisca = kv * (Math.sin(t * 23) > -.2 ? 1 : .2);
    if (t > B('PELA PRIMEIRA VEZ')) depois.push(() => { if (pisca > .02) pulsar(t, taina, poses.taina, 44, .9 * pisca, 0, false); });
    if (t < B('A TAINÁ NÃO SENTIA')) { const k = lin(t, B('MAS TODO PODER COBRA.'), B('A TAINÁ NÃO SENTIA')); cp = L3([-.15, 1.2, -4.45], [-.2, 1.15, -4.6], k); lk = [-1.05, .82, -5.4]; fov = 38; ap = .12; foco = new THREE.Vector3(-1.05, .85, -5.4); }
    else { const k = lin(t, B('A TAINÁ NÃO SENTIA'), B('NA TELA DA DOUTORA,')); cp = L3([.75, 1.25, -2.9], [.85, 1.3, -2.55], ease(k)); lk = [-.6, .85, -5.5]; fov = 46; ap = .02; }
  } else if (t < B('DE UM MILHÃO')) {                         // 16. na tela da doutora: o vídeo (a árvore ainda brotando) — por cima do ombro dela
    ESC_LAB = .3; ambiente('lab'); dormentes(t, 0); poses.rafa = rafaNaCapsula(t); em(cecilia, S);
    poses.cecilia = { ...CEC, expr: 'focado', bracos: [[30, -60], [60, -95]], maos: [true, true], olhar: .2 }; cecilia.poe(-.3, 0, -4.4, -2.7);
    tablet.visible = true; camVideo = true; vid = lin(t, B('NA TELA DA DOUTORA,') + .3, B('BROTANDO DO ASFALTO') + 1.3);
    const k = lin(t, B('NA TELA DA DOUTORA,'), B('DE UM MILHÃO')); cp = L3([.3, 2.05, -2.6], [.08, 1.92, -3.05], ease(k)); lk = [-.42, 1.3, -4.95]; fov = 38; ap = .1; foco = new THREE.Vector3(-.35, 1.3, -4.7);
  } else if (t < FALA('cecilia3')[0] - .05) {               // 17. o vídeo em tela cheia: a árvore inteira brotando do asfalto da escola
    ambiente('escola'); cena = SE; videoUI.style.opacity = 1; videoViews.textContent = (1.0 + .06 * (t - B('DE UM MILHÃO'))).toFixed(1).replace('.', ',') + ' mi visualizações';
    const kv = lin(t, B('NA TELA DA DOUTORA,') + .3, B('BROTANDO DO ASFALTO') + 1.3); poses.kaua = escola(t, kv);
    const k = lin(t, B('DE UM MILHÃO'), FALA('cecilia3')[0]); cp = L3([.9, 1.55, 4.2], [.7, 1.75, 5.4], ease(k)); lk = [0, 1.2 + 1.2 * ease(k), ARV[1]]; fov = 48; ap = .02; shake = .004;
  } else if (t < B('SEGUE PRA CONHECER')) {                  // 18. "próximo." — close da doutora iluminada pelo tablet
    ESC_LAB = .3; ambiente('lab'); em(cecilia, S); dormentes(t, 0);
    poses.cecilia = { ...CEC, expr: 'convencido', boca: bocaFala(t, 'cecilia3'), bracos: [[8, 0], [60, -95]], maos: [false, true], olhar: -.3 }; cecilia.poe(-.3, 0, -4.4, Math.PI * .85);
    tablet.visible = true; camVideo = true; vid = 1; luzTablet.intensity = 1.2; tabModo = 'rosto';
    const k = lin(t, FALA('cecilia3')[0], B('SEGUE PRA CONHECER')); cp = L3([-.85, 1.66, -5.6], [-.8, 1.65, -5.45], k); lk = [-.3, 1.6, -4.4]; fov = 34; ap = .14; foco = new THREE.Vector3(-.3, 1.6, -4.4);
  } else {                                                   // 19. título
    ambiente('escola'); cena = SE; poses.kaua = escola(t, 1); cp = [.4, 2.0, 6.2]; lk = [0, 2.6, ARV[1]]; fov = 48; ap = .02;
    titulo.style.opacity = lin(t, B('SEGUE PRA CONHECER'), B('SEGUE PRA CONHECER') + .4);
  }

  const resolve = (b, pose, camPos = cp) => {
    let v = {}; if (b.rumo !== null) v = vistaPara(b.rumo, b.grupo.position.x, b.grupo.position.z, camPos[0], camPos[2]);
    const p = typeof pose === 'function' ? pose(v.vista ? v : { vista: 'frente', vd: 1 }) : pose;
    if (!b.fixo) b.grupo.rotation.y = Math.atan2(camPos[0] - b.grupo.position.x, camPos[2] - b.grupo.position.z);
    const r = { ...v, ...p }; if (p.vista === undefined && v.vista) { r.vista = v.vista; r.vd = v.vd; } return r;
  };
  // tablet na mão da doutora + a escola renderizada pra tela dele
  let camEpos = null;
  if (camVideo) { const kv = vid; camE.position.set(.6, 1.5 + .4 * kv, 4.6 + .8 * kv); camE.lookAt(0, 1.2 + 1.1 * kv, ARV[1]); camEpos = [camE.position.x, camE.position.y, camE.position.z]; poses.kaua = escola(t, kv); }
  const LISTA = [[rafa, 'rafa'], [taina, 'taina'], [breu, 'breu'], [cecilia, 'cecilia'], [livia, 'livia'], [TU, 'tu'], [kaua, 'kaua']];
  for (const [b, k] of LISTA) if (b.grupo.visible && poses[k]) poses[k] = resolve(b, poses[k], b.grupo.parent === SE && camEpos ? camEpos : cp);
  for (const b of BONECOS) if (b.grupo.visible && b.frente && b.rumo !== null) { const P = b.grupo.position, d = new THREE.Vector3(cp[0] - P.x, 0, cp[2] - P.z).normalize(), k = Math.max(0, d.x * Math.sin(b.rumo) + d.z * Math.cos(b.rumo)); P.addScaledVector(d, b.frente * k); b.ao.position.x = P.x; b.ao.position.z = P.z + .03; }
  for (const d of DORM) if (d.b.grupo.visible) d.pose = resolve(d.b, d.pose);
  FESTA.forEach((f, i) => { if (f.b.grupo.visible && poses['f' + i]) poses['f' + i] = resolve(f.b, poses['f' + i]); });
  for (const a of ALUNOS) if (a.b.grupo.visible && a.pose) a.pose = resolve(a.b, a.pose, camEpos || cp);
  depois.forEach(f => f());
  for (const [b, k] of LISTA) if (b.grupo.visible && poses[k]) await b.desenha(poses[k]);
  for (const d of DORM) if (d.b.grupo.visible) await d.b.desenha(d.pose);
  for (let i = 0; i < FESTA.length; i++) if (FESTA[i].b.grupo.visible && poses['f' + i]) await FESTA[i].b.desenha(poses['f' + i]);
  for (const a of ALUNOS) if (a.b.grupo.visible && a.pose) await a.b.desenha(a.pose);
  for (const b of BONECOS) if (b.grupo.visible) { const r = b.respira ? Math.sin(t * 2.3 + b.fase) : 0; b.grupo.scale.set(1 - .0025 * r, 1 + .006 * r, 1); }
  if (livia.grupo.visible) livia.grupo.scale.multiplyScalar(.9);
  spritesPara(cena); renderPass.scene = cena; bokeh.scene = cena;
  cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
  const hh = [Math.sin(t * 1.3) * .006 + Math.sin(t * 2.9) * .003, Math.sin(t * 1.7 + 1) * .005, 0];
  cam.position.set(cp[0] + hh[0] + Math.sin(t * 91) * shake, cp[1] + hh[1] + Math.cos(t * 77) * shake, cp[2]); cam.lookAt(lk[0] + hh[0] * 1.5, lk[1] + hh[1] * 1.5, lk[2]); if (rola) cam.rotateZ(rola);
  cam.updateMatrixWorld(); posCam.forEach(f => f());
  if (tablet.visible) { const P = cecilia.grupo.position, rt = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), tc = cam.position.clone().sub(P).setY(0).normalize();
    if (tabModo === 'ots') { tablet.position.copy(P).add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(rt, .27).addScaledVector(tc, -.1); tablet.lookAt(cam.position); tablet.rotateX(-.15); }
    else { tablet.position.copy(P).add(new THREE.Vector3(0, 1.18, 0)).addScaledVector(tc, .26).addScaledVector(rt, .05); tablet.lookAt(P.x, 1.62, P.z); }
    luzTablet.position.copy(tablet.position).addScaledVector(tc, tabModo === 'ots' ? .1 : -.05).add(new THREE.Vector3(0, .12, 0)); luzTablet.intensity = Math.max(luzTablet.intensity, .9); }
  for (const b of BONECOS) if (b.grupo.visible) { const ex = luzX.get(b) || {}, sc = b.grupo.parent, cm = sc === SE && camEpos ? camE : cam; iluminaBoneco(b, sc, cm, ex);
    if (ex.rimC) { b.mat.uniforms.uRim.value.setRGB(...ex.rimC).multiplyScalar(ex.rim || 1); b.mat.uniforms.uRd.value.set(...(ex.rd || [-.5, .8])); } }
  if (camVideo) { const ex = renderer.toneMappingExposure; renderer.toneMappingExposure = .95; renderer.setRenderTarget(rtVideo); renderer.render(SE, camE); renderer.setRenderTarget(null); renderer.toneMappingExposure = ex; }
  const alvoF = foco || new THREE.Vector3(...lk);
  bokeh.uniforms.focus.value = cam.position.distanceTo(alvoF); bokeh.uniforms.aperture.value = ap * .02;
  grade.uniforms.time.value = t; grade.uniforms.sentido.value = sentido; grade.uniforms.sepia.value = sepia; grade.uniforms.escuro.value = escuro; grade.uniforms.chiado.value = chiado; grade.uniforms.cinza.value = cinza;
  for (const id in labEls) labEls[id].style.display = 'none'; for (const [id, txt, pos, k] of ROT) if (txt && k > 0) rotulo(id, txt, pos, k);
  let txt = ''; for (const [a, s] of LEG) if (t >= a) txt = s; cap.innerHTML = t >= B('SEGUE PRA CONHECER') ? '' : txt;
  const fl = document.getElementById('flash'); fl.style.opacity = flash; fl.style.background = flashCor;
  composer.render(); return true;
};
window.dbgEval = s => eval(s);
window.ready = true;
