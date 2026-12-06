// Personagens 2D (recortes vetoriais articulados) dentro dos cenários 3D — hipótese "2.5D".
// Mesma interface do personagem 3D: makeHuman / pose / face, + billboard(H, camera) a cada quadro.
import * as THREE from 'three';
import { rng, clamp, canvasTex } from './lib.js';

const PI = Math.PI, P = 720;               // px por metro nas texturas
const OUT = '#3b2a20', RIMC = '#fff1c8';
const css = (h) => '#' + new THREE.Color(h).getHexString();
const mul = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString();
let noiseC;
function noisePat(g) {
  if (!noiseC) { noiseC = document.createElement('canvas'); noiseC.width = noiseC.height = 128; const x = noiseC.getContext('2d'), r = rng(3);
    for (let i = 0; i < 128; i += 2) for (let j = 0; j < 128; j += 2) { const v = r(); x.fillStyle = v > .5 ? `rgba(255,255,255,${(v - .5) * .16})` : `rgba(0,0,0,${(.5 - v) * .16})`; x.fillRect(i, j, 2, 2); } }
  return g.createPattern(noiseC, 'repeat');
}
// pinta uma forma: preenchimento + trama + volume (luz de cima-esquerda) + contorno creme no lado da luz + linha escura
function paint(g, path, color, bbox, { fabric = false, lw = 5, rim = true, vol = 1 } = {}) {
  const [x0, y0, x1, y1] = bbox;
  g.save(); path(); g.fillStyle = typeof color === 'string' ? color : css(color); g.fill(); g.clip();
  if (fabric) { g.save(); g.scale(1 / P, 1 / P); g.fillStyle = noisePat(g); g.fillRect((x0 - .1) * P, (y0 - .1) * P, (x1 - x0 + .2) * P, (y1 - y0 + .2) * P); g.restore(); }
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, `rgba(255,248,230,${.2 * vol})`); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(50,25,10,${.26 * vol})`);
  g.fillStyle = gr; g.fillRect(x0 - .1, y0 - .1, x1 - x0 + .2, y1 - y0 + .2); g.restore();
  if (rim) { g.save(); g.beginPath(); g.rect(x0 - .08, y0 - .08, (x1 - x0) * .42 + .08, (y1 - y0) * .8 + .08); g.clip(); path(); g.strokeStyle = RIMC; g.lineWidth = lw * 2; g.lineJoin = 'round'; g.stroke(); g.restore(); }
  path(); g.strokeStyle = OUT; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke();
}
// união de formas: só a silhueta externa recebe contorno (traço grosso por baixo, preenchimentos por cima)
function paintU(g, shapes, color, bb, { fabric = false, rim = true, lw = 5 / P } = {}) {
  const [x0, y0, x1, y1] = bb; g.lineJoin = g.lineCap = 'round';
  if (rim) { g.save(); g.beginPath(); g.rect(x0 - .08, y0 - .08, (x1 - x0) * .42 + .08, (y1 - y0) * .8 + .08); g.clip(); g.strokeStyle = RIMC; g.lineWidth = lw * 3; shapes.forEach(f => { f(); g.stroke(); }); g.restore(); }
  g.strokeStyle = OUT; g.lineWidth = lw * 2; shapes.forEach(f => { f(); g.stroke(); });
  const col = typeof color === 'string' ? color : css(color);
  shapes.forEach(f => { g.save(); f(); g.fillStyle = col; g.fill(); g.clip();
    if (fabric) { g.save(); g.scale(1 / P, 1 / P); g.fillStyle = noisePat(g); g.fillRect((x0 - .1) * P, (y0 - .1) * P, (x1 - x0 + .2) * P, (y1 - y0 + .2) * P); g.restore(); }
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,248,230,.2)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(50,25,10,.26)');
    g.fillStyle = gr; g.fillRect(x0 - .1, y0 - .1, x1 - x0 + .2, y1 - y0 + .2); g.restore(); });
}
const capsule = (g, x, y, w, h) => { const r = Math.min(w, h) / 2; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const rrect = (g, x, y, w, h, rt, rb) => { g.beginPath(); g.moveTo(x + rt, y); g.lineTo(x + w - rt, y); g.quadraticCurveTo(x + w, y, x + w, y + rt); g.lineTo(x + w, y + h - rb); g.quadraticCurveTo(x + w, y + h, x + w - rb, y + h); g.lineTo(x + rb, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rb); g.lineTo(x, y + rt); g.quadraticCurveTo(x, y, x + rt, y); g.closePath(); };
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, PI * 2); };

const group = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };
// peça plana: caixa w×h (m), pivô em (px,py) medido do canto superior esquerdo (y para baixo)
function part(parent, w, h, px, py, draw, z = 0) {
  const pad = .05, cw = Math.ceil((w + 2 * pad) * P), ch = Math.ceil((h + 2 * pad) * P);
  const tex = canvasTex(cw, ch, (g) => { g.translate(pad * P, pad * P); g.scale(P, P); g.lineWidth = .007; draw(g); });
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * pad, h + 2 * pad), mat);
  m.position.set(w / 2 - px, -(h / 2 - py), z); m.castShadow = true; m.receiveShadow = false;
  parent.add(m); m.userData.mat = mat; return m;
}
// em unidades de metro dentro do canvas, a linha "5px" vira:
const LW = 5 / P;
const pnt = (g, path, color, bb, o = {}) => paint(g, path, color, bb, { lw: LW, ...o });

// ---------- cabeça (frente / costas), com rosto pintado ----------
const HR = .3;
function drawHead(g, C, f, view) {
  const cx = .4, cy = .42, X = (x) => cx + x, Y = (y) => cy - y;
  const bb = [cx - HR, cy - HR, cx + HR, cy + HR];
  const skin = css(C.skin);
  if (C.hood) pnt(g, () => circ(g, cx, cy - .01, HR + .06), mul(C.hood, 1), [cx - .36, cy - .37, cx + .36, cy + .35], { fabric: true });
  [-1, 1].forEach(s => pnt(g, () => { g.beginPath(); g.ellipse(X(s * .29), Y(-.02), .045, .07, 0, 0, PI * 2); }, skin, [X(s * .29) - .05, Y(.05), X(s * .29) + .05, Y(-.09)]));
  pnt(g, () => circ(g, cx, cy, HR), skin, bb, { vol: 1.15 });
  const hair = css(C.hair);
  if (view === 'back') {
    if (C.hairStyle !== 'bald') pnt(g, () => { g.beginPath(); g.arc(cx, cy, HR + .02, PI * .9, PI * 2.1); g.quadraticCurveTo(cx, cy + .28, cx - (HR + .02) * Math.cos(PI * .1), cy + (HR + .02) * Math.sin(PI * .1)); g.closePath(); }, hair, bb, { fabric: true });
    if (C.sideHair) [-1, 1].forEach(s => pnt(g, () => { g.beginPath(); g.ellipse(X(s * .25), Y(-.02), .06, .09, 0, 0, PI * 2); }, css(C.sideHair), bb));
    if (C.hood) pnt(g, () => { g.beginPath(); g.arc(cx, cy, HR + .055, PI * .85, PI * 2.15); g.closePath(); }, css(C.hood), bb, { fabric: true });
    return;
  }
  // barba rala
  if (C.beard) { g.save(); circ(g, cx, cy, HR - .004); g.clip(); g.globalAlpha = .28; g.fillStyle = css(C.beard);
    g.beginPath(); g.moveTo(X(-.27), Y(-.06)); g.quadraticCurveTo(cx, Y(-.1), X(.27), Y(-.06)); g.lineTo(X(.2), Y(-.25)); g.quadraticCurveTo(cx, Y(-.34), X(-.2), Y(-.25)); g.closePath(); g.fill();
    const r = rng(5); g.globalAlpha = .3; g.strokeStyle = mul(C.beard, .7); g.lineWidth = .003; for (let i = 0; i < 80; i++) { const x = (r() - .5) * .44, y = -.09 - r() * .17; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x) + (r() - .5) * .008, Y(y) + .016); g.stroke(); }
    g.restore(); }
  const eyes = f.eyes ?? C.eyes ?? 'dot', look = (f.look ?? 0) * .018, lookY = (f.lookY ?? 0) * .018;
  g.lineCap = g.lineJoin = 'round';
  [-1, 1].forEach(s => { const x = X(s * .1), y = Y(.03);
    if (eyes === 'big') { g.fillStyle = '#f8f5ef'; g.strokeStyle = '#6e625a'; g.lineWidth = .009; g.beginPath(); g.ellipse(x, y, .066, .07, 0, 0, PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1d1612'; circ(g, x + look * 1.3, y + lookY * 1.3, .027); g.fill(); }
    else if (eyes === 'closed') { g.strokeStyle = '#2a1c14'; g.lineWidth = .011; g.beginPath(); g.arc(x, y - .01, .03, .2 * PI, .8 * PI); g.stroke(); }
    else if (eyes === 'squint') { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look, y + .004, .021, .01, 0, 0, PI * 2); g.fill();
      g.strokeStyle = '#2a1c14'; g.lineWidth = .008; g.beginPath(); g.moveTo(x - .035, y - .006); g.quadraticCurveTo(x, y - .018, x + .035, y - .006); g.stroke(); }
    else { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look, y + lookY, .021, .028, 0, 0, PI * 2); g.fill(); } });
  const b = f.brows ?? 'neutral';
  [-1, 1].forEach(s => { let rz = 0, dy = 0; if (b === 'angry') rz = s * .45; if (b === 'sad') rz = -s * .38; if (b === 'up') dy = -.03; if (b === 'oneup' && s > 0) { dy = -.04; rz = -.2; }
    if (C.longBrows) rz -= s * .4; const L = C.longBrows ? .1 : .072;
    g.save(); g.translate(X(s * .105), Y(.135) + dy); g.rotate(rz); g.fillStyle = css(C.brow);
    g.beginPath(); g.moveTo(-L, .006); g.quadraticCurveTo(0, -.026, L, .006); g.quadraticCurveTo(0, C.longBrows ? .022 : .012, -L, .006); g.fill(); g.restore(); });
  g.strokeStyle = 'rgba(170,95,60,.8)'; g.lineWidth = .007; g.beginPath(); g.arc(cx, Y(-.035), .013, .2 * PI, .9 * PI); g.stroke();
  const mo = f.mouth ?? 'line', mx = cx, my = Y(-.12), sz = f.mouthSize ?? 1;
  g.strokeStyle = '#4a2018'; g.lineWidth = .01;
  if (mo === 'line') { g.beginPath(); g.moveTo(mx - .034, my); g.quadraticCurveTo(mx, my + .004, mx + .034, my); g.stroke(); }
  if (mo === 'smile') { g.beginPath(); g.moveTo(mx - .055, my - .014); g.quadraticCurveTo(mx, my + .038, mx + .055, my - .014); g.stroke(); }
  if (mo === 'sad') { g.beginPath(); g.moveTo(mx - .042, my + .014); g.quadraticCurveTo(mx, my - .022, mx + .042, my + .014); g.stroke(); }
  if (mo === 'o') { g.fillStyle = '#4a1822'; g.beginPath(); g.ellipse(mx, my + .008, .04 * sz, .056 * sz, 0, 0, PI * 2); g.fill();
    g.save(); g.clip(); g.fillStyle = '#e57c8c'; g.beginPath(); g.ellipse(mx, my + .056 * sz, .036 * sz, .03 * sz, 0, 0, PI * 2); g.fill(); g.restore();
    g.lineWidth = .007; g.strokeStyle = '#2e1014'; g.beginPath(); g.ellipse(mx, my + .008, .04 * sz, .056 * sz, 0, 0, PI * 2); g.stroke(); }
  if (C.scarf) { g.save(); circ(g, cx, cy, HR + .004); g.clip(); pnt(g, () => { g.beginPath(); g.rect(cx - .35, Y(-.04), .7, .4); }, css(C.scarf), bb, { fabric: true, rim: false }); g.restore();
    g.strokeStyle = OUT; g.lineWidth = LW; circ(g, cx, cy, HR); g.stroke(); }
  // cabelo
  if (C.hairStyle === 'curly') {
    const r = rng(11), lobes = [];
    for (let k = 0; k <= 12; k++) { const a = PI * (1.06 + k / 12 * .88); lobes.push([cx + Math.cos(a) * (HR + .005), cy + Math.sin(a) * (HR + .005) + (k % 2 ? .012 : 0), .072 + r() * .018]); }
    const cap = () => { g.beginPath(); g.moveTo(X(-.3), Y(.03)); g.quadraticCurveTo(X(-.2), Y(.19), cx, Y(.2)); g.quadraticCurveTo(X(.2), Y(.19), X(.3), Y(.03)); g.arc(cx, cy, HR + .03, 0, PI, true); g.closePath(); };
    paintU(g, [cap, ...lobes.map(([x, y, rr]) => () => circ(g, x, y, rr))], css(C.hair), [cx - .38, cy - .4, cx + .38, cy + .1], { fabric: true });
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = .005; lobes.forEach(([x, y, rr]) => { g.beginPath(); g.arc(x, y + .01, rr * .6, PI * 1.1, PI * 1.7); g.stroke(); });
  }
  if (C.sideHair) [-1, 1].forEach(s => pnt(g, () => { g.beginPath(); g.ellipse(X(s * .27), Y(.1), .03, .055, s * .3, 0, PI * 2); }, css(C.sideHair), bb, { rim: false }));
  if (C.hood) pnt(g, () => { g.beginPath(); g.arc(cx, cy, HR + .055, PI * 1.02, PI * 1.98); g.quadraticCurveTo(cx, cy - .18, cx - (HR + .055) * Math.cos(.02 * PI), cy - (HR + .055) * Math.sin(.02 * PI) + .02); g.closePath(); }, css(C.hood), bb, { fabric: true });
}
const headCache = new Map();
function headTex(C, f, view) {
  const key = JSON.stringify([C.id, view, f]); if (headCache.has(key)) return headCache.get(key);
  const t = canvasTex(Math.ceil(.9 * P), Math.ceil(.9 * P), (g) => { g.translate(.05 * P, .05 * P); g.scale(P, P); drawHead(g, C, f, view); });
  headCache.set(key, t); return t;
}

// ---------- corpo ----------
let uid = 0;
export function makeHuman(o = {}) {
  const C = { id: uid++, skin: 0xf7c193, shirt: 0xdedede, pants: 0x3a4a6b, shoes: 0x4a3226, hair: 0x4a2c1a, sleeve: null, brow: 0x3a2416, ...o };
  const g = new THREE.Group(); const H = { g, C, is2D: true, view: 'front' };
  const body = group(g); H.body = body;
  const hips = group(body, [0, .95, 0]); H.hips = hips;
  const spine = group(hips); H.spine = spine;
  const shirt = C.shirt, sleeve = C.sleeve ?? C.shirt;
  // pernas (atrás do tronco)
  const leg = (s) => {
    const hp = group(hips, [s * .12, 0, -.02]);
    const th = part(hp, .19, .52, .095, .03, (q) => pnt(q, () => capsule(q, .005, 0, .18, .52), C.pants, [0, 0, .19, .52], { fabric: true }));
    const kn = group(hp, [0, -.46, .001]);
    part(kn, .18, .47, .09, .03, (q) => pnt(q, () => capsule(q, .005, 0, .17, .47), C.shorts ? C.skin : C.pants, [0, 0, .18, .47], { fabric: !C.shorts }));
    part(kn, .23, .13, .115, -.36, (q) => pnt(q, () => rrect(q, .005, 0, .22, .125, .055, .03), C.shoes, [0, 0, .23, .13]), .002);
    return { hp, kn, th };
  };
  const LL = leg(1), RL = leg(-1);
  Object.assign(H, { lhip: LL.hp, lkn: LL.kn, rhip: RL.hp, rkn: RL.kn, lth: LL.th, rth: RL.th });
  // tronco (+ pescoço)
  part(spine, .54, .86, .27, .82, (q) => {
    pnt(q, () => { q.beginPath(); q.rect(.21, 0, .12, .18); }, C.skin, [.21, 0, .33, .18], { rim: false });
    q.fillStyle = 'rgba(60,30,15,.25)'; q.fillRect(.21, .12, .12, .05);
    pnt(q, () => rrect(q, .01, .1, .52, .76, .14, .05), shirt, [.01, .1, .53, .86], { fabric: true });
    q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(.02, .8, .5, .055);
    if (C.vest) [[.01, .18], [.35, .18]].forEach(([x]) => pnt(q, () => rrect(q, x, .12, .18, .74, .07, .04), C.vest, [x, .12, x + .18, .86], { fabric: true }));
    if (C.apron) pnt(q, () => rrect(q, .1, .32, .34, .54, .03, .04), C.apron, [.1, .32, .44, .86], { fabric: true });
    if (C.belt) { q.fillStyle = css(C.belt); q.fillRect(.015, .7, .51, .055); q.strokeStyle = OUT; q.lineWidth = LW; q.strokeRect(.015, .7, .51, .055); q.fillStyle = '#d9b25a'; q.fillRect(.24, .705, .06, .045); }
    pnt(q, () => { q.beginPath(); q.ellipse(.27, .13, .1, .045, 0, 0, PI * 2); }, C.collar ?? mul(shirt, 1.1), [.17, .08, .37, .18], { rim: false });
    q.fillStyle = css(C.skin); q.beginPath(); q.ellipse(.27, .125, .062, .026, 0, 0, PI * 2); q.fill();
    if (C.loupe) { q.strokeStyle = '#3a2a1c'; q.lineWidth = .004; q.beginPath(); q.moveTo(.23, .15); q.lineTo(.34, .42); q.stroke();
      q.fillStyle = '#cfeeff'; circ(q, .35, .46, .04); q.fill(); q.strokeStyle = '#d9b25a'; q.lineWidth = .012; q.stroke(); }
  });
  if (C.skirt) part(hips, .74, .6, .37, .02, (q) => pnt(q, () => { q.beginPath(); q.moveTo(.13, 0); q.lineTo(.61, 0); q.lineTo(.73, .58); q.quadraticCurveTo(.37, .62, .01, .58); q.closePath(); }, C.skirt, [0, 0, .74, .6], { fabric: true }), .012);
  // cabeça
  const neck = group(spine, [0, .72, .02]); H.neck = neck;
  const head = group(neck, [0, .31, 0]); H.head = head;
  H.headMat = new THREE.MeshBasicMaterial({ alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), H.headMat); hm.position.set(0, -.02, 0); hm.castShadow = true; head.add(hm);
  H.face = { eyes: [-1, 1].map(s => ({ pup: group(head, [s * .1, .03, .01]) })) };
  // braços (na frente do tronco)
  const arm = (s) => {
    const sh = group(spine, [s * .27, .57, .03]);
    part(sh, .17, .47, .085, .05, (q) => {
      if (C.longSleeve) pnt(q, () => capsule(q, .01, 0, .15, .47), sleeve, [0, 0, .17, .47], { fabric: true });
      else { pnt(q, () => capsule(q, .03, .04, .11, .43), C.skin, [0, 0, .17, .47]); pnt(q, () => capsule(q, .005, 0, .16, .22), sleeve, [0, 0, .17, .22], { fabric: true }); }
    });
    const el = group(sh, [0, -.4, .001]);
    part(el, .15, .41, .075, .03, (q) => {
      if (C.longSleeve) { pnt(q, () => capsule(q, .008, 0, .134, .4), sleeve, [0, 0, .15, .41], { fabric: true }); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(.015, .33, .12, .04); }
      else pnt(q, () => capsule(q, .02, 0, .105, .4), C.skin, [0, 0, .15, .41]);
    });
    const wr = group(el, [0, -.36, .002]);
    part(wr, .16, .18, .08, .01, (q) => { const tx = s > 0 ? .02 : .14;
      paintU(q, [() => { q.beginPath(); q.ellipse(.08, .075, .06, .07, 0, 0, PI * 2); }, () => { q.beginPath(); q.ellipse(tx, .06, .022, .04, s * .5, 0, PI * 2); }], C.skin, [0, 0, .16, .18]);
      q.strokeStyle = 'rgba(60,30,15,.55)'; q.lineWidth = .004; [.06, .08, .1].forEach(x => { q.beginPath(); q.moveTo(x, .11); q.lineTo(x, .14); q.stroke(); }); });
    const tip = group(wr, [0, -.15, .02]);
    return { sh, el, wr, tip };
  };
  const L = arm(1), R = arm(-1);
  Object.assign(H, { lsh: L.sh, lel: L.el, lwr: L.wr, ltip: L.tip, rsh: R.sh, rel: R.el, rwr: R.wr, rtip: R.tip });
  if (C.scale) g.scale.set(...(Array.isArray(C.scale) ? C.scale : [C.scale, C.scale, C.scale]));
  H.mats = []; g.traverse(m => { if (m.isMesh) H.mats.push(m.material); });
  H.f = {}; face(H, {});
  return H;
}

// poses: as rotações 3D dos planos viram ângulos no plano da imagem
const A = (v, i) => v?.[i] || 0;
export function pose(H, p = {}) {
  const lsh = p.lsh ?? [0, 0, .08], rsh = p.rsh ?? [0, 0, -.08], lel = p.lel ?? [-.1, 0, 0], rel = p.rel ?? [-.1, 0, 0];
  const up = (x) => -x * .75 + Math.max(0, -x - 1.6) * .8;
  H.lsh.rotation.set(0, 0, A(lsh, 2) + up(A(lsh, 0))); H.rsh.rotation.set(0, 0, A(rsh, 2) - up(A(rsh, 0)));
  H.lel.rotation.set(0, 0, A(lel, 2) + A(lel, 0) * .8); H.rel.rotation.set(0, 0, A(rel, 2) - A(rel, 0) * .8);
  H.lwr.rotation.set(0, 0, A(p.lwr, 2)); H.rwr.rotation.set(0, 0, A(p.rwr, 2));
  const lh = p.lhip, rh = p.rhip, lk = p.lkn, rk = p.rkn;
  H.lhip.rotation.set(0, 0, A(lh, 2) - A(lh, 0) * .2); H.rhip.rotation.set(0, 0, A(rh, 2) + A(rh, 0) * .2);
  const fl = Math.max(.32, Math.abs(Math.cos(A(lh, 0)))), fr = Math.max(.32, Math.abs(Math.cos(A(rh, 0))));
  H.lth.scale.y = fl; H.lth.position.y = -(.52 / 2 - .03) * fl; H.lkn.position.y = -.46 * fl;
  H.rth.scale.y = fr; H.rth.position.y = -(.52 / 2 - .03) * fr; H.rkn.position.y = -.46 * fr;
  H.lkn.rotation.set(0, 0, -Math.min(A(lk, 0), 2.4) * .62); H.rkn.rotation.set(0, 0, Math.min(A(rk, 0), 2.4) * .62);
  H.spine.rotation.set(0, 0, A(p.spine, 2) - A(p.spine, 1) * .15);
  H.neck.rotation.set(0, 0, A(p.head, 2));
  H.headTurn = -A(p.head, 1); H.headNod = A(p.head, 0);
  H.hips.position.y = p.hy ?? .95;
  face(H, H.f);
}
export function face(H, f = {}) {
  H.f = f;
  const ff = { eyes: f.eyes ?? H.C.eyes ?? 'dot', brows: f.brows ?? 'neutral', mouth: f.mouth ?? 'line',
    look: clamp((f.look ?? 0) + (H.headTurn ?? 0) * 1.5, -1, 1), lookY: clamp((f.lookY ?? 0) - (H.headNod ?? 0) * 1.5, -1, 1), mouthSize: f.mouthSize ?? 1 };
  const t = headTex(H.C, ff, H.view);
  if (H.headMat.map !== t) { H.headMat.map = t; H.headMat.needsUpdate = true; }
}
// a cada quadro: vira o boneco para a câmera (com leve 3/4), espelha pelo lado em que olha, costas quando se afasta
const V1 = new THREE.Vector3();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function billboard(H, camera) {
  if (!H.g.visible) return;
  H.g.updateMatrixWorld(true); H.g.getWorldPosition(V1);
  const camAng = Math.atan2(camera.position.x - V1.x, camera.position.z - V1.z), faceAng = H.g.rotation.y;
  const diff = wrap(faceAng - camAng), back = Math.abs(diff) > 1.95;
  const view = back ? 'back' : 'front';
  if (view !== H.view) { H.view = view; face(H, H.f); }
  const off = back ? 0 : clamp(diff * .45, -.5, .5);
  H.body.rotation.set(0, camAng + off - faceAng, 0);
  H.body.scale.x = (!back && diff > .25) || (back && diff < -.25) ? -1 : 1;
  [H.lsh, H.rsh].forEach(s => s.position.z = back ? -.03 : .03);
  H.neck.position.z = back ? .03 : .02;
}
export function tint(H, color) { H.mats.forEach(m => m.color.set(color)); }

// ---------- mão grande 2D (closes: palma para cima vista de cima) ----------
export function makeHand2D(skin, sleeve) {
  const g = new THREE.Group(), inner = group(g);
  part(inner, .9, 2.0, .45, .62, (q) => {
    pnt(q, () => capsule(q, .26, .6, .38, 1.1), skin, [.26, .6, .64, 1.7]);
    if (sleeve) pnt(q, () => rrect(q, .2, 1.42, .5, .58, .06, .02), sleeve, [.2, 1.42, .7, 2.0], { fabric: true });
    const sh = [[.17, .1, .3], [.31, .03, .34], [.47, .03, .34], [.62, .1, .3]].map(([x, y, h]) => () => capsule(q, x - .075, y, .15, h + .075));
    sh.push(() => { q.beginPath(); q.ellipse(.76, .6, .085, .19, -.6, 0, PI * 2); }, () => { q.beginPath(); q.ellipse(.45, .62, .32, .3, 0, 0, PI * 2); });
    paintU(q, sh, skin, [.1, 0, .9, .95], { lw: 9 / P });
    q.strokeStyle = 'rgba(150,80,50,.45)'; q.lineWidth = .009; q.beginPath(); q.moveTo(.22, .5); q.quadraticCurveTo(.45, .62, .66, .48); q.stroke();
    q.beginPath(); q.moveTo(.3, .72); q.quadraticCurveTo(.45, .78, .58, .7); q.stroke();
  });
  g.inner = inner; g.curl = () => {};
  g.mats = []; g.traverse(m => { if (m.isMesh) g.mats.push(m.material); });
  return g;
}
const V2 = new THREE.Vector3();
export function faceCam(hand, camera) {   // mantém a mão de frente para a câmera; usa a rotação dada como "tremor"
  const tz = hand.rotation.x * .6 + hand.rotation.z * .8;
  hand.lookAt(camera.position); hand.rotateZ(tz);
}
export function palmPoint(hand, camera, lift = .16) {
  hand.updateMatrixWorld(true); hand.getWorldPosition(V2);
  const d = camera.position.clone().sub(V2).normalize();
  return V2.clone().add(d.multiplyScalar(lift));
}
