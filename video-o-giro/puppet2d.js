// Personagens 2D DETALHADOS (recortes vetoriais articulados) dentro dos cenários 3D — "2.5D".
// Interface igual à do personagem 3D: makeHuman / pose / face, + billboard(H, camera) a cada quadro.
import * as THREE from 'three';
import { rng, clamp, canvasTex } from './lib.js';

const PI = Math.PI, TAU = PI * 2, P = 900;           // px por metro nas texturas
const OUT = '#3a281e', RIMC = '#fff2cc';
const css = (h) => '#' + new THREE.Color(h).getHexString();
const mul = (h, k) => { const c = new THREE.Color(h); c.r = Math.min(1, c.r * k); c.g = Math.min(1, c.g * k); c.b = Math.min(1, c.b * k); return '#' + c.getHexString(); };
const rgba = (h, a) => { const c = new THREE.Color(h); return `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${a})`; };
let noiseC;
function noisePat(g) {
  if (!noiseC) { noiseC = document.createElement('canvas'); noiseC.width = noiseC.height = 160; const x = noiseC.getContext('2d'), r = rng(3);
    for (let i = 0; i < 160; i += 2) for (let j = 0; j < 160; j += 2) { const v = r(); x.fillStyle = v > .5 ? `rgba(255,255,255,${(v - .5) * .18})` : `rgba(0,0,0,${(.5 - v) * .18})`; x.fillRect(i, j, 2, 2); }
    x.strokeStyle = 'rgba(0,0,0,.05)'; x.lineWidth = 1; for (let i = 0; i < 160; i += 3) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 160); x.stroke(); } }
  return g.createPattern(noiseC, 'repeat');
}
// ---------- formas (Path2D) e pintura de ilustração ----------
const LW = 5 / P;
const S = (fn) => { const p = new Path2D(); fn(p); return p; };
const pCaps = (x, y, w, h) => S(p => { const r = Math.min(w, h) / 2; p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
const pRR = (x, y, w, h, rt, rb = rt) => S(p => { p.moveTo(x + rt, y); p.lineTo(x + w - rt, y); p.quadraticCurveTo(x + w, y, x + w, y + rt); p.lineTo(x + w, y + h - rb); p.quadraticCurveTo(x + w, y + h, x + w - rb, y + h); p.lineTo(x + rb, y + h); p.quadraticCurveTo(x, y + h, x, y + h - rb); p.lineTo(x, y + rt); p.quadraticCurveTo(x, y, x + rt, y); p.closePath(); });
const pEl = (x, y, rx, ry, rot = 0) => S(p => p.ellipse(x, y, rx, ry, rot, 0, TAU));
const pC = (x, y, r) => S(p => p.arc(x, y, r, 0, TAU));
// pinta um conjunto de formas como uma peça: contorno só na silhueta, trama, volume, sombra cel e brilho
function ink(g, shapes, color, bb, { fabric = false, rim = true, lw = LW, cel = .2, hi = .14, celDir = [1, .25] } = {}) {
  shapes = Array.isArray(shapes) ? shapes : [shapes];
  const [x0, y0, x1, y1] = bb, w = x1 - x0, h = y1 - y0;
  g.lineJoin = g.lineCap = 'round';
  if (rim) { g.save(); g.beginPath(); g.rect(x0 - .1, y0 - .1, w * .42 + .1, h * .78 + .1); g.clip(); g.strokeStyle = RIMC; g.lineWidth = lw * 3.2; shapes.forEach(s => g.stroke(s)); g.restore(); }
  g.strokeStyle = OUT; g.lineWidth = lw * 2; shapes.forEach(s => g.stroke(s));
  const col = typeof color === 'string' ? color : css(color);
  shapes.forEach(s => { g.save(); g.fillStyle = col; g.fill(s); g.clip(s);
    if (fabric) { g.save(); g.scale(1 / P, 1 / P); g.fillStyle = noisePat(g); g.fillRect((x0 - .1) * P, (y0 - .1) * P, (w + .2) * P, (h + .2) * P); g.restore(); }
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,248,230,.16)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(50,25,10,.18)');
    g.fillStyle = gr; g.fillRect(x0 - .1, y0 - .1, w + .2, h + .2);
    if (cel) { const m = new Path2D(); m.rect(x0 - .2, y0 - .2, w + .4, h + .4); m.addPath(s, new DOMMatrix().translate(-w * .26 * celDir[0], -h * .06 * celDir[1])); g.fillStyle = `rgba(70,35,20,${cel})`; g.fill(m, 'evenodd'); }
    if (hi) { const m = new Path2D(); m.rect(x0 - .2, y0 - .2, w + .4, h + .4); m.addPath(s, new DOMMatrix().translate(w * .12, h * .05)); g.fillStyle = `rgba(255,250,235,${hi})`; g.fill(m, 'evenodd'); }
    g.restore(); });
}
const line = (g, pts, color = 'rgba(60,30,15,.45)', w = .004, dash = null) => { g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
const curve = (g, x0, y0, cx, cy, x1, y1, color = 'rgba(60,30,15,.4)', w = .004, dash = null) => { g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.restore(); };
const stitch = (g, p, color = 'rgba(255,240,210,.55)') => { g.save(); g.strokeStyle = color; g.lineWidth = .0035; g.setLineDash([.012, .009]); g.stroke(p); g.restore(); };
const button = (g, x, y, r = .011, col = '#d9c08a') => { g.save(); g.fillStyle = col; g.strokeStyle = OUT; g.lineWidth = .004; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.45)'; [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * r, y + b * r, r * .18, 0, TAU); g.fill(); }); g.restore(); };

// peça plana: caixa w×h (m), pivô em (px,py) do canto superior esquerdo (y para baixo)
const group = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };
function part(parent, w, h, px, py, draw, z = 0) {
  const pad = .05, cw = Math.ceil((w + 2 * pad) * P), ch = Math.ceil((h + 2 * pad) * P);
  const tex = canvasTex(cw, ch, (g) => { g.translate(pad * P, pad * P); g.scale(P, P); draw(g); }); tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * pad, h + 2 * pad), mat);
  m.position.set(w / 2 - px, -(h / 2 - py), z); m.castShadow = true; m.receiveShadow = false;
  parent.add(m); return m;
}

// ---------- cabeça ----------
const HR = .3;
function drawHead(g, C, f, view) {
  const cx = .4, cy = .42, X = (x) => cx + x, Y = (y) => cy - y, bb = [cx - HR, cy - HR, cx + HR, cy + HR];
  const skin = css(C.skin), r = rng(C.id * 7 + 1);
  if (C.hood) { const ph = pC(cx, cy - .005, HR + .07); ink(g, ph, C.hood, [cx - .37, cy - .37, cx + .37, cy + .37], { fabric: true, cel: .25 }); }
  // orelhas
  [-1, 1].forEach(s => { const ex = X(s * .29), ey = Y(-.02); ink(g, pEl(ex, ey, .048, .072), skin, [ex - .05, ey - .075, ex + .05, ey + .075], { cel: .12 });
    curve(g, ex - s * .002, ey - .04, ex + s * .03, ey, ex - s * .002, ey + .04, rgba(0x8a4a2a, .5), .006); });
  // crânio
  const head = pC(cx, cy, HR);
  ink(g, head, skin, bb, { cel: .1, hi: .1, celDir: [.6, .3] });
  g.save(); g.clip(head);
  // bochechas e queixo
  [-1, 1].forEach(s => { const bx = X(s * .17), by = Y(-.065); const gr = g.createRadialGradient(bx, by, 0, bx, by, .065); gr.addColorStop(0, 'rgba(240,120,105,.32)'); gr.addColorStop(1, 'rgba(240,120,105,0)'); g.fillStyle = gr; g.fillRect(bx - .07, by - .07, .14, .14); });
  if (view !== 'back' && C.hairStyle !== 'bald') { const gr = g.createLinearGradient(0, Y(.24), 0, Y(.12)); gr.addColorStop(0, 'rgba(70,35,20,.28)'); gr.addColorStop(1, 'rgba(70,35,20,0)'); g.fillStyle = gr; g.fillRect(cx - .3, Y(.3), .6, .18); }
  if (C.age) { [0, 1, 2].forEach(k => curve(g, X(-.1 + k * .01), Y(.2 - k * .028), cx, Y(.215 - k * .028), X(.1 - k * .01), Y(.2 - k * .028), rgba(0x8a4a2a, .4), .005));
    [-1, 1].forEach(s => { [0, 1].forEach(k => line(g, [[X(s * .175), Y(.035 + k * .02)], [X(s * .21), Y(.045 + k * .03)]], rgba(0x8a4a2a, .45), .004)); curve(g, X(s * .06), Y(-.07), X(s * .085), Y(-.1), X(s * .07), Y(-.14), rgba(0x8a4a2a, .35), .005); });
    for (let i = 0; i < 6; i++) { g.fillStyle = rgba(0xb07040, .18); g.beginPath(); g.arc(X((r() - .5) * .35), Y(.12 + r() * .12), .008 + r() * .01, 0, TAU); g.fill(); } }
  g.restore();
  if (view === 'back') {
    if (C.hairStyle !== 'bald') { const lobes = []; for (let k = 0; k <= 14; k++) { const a = PI * (.92 + k / 14 * 1.16); lobes.push(pC(cx + Math.cos(a) * (HR + .005), cy + Math.sin(a) * (HR + .005) + (a > PI * 1.9 || a < PI * 1.1 ? .06 : 0), .078 + r() * .02)); }
      lobes.push(S(p => { p.arc(cx, cy + .02, HR + .02, PI * .92, PI * 2.08); p.quadraticCurveTo(cx, cy + .33, cx - (HR + .02) * Math.cos(PI * .08), cy + .02 + (HR + .02) * Math.sin(PI * .08)); p.closePath(); }));
      ink(g, lobes, C.hair, [cx - .38, cy - .38, cx + .38, cy + .3], { fabric: true, cel: .22 }); hairStrands(g, cx, cy, r, C); }
    if (C.sideHair) [-1, 1].forEach(s => ink(g, pEl(X(s * .26), Y(.05), .045, .08, s * .2), C.sideHair, bb, { rim: false, cel: .1 }));
    if (C.hood) ink(g, S(p => { p.arc(cx, cy, HR + .065, PI * .8, PI * 2.2); p.closePath(); }), C.hood, [cx - .37, cy - .37, cx + .37, cy + .2], { fabric: true, cel: .25 });
    return;
  }
  // barba por fazer: pontinhos + sombra
  if (C.beard) { g.save(); g.clip(head); const jaw = S(p => { p.moveTo(X(-.28), Y(-.04)); p.quadraticCurveTo(cx, Y(-.09), X(.28), Y(-.04)); p.lineTo(X(.22), Y(-.25)); p.quadraticCurveTo(cx, Y(-.36), X(-.22), Y(-.25)); p.closePath(); });
    const jg = g.createLinearGradient(0, Y(-.05), 0, Y(-.2)); jg.addColorStop(0, rgba(C.beard, 0)); jg.addColorStop(1, rgba(C.beard, .2)); g.fillStyle = jg; g.fill(jaw); g.clip(jaw); g.fillStyle = rgba(C.beard, .3);
    for (let i = 0; i < 260; i++) { const x = X((r() - .5) * .52), y = Y(-.1 - r() * .22); if (Math.abs(x - cx) < .05 && Math.abs(y - Y(-.12)) < .025) continue; g.beginPath(); g.arc(x, y, .0016 + r() * .0012, 0, TAU); g.fill(); }
    g.restore(); }
  // olhos
  const eyes = f.eyes ?? C.eyes ?? 'dot', look = (f.look ?? 0) * .018, lookY = -(f.lookY ?? 0) * .018;
  [-1, 1].forEach(s => { const x = X(s * .1), y = Y(.03);
    if (eyes === 'big') {
      g.fillStyle = '#fbf8f2'; g.strokeStyle = '#6e625a'; g.lineWidth = .009; g.beginPath(); g.ellipse(x, y, .066, .072, 0, 0, TAU); g.fill();
      g.save(); g.clip(pEl(x, y, .066, .072)); g.fillStyle = 'rgba(120,100,90,.18)'; g.beginPath(); g.ellipse(x, y - .04, .07, .04, 0, 0, TAU); g.fill(); g.restore(); g.stroke();
      const px = x + look * 1.3, py = y + lookY * 1.3;
      g.fillStyle = '#5a3a24'; g.beginPath(); g.arc(px, py, .032, 0, TAU); g.fill(); g.fillStyle = '#1a120e'; g.beginPath(); g.arc(px, py, .02, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - .011, py - .012, .008, 0, TAU); g.fill(); g.beginPath(); g.arc(px + .01, py + .01, .0035, 0, TAU); g.fill();
      curve(g, x - .07, y - .03, x, y - .1, x + .07, y - .03, '#2a1c14', .009);
    } else if (eyes === 'closed') { curve(g, x - .034, y - .004, x, y + .026, x + .034, y - .004, '#2a1c14', .011); line(g, [[x - .03, y + .006], [x - .042, y + .014]], '#2a1c14', .006); line(g, [[x + .03, y + .006], [x + .042, y + .014]], '#2a1c14', .006); }
    else if (eyes === 'squint') { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look, y + .006, .022, .011, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look - .007, y + .003, .003, 0, TAU); g.fill();
      curve(g, x - .04, y - .004, x, y - .022, x + .04, y - .004, '#2a1c14', .009); line(g, [[x - .03, y + .022], [x + .03, y + .022]], rgba(0x8a4a2a, .35), .004); }
    else { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look, y + lookY, .022, .03, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look - .007, y + lookY - .011, .0065, 0, TAU); g.fill(); } });
  // sobrancelhas com fios
  const b = f.brows ?? 'neutral';
  [-1, 1].forEach(s => { let rz = 0, dy = 0; if (b === 'angry') rz = s * .45; if (b === 'sad') rz = -s * .38; if (b === 'up') dy = -.032; if (b === 'oneup' && s > 0) { dy = -.045; rz = -.22; }
    if (C.longBrows) rz -= s * .42; const L = C.longBrows ? .1 : .074;
    g.save(); g.translate(X(s * .105), Y(.14) + dy); g.rotate(rz);
    const br = S(p => { p.moveTo(-L, .006); p.quadraticCurveTo(-L * .2, -.03, L, .004); p.quadraticCurveTo(0, C.longBrows ? .026 : .014, -L, .006); p.closePath(); });
    g.fillStyle = css(C.brow); g.fill(br); g.save(); g.clip(br); g.strokeStyle = mul(C.brow, C.longBrows ? .8 : 1.6); g.lineWidth = .0028;
    for (let i = 0; i < 14; i++) { const t = -L + (i / 13) * 2 * L; g.beginPath(); g.moveTo(t, .01); g.lineTo(t + .012, -.012); g.stroke(); } g.restore(); g.restore(); });
  // nariz
  curve(g, X(-.012), Y(-.02), X(-.018), Y(-.05), cx, Y(-.052), rgba(0xa05a38, .85), .007);
  g.fillStyle = rgba(0x8a4a2a, .16); g.beginPath(); g.ellipse(X(.012), Y(-.045), .014, .01, 0, 0, TAU); g.fill();
  // boca
  const mo = f.mouth ?? 'line', mx = cx, my = Y(-.12), sz = f.mouthSize ?? 1, MC = '#4a2018';
  if (mo === 'line') { curve(g, mx - .036, my - .002, mx, my + .006, mx + .036, my - .002, MC, .01); line(g, [[mx - .04, my - .006], [mx - .036, my - .002]], MC, .006); }
  if (mo === 'smile') { curve(g, mx - .058, my - .016, mx, my + .042, mx + .058, my - .016, MC, .011); [-1, 1].forEach(s => curve(g, mx + s * .062, my - .026, mx + s * .072, my - .014, mx + s * .064, my - .004, MC, .006)); }
  if (mo === 'sad') { curve(g, mx - .044, my + .014, mx, my - .024, mx + .044, my + .014, MC, .01); }
  if (mo === 'o') { const m = pEl(mx, my + .01, .042 * sz, .058 * sz); g.fillStyle = '#4a1822'; g.fill(m); g.save(); g.clip(m);
    g.fillStyle = '#fbf6ee'; g.fillRect(mx - .05, my + .01 - .058 * sz, .1, .016 * sz);
    g.fillStyle = '#e57c8c'; g.beginPath(); g.ellipse(mx, my + .06 * sz, .036 * sz, .03 * sz, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(mx - .01, my + .05 * sz, .01, .006, 0, 0, TAU); g.fill();
    g.restore(); g.strokeStyle = '#2e1014'; g.lineWidth = .007; g.stroke(m); }
  g.fillStyle = rgba(0x8a4a2a, .12); g.beginPath(); g.ellipse(mx, Y(-.205), .045, .012, 0, 0, TAU); g.fill();
  // lenço (ladrões)
  if (C.scarf) { g.save(); g.clip(pC(cx, cy, HR + .006)); const sc = S(p => { p.moveTo(cx - .36, Y(-.035)); p.quadraticCurveTo(cx, Y(-.06), cx + .36, Y(-.035)); p.lineTo(cx + .36, cy + .4); p.lineTo(cx - .36, cy + .4); p.closePath(); });
    ink(g, sc, C.scarf, [cx - .3, Y(-.04), cx + .3, cy + .3], { fabric: true, rim: false, cel: .22 });
    [[-.12, -.1], [.04, -.13], [.15, -.09]].forEach(([a, bq]) => curve(g, X(a), Y(-.05), X(a + .02), Y(bq), X(a - .02), Y(-.27), 'rgba(0,0,0,.35)', .005)); g.restore();
    g.strokeStyle = OUT; g.lineWidth = LW * 1.2; g.stroke(head); }
  // cabelo
  if (C.hairStyle === 'curly') {
    const lobes = [];
    for (let k = 0; k <= 13; k++) { const a = PI * (1.04 + k / 13 * .92); lobes.push([cx + Math.cos(a) * (HR + .008), cy + Math.sin(a) * (HR + .008) + (k % 2 ? .014 : 0), .074 + r() * .02]); }
    for (let k = 0; k < 6; k++) lobes.push([X(-.16 + k * .064), Y(.17 + (k % 2) * .02), .055 + r() * .012]);
    const cap = S(p => { p.moveTo(X(-.3), Y(.03)); p.quadraticCurveTo(X(-.22), Y(.2), cx, Y(.2)); p.quadraticCurveTo(X(.22), Y(.2), X(.3), Y(.03)); p.arc(cx, cy, HR + .035, 0, PI, true); p.closePath(); });
    ink(g, [cap, ...lobes.map(([x, y, rr]) => pC(x, y, rr))], C.hair, [cx - .38, cy - .4, cx + .38, cy + .12], { fabric: true, cel: .24, hi: .12 });
    lobes.forEach(([x, y, rr], i) => { curve(g, x - rr * .55, y + rr * .1, x - rr * .1, y - rr * .7, x + rr * .5, y - rr * .2, rgba(0xffffff, .16), .006);
      curve(g, x - rr * .4, y + rr * .35, x + rr * .1, y + rr * .55, x + rr * .45, y + rr * .15, 'rgba(0,0,0,.25)', .005); });
    hairStrands(g, cx, cy, r, C);
  }
  if (C.sideHair) [-1, 1].forEach(s => { const sh = [pEl(X(s * .265), Y(.1), .034, .06, s * .3), pEl(X(s * .285), Y(.04), .026, .045, s * .2)];
    ink(g, sh, C.sideHair, [X(s * .265) - .04, Y(.17), X(s * .265) + .04, Y(.0)], { rim: false, cel: .12 });
    for (let i = 0; i < 5; i++) line(g, [[X(s * (.25 + i * .008)), Y(.14 - i * .01)], [X(s * (.27 + i * .008)), Y(.06 - i * .01)]], 'rgba(120,110,100,.5)', .003); });
  if (C.hood) { const hd = S(p => { p.arc(cx, cy, HR + .065, PI * 1.03, PI * 1.97); p.quadraticCurveTo(cx + .1, cy - .2, cx, cy - .205); p.quadraticCurveTo(cx - .1, cy - .2, cx - (HR + .065) * Math.cos(.03 * PI), cy - (HR + .065) * Math.sin(.03 * PI)); p.closePath(); });
    ink(g, hd, C.hood, [cx - .37, cy - .37, cx + .37, cy - .15], { fabric: true, cel: .25 }); stitch(g, S(p => p.arc(cx, cy, HR + .045, PI * 1.08, PI * 1.92)), 'rgba(255,255,255,.25)'); }
}
function hairStrands(g, cx, cy, r, C) { g.save(); g.strokeStyle = rgba(0x000000, .18); g.lineWidth = .003;
  for (let i = 0; i < 24; i++) { const a = PI * (1.1 + r() * .8), rr = HR * (.5 + r() * .45); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; g.beginPath(); g.arc(x, y, .012 + r() * .01, a, a + 2.4); g.stroke(); } g.restore(); }
const headCache = new Map();
function headTex(C, f, view) {
  const key = JSON.stringify([C.id, view, f]); if (headCache.has(key)) return headCache.get(key);
  const t = canvasTex(Math.ceil(.9 * P), Math.ceil(.9 * P), (g) => { g.translate(.05 * P, .05 * P); g.scale(P, P); drawHead(g, C, f, view); }); t.anisotropy = 8;
  headCache.set(key, t); return t;
}

// ---------- corpo ----------
function drawTorso(q, C) {
  const shirt = C.shirt, W = .54, sk = css(C.skin);
  // pescoço
  ink(q, pRR(.215, 0, .11, .19, .02), sk, [.215, 0, .325, .19], { rim: false, cel: .1 });
  q.fillStyle = 'rgba(70,35,20,.35)'; q.beginPath(); q.ellipse(.27, .015, .07, .03, 0, 0, TAU); q.fill();
  // corpo da camisa
  const body = pRR(.01, .1, .52, .76, .15, .05);
  ink(q, body, shirt, [.01, .1, .53, .86], { fabric: true, cel: .2 });
  q.save(); q.clip(body);
  if (C.print) { q.fillStyle = 'rgba(255,255,255,.08)'; for (let y = .16; y < .86; y += .04) for (let x = .03; x < .53; x += .04) { q.beginPath(); q.moveTo(x, y - .008); q.lineTo(x + .008, y); q.lineTo(x, y + .008); q.lineTo(x - .008, y); q.fill(); } }
  curve(q, .06, .2, .11, .26, .1, .34); curve(q, .48, .2, .43, .26, .44, .34);           // dobras das axilas
  curve(q, .1, .5, .16, .54, .22, .53); curve(q, .32, .58, .38, .6, .44, .56);           // dobras do tronco
  curve(q, .03, .18, .08, .14, .14, .13, 'rgba(60,30,15,.35)'); curve(q, .51, .18, .46, .14, .4, .13, 'rgba(60,30,15,.35)');   // costuras do ombro
  q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(.01, .8, .52, .06); stitch(q, S(p => { p.moveTo(.03, .81); p.lineTo(.51, .81); }));
  if (C.placket) { line(q, [[.27, .14], [.27, .42]], 'rgba(60,30,15,.45)', .005); [.2, .28, .36].forEach(y => button(q, .285, y, .009)); }
  q.restore();
  // colete
  if (C.vest) { [[.005, 1], [.355, -1]].forEach(([x, s]) => { const v = pRR(x, .12, .18, .745, .08, .04); ink(q, v, C.vest, [x, .12, x + .18, .865], { fabric: true, cel: .24 });
      q.save(); q.clip(v); stitch(q, pRR(x + .012, .135, .156, .715, .07, .03)); curve(q, x + .05, .3, x + .09, .34, x + .14, .32); q.restore(); });
    [.3, .42, .54].forEach(y => button(q, .165, y, .011, '#c9a45a'));
    const pk = pRR(.385, .5, .12, .11, .015); ink(q, pk, mul(C.vest, .9), [.385, .5, .505, .61], { rim: false, cel: .15 }); ink(q, pRR(.38, .49, .13, .04, .012), mul(C.vest, .8), [.38, .49, .51, .53], { rim: false, cel: 0, hi: 0 }); button(q, .445, .51, .008, '#c9a45a');
    const pt = pRR(.04, .62, .1, .1, .01); q.fillStyle = '#c9b48a'; q.fill(pt); q.strokeStyle = OUT; q.lineWidth = .004; q.stroke(pt);
    for (let i = 0; i < 6; i++) { line(q, [[.045 + i * .017, .615], [.055 + i * .017, .63]], OUT, .0035); line(q, [[.045 + i * .017, .71], [.055 + i * .017, .725]], OUT, .0035); } }
  // avental com ferramentas
  if (C.apron) { const ap = pRR(.1, .3, .34, .56, .03, .05); ink(q, ap, C.apron, [.1, .3, .44, .86], { fabric: true, cel: .22 });
    q.save(); q.clip(ap); stitch(q, pRR(.112, .312, .316, .536, .025, .04)); q.fillStyle = 'rgba(30,15,5,.15)'; [[.18, .7, .03], [.36, .78, .02]].forEach(([x, y, rr]) => { q.beginPath(); q.ellipse(x, y, rr * 1.4, rr, .4, 0, TAU); q.fill(); }); q.restore();
    line(q, [[.13, .3], [.2, .13]], css(C.apron), .014); line(q, [[.41, .3], [.34, .13]], css(C.apron), .014);
    ink(q, pRR(.17, .47, .1, .03, .004), '#d8282a', [.17, .47, .27, .5], { rim: false, cel: .1 }); line(q, [[.215, .47], [.215, .4]], '#b8c0c6', .008);
    line(q, [[.3, .48], [.3, .4]], '#c9ccd0', .006); line(q, [[.315, .48], [.318, .41]], '#c9ccd0', .006); line(q, [[.35, .49], [.36, .4]], '#f0c040', .012);
    const pk = pRR(.15, .46, .24, .1, .012); ink(q, pk, mul(C.apron, .88), [.15, .46, .39, .56], { rim: false, cel: .15 }); stitch(q, pRR(.16, .47, .22, .08, .01)); line(q, [[.27, .46], [.27, .56]], 'rgba(255,240,210,.45)', .0035, [.012, .009]); }
  // monge: túnica cruzada, faixa, colar de contas
  if (C.monk) { const ul = S(p => { p.moveTo(.2, .1); p.lineTo(.34, .1); p.lineTo(.27, .34); p.closePath(); }); ink(q, ul, '#e8c88a', [.2, .1, .34, .34], { rim: false, cel: .1 });
    const tr = S(p => { p.moveTo(.08, .14); p.lineTo(.16, .12); p.lineTo(.46, .72); p.lineTo(.38, .74); p.closePath(); }); ink(q, tr, mul(C.shirt, .78), [.08, .12, .46, .74], { rim: false, cel: .15 });
    stitch(q, S(p => { p.moveTo(.12, .14); p.lineTo(.42, .73); }));
    const sash = pRR(.02, .64, .5, .07, .02); ink(q, sash, '#e0962a', [.02, .64, .52, .71], { fabric: true, cel: .2 });
    ink(q, [S(p => { p.moveTo(.4, .69); p.lineTo(.46, .69); p.lineTo(.47, .84); p.lineTo(.42, .83); p.closePath(); }), S(p => { p.moveTo(.43, .69); p.lineTo(.49, .69); p.lineTo(.52, .8); p.lineTo(.47, .81); p.closePath(); })], '#d0841f', [.4, .69, .52, .84], { rim: false, cel: .15 });
    ink(q, pC(.44, .675, .022), '#e8a83a', [.42, .65, .46, .7], { rim: false });
    for (let i = 0; i < 22; i++) { const a = PI * (.1 + i / 21 * .8), x = .27 + Math.cos(a) * .17, y = .14 + Math.sin(a) * .26; ink(q, pC(x, y, .013), '#5a2e1a', [x - .013, y - .013, x + .013, y + .013], { rim: false, cel: .2, hi: .3, lw: .0025 }); }
    ink(q, pC(.27, .41, .02), '#3a1a10', [.25, .39, .29, .43], { rim: false, hi: .3 }); line(q, [[.27, .43], [.27, .5]], '#c0392b', .012); }
  // ladrões: correia transversal com fivela, faca
  if (C.strap) { const st = S(p => { p.moveTo(.06, .14); p.lineTo(.12, .12); p.lineTo(.5, .74); p.lineTo(.44, .76); p.closePath(); }); ink(q, st, '#5a3a24', [.06, .12, .5, .76], { rim: false, cel: .15 }); stitch(q, S(p => { p.moveTo(.09, .14); p.lineTo(.47, .74); }));
    ink(q, pRR(.24, .4, .06, .05, .008), '#c9a45a', [.24, .4, .3, .45], { rim: false, cel: .1 }); }
  // cinto com fivela, furos e bolsinha
  if (C.belt) { const bt = pRR(.012, .695, .516, .06, .01); ink(q, bt, C.belt, [.012, .695, .528, .755], { rim: false, cel: .2 }); stitch(q, pRR(.02, .703, .5, .044, .008), 'rgba(255,230,190,.35)');
    [.34, .37, .4].forEach(x => { q.fillStyle = 'rgba(0,0,0,.6)'; q.beginPath(); q.arc(x, .725, .005, 0, TAU); q.fill(); });
    q.save(); q.strokeStyle = '#d9b25a'; q.lineWidth = .009; q.strokeRect(.235, .7, .07, .05); line(q, [[.24, .725], [.3, .725]], '#e8c870', .006); q.restore();
    const po = pRR(.4, .75, .1, .1, .02, .035); ink(q, po, mul(C.belt, 1.3), [.4, .75, .5, .85], { cel: .2 }); ink(q, pRR(.395, .745, .11, .045, .015), mul(C.belt, 1.1), [.395, .745, .505, .79], { rim: false, cel: .1 }); button(q, .45, .78, .007, '#c9a45a'); }
  if (C.loupe) { line(q, [[.23, .15], [.3, .3], [.34, .42]], '#3a2a1c', .004); q.fillStyle = 'rgba(207,238,255,.9)'; q.beginPath(); q.arc(.35, .46, .04, 0, TAU); q.fill();
    q.fillStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.ellipse(.338, .447, .012, .007, -.6, 0, TAU); q.fill(); q.strokeStyle = '#c9a040'; q.lineWidth = .012; q.beginPath(); q.arc(.35, .46, .04, 0, TAU); q.stroke(); q.strokeStyle = '#8a6420'; q.lineWidth = .004; q.beginPath(); q.arc(.35, .46, .034, 0, TAU); q.stroke(); }
  // gola
  ink(q, pEl(.27, .132, .1, .046), C.collar ?? mul(shirt, 1.12), [.17, .086, .37, .178], { rim: false, cel: .1, hi: .1 });
  q.fillStyle = sk; q.beginPath(); q.ellipse(.27, .125, .062, .026, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(70,35,20,.3)'; q.beginPath(); q.ellipse(.27, .118, .06, .016, 0, 0, TAU); q.fill();
  stitch(q, pEl(.27, .132, .086, .036), 'rgba(0,0,0,.25)');
}
function drawUpperArm(q, C, s) {
  const sleeve = C.sleeve ?? C.shirt, sk = css(C.skin);
  if (C.longSleeve) { const sl = pCaps(.01, 0, .15, .47); ink(q, sl, sleeve, [0, 0, .17, .47], { fabric: true, cel: .22 });
    q.save(); q.clip(sl); curve(q, .03, .1, .08, .14, .14, .12); curve(q, .03, .36, .08, .4, .15, .36); curve(q, .04, .41, .09, .44, .14, .42); line(q, [[.085, .02], [.085, .45]], 'rgba(60,30,15,.18)', .004); q.restore(); }
  else { ink(q, pCaps(.03, .04, .11, .43), sk, [0, 0, .17, .47], { cel: .16 }); const sl = pCaps(.005, 0, .16, .22); ink(q, sl, sleeve, [0, 0, .17, .22], { fabric: true, cel: .22 });
    q.save(); q.clip(sl); stitch(q, S(p => { p.moveTo(.015, .19); p.quadraticCurveTo(.085, .205, .155, .19); })); curve(q, .03, .08, .07, .12, .12, .1); q.restore(); }
}
function drawForearm(q, C, s) {
  const sleeve = C.sleeve ?? C.shirt, sk = css(C.skin);
  if (C.longSleeve) { const sl = pCaps(.008, 0, .134, .4); ink(q, sl, sleeve, [0, 0, .15, .41], { fabric: true, cel: .22 });
    q.save(); q.clip(sl); curve(q, .02, .1, .07, .13, .13, .1); const cf = pRR(.008, .32, .134, .06, .01); q.fillStyle = mul(sleeve, .82); q.fill(cf); stitch(q, pRR(.016, .328, .118, .044, .008), 'rgba(0,0,0,.25)'); q.restore(); button(q, .075 + s * .035, .35, .008); }
  else { const fa = pCaps(.02, 0, .105, .4); ink(q, fa, sk, [0, 0, .15, .41], { cel: .16 }); curve(q, .04, .36, .07, .37, .1, .36, rgba(0x8a4a2a, .35), .004); }
}
function drawHandSmall(q, C, s) {
  const sk = css(C.skin), tx = s > 0 ? .02 : .14;
  const palm = pEl(.08, .075, .06, .07), th = pEl(tx, .06, .023, .042, s * .5);
  const fingers = [.048, .07, .092, .114].map((x, i) => pCaps(x - .012, .1, .024, .05 - Math.abs(i - 1.5) * .006));
  ink(q, [palm, th, ...fingers], sk, [0, 0, .16, .18], { cel: .18 });
  [.059, .081, .103].forEach(x => line(q, [[x, .11], [x, .145]], rgba(0x8a4a2a, .5), .0035));
  curve(q, .04, .1, .08, .108, .12, .1, rgba(0x8a4a2a, .35), .0035);
  [.048, .07, .092, .114].forEach(x => { q.fillStyle = 'rgba(255,240,230,.5)'; q.beginPath(); q.ellipse(x, .142, .007, .005, 0, 0, TAU); q.fill(); });
}
function drawThigh(q, C) {
  const pa = pCaps(.005, 0, .18, .52); ink(q, pa, C.pants, [0, 0, .19, .52], { fabric: true, cel: .22 });
  q.save(); q.clip(pa); line(q, [[.095, .06], [.098, .5]], 'rgba(255,255,255,.12)', .005); line(q, [[.1, .06], [.103, .5]], 'rgba(0,0,0,.18)', .004);
  curve(q, .02, .03, .06, .1, .05, .16, 'rgba(0,0,0,.25)'); curve(q, .03, .4, .09, .44, .16, .41); stitch(q, S(p => { p.moveTo(.012, .04); p.lineTo(.012, .5); }), 'rgba(255,255,255,.2)'); q.restore();
}
function drawShin(q, C) {
  const pa = pCaps(.005, 0, .17, .47), skin = !!C.shorts; ink(q, pa, skin ? C.skin : C.pants, [0, 0, .18, .47], { fabric: !skin, cel: .2 });
  if (!skin) { q.save(); q.clip(pa); [[.03, .04], [.05, .07]].forEach(([a, b]) => curve(q, a, b, .09, b + .03, .15, b)); curve(q, .03, .3, .08, .33, .14, .3);
    q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(0, .41, .18, .06); stitch(q, S(p => { p.moveTo(.015, .42); p.lineTo(.16, .42); }), 'rgba(255,255,255,.22)'); q.restore(); }
}
function drawShoe(q, C) {
  const up = pRR(.005, 0, .22, .1, .05, .02); ink(q, up, C.shoes, [0, 0, .23, .13], { cel: .22, hi: .2 });
  const sole = pRR(0, .085, .23, .04, .015); ink(q, sole, mul(C.shoes, .6), [0, .085, .23, .125], { rim: false, cel: .1, hi: 0 });
  q.save(); q.clip(up); stitch(q, pRR(.02, .015, .19, .07, .04, .015), 'rgba(255,240,210,.35)');
  if (C.laces) for (let i = 0; i < 3; i++) { line(q, [[.09, .02 + i * .02], [.14, .035 + i * .02]], '#f0ece4', .005); line(q, [[.14, .02 + i * .02], [.09, .035 + i * .02]], '#f0ece4', .005); } q.restore();
  q.fillStyle = 'rgba(255,255,255,.35)'; q.beginPath(); q.ellipse(.07, .03, .025, .01, -.3, 0, TAU); q.fill();
}

let uid = 0;
export function makeHuman(o = {}) {
  const C = { id: uid++, skin: 0xf7c193, shirt: 0xdedede, pants: 0x3a4a6b, shoes: 0x4a3226, hair: 0x4a2c1a, sleeve: null, brow: 0x3a2416, ...o };
  const g = new THREE.Group(); const H = { g, C, is2D: true, view: 'front' };
  const body = group(g); H.body = body;
  const hips = group(body, [0, .95, 0]); H.hips = hips;
  const spine = group(hips); H.spine = spine;
  const leg = (s) => {
    const hp = group(hips, [s * .12, 0, -.02]);
    const th = part(hp, .19, .52, .095, .03, (q) => drawThigh(q, C));
    const kn = group(hp, [0, -.46, .001]);
    part(kn, .18, .47, .09, .03, (q) => drawShin(q, C));
    part(kn, .23, .13, .115, -.36, (q) => drawShoe(q, C), .002);
    return { hp, kn, th };
  };
  const LL = leg(1), RL = leg(-1);
  Object.assign(H, { lhip: LL.hp, lkn: LL.kn, rhip: RL.hp, rkn: RL.kn, lth: LL.th, rth: RL.th });
  part(spine, .54, .87, .27, .82, (q) => drawTorso(q, C));
  if (C.skirt) part(hips, .76, .62, .38, .02, (q) => { const sk = S(p => { p.moveTo(.14, 0); p.lineTo(.62, 0); p.lineTo(.75, .58); p.quadraticCurveTo(.38, .63, .01, .58); p.closePath(); });
    ink(q, sk, C.skirt, [0, 0, .76, .62], { fabric: true, cel: .24 }); q.save(); q.clip(sk);
    [.2, .3, .38, .46, .56].forEach((x, i) => line(q, [[x + (i - 2) * .01, .05], [x + (i - 2) * .05, .6]], 'rgba(0,0,0,.2)', .005));
    q.fillStyle = 'rgba(232,200,138,.9)'; q.beginPath(); q.moveTo(.0, .54); q.quadraticCurveTo(.38, .59, .76, .54); q.lineTo(.76, .62); q.lineTo(0, .62); q.fill(); stitch(q, S(p => { p.moveTo(.02, .55); p.quadraticCurveTo(.38, .6, .74, .55); }), 'rgba(0,0,0,.3)'); q.restore(); }, .012);
  const neck = group(spine, [0, .72, .02]); H.neck = neck;
  const head = group(neck, [0, .31, 0]); H.head = head;
  H.headMat = new THREE.MeshBasicMaterial({ alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), H.headMat); hm.position.set(0, -.02, 0); hm.castShadow = true; head.add(hm);
  H.face = { eyes: [-1, 1].map(s => ({ pup: group(head, [s * .1, -.01, .01]) })) };
  const arm = (s) => {
    const sh = group(spine, [s * .27, .57, .03]);
    part(sh, .17, .47, .085, .05, (q) => drawUpperArm(q, C, s));
    const el = group(sh, [0, -.4, .001]);
    part(el, .15, .41, .075, .03, (q) => drawForearm(q, C, s));
    part(el, .16, .16, .08, .08, (q) => { const c = C.longSleeve ? (C.sleeve ?? C.shirt) : C.skin; ink(q, pC(.08, .08, C.longSleeve ? .074 : .054), c, [0, 0, .16, .16], { fabric: C.longSleeve, cel: .2, rim: false, lw: 3 / P }); curve(q, .04, .09, .08, .12, .12, .09); }, .0015);
    const wr = group(el, [0, -.36, .002]);
    part(wr, .16, .18, .08, .01, (q) => drawHandSmall(q, C, s));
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

// ---------- mão grande 2D detalhada (closes: palma para cima vista de cima) ----------
export function makeHand2D(skin, sleeve) {
  const g = new THREE.Group(), inner = group(g);
  part(inner, .9, 2.0, .45, .62, (q) => {
    const sk = css(skin);
    const fa = pCaps(.26, .6, .38, 1.1); ink(q, fa, sk, [.26, .6, .64, 1.7], { cel: .18, lw: 8 / P });
    q.save(); q.clip(fa); [1.0, 1.04].forEach(y => curve(q, .32, y, .45, y + .03, .58, y, rgba(0x8a4a2a, .4), .007)); q.restore();
    if (sleeve) { const sl = pRR(.2, 1.42, .5, .58, .06, .02); ink(q, sl, sleeve, [.2, 1.42, .7, 2.0], { fabric: true, cel: .22, lw: 8 / P });
      q.save(); q.clip(sl); const cf = pRR(.2, 1.42, .5, .11, .05, .0); q.fillStyle = 'rgba(0,0,0,.14)'; q.fill(cf); stitch(q, S(p => { p.moveTo(.22, 1.52); p.lineTo(.68, 1.52); }), 'rgba(0,0,0,.3)');
      curve(q, .26, 1.62, .4, 1.68, .5, 1.6); curve(q, .42, 1.75, .55, 1.8, .66, 1.72); q.restore(); button(q, .62, 1.47, .022); }
    const fingers = [[.17, .1, .3], [.31, .03, .34], [.47, .03, .34], [.62, .1, .3]].map(([x, y, h]) => pCaps(x - .075, y, .15, h + .075));
    const thumb = pEl(.76, .6, .085, .19, -.6), palm = pEl(.45, .62, .32, .3);
    ink(q, [...fingers, thumb, palm], sk, [.1, 0, .9, .95], { lw: 9 / P, cel: .16, hi: .1 });
    [[.17, .1, .3], [.31, .03, .34], [.47, .03, .34], [.62, .1, .3]].forEach(([x, y, h]) => { [.33, .6].forEach(k => curve(q, x - .05, y + h * k, x, y + h * k + .018, x + .05, y + h * k, rgba(0x8a4a2a, .5), .006));
      q.fillStyle = 'rgba(255,225,205,.55)'; q.beginPath(); q.ellipse(x, y + .07, .045, .04, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(160,80,50,.12)'; q.beginPath(); q.ellipse(x + .03, y + .1, .025, .05, 0, 0, TAU); q.fill(); });
    [.245, .385, .545].forEach(x => line(q, [[x, .36], [x, .44]], rgba(0x8a4a2a, .45), .006));
    curve(q, .2, .5, .45, .6, .7, .46, rgba(0x8a4a2a, .55), .009); curve(q, .24, .6, .42, .66, .6, .58, rgba(0x8a4a2a, .5), .008); curve(q, .62, .55, .5, .7, .56, .88, rgba(0x8a4a2a, .5), .008);
    curve(q, .7, .48, .8, .55, .82, .7, rgba(0x8a4a2a, .4), .006);
    q.fillStyle = 'rgba(255,230,210,.35)'; q.beginPath(); q.ellipse(.36, .7, .12, .08, 0, 0, TAU); q.fill();
  });
  g.inner = inner; g.curl = () => {};
  g.mats = []; g.traverse(m => { if (m.isMesh) g.mats.push(m.material); });
  return g;
}
const V2 = new THREE.Vector3();
export function faceCam(hand, camera) {
  const tz = hand.rotation.x * .6 + hand.rotation.z * .8;
  hand.lookAt(camera.position); hand.rotateZ(tz);
}
export function palmPoint(hand, camera, lift = .16) {
  hand.updateMatrixWorld(true); hand.getWorldPosition(V2);
  const d = camera.position.clone().sub(V2).normalize();
  return V2.clone().add(d.multiplyScalar(lift));
}
// ferramentas de pintura reaproveitadas pelos cenários/objetos 2D
export { ink, line, curve, stitch, button, S, pCaps, pRR, pEl, pC, css, mul, rgba, noisePat };
