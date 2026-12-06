// Spirit — cavalo 2D articulado (mesmo estilo dos personagens: sem contorno escuro, fio creme no lado da luz, degradê suave).
// Pelagem baia dourada, crina/cauda/canelas pretas, estrela branca na testa, conta de bronze na crina, manta vermelha do mosteiro.
// Visto de perfil: horseBillboard() vira o recorte para a câmera e espelha conforme o sentido do movimento.
import * as THREE from 'three';
import { canvasTex, rng } from '../lib.js';
import { ink, line, curve, S, pCaps, pRR, pEl, pC } from '../puppet2d.js';

const P = 900, PI = Math.PI, TAU = PI * 2;
const COAT = '#d3a04a', COAT_D = '#b9853a', MANE = '#1c1613', LEG = '#231b17', HOOF = '#4a3426', BLANKET = '#9a3a22';
function partTex(w, h, draw) { const pad = .05; const t = canvasTex(Math.ceil((w + 2 * pad) * P), Math.ceil((h + 2 * pad) * P), (g) => { g.translate(pad * P, pad * P); g.scale(P, P); draw(g); }); t.anisotropy = 8; return t; }
function part(parent, w, h, px, py, draw, z = 0) { const pad = .05; const mat = new THREE.MeshBasicMaterial({ map: partTex(w, h, draw), alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * pad, h + 2 * pad), mat); m.position.set(w / 2 - px, -(h / 2 - py), z); m.castShadow = true; parent.add(m); return m; }
const grp = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };

// perna: coxa (pelagem) + canela (preta) + casco; pivôs no ombro/quadril e no joelho/jarrete
function leg(parent, pos, front, z) {
  const hip = grp(parent, pos);
  part(hip, .26, .62, .13, .04, (g) => { const th = S(p => { p.moveTo(.02, 0); p.quadraticCurveTo(.26, .05, .2, .3); p.quadraticCurveTo(.17, .5, .16, .62); p.lineTo(.08, .62); p.quadraticCurveTo(.06, .4, .02, .25); p.closePath(); }); ink(g, th, COAT, [0, 0, .26, .62], { cel: .25 }); }, z);
  const knee = grp(hip, [0, -.58, .002]);
  part(knee, .14, .6, .07, .02, (g) => { const sh = pRR(.035, 0, .07, .5, .03); ink(g, sh, LEG, [0, 0, .14, .5], { cel: .1, rim: true });
    const hf = S(p => { p.moveTo(.02, .5); p.lineTo(.12, .5); p.lineTo(.135, .6); p.lineTo(.005, .6); p.closePath(); }); ink(g, hf, HOOF, [0, .5, .14, .6], { cel: .1 });
    line(g, [[.03, .505], [.11, .505]], 'rgba(255,230,200,.25)', .006); }, z + .001);
  return { hip, knee, front };
}

export function makeHorse() {
  const g = new THREE.Group(), H = { g, isHorse: true };
  const root = grp(g, [0, 0, 0]); H.root = root;            // girar/espelhar
  const body = grp(root, [0, 1.12, 0]); H.body = body;        // centro do tronco
  // pernas de trás (lado de lá, mais escuras) e da frente
  H.legs = [leg(body, [-.62, -.05, -.05], false, -.02), leg(body, [.55, -.06, -.05], true, -.02), leg(body, [-.7, -.06, .05], false, .02), leg(body, [.5, -.06, .05], true, .02)];
  H.legs.slice(0, 2).forEach(L => L.hip.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.color = new THREE.Color(0xb0a090); } }));
  // cauda
  H.tail = grp(body, [-.92, .2, -.01]);
  part(H.tail, .5, .95, .45, .05, (g) => { const r = rng(4); for (let i = 0; i < 26; i++) { const s = i / 26; g.strokeStyle = i % 3 ? MANE : '#3a2e28'; g.lineWidth = .03 - s * .015; g.lineCap = 'round';
    g.beginPath(); g.moveTo(.45, .05); g.bezierCurveTo(.3, .2 + s * .1, .2 - s * .1, .5, .08 + r() * .2, .85 + r() * .1); g.stroke(); } }, -.01);
  // tronco
  part(body, 2.0, .95, 1.0, .45, (g) => {
    const tr = S(p => { p.moveTo(.12, .35); p.bezierCurveTo(.1, .05, .5, -.02, .9, .06); p.bezierCurveTo(1.25, .12, 1.55, .02, 1.8, .12); p.bezierCurveTo(1.98, .2, 1.98, .55, 1.82, .7);
      p.bezierCurveTo(1.6, .88, 1.3, .8, 1.0, .82); p.bezierCurveTo(.7, .86, .35, .9, .2, .72); p.bezierCurveTo(.08, .6, .1, .45, .12, .35); p.closePath(); });
    ink(g, tr, COAT, [0, 0, 2, .95], { cel: .28, hi: .18 });
    g.save(); g.clip(tr); g.fillStyle = 'rgba(120,70,20,.18)'; g.beginPath(); g.ellipse(1.0, .9, .9, .2, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = .025; g.beginPath(); g.moveTo(.2, .1); g.bezierCurveTo(.6, -.02, 1.2, .1, 1.8, .14); g.stroke(); g.restore();
    curve(g, .32, .5, .45, .62, .4, .78, 'rgba(90,50,20,.3)', .006); curve(g, 1.62, .4, 1.7, .6, 1.62, .76, 'rgba(90,50,20,.3)', .006);
    // manta vermelha + sela
    const bl = pRR(.62, .02, .62, .5, .06); ink(g, bl, BLANKET, [.62, .02, 1.24, .52], { fabric: true, cel: .2 });
    g.save(); g.clip(bl); g.fillStyle = '#d9a441'; g.fillRect(.62, .44, .62, .04); for (let x = .66; x < 1.22; x += .06) { g.beginPath(); g.arc(x, .495, .012, 0, TAU); g.fill(); } g.restore();
    const sd = S(p => { p.moveTo(.68, .06); p.quadraticCurveTo(.93, -.06, 1.18, .06); p.lineTo(1.12, .22); p.quadraticCurveTo(.93, .14, .74, .22); p.closePath(); }); ink(g, sd, '#5a3622', [.68, -.06, 1.18, .22], { cel: .2 });
    line(g, [[.93, .2], [.93, .7]], 'rgba(50,30,15,.8)', .02); g.fillStyle = '#c9a24a'; g.beginPath(); g.ellipse(.93, .74, .035, .05, 0, 0, TAU); g.fill();
  }, 0);
  // pescoço + cabeça (pivô na cernelha)
  H.neck = grp(body, [.78, .22, .01]);
  part(H.neck, 1.05, 1.15, .1, .95, (g) => {
    const nk = S(p => { p.moveTo(0, .95); p.bezierCurveTo(.05, .55, .3, .25, .55, .15); p.bezierCurveTo(.62, .12, .72, .1, .78, .14); p.lineTo(.62, .55); p.bezierCurveTo(.5, .7, .42, .9, .38, 1.1); p.closePath(); });
    const hd = S(p => { p.moveTo(.55, .1); p.bezierCurveTo(.62, -.02, .75, -.02, .82, .04); p.bezierCurveTo(.92, .14, 1.0, .3, 1.02, .4); p.bezierCurveTo(1.04, .5, .95, .55, .88, .52); p.bezierCurveTo(.8, .5, .72, .45, .62, .4); p.bezierCurveTo(.55, .32, .52, .2, .55, .1); p.closePath(); });
    ink(g, [nk, hd], COAT, [0, 0, 1.05, 1.15], { cel: .25 });
    // focinho escuro, narina, olho, estrela branca, orelha
    g.save(); g.clip(hd); g.fillStyle = 'rgba(60,35,20,.55)'; g.beginPath(); g.ellipse(.98, .44, .12, .1, .3, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(.97, .4, .022, .014, .5, 0, TAU); g.fill();
    g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(.71, .17, .03, .022, -.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(.72, .164, .007, 0, TAU); g.fill();
    g.fillStyle = '#f4efe4'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - PI / 2, r = k % 2 ? .018 : .042; g.lineTo(.78 + Math.cos(a) * r, .06 + Math.sin(a) * r); } g.closePath(); g.fill();
    const ear = S(p => { p.moveTo(.6, .06); p.quadraticCurveTo(.58, -.12, .66, -.16); p.quadraticCurveTo(.7, -.06, .68, .06); p.closePath(); }); ink(g, ear, COAT_D, [.56, -.16, .7, .06], { cel: .2 });
    curve(g, .9, .5, .96, .53, 1.0, .5, 'rgba(30,15,10,.5)', .006);
    // rédea
    line(g, [[.88, .38], [.6, .3], [.4, .6]], 'rgba(60,35,20,.8)', .012);
  }, .015);
  // crina (pivô junto do pescoço, ondula)
  H.mane = grp(H.neck, [0, 0, .02]);
  part(H.mane, .9, 1.0, .1, .95, (g) => { const r = rng(9); for (let i = 0; i < 34; i++) { const s = i / 34; const x0 = .05 + s * .6, y0 = .95 - s * .82; g.strokeStyle = i % 4 ? MANE : '#3a2e28'; g.lineWidth = .03; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0 + .12, y0 - .02); g.bezierCurveTo(x0, y0 + .05, x0 - .12, y0 + .1, x0 - .18 - r() * .08, y0 + .2 + r() * .08); g.stroke(); }
    g.fillStyle = '#c9963a'; g.beginPath(); g.arc(.28, .72, .028, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,200,.7)'; g.beginPath(); g.arc(.272, .712, .009, 0, TAU); g.fill(); }, .02);
  H.mats = []; g.traverse(m => { if (m.isMesh) H.mats.push(m.material); });
  H.saddle = grp(body, [.07, .5, .06]);   // onde o cavaleiro senta (local do tronco)
  return H;
}

// pose: t = tempo, gait = 'stand' | 'walk' | 'gallop' | 'rear'
export function horsePose(H, t, gait = 'stand', k = 1) {
  const L = H.legs; let bob = 0, pitch = 0, neck = 0;
  if (gait === 'gallop') { const w = t * 11; const ph = [0, .45, .2, .65];   // galope: trás-esq., trás-dir., frente-esq., frente-dir.
    L.forEach((l, i) => { const a = Math.sin(w + ph[i] * TAU); l.hip.rotation.z = (l.front ? .55 : -.5) * a * k; l.knee.rotation.z = (l.front ? -1.0 : .9) * Math.max(0, -Math.cos(w + ph[i] * TAU)) * k; });
    bob = Math.abs(Math.sin(w)) * .12 * k; pitch = Math.sin(w + .5) * .06 * k; neck = Math.sin(w + 1.2) * .12 * k; }
  else if (gait === 'walk') { const w = t * 4.5; const ph = [0, .5, .25, .75];
    L.forEach((l, i) => { const a = Math.sin(w + ph[i] * TAU); l.hip.rotation.z = .25 * a * k; l.knee.rotation.z = (l.front ? -.5 : .5) * Math.max(0, -Math.cos(w + ph[i] * TAU)) * k; });
    bob = Math.abs(Math.sin(w * 2)) * .02; neck = Math.sin(w * 2) * .05; }
  else if (gait === 'rear') { pitch = .55 * k; L.forEach((l, i) => { if (l.front) { l.hip.rotation.z = (-.9 + Math.sin(t * 9 + i) * .25) * k; l.knee.rotation.z = -1.5 * k; } else { l.hip.rotation.z = .35 * k; l.knee.rotation.z = -.15 * k; } }); neck = -.25 * k; }
  else { L.forEach(l => { l.hip.rotation.z = 0; l.knee.rotation.z = 0; }); neck = Math.sin(t * 1.2) * .03; }
  H.body.position.y = 1.12 + bob + (gait === 'rear' ? .35 * k : 0); H.body.position.x = gait === 'rear' ? -.35 * k : 0; H.body.rotation.z = pitch;
  H.neck.rotation.z = neck; H.mane.rotation.z = Math.sin(t * 7) * .06 + (gait === 'gallop' ? .12 : 0); H.tail.rotation.z = Math.sin(t * 5) * .15 + (gait === 'gallop' ? .45 : 0);
}
// vira para a câmera; heading = ângulo (como o ry dos personagens) para onde o cavalo anda
export function horseBillboard(H, camera, heading) {
  H.g.updateMatrixWorld(true); const p = H.g.getWorldPosition(new THREE.Vector3());
  const camAng = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
  H.root.rotation.y = camAng - H.g.rotation.y;
  // sentido na tela: produto do rumo com a direita da câmera
  const right = new THREE.Vector3(Math.cos(camAng), 0, -Math.sin(camAng)); const hd = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
  H.root.scale.x = hd.dot(right) >= 0 ? 1 : -1;
}
