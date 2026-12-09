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
// ESTILO "A ONDA" (C.k): sem contorno escuro, fio de luz em volta da silhueta inteira, membros em tubo, mãos grandes, olhos de pálpebra, cabelo em mechas
let KS = null;
const withK = (C, fn) => { const prev = KS; KS = C.k ? C : null; try { return fn(); } finally { KS = prev; } };
const S = (fn) => { const p = new Path2D(); fn(p); return p; };
const pCaps = (x, y, w, h) => S(p => { const r = Math.min(w, h) / 2; p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
const pRR = (x, y, w, h, rt, rb = rt) => S(p => { p.moveTo(x + rt, y); p.lineTo(x + w - rt, y); p.quadraticCurveTo(x + w, y, x + w, y + rt); p.lineTo(x + w, y + h - rb); p.quadraticCurveTo(x + w, y + h, x + w - rb, y + h); p.lineTo(x + rb, y + h); p.quadraticCurveTo(x, y + h, x, y + h - rb); p.lineTo(x, y + rt); p.quadraticCurveTo(x, y, x + rt, y); p.closePath(); });
const pEl = (x, y, rx, ry, rot = 0) => S(p => p.ellipse(x, y, rx, ry, rot, 0, TAU));
const pC = (x, y, r) => S(p => p.arc(x, y, r, 0, TAU));
// pinta um conjunto de formas como uma peça: contorno só na silhueta, trama, volume, sombra cel e brilho
function ink(g, shapes, color, bb, { fabric = false, rim = true, lw = LW, cel = .2, hi = .14, celDir = [1, .25], ol = true } = {}) {
  // estilo da referência: SEM contorno escuro; só um fio creme no lado da luz, degradê amplo e suave, trama fina
  shapes = Array.isArray(shapes) ? shapes : [shapes];
  const [x0, y0, x1, y1] = bb, w = x1 - x0, h = y1 - y0;
  g.lineJoin = g.lineCap = 'round';
  if (KS) { fabric = false;
    if (rim) { g.save(); g.translate(-lw * 1.5, -lw * .9); g.strokeStyle = 'rgba(255,236,196,.95)'; g.lineWidth = lw * 2.4; shapes.forEach(s => g.stroke(s)); g.restore(); }
    g.strokeStyle = 'rgba(52,30,22,.85)'; g.lineWidth = lw * 1.7; shapes.forEach(s => g.stroke(s)); ol = false; rim = false; }
  if (rim) { g.save(); g.beginPath(); g.rect(x0 - .1, y0 - .1, w * .4 + .1, h * .75 + .1); g.clip(); g.strokeStyle = 'rgba(255,236,190,.95)'; g.lineWidth = lw * (KS ? 2.8 : 2.2); shapes.forEach(s => g.stroke(s)); g.restore(); }
  if (ol) { g.strokeStyle = 'rgba(40,26,20,.22)'; g.lineWidth = lw * .9; shapes.forEach(s => g.stroke(s)); }
  const col = typeof color === 'string' ? color : css(color);
  shapes.forEach(s => { g.save(); g.fillStyle = col; g.fill(s); g.clip(s);
    if (fabric) { g.save(); g.scale(1 / P, 1 / P); g.fillStyle = noisePat(g); g.fillRect((x0 - .1) * P, (y0 - .1) * P, (w + .2) * P, (h + .2) * P); g.restore(); }
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,246,226,.2)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(45,25,35,.26)');
    g.fillStyle = gr; g.fillRect(x0 - .1, y0 - .1, w + .2, h + .2);
    if (cel) { const m = new Path2D(); m.rect(x0 - .2, y0 - .2, w + .4, h + .4); m.addPath(s, new DOMMatrix().translate(-w * .3 * celDir[0], -h * .08 * celDir[1])); g.filter = `blur(${Math.max(1, w * P * .08)}px)`; g.fillStyle = `rgba(60,30,30,${cel * .35})`; g.fill(m, 'evenodd'); g.filter = 'none'; }
    g.restore(); });
}

const line = (g, pts, color = 'rgba(60,30,15,.45)', w = .004, dash = null) => { g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
const curve = (g, x0, y0, cx, cy, x1, y1, color = 'rgba(60,30,15,.4)', w = .004, dash = null) => { g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.restore(); };
const stitch = (g, p, color = 'rgba(255,240,210,.35)') => { if (KS) return; g.save(); g.strokeStyle = color; g.lineWidth = .0035; g.setLineDash([.012, .009]); g.stroke(p); g.restore(); };
const button = (g, x, y, r = .011, col = '#d9c08a') => { g.save(); g.fillStyle = col; g.strokeStyle = 'rgba(40,26,20,.35)'; g.lineWidth = .003; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.45)'; [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * r, y + b * r, r * .18, 0, TAU); g.fill(); }); g.restore(); };

// peça plana: caixa w×h (m), pivô em (px,py) do canto superior esquerdo (y para baixo)
const group = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };
function partTex(w, h, draw) { const pad = .05, t = canvasTex(Math.ceil((w + 2 * pad) * P), Math.ceil((h + 2 * pad) * P), (g) => { g.translate(pad * P, pad * P); g.scale(P, P); draw(g); }); t.anisotropy = 8; return t; }
function part(parent, w, h, px, py, draw, z = 0) {
  const pad = .05;
  const tex = partTex(w, h, draw);
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * pad, h + 2 * pad), mat);
  m.position.set(w / 2 - px, -(h / 2 - py), z); m.castShadow = true; m.receiveShadow = false;
  parent.add(m); return m;
}

// ---------- cabeça ----------
const HR = .3;
// folha de viradas: frente / 3/4 / perfil / costas (desenhos 3/4 e perfil olham para a direita; o espelho cuida do outro lado)
const LAYOUT = {
  front: { eyes: [[-.1, 1], [.1, 1]], nose: 0, mouth: [0, 1], fx: 0 },
  q3: { eyes: [[.03, .95], [.195, .68]], nose: .17, mouth: [.115, .85], fx: .11 },
  side: { eyes: [[.205, .66]], nose: .3, mouth: [.235, .55], fx: .21 },
};
function drawHead(g, C, f, view) {
  const cx = .4, cy = .42, X = (x) => cx + x, Y = (y) => cy - y, bb = [cx - HR, cy - HR, cx + HR, cy + HR];
  const skin = css(C.skin), r = rng(C.id * 7 + 1), hairC = C.hair, L = LAYOUT[view] ?? LAYOUT.front;
  if (C.hood) ink(g, pC(cx - (view === 'side' ? .03 : 0), cy - .005, HR + .07), C.hood, [cx - .37, cy - .37, cx + .37, cy + .37], { fabric: true, cel: .2 });
  const ear = (ex, ey, s) => { ink(g, pEl(ex, ey, .044, .066), skin, [ex - .05, ey - .07, ex + .05, ey + .07], { cel: 0 }); curve(g, ex - s * .004, ey - .03, ex + s * .022, ey, ex - s * .004, ey + .03, rgba(0xb0603a, .4), .005); };
  if (view === 'front' || view === 'back') [-1, 1].forEach(s => ear(X(s * .292), Y(-.02), s));
  const head = pC(cx, cy, HR);
  ink(g, head, skin, bb, { cel: 0, hi: 0 });
  if (view === 'side') ink(g, pEl(X(.296), Y(-.03), .03, .036, -.2), skin, [X(.27), Y(0), X(.33), Y(-.07)], { cel: 0, rim: false });   // nariz no perfil
  g.save(); g.clip(head);
  { const gl = g.createRadialGradient(cx - .1, cy - .12, .02, cx - .05, cy - .05, HR * 1.25); gl.addColorStop(0, 'rgba(255,240,215,.22)'); gl.addColorStop(.6, 'rgba(255,240,215,0)'); gl.addColorStop(1, 'rgba(150,70,50,.22)'); g.fillStyle = gl; g.fillRect(cx - HR, cy - HR, HR * 2, HR * 2); }
  if (C.age && view !== 'back') { const w = view === 'side' ? .5 : view === 'q3' ? .8 : 1; [0, 1, 2].forEach(k => curve(g, X(L.fx - .09 * w + k * .01), Y(.21 - k * .026), X(L.fx), Y(.222 - k * .026), X(L.fx + .09 * w - k * .01), Y(.21 - k * .026), rgba(0xa05a38, .35), .004)); }
  if (C.beard && view !== 'back') { const jg = g.createLinearGradient(0, Y(-.06), 0, Y(-.26)); jg.addColorStop(0, rgba(C.beard, 0)); jg.addColorStop(1, rgba(C.beard, .22)); g.fillStyle = jg; g.fillRect(X(view === 'front' ? -HR : -.05), Y(-.06), HR * 2, .3); }
  g.restore();
  const hairHi = (a0, a1) => { g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .016; g.lineCap = 'round'; g.beginPath(); g.arc(cx - .02, cy + .02, HR * .86, a0, a1); g.stroke(); };
  const hairMass = (v) => {
    const lobes = [];
    if (v === 'back') { for (let k = 0; k <= 14; k++) { const a = PI * (.9 + k / 14 * 1.2); lobes.push(pC(cx + Math.cos(a) * (HR + .006), cy + Math.sin(a) * (HR + .006) + (a > PI * 1.88 || a < PI * 1.12 ? .05 : 0), .07 + r() * .016)); }
      lobes.push(S(p => { p.arc(cx, cy + .02, HR + .02, PI * .92, PI * 2.08); p.quadraticCurveTo(cx, cy + .3, cx - (HR + .02) * Math.cos(PI * .08), cy + .02 + (HR + .02) * Math.sin(PI * .08)); p.closePath(); })); }
    else if (v === 'front') { for (let k = 0; k <= 12; k++) { const a = PI * (1.05 + k / 12 * .9); lobes.push(pC(cx + Math.cos(a) * (HR + .01), cy + Math.sin(a) * (HR + .01) + (k % 2 ? .01 : 0), .066 + r() * .016)); }
      for (let k = 0; k < 5; k++) lobes.push(pC(X(-.13 + k * .065), Y(.225 + (k % 2) * .014), .05 + r() * .01));
      [-1, 1].forEach(s => lobes.push(pEl(X(s * .27), Y(.06), .04, .07)));
      lobes.push(S(p => { p.moveTo(X(-.3), Y(.06)); p.quadraticCurveTo(X(-.22), Y(.24), cx, Y(.245)); p.quadraticCurveTo(X(.22), Y(.24), X(.3), Y(.06)); p.arc(cx, cy, HR + .035, 0, PI, true); p.closePath(); })); }
    else if (v === 'q3') { for (let k = 0; k <= 12; k++) { const a = PI * (.88 + k / 12 * .92); lobes.push(pC(cx + Math.cos(a) * (HR + .01), cy + Math.sin(a) * (HR + .01) + (k % 2 ? .01 : 0), .066 + r() * .016)); }
      for (let k = 0; k < 5; k++) lobes.push(pC(X(-.08 + k * .06), Y(.23 - Math.abs(k - 1.5) * .006), .05 + r() * .01));
      lobes.push(pEl(X(-.21), Y(.07), .05, .08));
      lobes.push(S(p => { p.moveTo(X(.24), Y(.2)); p.arc(cx, cy, HR + .035, PI * 1.82, PI * .88, true); p.quadraticCurveTo(X(-.25), Y(.0), X(-.17), Y(.14)); p.quadraticCurveTo(X(.02), Y(.27), X(.24), Y(.2)); p.closePath(); })); }
    else { for (let k = 0; k <= 12; k++) { const a = PI * (.6 + k / 12 * 1.12); lobes.push(pC(cx + Math.cos(a) * (HR + .01), cy + Math.sin(a) * (HR + .01) + (k % 2 ? .01 : 0), .068 + r() * .016)); }
      lobes.push(pC(X(.13), Y(.23), .052), pC(X(.06), Y(.245), .05));
      lobes.push(S(p => { p.moveTo(X(.2), Y(.22)); p.arc(cx, cy, HR + .035, PI * 1.72, PI * .6, true); p.quadraticCurveTo(X(-.17), Y(-.05), X(-.07), Y(.06)); p.quadraticCurveTo(X(.02), Y(.2), X(.2), Y(.22)); p.closePath(); })); }
    ink(g, lobes, hairC, [cx - .38, cy - .4, cx + .38, cy + (v === 'back' ? .3 : .2)], { cel: 0 });
    hairHi(PI * (v === 'side' ? 1.12 : v === 'q3' ? 1.15 : 1.22), PI * 1.5);
  };
  if (view === 'back') {
    if (C.hairStyle === 'slick') { const bk = pC(cx, cy - .01, HR + .014); ink(g, bk, hairC, [cx - .36, cy - .36, cx + .36, cy + .36], { cel: .1 }); g.save(); g.clip(bk); for (let k = -4; k <= 4; k++) curve(g, cx + k * .06, cy - HR, cx + k * .075, cy, cx + k * .05, cy + HR, rgba(0x5a5e64, .45), .005); g.restore();
      if (C.nscar) { g.save(); g.strokeStyle = rgba(C.nscar, .9); g.lineWidth = .008; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 9, rr = .004 + t * .04; const x = cx + Math.cos(a) * rr, y = cy + .2 + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); } }
    else if (C.hairStyle === 'messy' || C.hairStyle === 'bowl' || C.hairStyle === 'bun') kHair(g, C, 'back', L, cx, cy, X, Y, r);
    else if (C.hairStyle !== 'bald') hairMass('back');
    if (C.sideHair) [-1, 1].forEach(s => ink(g, pEl(X(s * .26), Y(.05), .045, .08, s * .2), C.sideHair, bb, { rim: false, cel: 0 }));
    if (C.hood) ink(g, S(p => { p.arc(cx, cy, HR + .065, PI * .8, PI * 2.2); p.closePath(); }), C.hood, [cx - .37, cy - .37, cx + .37, cy + .2], { fabric: true, cel: 0 });
    if (C.hat) { ink(g, S(p => { p.moveTo(cx - .2, Y(.2)); p.lineTo(cx - .17, Y(.4)); p.quadraticCurveTo(cx, Y(.43), cx + .17, Y(.4)); p.lineTo(cx + .2, Y(.2)); p.closePath(); }), C.hat, [cx - .2, Y(.43), cx + .2, Y(.2)], { fabric: true, cel: .25 }); ink(g, pEl(cx, Y(.2), .4, .055), C.hat, [cx - .4, Y(.26), cx + .4, Y(.14)], { fabric: true, cel: .3 }); }
    return;
  }
  // olhos, sobrancelhas, nariz e boca conforme a vista
  const eyes = f.eyes ?? C.eyes ?? 'dot', look = (f.look ?? 0) * .016, lookY = -(f.lookY ?? 0) * .016;
  L.eyes.forEach(([ex, sx], i) => { const x = X(ex), y = Y(C.k ? -.005 : .03), s = i ? 1 : -1;
    g.save(); g.translate(x, y); g.scale(sx, 1); g.translate(-x, -y);
    if (eyes === 'big') { g.fillStyle = '#fbf8f2'; g.strokeStyle = '#7a6e66'; g.lineWidth = .007; g.beginPath(); g.ellipse(x, y, .058, .062, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#1d1612'; g.beginPath(); g.arc(x + look * 1.4 + (view === 'front' ? 0 : .012), y + lookY * 1.4, .018, 0, TAU); g.fill(); }
    else if (eyes === 'tdot') { g.fillStyle = '#1e140e'; g.beginPath(); g.ellipse(x + look, y + lookY, .025, .033, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look + .009, y + lookY - .009, .009, 0, TAU); g.fill(); }
    else if (eyes === 'lid') { const ew = C.k ? .026 : .034, eh = C.k ? .022 : .03, lid = f.lid ?? C.lid ?? .42; const eb = pEl(x, y, ew, eh); g.fillStyle = '#fbf6ee'; g.fill(eb); g.save(); g.clip(eb);
      g.fillStyle = '#1d1612'; g.beginPath(); g.arc(x + look * 1.2 + (view === 'front' ? 0 : .008), y + lookY + .004, .018, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x + look * 1.2 - .006, y - .004, .005, 0, TAU); g.fill();
      g.fillStyle = skin; g.fillRect(x - ew - .01, y - eh - .01, ew * 2 + .02, eh * 2 * lid + .01); g.restore();
      curve(g, x - ew - .004, y - eh + eh * 2 * lid, x, y - eh + eh * 2 * lid - .01, x + ew + .004, y - eh + eh * 2 * lid, '#2a1c14', .009);
      curve(g, x - ew * .8, y + eh * .9, x, y + eh * 1.15, x + ew * .8, y + eh * .9, rgba(0xb0603a, .35), .004); }
    else if (eyes === 'closed') curve(g, x - .032, y - .004, x, y + .022, x + .032, y - .004, '#2a1c14', .01);
    else if (eyes === 'squint') { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look, y + .006, .02, .01, 0, 0, TAU); g.fill(); curve(g, x - .036, y - .004, x, y - .02, x + .036, y - .004, '#2a1c14', .008); }
    else { g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(x + look, y + lookY, .019, .026, 0, 0, TAU); g.fill(); }
    g.restore();
    const b = f.brows ?? 'neutral'; const ss = view === 'front' ? s : (i === L.eyes.length - 1 ? 1 : -1);
    let rz = 0, dy = 0; if (b === 'angry') rz = ss * .42; if (b === 'sad') rz = -ss * .36; if (b === 'up') dy = -.028; if (b === 'oneup' && ss > 0) { dy = -.04; rz = -.2; }
    if (C.longBrows) rz -= ss * .42; const BL = (C.longBrows ? .095 : .062) * sx;
    if (eyes === 'big') { dy -= .022; rz *= .55; }
    g.save(); g.translate(x, Y(C.k ? .082 : .145) + dy); g.rotate(C.k ? -rz : rz); g.fillStyle = css(C.brow);
    if (C.k) { g.strokeStyle = css(C.brow); g.lineWidth = .028; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.05 * sx, .012); g.lineTo(.05 * sx, .012); g.stroke(); }
    else { g.beginPath(); g.moveTo(-BL, .008); g.quadraticCurveTo(0, -.02, BL, .008); g.lineTo(BL * .92, .02); g.quadraticCurveTo(0, -.004, -BL * .92, .02); g.closePath(); g.fill(); } g.restore(); });
  if (view === 'front') curve(g, X(.004), Y(-.018), X(-.022), Y(-.04), X(.004), Y(-.06), rgba(0xb0603a, .7), .006);
  if (view === 'q3') { curve(g, X(L.nose - .01), Y(-.015), X(L.nose + .03), Y(-.045), X(L.nose - .008), Y(-.06), rgba(0xb0603a, .7), .006); }
  const mo = f.mouth ?? 'line', mx = X(L.mouth[0]), my = Y(-.12), sz = (f.mouthSize ?? 1), mw = L.mouth[1], MC = '#4a1e2a';
  if (mo === 'line') { const k2 = C.k ? .7 : 1; curve(g, mx - .028 * mw * k2, my, mx, my + .004, mx + .028 * mw * k2, my, MC, .009); }
  if (mo === 'smile') curve(g, mx - .05 * mw, my - .014, mx, my + .036, mx + .05 * mw, my - .014, MC, .01);
  if (mo === 'sad') curve(g, mx - .038 * mw, my + .014, mx, my - .02, mx + .038 * mw, my + .014, MC, .009);
  if (mo === 'o') { const m = pEl(mx, my + .012, .036 * sz * mw, .052 * sz); g.fillStyle = '#4e1a34'; g.fill(m); g.save(); g.clip(m);
    g.fillStyle = '#e26c88'; g.beginPath(); g.ellipse(mx, my + .056 * sz, .032 * sz * mw, .028 * sz, 0, 0, TAU); g.fill(); g.restore(); }
  if (C.mustache && view !== 'back') { const mc = css(C.mustache); g.fillStyle = mc; [-1, 1].forEach(sd => { if (view === 'side' && sd < 0) return; g.beginPath(); g.moveTo(mx, my - .032); g.quadraticCurveTo(mx + sd * .06 * mw, my - .052, mx + sd * .11 * mw, my - .004); g.quadraticCurveTo(mx + sd * .06 * mw, my - .022, mx, my - .012); g.closePath(); g.fill(); }); }
  // machucados (luta): f.hurt 1 = arranhão; 2 = + olho roxo e sangue na boca; 3 = + corte na testa, rosto inchado e sujo
  const hu = f.hurt ?? 0;
  if (hu > 0) { g.save(); g.clip(pC(cx, cy, HR));
    line(g, [[X(L.fx + .1), Y(-.02)], [X(L.fx + .16), Y(-.07)]], 'rgba(170,40,40,.75)', .006); line(g, [[X(L.fx + .12), Y(-.01)], [X(L.fx + .18), Y(-.06)]], 'rgba(170,40,40,.6)', .005);
    if (hu > 1) { const ex = X(L.eyes[0][0]); const bg = g.createRadialGradient(ex, Y(.03), .01, ex, Y(.03), .085); bg.addColorStop(0, 'rgba(90,40,110,.6)'); bg.addColorStop(1, 'rgba(90,40,110,0)'); g.fillStyle = bg; g.fillRect(ex - .09, Y(.12), .18, .18);
      g.strokeStyle = 'rgba(150,20,20,.9)'; g.lineWidth = .009; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx + .02 * mw, my + .01); g.quadraticCurveTo(mx + .03 * mw, my + .05, mx + .025 * mw, my + .09); g.stroke(); }
    if (hu > 2) { g.strokeStyle = 'rgba(150,20,20,.85)'; g.lineWidth = .008; g.beginPath(); g.moveTo(X(L.fx - .12), Y(.2)); g.lineTo(X(L.fx - .05), Y(.16)); g.stroke(); g.lineWidth = .006; g.beginPath(); g.moveTo(X(L.fx - .1), Y(.18)); g.quadraticCurveTo(X(L.fx - .12), Y(.1), X(L.fx - .1), Y(.03)); g.stroke();
      const sw = g.createRadialGradient(X(L.fx - .13), Y(-.06), .01, X(L.fx - .13), Y(-.06), .1); sw.addColorStop(0, 'rgba(190,80,80,.35)'); sw.addColorStop(1, 'rgba(190,80,80,0)'); g.fillStyle = sw; g.fillRect(X(L.fx - .25), Y(.05), .25, .22);
      g.fillStyle = 'rgba(90,70,50,.18)'; const r2 = rng(3); for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(cx + (r2() - .5) * .5, cy + (r2() - .3) * .4, .01 + r2() * .02, 0, TAU); g.fill(); } }
    g.restore(); }
  if (C.scarf) { g.save(); g.clip(pC(cx, cy, HR + .006)); const sc = S(p => { p.moveTo(cx - .36, Y(-.035)); p.quadraticCurveTo(X(L.fx), Y(-.06), cx + .36, Y(-.035)); p.lineTo(cx + .36, cy + .4); p.lineTo(cx - .36, cy + .4); p.closePath(); });
    ink(g, sc, C.scarf, [cx - .3, Y(-.04), cx + .3, cy + .3], { fabric: true, rim: false, cel: 0 }); [[-.12, -.1], [.04, -.13], [.15, -.09]].forEach(([a, bq]) => curve(g, X(a + L.fx * .5), Y(-.05), X(a + .02 + L.fx * .5), Y(bq), X(a - .02 + L.fx * .5), Y(-.27), 'rgba(0,0,0,.22)', .005)); g.restore(); }
  if (C.hairStyle === 'curly') hairMass(view);
  if (C.hairStyle === 'slick') { const side = view === 'side' ? 1 : view === 'q3' ? .55 : 0; const cap = S(p => { p.arc(cx, cy, HR + .016, PI * (1.0 - side * .25), PI * 2.0, false);
      p.lineTo(X(HR * .98 - side * .02), Y(.1)); p.quadraticCurveTo(X(L.fx + .12), Y(.17), X(L.fx), Y(.13)); p.quadraticCurveTo(X(L.fx - .12), Y(.17), X(-HR * (.98 - side * .3)), Y(.1 - side * .12)); p.closePath(); });
    ink(g, cap, hairC, [cx - .36, cy - .38, cx + .36, cy + .1], { cel: .12 }); g.save(); g.clip(cap); for (let k = -5; k <= 5; k++) curve(g, X(L.fx + k * .05), Y(.15), X(L.fx + k * .06 - side * .1), Y(.27), X(L.fx + k * .04 - side * .2), Y(.36), rgba(0x6a6e74, .5), .005);
    const hi = g.createLinearGradient(cx - .2, cy - .3, cx + .1, cy - .1); hi.addColorStop(0, 'rgba(255,255,255,.35)'); hi.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hi; g.fillRect(cx - .4, cy - .4, .8, .3); g.restore(); }
  if (C.hairStyle === 'messy' || C.hairStyle === 'bowl' || C.hairStyle === 'bun') kHair(g, C, view, L, cx, cy, X, Y, r);
  // Profeta: cicatriz em espiral na testa, venda com espiral bordada (cobre os olhos), chapéu campeiro de aba larga
  if (C.fscar) { g.save(); g.strokeStyle = rgba(C.fscar, .85); g.lineWidth = .007; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 9, rr = .004 + t * .034; const x = X(L.fx * .7) + Math.cos(a) * rr, y = Y(.2) + Math.sin(a) * rr * .8; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
  if (C.blindfold) { g.save(); g.clip(pC(cx, cy, HR + .014)); const band = S(p => { p.moveTo(cx - .4, Y(.085)); p.quadraticCurveTo(X(L.fx), Y(.1), cx + .4, Y(.085)); p.lineTo(cx + .4, Y(-.035)); p.quadraticCurveTo(X(L.fx), Y(-.02), cx - .4, Y(-.035)); p.closePath(); });
    ink(g, band, C.blindfold, [cx - .3, Y(.1), cx + .3, Y(-.04)], { fabric: true, rim: false, cel: .15 }); g.restore();
    line(g, [[cx - .3, Y(.07)], [cx + .3, Y(.07)]], 'rgba(90,70,50,.35)', .004, [.01, .008]); line(g, [[cx - .3, Y(-.02)], [cx + .3, Y(-.02)]], 'rgba(90,70,50,.35)', .004, [.01, .008]);
    g.save(); g.strokeStyle = 'rgba(70,90,130,.9)'; g.lineWidth = .006; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 50; i++) { const t = i / 50, a = t * 11, rr = .003 + t * .04; const x = X(L.fx) + Math.cos(a) * rr, y = Y(.032) + Math.sin(a) * rr * .85; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
    if (view !== 'front') { const kx = view === 'q3' ? X(-.29) : X(-.12); ink(g, [pEl(kx, Y(.03), .03, .022), pEl(kx - .04, Y(-.03), .016, .06, .5), pEl(kx - .015, Y(-.05), .014, .06, .2)], C.blindfold, [kx - .07, Y(.06), kx + .03, Y(-.12)], { fabric: true, rim: false, cel: 0 }); } }
  if (C.hat) { const hx = X(L.fx * .4); ink(g, S(p => { p.moveTo(hx - .2, Y(.2)); p.lineTo(hx - .17, Y(.4)); p.quadraticCurveTo(hx, Y(.43), hx + .17, Y(.4)); p.lineTo(hx + .2, Y(.2)); p.closePath(); }), C.hat, [hx - .2, Y(.43), hx + .2, Y(.2)], { fabric: true, cel: .25 });
    ink(g, S(p => { p.moveTo(hx - .2, Y(.23)); p.lineTo(hx + .2, Y(.23)); p.lineTo(hx + .2, Y(.27)); p.lineTo(hx - .2, Y(.27)); p.closePath(); }), C.hatBand ?? 0x2a1c14, [hx - .2, Y(.27), hx + .2, Y(.23)], { rim: false, cel: 0 });
    ink(g, pEl(hx, Y(.2), .4, .055), C.hat, [hx - .4, Y(.26), hx + .4, Y(.14)], { fabric: true, cel: .3 }); }
  if (view === 'q3') ear(X(-.215), Y(-.02), -1);
  if (view === 'side') ear(X(-.04), Y(-.02), -1);
  if (C.sideHair) { const xs = view === 'front' ? [-1, 1] : [-1]; xs.forEach(s => { const bx = view === 'front' ? s * .265 : view === 'q3' ? -.25 : -.1;
    ink(g, [pEl(X(bx), Y(.1), .034, .06, s * .3), pEl(X(bx + s * .02), Y(.04), .026, .045, s * .2)], C.sideHair, [X(bx) - .04, Y(.17), X(bx) + .04, Y(.0)], { rim: false, cel: 0 });
    for (let i = 0; i < 4; i++) line(g, [[X(bx + s * (-.015 + i * .009)), Y(.13 - i * .01)], [X(bx + s * (.005 + i * .009)), Y(.06 - i * .01)]], 'rgba(150,140,130,.45)', .003); }); }
  if (C.hood) { const sh = view === 'front' ? 0 : view === 'q3' ? -.05 : -.1; ink(g, S(p => { p.arc(cx + sh, cy, HR + .065, PI * 1.03, PI * 1.97); p.quadraticCurveTo(cx + .1 + sh, cy - .2, cx + sh, cy - .205); p.quadraticCurveTo(cx - .1 + sh, cy - .2, cx + sh - (HR + .065) * Math.cos(.03 * PI), cy - (HR + .065) * Math.sin(.03 * PI)); p.closePath(); }), C.hood, [cx - .37, cy - .37, cx + .37, cy - .15], { fabric: true, cel: 0 }); }
}

// cabelos do estilo "A Onda": massa sólida com mechas pontudas (messy), cuia de franja reta (bowl), coque grisalho (bun)
function kHair(g, C, view, L, cx, cy, X, Y, r) {
  const hc = C.hair, sd = view === 'side' ? 1 : view === 'q3' ? .55 : 0, R0 = HR + .02, bb = [cx - .42, cy - .44, cx + .42, cy + .3];
  const hiArc = (cl) => { g.save(); g.clip(cl); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .016; g.lineCap = 'round'; g.beginPath(); g.arc(cx - .02 - sd * .04, cy + .03, HR * .8, PI * 1.18, PI * 1.5); g.stroke(); g.restore(); };
  if (view === 'back') { const sh = [pC(cx, cy - .01, R0)];
    if (C.hairStyle === 'messy') for (let k = 0; k < 9; k++) { const a = PI * (.15 + k / 8 * .7), x = cx + Math.cos(a) * R0 * .92, y = cy + Math.sin(a) * R0 * .92; sh.push(S(p => { p.moveTo(x - .05, y - .03); p.quadraticCurveTo(x + .01, y + .06, x + (k - 4) * .006, y + .1 + r() * .04); p.quadraticCurveTo(x + .03, y + .03, x + .05, y - .03); p.closePath(); })); }
    if (C.hairStyle === 'bun') sh.push(pC(cx, cy - HR * .95, .12));
    ink(g, sh, hc, bb, { cel: .12 }); hiArc(sh[0]); return; }
  const fx = L.fx, back = PI * (1.0 - sd * .42), shapes = [];
  // calota: do lado de trás (em perfil desce mais) até a testa
  shapes.push(S(p => { p.arc(cx - sd * .02, cy - .005, R0, back, PI * 2.0 + (sd ? 0 : .02)); const yF = C.hairStyle === 'bowl' || C.hairStyle === 'bun' ? .1 : .2;
    p.lineTo(X(HR * .96), Y(yF - .02)); p.quadraticCurveTo(X(fx + .1), Y(yF + .03), X(fx), Y(yF)); p.quadraticCurveTo(X(fx - .14), Y(yF + .03), X(-HR * (.98 - sd * .1)), Y(yF - .06 - sd * .14)); p.closePath(); }));
  if (sd) shapes.push(pEl(X(-HR * .8 + .02), Y(-.02), .09, .16, .3));
  if (C.hairStyle === 'bowl') { const n = 7; shapes.push(S(p => { p.moveTo(X(-HR * 1.02), Y(.02)); for (let i = 0; i <= n; i++) { const xx = X(-HR * .98 + i / n * HR * 1.96 + fx * .5), yy = Y(.12 - Math.sin(i * 1.7) * .018 - (i === 0 || i === n ? -.06 : 0)); p.quadraticCurveTo(xx - .05, yy - .06, xx, yy); } p.arc(cx - sd * .02, cy - .005, R0, -.08, PI + .08, true); p.closePath(); })); }
  if (C.hairStyle === 'messy') {   // mechas caindo na testa e espetadas nas laterais
    for (let k = 0; k < 6; k++) { const x = X(fx - .17 + k * .068), y = Y(.22 - Math.abs(k - 2.5) * .006), tip = .04 + r() * .03, lean = (k - 2.5) * .012 + sd * .02;
      shapes.push(S(p => { p.moveTo(x - .045, y + .0); p.quadraticCurveTo(x - .02, y + tip * .6, x + lean, y + tip); p.quadraticCurveTo(x + .02, y + tip * .4, x + .045, y); p.closePath(); })); }
    for (let k = 0; k < 7; k++) { const a = PI * (1.02 + k / 6 * .96) - sd * .3, ox = cx + Math.cos(a) * R0, oy = cy + Math.sin(a) * R0, nx = Math.cos(a), ny = Math.sin(a), L2 = .06 + r() * .05;
      shapes.push(S(p => { p.moveTo(ox - ny * .05, oy + nx * .05); p.quadraticCurveTo(ox + nx * L2 * .5 + .02, oy + ny * L2 * .5, ox + nx * L2 + ny * .03, oy + ny * L2 - nx * .03); p.lineTo(ox + ny * .05, oy - nx * .05); p.closePath(); })); }
    if (!sd || sd < 1) [-1, 1].forEach(s2 => { if (sd && s2 > 0) return; shapes.push(S(p => { const x = X(s2 * HR * .95 - sd * .05); p.moveTo(x, Y(.12)); p.quadraticCurveTo(x - s2 * .03, Y(-.02), x - s2 * .0 + s2 * .02, Y(-.12)); p.quadraticCurveTo(x + s2 * .03, Y(0), x + s2 * .04, Y(.12)); p.closePath(); })); }); }
  if (C.hairStyle === 'bun') shapes.push(pC(cx - sd * .12, cy - HR * .98, .12));
  ink(g, shapes, hc, bb, { cel: .14 });
  hiArc(shapes[0]);
  if (C.hairStyle === 'bun') { curve(g, X(fx), Y(.27), X(fx - .1), Y(.2), X(-HR * .9), Y(.1), 'rgba(0,0,0,.18)', .005); curve(g, X(fx), Y(.27), X(fx + .1), Y(.2), X(HR * .9), Y(.1), 'rgba(0,0,0,.18)', .005); }
  if (C.hairStyle === 'bowl' && C.k) { g.strokeStyle = css(C.hairL ?? mul(hc, 1.6)); g.lineWidth = .008; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X(-.17 + i * .07 + fx * .3), Y(.21 + (i % 2) * .05), .035, PI * .2, PI * 1.3); g.stroke(); } }
  if (C.hairStyle === 'messy') { g.save(); g.clip(shapes[0]); for (let k = -4; k <= 4; k++) curve(g, X(fx + k * .05), Y(.16), X(fx + k * .06 - sd * .08), Y(.26), X(fx + k * .04 - sd * .14), Y(.34), 'rgba(0,0,0,.16)', .006); g.restore(); }
}

const headCache = new Map();
function headTex(C, f, view) {
  const key = JSON.stringify([C.id, view, f]); if (headCache.has(key)) return headCache.get(key);
  const t = canvasTex(Math.ceil(.9 * P), Math.ceil(.9 * P), (g) => { g.translate(.05 * P, .05 * P); g.scale(P, P); withK(C, () => drawHead(g, C, f, view)); }); t.anisotropy = 8;
  headCache.set(key, t); return t;
}

// ---------- corpo ----------
function drawTorso(q, C) {
  const shirt = C.shirt, W = .54, sk = css(C.skin);
  // pescoço
  ink(q, pRR(.215, 0, .11, .19, .02), sk, [.215, 0, .325, .19], { rim: false, cel: .1 });
  q.fillStyle = 'rgba(70,35,20,.38)'; q.beginPath(); q.ellipse(.27, .02, .072, .038, 0, 0, TAU); q.fill();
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
  // roupa de quem apanhou: poeira, rasgos e manchas de sangue
  if (C.beat) { q.save(); q.clip(body); const r3 = rng(11); q.fillStyle = 'rgba(110,80,50,.28)'; for (let i = 0; i < 22; i++) { q.beginPath(); q.ellipse(.03 + r3() * .48, .15 + r3() * .7, .02 + r3() * .05, .015 + r3() * .03, r3() * 3, 0, TAU); q.fill(); }
    [[.12, .3], [.38, .55], [.2, .7]].forEach(([x, y]) => { q.fillStyle = 'rgba(40,25,15,.75)'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + .05, y + .02); q.lineTo(x + .02, y + .06); q.lineTo(x + .06, y + .09); q.lineTo(x - .01, y + .05); q.closePath(); q.fill(); });
    q.fillStyle = 'rgba(150,25,25,.55)'; [[.3, .36, .03], [.33, .4, .015], [.16, .62, .02]].forEach(([x, y, r]) => { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); }); q.restore(); }
  // poncho campeiro (Profeta): cai dos ombros com listras na barra; boleadeiras penduradas na cintura
  if (C.poncho) { const po = S(p => { p.moveTo(.2, .1); p.lineTo(.34, .1); p.quadraticCurveTo(.5, .14, .545, .3); p.lineTo(.545, .74); p.quadraticCurveTo(.27, .8, -.005, .74); p.lineTo(-.005, .3); p.quadraticCurveTo(.04, .14, .2, .1); p.closePath(); });
    ink(q, po, C.poncho, [0, .1, .54, .8], { fabric: true, cel: .26 }); q.save(); q.clip(po);
    [[.6, .022, C.ponchoStripe ?? 0x8a2a22], [.635, .01, 0xe8dcc0], [.655, .022, C.ponchoStripe ?? 0x8a2a22]].forEach(([y, h, c]) => { q.fillStyle = css(c); q.fillRect(0, y, .55, h); });
    curve(q, .1, .2, .14, .45, .12, .7, 'rgba(0,0,0,.18)', .006); curve(q, .44, .2, .4, .45, .42, .7, 'rgba(0,0,0,.18)', .006); q.restore();
    const gola = pRR(.19, .08, .16, .06, .02); ink(q, gola, mul(C.poncho, .8), [.19, .08, .35, .14], { rim: false, cel: .1 });
    for (let i = 0; i < 14; i++) line(q, [[.02 + i * .038, .76 - Math.abs(i - 6.5) * .005], [.022 + i * .038, .8 - Math.abs(i - 6.5) * .005]], mul(C.poncho, .75), .006); }
  if (C.bolas) { [[.08, .82], [.13, .86], [.04, .87]].forEach(([x, y]) => { line(q, [[.1, .74], [x, y]], '#6a4a2a', .006); ink(q, pC(x, y, .028), 0x7a7670, [x - .03, y - .03, x + .03, y + .03], { rim: false, hi: .4, cel: .2 }); }); }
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
  if (C.coat) { [[0, 1], [.34, -1]].forEach(([x, sd]) => { const pnl = S(p => { p.moveTo(x + (sd > 0 ? .0 : .2), .1); p.lineTo(x + (sd > 0 ? .2 : 0), .1); p.lineTo(x + (sd > 0 ? .21 : -.01), .9); p.lineTo(x + (sd > 0 ? -.01 : .21), .9); p.closePath(); });
      ink(q, pnl, C.coat, [x - .01, .1, x + .21, .9], { fabric: true, cel: .26 }); const ex = sd > 0 ? x + .2 : x; line(q, [[ex, .14], [ex + (sd > 0 ? .01 : -.01), .9]], css(C.coatLining ?? 0x8a1a1a), .016);
      [.3, .42, .54, .66].forEach(y => button(q, ex - sd * .04, y, .012, '#e8c060')); line(q, [[ex - sd * .02, .3], [ex - sd * .07, .3]], '#d9a441', .006); });
    ink(q, S(p => { p.moveTo(.13, .2); p.lineTo(.17, .02); p.lineTo(.27, .1); p.lineTo(.37, .02); p.lineTo(.41, .2); p.lineTo(.36, .16); p.lineTo(.27, .2); p.lineTo(.18, .16); p.closePath(); }), C.coat, [.13, .02, .41, .2], { fabric: true, cel: .2 });
    line(q, [[.17, .03], [.27, .1], [.37, .03]], '#d9a441', .006); }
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
  const sk = css(C.gloves ?? C.skin), tx = s > 0 ? .02 : .14;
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

function drawTorsoSide(q, C) {
  const sk = css(C.skin), shirt = C.shirt;
  ink(q, pRR(.23, 0, .1, .19, .02), sk, [.23, 0, .33, .19], { cel: 0, rim: false });
  q.fillStyle = 'rgba(70,35,20,.3)'; q.beginPath(); q.ellipse(.28, .015, .06, .025, 0, 0, TAU); q.fill();
  const body = pRR(.11, .1, .32, .76, .12, .05); ink(q, body, shirt, [.11, .1, .43, .86], { fabric: true });
  q.save(); q.clip(body); curve(q, .15, .3, .2, .34, .25, .32); curve(q, .3, .55, .35, .58, .4, .56); q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(.11, .8, .32, .06); q.restore();
  if (C.vest) { const v = pRR(.105, .12, .26, .745, .08, .04); ink(q, v, C.vest, [.105, .12, .365, .865], { fabric: true }); q.save(); q.clip(v); stitch(q, pRR(.117, .135, .236, .715, .07, .03)); q.restore(); [.3, .42, .54].forEach(y => button(q, .352, y, .01, '#c9a45a')); }
  if (C.apron) { ink(q, pRR(.36, .3, .075, .56, .02, .04), C.apron, [.36, .3, .435, .86], { fabric: true }); line(q, [[.4, .3], [.32, .13]], css(C.apron), .014); }
  if (C.monk) { ink(q, S(p => { p.moveTo(.16, .13); p.lineTo(.22, .12); p.lineTo(.42, .7); p.lineTo(.36, .72); p.closePath(); }), mul(C.shirt, .78), [.16, .12, .42, .72], { rim: false });
    ink(q, pRR(.1, .64, .34, .07, .02), '#e0962a', [.1, .64, .44, .71], { fabric: true }); for (let i = 0; i < 9; i++) { const y = .16 + i * .03; ink(q, pC(.405 + Math.sin(i * .35) * .008, y, .012), '#5a2e1a', [.39, y - .012, .42, y + .012], { rim: false, lw: .0025 }); } }
  if (C.strap) ink(q, S(p => { p.moveTo(.2, .12); p.lineTo(.26, .12); p.lineTo(.41, .76); p.lineTo(.35, .76); p.closePath(); }), '#5a3a24', [.2, .12, .41, .76], { rim: false });
  if (C.belt) { ink(q, pRR(.105, .695, .33, .06, .01), C.belt, [.105, .695, .435, .755], { rim: false }); q.save(); q.strokeStyle = '#d9b25a'; q.lineWidth = .008; q.strokeRect(.398, .702, .034, .046); q.restore(); ink(q, pRR(.12, .75, .09, .1, .02, .035), mul(C.belt, 1.3), [.12, .75, .21, .85]); }
  if (C.loupe) { line(q, [[.3, .15], [.42, .4]], '#3a2a1c', .004); q.fillStyle = 'rgba(207,238,255,.9)'; q.beginPath(); q.arc(.435, .44, .034, 0, TAU); q.fill(); q.strokeStyle = '#c9a040'; q.lineWidth = .01; q.stroke(); }
  ink(q, pEl(.29, .132, .07, .036), C.collar ?? mul(shirt, 1.12), [.22, .096, .36, .168], { rim: false });
}
function drawTorsoBack(q, C) {
  const sk = css(C.skin), shirt = C.shirt;
  ink(q, pRR(.215, 0, .11, .19, .02), sk, [.215, 0, .325, .19], { cel: 0, rim: false });
  const body = pRR(.01, .1, .52, .76, .15, .05); ink(q, body, shirt, [.01, .1, .53, .86], { fabric: true });
  q.save(); q.clip(body); line(q, [[.27, .16], [.27, .8]], 'rgba(60,30,15,.18)', .004); curve(q, .08, .25, .14, .3, .12, .38); curve(q, .46, .25, .4, .3, .42, .38); q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(.01, .8, .52, .06); q.restore();
  if (C.vest) { const v = pRR(.02, .13, .5, .73, .1, .04); ink(q, v, C.vest, [.02, .13, .52, .86], { fabric: true }); q.save(); q.clip(v); stitch(q, pRR(.035, .145, .47, .7, .09, .03)); line(q, [[.27, .15], [.27, .84]], 'rgba(0,0,0,.2)', .004); q.restore(); }
  if (C.apron) { line(q, [[.1, .3], [.44, .12]], css(C.apron), .014); line(q, [[.44, .3], [.1, .12]], css(C.apron), .014); }
  if (C.monk) ink(q, pRR(.02, .64, .5, .07, .02), '#e0962a', [.02, .64, .52, .71], { fabric: true });
  if (C.belt) ink(q, pRR(.012, .695, .516, .06, .01), C.belt, [.012, .695, .528, .755], { rim: false });
  ink(q, pEl(.27, .14, .1, .04), C.collar ?? mul(shirt, 1.12), [.17, .1, .37, .18], { rim: false });
}
function drawShoeSide(q, C) {
  const up = S(p => { p.moveTo(.03, .1); p.lineTo(.03, .03); p.quadraticCurveTo(.04, 0, .09, 0); p.lineTo(.15, .015); p.quadraticCurveTo(.23, .035, .23, .085); p.lineTo(.23, .1); p.closePath(); });
  ink(q, up, C.shoes, [.03, 0, .23, .1], { cel: .2 });
  ink(q, pRR(.02, .085, .215, .035, .012), mul(C.shoes, .6), [.02, .085, .235, .12], { rim: false });
  q.save(); q.clip(up); stitch(q, S(p => { p.moveTo(.05, .03); p.quadraticCurveTo(.12, .02, .2, .06); }), 'rgba(255,240,210,.35)');
  if (C.laces) for (let i = 0; i < 3; i++) line(q, [[.1 + i * .025, .012], [.11 + i * .025, .04]], '#f0ece4', .005); q.restore();
}

let uid = 0;
export function makeHuman(o = {}) { const C0 = { k: false, ...o }; return withK(C0, () => makeHuman0(o)); }
function makeHuman0(o = {}) {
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
    part(kn, .2, .2, .1, .1, (q) => { ink(q, pC(.1, .1, .084), C.pants, [.016, .016, .184, .184], { fabric: true, cel: 0, rim: false, ol: false }); curve(q, .04, .1, .1, .13, .16, .1, 'rgba(0,0,0,.2)', .004); }, .0015);
    const shoe = part(kn, .23, .13, .115, -.36, (q) => drawShoe(q, C), .002);
    return { hp, kn, th, shoe };
  };
  const LL = leg(1), RL = leg(-1);
  Object.assign(H, { lhip: LL.hp, lkn: LL.kn, rhip: RL.hp, rkn: RL.kn, lth: LL.th, rth: RL.th, shoes: [LL.shoe, RL.shoe] });
  H.torso = part(spine, .54, .87, .27, .82, (q) => drawTorso(q, C));
  if (C.skirt) H.skirt = part(hips, .76, .62, .38, .02, (q) => { const sk = S(p => { p.moveTo(.14, 0); p.lineTo(.62, 0); p.lineTo(.75, .58); p.quadraticCurveTo(.38, .63, .01, .58); p.closePath(); });
    ink(q, sk, C.skirt, [0, 0, .76, .62], { fabric: true, cel: .24 }); q.save(); q.clip(sk);
    [.2, .3, .38, .46, .56].forEach((x, i) => line(q, [[x + (i - 2) * .01, .05], [x + (i - 2) * .05, .6]], 'rgba(0,0,0,.2)', .005));
    q.fillStyle = 'rgba(232,200,138,.9)'; q.beginPath(); q.moveTo(.0, .54); q.quadraticCurveTo(.38, .59, .76, .54); q.lineTo(.76, .62); q.lineTo(0, .62); q.fill(); stitch(q, S(p => { p.moveTo(.02, .55); p.quadraticCurveTo(.38, .6, .74, .55); }), 'rgba(0,0,0,.3)'); q.restore(); }, .012);
  if (C.coat) H.coatTails = part(hips, .82, .98, .41, .06, (q) => { [[.0, 1], [.47, -1]].forEach(([x, sd]) => { const t = S(p => { p.moveTo(x + .05, 0); p.lineTo(x + .33, 0); p.lineTo(x + (sd > 0 ? .3 : .35), .96); p.lineTo(x + (sd > 0 ? -.02 : .03), .96); p.closePath(); });
      ink(q, t, C.coat, [x - .02, 0, x + .35, .96], { fabric: true, cel: .26 }); const ex = sd > 0 ? x + .3 : x + .05; line(q, [[ex, .02], [ex + sd * .0, .95]], css(C.coatLining ?? 0x8a1a1a), .03);
      line(q, [[x - .01, .93], [x + .34, .93]], '#d9a441', .01); line(q, [[x + .16, .1], [x + .16 - sd * .02, .9]], 'rgba(0,0,0,.2)', .005); }); }, -.012);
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
    part(el, .16, .16, .08, .08, (q) => { const c = C.longSleeve ? (C.sleeve ?? C.shirt) : C.skin, rr = C.longSleeve ? .07 : .052; ink(q, pC(.08, .08, rr), c, [.08 - rr, .08 - rr, .08 + rr, .08 + rr], { fabric: C.longSleeve, cel: 0, rim: false, ol: false });
      if (C.longSleeve) { curve(q, .03, .07, .06, .1, .1, .085, 'rgba(60,30,15,.28)', .004); curve(q, .05, .11, .08, .125, .12, .1, 'rgba(60,30,15,.22)', .0035); } }, .0015);
    const wr = group(el, [0, -.36, .002]);
    part(wr, .16, .18, .08, .01, (q) => drawHandSmall(q, C, s));
    const tip = group(wr, [0, -.15, .02]);
    return { sh, el, wr, tip };
  };
  const L = arm(1), R = arm(-1);
  Object.assign(H, { lsh: L.sh, lel: L.el, lwr: L.wr, ltip: L.tip, rsh: R.sh, rel: R.el, rwr: R.wr, rtip: R.tip });
  if (C.k) {   // membros em tubo mais finos, mãos grandes, cabeça um pouco maior
    [H.lsh, H.rsh, H.lel, H.rel].forEach(j => j.children.forEach(m => { if (m.isMesh) m.scale.x = .78; }));
    [H.lwr, H.rwr].forEach(j => j.children.forEach(m => { if (m.isMesh) m.scale.setScalar(1.05); }));
    [H.lhip, H.rhip, H.lkn, H.rkn].forEach(j => j.children.forEach(m => { if (m.isMesh && m !== H.shoes[0] && m !== H.shoes[1]) m.scale.x = .82; }));
    H.torso.scale.x = .86; H.kStretch = 1.2; }
  if (C.scale) g.scale.set(...(Array.isArray(C.scale) ? C.scale : [C.scale, C.scale, C.scale]));
  if (H.kStretch) { g.scale.y *= H.kStretch; H.head.scale.set(.86, .86 / H.kStretch, .86); H.head.position.y -= .09;
    [H.lkn, H.rkn, H.lel, H.rel].forEach(j => j.children.forEach(m => { if (m.isMesh && Math.abs(m.geometry.parameters.width - m.geometry.parameters.height) < .001) m.visible = false; })); }
  H.mats = []; g.traverse(m => { if (m.isMesh) H.mats.push(m.material); });
  H.tex = { torso: { front: H.torso.material.map }, shoe: { front: H.shoes[0].material.map } };
  H.texFor = (kind, view) => withK(C, () => texFor0(kind, view));
  const texFor0 = (kind, view) => { const k = view === 'back' && kind === 'shoe' ? 'front' : view; const T = H.tex[kind]; if (T[k]) return T[k];
    if (kind === 'torso') T[k] = partTex(.54, .87, view === 'side' ? (q) => drawTorsoSide(q, C) : view === 'back' ? (q) => drawTorsoBack(q, C) : (q) => { q.translate(.29, 0); q.scale(.84, 1); q.translate(-.27, 0); drawTorso(q, C); });
    else T[k] = partTex(.23, .13, (q) => drawShoeSide(q, C));
    return T[k]; };
  H.f = {}; face(H, {});
  return H;
}

// poses: as rotações 3D dos planos viram ângulos no plano da imagem
const A = (v, i) => v?.[i] || 0;
export function pose(H, p = {}) {
  H.lastPose = p;
  const sd = H.view === 'side' ? 1 : H.view === 'q3' ? .55 : 0, fr = 1 - sd, mix = (f, v) => f * fr + v * sd;
  const lsh = p.lsh ?? [0, 0, .08], rsh = p.rsh ?? [0, 0, -.08], lel = p.lel ?? [-.1, 0, 0], rel = p.rel ?? [-.1, 0, 0];
  const up = (x) => -x * .75 + Math.max(0, -x - 1.6) * .8;
  // mistura circular: braço quase vertical dá ângulos perto de +π e -π nas duas vistas; sem isso, em 3/4 eles se anulavam e o braço caía
  const mixA = (f, v) => { while (v - f > Math.PI) f += 2 * Math.PI; while (f - v > Math.PI) f -= 2 * Math.PI; return mix(f, v); };
  H.lsh.rotation.set(0, 0, mixA(A(lsh, 2) + up(A(lsh, 0)), -A(lsh, 0) + A(lsh, 2) * .2)); H.rsh.rotation.set(0, 0, mixA(A(rsh, 2) - up(A(rsh, 0)), -A(rsh, 0) - A(rsh, 2) * .2));
  H.lel.rotation.set(0, 0, mix(A(lel, 2) + A(lel, 0) * .8, -A(lel, 0))); H.rel.rotation.set(0, 0, mix(A(rel, 2) - A(rel, 0) * .8, -A(rel, 0)));
  H.lwr.rotation.set(0, 0, A(p.lwr, 2)); H.rwr.rotation.set(0, 0, A(p.rwr, 2));
  const lh = p.lhip, rh = p.rhip, lk = p.lkn, rk = p.rkn;
  H.lhip.rotation.set(0, 0, mix(A(lh, 2) - A(lh, 0) * .2, -A(lh, 0))); H.rhip.rotation.set(0, 0, mix(A(rh, 2) + A(rh, 0) * .2, -A(rh, 0)));
  const fl = mix(Math.max(.32, Math.abs(Math.cos(A(lh, 0)))), 1), frr = mix(Math.max(.32, Math.abs(Math.cos(A(rh, 0)))), 1);
  H.lth.scale.y = fl; H.lth.position.y = -(.52 / 2 - .03) * fl; H.lkn.position.y = -.46 * fl;
  H.rth.scale.y = frr; H.rth.position.y = -(.52 / 2 - .03) * frr; H.rkn.position.y = -.46 * frr;
  H.lkn.rotation.set(0, 0, mix(-Math.min(A(lk, 0), 2.4) * .62, -Math.min(A(lk, 0), 2.5))); H.rkn.rotation.set(0, 0, mix(Math.min(A(rk, 0), 2.4) * .62, -Math.min(A(rk, 0), 2.5)));
  H.spine.rotation.set(0, 0, mix(A(p.spine, 2) - A(p.spine, 1) * .15, -A(p.spine, 0) * .8));
  H.neck.rotation.set(0, 0, mix(A(p.head, 2), -A(p.head, 0) * .5));
  H.headTurn = -A(p.head, 1); H.headNod = A(p.head, 0);
  H.hips.position.y = p.hy ?? .95;
  face(H, H.f);
}
export function face(H, f = {}) {
  H.f = f;
  const ff = { eyes: f.eyes ?? H.C.eyes ?? 'dot', brows: f.brows ?? 'neutral', mouth: f.mouth ?? 'line',
    look: clamp((f.look ?? 0) + (H.headTurn ?? 0) * 1.5, -1, 1), lookY: clamp((f.lookY ?? 0) - (H.headNod ?? 0) * 1.5, -1, 1), mouthSize: f.mouthSize ?? 1, hurt: f.hurt ?? 0 };
  const t = headTex(H.C, ff, H.view);
  if (H.headMat.map !== t) { H.headMat.map = t; H.headMat.needsUpdate = true; }
}
const V1 = new THREE.Vector3();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function billboard(H, camera) {
  if (!H.g.visible) return;
  H.g.updateMatrixWorld(true); H.g.getWorldPosition(V1);
  const camAng = Math.atan2(camera.position.x - V1.x, camera.position.z - V1.z), faceAng = H.g.rotation.y;
  const diff = wrap(faceAng - camAng), ad = Math.abs(diff);
  const view = ad < .42 ? 'front' : ad < 1.2 ? 'q3' : ad < 1.95 ? 'side' : 'back';
  if (view !== H.view) { H.view = view;
    H.torso.material.map = H.texFor('torso', view); H.torso.material.needsUpdate = true;
    H.shoes.forEach(m => { m.material.map = H.texFor('shoe', view); m.material.needsUpdate = true; });
    if (H.skirt) H.skirt.scale.x = view === 'side' ? .62 : view === 'q3' ? .85 : 1;
    const hx = { front: .12, q3: .07, side: .015, back: .12 }[view], sx = { front: .27, q3: .22, side: .0, back: .27 }[view];
    H.lhip.position.x = hx; H.rhip.position.x = -hx; H.lsh.position.x = sx; H.rsh.position.x = -sx;
    const prof = view === 'q3' || view === 'side';
    H.lsh.position.z = view === 'back' ? -.03 : prof ? -.035 : .03; H.rsh.position.z = view === 'back' ? -.03 : prof ? .04 : .03;
    H.lhip.position.z = prof ? -.035 : -.02; H.rhip.position.z = prof ? -.01 : -.02;
    H.neck.position.x = { front: 0, q3: .02, side: .03, back: 0 }[view]; H.neck.position.z = view === 'back' ? .03 : .02;
    const ex = (LAYOUT[view] ?? LAYOUT.front).eyes; H.face.eyes.forEach((E, i) => E.pup.position.set(ex[Math.min(i, ex.length - 1)][0], -.01, .01));
    face(H, H.f); if (H.lastPose) pose(H, H.lastPose); }
  const off = view === 'front' ? clamp(diff * .45, -.3, .3) : 0;
  H.body.rotation.set(0, camAng + off - faceAng, 0);
  H.body.scale.x = view === 'front' ? (diff > .25 ? -1 : 1) : view === 'back' ? (diff < -.25 ? -1 : 1) : (diff < 0 ? -1 : 1);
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
