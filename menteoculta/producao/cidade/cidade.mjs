// Kit de cidade @menteoculta — São Paulo em 3D cartoon (prédios, ruas, fios, veículos, silhuetas, multidão).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { svg, VB, UNIT, pessoa, PELES, andar } from './boneco.mjs';

let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pick = a => a[Math.floor(rnd() * a.length)];
export function ctex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
export const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...o });
export const rbox = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export function put(parent, geo, m, x, y, z, o = {}) { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = o.cast !== false; me.receiveShadow = o.recv !== false; if (o.rot) me.rotation.set(...o.rot); if (o.s) me.scale.set(...o.s); parent.add(me); return me; }

// ------------------------------------------------------------ prédios
const FACH = ['#d9cbb4', '#c9b79c', '#b8c4c9', '#e3d6c0', '#a9a29a', '#cfa88a', '#9fb0a6', '#d8b9a0', '#8f9aa6', '#e8e1d3', '#b98f73', '#c7c1b8'];
const LOJAS = [['PADARIA', '#c9452f'], ['FARMÁCIA', '#2f7d4f'], ['LANCHONETE', '#e0b341'], ['AÇAÍ', '#6a2c7a'], ['ÓTICA', '#2f5d8a'], ['CHAVEIRO', '#d0723a'], ['BAR DO ZÉ', '#8a2a22'], ['CELULARES', '#1f4f86'], ['PASTELARIA', '#e05a2a'], ['LOTÉRICA', '#2f6fb8'], ['SALÃO', '#b0467a'], ['MERCADINHO', '#3f7a3a'], ['ESTACIONAMENTO', '#e0b341']];
const PIXO = (g, x, y, w) => { g.save(); g.strokeStyle = 'rgba(20,20,24,.75)'; g.lineWidth = 3; g.font = '900 28px sans-serif'; const s = 'ᚱᚨᚾᛞᛟᛗᛁᛉ'; let cx = x; for (let i = 0; i < 5 + rnd() * 5 && cx < x + w; i++) { const h = 30 + rnd() * 18; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + 4, y - h); g.lineTo(cx + 12, y - h + 6); g.moveTo(cx + 8, y - h * .5); g.lineTo(cx + 16, y); g.stroke(); cx += 22; } g.restore(); };
export function fachadaTex(o) {
  const { cols, rows, cor, loja, seedJan = rnd() } = o;
  const W = 512, H = Math.min(2048, Math.round(512 * rows / cols * 1.15 / 4) * 4 + 4);
  return ctex(W, H, (g) => {
    g.fillStyle = cor; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,50,40,${rnd() * .05})`; g.fillRect(0, rnd() * H, W, 2 + rnd() * 30); }
    const cw = W / cols, rh = (H - (loja ? H / rows * 1.3 : 0)) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * .18, y = r * rh + rh * .2, w = cw * .64, h = rh * .58;
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 3, y - 3, w + 6, h + 9);
      const lit = rnd(); g.fillStyle = lit > .85 ? '#f6dca0' : lit > .5 ? '#5d6f80' : '#3e4b58'; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, w * .45, h);
      if (rnd() > .7) { g.fillStyle = pick(['#e8dcc8', '#c9b9a0', '#8aa0b8', '#d9a07a']); g.fillRect(x, y, w, h * (.3 + rnd() * .5)); }
      g.fillStyle = 'rgba(30,30,30,.5)'; g.fillRect(x + w / 2 - 1, y, 2, h);
      if (rnd() > .82) { g.fillStyle = '#dcdcd6'; g.fillRect(x + w * .55, y + h + 2, w * .4, h * .3); }
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 3, y + h + 4, w + 6, 4);
    }
    if (loja) {
      const y0 = H - H / rows * 1.3, hh = H - y0;
      g.fillStyle = '#3a3a3e'; g.fillRect(0, y0, W, hh);
      g.fillStyle = loja[1]; g.fillRect(0, y0, W, hh * .26);
      g.fillStyle = '#fff'; g.font = `900 ${Math.round(hh * .19)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(loja[0], W / 2, y0 + hh * .135);
      g.fillStyle = '#c9c1b2'; g.fillRect(W * .06, y0 + hh * .34, W * .88, hh * .66);
      g.fillStyle = 'rgba(40,40,44,.7)'; for (let x = W * .1; x < W * .9; x += W * .2) g.fillRect(x, y0 + hh * .38, W * .16, hh * .5);
      g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(W * .1, y0 + hh * .38, W * .8, hh * .5);
      if (rnd() > .4) PIXO(g, W * .05, y0 - 6, W * .5);
    }
    if (rnd() > .5) PIXO(g, W * (.1 + rnd() * .4), 60, W * .4);
    grain(g, W, H, 9000, .05);
  });
}
export function predio(parent, x, z, w, h, d, o = {}) {
  const cor = o.cor || pick(FACH), cols = Math.max(2, Math.round(w / 3.2)), rows = Math.max(2, Math.round(h / 3.1));
  const loja = o.loja === false ? null : (o.loja || pick(LOJAS));
  const tf = fachadaTex({ cols, rows, cor, loja }), ts = fachadaTex({ cols: Math.max(2, Math.round(d / 3.2)), rows, cor, loja: null });
  const mTop = mat(new THREE.Color(cor).multiplyScalar(.8)), mf = mat('#ffffff', { map: tf }), ms = mat('#ffffff', { map: ts });
  const m = put(parent, new THREE.BoxGeometry(w, h, d), [ms, ms, mTop, mTop, mf, mf], x, h / 2, z);
  if (o.rot) m.rotation.y = o.rot;
  // caixa d'água e antena no telhado
  if (h > 12 && rnd() > .3) { put(parent, new THREE.BoxGeometry(w * .3, 2, d * .3), mat('#9a948a'), x + (rnd() - .5) * w * .4, h + 1, z); }
  if (rnd() > .6) put(parent, new THREE.CylinderGeometry(.04, .04, 3, 5), mat('#555'), x + w * .3, h + 1.5, z - d * .2);
  // toldo da loja
  if (loja && o.toldo !== false) { const front = o.rot ? null : 1; const t = put(parent, new THREE.BoxGeometry(w * .9, .08, 1.3), mat(loja[1], { roughness: .9 }), x, 3.2, z + d / 2 + .65, { rot: [.18, 0, 0] }); if (o.rot) { t.position.set(x + Math.sin(o.rot) * (d / 2 + .65), 3.2, z + Math.cos(o.rot) * (d / 2 + .65)); t.rotation.set(.18, o.rot, 0, 'YXZ'); } }
  return m;
}
// silhuetas escuras para dar escala (fora do enquadramento principal)
export function silhuetas(parent, cx, cz, r0, r1, n, cor = '#2b3242', hMax = 90) {
  const g = new THREE.Group(); parent.add(g);
  const winT = ctex(64, 256, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#000'; for (let y = 0; y < 256; y += 10) for (let x = 2; x < 64; x += 9) if (rnd() > .93) c.fillRect(x, y, 4, 5); }, [1, 1]);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, r = r0 + rnd() * (r1 - r0), w = 8 + rnd() * 22, h = 20 + rnd() * hMax * (r / r1 + .3);
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * (.6 + rnd() * .8)), new THREE.MeshBasicMaterial({ color: cor, fog: true }));
    me.position.set(cx + Math.cos(a) * r, h / 2, cz + Math.sin(a) * r); me.rotation.y = rnd() * 3; g.add(me);
  }
  return g;
}

// ------------------------------------------------------------ rua
export const asfaltoTex = (w, h, faixas) => ctex(1024, 1024, (c) => {
  c.fillStyle = '#56585c'; c.fillRect(0, 0, 1024, 1024); grain(c, 1024, 1024, 26000, .08);
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(30,30,32,${rnd() * .12})`; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 120, 10 + rnd() * 40, rnd() * 3, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(25,25,28,.35)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { c.beginPath(); let x = rnd() * 1024, y = rnd() * 1024; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - .5) * 80; y += (rnd() - .5) * 80; c.lineTo(x, y); } c.stroke(); }
});
export function rua(parent, x, z, comp, larg, o = {}) {   // rua ao longo de X
  const g = new THREE.Group(); g.position.set(x, 0, z); if (o.rot) g.rotation.y = o.rot; parent.add(g);
  const at = asfaltoTex(); at.wrapS = at.wrapT = THREE.RepeatWrapping; at.repeat.set(comp / 12, larg / 12);
  put(g, new THREE.PlaneGeometry(comp, larg), mat('#ffffff', { map: at, roughness: .9 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const faixas = o.faixas || 2, lw = larg / faixas;
  const linhaM = mat('#f2f0e6', { roughness: .7 }), amM = mat('#e8b923', { roughness: .7 });
  for (let i = 1; i < faixas; i++) { const zz = -larg / 2 + i * lw, amarela = o.duplaAmarela && i === faixas / 2;
    for (let xx = -comp / 2; xx < comp / 2; xx += 6) put(g, new THREE.PlaneGeometry(amarela ? 6 : 3, .14), amarela ? amM : linhaM, xx + (amarela ? 3 : 1.5), .012, zz + (amarela ? .12 : 0), { rot: [-Math.PI / 2, 0, 0], cast: false });
    if (amarela) for (let xx = -comp / 2; xx < comp / 2; xx += 6) put(g, new THREE.PlaneGeometry(6, .14), amM, xx + 3, .012, zz - .12, { rot: [-Math.PI / 2, 0, 0], cast: false }); }
  if (o.faixaPed) for (const xp of o.faixaPed) for (let k = -larg / 2 + .4; k < larg / 2; k += .9) put(g, new THREE.PlaneGeometry(3, .5), linhaM, xp, .013, k, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // calçadas
  if (o.calcada !== false) {
    const ct = ctex(512, 512, (c) => { c.fillStyle = '#b7b2a9'; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(90,85,80,.35)'; c.lineWidth = 3; for (let i = 0; i <= 512; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } grain(c, 512, 512, 9000, .07); for (let i = 0; i < 10; i++) { c.fillStyle = `rgba(60,55,50,${rnd() * .15})`; c.beginPath(); c.ellipse(rnd() * 512, rnd() * 512, 20 + rnd() * 50, 8 + rnd() * 20, 0, 0, 7); c.fill(); } }, [comp / 4, (o.calc || 4) / 4]);
    const cm = mat('#ffffff', { map: ct }), guia = mat('#c9c4bb', { roughness: .8 });
    for (const sd of [-1, 1]) { const cw = o.calc || 4; put(g, new THREE.BoxGeometry(comp, .18, cw), cm, 0, .09, sd * (larg / 2 + cw / 2)); put(g, new THREE.BoxGeometry(comp, .2, .22), guia, 0, .1, sd * (larg / 2 + .11)); }
  }
  return g;
}

// ------------------------------------------------------------ mobiliário urbano
export function poste(parent, x, z, ry = 0, h = 8) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const m = mat('#7c8288', { roughness: .5, metalness: .4 });
  put(g, new THREE.CylinderGeometry(.09, .14, h, 8), m, 0, h / 2, 0); put(g, new THREE.CylinderGeometry(.06, .06, 1.8, 6), m, 0, h - .2, .8, { rot: [Math.PI / 2.4, 0, 0] });
  put(g, rbox(.5, .14, .8, .05), mat('#aab0b6'), 0, h + .1, 1.6); put(g, new THREE.BoxGeometry(.4, .03, .6), mat('#fff6d8', { emissive: '#fff3c8', emissiveIntensity: .4 }), 0, h + .02, 1.6);
  for (const y of [h - 1.2, h - 1.6, h - 2]) put(g, new THREE.BoxGeometry(.8, .06, .06), m, 0, y, 0);
  return g;
}
// fios entre postes (SP!)
export function fios(parent, pts, n = 4, sag = .7) {
  const m = new THREE.MeshBasicMaterial({ color: '#1c1d20' });
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const a = new THREE.Vector3(...pts[i]).add(new THREE.Vector3((k - n / 2) * .2, -k * .35, 0)), b = new THREE.Vector3(...pts[i + 1]).add(new THREE.Vector3((k - n / 2) * .2, -k * .35, 0));
    const mid = a.clone().lerp(b, .5); mid.y -= sag * (1 + k * .15);
    const c = new THREE.QuadraticBezierCurve3(a, mid, b); const me = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .018, 4), m); parent.add(me);
  }
}
export function arvore(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  put(g, new THREE.CylinderGeometry(.12, .18, 3, 7), mat('#6b4a2f'), 0, 1.5, 0);
  const fm = [mat('#4f7f3f'), mat('#5f914a'), mat('#3f6e36')];
  for (let i = 0; i < 9; i++) put(g, new THREE.IcosahedronGeometry(.8 + rnd() * .5, 1), pick(fm), (rnd() - .5) * 1.8, 3.4 + rnd() * 1.3, (rnd() - .5) * 1.8);
  return g;
}
export function semaforo(parent, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const m = mat('#2a2c30', { roughness: .5 });
  put(g, new THREE.CylinderGeometry(.07, .08, 4.5, 8), m, 0, 2.25, 0); put(g, rbox(.32, .9, .28, .05), m, 0, 4.2, .15);
  ['#d23a2a', '#e0b341', '#3fa34d'].forEach((c, i) => put(g, new THREE.CircleGeometry(.09, 16), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i === 2 ? 1.2 : .1 }), 0, 4.48 - i * .28, .3));
  return g;
}
export function orelhao(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); put(g, new THREE.CylinderGeometry(.05, .05, 2, 6), mat('#555'), 0, 1, 0); const sh = new THREE.Mesh(new THREE.SphereGeometry(.55, 20, 12, 0, Math.PI * 2, 0, Math.PI * .55), mat('#e8a020', { side: THREE.DoubleSide })); sh.position.set(0, 1.55, .15); sh.rotation.x = -.5; sh.castShadow = true; g.add(sh); put(g, rbox(.22, .35, .12), mat('#3a3a3a'), 0, 1.4, .2); return g; }
export function lixeira(parent, x, z) { put(parent, new THREE.CylinderGeometry(.22, .2, .7, 12), mat('#e07a2a'), x, .35 + .18, z); }
export function pontoOnibus(parent, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, .18, z); g.rotation.y = ry; parent.add(g); const m = mat('#3a4048', { roughness: .4, metalness: .3 });
  for (const xx of [-1.6, 1.6]) put(g, new THREE.CylinderGeometry(.05, .05, 2.6, 6), m, xx, 1.3, -.6);
  put(g, rbox(3.6, .08, 1.5, .03), m, 0, 2.6, -.2); put(g, new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshStandardMaterial({ color: '#cfe3f0', transparent: true, opacity: .25, roughness: .1 }), 0, 1.4, -.65);
  put(g, rbox(2.6, .06, .4), m, 0, .55, -.45);
  return g;
}

// ------------------------------------------------------------ veículos
const CORES_CARRO = ['#c9452f', '#e9e9e6', '#2b2e35', '#8a9099', '#2f5d8a', '#b0b4b8', '#e9e9e6', '#1f2a3a', '#7a2a2a', '#d0c6b0', '#3f6e5a'];
export function carro(cor = pick(CORES_CARRO), tipo = pick(['sedan', 'hatch', 'hatch', 'suv'])) {
  const g = new THREE.Group(); const L = tipo === 'suv' ? 4.5 : tipo === 'sedan' ? 4.4 : 3.9, H = tipo === 'suv' ? .85 : .7, W = 1.75;
  const body = mat(cor, { roughness: .35, metalness: .25 }), vidro = mat('#1e2733', { roughness: .1, metalness: .5 }), preto = mat('#1a1b1e', { roughness: .6 });
  put(g, rbox(L, H, W, .18), body, 0, .35 + H / 2, 0);
  const cl = tipo === 'hatch' ? L * .55 : L * .5, cx = tipo === 'hatch' ? -L * .1 : -L * .02;
  put(g, rbox(cl, .55, W * .9, .16), body, cx, .35 + H + .25, 0);
  put(g, rbox(cl * .96, .42, W * .92, .1), vidro, cx, .35 + H + .25, 0);
  put(g, rbox(cl * .3, .48, W * .93, .05), body, cx, .35 + H + .22, 0);
  for (const [x, z] of [[L * .32, W / 2], [-L * .32, W / 2], [L * .32, -W / 2], [-L * .32, -W / 2]]) { put(g, new THREE.CylinderGeometry(.34, .34, .24, 18), preto, x, .34, z * .92, { rot: [Math.PI / 2, 0, 0] }); put(g, new THREE.CylinderGeometry(.2, .2, .25, 12), mat('#b9bcc0', { metalness: .7, roughness: .3 }), x, .34, z * .94, { rot: [Math.PI / 2, 0, 0] }); }
  for (const z of [-.6, .6]) { put(g, rbox(.06, .14, .35, .02), mat('#fff8e0', { emissive: '#fff1c0', emissiveIntensity: .6 }), L / 2, .75, z); put(g, rbox(.06, .14, .35, .02), mat('#c0261c', { emissive: '#a01a12', emissiveIntensity: .5 }), -L / 2, .8, z); }
  put(g, rbox(.08, .18, W * .9, .03), preto, L / 2 + .01, .5, 0); put(g, rbox(.08, .18, W * .9, .03), preto, -L / 2 - .01, .5, 0);
  put(g, rbox(.35, .12, .06), mat('#f2f2f2'), -L / 2 - .02, .55, 0);
  g.userData.len = L; return g;
}
export function taxi() { return carro('#f2f2ef', 'sedan'); }
export function onibus(cor = pick(['#2f6fb8', '#3f8a3a', '#c9452f', '#e0b341', '#2a9d8f'])) {
  const g = new THREE.Group(), L = 12, W = 2.5, H = 2.9; const body = mat('#ecebe6', { roughness: .4 }), faixa = mat(cor, { roughness: .4 }), vidro = mat('#26313f', { roughness: .1, metalness: .4 });
  put(g, rbox(L, H, W, .25), body, 0, .45 + H / 2, 0); put(g, rbox(L * 1.001, .7, W * 1.01, .1), faixa, 0, .9, 0); put(g, rbox(L * 1.001, .25, W * 1.01, .05), faixa, 0, 2.9, 0);
  put(g, rbox(L * .92, 1.0, W * 1.02, .08), vidro, -.2, 2.2, 0); put(g, rbox(.1, 1.7, W * .9, .05), vidro, L / 2, 2.0, 0);
  for (let x = -L / 2 + .8; x < L / 2; x += 1.6) put(g, new THREE.BoxGeometry(.08, 1.02, W * 1.03), body, x, 2.2, 0);
  const preto = mat('#1a1b1e'); for (const [x, z] of [[L * .33, 1], [-L * .3, 1], [L * .33, -1], [-L * .3, -1]]) put(g, new THREE.CylinderGeometry(.5, .5, .3, 18), preto, x, .5, z * 1.15, { rot: [Math.PI / 2, 0, 0] });
  const lt = ctex(256, 48, c => { c.fillStyle = '#111'; c.fillRect(0, 0, 256, 48); c.fillStyle = '#ffb02e'; c.font = 'bold 30px monospace'; c.fillText('8705-10 TERM. PQ D.PEDRO', 6, 34); });
  put(g, new THREE.PlaneGeometry(.01, .01), body, 0, 0, 0);
  const sign = put(g, new THREE.PlaneGeometry(2.2, .35), new THREE.MeshBasicMaterial({ map: lt }), L / 2 + .06, 3.0, 0, { rot: [0, Math.PI / 2, 0] });
  g.userData.len = L; return g;
}
export function moto(cor = pick(['#c9452f', '#2b2e35', '#2f5d8a', '#e9e9e6']), bau = '#e0b341') {
  const g = new THREE.Group(), preto = mat('#1a1b1e'), body = mat(cor, { roughness: .35, metalness: .3 }), cromo = mat('#c0c4c8', { metalness: .8, roughness: .25 });
  for (const x of [.7, -.7]) { put(g, new THREE.TorusGeometry(.3, .09, 10, 24), preto, x, .38, 0); put(g, new THREE.CylinderGeometry(.16, .16, .08, 12), cromo, x, .38, 0, { rot: [Math.PI / 2, 0, 0] }); }
  put(g, rbox(.9, .32, .3, .1), body, .05, .78, 0); put(g, rbox(.7, .14, .28, .06), preto, -.3, .98, 0);
  put(g, new THREE.CylinderGeometry(.04, .04, .9, 8), cromo, .62, .72, 0, { rot: [0, 0, .45] }); put(g, new THREE.CylinderGeometry(.03, .03, .6, 8), preto, .82, 1.16, 0, { rot: [Math.PI / 2, 0, 0] });
  put(g, rbox(.12, .18, .22, .05), mat('#fff8e0', { emissive: '#fff1c0', emissiveIntensity: .8 }), .9, 1.02, 0);
  put(g, new THREE.CylinderGeometry(.05, .06, .7, 8), cromo, -.4, .48, -.16, { rot: [0, 0, Math.PI / 2] });
  if (bau) { put(g, rbox(.55, .5, .5, .06), mat(bau, { roughness: .6 }), -.75, 1.3, 0); }
  g.userData.len = 2.1; return g;
}

// ------------------------------------------------------------ bonecos 2D no mundo 3D (com contorno que reage à luz)
const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FRAG = `uniform sampler2D map; uniform vec3 uAmb,uFront,uRim,uRimAmb; uniform vec2 uL,uTx; uniform float uFog; uniform vec3 uFogC; varying vec2 vUv;
  float A(vec2 o){ return texture2D(map, vUv+o*uTx).a; }
  void main(){ vec4 c=texture2D(map,vUv); if(c.a<.5) discard; vec2 l=normalize(uL); float el=0.;
    for(int i=1;i<=4;i++){ el+=1.-A(l*float(i)*2.5); } el/=4.;
    float ea=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; ea+=1.-A(vec2(cos(a),sin(a))*3.); } ea/=8.;
    vec3 col=c.rgb*(uAmb+uFront)+uRim*smoothstep(.05,.75,el)*.75+uRimAmb*smoothstep(.1,.8,ea)*.07;
    col=mix(col,uFogC,uFog); gl_FragColor=vec4(col,1.); }`;
export class Boneco {
  constructor(scene, P, o = {}) {
    this.P = P; this.px = o.px || 900; this.cw = Math.round(this.px * VB.w / VB.h);
    this.can = document.createElement('canvas'); this.can.width = this.cw; this.can.height = this.px; this.g = this.can.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.can); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: this.tex }, uAmb: { value: new THREE.Color(...(o.amb || [.6, .62, .7])) }, uFront: { value: new THREE.Color(...(o.front || [.3, .26, .2])) }, uRim: { value: new THREE.Color(...(o.rim || [1.3, 1.1, .8])) }, uRimAmb: { value: new THREE.Color(.55, .65, .9) }, uL: { value: new THREE.Vector2(...(o.L || [-.6, .5])) }, uTx: { value: new THREE.Vector2(1 / this.cw, 1 / this.px) }, uFog: { value: 0 }, uFogC: { value: new THREE.Color('#b9c3cf') } }, vertexShader: VERT, fragmentShader: FRAG });
    const s = (o.escala || 1);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(VB.w * UNIT * s, VB.h * UNIT * s), this.mat); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: .5 });
    this.mesh.geometry.translate((VB.x + VB.w / 2) * UNIT * s, -(VB.y + VB.h / 2) * UNIT * s, 0);
    this.root = new THREE.Group(); this.root.add(this.mesh); scene.add(this.root); this.cache = new Map(); this.key = '';
  }
  async draw(o, cacheKey) {
    if (cacheKey && cacheKey === this.key) return;
    if (cacheKey && this.cache.has(cacheKey)) { this.g.clearRect(0, 0, this.cw, this.px); this.g.drawImage(this.cache.get(cacheKey), 0, 0); this.tex.needsUpdate = true; this.key = cacheKey; return; }
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(this.P, o)); await img.decode();
    this.g.clearRect(0, 0, this.cw, this.px); this.g.drawImage(img, 0, 0, this.cw, this.px); this.tex.needsUpdate = true;
    if (cacheKey) { const c = document.createElement('canvas'); c.width = this.cw; c.height = this.px; c.getContext('2d').drawImage(this.can, 0, 0); this.cache.set(cacheKey, c); this.key = cacheKey; }
  }
  // posiciona no chão e vira de frente para a câmera (billboard só no eixo Y)
  place(x, y, z, cam) { this.root.position.set(x, y, z); if (cam) this.root.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z); }
}
// população aleatória
export function populacao(n) {
  const peles = Object.values(PELES), cab = ['curto', 'curto', 'crespo', 'careca', 'longo', 'coque', 'bone', 'longo'], cabC = ['#211612', '#141010', '#3b2a1e', '#6b3e1f', '#1a1a1a', '#c9c2b8', '#8a5a2a'];
  const tops = ['camiseta', 'camiseta', 'regata', 'moletom', 'social', 'camiseta', 'jaqueta'], topC = ['#c9452f', '#2f7d4f', '#e0b341', '#7a4e8a', '#dfe6ee', '#2f5d8a', '#e9e2d0', '#2b2e35', '#d0723a', '#8aa0b8', '#b0467a', '#f1eee8'];
  const out = []; for (let i = 0; i < n; i++) out.push(pessoa({ pele: pick(peles), cabelo: { tipo: pick(cab), f: pick(cabC), cor: pick(['#c9452f', '#2d6fb8', '#1a1a1a', '#e9e9e9']) }, top: { tipo: pick(tops), f: pick(topC) }, baixo: { tipo: pick(['calca', 'calca', 'bermuda']), f: pick(['#2b3a55', '#22252c', '#3a3a40', '#5a4a3a', '#d9c7a0', '#3d4f6a', '#6b2f3a']) }, pes: { tipo: pick(['tenis', 'tenis', 'chinelo']), f: pick(['#f2f2f2', '#222', '#c9452f', '#2d6fb8']) }, alt: .9 + rnd() * .14, larg: rnd() > .8 ? 1.2 : 1, barba: rnd() > .85 ? '#2a1d17' : null, oculos: rnd() > .85 }));
  return out;
}
