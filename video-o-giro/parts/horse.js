// Spirit — cavalo 2D articulado, desenhado com anatomia (mesmo estilo dos personagens: sem contorno escuro,
// fio creme no lado da luz, degradê suave, volume por luz e sombra).
// Pelagem baia dourada; crina, cauda, ponta das orelhas e canelas pretas; estrela branca na testa;
// conta de bronze trançada na crina; manta vermelha do mosteiro sob a sela.
// Visto de perfil: horseBillboard() vira o recorte para a câmera e espelha conforme o sentido do movimento.
import * as THREE from 'three';
import { canvasTex, rng } from '../lib.js';

const P = 700, PI = Math.PI, TAU = PI * 2;
const COAT = '#d6a24e', COAT_L = '#f0c878', COAT_D = '#a87430', COAT_DD = '#7a5222';
const BLACK = '#1b1512', BLACK_L = '#3a2e28', HOOF = '#3a2a20', BLANKET = '#9a3a22';
function partTex(w, h, draw) { const pad = .04; const t = canvasTex(Math.ceil((w + 2 * pad) * P), Math.ceil((h + 2 * pad) * P), (g) => { g.translate(pad * P, pad * P); g.scale(P, P); g.lineJoin = g.lineCap = 'round'; draw(g); }); t.anisotropy = 8; return t; }
function part(parent, w, h, px, py, draw, z = 0) { const pad = .04; const mat = new THREE.MeshBasicMaterial({ map: partTex(w, h, draw), alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * pad, h + 2 * pad), mat); m.position.set(w / 2 - px, -(h / 2 - py), z); m.castShadow = true; parent.add(m); return m; }
const grp = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };
const path = (fn) => { const p = new Path2D(); fn(p); return p; };

// pintura de volume: preenche, clareia o topo, escurece a base, fio creme no lado da luz
function paint(g, p, bb, base, { light = COAT_L, dark = COAT_D, rim = true, soft = .5 } = {}) {
  const [x0, y0, x1, y1] = bb;
  g.save(); g.fillStyle = base; g.fill(p); g.clip(p);
  const gv = g.createLinearGradient(0, y0, 0, y1); gv.addColorStop(0, light + 'cc'); gv.addColorStop(.45, base + '00'); gv.addColorStop(1, dark + 'ee'); g.fillStyle = gv; g.fillRect(x0 - .1, y0 - .1, x1 - x0 + .2, y1 - y0 + .2);
  g.restore();
  if (rim) { g.save(); g.clip(p); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = .02; g.translate(-.008, -.01); g.stroke(p); g.restore(); }
  g.save(); g.strokeStyle = 'rgba(50,30,15,.18)'; g.lineWidth = .006; g.stroke(p); g.restore();
}
// mancha suave (volume de músculo / sombra)
function blob(g, clip, x, y, rx, ry, col, a, rot = 0) { g.save(); g.clip(clip); const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0));
  g.fillStyle = gr; g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rx, 0, TAU); g.fill(); g.restore(); }
const HI = 'rgba(255,236,190,A)', SH = 'rgba(90,50,15,A)';
// mechas de pelo (crina/cauda): curvas grossas com degradê preto → marrom e fios de brilho
function locks(g, list, w = .05) { list.forEach(([a, c1, c2, b], i) => {
  const L = path(p => { p.moveTo(a[0], a[1]); p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b[0], b[1]); });
  g.strokeStyle = BLACK; g.lineWidth = w * (1 - (i % 3) * .18); g.stroke(L);
  g.strokeStyle = 'rgba(110,80,60,.55)'; g.lineWidth = w * .25; g.save(); g.translate(-.006, -.006); g.stroke(L); g.restore(); }); }

// ---------- pernas ----------
// dianteira: antebraço (pelagem, termina no joelho) + canela/boleto/quartela/casco (preto)
function frontLeg(parent, pos, z, far) {
  const top = grp(parent, pos);
  part(top, .3, .56, .15, .04, (g) => { const p = path(q => { q.moveTo(.03, .02); q.quadraticCurveTo(.15, -.02, .27, .03); q.quadraticCurveTo(.25, .3, .21, .52); q.quadraticCurveTo(.15, .56, .09, .52); q.quadraticCurveTo(.06, .3, .03, .02); q.closePath(); });
    paint(g, p, [0, 0, .3, .56], COAT); blob(g, p, .17, .16, .1, .14, HI, .35); blob(g, p, .14, .5, .1, .08, 'rgba(30,20,15,A)', .7); }, z);
  const knee = grp(top, [0, -.5, .002]);
  part(knee, .2, .62, .1, .03, (g) => {
    const p = path(q => { q.moveTo(.035, .0); q.quadraticCurveTo(.1, -.03, .165, .0); q.quadraticCurveTo(.15, .08, .13, .14); q.lineTo(.125, .4); q.quadraticCurveTo(.16, .44, .155, .48); q.lineTo(.17, .53); q.lineTo(.03, .53); q.quadraticCurveTo(.045, .47, .07, .42); q.lineTo(.07, .14); q.quadraticCurveTo(.045, .08, .035, .0); q.closePath(); });
    paint(g, p, [0, 0, .2, .53], BLACK, { light: BLACK_L, dark: '#000000', rim: true });
    const hf = path(q => { q.moveTo(.035, .52); q.lineTo(.17, .52); q.lineTo(.19, .61); q.quadraticCurveTo(.1, .63, .015, .61); q.closePath(); }); paint(g, hf, [0, .52, .2, .62], HOOF, { light: '#6a4a36', dark: '#1a1008' });
    g.strokeStyle = 'rgba(255,230,200,.25)'; g.lineWidth = .006; g.beginPath(); g.moveTo(.04, .53); g.lineTo(.165, .53); g.stroke(); }, z + .001);
  if (far) [top, knee].forEach(o => o.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.color = new THREE.Color(0xa89a8a); } }));
  return { hip: top, knee, front: true };
}
// traseira: gaskin (pelagem, até o jarrete) + canela/boleto/casco (preto); o jarrete fica para trás
function hindLeg(parent, pos, z, far) {
  const top = grp(parent, pos);
  part(top, .36, .56, .2, .04, (g) => { const p = path(q => { q.moveTo(.05, .02); q.quadraticCurveTo(.2, -.03, .33, .05); q.quadraticCurveTo(.3, .25, .2, .5); q.quadraticCurveTo(.14, .56, .08, .5); q.quadraticCurveTo(.1, .3, .05, .02); q.closePath(); });
    paint(g, p, [0, 0, .36, .56], COAT); blob(g, p, .2, .15, .12, .14, HI, .3); blob(g, p, .14, .48, .1, .08, 'rgba(30,20,15,A)', .7); }, z);
  const hock = grp(top, [-.05, -.48, .002]);
  part(hock, .22, .66, .12, .03, (g) => {
    const p = path(q => { q.moveTo(.03, .0); q.quadraticCurveTo(.12, -.04, .19, .02); q.quadraticCurveTo(.17, .1, .14, .16); q.lineTo(.135, .44); q.quadraticCurveTo(.17, .48, .165, .52); q.lineTo(.18, .57); q.lineTo(.04, .57); q.quadraticCurveTo(.05, .5, .08, .46); q.lineTo(.08, .16); q.quadraticCurveTo(.04, .08, .03, .0); q.closePath(); });
    paint(g, p, [0, 0, .22, .57], BLACK, { light: BLACK_L, dark: '#000000' });
    const hf = path(q => { q.moveTo(.045, .56); q.lineTo(.18, .56); q.lineTo(.2, .65); q.quadraticCurveTo(.11, .67, .025, .65); q.closePath(); }); paint(g, hf, [0, .56, .21, .66], HOOF, { light: '#6a4a36', dark: '#1a1008' }); }, z + .001);
  if (far) [top, hock].forEach(o => o.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.color = new THREE.Color(0xa89a8a); } }));
  return { hip: top, knee: hock, front: false };
}

export function makeHorse() {
  const g = new THREE.Group(), H = { g, isHorse: true };
  const root = grp(g, [0, 0, 0]); H.root = root;
  const body = grp(root, [0, 1.47, 0]); H.body = body;
  // pernas do lado de lá (mais escuras, atrás) e do lado de cá
  H.legs = [hindLeg(body, [-.78, -.36, -.06], -.03, true), frontLeg(body, [.62, -.4, -.06], -.03, true), hindLeg(body, [-.86, -.38, .06], .03, false), frontLeg(body, [.55, -.42, .06], .03, false)];
  // cauda (atrás do corpo)
  H.tail = grp(body, [-1.1, .2, -.02]);
  part(H.tail, .6, 1.15, .52, .06, (g) => { const r = rng(5); const L = [];
    for (let i = 0; i < 16; i++) { const s = i / 15; L.push([[.5, .06 + s * .04], [.36 - s * .05, .22], [.22 + (r() - .5) * .12, .6 + s * .1], [.08 + r() * .22, .95 + r() * .15]]); }
    g.fillStyle = BLACK; g.beginPath(); g.ellipse(.48, .1, .07, .06, 0, 0, TAU); g.fill(); locks(g, L, .07); }, -.02);
  // tronco
  part(body, 2.3, 1.12, 1.15, .5, (g) => {
    const p = path(q => { q.moveTo(1.55, .06); q.bezierCurveTo(1.35, .1, 1.2, .2, 1.0, .19); q.bezierCurveTo(.8, .18, .66, .06, .5, .08); q.bezierCurveTo(.3, .1, .14, .2, .09, .38);
      q.bezierCurveTo(.06, .55, .12, .72, .2, .86); q.bezierCurveTo(.26, .98, .34, 1.04, .44, 1.0); q.bezierCurveTo(.52, .92, .6, .86, .75, .87); q.bezierCurveTo(1.0, .92, 1.3, .93, 1.55, .9);
      q.bezierCurveTo(1.65, .9, 1.72, 1.0, 1.8, 1.02); q.bezierCurveTo(1.9, 1.0, 1.98, .9, 2.06, .75); q.bezierCurveTo(2.14, .6, 2.12, .44, 2.04, .32); q.bezierCurveTo(1.94, .18, 1.75, .06, 1.55, .06); q.closePath(); });
    paint(g, p, [0, 0, 2.3, 1.05], COAT, { soft: .6 });
    blob(g, p, 1.78, .5, .32, .4, HI, .45, .3);            // escápula
    blob(g, p, .45, .38, .34, .32, HI, .45);                // anca
    blob(g, p, 1.1, .95, .7, .18, SH, .5);                  // barriga
    blob(g, p, 1.96, .82, .16, .18, SH, .35);               // peito
    blob(g, p, .25, .8, .18, .25, SH, .35);                 // coxa de trás
    g.save(); g.clip(p); g.strokeStyle = 'rgba(110,65,25,.35)'; g.lineWidth = .01;
    [[1.62, .25, 1.72, .55, 1.62, .8], [.62, .2, .75, .45, .66, .7], [1.25, .62, 1.0, .7, .75, .64]].forEach(([a, b, c, d2, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d2, e, f); g.stroke(); });
    g.strokeStyle = 'rgba(40,22,10,.55)'; g.lineWidth = .028; g.beginPath(); g.moveTo(.5, .1); g.bezierCurveTo(.8, .17, 1.2, .22, 1.55, .08); g.stroke();   // risca de mula (faixa no dorso)
    g.restore();
    // manta e sela
    const bl = path(q => { q.moveTo(.95, .14); q.quadraticCurveTo(1.25, .24, 1.55, .12); q.lineTo(1.6, .62); q.quadraticCurveTo(1.27, .7, .92, .62); q.closePath(); });
    paint(g, bl, [.92, .12, 1.6, .7], BLANKET, { light: '#c85a3a', dark: '#5a1a10' });
    g.save(); g.clip(bl); g.fillStyle = '#d9a441'; g.fillRect(.9, .55, .75, .035); for (let x = .96; x < 1.6; x += .065) { g.beginPath(); g.arc(x, .6, .012, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,220,160,.35)'; g.lineWidth = .006; g.setLineDash([.02, .015]); g.beginPath(); g.moveTo(.97, .5); g.quadraticCurveTo(1.27, .58, 1.58, .5); g.stroke(); g.restore();
    const sd = path(q => { q.moveTo(1.0, .1); q.quadraticCurveTo(1.05, -.02, 1.13, .06); q.quadraticCurveTo(1.27, .14, 1.42, .06); q.quadraticCurveTo(1.5, -.01, 1.52, .08); q.lineTo(1.48, .3); q.quadraticCurveTo(1.27, .36, 1.04, .3); q.closePath(); });
    paint(g, sd, [1.0, -.02, 1.52, .36], '#6a4026', { light: '#9a6a44', dark: '#3a2010' });
    g.strokeStyle = '#3a2416'; g.lineWidth = .022; g.beginPath(); g.moveTo(1.28, .32); g.lineTo(1.3, .88); g.stroke();   // cilha
    g.fillStyle = '#c9a24a'; g.beginPath(); g.ellipse(1.3, .9, .035, .05, 0, 0, TAU); g.fill();                            // estribo
    g.strokeStyle = '#c9a24a'; g.lineWidth = .012; g.beginPath(); g.arc(1.3, .9, .045, 0, PI); g.stroke();
  }, 0);
  // pescoço + cabeça (pivô na base do pescoço)
  H.neck = grp(body, [.62, .32, .012]);
  part(H.neck, 1.36, 1.25, .12, 1.0, (g) => {
    const nk = path(q => { q.moveTo(.08, 1.0); q.bezierCurveTo(.12, .7, .35, .32, .68, .2); q.bezierCurveTo(.76, .17, .84, .17, .88, .22); q.lineTo(.92, .5);
      q.bezierCurveTo(.8, .6, .66, .8, .62, 1.2); q.bezierCurveTo(.45, 1.22, .25, 1.12, .08, 1.0); q.closePath(); });
    const hd = path(q => { q.moveTo(.7, .17); q.bezierCurveTo(.8, .08, .9, .1, .96, .16); q.bezierCurveTo(1.06, .28, 1.18, .48, 1.27, .62); q.bezierCurveTo(1.33, .7, 1.32, .8, 1.24, .84);
      q.bezierCurveTo(1.17, .87, 1.08, .84, 1.02, .78); q.bezierCurveTo(.96, .74, .9, .7, .82, .68); q.bezierCurveTo(.72, .66, .68, .56, .7, .44); q.bezierCurveTo(.7, .32, .68, .24, .7, .17); q.closePath(); });
    paint(g, nk, [0, .15, 1.0, 1.22], COAT); paint(g, hd, [.66, .08, 1.34, .88], COAT);
    blob(g, nk, .45, .7, .25, .35, HI, .35, -.6); blob(g, nk, .62, 1.0, .2, .2, SH, .35);
    blob(g, hd, .84, .5, .13, .13, HI, .45);                                    // bochecha
    g.save(); g.clip(hd); g.strokeStyle = 'rgba(110,65,25,.45)'; g.lineWidth = .01; g.beginPath(); g.arc(.84, .5, .13, PI * .1, PI * 1.1); g.stroke(); g.restore();
    blob(g, hd, 1.22, .72, .14, .12, 'rgba(45,25,15,A)', .85);                 // focinho escuro
    // ponta de nariz, narina, boca
    g.fillStyle = '#140e0c'; g.beginPath(); g.ellipse(1.235, .675, .028, .016, .9, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(20,12,8,.7)'; g.lineWidth = .01; g.beginPath(); g.moveTo(1.12, .8); g.quadraticCurveTo(1.2, .815, 1.26, .79); g.stroke();
    // olho com pálpebra e brilho
    g.fillStyle = '#1a120e'; g.beginPath(); g.ellipse(.93, .3, .034, .026, -.35, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(.94, .292, .009, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(70,40,20,.8)'; g.lineWidth = .009; g.beginPath(); g.ellipse(.93, .3, .045, .034, -.35, PI * 1.05, PI * 1.9); g.stroke();
    // estrela branca
    g.fillStyle = '#f6f0e4'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - PI / 2, rr = k % 2 ? .016 : .038; g.lineTo(.97 + Math.cos(a) * rr, .2 + Math.sin(a) * rr); } g.closePath(); g.fill();
    // orelhas (ponta preta)
    [[.74, 0], [.8, .02]].forEach(([x, dy], i) => { const ear = path(q => { q.moveTo(x - .04, .17 + dy); q.quadraticCurveTo(x - .07, -.04 + dy, x + .01, -.08 + dy); q.quadraticCurveTo(x + .05, .04 + dy, x + .04, .18 + dy); q.closePath(); });
      paint(g, ear, [x - .07, -.08, x + .05, .2], i ? COAT : COAT_D); g.save(); g.clip(ear); g.fillStyle = BLACK; g.fillRect(x - .1, -.1 + dy, .2, .07); g.restore(); });
    // cabeçada / rédea
    g.strokeStyle = '#4a2c18'; g.lineWidth = .016; g.beginPath(); g.moveTo(.78, .17); g.quadraticCurveTo(.76, .45, .86, .66); g.moveTo(.92, .52); g.lineTo(1.2, .58); g.stroke();
    g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(1.08, .74, .022, 0, TAU); g.fill();
    g.strokeStyle = '#4a2c18'; g.lineWidth = .012; g.beginPath(); g.moveTo(1.08, .74); g.quadraticCurveTo(.75, .95, .5, 1.12); g.stroke();
  }, .015);
  // crina (mechas sobre o pescoço) + topete
  // crina presa na linha do pescoço: uma faixa base acompanha a crista e as mechas caem do lado de cá, por gravidade
  H.mane = grp(H.neck, [0, 0, .025]);
  part(H.mane, 1.0, 1.15, .12, 1.0, (g) => { const r = rng(9);
    const B = (t) => { const P0 = [.08, 1.0], P1 = [.12, .7], P2 = [.35, .32], P3 = [.72, .19]; const u = 1 - t;
      return [0, 1].map(k => u * u * u * P0[k] + 3 * u * u * t * P1[k] + 3 * u * t * t * P2[k] + t * t * t * P3[k]); };
    // faixa base (dá o volume grudado na crista)
    const band = new Path2D(); for (let i = 0; i <= 40; i++) { const [x, y] = B(.03 + i / 40 * .97); i ? band.lineTo(x, y - .03) : band.moveTo(x, y - .03); }
    for (let i = 40; i >= 0; i--) { const [x, y] = B(.03 + i / 40 * .97); band.lineTo(x - .02, y + .06); } band.closePath();
    g.fillStyle = BLACK; g.fill(band); g.strokeStyle = 'rgba(120,90,70,.5)'; g.lineWidth = .008; g.save(); g.translate(-.004, -.012); g.stroke(band); g.restore();
    // mechas: começam um pouco acima da crista e caem para baixo e para trás
    const L = []; for (let i = 0; i < 42; i++) { const t = .04 + i / 41 * .94, [x, y] = B(t); const len = (.16 + .14 * Math.sin(Math.min(1, t * 1.1) * PI)) * (.8 + r() * .4), sway = .05 + r() * .05;
      L.push([[x + .01, y - .028], [x - .01, y + len * .3], [x - sway * .7, y + len * .7], [x - sway, y + len]]); }
    locks(g, L, .06);
    // topete entre as orelhas, caindo sobre a testa
    locks(g, [[[.79, .12], [.85, .12], [.9, .17], [.93, .26]], [[.8, .14], [.83, .2], [.86, .26], [.86, .33]], [[.81, .12], [.88, .14], [.93, .2], [.98, .24]]], .04);
    // conta de bronze trançada
    const [bx, by] = B(.45); g.strokeStyle = '#2a201c'; g.lineWidth = .02; g.beginPath(); g.moveTo(bx - .02, by + .02); g.lineTo(bx - .05, by + .16); g.stroke();
    g.fillStyle = '#c9963a'; g.beginPath(); g.arc(bx - .05, by + .17, .026, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,200,.75)'; g.beginPath(); g.arc(bx - .058, by + .162, .009, 0, TAU); g.fill(); }, .03);
  H.mats = []; g.traverse(m => { if (m.isMesh) H.mats.push(m.material); });
  H.saddle = grp(body, [.12, .4, .06]);
  g.scale.setScalar(1.12);
  return H;
}

// pose: t = tempo, gait = 'stand' | 'walk' | 'gallop' | 'rear'
export function horsePose(H, t, gait = 'stand', k = 1) {
  const L = H.legs; let bob = 0, pitch = 0, neck = 0;
  const set = (l, a, b) => { l.hip.rotation.z = a; l.knee.rotation.z = b; };
  if (gait === 'gallop') { const w = t * 10; const ph = [0, .12, .45, .58];   // traseiras quase juntas, depois dianteiras
    L.forEach((l, i) => { const c = w + ph[i % 2 ? (i === 1 ? 2 : 3) : (i === 0 ? 0 : 1)] * TAU, a = Math.sin(c), lift = Math.max(0, -Math.cos(c));
      if (l.front) set(l, .55 * a * k, -1.25 * lift * k); else set(l, -.45 * a * k, .95 * lift * k); });
    bob = Math.abs(Math.sin(w)) * .1 * k; pitch = Math.sin(w + .4) * .07 * k; neck = Math.sin(w + 1.2) * .1 * k; }
  else if (gait === 'walk') { const w = t * 4.2; const ph = [0, .25, .5, .75];
    L.forEach((l, i) => { const c = w + ph[i] * TAU, a = Math.sin(c), lift = Math.max(0, -Math.cos(c)); if (l.front) set(l, .28 * a, -.7 * lift); else set(l, -.25 * a, .55 * lift); });
    bob = Math.abs(Math.sin(w * 2)) * .02; neck = Math.sin(w * 2) * .05; }
  else if (gait === 'rear') { pitch = .6 * k; L.forEach((l, i) => { if (l.front) set(l, (-.8 + Math.sin(t * 9 + i) * .25) * k, -1.7 * k); else set(l, .45 * k, -.35 * k); }); neck = -.3 * k; }
  else { L.forEach(l => set(l, 0, 0)); neck = Math.sin(t * 1.2) * .03; }
  H.body.position.y = 1.47 + bob + (gait === 'rear' ? .42 * k : 0); H.body.position.x = gait === 'rear' ? -.42 * k : 0; H.body.rotation.z = pitch;
  H.neck.rotation.z = neck; H.mane.rotation.z = 0; H.tail.rotation.z = Math.sin(t * 5) * .12 + (gait === 'gallop' ? .5 : 0);
}
export function horseBillboard(H, camera, heading) {
  H.g.updateMatrixWorld(true); const p = H.g.getWorldPosition(new THREE.Vector3());
  const camAng = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
  H.root.rotation.y = camAng - H.g.rotation.y;
  const right = new THREE.Vector3(Math.cos(camAng), 0, -Math.sin(camAng)); const hd = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
  H.root.scale.x = hd.dot(right) >= 0 ? 1 : -1;
}
