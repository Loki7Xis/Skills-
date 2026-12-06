// Cenas 2D ilustradas (camadas com profundidade/paralaxe) e objetos 2D detalhados.
import * as THREE from 'three';
import { rng, canvasTex } from './lib.js';
import { ink, line, curve, stitch, button, S, pCaps, pRR, pEl, pC, css, mul, rgba } from './puppet2d.js';

const PI = Math.PI, TAU = PI * 2;
// ---------- utilitários em pixels ----------
const tex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.anisotropy = 8; return t; };
function fillP(g, p, color, { stroke = null, lw = 3, shade = 0, hi = 0, bb = null } = {}) {
  g.fillStyle = color; g.fill(p);
  if ((shade || hi) && bb) { g.save(); g.clip(p); const gr = g.createLinearGradient(bb[0], bb[1], bb[2], bb[3]);
    gr.addColorStop(0, `rgba(255,250,235,${hi})`); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(20,10,30,${shade})`); g.fillStyle = gr; g.fillRect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); g.restore(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(p); }
}
const poly = (pts) => S(p => { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); });
function cloud(g, x, y, s, { night = false } = {}) {
  const r = rng(Math.floor(x * 13 + y * 7)), blobs = [];
  for (let i = 0; i < 7; i++) blobs.push([x + (i - 3) * s * .32 + (r() - .5) * s * .1, y - Math.sin(i / 6 * PI) * s * .35 + (r() - .5) * s * .08, s * (.28 + Math.sin(i / 6 * PI) * .22)]);
  const base = night ? '#5a6390' : '#ffffff', sh = night ? '#3a4370' : '#c9d9ee', rim = night ? '#aab4e0' : '#fff8e6';
  g.save(); blobs.forEach(([bx, by, br]) => { g.fillStyle = sh; g.beginPath(); g.arc(bx, by + br * .12, br, 0, TAU); g.fill(); });
  blobs.forEach(([bx, by, br]) => { g.fillStyle = base; g.beginPath(); g.arc(bx - br * .08, by - br * .06, br * .92, 0, TAU); g.fill(); });
  blobs.forEach(([bx, by, br]) => { g.strokeStyle = rim; g.lineWidth = br * .08; g.beginPath(); g.arc(bx - br * .1, by - br * .1, br * .82, PI * 1.1, PI * 1.6); g.stroke(); });
  g.fillStyle = night ? 'rgba(20,25,60,.25)' : 'rgba(150,175,210,.25)'; g.fillRect(x - s * 1.3, y + s * .08, s * 2.6, s * .12); g.restore();
}
function pine(g, x, y, h, col, { night = false, lit = '#9ccf6a' } = {}) {
  const w = h * .42; g.fillStyle = night ? '#1c1410' : '#5a3a22'; g.fillRect(x - h * .03, y - h * .12, h * .06, h * .14);
  for (let k = 0; k < 4; k++) { const ty = y - h * (.12 + k * .2), tw = w * (1 - k * .2);
    const p = poly([[x - tw / 2, ty], [x + tw / 2, ty], [x + tw * .1, ty - h * .3], [x, ty - h * .34], [x - tw * .1, ty - h * .3]]);
    g.fillStyle = col; g.fill(p); g.save(); g.clip(p); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, ty - h * .4, tw, h * .4); g.fillStyle = night ? 'rgba(150,170,230,.25)' : rgba(new THREE.Color(lit).getHex(), .5); g.fillRect(x - tw / 2, ty - h * .4, tw * .18, h * .4); g.restore();
    g.strokeStyle = 'rgba(20,30,20,.55)'; g.lineWidth = Math.max(1, h * .012); g.stroke(p); }
}
function stars(g, W, H, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H * .7, s = r() < .06 ? 2.6 : 1 + r() * 1.2; g.fillStyle = `rgba(255,250,235,${.4 + r() * .6})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  if (s > 2.5) { g.strokeStyle = 'rgba(255,250,235,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x, y - 9); g.lineTo(x, y + 9); g.stroke(); } } }
function curvedRoof(g, x, y, w, h, col, { night = false } = {}) {
  const p = S(q => { q.moveTo(x - w * .55, y + h * .08); q.quadraticCurveTo(x - w * .42, y + h * .1, x - w * .36, y - h * .2); q.lineTo(x - w * .12, y - h); q.lineTo(x + w * .12, y - h); q.lineTo(x + w * .36, y - h * .2); q.quadraticCurveTo(x + w * .42, y + h * .1, x + w * .55, y + h * .08); q.quadraticCurveTo(x, y - h * .05, x - w * .55, y + h * .08); q.closePath(); });
  fillP(g, p, col, { stroke: '#1d1a1a', lw: Math.max(2, w * .012), shade: .35, hi: .15, bb: [x - w / 2, y - h, x + w / 2, y] });
  g.save(); g.clip(p); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(1, w * .006); for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(x + i * w * .045, y - h); g.lineTo(x + i * w * .05, y + h * .1); g.stroke(); } g.restore();
  g.fillStyle = '#e0b040'; g.fillRect(x - w * .13, y - h - h * .08, w * .26, h * .1); [-1, 1].forEach(s => { g.beginPath(); g.arc(x + s * w * .55, y + h * .05, w * .025, 0, TAU); g.fill(); });
}
// ---------- camadas da montanha / mosteiro ----------
export function mountainLayers(night) {
  const N = night;
  const L = [];
  // céu
  L.push({ z: -80, w: 52, h: 92, y: 18, t: tex(1100, 1950, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); (N ? [[0, '#050a1e'], [.5, '#141f48'], [1, '#2c3a6e']] : [[0, '#2f7fd6'], [.55, '#8fc6ee'], [1, '#fbe2b2']]).forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (N) { stars(g, W, H, 520, 4); const mx = W * .28, my = H * .2; const gl = g.createRadialGradient(mx, my, 20, mx, my, 260); gl.addColorStop(0, 'rgba(255,245,220,.55)'); gl.addColorStop(1, 'rgba(255,245,220,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(mx, my, 70, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,190,170,.5)'; [[-20, -15, 16], [18, 10, 11], [-5, 28, 9], [25, -25, 7]].forEach(([a, b, c]) => { g.beginPath(); g.arc(mx + a, my + b, c, 0, TAU); g.fill(); }); }
    else { const sx = W * .72, sy = H * .44; const gl = g.createRadialGradient(sx, sy, 10, sx, sy, 420); gl.addColorStop(0, 'rgba(255,240,200,.95)'); gl.addColorStop(.25, 'rgba(255,225,170,.45)'); gl.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
    [[.2, .32, 150], [.75, .2, 120], [.5, .5, 180], [.15, .62, 130], [.85, .66, 160], [.45, .12, 90]].forEach(([x, y, s]) => cloud(g, x * W, y * H, s, { night: N }));
  }) });
  // montanhas distantes (3 cordilheiras)
  L.push({ z: -58, w: 40, h: 34, y: 8, t: tex(1300, 1100, (g, W, H) => {
    const cols = N ? ['#26305a', '#202a52', '#1a2348'] : ['#a9bad6', '#91a7c8', '#7b95bb'];
    [0, 1, 2].forEach(k => { const r = rng(20 + k), base = H * (.42 + k * .14), pts = [[0, H]]; let x = 0; while (x < W) { pts.push([x, base - r() * H * .26 - (k === 1 && x > W * .35 && x < W * .6 ? H * .14 : 0)]); x += W * (.04 + r() * .06); } pts.push([W, base - H * .1], [W, H]);
      const p = poly(pts); fillP(g, p, cols[k], { shade: .25, bb: [0, base - H * .4, W, H] });
      g.save(); g.clip(p); pts.slice(1, -2).forEach(([px, py], i) => { if (py < base - H * .12) { const sn = poly([[px, py], [px + W * .045, py + H * .07], [px + W * .01, py + H * .055], [px - W * .02, py + H * .08], [px - W * .045, py + H * .06]]); fillP(g, sn, N ? '#c8d2f0' : '#f6f8fc');
          g.fillStyle = N ? 'rgba(30,40,90,.4)' : 'rgba(120,150,200,.35)'; g.fill(poly([[px, py], [px + W * .045, py + H * .07], [px + W * .015, py + H * .06]])); } });
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const sx = r() * W, sy = base - r() * H * .2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 14, sy + 30); g.stroke(); }
      const hz = g.createLinearGradient(0, base - H * .1, 0, H); hz.addColorStop(0, N ? 'rgba(40,50,100,0)' : 'rgba(255,245,235,0)'); hz.addColorStop(1, N ? 'rgba(40,50,100,.55)' : 'rgba(255,245,235,.6)'); g.fillStyle = hz; g.fillRect(0, 0, W, H); g.restore(); });
  }) });
  // colinas médias com floresta de pinheiros
  L.push({ z: -38, w: 28, h: 22, y: 2, t: tex(1300, 1020, (g, W, H) => {
    const r = rng(33); [[.5, N ? '#1d3b3a' : '#5f8f5c'], [.66, N ? '#17302f' : '#4c7a4e']].forEach(([b, c], k) => { const pts = [[0, H]]; for (let i = 0; i <= 20; i++) pts.push([i / 20 * W, H * b - Math.sin(i * .7 + k * 2) * H * .06 - r() * H * .04]); pts.push([W, H]);
      const p = poly(pts); fillP(g, p, c, { shade: .25, hi: .1, bb: [0, H * (b - .1), W, H] }); g.save(); g.clip(p);
      for (let i = 0; i < 160; i++) { const x = r() * W, y = H * b + r() * H * (1 - b) * .9 + 10, h = 26 + r() * 40 * (y / H + .3); pine(g, x, y, h, N ? '#10261f' : (k ? '#2f5a36' : '#3a6a3e'), { night: N }); } g.restore(); });
    g.strokeStyle = N ? 'rgba(200,220,255,.5)' : 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.beginPath(); g.moveTo(W * .82, H * .55); g.bezierCurveTo(W * .83, H * .65, W * .81, H * .72, W * .83, H * .82); g.stroke();
    for (let i = 0; i < 3; i++) { const y = H * (.6 + i * .12), gr = g.createLinearGradient(0, y - 40, 0, y + 40); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, N ? 'rgba(120,140,200,.25)' : 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, y - 40, W, 80); }
  }) });
  // pico com o mosteiro (camada principal, muito detalhada)
  L.push({ z: -22, w: 16, h: 20, y: 4.5, t: tex(1400, 1750, (g, W, H) => {
    const r = rng(44), rock = N ? '#3a4466' : '#9a8f84', rockD = N ? '#262d4a' : '#6f665e', rockL = N ? '#6a78a8' : '#c9bfb2';
    const peak = poly([[W * .02, H], [W * .14, H * .62], [W * .26, H * .5], [W * .3, H * .38], [W * .7, H * .38], [W * .76, H * .5], [W * .88, H * .64], [W * .98, H]]);
    fillP(g, peak, rock, { stroke: '#2a2622', lw: 5, shade: .3, hi: .1, bb: [0, H * .38, W, H] });
    g.save(); g.clip(peak);
    for (let i = 0; i < 26; i++) { const x = W * (.1 + r() * .8), y = H * (.42 + r() * .55), s = 40 + r() * 110; const f = poly([[x, y], [x + s * .6, y + s * .3], [x + s * .4, y + s], [x - s * .2, y + s * .7]]); g.fillStyle = r() > .5 ? rockD : rockL; g.globalAlpha = .45; g.fill(f); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(30,25,20,.35)'; g.lineWidth = 2; g.stroke(f); }
    for (let i = 0; i < 30; i++) { const x = W * (.1 + r() * .8), y = H * (.45 + r() * .5); g.strokeStyle = 'rgba(30,25,20,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 30, y + 25); g.lineTo(x + (r() - .5) * 40, y + 50); g.stroke(); }
    for (let i = 0; i < 18; i++) { const x = W * (.12 + r() * .76), y = H * (.48 + r() * .45); g.fillStyle = N ? 'rgba(40,70,60,.7)' : 'rgba(110,150,80,.8)'; g.beginPath(); g.ellipse(x, y, 30 + r() * 30, 10 + r() * 8, 0, 0, TAU); g.fill(); }
    // escadaria em zigue-zague
    let sx = W * .5, sy = H, dir = 1; g.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const ex = W * (.5 + dir * .18), ey = sy - H * .085; g.strokeStyle = N ? '#8a90b0' : '#e6dccb'; g.lineWidth = 22; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
      g.strokeStyle = 'rgba(60,50,40,.55)'; g.lineWidth = 2; for (let t = 0; t < 1; t += .08) { const x = sx + (ex - sx) * t, y = sy + (ey - sy) * t; g.beginPath(); g.moveTo(x - 9, y - 4); g.lineTo(x + 9, y + 4); g.stroke(); }
      sx = ex; sy = ey; dir = -dir; if (sy < H * .42) break; }
    g.restore();
    // muralha
    const wy = H * .38; const wall = poly([[W * .24, wy + 40], [W * .76, wy + 40], [W * .76, wy - 50], [W * .24, wy - 50]]);
    fillP(g, wall, N ? '#5a2c30' : '#b5523a', { stroke: '#2a1612', lw: 4, shade: .3, hi: .12, bb: [W * .24, wy - 50, W * .76, wy + 40] });
    for (let x = W * .245; x < W * .755; x += 34) { g.fillStyle = N ? '#5a2c30' : '#b5523a'; g.fillRect(x, wy - 72, 20, 24); g.strokeStyle = '#2a1612'; g.lineWidth = 3; g.strokeRect(x, wy - 72, 20, 24); }
    g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 2; for (let y = wy - 40; y < wy + 40; y += 16) { g.beginPath(); g.moveTo(W * .24, y); g.lineTo(W * .76, y); g.stroke(); }
    const gate = S(p => { p.moveTo(W * .46, wy + 40); p.lineTo(W * .46, wy - 10); p.arc(W * .5, wy - 10, W * .04, PI, 0); p.lineTo(W * .54, wy + 40); p.closePath(); }); fillP(g, gate, '#3a2014', { stroke: '#1a0e08', lw: 4 });
    line(g, [[W * .5, wy - 30], [W * .5, wy + 40]], 'rgba(255,200,120,.3)', 3);
    // salão principal
    const hx = W * .45, hy = wy - 60, hw = W * .3, hh = H * .07;
    fillP(g, pRR(hx - hw / 2, hy - hh, hw, hh, 6), N ? '#6a2a2a' : '#c0463a', { stroke: '#2a1210', lw: 4, shade: .3, hi: .12, bb: [hx - hw / 2, hy - hh, hx + hw / 2, hy] });
    for (let i = 0; i <= 6; i++) { g.fillStyle = N ? '#3a1612' : '#7a2418'; g.fillRect(hx - hw / 2 + i * hw / 6 - 5, hy - hh, 10, hh); }
    for (let i = 0; i < 5; i++) { const x = hx - hw / 2 + (i + .5) * hw / 6 + 12, y = hy - hh * .7; g.fillStyle = N ? '#ffcf70' : '#3a2416'; g.fillRect(x, y, hw / 6 - 30, hh * .4);
      if (N) { const gl = g.createRadialGradient(x + 20, y + 15, 2, x + 20, y + 15, 60); gl.addColorStop(0, 'rgba(255,200,100,.5)'); gl.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gl; g.fillRect(x - 40, y - 40, 120, 110); }
      g.strokeStyle = '#2a1210'; g.lineWidth = 2; g.strokeRect(x, y, hw / 6 - 30, hh * .4); line(g, [[x + (hw / 6 - 30) / 2, y], [x + (hw / 6 - 30) / 2, y + hh * .4]], '#2a1210', 2); }
    curvedRoof(g, hx, hy - hh, hw * 1.25, hh * .9, N ? '#20323a' : '#33505a', { night: N });
    curvedRoof(g, hx, hy - hh - hh * .75, hw * .7, hh * .6, N ? '#20323a' : '#33505a', { night: N });
    // pagode de 3 andares
    const px = W * .68; let py = wy - 55, pw = W * .14;
    for (let k = 0; k < 3; k++) { const th = H * .05; fillP(g, pRR(px - pw * .35, py - th, pw * .7, th, 4), N ? '#6a2a2a' : '#c0463a', { stroke: '#2a1210', lw: 3, shade: .3, bb: [px - pw / 2, py - th, px + pw / 2, py] });
      g.fillStyle = N ? '#ffcf70' : '#3a2416'; g.fillRect(px - pw * .1, py - th * .75, pw * .2, th * .45); curvedRoof(g, px, py - th, pw * 1.05, th * .7, N ? '#20323a' : '#33505a', { night: N }); py -= th * 1.55; pw *= .82; }
    g.strokeStyle = '#e0b040'; g.lineWidth = 5; g.beginPath(); g.moveTo(px, py + 10); g.lineTo(px, py - 50); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = '#e0b040'; g.beginPath(); g.arc(px, py - 10 - i * 11, 8 - i, 0, TAU); g.fill(); }
    // casinha lateral
    const sx2 = W * .3, sy2 = wy - 52; fillP(g, pRR(sx2 - 60, sy2 - 60, 120, 60, 4), N ? '#6a2a2a' : '#c0463a', { stroke: '#2a1210', lw: 3, shade: .3, bb: [sx2 - 60, sy2 - 60, sx2 + 60, sy2] }); curvedRoof(g, sx2, sy2 - 60, 170, 46, N ? '#20323a' : '#33505a', { night: N });
    // bandeirinhas de oração
    const flags = (x0, y0, x1, y1) => { const cs = ['#2f6fd0', '#f4f2ea', '#d8342c', '#3aa04a', '#f0c030']; for (let i = 0; i <= 14; i++) { const t = i / 14, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * PI) * 40;
      if (i < 14) { g.fillStyle = cs[i % 5]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x1 - x0) / 14, y + (y1 - y0) / 14 + Math.sin((t + 1 / 14) * PI) * 40 - Math.sin(t * PI) * 40); g.lineTo(x + (x1 - x0) / 28, y + 34); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.stroke(); } }
      g.strokeStyle = 'rgba(40,30,20,.7)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20; const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * PI) * 40; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
    flags(W * .3, wy - 120, W * .45, wy - 210); flags(W * .55, wy - 200, W * .68, wy - 140);
    // lanternas
    [[W * .36, wy - 70], [W * .55, wy - 70], [W * .62, wy + 10], [W * .4, wy + 10]].forEach(([x, y]) => { if (N) { const gl = g.createRadialGradient(x, y, 2, x, y, 55); gl.addColorStop(0, 'rgba(255,170,80,.75)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gl; g.fillRect(x - 60, y - 60, 120, 120); }
      fillP(g, pEl(x, y, 13, 17), N ? '#ff8a40' : '#d83a2a', { stroke: '#3a1008', lw: 2 }); g.fillStyle = '#e0b040'; g.fillRect(x - 8, y - 20, 16, 5); g.fillRect(x - 8, y + 15, 16, 5); });
    // pinheiros no platô
    [[.2, .42, 110], [.27, .44, 80], [.8, .43, 120], [.74, .45, 85], [.86, .5, 95]].forEach(([x, y, h]) => pine(g, x * W, y * H, h, N ? '#10261f' : '#2f5a36', { night: N }));
  }) });
  // primeiro plano: rochas com musgo e galho de pinheiro
  L.push({ z: -10, w: 8.2, h: 10, y: .6, t: tex(1100, 1340, (g, W, H) => {
    const r = rng(55), rk = N ? '#262d48' : '#857a70', mo = N ? '#1f3a34' : '#6f9a4a';
    [[0, H * .62, W * .42, H], [W * .62, H * .7, W, H]].forEach(([x0, y0, x1, y1], k) => {
      const p = poly([[x0, y1], [x0, y0 + 60], [x0 + (x1 - x0) * .3, y0], [x0 + (x1 - x0) * .7, y0 + 30], [x1, y0 + 90], [x1, y1]]);
      fillP(g, p, rk, { stroke: '#1a1612', lw: 6, shade: .4, hi: .15, bb: [x0, y0, x1, y1] }); g.save(); g.clip(p);
      g.fillStyle = mo; g.beginPath(); g.moveTo(x0, y0 + 60); g.quadraticCurveTo(x0 + (x1 - x0) * .3, y0 - 20, x0 + (x1 - x0) * .7, y0 + 30); g.lineTo(x1, y0 + 90); g.lineTo(x1, y0 + 140); g.quadraticCurveTo(x0 + (x1 - x0) * .5, y0 + 60, x0, y0 + 120); g.closePath(); g.fill();
      for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(20,15,10,.45)'; g.lineWidth = 3; const x = x0 + r() * (x1 - x0), y = y0 + 80 + r() * (y1 - y0 - 80); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 40, y + 40); g.stroke(); } g.restore(); });
    for (let i = 0; i < 40; i++) { const x = r() * W, y = H * (.86 + r() * .14); g.strokeStyle = N ? '#2a4a3a' : '#7aa850'; g.lineWidth = 3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + k * 6, y - 20, x + k * 10, y - 38 - r() * 20); g.stroke(); } }
    if (!N) for (let i = 0; i < 14; i++) { const x = r() * W, y = H * (.85 + r() * .12); g.fillStyle = ['#f6e05a', '#f08ab0', '#ffffff'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 6, 4.5, 0, TAU); g.fill(); } g.fillStyle = '#e0a020'; g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); }
  }) });
  // névoa
  L.push({ z: -6, w: 6.5, h: 9, y: 2, t: tex(600, 830, (g, W, H) => { for (let i = 0; i < 5; i++) { const y = H * (.2 + i * .17), gr = g.createLinearGradient(0, y - 60, 0, y + 60);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, N ? 'rgba(130,150,210,.22)' : 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(W * (.3 + (i % 2) * .4), y, W * .7, 60, 0, 0, TAU); g.fill(); } }), mist: true });
  return L;
}
// ---------- telas da montagem (plano 8) ----------
export function facadeTex() {
  return tex(1100, 1960, (g, W, H) => {
    const r = rng(71);
    g.fillStyle = '#c9b8a0'; g.fillRect(0, 0, W, H);
    for (let y = 0, row = 0; y < H * .86; y += 34, row++) for (let x = (row % 2) * -40; x < W; x += 80) { const k = .85 + r() * .3; const c = new THREE.Color(0xb3633d).multiplyScalar(k); g.fillStyle = '#' + c.getHexString(); g.fillRect(x + 3, y + 3, 74, 28);
      g.fillStyle = 'rgba(255,230,200,.12)'; g.fillRect(x + 3, y + 3, 74, 5); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 3, y + 26, 74, 5); }
    // toldo listrado
    const ay = H * .2; for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#f2ead8' : '#2f7a5a'; g.beginPath(); g.moveTo(i * W / 12, ay); g.lineTo((i + 1) * W / 12, ay); g.lineTo((i + 1) * W / 12 + 10, ay + 150); g.lineTo(i * W / 12 + 10, ay + 150); g.fill(); }
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#f2ead8' : '#2f7a5a'; g.beginPath(); g.arc(i * W / 12 + W / 24 + 10, ay + 150, W / 24, 0, PI); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, ay + 150, W, 40); g.strokeStyle = '#3a281e'; g.lineWidth = 5; g.strokeRect(0, ay, W, 150);
    // placa OFICINA com engrenagem e parafusos
    const sp = pRR(W * .12, H * .06, W * .76, H * .1, 18); fillP(g, sp, '#6a3e22', { stroke: '#2a160c', lw: 7, shade: .35, hi: .2, bb: [W * .12, H * .06, W * .88, H * .16] });
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let y = H * .07; y < H * .16; y += 12) { g.beginPath(); g.moveTo(W * .13, y); g.bezierCurveTo(W * .4, y + 6, W * .6, y - 6, W * .87, y); g.stroke(); }
    g.font = '900 120px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a160c'; g.fillText('OFICINA', W * .55 + 4, H * .113 + 5); g.fillStyle = '#f0c868'; g.fillText('OFICINA', W * .55, H * .11);
    const gx = W * .22, gy = H * .11; g.fillStyle = '#e0b040'; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, rr = i % 4 < 2 ? 60 : 48; g.lineTo(gx + Math.cos(a) * rr, gy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.strokeStyle = '#2a160c'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#6a3e22'; g.beginPath(); g.arc(gx, gy, 18, 0, TAU); g.fill(); g.stroke();
    [[.14, .075], [.86, .075], [.14, .145], [.86, .145]].forEach(([x, y]) => { g.fillStyle = '#c9ccd0'; g.beginPath(); g.arc(W * x, H * y, 10, 0, TAU); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 3; g.stroke(); line(g, [[W * x - 6, H * y], [W * x + 6, H * y]], '#555', 3); });
    // porta de madeira
    const dx = W * .08, dy = H * .32, dw = W * .38, dh = H * .5;
    fillP(g, pRR(dx - 20, dy - 20, dw + 40, dh + 20, 8), '#4a2c18', { stroke: '#1e120a', lw: 6 });
    const door = pRR(dx, dy, dw, dh, 6); fillP(g, door, '#7a4a28', { stroke: '#2a160c', lw: 6, shade: .35, hi: .15, bb: [dx, dy, dx + dw, dy + dh] });
    g.save(); g.clip(door); g.strokeStyle = 'rgba(40,20,10,.35)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = dx + r() * dw; g.beginPath(); g.moveTo(x, dy); g.bezierCurveTo(x + 10, dy + dh * .3, x - 10, dy + dh * .6, x + 5, dy + dh); g.stroke(); } g.restore();
    [[.1, .06], [.1, .55]].forEach(([a, b]) => { const pn = pRR(dx + dw * a, dy + dh * b, dw * .8, dh * .38, 6); g.strokeStyle = 'rgba(30,15,5,.6)'; g.lineWidth = 5; g.stroke(pn); g.strokeStyle = 'rgba(255,220,180,.25)'; g.lineWidth = 2; g.save(); g.translate(3, 3); g.stroke(pn); g.restore(); });
    g.fillStyle = '#e0b040'; g.beginPath(); g.arc(dx + dw * .85, dy + dh * .52, 14, 0, TAU); g.fill(); g.strokeStyle = '#6a4a10'; g.lineWidth = 3; g.stroke();
    // placa VENDE-SE com fitas
    g.save(); g.translate(dx + dw * .5, dy + dh * .3); g.rotate(-.06); fillP(g, pRR(-170, -80, 340, 160, 6), '#fffbec', { stroke: '#b3261e', lw: 8 });
    g.font = '900 86px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b3261e'; g.fillText('VENDE-SE', 0, -10); g.font = '800 30px RC'; g.fillStyle = '#5a4a3a'; g.fillText('TRATAR AQUI', 0, 48);
    [[-170, -80], [170, -80]].forEach(([x, y]) => { g.save(); g.translate(x, y); g.rotate(x < 0 ? -.6 : .6); g.fillStyle = 'rgba(240,230,190,.85)'; g.fillRect(-40, -12, 80, 24); g.restore(); }); g.restore();
    // vitrine com relógios
    const wx = W * .54, wy = H * .34, ww = W * .38, wh = H * .3;
    fillP(g, pRR(wx - 16, wy - 16, ww + 32, wh + 32, 6), '#4a2c18', { stroke: '#1e120a', lw: 6 });
    const win = g.createLinearGradient(wx, wy, wx + ww, wy + wh); win.addColorStop(0, '#3a5560'); win.addColorStop(1, '#1e2c34'); g.fillStyle = win; g.fillRect(wx, wy, ww, wh);
    [[.25, .3, 52], [.7, .26, 62], [.45, .68, 70], [.18, .74, 40], [.82, .72, 46]].forEach(([a, b, rr]) => { const x = wx + ww * a, y = wy + wh * b; fillP(g, pC(x, y, rr), '#f4ecd8', { stroke: '#c9a040', lw: 6 });
      for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; line(g, [[x + Math.cos(an) * rr * .8, y + Math.sin(an) * rr * .8], [x + Math.cos(an) * rr * .9, y + Math.sin(an) * rr * .9]], '#3a2a1c', 2); }
      line(g, [[x, y], [x + Math.cos(r() * TAU) * rr * .55, y + Math.sin(r() * TAU) * rr * .55]], '#2a1c14', 4); line(g, [[x, y], [x + Math.cos(r() * TAU) * rr * .75, y + Math.sin(r() * TAU) * rr * .75]], '#2a1c14', 2.5); });
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(wx + ww * .1, wy); g.lineTo(wx + ww * .35, wy); g.lineTo(wx + ww * .05, wy + wh); g.lineTo(wx - ww * .2, wy + wh); g.fill();
    line(g, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], '#4a2c18', 8);
    // calçada de pedras, vasos de flores, luminária
    const cy0 = H * .84; g.fillStyle = '#8a8478'; g.fillRect(0, cy0, W, H - cy0);
    for (let y = cy0; y < H; y += 46) for (let x = (y / 46 % 2) * 40 - 40; x < W; x += 80) fillP(g, pEl(x + 40, y + 22, 36, 18), mul(0x9a948a, .9 + r() * .2), { stroke: 'rgba(40,35,30,.6)', lw: 3 });
    [[W * .5, cy0], [W * .97, cy0]].forEach(([x, y]) => { fillP(g, poly([[x - 50, y - 90], [x + 50, y - 90], [x + 38, y], [x - 38, y]]), '#b8603a', { stroke: '#3a1a0e', lw: 4, shade: .3, bb: [x - 50, y - 90, x + 50, y] });
      for (let i = 0; i < 9; i++) { const lx = x + (r() - .5) * 90, ly = y - 100 - r() * 70; fillP(g, pEl(lx, ly, 22, 12, r() * 3), '#4f8a3e', { stroke: '#1e3a14', lw: 2 }); }
      for (let i = 0; i < 5; i++) { const fx = x + (r() - .5) * 70, fy = y - 130 - r() * 50; g.fillStyle = '#e8506a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(fx + Math.cos(k * 1.26) * 9, fy + Math.sin(k * 1.26) * 9, 7, 0, TAU); g.fill(); } g.fillStyle = '#f0c040'; g.beginPath(); g.arc(fx, fy, 5, 0, TAU); g.fill(); } });
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 8; g.beginPath(); g.moveTo(W * .5, H * .27); g.quadraticCurveTo(W * .5, H * .25, W * .52, H * .25); g.stroke(); fillP(g, pRR(W * .5, H * .25, 50, 70, 10), '#2a2a2a'); g.fillStyle = '#f8e0a0'; g.fillRect(W * .5 + 10, H * .25 + 12, 30, 46);
  });
}
export function roadTex(rain) {
  return tex(1100, 1960, (g, W, H) => {
    const r = rng(rain ? 81 : 82), hy = H * .42;
    const sk = g.createLinearGradient(0, 0, 0, hy); (rain ? [[0, '#4a525c'], [1, '#8a939a']] : [[0, '#3f8fe0'], [1, '#cfe6f5']]).forEach(([o, c]) => sk.addColorStop(o, c)); g.fillStyle = sk; g.fillRect(0, 0, W, hy);
    if (rain) { for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${60 + i * 6},${66 + i * 6},${76 + i * 6},.9)`; g.beginPath(); g.ellipse(r() * W, r() * hy * .7, 220 + r() * 160, 70 + r() * 40, 0, 0, TAU); g.fill(); } }
    else [[.2, .1, 90], [.7, .16, 110], [.45, .3, 70]].forEach(([x, y, s]) => cloud(g, x * W, y * H, s));
    const hill = (b, col, amp, seed) => { const q = rng(seed), pts = [[0, H]]; for (let i = 0; i <= 24; i++) pts.push([i / 24 * W, hy - b - Math.sin(i * .6 + seed) * amp - q() * amp * .3]); pts.push([W, H]); fillP(g, poly(pts), col, { shade: .2, bb: [0, hy - b - amp, W, H] }); };
    hill(70, rain ? '#6a747c' : '#9ab0c8', 40, 1); hill(30, rain ? '#58625a' : '#86a86a', 30, 2); hill(0, rain ? '#4e5a48' : '#7ea252', 18, 3);
    // campos com fileiras (perspectiva)
    g.save(); g.beginPath(); g.rect(0, hy, W, H - hy); g.clip(); const vx = W * .52;
    for (let i = -30; i <= 30; i++) { g.strokeStyle = rain ? 'rgba(30,40,30,.25)' : 'rgba(60,90,30,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(vx, hy); g.lineTo(vx + i * 90, H); g.stroke(); }
    for (let k = 0; k < 14; k++) { const y = hy + Math.pow(k / 14, 1.8) * (H - hy); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.restore();
    // estrada sinuosa
    const road = S(p => { p.moveTo(vx - 6, hy + 4); p.bezierCurveTo(vx - 40, hy + 200, vx + 180, hy + 500, vx - 60, H * .78); p.bezierCurveTo(vx - 200, H * .88, vx - 100, H * .95, vx - 300, H); p.lineTo(vx + 300, H); p.bezierCurveTo(vx + 160, H * .95, vx + 60, H * .88, vx + 130, H * .78); p.bezierCurveTo(vx + 300, hy + 500, vx + 20, hy + 200, vx + 6, hy + 4); p.closePath(); });
    fillP(g, road, rain ? '#6a5a48' : '#c8a676', { stroke: rain ? '#3a3028' : '#7a5e3a', lw: 4, shade: .2, hi: .15, bb: [0, hy, W, H] });
    g.save(); g.clip(road); for (let i = 0; i < 160; i++) { const y = hy + Math.pow(r(), .7) * (H - hy), x = vx + (r() - .5) * 600 * ((y - hy) / (H - hy)); g.fillStyle = 'rgba(80,60,40,.35)'; g.beginPath(); g.ellipse(x, y, 3 + 8 * (y - hy) / H, 2 + 4 * (y - hy) / H, 0, 0, TAU); g.fill(); }
    if (rain) for (let i = 0; i < 9; i++) { const y = H * (.6 + r() * .38), x = vx + (r() - .5) * 400 * ((y - hy) / (H - hy)); const pd = pEl(x, y, 40 + r() * 70, 10 + r() * 14); g.fillStyle = 'rgba(150,165,180,.55)'; g.fill(pd); g.strokeStyle = 'rgba(220,230,240,.5)'; g.lineWidth = 2; g.stroke(pd); }
    g.restore();
    // cercas e árvores
    for (let k = 0; k < 16; k++) { const t = k / 16, y = hy + Math.pow(t, 1.6) * (H - hy) + 10, s = .2 + t * 1.4; [-1, 1].forEach(sd => { const x = vx + sd * (60 + t * 520); g.fillStyle = rain ? '#3a2e24' : '#6a4a2e'; g.fillRect(x - 4 * s, y - 60 * s, 8 * s, 60 * s); });
      if (k < 15) { const t2 = (k + 1) / 16, y2 = hy + Math.pow(t2, 1.6) * (H - hy) + 10, s2 = .2 + t2 * 1.4; [-1, 1].forEach(sd => line(g, [[vx + sd * (60 + t * 520), y - 45 * s], [vx + sd * (60 + t2 * 520), y2 - 45 * s2]], rain ? '#3a2e24' : '#7a5a36', 4 * s)); } }
    [[.12, .5, 1.0], [.86, .48, .9], [.3, .45, .5], [.72, .44, .45], [.05, .7, 1.8], [.95, .68, 1.6]].forEach(([x, y, s]) => { const tx = x * W, ty = y * H; g.fillStyle = rain ? '#2a2018' : '#5a3a22'; g.fillRect(tx - 10 * s, ty - 60 * s, 20 * s, 80 * s);
      [[0, -110, 80], [-50, -80, 55], [50, -80, 55], [0, -160, 55]].forEach(([a, b, c]) => fillP(g, pC(tx + a * s, ty + b * s, c * s), rain ? '#2e3e2c' : '#4f8a3e', { stroke: rain ? '#1a241a' : '#1e3a14', lw: 3 * s, shade: .35, hi: .15, bb: [tx - 120 * s, ty - 220 * s, tx + 120 * s, ty] })); });
    if (!rain) { const fx = W * .78, fy = hy - 6; fillP(g, pRR(fx - 40, fy - 40, 80, 40, 2), '#efe2c4', { stroke: '#3a2a1c', lw: 3 }); fillP(g, poly([[fx - 50, fy - 40], [fx, fy - 75], [fx + 50, fy - 40]]), '#b8483a', { stroke: '#3a1a10', lw: 3 }); g.fillStyle = '#3a2a1c'; g.fillRect(fx - 8, fy - 24, 16, 24);
      for (let i = 0; i < 5; i++) { const bx = W * (.3 + i * .08), by = H * (.12 + (i % 2) * .03); g.strokeStyle = '#2a2a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 12, by); g.quadraticCurveTo(bx - 6, by - 8, bx, by); g.quadraticCurveTo(bx + 6, by - 8, bx + 12, by); g.stroke(); } }
    else { const fg = g.createLinearGradient(0, 0, 0, H); fg.addColorStop(0, 'rgba(160,170,180,.35)'); fg.addColorStop(.5, 'rgba(160,170,180,.1)'); fg.addColorStop(1, 'rgba(160,170,180,0)'); g.fillStyle = fg; g.fillRect(0, 0, W, H); }
  });
}
// ---------- objetos 2D detalhados (pinturas em planos) ----------
export function scrollTex(seed = 1) { return tex(300, 900, (g, W, H) => { const r = rng(seed);
  g.fillStyle = '#5a3a22'; g.fillRect(W * .05, 0, W * .9, 26); g.fillRect(W * .05, H - 26, W * .9, 26); [0, H - 13].forEach(y => { g.fillStyle = '#d9b25a'; g.fillRect(0, y - 4, 20, 22); g.fillRect(W - 20, y - 4, 20, 22); });
  const pp = pRR(W * .1, 26, W * .8, H - 52, 2); fillP(g, pp, '#f2e6c8', { stroke: '#8a6a40', lw: 4, shade: .15, bb: [0, 0, W, H] });
  g.fillStyle = 'rgba(160,120,60,.12)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(W * .1 + r() * W * .8, 26 + r() * (H - 52), 4 + r() * 16, 0, TAU); g.fill(); }
  g.strokeStyle = '#1e1612'; g.lineCap = 'round'; for (let k = 0; k < 5; k++) { const y = 90 + k * 130; g.lineWidth = 16 + r() * 8; g.beginPath(); g.moveTo(W * .32, y); g.quadraticCurveTo(W * .5, y - 30 + r() * 20, W * .68, y + 10); g.stroke();
    g.lineWidth = 10; g.beginPath(); g.moveTo(W * .5, y - 30); g.quadraticCurveTo(W * (.45 + r() * .1), y + 30, W * .52, y + 70); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(W * (.4 + r() * .2), y + 40, 10, 0, PI * 1.4); g.stroke(); }
  fillP(g, pRR(W * .56, H - 140, 56, 56, 6), '#c0392b'); g.strokeStyle = '#f2e6c8'; g.lineWidth = 4; g.strokeRect(W * .56 + 10, H - 130, 36, 36); }); }
export function blueprintTex() { return tex(800, 560, (g, W, H) => { g.fillStyle = '#1f4f8a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (let x = 0; x < W; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#e8f2ff'; g.lineWidth = 3; [[240, 280, 150, 20], [470, 220, 95, 14], [600, 380, 70, 11]].forEach(([x, y, rr, n]) => { g.beginPath(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * TAU, q = i % 4 < 2 ? rr : rr * .84; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.stroke();
    g.beginPath(); g.arc(x, y, rr * .25, 0, TAU); g.stroke(); g.setLineDash([8, 6]); g.beginPath(); g.moveTo(x - rr * 1.2, y); g.lineTo(x + rr * 1.2, y); g.moveTo(x, y - rr * 1.2); g.lineTo(x, y + rr * 1.2); g.stroke(); g.setLineDash([]); });
  g.font = '700 22px RC'; g.fillStyle = '#e8f2ff'; g.fillText('Ø 4,2 mm', 300, 110); g.fillText('z = 20', 520, 100); g.fillText('ESCAPE — REV. 3', 40, 520); line(g, [[90, 130], [290, 130]], '#e8f2ff', 2); g.strokeRect(20, 20, W - 40, H - 40); }); }
export function pegboardTex() { return tex(900, 600, (g, W, H) => { g.fillStyle = '#c99a68'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(60,35,15,.45)'; for (let y = 20; y < H; y += 30) for (let x = 20; x < W; x += 30) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
  const tool = (x, y, draw) => { g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.2)'; g.translate(6, 6); draw(true); g.restore(); g.save(); g.translate(x, y); draw(false); g.restore(); };
  tool(90, 80, (sh) => { g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#d8282a'; g.fillRect(-14, 0, 28, 110); g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#c9ccd0'; g.fillRect(-5, 110, 10, 160); });
  tool(190, 80, (sh) => { g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#f0c040'; g.fillRect(-12, 0, 24, 90); g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#c9ccd0'; g.fillRect(-4, 90, 8, 130); });
  tool(320, 70, (sh) => { g.strokeStyle = sh ? 'rgba(0,0,0,.2)' : '#9aa0a6'; g.lineWidth = 18; g.beginPath(); g.moveTo(-40, 0); g.lineTo(0, 160); g.lineTo(40, 0); g.stroke(); g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#2f6fd0'; g.fillRect(-48, -10, 30, 70); g.fillRect(18, -10, 30, 70); });
  tool(470, 60, (sh) => { g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#8a8f96'; g.fillRect(-12, 0, 24, 230); g.beginPath(); g.arc(0, 0, 40, PI * .2, PI * 1.8); g.fill(); });
  tool(620, 60, (sh) => { g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#5a3a22'; g.fillRect(-16, 120, 32, 120); g.fillStyle = sh ? 'rgba(0,0,0,.2)' : '#b8bec4'; g.beginPath(); g.moveTo(-60, 0); g.lineTo(60, 0); g.lineTo(60, 120); g.lineTo(-60, 120); g.fill();
    if (!sh) { g.fillStyle = '#7a8086'; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(-60 + i * 12, 120); g.lineTo(-54 + i * 12, 132); g.lineTo(-48 + i * 12, 120); g.fill(); } } });
  tool(780, 90, (sh) => { g.strokeStyle = sh ? 'rgba(0,0,0,.2)' : '#c9a040'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(0, i * 16, 30, 8, 0, 0, TAU); g.stroke(); } });
  [[80, 470], [260, 480], [460, 470], [700, 470]].forEach(([x, y], i) => { fillP(g, pRR(x - 60, y, 120, 90, 6), ['#d8282a', '#2f6fd0', '#3a9a4a', '#f0c040'][i], { stroke: '#2a1a10', lw: 4, shade: .3, bb: [x - 60, y, x + 60, y + 90] }); g.fillStyle = '#f4f0e6'; g.fillRect(x - 30, y + 30, 60, 22); }); }); }
export function clockFaceTex(style = 0) { return tex(512, 512, (g, W) => { const c = W / 2, rr = W * .46; fillP(g, pC(c, c, rr), ['#7a4a28', '#2a2a2a', '#c9a040'][style % 3], { stroke: '#1e120a', lw: 8, shade: .35, hi: .2, bb: [0, 0, W, W] });
  fillP(g, pC(c, c, rr * .86), '#f6efdc', { stroke: '#8a6a40', lw: 4, shade: .12, bb: [0, 0, W, W] });
  g.font = `800 ${style === 1 ? 44 : 38}px RC`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1c14'; const rom = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - PI / 2, L = i % 5 ? .04 : .08; line(g, [[c + Math.cos(a) * rr * .84, c + Math.sin(a) * rr * .84], [c + Math.cos(a) * rr * (.84 - L), c + Math.sin(a) * rr * (.84 - L)]], '#2a1c14', i % 5 ? 2 : 5); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - PI / 2; g.fillText(style === 1 ? String(i || 12) : rom[i], c + Math.cos(a) * rr * .64, c + Math.sin(a) * rr * .64); }
  const h = (style * 1.7 + 2) % 12, m = (style * 23 + 10) % 60; line(g, [[c, c], [c + Math.cos(h / 12 * TAU - PI / 2) * rr * .4, c + Math.sin(h / 12 * TAU - PI / 2) * rr * .4]], '#1a120e', 12); line(g, [[c, c], [c + Math.cos(m / 60 * TAU - PI / 2) * rr * .62, c + Math.sin(m / 60 * TAU - PI / 2) * rr * .62]], '#1a120e', 7);
  line(g, [[c, c + rr * .15], [c, c - rr * .7]], '#c0392b', 2.5); fillP(g, pC(c, c, 14), '#c9a040', { stroke: '#1e120a', lw: 3 });
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(c - rr * .3, c - rr * .35, rr * .35, rr * .15, -.6, 0, TAU); g.fill(); }); }
export function windowViewTex() { return tex(600, 480, (g, W, H) => { const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#7cc0f0'); sk.addColorStop(1, '#e8f4fa'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
  cloud(g, W * .3, H * .2, 70); [[0, 180, 110, 300, '#e6d3ad'], [130, 120, 120, 360, '#c97a5a'], [270, 160, 140, 320, '#9fb5c4'], [430, 100, 170, 380, '#e8c890']].forEach(([x, y, w, h, c]) => { fillP(g, pRR(x, y, w, h, 2), c, { stroke: '#4a3a2e', lw: 3, shade: .25, bb: [x, y, x + w, y + h] });
    for (let yy = y + 20; yy < y + h - 30; yy += 46) for (let xx = x + 14; xx < x + w - 30; xx += 36) { g.fillStyle = '#4a6a80'; g.fillRect(xx, yy, 20, 28); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(xx, yy, 6, 28); } });
  pine(g, W * .85, H, 160, '#3f7a40'); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, W, H); }); }
export function medPanelTex() { return tex(800, 300, (g, W, H) => { fillP(g, pRR(4, 4, W - 8, H - 8, 16), '#e9eef0', { stroke: '#8aa0a8', lw: 5, shade: .15, bb: [0, 0, W, H] });
  [[80, '#2f8a4a', 'O₂'], [200, '#f0c040', 'AR'], [320, '#3a3a3a', 'VAC']].forEach(([x, c, t]) => { fillP(g, pC(x, 120, 42), '#c9d2d6', { stroke: '#5a6a70', lw: 4 }); fillP(g, pC(x, 120, 24), c, { stroke: '#2a2a2a', lw: 3 }); g.font = '800 30px RC'; g.textAlign = 'center'; g.fillStyle = '#2a3a40'; g.fillText(t, x, 210); });
  for (let i = 0; i < 4; i++) { fillP(g, pRR(440 + i * 85, 80, 70, 90, 8), '#f8fafa', { stroke: '#7a8a90', lw: 3 }); g.fillStyle = '#3a4a50'; g.fillRect(460 + i * 85, 105, 8, 22); g.fillRect(482 + i * 85, 105, 8, 22); }
  g.fillStyle = '#d83a2a'; g.fillRect(440, 210, 330, 30); g.font = '800 22px RC'; g.fillStyle = '#fff'; g.fillText('EMERGÊNCIA', 605, 232); }); }
export function chartTex() { return tex(360, 480, (g, W, H) => { fillP(g, pRR(10, 10, W - 20, H - 20, 14), '#8a5a32', { stroke: '#3a2414', lw: 4 }); fillP(g, pRR(36, 50, W - 72, H - 80, 4), '#fbfaf6', { stroke: '#9a9a9a', lw: 2 });
  fillP(g, pRR(W / 2 - 60, 22, 120, 46, 8), '#b8bec4', { stroke: '#4a4a4a', lw: 3 }); g.font = '800 26px RC'; g.fillStyle = '#2a3a50'; g.fillText('PACIENTE: DAVI', 52, 104);
  for (let i = 0; i < 9; i++) line(g, [[52, 140 + i * 30], [W - 52, 140 + i * 30]], 'rgba(60,90,140,.35)', 2); line(g, [[60, 330], [100, 300], [140, 320], [180, 250], [220, 290], [260, 240], [300, 260]], '#d83a2a', 4);
  g.font = '700 20px RC'; g.fillStyle = '#4a5a70'; g.fillText('Coord. motora: ↓', 52, 400); g.fillText('Tremor de intenção', 52, 428); }); }
export function bonsaiTex() { return tex(500, 520, (g, W, H) => { const r = rng(9);
  fillP(g, poly([[W * .15, H * .74], [W * .85, H * .74], [W * .78, H * .96], [W * .22, H * .96]]), '#3a5a8a', { stroke: '#1a2a40', lw: 5, shade: .35, hi: .2, bb: [0, H * .74, W, H] }); fillP(g, pRR(W * .1, H * .7, W * .8, H * .06, 6), '#2e4a72', { stroke: '#1a2a40', lw: 5 });
  g.strokeStyle = '#e8eef8'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(W * (.3 + i * .08), H * .82); g.arc(W * (.3 + i * .08), H * .85, 8, -PI / 2, PI); } g.stroke();
  g.strokeStyle = '#4a3020'; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(W * .5, H * .72); g.bezierCurveTo(W * .3, H * .6, W * .7, H * .5, W * .45, H * .35); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(W * .55, H * .5); g.quadraticCurveTo(W * .75, H * .45, W * .8, H * .38); g.stroke(); g.beginPath(); g.moveTo(W * .42, H * .42); g.quadraticCurveTo(W * .25, H * .4, W * .2, H * .32); g.stroke();
  g.strokeStyle = 'rgba(255,220,180,.3)'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * .47, H * .7); g.bezierCurveTo(W * .3, H * .6, W * .66, H * .5, W * .43, H * .37); g.stroke();
  [[.45, .28, 90], [.78, .32, 70], [.2, .27, 70], [.6, .2, 60], [.32, .18, 55]].forEach(([x, y, s]) => { for (let k = 0; k < 6; k++) { const bx = x * W + (r() - .5) * s, by = y * H + (r() - .5) * s * .4; fillP(g, pEl(bx, by, s * .42, s * .28), k % 2 ? '#3f7a3e' : '#4f8f46', { stroke: '#1e3a1a', lw: 3, shade: .3, hi: .2, bb: [bx - s, by - s, bx + s, by + s] }); } }); }); }
export function dummyTex() { return tex(500, 900, (g, W, H) => { const r = rng(4);
  const arm = (y, a, L) => { g.save(); g.translate(W / 2, y); g.rotate(a); fillP(g, pRR(0, -14, L, 28, 14), '#8a5a32', { stroke: '#2a160a', lw: 4, shade: .3, hi: .2, bb: [0, -14, L, 14] }); g.restore(); };
  arm(H * .3, -.3, 190); arm(H * .3, PI + .3, 190); arm(H * .48, PI * .5 - .3, 170);
  const post = pRR(W * .36, H * .08, W * .28, H * .86, 50); fillP(g, post, '#a0703f', { stroke: '#2a160a', lw: 6, shade: .35, hi: .2, bb: [W * .36, 0, W * .64, H] });
  g.save(); g.clip(post); g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = W * .37 + r() * W * .26; g.beginPath(); g.moveTo(x, H * .08); g.bezierCurveTo(x + 8, H * .4, x - 8, H * .7, x + 4, H); g.stroke(); }
  [.22, .62].forEach(y => { g.fillStyle = 'rgba(40,20,5,.35)'; g.fillRect(W * .36, H * y, W * .28, 18); }); g.restore();
  fillP(g, pRR(W * .2, H * .93, W * .6, H * .06, 8), '#5a3a22', { stroke: '#2a160a', lw: 5 }); }); }

// ---------- montagem de planos ----------
export function paintedPlane(parent, w, h, t, pos, { rotY = 0, basic = true, alpha = true, cast = false } = {}) {
  const mat = basic ? new THREE.MeshBasicMaterial({ map: t, transparent: alpha, alphaTest: alpha ? .02 : 0, side: THREE.DoubleSide, depthWrite: !alpha || false })
    : new THREE.MeshToonMaterial({ map: t, transparent: alpha, alphaTest: .5, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.y = rotY; m.castShadow = cast; parent.add(m); return m;
}
