// PERSONAGENS "A ONDA" — desenhados do zero no estilo da referência (vídeos verticais de explicador):
// cabeça = círculo grande com degradê laranja, SEM pescoço (assenta na gola); tronco em caixa arredondada;
// braços e pernas = TUBOS CONTÍNUOS de espessura constante (cotovelo e joelho dobram sem emenda);
// mão de luva; olho = pontinho oval preto com brilho; sobrancelha grossa; boca pequena;
// contorno fino escuro do mesmo tom + LUZ DE RECORTE colorida por dentro da borda do lado da luz; textura de trama no pano.
// Cada personagem é redesenhado num canvas a cada quadro e mostrado num plano que olha para a câmera (2.5D).
import * as THREE from 'three';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => '#' + new THREE.Color(h).getHexString();
const mul = (h, k) => { const c = new THREE.Color(h); return '#' + new THREE.Color(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)).getHexString(); };
const mix = (a, b, t) => { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, t).getHexString(); };
const lerp = (a, b, t) => a + (b - a) * t;
const dirv = (a) => [Math.sin(a), Math.cos(a)];          // 0 = para baixo; + = para a frente (x+)

// proporções em unidades (altura total = 100), medidas nos quadros da referência
const PR0 = { headY: 90.5, r: 11, shY: 79.5, hipY: 47, thigh: 23.5, shin: 22.5, up: 16.5, fore: 15.5, sw: 10.6, hw: 8.4, hipOff: 4.4, legW: 7.6, armW: 4.6, shoeL: 7.5 };
// proporção esguia (C.slim): ~7 cabeças, cabeça menor, tronco estreito, braços até o meio da coxa, pernas compridas
export const PR_SLIM = { headY: 92.6, r: 7.4, shY: 82.5, hipY: 50, thigh: 25.5, shin: 23.5, up: 19.5, fore: 18.5, sw: 8.4, hw: 6.6, hipOff: 3.6, legW: 6.6, armW: 4.0, shoeL: 7.0 };
let PR = PR0;

let hatchC;
function hatch(g) {
  if (!hatchC) { hatchC = document.createElement('canvas'); hatchC.width = hatchC.height = 64; const x = hatchC.getContext('2d');
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2; for (let i = -64; i < 128; i += 7) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); }
    x.strokeStyle = 'rgba(0,0,0,.05)'; x.lineWidth = 1.4; for (let i = -64; i < 128; i += 7) { x.beginPath(); x.moveTo(i + 3, 0); x.lineTo(i + 67, 64); x.stroke(); } }
  return g.createPattern(hatchC, 'repeat');
}

// pinta uma forma fechada: contorno escuro fino → luz de recorte por dentro (lado da luz) → corpo com degradê → trama
function paint(g, path, base, S, { cloth = false, grad = true } = {}) {
  base = typeof base === 'string' ? base : col(base);
  const { u, L, rim } = S;
  g.save(); path(); g.lineJoin = 'round'; g.strokeStyle = mul(base, .72); g.lineWidth = u * .32; g.stroke(); g.restore();
  g.save(); path(); g.clip();
  path(); g.fillStyle = base; g.fill();
  if (grad) { const bb = S.bb; const gr = g.createLinearGradient(bb[0], bb[1], bb[2], bb[3]); gr.addColorStop(0, 'rgba(255,240,215,.16)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,25,30,.22)'); g.fillStyle = gr; g.fill(); }
  if (cloth) { g.fillStyle = hatch(g); g.fill(); }
  g.restore();
}
// tubo (braço/perna/manga): segmentos contínuos com junta redonda
function tube(g, pts, w, base, S, { cloth = false } = {}) {
  base = typeof base === 'string' ? base : col(base);
  const { u, L, rim } = S; const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  path(); g.strokeStyle = mul(base, .72); g.lineWidth = w + u * .32; g.stroke();
  path(); g.strokeStyle = base; g.lineWidth = w; g.stroke();
  g.translate(-L[0] * u * .55, -L[1] * u * .55);
  g.translate(L[0] * u * (.55 + w / u * .22), L[1] * u * (.55 + w / u * .22)); path(); g.strokeStyle = 'rgba(60,20,30,.13)'; g.lineWidth = w * .4; g.stroke();
  if (cloth) { g.translate(-L[0] * u * w / u * .22, -L[1] * u * w / u * .22); path(); g.strokeStyle = hatch(g); g.lineWidth = w - u; g.stroke(); }
  g.restore();
}

// ---------------- rosto ----------------
function drawFace(g, C, f, r, fo, view, S) {
  const ox = fo * r * .5, eS = view === 'side' ? 0 : r * .29 * (1 - fo * .3), eyesX = view === 'side' ? [r * .66] : [ox - eS, ox + eS];
  const eyeY = -r * .02, br = f.brows ?? 'neutral';
  eyesX.forEach((e, i) => { const sgn = view === 'side' ? 1 : (i ? 1 : -1), far = view === '34' && i === 0 ? .85 : 1;
    const ey = f.eyes ?? 'dot';
    if (ey === 'closed') { g.strokeStyle = '#2a1810'; g.lineWidth = r * .07; g.lineCap = 'round'; g.beginPath(); g.arc(e, eyeY - r * .03, r * .11 * far, PI * .15, PI * .85); g.stroke(); }
    else if (ey === 'happy') { g.strokeStyle = '#2a1810'; g.lineWidth = r * .07; g.lineCap = 'round'; g.beginPath(); g.arc(e, eyeY + r * .06, r * .11 * far, PI * 1.15, PI * 1.85); g.stroke(); }
    else if (ey === 'lid' || ey === 'dot') { const ew = r * .095 * far * (view === 'side' ? .72 : 1), eh = r * .075, lid = f.lid ?? C.lid ?? .38, lk = (f.look ?? 0) * r * .03;
      g.save(); g.beginPath(); g.ellipse(e, eyeY, ew, eh, 0, 0, TAU); g.fillStyle = '#fbf7f0'; g.fill(); g.clip();
      g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(e + lk + (view === 'front' ? 0 : r * .02), eyeY + eh * .15, eh * .85, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(e + lk - eh * .2, eyeY - eh * .15, eh * .22, 0, TAU); g.fill();
      g.fillStyle = col(C.skin); g.fillRect(e - ew - 2, eyeY - eh - 2, ew * 2 + 4, eh * 2 * lid + 2); g.restore();
      g.strokeStyle = '#2a1810'; g.lineWidth = r * .045; g.lineCap = 'round'; g.beginPath(); g.moveTo(e - ew * 1.1, eyeY - eh + eh * 2 * lid); g.quadraticCurveTo(e, eyeY - eh + eh * 2 * lid - r * .03, e + ew * 1.1, eyeY - eh + eh * 2 * lid); g.stroke();
      if (C.glasses) { g.fillStyle = 'rgba(240,150,190,.55)'; g.strokeStyle = '#f4d0dc'; g.lineWidth = r * .03; g.beginPath(); g.arc(e, eyeY, r * .13, 0, TAU); g.fill(); g.stroke(); } }
    else { const big = ey === 'wide' ? 1.3 : 1; g.fillStyle = '#1a120e'; g.beginPath(); g.ellipse(e + (f.look ?? 0) * r * .05, eyeY, r * .085 * far * big, r * .115 * big, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(e + r * .03, eyeY - r * .045, r * .03 * big, 0, TAU); g.fill(); }
    // sobrancelha grossa
    let a = 0, dy = 0; if (br === 'angry') a = .45; if (br === 'sad') a = -.35; if (br === 'up') dy = -r * .07; if (br === 'oneup' && i === 1) { dy = -r * .08; a = -.15; }
    g.save(); g.translate(e, eyeY - r * .2 + dy); g.rotate(a * -sgn); g.strokeStyle = col(C.brow ?? 0x2a1a10); g.lineWidth = r * .085; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .12 * far, r * .01); g.quadraticCurveTo(0, -r * .025, r * .12 * far, r * .01); g.stroke(); g.restore(); });
  // nariz mínimo
  g.strokeStyle = mul(C.skin, .72); g.lineWidth = r * .045; g.lineCap = 'round'; g.beginPath();
  if (view === 'front') g.arc(ox - r * .02, eyeY + r * .17, r * .05, PI * .5, PI * 1.5); else if (view === '34') { const nx = ox + r * .14; g.moveTo(nx, eyeY + r * .08); g.quadraticCurveTo(nx + r * .08, eyeY + r * .2, nx - r * .01, eyeY + r * .25); }
  g.stroke();
  // boca
  const mx = view === 'side' ? r * .74 : ox + (view === '34' ? r * .06 : 0), my = r * .42, mo = f.mouth ?? 'line', sz = f.mouthSize ?? 1;
  g.lineCap = 'round';
  if (mo === 'line') { g.strokeStyle = '#3a1810'; g.lineWidth = r * .045; g.beginPath(); if (view === 'side') { g.moveTo(mx - r * .06, my); g.lineTo(mx + r * .12, my - r * .015); } else { g.moveTo(mx - r * .08, my); g.lineTo(mx + r * .08, my); } g.stroke(); }
  else if (mo === 'smile') { g.strokeStyle = '#3a1810'; g.lineWidth = r * .045; g.beginPath(); g.moveTo(mx - r * .12, my - r * .02); g.quadraticCurveTo(mx, my + r * .07, mx + r * .14, my - r * .05); g.stroke(); }
  else if (mo === 'frown') { g.strokeStyle = '#4a1c14'; g.lineWidth = r * .055; g.beginPath(); g.arc(mx, my + r * .1, r * .12, PI * 1.2, PI * 1.8); g.stroke(); }
  else { // 'o' / 'open': boca aberta escura com língua rosa
    const w = r * .13 * sz, h = r * .17 * sz; g.save(); g.beginPath(); g.ellipse(mx, my, w, h, 0, 0, TAU); g.fillStyle = '#5a1420'; g.fill(); g.clip();
    g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(mx, my + h * .75, w * .85, h * .5, 0, 0, TAU); g.fill(); g.restore(); }
  if (f.hurt) { g.fillStyle = 'rgba(120,40,120,.35)'; g.beginPath(); g.arc(eyesX[0], eyeY, r * .2, 0, TAU); g.fill(); g.strokeStyle = '#a0201a'; g.lineWidth = r * .05; g.beginPath(); g.moveTo(mx + r * .08, my + r * .05); g.quadraticCurveTo(mx + r * .12, my + r * .2, mx + r * .1, my + r * .32); g.stroke(); }
}

// ---------------- cabeça + cabelo ----------------
function drawHead(g, C, f, hc, r, view, fd, S) {
  const fo = view === 'front' ? 0 : view === '34' ? .45 : .85, back = view === 'back';
  g.save(); g.translate(hc[0], hc[1]); g.rotate((f.tilt ?? 0) * fd); g.scale(fd, 1);
  const SS = { ...S, L: [S.L[0] * fd, S.L[1]], bb: [-r, -r, r, r] };
  const hair = C.hair, hs = C.hairStyle ?? 'bowl';
  // cabelo de trás (desce até a nuca/ombro em 'mop' e 'long')
  if (hs === 'mop' || hs === 'long') paint(g, () => { g.beginPath(); g.ellipse(-fo * r * .35, r * .15, r * 1.12, r * 1.08, 0, 0, TAU); }, hair, SS);
  // CAPUZ LEVANTADO (o capuz envolve a cabeça; por trás ele desce até os ombros)
  const HOOD = hs === 'hood' ? (C.hood ?? 0x4a4e56) : null;
  if (HOOD) paint(g, () => { g.beginPath(); g.ellipse(-fo * r * .28, -r * .02, r * 1.34, r * 1.4, 0, 0, TAU); g.moveTo(-r * 1.2 - fo * r * .3, r * .5); g.quadraticCurveTo(-fo * r * .3, r * 1.9, r * 1.2 - fo * r * .5, r * .5); }, HOOD, SS);
  // orelhas
  const ear = (x) => paint(g, () => { g.beginPath(); g.ellipse(x, r * .12, r * .17, r * .22, 0, 0, TAU); }, C.skin, SS, { grad: false });
  if (!back && view === 'front') { ear(-r * .98); ear(r * .98); }
  // cabeça: círculo com degradê laranja (luz em cima à esquerda)
  if (view === 'side' || view === '34') { const k = view === 'side' ? 1 : .55;   // nariz saindo do contorno
    paint(g, () => { g.beginPath(); g.moveTo(r * (.9 - .02 * k), -r * .04); g.quadraticCurveTo(r * (1.0 + .2 * k), r * .1, r * (1.0 + .12 * k), r * .22); g.quadraticCurveTo(r * (1.0 + .02 * k), r * .28, r * .9, r * .26); g.closePath(); }, C.skin, SS, { grad: false }); }
  paint(g, () => { g.beginPath(); g.arc(0, 0, r, 0, TAU); }, C.skin, SS, { grad: false });
  if (view === 'side' || view === '34') { const k = view === 'side' ? 1 : .55; g.save(); g.fillStyle = col(C.skin); g.beginPath(); g.moveTo(r * .86, -r * .02); g.quadraticCurveTo(r * (.98 + .18 * k), r * .1, r * (.98 + .1 * k), r * .21); g.quadraticCurveTo(r * .95, r * .26, r * .86, r * .24); g.closePath(); g.fill();
    g.strokeStyle = mul(C.skin, .7); g.lineWidth = r * .03; g.beginPath(); g.moveTo(r * (.96 + .06 * k), r * .22); g.quadraticCurveTo(r * .9, r * .24, r * .88, r * .19); g.stroke(); g.restore(); }
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  { const gr = g.createRadialGradient(-r * .4, -r * .45, r * .1, 0, 0, r * 1.15); gr.addColorStop(0, 'rgba(255,236,170,.32)'); gr.addColorStop(.6, 'rgba(255,200,120,0)'); gr.addColorStop(1, 'rgba(120,40,20,.28)'); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); }
  if (C.stubble) { g.fillStyle = col(C.stubble); g.globalAlpha = .28; g.beginPath(); g.ellipse(fo * r * .3, r * .95, r * 1.05, r * .48, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  if (C.blush && !back) { g.fillStyle = 'rgba(240,90,90,.22)'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(fo * r * .5 + s * r * .45, r * .32, r * .12, r * .07, 0, 0, TAU); g.fill(); }); }
  g.restore();
  // perfil e 3/4: cabelo de trás cobrindo a nuca (até a altura da orelha / pescoço) e orelha por cima
  if ((view === 'side' || view === '34') && hs !== 'bald' && hs !== 'hood') paint(g, () => { const b0 = view === 'side' ? .05 : .45; g.beginPath(); g.arc(0, 0, r * 1.06, PI * (.55 + b0 * .2), PI * 1.55); g.quadraticCurveTo(-r * b0, -r * .2, -r * (b0 * .6 + .05), r * .15); g.quadraticCurveTo(-r * (b0 + .1), r * .55, -r * (.55 + b0 * .2), r * .82); g.closePath(); }, hair, SS);
  if (view === 'side' || view === '34') ear(view === 'side' ? -r * .02 : -r * .62);
  // cabelo da frente
  const cap = (hairline, sideDown) => paint(g, () => { g.beginPath();
      const a0 = PI + .05 - (fo ? .6 * fo : 0), a1 = TAU - .05;
      g.arc(0, 0, r * 1.06, a0, a1);
      g.quadraticCurveTo(r * .95, -r * .05, r * .9 - fo * r * .3, sideDown);
      g.quadraticCurveTo(r * .55 - fo * .2 * r, hairline + r * .1, fo * r * .4, hairline);
      g.quadraticCurveTo(-r * .55 + fo * r * .3, hairline + r * .08, -r * .92 + fo * r * .1, sideDown + fo * r * .45);
      g.closePath(); }, hair, SS);
  if (back) paint(g, () => { g.beginPath(); g.arc(0, -r * .02, r * 1.05, PI * .92, PI * 2.08); g.quadraticCurveTo(0, r * .55, -r * 1.04, r * .12); g.closePath(); }, hair, SS);
  else if (hs === 'bowl') cap(-r * .4, -r * .05);
  else if (hs === 'curly') { const n = 10;
    paint(g, () => { g.beginPath(); const a0 = PI * (1.0 - fo * .3), a1 = PI * 2.0;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, rr = r * 1.1, x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (!i) g.moveTo(x, y); else { const am = a - (a1 - a0) / n / 2; g.quadraticCurveTo(Math.cos(am) * rr * 1.08, Math.sin(am) * rr * 1.08, x, y); } }
      g.quadraticCurveTo(r * 1.0, -r * .25, r * .78 - fo * r * .2, -r * .3);
      for (let i = 0; i <= 5; i++) { const x = r * .7 - i / 5 * r * 1.42 + fo * r * .3, y = -r * .48 + (i % 2) * r * .05; g.quadraticCurveTo(x + r * .13, y + r * .17, x, y); }
      g.quadraticCurveTo(-r * 1.02 + fo * r * .2, -r * .3, -r * 1.05 + fo * r * .25, -r * .02); g.closePath(); }, hair, SS);
    g.save(); g.strokeStyle = mix(hair, '#ffe0b0', .35); g.globalAlpha = .7; g.lineWidth = r * .09; g.lineCap = 'round'; g.beginPath(); g.arc(-r * .05, -r * .08, r * .9, PI * 1.22, PI * 1.5); g.stroke(); g.restore(); }
  else if (hs === 'bun') { cap(-r * .42, -r * .12); paint(g, () => { g.beginPath(); g.arc(-fo * r * .45, -r * 1.02, r * .36, 0, TAU); }, hair, SS); }
  else if (hs === 'mop') {
    const R = (i) => Math.sin(i * 12.9898 + C.seed) * .5 + .5;
    paint(g, () => { g.beginPath();
      // topo com tufos arredondados
      const n = 9; for (let i = 0; i <= n; i++) { const a = PI * (1.02 - fo * .25) + i / n * PI * (.96 + fo * .25), rr = r * (1.1 + R(i) * .08); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (!i) g.moveTo(x, y); else { const am = a - PI * .96 / n / 2; g.quadraticCurveTo(Math.cos(am) * rr * 1.07, Math.sin(am) * rr * 1.07, x, y); } }
      // lateral da frente desce até a bochecha, franja em mechas arredondadas, lateral de trás desce até o queixo
      g.quadraticCurveTo(r * 1.04 - fo * r * .3, -r * .1, r * .74 - fo * r * .25, -r * .4);
      const m = 5; for (let i = 0; i <= m; i++) { const x = r * .62 - i / m * r * 1.28 + fo * r * .35, y = -r * .44 + (i % 2) * r * .06 + R(i + 20) * r * .04; g.quadraticCurveTo(x + r * .14, y + r * .2, x, y); }
      g.quadraticCurveTo(-r * .85 + fo * r * .2, r * .1, -r * .95 + fo * r * .15, r * .55);
      g.quadraticCurveTo(-r * 1.15, r * .2, -r * 1.12, -r * .1); g.closePath(); }, hair, SS);
    g.save(); g.strokeStyle = mix(hair, '#ffffff', .22); g.globalAlpha = .45; g.lineWidth = r * .03; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-r * .55 + i * r * .25 + fo * r * .2, -r * 1.0); g.quadraticCurveTo(-r * .5 + i * r * .25 + fo * r * .2, -r * .75, -r * .6 + i * r * .26 + fo * r * .2, -r * .5); g.stroke(); } g.restore(); }
  else if (hs === 'braids' || hs === 'ponytail') { cap(-r * .5, -r * .1);
    // risca e brilho; tranças (box braids) presas num rabo alto caindo atrás de um lado
    g.save(); g.strokeStyle = mix(hair, '#ffffff', .25); g.globalAlpha = .5; g.lineWidth = r * .03; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-r * .7 + i * r * .28 + fo * r * .2, -r * .55); g.quadraticCurveTo(-r * .5 + i * r * .22, -r * .95, -r * .1 + i * r * .08 - fo * r * .3, -r * 1.06); g.stroke(); } g.restore();
    const tx = -fo * r * .55 - (view === 'front' ? r * .35 : 0), ty = -r * .82;
    paint(g, () => { g.beginPath(); g.ellipse(tx, ty, r * .28, r * .22, 0, 0, TAU); }, mul(hair, .9), SS);
    if (hs === 'braids') { const n = 7; for (let i = 0; i < n; i++) { const sw2 = (i - (n - 1) / 2) * r * .07, L = r * (1.9 + (i % 3) * .15), ph = Math.sin((C.seed || 1) + i) * .1;
        g.save(); g.lineCap = 'round'; g.strokeStyle = mul(hair, .8); g.lineWidth = r * .14; g.beginPath(); g.moveTo(tx + sw2, ty); g.bezierCurveTo(tx - r * .5 + sw2, ty + L * .3, tx - r * .55 + sw2 + ph * r, ty + L * .7, tx - r * .45 + sw2 * 1.6, ty + L); g.stroke();
        g.strokeStyle = mul(hair, 1.25); g.lineWidth = r * .03; g.setLineDash([r * .07, r * .07]); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#e8b840'; g.beginPath(); g.arc(tx - r * .45 + sw2 * 1.6, ty + L, r * .06, 0, TAU); g.fill(); g.restore(); } }
    else paint(g, () => { g.beginPath(); g.moveTo(tx - r * .15, ty); g.quadraticCurveTo(tx - r * .9, ty + r * .5, tx - r * .55, ty + r * 1.5); g.quadraticCurveTo(tx - r * .3, ty + r * .7, tx + r * .15, ty); g.closePath(); }, hair, SS); }
  else if (hs === 'slick') { cap(-r * .62, -r * .2); g.save(); g.strokeStyle = mix(hair, '#ffffff', .3); g.globalAlpha = .45; g.lineWidth = r * .035; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(r * .55 - i * r * .12 + fo * r * .1, -r * .62); g.quadraticCurveTo(r * .1 - i * r * .15, -r * 1.0, -r * .7 - i * r * .05, -r * .75 + i * r * .06); g.stroke(); } g.restore(); }
  else if (hs === 'helmet') { const hc2 = C.helmet ?? 0xd8d8dc;
    paint(g, () => { g.beginPath(); g.arc(0, -r * .02, r * 1.2, PI * .95 - fo * .4, PI * 2.05); g.quadraticCurveTo(r * 1.15 - fo * r * .5, r * .55, r * .85 - fo * r * .55, r * .5); g.lineTo(r * .78 - fo * r * .5, -r * .3); g.quadraticCurveTo(fo * r * .2, -r * .62, -r * .78 + fo * r * .2, -r * .3); g.lineTo(-r * .86 + fo * r * .25, r * .5); g.quadraticCurveTo(-r * 1.18, r * .5, -r * 1.2, -r * .02); g.closePath(); }, hc2, SS);
    g.save(); g.fillStyle = 'rgba(20,24,30,.85)'; g.beginPath(); g.ellipse(fo * r * .25, -r * .68, r * .95 - fo * r * .2, r * .2, 0, PI, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = r * .04; g.beginPath(); g.arc(-r * .3, -r * .1, r * 1.05, PI * 1.2, PI * 1.45); g.stroke();
    g.fillStyle = col(C.helmet2 ?? 0xd03030); g.fillRect(-r * .1 + fo * r * .2, -r * 1.2, r * .2, r * .45); g.strokeStyle = '#1a1a1a'; g.lineWidth = r * .05; g.beginPath(); g.moveTo(-r * .8 + fo * r * .25, r * .45); g.quadraticCurveTo(fo * r * .3, r * 1.15, r * .8 - fo * r * .5, r * .45); g.stroke(); g.restore(); }
  else if (hs === 'bald') { if (!back) [-1, 1].forEach(s => { if (view !== 'front' && s > 0) return; paint(g, () => { g.beginPath(); g.ellipse(s * r * .88 + (view === 'front' ? 0 : r * .2), -r * .05, r * .18, r * .3, s * .2, 0, TAU); }, hair, SS); });
    g.save(); g.globalAlpha = .35; g.fillStyle = '#fff2d0'; g.beginPath(); g.ellipse(-r * .35, -r * .62, r * .3, r * .12, -.3, 0, TAU); g.fill(); g.restore(); }
  if (HOOD) { // borda do capuz em volta do rosto (por cima da testa e das laterais) + rosto na sombra (arqueiro)
    if (C.faceShadow && !back) { g.save(); g.beginPath(); g.arc(0, 0, r * 1.0, 0, TAU); g.clip(); const gr = g.createRadialGradient(fo * r * .2, r * .1, r * .1, 0, 0, r * 1.05); gr.addColorStop(0, '#2a2022'); gr.addColorStop(1, '#0e0a0c'); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
    if (back) paint(g, () => { g.beginPath(); g.ellipse(0, 0, r * 1.36, r * 1.42, 0, 0, TAU); }, HOOD, SS);
    else paint(g, () => { g.beginPath(); const a0 = PI * (.82 - fo * .25), a1 = PI * (2.18 - fo * .05); g.arc(fo * r * .12, -r * .02, r * 1.36, a0, a1); g.arc(fo * r * .22, r * .06, r * 1.0, a1 - .05, a0 + .05, true); g.closePath(); }, HOOD, SS);
    if (!back) { g.save(); g.strokeStyle = mul(HOOD, .62); g.lineWidth = r * .07; g.beginPath(); g.arc(fo * r * .22, r * .06, r * 1.02, PI * (.86 - fo * .25), PI * (2.14 - fo * .05)); g.stroke(); g.restore(); } }
  if (!back && !(HOOD && C.faceShadow)) drawFace(g, C, f, r, fo, view, SS);
  g.restore();
}

// ---------------- personagem ----------------
// p (pose, radianos, 0 = para baixo, + = para a frente): lsh/rsh, lel/rel (relativo), lhip/rhip, lkn/rkn (relativo), lean, hy, tilt, lhand/rhand: 'open' | 'fist'
// ATENÇÃO: lkn/rkn POSITIVO dobra a canela pra trás (joelho humano). Negativo = joelho ao contrário (parece perna quebrada): nunca usar.
export function makeToon(o = {}) {
  const C = { seed: Math.random() * 10, skin: 0xf0a25c, shirt: 0xe0a63a, pants: 0x34466e, shoes: 0xf0ece4, hair: 0x2e1e16, height: 1.75, ...o };
  const CW = 1300, CH = 1740, FEET = 1620, HPX = 1300;
  const canvas = document.createElement('canvas'); canvas.width = CW; canvas.height = CH; const g = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: false, alphaTest: .5, side: THREE.DoubleSide });
  const k = C.height / HPX;                       // metros por pixel
  const grp = new THREE.Group(), pivot = new THREE.Group(); grp.add(pivot);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(CW * k, CH * k), mat); plane.position.set(0, (CH / 2 - (CH - FEET)) * k, 0); plane.castShadow = true; pivot.add(plane);
  const T = { g: grp, C, canvas, tex, mat, plane, pose: {}, face: {}, view: 'front', fd: 1, J: {}, k, isToon: true, seated: !!C.seated };
  T.setPose = (p) => { T.pose = p; }; T.setFace = (f) => { T.face = f; };
  // desenha para a câmera atual: escolhe a vista pela direção para onde ele olha (g.rotation.y) e a posição da câmera
  T.draw = (camera, rimCol = null, light = [1, .6], LT = null) => {
    if (!grp.visible) return;
    grp.updateMatrixWorld(true); const wp = new THREE.Vector3(); grp.getWorldPosition(wp);
    const camAng = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z), diff = Math.atan2(Math.sin(grp.rotation.y - camAng), Math.cos(grp.rotation.y - camAng)), ad = Math.abs(diff);
    const view = ad < .4 ? 'front' : ad < 1.15 ? '34' : ad < 2.0 ? 'side' : 'back';
    // de que lado da tela ele olha: frente projetada no vetor "direita" da câmera
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), fwd = new THREE.Vector3(Math.sin(grp.rotation.y), 0, Math.cos(grp.rotation.y));
    const fd = view === 'front' ? 1 : (fwd.dot(right) >= 0 ? 1 : -1);
    T.view = view; T.fd = fd;
    pivot.rotation.order = 'YXZ'; pivot.rotation.y = camAng - grp.rotation.y;
    // câmera alta (vista de cima): inclina o plano pra ela, pra ninguém virar papel fino achatado (pé continua no chão)
    { const hd = Math.hypot(camera.position.x - wp.x, camera.position.z - wp.z), el = Math.atan2(camera.position.y - (wp.y + C.height * .5), hd); pivot.rotation.x = el > .35 ? -(el - .35) * .9 : 0; }
    // luz vem do alto à esquerda da tela (L = deslocamento da borda iluminada, em unidades, com sinal na tela)
    // fora da tela ou muito pequeno: não gasta desenho (o render da cidade inteira fica viável)
    { const fpt = wp.clone().project(camera), hpt = wp.clone().add(new THREE.Vector3(0, C.height, 0)).project(camera);
      const off = (Math.min(fpt.x, hpt.x) > 1.15 || Math.max(fpt.x, hpt.x) < -1.15 || Math.min(fpt.y, hpt.y) > 1.15 || Math.max(fpt.y, hpt.y) < -1.15 || fpt.z > 1 || hpt.z > 1);
      T.screenH = Math.abs(hpt.y - fpt.y) * 960; plane.visible = !off; if (off) return; }
    if (LT && LT.pos) { const h = wp.clone().add(new THREE.Vector3(0, C.height * .85, 0)), a = h.clone().project(camera), b = LT.pos.clone().project(camera);
      let dx = b.x - a.x, dy = -(b.y - a.y); const n = Math.hypot(dx, dy) || 1; light = [dx / n, dy / n]; }
    drawBody(g, T, view, fd, rimCol, light);
    if (LT && T.screenH > 90) lightPass(T, light, LT);
    tex.needsUpdate = true;
  };
  // posição de mundo de um ponto (px do canvas)
  T.world = (px, py) => { plane.updateMatrixWorld(true); return plane.localToWorld(new THREE.Vector3((px - CW / 2) * k, (CH / 2 - py) * k, 0)); };
  T.joint = (name) => { const j = T.J[name]; return j ? T.world(j[0], j[1]) : T.world(CW / 2, FEET - HPX * .89); };
  T.dims = { CW, CH, FEET, HPX };
  return T;
}

// luz da cena sobre o personagem inteiro: lado da luz mais claro, lado oposto na sombra (só dentro do desenho),
// e um brilho quente/colorido só na borda virada para a luz (silhueta deslocada), com halo suave por fora
let scA, scB;
function lightPass(T, light, LT) {
  const { canvas: c } = T, g = c.getContext('2d'), w = c.width, h = c.height, u = T.dims.HPX / 100;
  const [lx, ly] = light, col1 = LT.col ?? '#ffd08a', shade = LT.shade ?? 'rgba(40,18,48,.42)';
  g.save(); g.globalCompositeOperation = 'source-atop';
  // degradê: do centro da figura para o lado da luz
  const cx = w / 2, cy = T.dims.FEET - T.dims.HPX * .55, R = T.dims.HPX * .55;
  const gr = g.createLinearGradient(cx - lx * R, cy - ly * R, cx + lx * R, cy + ly * R); gr.addColorStop(0, shade); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,230,190,.10)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
  // borda iluminada: silhueta menos a silhueta deslocada para o lado da sombra
  scA ||= document.createElement('canvas'); scB ||= document.createElement('canvas'); [scA, scB].forEach(x => { if (x.width !== w) { x.width = w; x.height = h; } });
  const a = scA.getContext('2d'), d = (LT.rim ?? 1.3) * u;
  a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, w, h); a.drawImage(c, 0, 0);
  a.globalCompositeOperation = 'destination-out'; a.drawImage(c, -lx * d, -ly * d);
  a.globalCompositeOperation = 'source-in'; a.fillStyle = col1; a.fillRect(0, 0, w, h);
  const b = scB.getContext('2d'); b.clearRect(0, 0, w, h); b.filter = `blur(${u * .35}px)`; b.drawImage(scA, 0, 0); b.filter = 'none';
  g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = LT.rimA ?? .95; g.drawImage(scB, 0, 0); g.restore();
  // halo por fora, bem suave
  g.save(); g.globalCompositeOperation = 'destination-over'; g.filter = `blur(${u * 1.2}px)`; g.globalAlpha = LT.halo ?? .35; g.drawImage(scA, lx * u * .4, ly * u * .4); g.filter = 'none'; g.restore();
}
function drawBody(g, T, view, fd, rimCol, light) {
  PR = T.C.slim ? PR_SLIM : PR0;
  const { C, pose: p, face: f } = T, { CW, CH, FEET, HPX } = T.dims;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH);
  // queda/deitado SEM virar papel fino: o desenho gira no plano da tela (sempre de frente pra câmera), pivô no quadril, e desce até o chão
  if (T.roll) { const u0 = HPX / 100, px = CW / 2, py = FEET - 47 * u0, drop = Math.min(1, Math.abs(T.roll) / (PI / 2)) * 39 * u0; g.translate(px, py + drop); g.rotate(T.roll); g.translate(-px, -py); }
  const u = HPX / 100, x0 = CW / 2, y0 = FEET;
  const X = (v) => x0 + v * u, Y = (v) => y0 - v * u;
  const S = { u, L: [-light[0] * .9, -light[1] * .9], rim: rimCol ? col(rimCol) : null };
  const side = view === 'side' || view === '34', fsc = view === '34' ? .8 : view === 'side' ? .55 : 1;
  const hy = p.hy ?? 0, lean = (p.lean ?? 0) * fd;
  const hip = [X(lean * .15), Y(PR.hipY + hy)], sh = [X(lean), Y(PR.shY + hy)];
  const sw = PR.sw * fsc, hw = PR.hw * fsc;
  // ângulos: em 3/4 e perfil o "+" é para a frente (lado para onde ele olha); de frente, abre para fora
  const ang = (a, sg) => view === 'front' || view === 'back' ? sg * (.06 + (Math.abs(a) > 1.2 ? Math.abs(a) : Math.abs(a) * .32)) * (view === 'back' ? -1 : 1) : a * fd;
  const limb = (o, a1, a2, l1, l2) => { const d1 = dirv(a1), e = [o[0] + d1[0] * l1 * u, o[1] + d1[1] * l1 * u]; const d2 = dirv(a1 + a2), w = [e[0] + d2[0] * l2 * u, e[1] + d2[1] * l2 * u]; return [o, e, w]; };
  const near = fd > 0 ? 'r' : 'l', far = fd > 0 ? 'l' : 'r';    // em 3/4, o braço/perna "de trás" fica atrás do tronco
  const sideOff = (s) => s === 'l' ? -1 : 1;
  // pernas
  const leg = (s) => { const sg = sideOff(s), o = [hip[0] + (side ? sg * fd * PR.hipOff * .45 : sg * PR.hipOff) * u, hip[1]];
    const h0 = p[s + 'hip'] ?? 0;
    if (!side) { // de frente/costas: coxa para a frente encurta (escorço) em vez de abrir para o lado
      const fl = Math.max(.25, Math.abs(Math.cos(h0))), a = sg * (.04 + Math.min(.25, Math.abs(h0) * .08)), kn = -sg * (p[s + 'kn'] ?? 0) * .08;
      return limb(o, a, kn, PR.thigh * fl, PR.shin); }
    const a = ang(h0, sg), kn = -(p[s + 'kn'] ?? 0) * fd;
    return limb(o, a, kn, PR.thigh, PR.shin); };
  const drawLeg = (s) => { const pts = leg(s), w = pts[2];
    tube(g, pts, PR.legW * u, C.pants, S, { cloth: true });
    { const [a1, k1, f1] = pts, side2 = (q0, q1, off) => { const dx = q1[0] - q0[0], dy = q1[1] - q0[1], L = Math.hypot(dx, dy) || 1; return [[q0[0] - dy / L * off, q0[1] + dx / L * off], [q1[0] - dy / L * off, q1[1] + dx / L * off]]; };
      g.save(); g.lineCap = 'round';
      if (C.jeans) { g.strokeStyle = 'rgba(230,150,60,.55)'; g.setLineDash([u * .5, u * .45]); g.lineWidth = u * .18; [[a1, k1], [k1, f1]].forEach(([q0, q1]) => { const [m0, m1] = side2(q0, q1, PR.legW * u * .32); g.beginPath(); g.moveTo(...m0); g.lineTo(...m1); g.stroke(); }); g.setLineDash([]); }
      g.strokeStyle = mul(C.pants, .7); g.lineWidth = u * .22; [[a1, k1], [k1, f1]].forEach(([q0, q1]) => { const [m0, m1] = side2(q0, q1, -PR.legW * u * .18); g.beginPath(); g.moveTo(...m0); g.lineTo(...m1); g.stroke(); });
      // dobras atrás do joelho e barra dobrada
      g.strokeStyle = mul(C.pants, .62); g.lineWidth = u * .3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(k1[0] + i * u * .9, k1[1] + u * 1.2, u * 1.3, PI * 1.15, PI * 1.85); g.stroke(); }
      const dx = f1[0] - k1[0], dy = f1[1] - k1[1], L = Math.hypot(dx, dy) || 1, bx = f1[0] - dx / L * u * 1.6, by = f1[1] - dy / L * u * 1.6;
      g.strokeStyle = mix(C.pants, '#ffffff', .18); g.lineWidth = PR.legW * u * .98; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + dx / L * u * 1.0, by + dy / L * u * 1.0); g.stroke();
      g.strokeStyle = mul(C.pants, .6); g.lineWidth = u * .2; g.beginPath(); g.moveTo(bx - dy / L * PR.legW * u * .5, by + dx / L * PR.legW * u * .5); g.lineTo(bx + dy / L * PR.legW * u * .5, by - dx / L * PR.legW * u * .5); g.stroke(); g.restore(); }
    // tênis: arredondado, aponta para a frente (perfil/3/4) ou para baixo (frente)
    const sl = PR.shoeL * u * 1.25, sh2 = 4.2 * u, fx = side ? fd : 0;
    paint(g, () => { g.beginPath(); if (side) g.roundRect(w[0] - sl * .3 * (fd > 0 ? 1 : 2.33) , w[1] - sh2 * .45, sl, sh2, sh2 * .5); else g.ellipse(w[0], w[1] + sh2 * .1, 5.2 * u, sh2 * .62, 0, 0, TAU); }, C.shoes, { ...S, bb: [w[0] - sl, w[1] - sh2, w[0] + sl, w[1] + sh2] });
    g.fillStyle = mul(C.shoes, .55); g.fillRect(w[0] - (side ? sl * .3 : 5 * u), w[1] + sh2 * .36, side ? sl * .95 : 10 * u, u * .9);
    { g.save(); const sx = side ? w[0] - sl * .3 * (fd > 0 ? 1 : 2.33) : w[0] - 5 * u, sw2 = side ? sl : 10.4 * u; g.fillStyle = C.sole ? col(C.sole) : '#f6f2ea'; g.fillRect(sx + u * .2, w[1] + sh2 * .18, sw2 - u * .4, u * .75);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = u * .12; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(sx + u * .5 + i * sw2 / 6, w[1] + sh2 * .2); g.lineTo(sx + u * .5 + i * sw2 / 6, w[1] + sh2 * .36); g.stroke(); }
      const lx = side ? w[0] + fd * sl * .05 : w[0], ly = w[1] - sh2 * .22; g.strokeStyle = C.laces ? col(C.laces) : '#ffffff'; g.lineWidth = u * .25; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(lx - u * .9, ly + i * u * .6); g.lineTo(lx + u * .9, ly + i * u * .6 + u * .35); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(side ? w[0] + fd * sl * .45 : w[0] - u * 2, w[1] - sh2 * .15, u * 1.1, u * .5, 0, 0, TAU); g.fill(); g.restore(); }
    T.J[s + 'knee'] = pts[1]; T.J[s + 'foot'] = w; };
  // braços
  const arm = (s) => { const sg = sideOff(s), o = [sh[0] + (side ? sg * fd * (sw - 4) * .6 : sg * (sw - 2.4)) * u, sh[1] + 2.6 * u];
    const a = ang(p[s + 'sh'] ?? 0, sg), e0 = p[s + 'el'] ?? 0, el = side ? e0 * fd : (Math.abs(p[s + 'sh'] ?? 0) > 1.2 ? sg * Math.abs(e0) : sg * Math.abs(e0) * .3);
    const tgt = GRIP && GRIP[s];
    if (tgt) { const l1 = PR.up * u, l2 = PR.fore * u; let dx = tgt[0] - o[0], dy = tgt[1] - o[1], dd = Math.hypot(dx, dy); const mx = (l1 + l2) * .995; if (dd > mx) { dx *= mx / dd; dy *= mx / dd; dd = mx; }
      const base = Math.atan2(dy, dx), k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd))));
      const cand = [base + k, base - k].map(b => [o[0] + Math.cos(b) * l1, o[1] + Math.sin(b) * l1]);
      // cotovelo: de frente aponta para fora; de lado aponta para trás/baixo
      const score = (e) => side ? -(e[0] - o[0]) * fd + (e[1] - o[1]) * .2 : (e[0] - x0) * sg;
      const e = score(cand[0]) > score(cand[1]) ? cand[0] : cand[1];
      return [o, e, [o[0] + dx, o[1] + dy]]; }
    return limb(o, a, el, PR.up, PR.fore); };
  const drawArm = (s) => { const pts = arm(s), [o, e, w] = pts;
    const sleeve = C.jacket ?? C.sleeve ?? C.shirt;
    if (C.longSleeve || C.jacket) { tube(g, pts, PR.armW * u, sleeve, S, { cloth: true });
      const dx = w[0] - e[0], dy = w[1] - e[1], L = Math.hypot(dx, dy) || 1, c0 = [w[0] - dx / L * u * 2.2, w[1] - dy / L * u * 2.2];
      g.save(); g.lineCap = 'butt'; g.strokeStyle = mul(sleeve, .86); g.lineWidth = PR.armW * u * 1.02; g.beginPath(); g.moveTo(...c0); g.lineTo(w[0] - dx / L * u * .3, w[1] - dy / L * u * .3); g.stroke();
      g.strokeStyle = mul(sleeve, .7); g.lineWidth = u * .14; for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, px = c0[0] + dx / L * u * 1.9 * 0, py = 0; const ox = -dy / L * PR.armW * u * (t - .5), oy = dx / L * PR.armW * u * (t - .5); g.beginPath(); g.moveTo(c0[0] + ox, c0[1] + oy); g.lineTo(c0[0] + ox + dx / L * u * 1.9, c0[1] + oy + dy / L * u * 1.9); g.stroke(); }
      // dobras do cotovelo
      g.strokeStyle = mul(sleeve, .72); g.lineWidth = u * .25; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(e[0], e[1] + (i - .5) * u * 1.1, u * 1.4, PI * .15, PI * .65); g.stroke(); } g.restore(); }
    else { tube(g, pts, PR.armW * u * .82, C.skin, S); const m = [o[0] + (e[0] - o[0]) * .55, o[1] + (e[1] - o[1]) * .55]; tube(g, [o, m], PR.armW * u * 1.12, sleeve, S, { cloth: true }); }
    // mão de luva: palma + polegar; punho fechado = bola com nós
    const d = Math.atan2(w[0] - e[0], w[1] - e[1]), hd = GRIP && GRIP[s] ? (T.prop ? 'fist' : 'open') : (p[s + 'hand'] ?? 'open'), hr = 3.0 * u, hc = [w[0] + Math.sin(d) * hr * .8, w[1] + Math.cos(d) * hr * .8];
    const SS = { ...S, bb: [hc[0] - hr, hc[1] - hr, hc[0] + hr, hc[1] + hr] };
    const pr2 = T.prop;
    if (pr2 && pr2.kind === 'taco' && (pr2.hand ?? 'r') === s) { const a2 = d + (pr2.ang ?? 0) * (side ? fd : 1), L2 = 30 * u, tx = hc[0] + Math.sin(a2) * L2, ty = hc[1] + Math.cos(a2) * L2, bx0 = hc[0] - Math.sin(a2) * 3 * u, by0 = hc[1] - Math.cos(a2) * 3 * u;
      g.save(); g.lineCap = 'round'; g.strokeStyle = '#3a2210'; g.lineWidth = 3.6 * u; g.beginPath(); g.moveTo(bx0, by0); g.lineTo(tx, ty); g.stroke();
      const gr = g.createLinearGradient(bx0, by0, tx, ty); gr.addColorStop(0, '#6a4020'); gr.addColorStop(.35, '#a8743e'); gr.addColorStop(1, '#c88a4a'); g.strokeStyle = gr; g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(bx0, by0); g.lineTo(tx, ty); g.stroke();
      g.lineWidth = 3.4 * u; g.strokeStyle = '#b07a42'; g.beginPath(); g.moveTo(hc[0] + Math.sin(a2) * L2 * .6, hc[1] + Math.cos(a2) * L2 * .6); g.lineTo(tx, ty); g.stroke();
      g.strokeStyle = 'rgba(255,230,190,.35)'; g.lineWidth = .5 * u; g.beginPath(); g.moveTo(hc[0] + Math.sin(a2) * 6 * u - Math.cos(a2) * u, hc[1] + Math.cos(a2) * 6 * u + Math.sin(a2) * u); g.lineTo(tx - Math.cos(a2) * u, ty + Math.sin(a2) * u); g.stroke();
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 3.0 * u; g.beginPath(); g.moveTo(bx0, by0); g.lineTo(hc[0] + Math.sin(a2) * 2 * u, hc[1] + Math.cos(a2) * 2 * u); g.stroke(); g.restore();
      T.J.tacoTip = [tx, ty]; }
    if (hd === 'fist') { paint(g, () => { g.beginPath(); g.arc(hc[0], hc[1], hr * 1.05, 0, TAU); }, C.skin, SS);
      g.strokeStyle = mul(C.skin, .62); g.lineWidth = u * .35; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(hc[0] + Math.sin(d) * hr * .55 + Math.cos(d) * i * hr * .45, hc[1] + Math.cos(d) * hr * .55 - Math.sin(d) * i * hr * .45, hr * .22, 0, TAU); g.stroke(); } }
    else { paint(g, () => { g.beginPath(); g.save(); g.translate(hc[0], hc[1]); g.rotate(-d); g.roundRect(-hr * .78, -hr * .9, hr * 1.56, hr * 2.1, hr * .7); g.restore(); }, C.skin, SS);
      paint(g, () => { g.beginPath(); g.save(); g.translate(hc[0], hc[1]); g.rotate(-d); g.ellipse(hr * .8 * (s === 'l' ? -1 : 1) * (side ? -fd : 1), -hr * .2, hr * .3, hr * .55, .3 * (s === 'l' ? 1 : -1), 0, TAU); g.restore(); }, C.skin, SS); }
    T.J[s + 'sh'] = o; T.J[s + 'el'] = e; T.J[s + 'wr'] = w; T.J[s + 'tip'] = [hc[0] + Math.sin(d) * hr, hc[1] + Math.cos(d) * hr]; };
  // tronco: caixa arredondada (da gola ao quadril)
  const drawTorso = () => { const tl = [sh[0] - sw * u, sh[1] - 1 * u], tr = [sh[0] + sw * u, sh[1] - 1 * u], br = [hip[0] + hw * u, hip[1] + 3 * u], bl = [hip[0] - hw * u, hip[1] + 3 * u];
    const path = () => { const R = 4.2 * u; g.beginPath(); g.moveTo(tl[0] + R, tl[1]); g.arcTo(tr[0], tr[1], br[0], br[1], R); g.arcTo(br[0], br[1], bl[0], bl[1], 2 * u); g.arcTo(bl[0], bl[1], tl[0], tl[1], 2 * u); g.arcTo(tl[0], tl[1], tr[0], tr[1], R); g.closePath(); };
    paint(g, path, C.shirt, { ...S, bb: [tl[0], tl[1], br[0], br[1]] }, { cloth: true });
    g.save(); path(); g.clip();
    if (C.hem !== false) { g.fillStyle = mul(C.shirt, .86); g.fillRect(bl[0] - u, bl[1] - 3.2 * u, (br[0] - bl[0]) + 2 * u, 3.4 * u); g.strokeStyle = mul(C.shirt, .7); g.lineWidth = u * .14; for (let x = bl[0]; x < br[0]; x += u * .9) { g.beginPath(); g.moveTo(x, bl[1] - 3.1 * u); g.lineTo(x, bl[1]); g.stroke(); } }
    g.strokeStyle = mul(C.shirt, .74); g.lineWidth = u * .22; [-1, 1].forEach(sd => { if (side && sd !== -fd) return; g.beginPath(); g.moveTo(sh[0] + sd * (sw - 3.5) * u, sh[1] - .5 * u); g.quadraticCurveTo(sh[0] + sd * (sw - 2) * u, sh[1] + 4 * u, sh[0] + sd * (sw - 1.2) * u, sh[1] + 8 * u); g.stroke(); });
    // dobras do tecido na cintura
    g.strokeStyle = mul(C.shirt, .78); g.lineWidth = u * .25; [[-3, 0], [2, 1.5]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(hip[0] + dx * u - 2 * u, hip[1] - 6 * u + dy * u); g.quadraticCurveTo(hip[0] + dx * u, hip[1] - 4.5 * u + dy * u, hip[0] + dx * u + 2.5 * u, hip[1] - 6.5 * u + dy * u); g.stroke(); });
    if (C.logo && view !== 'back') { const lx = sh[0] + (side ? fd * 2 : -4.5) * u, ly = sh[1] + 7 * u; g.fillStyle = col(C.logo); g.beginPath(); g.arc(lx, ly, 1.6 * u, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = u * .25; g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * 9, rr = .15 * u + i / 20 * 1.1 * u; i ? g.lineTo(lx + Math.cos(a) * rr, ly + Math.sin(a) * rr) : g.moveTo(lx + Math.cos(a) * rr, ly + Math.sin(a) * rr); } g.stroke(); }
    if (C.buttons && view !== 'back') { for (let i = 0; i < 5; i++) { const bx = sh[0] + (side ? fd * 3 : 0) * u, by = sh[1] + 3 * u + i * 5 * u; g.fillStyle = col(C.buttons); g.beginPath(); g.arc(bx, by, .8 * u, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(bx - .3 * u, by - .1 * u, .6 * u, .2 * u); } }
    g.restore();
    if (C.apron && view !== 'back') { const ax = hip[0] + (side ? fd * 2 * u : 0), aw = (side ? 6 : 8.5) * u; paint(g, () => { g.beginPath(); g.roundRect(ax - aw, hip[1] - 9 * u, aw * 2, 24 * u, 1.5 * u); }, C.apron, { ...S, bb: [ax - aw, hip[1] - 9 * u, ax + aw, hip[1] + 15 * u] }, { cloth: true });
      g.fillStyle = mul(C.apron, .85); g.fillRect(ax - aw * .6, hip[1] + 1 * u, aw * 1.2, 5 * u); g.strokeStyle = 'rgba(255,255,255,.4)'; g.setLineDash([u * .5, u * .4]); g.lineWidth = u * .15; g.strokeRect(ax - aw * .55, hip[1] + 1.4 * u, aw * 1.1, 4.2 * u); g.setLineDash([]);
      g.strokeStyle = col(C.apron); g.lineWidth = u * .6; g.beginPath(); g.moveTo(ax - aw, hip[1] - 9 * u); g.lineTo(sh[0] - 4 * u, sh[1] + 1 * u); g.moveTo(ax + aw, hip[1] - 9 * u); g.lineTo(sh[0] + 4 * u, sh[1] + 1 * u); g.stroke(); }
    if (C.chain && view !== 'back') { g.strokeStyle = '#e8c050'; g.lineWidth = u * .35; g.setLineDash([u * .5, u * .25]); g.beginPath(); g.arc(sh[0] + (side ? fd * 1.5 * u : 0), sh[1] - 2 * u, 5 * u * fsc, PI * .2, PI * .8); g.stroke(); g.setLineDash([]); }
    if (C.skirt) paint(g, () => { g.beginPath(); g.moveTo(hip[0] - hw * u, hip[1] - 2 * u); g.lineTo(hip[0] + hw * u, hip[1] - 2 * u); g.lineTo(hip[0] + (hw + 3) * u, hip[1] + 21 * u); g.lineTo(hip[0] - (hw + 3) * u, hip[1] + 21 * u); g.closePath(); }, C.skirt, { ...S, bb: [hip[0] - hw * u, hip[1], hip[0] + hw * u, hip[1] + 21 * u] }, { cloth: true });
    // gola (sem pescoço: a cabeça assenta nela) + sombra do queixo
    tube(g, [[sh[0] + (side ? fd * .8 * u : 0), sh[1] - 4 * u], [sh[0] + (side ? fd * .8 * u : 0), sh[1] + .5 * u]], 4.6 * u, C.skin, S);
    if (view !== 'back') { g.fillStyle = mul(C.shirt, .72); g.beginPath(); g.ellipse(sh[0] + (side ? fd * 2 * u : 0), sh[1] + .2 * u, 5.2 * u * fsc, 1.9 * u, 0, 0, TAU); g.fill(); }
    if (C.belt) { g.fillStyle = col(C.belt); g.fillRect(hip[0] - hw * u, hip[1] - .5 * u, hw * 2 * u, 2 * u); }
    if (C.jacket) { const J = C.jacket, open = view === 'back' ? 0 : (side ? 2.2 : 3.2);
      [-1, 1].forEach(sd => { if (side && sd === fd) { paint(g, () => { g.beginPath(); g.moveTo(sh[0] - fd * sw * u, sh[1] - 1 * u); g.lineTo(sh[0] + fd * (sw - open - 1.5) * u, sh[1] - 1 * u); g.lineTo(hip[0] + fd * (hw - open - 1) * u, hip[1] + 4 * u); g.lineTo(hip[0] - fd * hw * u, hip[1] + 4 * u); g.closePath(); }, J, { ...S, bb: [sh[0] - sw * u, sh[1], hip[0] + hw * u, hip[1] + 4 * u] }, { cloth: true }); return; } if (side) return;
        paint(g, () => { g.beginPath(); g.moveTo(sh[0] + sd * sw * u, sh[1] - 1 * u); g.lineTo(sh[0] + sd * open * u, sh[1] - 1 * u); g.lineTo(hip[0] + sd * (open + .5) * u, hip[1] + 4 * u); g.lineTo(hip[0] + sd * (hw + .6) * u, hip[1] + 4 * u); g.closePath(); }, J, { ...S, bb: [sh[0] - sw * u, sh[1], hip[0] + hw * u, hip[1] + 4 * u] }, { cloth: true }); });
      if (view !== 'back') { g.save(); g.fillStyle = mul(J, .8); [-1, 1].forEach(sd => { if (side && sd !== fd) return; g.beginPath(); g.moveTo(sh[0] + sd * (open + .2) * u, sh[1] - 1 * u); g.lineTo(sh[0] + sd * (open + 3.2) * u, sh[1] - 1.4 * u); g.lineTo(sh[0] + sd * (open + 1.2) * u, sh[1] + 7 * u); g.closePath(); g.fill(); });
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = u * .2; g.setLineDash([u * .5, u * .4]); [-1, 1].forEach(sd => { if (side && sd !== fd) return; g.beginPath(); g.moveTo(sh[0] + sd * (open + .6) * u, sh[1] + 1 * u); g.lineTo(hip[0] + sd * (open + 1) * u, hip[1] + 3 * u); g.stroke(); }); g.setLineDash([]);
        g.fillStyle = '#c8c8cc'; [-1, 1].forEach(sd => { if (side && sd !== fd) return; g.fillRect(hip[0] + sd * (open + 2.5) * u - .7 * u, hip[1] - 6 * u, 1.4 * u, 2.4 * u); }); g.restore(); } }
    if (C.hood && view !== 'back') { g.save(); g.strokeStyle = mul(C.shirt, .7); g.lineWidth = 2.2 * u; g.beginPath(); g.ellipse(sh[0] + (side ? fd * 1.5 * u : 0), sh[1] - .4 * u, 6.2 * u * fsc, 2.4 * u, 0, PI * .05, PI * .95); g.stroke();
      g.strokeStyle = '#f0ece0'; g.lineWidth = u * .35; [-1.6, 1.6].forEach(dx => { if (side && dx * fd < 0) return; g.beginPath(); g.moveTo(sh[0] + dx * u + (side ? fd * 1.5 * u : 0), sh[1] + 1 * u); g.lineTo(sh[0] + dx * 1.1 * u + (side ? fd * 1.5 * u : 0), sh[1] + 7 * u); g.stroke(); }); g.restore(); }
    if (C.bag && !side && view !== 'back') { g.save(); g.strokeStyle = '#1a1a1e'; g.lineWidth = 1.6 * u; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sh[0] + sd * (sw - 2.5) * u, sh[1] - 1 * u); g.quadraticCurveTo(sh[0] + sd * (sw - 1) * u, sh[1] + 8 * u, sh[0] + sd * (sw - 2) * u, sh[1] + 16 * u); g.stroke(); }); g.restore(); } };
  // OBJETO SEGURO (desenhado no mesmo desenho do personagem; as mãos são levadas até as alças por IK)
  let GRIP = null, drawProp = null;
  const pr = T.prop;
  if (pr && pr.kind === 'crate') {
    const W = (side ? (view === 'side' ? 16 : 24) : 31) * u, Hh = 15 * u, cx = hip[0] + (side ? fd * (view === 'side' ? 12 : 9) : 0) * u + (pr.dx ?? 0) * u, cy = Y(58 + hy + (pr.dy ?? 0));
    GRIP = side ? { [near]: [cx + fd * W * .38, cy + Hh * .32], [far]: [cx - fd * W * .3, cy + Hh * .1] } : { l: [cx - W * .5 + .6 * u, cy + Hh * .05], r: [cx + W * .5 - .6 * u, cy + Hh * .05] };
    drawProp = () => { const x = cx - W / 2, y = cy - Hh / 2, SS = { ...S, bb: [x, y, x + W, y + Hh] };
      // palha saindo por cima + garrafas com cápsula metálica e rótulo
      g.save(); g.strokeStyle = '#e8c870'; g.lineWidth = u * .2; for (let i = 0; i < 22; i++) { const px = x + W * (i / 22) + Math.sin(i * 7.3) * u, a = (Math.sin(i * 3.1)) * .9; g.beginPath(); g.moveTo(px, y + u * .5); g.lineTo(px + Math.sin(a) * u * 2.2, y - Math.cos(a) * u * 2.2); g.stroke(); } g.restore();
      const nb = side ? 3 : 4; for (let i = 0; i < nb; i++) { const bx = x + W * (.17 + i * (side ? .32 : .22)), bc = ['#3a1420', '#1e3a22', '#4a1a24', '#2a3a18'][i % 4], cap = ['#c8a040', '#8a1a20', '#d8d0c0', '#3a2a6a'][i % 4];
        paint(g, () => { g.beginPath(); g.moveTo(bx - 1.6 * u, y + u); g.lineTo(bx - 1.6 * u, y - 2 * u); g.quadraticCurveTo(bx - 1.6 * u, y - 3.6 * u, bx - .8 * u, y - 4.2 * u); g.lineTo(bx - .8 * u, y - 7.5 * u); g.lineTo(bx + .8 * u, y - 7.5 * u); g.lineTo(bx + .8 * u, y - 4.2 * u); g.quadraticCurveTo(bx + 1.6 * u, y - 3.6 * u, bx + 1.6 * u, y - 2 * u); g.lineTo(bx + 1.6 * u, y + u); g.closePath(); }, bc, SS);
        g.fillStyle = cap; g.fillRect(bx - .9 * u, y - 7.7 * u, 1.8 * u, 2.4 * u); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bx - .6 * u, y - 7.5 * u, .35 * u, 2 * u); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(bx - .9 * u, y - 5.6 * u, 1.8 * u, .25 * u);
        g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(bx - 1.2 * u, y - 3 * u, .35 * u, 3 * u); g.fillStyle = '#efe4c8'; g.fillRect(bx - 1.3 * u, y - 1.6 * u, 2.6 * u, 1.6 * u); }
      paint(g, () => { g.beginPath(); g.roundRect(x, y, W, Hh, 1.2 * u); }, '#9a6436', SS, { cloth: false });
      g.save(); g.beginPath(); g.roundRect(x, y, W, Hh, 1.2 * u); g.clip();
      // tábuas com veios e nós
      const pl = 3; for (let k = 0; k < pl; k++) { const py = y + Hh * k / pl; g.fillStyle = k % 2 ? 'rgba(255,220,170,.07)' : 'rgba(60,30,10,.06)'; g.fillRect(x, py, W, Hh / pl);
        g.strokeStyle = 'rgba(70,35,15,.28)'; g.lineWidth = u * .14; for (let j = 0; j < 4; j++) { const yy = py + Hh / pl * (.2 + j * .2); g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + W * .3, yy + Math.sin(k * 3 + j) * u * .6, x + W * .6, yy - Math.cos(k + j) * u * .6, x + W, yy); g.stroke(); }
        g.fillStyle = 'rgba(60,25,10,.45)'; g.beginPath(); g.ellipse(x + W * (.2 + .55 * ((k * 37) % 10) / 10), py + Hh / pl * .5, u * .7, u * .4, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(40,20,8,.6)'; g.fillRect(x, py + Hh / pl - .25 * u, W, .5 * u); }
      // pregos nas pontas de cada tábua
      for (let k = 0; k < pl; k++) [x + 1.2 * u, x + W - 1.2 * u].forEach(nx => { const ny = y + Hh * (k + .5) / pl; g.fillStyle = '#5a5a60'; g.beginPath(); g.arc(nx, ny, .45 * u, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(nx - .12 * u, ny - .12 * u, .15 * u, 0, TAU); g.fill(); });
      // carimbo da enoteca (tinta gasta)
      if (!side || view === '34') { g.save(); g.globalAlpha = .55; g.strokeStyle = '#3a160c'; g.fillStyle = '#3a160c'; g.lineWidth = u * .3; g.beginPath(); g.arc(cx, cy, 4.2 * u, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 3.4 * u, 0, TAU); g.stroke();
        g.font = `900 ${1.7 * u}px serif`; g.textAlign = 'center'; g.fillText('VINO', cx, cy + .6 * u); g.font = `700 ${.9 * u}px serif`; g.fillText('DA IDA · ROMA', cx, cy + 2.2 * u); g.fillText('★ 1962 ★', cx, cy - 1.6 * u); g.restore(); }
      if (!side) { g.save(); g.globalAlpha = .4; g.fillStyle = '#2a1008'; g.font = `900 ${1.2 * u}px sans-serif`; g.textAlign = 'left'; g.fillText('FRAGILE ▲', x + 2 * u, y + Hh - 1.2 * u); g.restore(); }
      g.fillStyle = 'rgba(255,235,200,.2)'; g.fillRect(x, y, W, .8 * u); g.restore();
      // alças recortadas nas laterais (onde as mãos pegam)
      if (!side) [-1, 1].forEach(sd => { g.fillStyle = 'rgba(30,14,6,.85)'; g.beginPath(); g.roundRect(cx + sd * (W / 2 - 3 * u) - 1.6 * u, cy - 1.2 * u, 3.2 * u, 2 * u, 1 * u); g.fill(); }); };
  }
  if (pr && pr.kind === 'tray') { const W2 = (side ? 18 : 26) * u, cx = hip[0] + (side ? fd * 9 : 0) * u, cy = Y(64 + hy + (pr.dy ?? 0)), tilt = (pr.tilt ?? 0);
    GRIP = side ? { [near]: [cx + fd * W2 * .2, cy + 1.2 * u], [far]: [cx - fd * W2 * .25, cy + 1.2 * u] } : { l: [cx - W2 * .42, cy + 1.2 * u], r: [cx + W2 * .42, cy + 1.2 * u] };
    drawProp = () => { g.save(); g.translate(cx, cy); g.rotate(tilt); const SS = { ...S, bb: [-W2 / 2, -10 * u, W2 / 2, 2 * u] };
      [-1, 0, 1].forEach((k, i) => { const gx = k * W2 * .3, wob = (pr.spill ?? 0) * Math.sin((pr.t ?? 0) * 18 + i * 2);
        g.strokeStyle = 'rgba(230,240,255,.85)'; g.lineWidth = .35 * u; g.fillStyle = 'rgba(220,235,255,.25)';
        g.beginPath(); g.moveTo(gx - 2.4 * u, -9.5 * u); g.quadraticCurveTo(gx - 2.6 * u, -5 * u, gx, -4.2 * u); g.quadraticCurveTo(gx + 2.6 * u, -5 * u, gx + 2.4 * u, -9.5 * u); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(gx, -4.2 * u); g.lineTo(gx, -.8 * u); g.stroke(); g.beginPath(); g.ellipse(gx, -.6 * u, 1.6 * u, .35 * u, 0, 0, TAU); g.stroke();
        g.save(); g.beginPath(); g.moveTo(gx - 2.4 * u, -9.5 * u); g.quadraticCurveTo(gx - 2.6 * u, -5 * u, gx, -4.2 * u); g.quadraticCurveTo(gx + 2.6 * u, -5 * u, gx + 2.4 * u, -9.5 * u); g.closePath(); g.clip();
        g.fillStyle = '#7a1028'; g.beginPath(); g.moveTo(gx - 3 * u, -7.4 * u + wob * u); g.lineTo(gx + 3 * u, -7.4 * u - wob * u); g.lineTo(gx + 3 * u, -3 * u); g.lineTo(gx - 3 * u, -3 * u); g.fill();
        g.fillStyle = 'rgba(255,200,210,.35)'; g.fillRect(gx - 2 * u, -7.6 * u + wob * u * .5, 4 * u, .4 * u); g.restore();
        if (Math.abs(wob) > .9) { g.fillStyle = '#7a1028'; for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(gx + Math.sign(wob) * (2.8 + q * .9) * u, -8 * u + q * 1.6 * u, .45 * u, 0, TAU); g.fill(); } } });
      paint(g, () => { g.beginPath(); g.ellipse(0, 0, W2 / 2, 1.4 * u, 0, 0, TAU); }, '#c8ccd2', SS); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-W2 * .4, -.5 * u, W2 * .5, .3 * u); g.restore(); }; }
  // mãos apoiadas em algo do cenário (mesa, balcão, parede): T.hold = { l: [frente, altura], r: [...] } em unidades
  if (!GRIP && T.hold) { GRIP = {}; for (const k of ['l', 'r']) if (T.hold[k]) { const [dx, yy] = T.hold[k]; GRIP[k] = [hip[0] + (side ? fd * dx : (k === 'l' ? -1 : 1) * (4 + Math.abs(dx) * .35)) * u, Y(yy)]; } }
  const holdOpen = !pr;
  // ordem de desenho
  T.J = {};
  const drawBag = () => { if (!C.bag) return; const bc = C.bag, bw = (side ? 13 : 24) * u, bh = 26 * u, bx = side ? sh[0] - fd * (sw + 7) * u : sh[0], by = sh[1] - 2 * u + (view === 'back' ? 0 : -1 * u);
    if (!side && view !== 'back') { paint(g, () => { g.beginPath(); g.roundRect(bx - bw / 2, by - 4 * u, bw, 6 * u, 1.5 * u); }, bc, { ...S, bb: [bx - bw / 2, by - 4 * u, bx + bw / 2, by + 2 * u] }); return; }
    paint(g, () => { g.beginPath(); g.roundRect(bx - bw / 2, by - 3 * u, bw, bh, 2 * u); }, bc, { ...S, bb: [bx - bw / 2, by, bx + bw / 2, by + bh] });
    g.save(); g.fillStyle = mul(bc, .75); g.fillRect(bx - bw / 2, by + bh * .55, bw, 1 * u); g.fillStyle = '#f2d040'; g.beginPath(); g.roundRect(bx - bw * .3, by + bh * .2, bw * .6, bh * .2, 1 * u); g.fill(); g.fillStyle = '#1a1a1e'; g.font = `900 ${3.4 * u}px RC, sans-serif`; g.textAlign = 'center'; g.fillText('RANGO', bx, by + bh * .36);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = u * .5; g.strokeRect(bx - bw / 2 + 1.2 * u, by + bh - 4 * u, bw - 2.4 * u, .1 * u); g.restore(); };
  if (side) { drawLeg(far); drawArm(far); drawBag(); drawLeg(near); drawTorso(); }
  else { if (view === 'back') { drawLeg('l'); drawLeg('r'); drawTorso(); drawBag(); } else { drawBag(); drawLeg('l'); drawLeg('r'); drawTorso(); } if (drawProp) drawProp(); drawArm('l'); drawArm('r'); }
  const hc = [sh[0] + lean * .25 * u + (side ? fd * .8 * u : 0), Y(PR.headY + hy) + (f.nod ?? 0) * u];
  drawHead(g, C, { ...f, tilt: p.tilt ?? 0 }, hc, PR.r * u, view, fd, S);
  T.J.head = hc;
  if (side) { if (drawProp) drawProp(); drawArm(near); }
  // garrafas equilibradas nas pontas dos dedos (a Nona pegando no ar)
  if (pr && pr.kind === 'catch') ['l', 'r'].forEach((s2, i) => { const tp = T.J[s2 + 'tip']; if (!tp) return; for (let k = 0; k < 2; k++) { const bx = tp[0] + (k - .5) * 3.4 * u, by = tp[1] - 1 * u, bc = ['#2a4a2a', '#4a1a24', '#1e3a22', '#3a1420'][i * 2 + k];
    g.save(); g.translate(bx, by); g.rotate((k - .5) * .25 + Math.sin((pr.t ?? 0) * 6 + i + k) * .05);
    paint(g, () => { g.beginPath(); g.roundRect(-1.3 * u, -9 * u, 2.6 * u, 6.5 * u, 1 * u); g.rect(-.55 * u, -12 * u, 1.1 * u, 3.4 * u); }, bc, { ...S, bb: [-1.3 * u, -12 * u, 1.3 * u, 0] });
    g.fillStyle = '#efe4c8'; g.fillRect(-1.3 * u, -7 * u, 2.6 * u, 2.2 * u); g.fillStyle = '#c8a040'; g.fillRect(-.6 * u, -12.3 * u, 1.2 * u, 1.4 * u); g.restore(); } });
}
