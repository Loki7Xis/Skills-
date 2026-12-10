// INFOGRÁFICOS DO EP. 1 (regra: ciência excepcionalmente detalhada) — desenhados no canvas de sobreposição (1080×1920).
// Cada prancha: papel envelhecido translúcido sobre a cena desfocada, título, desenho anatômico rotulado, números reais com unidade,
// gráfico ao vivo e a cadeia causa → efeito animada passo a passo.
const PI = Math.PI, TAU = PI * 2;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const INK = '#2a1c14', RED = '#c8302a', GOLD = '#e8a820', BLUE = '#2a6aa8', SKIN = '#f0a868', PAPER = 'rgba(246,238,220,.94)';
const F = (w, s) => `${w} ${s}px RC, sans-serif`;

function board(g, W, H, a, title, sub) {
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(20,10,8,.35)'; g.fillRect(0, 0, W, H);
  const x = 60, y = 230, w = W - 120, h = H - 560; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.fillStyle = PAPER; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.shadowBlur = 0;
  g.strokeStyle = 'rgba(120,80,40,.35)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 14, y + 14, w - 28, h - 28, 20); g.stroke();
  g.strokeStyle = 'rgba(120,80,40,.07)'; g.lineWidth = 1; for (let i = y + 40; i < y + h; i += 36) { g.beginPath(); g.moveTo(x + 20, i); g.lineTo(x + w - 20, i); g.stroke(); }   // pauta
  g.fillStyle = INK; g.font = F(900, 54); g.textAlign = 'left'; g.fillText(title, x + 44, y + 82); g.fillStyle = 'rgba(42,28,20,.65)'; g.font = F(700, 30); g.fillText(sub, x + 46, y + 124);
  g.fillStyle = GOLD; g.fillRect(x + 44, y + 140, 120, 6);
  g.restore(); return { x, y, w, h };
}
const label = (g, x, y, tx, txt, col = INK, a = 1, size = 28) => { g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, y + (tx > x ? -30 : -30)); g.lineTo(tx + (tx > x ? 30 : -30), y - 30); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.font = F(800, size); g.textAlign = tx > x ? 'left' : 'right'; g.fillText(txt, tx + (tx > x ? 38 : -38), y - 22); g.restore(); };
const arrow = (g, x0, y0, x1, y1, col, w = 5) => { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .45) * 22, y1 - Math.sin(a - .45) * 22); g.lineTo(x1 - Math.cos(a + .45) * 22, y1 - Math.sin(a + .45) * 22); g.fill(); g.restore(); };
// silhueta em corte (cabeça, pescoço, tronco) com órgãos
function body(g, cx, cy, s, o = {}) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = 'rgba(240,168,104,.28)'; g.strokeStyle = 'rgba(160,90,50,.7)'; g.lineWidth = 3;
  g.beginPath(); g.arc(0, -300, 95, 0, TAU); g.fill(); g.stroke();                          // cabeça
  g.beginPath(); g.moveTo(-34, -210); g.lineTo(-38, -168); g.lineTo(38, -168); g.lineTo(34, -210); g.fill();   // pescoço
  g.beginPath(); g.moveTo(-150, -150); g.quadraticCurveTo(-170, -160, -160, -60); g.lineTo(-130, 230); g.quadraticCurveTo(0, 260, 130, 230); g.lineTo(160, -60); g.quadraticCurveTo(170, -160, 150, -150); g.quadraticCurveTo(0, -185, -150, -150); g.fill(); g.stroke();
  // cérebro + tronco cerebral
  g.fillStyle = 'rgba(230,150,170,.55)'; g.beginPath(); g.ellipse(-5, -320, 70, 50, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(160,80,100,.6)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-40 + i * 16, -325 + (i % 2) * 10, 14, PI, TAU); g.stroke(); }
  g.fillStyle = 'rgba(200,120,140,.7)'; g.beginPath(); g.roundRect(-10, -280, 20, 60, 8); g.fill();
  // olhos
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(40, -300, 16, 10, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(44, -300, 6, 0, TAU); g.fill();
  // pulmões (enchimento o.lung 0..1) e diafragma (o.dia: 0 = alto, 1 = baixo)
  const lf = o.lung ?? .6, dia = o.dia ?? .5;
  [-1, 1].forEach(sd => { g.save(); g.beginPath(); g.moveTo(sd * 18, -130); g.quadraticCurveTo(sd * 120, -140, sd * 115, 0 + dia * 30); g.quadraticCurveTo(sd * 70, 40 + dia * 30, sd * 20, 20 + dia * 30); g.closePath(); g.fillStyle = 'rgba(240,170,170,.35)'; g.fill(); g.strokeStyle = 'rgba(180,90,90,.7)'; g.stroke(); g.clip();
    g.fillStyle = 'rgba(230,110,120,.55)'; g.fillRect(-200, 60 - 200 * lf + dia * 30, 400, 400); g.strokeStyle = 'rgba(160,60,70,.35)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(sd * 18, -110); g.quadraticCurveTo(sd * (40 + k * 12), -60 + k * 10, sd * (50 + k * 10), -10 + k * 8); g.stroke(); } g.restore(); });
  g.strokeStyle = 'rgba(160,90,60,.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-130, 70 + dia * 30); g.quadraticCurveTo(0, -10 + dia * 60, 130, 70 + dia * 30); g.stroke();   // diafragma
  // traqueia
  g.strokeStyle = 'rgba(200,140,140,.8)'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, -200); g.lineTo(0, -125); g.stroke();
  // coração (bate com o.beat 0..1)
  const hb = 1 + .12 * (o.beat ?? 0); g.save(); g.translate(30, -40); g.scale(hb, hb); g.fillStyle = '#d83a3a'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -60, 0, -30); g.bezierCurveTo(30, -60, 60, -10, 0, 30); g.fill(); g.strokeStyle = '#8a1a1a'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-12, -22, 10, PI, PI * 1.6); g.stroke(); g.restore();
  // suprarrenais sobre os rins
  [-1, 1].forEach(sd => { g.fillStyle = 'rgba(150,80,70,.55)'; g.beginPath(); g.ellipse(sd * 60, 150, 22, 32, sd * .3, 0, TAU); g.fill(); g.fillStyle = o.adrenal ? `rgba(240,90,40,${.5 + .5 * o.adrenal})` : 'rgba(220,160,60,.7)'; g.beginPath(); g.moveTo(sd * 45, 120); g.lineTo(sd * 75, 112); g.lineTo(sd * 66, 132); g.closePath(); g.fill(); });
  g.restore();
}
function ecg(g, x, y, w, h, t, bpm, col = '#2ad860', hist = null) {
  g.save(); g.fillStyle = '#0e1a14'; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.strokeStyle = 'rgba(80,200,120,.2)'; g.lineWidth = 1; for (let i = x; i < x + w; i += 24) { g.beginPath(); g.moveTo(i, y); g.lineTo(i, y + h); g.stroke(); } for (let j = y; j < y + h; j += 24) { g.beginPath(); g.moveTo(x, j); g.lineTo(x + w, j); g.stroke(); }
  g.strokeStyle = col; g.lineWidth = 3.5; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); const per = 60 / bpm;
  for (let i = 0; i <= w - 150; i++) { const tt = t - (w - 150 - i) * .006, ph = ((tt % per) + per) % per / per; let v = 0; if (ph < .08) v = Math.sin(ph / .08 * PI) * .1; else if (ph > .14 && ph < .17) v = -.15; else if (ph >= .17 && ph < .21) v = 1 - Math.abs(ph - .19) * 50; else if (ph >= .21 && ph < .24) v = -.3; else if (ph > .4 && ph < .55) v = Math.sin((ph - .4) / .15 * PI) * .18;
    const yy = y + h * .62 - v * h * .45; i ? g.lineTo(x + 10 + i, yy) : g.moveTo(x + 10 + i, yy); } g.stroke(); g.shadowBlur = 0;
  g.fillStyle = col; g.font = F(900, 64); g.textAlign = 'right'; g.fillText(Math.round(bpm), x + w - 18, y + h * .58); g.font = F(800, 24); g.fillText('bpm', x + w - 18, y + h * .58 + 30); g.fillStyle = '#d83a3a'; g.beginPath(); g.arc(x + w - 120, y + 30, 8 * (1 + .4 * Math.max(0, Math.sin(t / per * TAU))), 0, TAU); g.fill(); g.restore(); }
function visionCone(g, x, y, deg, a = 1) { g.save(); g.globalAlpha *= a; const r = 210, half = deg / 2 * PI / 180; const gr = g.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, 'rgba(255,230,150,.55)'); gr.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -half, half); g.closePath(); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(x + Math.cos(-half) * r, y + Math.sin(-half) * r); g.lineTo(x, y); g.lineTo(x + Math.cos(half) * r, y + Math.sin(half) * r); g.stroke(); g.setLineDash([]);
  g.fillStyle = INK; g.font = F(900, 40); g.textAlign = 'left'; g.fillText(`${Math.round(deg)}°`, x + 40, y + 14); g.restore(); }
const step = (g, x, y, n, txt, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = INK; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = F(900, 26); g.textAlign = 'center'; g.fillText(n, x, y + 9); g.fillStyle = INK; g.font = F(800, 30); g.textAlign = 'left'; g.fillText(txt, x + 36, y + 10); g.restore(); };

// ---------- 7) corpo em alerta ----------
export function alerta(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'CORPO EM ALERTA', 'o que o medo faz por dentro');
  g.save(); g.globalAlpha = a; const k = sm(.3, d * .8, u), bpm = lerp(72, 120, k), t = u, per = 60 / bpm, beat = Math.max(0, Math.sin(t / per * TAU)) ** 3;
  body(g, W * .36, B.y + 760, 1.05, { lung: lerp(.75, .45, k), dia: lerp(.6, .2, k), beat, adrenal: k });
  // adrenalina saindo das suprarrenais e subindo pela veia até o coração
  for (let i = 0; i < 26; i++) { const ph = ((u * .7 + i / 26) % 1); if (ph > k + .05) continue; const yy = B.y + 760 + 150 * 1.05 - ph * 200 * 1.05, xx = W * .36 + (i % 2 ? 1 : -1) * (60 - ph * 30) * 1.05 + Math.sin(ph * 12 + i) * 6; g.fillStyle = `rgba(240,90,40,${.9 - ph * .5})`; g.beginPath(); g.arc(xx, yy, 6, 0, TAU); g.fill(); }
  label(g, W * .36 + 66, B.y + 760 + 125, W * .56, 'suprarrenais: ADRENALINA', RED, sm(.4, .9, u));
  label(g, W * .36 + 31, B.y + 760 - 40, W * .56, 'coração acelera', RED, sm(.9, 1.4, u));
  label(g, W * .36 - 100, B.y + 760 - 60, W * .12, 'pulmões pela metade', INK, sm(1.4, 1.9, u), 26);
  label(g, W * .36 + 45, B.y + 760 - 315, W * .56, 'visão de túnel', GOLD, sm(1.9, 2.4, u));
  ecg(g, B.x + 40, B.y + B.h - 300, B.w - 80, 150, t, bpm);
  visionCone(g, W * .36 + 60, B.y + 760 - 315, lerp(180, 60, k), sm(1.9, 2.4, u));
  g.fillStyle = INK; g.font = F(700, 26); g.textAlign = 'left'; g.fillText('repouso ~70 bpm  →  susto 120 bpm ou mais', B.x + 44, B.y + B.h - 100); g.restore(); }

// ---------- 8) o caminho do nervo vago ----------
export function vago(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'O NERVO VAGO', 'o cabo que liga o cérebro ao coração');
  g.save(); g.globalAlpha = a; const br = .5 - .5 * Math.cos(u / 2.4 * TAU), cx = W * .4, cy = B.y + 760, s = 1.05;
  body(g, cx, cy, s, { lung: lerp(.35, .95, br), dia: br, beat: .3 });
  // caminho: tronco cerebral → pescoço (ao lado da carótida) → coração e diafragma
  const path = [[0, -250], [-8, -200], [-14, -160], [-10, -100], [10, -60], [28, -40], [20, 10], [-40, 60], [-90, 75]].map(([x, y]) => [cx + x * s, cy + y * s]);
  g.strokeStyle = 'rgba(200,40,40,.35)'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx + 22 * s, cy - 205 * s); g.lineTo(cx + 26 * s, cy - 120 * s); g.stroke();   // carótida
  const exh = u % 2.4 > 1.2, pulse = (u * 1.1) % 1;
  g.strokeStyle = GOLD; g.lineWidth = 7; g.shadowColor = GOLD; g.shadowBlur = exh ? 22 : 6; g.beginPath(); path.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.shadowBlur = 0;
  if (exh) { const i = Math.floor(pulse * (path.length - 1)), f = pulse * (path.length - 1) - i, p0 = path[i], p1 = path[Math.min(i + 1, path.length - 1)]; const px = lerp(p0[0], p1[0], f), py = lerp(p0[1], p1[1], f);
    const gr = g.createRadialGradient(px, py, 0, px, py, 40); gr.addColorStop(0, 'rgba(255,250,200,1)'); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.fillRect(px - 40, py - 40, 80, 80); }
  label(g, cx, cy - 250 * s, W * .6, 'tronco cerebral', INK, sm(.3, .7, u)); label(g, path[3][0], path[3][1], W * .62, 'NERVO VAGO (X par)', '#a87a10', sm(.6, 1.0, u)); label(g, cx + 28 * s, cy - 40 * s, W * .62, 'coração', RED, sm(.9, 1.3, u)); label(g, cx - 90 * s, cy + 75 * s, W * .1, 'diafragma', INK, sm(1.2, 1.6, u), 26);
  // alvéolos: O2 entra, CO2 sai
  const ax = B.x + B.w - 230, ay = B.y + B.h - 330; g.fillStyle = 'rgba(240,160,170,.5)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(ax + (i % 3) * 56 + (Math.floor(i / 3) % 2) * 28, ay + Math.floor(i / 3) * 50, 30 + br * 6, 0, TAU); g.fill(); }
  for (let i = 0; i < 6; i++) { const ph = (u * .8 + i / 6) % 1; g.fillStyle = BLUE; g.font = F(900, 22); g.fillText('O₂', ax - 60 + ph * 120, ay - 60 + i * 12); g.fillStyle = '#7a7a7a'; g.fillText('CO₂', ax + 120 - ph * 140, ay + 130 - i * 10); }
  g.fillStyle = INK; g.font = F(800, 26); g.fillText('alvéolos', ax - 10, ay + 175);
  g.fillStyle = exh ? '#a87a10' : BLUE; g.font = F(900, 46); g.textAlign = 'left'; g.fillText(exh ? 'SOLTA DEVAGAR → nervo acende' : 'PUXA → diafragma desce', B.x + 44, B.y + B.h - 60); g.restore(); }

// ---------- 9) a balança acelerador × freio + gráfico ao vivo ----------
export function balanca(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'ACELERADOR × FREIO', 'o corpo tem os dois — a respiração escolhe');
  g.save(); g.globalAlpha = a; const k = sm(.2, d - .4, u), br = Math.sin(u / 2.2 * TAU), tilt = lerp(-.32, .28, k) + br * .04, cx = W / 2, cy = B.y + 420;
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy + 190); g.lineTo(cx, cy); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(cx - 70, cy + 200); g.lineTo(cx + 70, cy + 200); g.lineTo(cx, cy + 150); g.fill();
  g.save(); g.translate(cx, cy); g.rotate(tilt); g.lineWidth = 7; g.beginPath(); g.moveTo(-300, 0); g.lineTo(300, 0); g.stroke();
  [[-300, RED, 'ACELERADOR', 'simpático'], [300, GOLD, 'FREIO', 'parassimpático']].forEach(([x, c, t1, t2]) => { g.save(); g.translate(x, 0); g.rotate(-tilt); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, 90); g.lineTo(0, 0); g.lineTo(60, 90); g.stroke();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, 95, 95, 22, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.font = F(900, 30); g.textAlign = 'center'; g.fillText(t1, 0, 160); g.font = F(700, 24); g.fillText(t2, 0, 192); g.restore(); }); g.restore();
  // gráfico ao vivo: frequência cardíaca cai a cada expiração e sobe um pouco a cada inspiração (arritmia sinusal respiratória)
  const gx = B.x + 50, gy = B.y + 760, gw = B.w - 100, gh = 360; g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(gx, gy, gw, gh, 16); g.fill(); g.strokeStyle = 'rgba(42,28,20,.3)'; g.lineWidth = 2; g.stroke();
  g.font = F(700, 22); g.fillStyle = INK; g.textAlign = 'right'; [120, 100, 80, 60].forEach(v => { const yy = gy + gh - (v - 50) / 80 * gh; g.fillText(v, gx - 8, yy + 8); g.strokeStyle = 'rgba(42,28,20,.1)'; g.beginPath(); g.moveTo(gx, yy); g.lineTo(gx + gw, yy); g.stroke(); });
  const hr = (tt) => lerp(120, 80, cl(tt / (d - .6))) + 6 * Math.sin(tt / 2.2 * TAU);
  g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 200; i++) { const tt = i / 200 * u, x = gx + i / 200 * gw * cl(u / d * 1.05), y = gy + gh - (hr(tt) - 50) / 80 * gh; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let n = 0; n < 4; n++) { const tt = (n + .75) * 2.2 * .5 + n * 1.1; if (tt > u) break; const x = gx + tt / u * gw * cl(u / d * 1.05), y = gy + gh - (hr(tt) - 50) / 80 * gh; g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
  g.fillStyle = INK; g.textAlign = 'left'; g.font = F(800, 26); g.fillText('batimentos ao longo de 4 respirações lentas', gx + 16, gy + 36); g.font = F(700, 22); g.fillText('cai ao soltar o ar · sobe um pouco ao puxar = arritmia sinusal respiratória', gx + 16, gy + gh + 40);
  g.fillStyle = RED; g.font = F(900, 60); g.textAlign = 'right'; g.fillText(`${Math.round(hr(u))} bpm`, gx + gw - 16, gy + 80);
  visionCone(g, B.x + 120, B.y + B.h - 180, lerp(60, 180, k), 1); g.restore(); }

// ---------- 10) a respiração quadrada ----------
export function quadrado(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'RESPIRAÇÃO QUADRADA', '4 segundos em cada lado');
  g.save(); g.globalAlpha = a; const q = cl(u / (d - .5) * 4, 0, 4), cx = W / 2, cy = B.y + 560, s = 280, P = [[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s], [cx - s, cy - s]];
  g.strokeStyle = 'rgba(42,28,20,.15)'; g.lineWidth = 14; g.strokeRect(cx - s, cy - s, 2 * s, 2 * s);
  g.strokeStyle = GOLD; g.lineWidth = 14; g.lineCap = 'round'; g.shadowColor = GOLD; g.shadowBlur = 16; g.beginPath(); g.moveTo(...P[0]); for (let i = 0; i < 4; i++) { const f = cl(q - i); if (f <= 0) break; g.lineTo(lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)); } g.stroke(); g.shadowBlur = 0;
  const names = [['PUXA', 'pulmão enche · diafragma desce'], ['SEGURA', 'pulmão cheio · tudo parado'], ['SOLTA', 'pulmão esvazia · nervo vago acende'], ['SEGURA', 'vazio · calma']], pos = [[cx, cy - s - 50], [cx + s + 30, cy], [cx, cy + s + 70], [cx - s - 30, cy]];
  names.forEach(([n, sub], i) => { const on = q >= i && q < i + 1 || (i === 3 && q >= 4), done = q >= i + 1; g.globalAlpha = a * (on ? 1 : done ? .7 : .35); g.fillStyle = on ? '#a87a10' : INK; g.font = F(900, on ? 48 : 38); g.textAlign = i === 1 ? 'left' : i === 3 ? 'right' : 'center'; g.fillText(n, pos[i][0], pos[i][1]); g.font = F(700, 22); g.fillText(sub, pos[i][0], pos[i][1] + 32);
    // cronômetro de 4 s do lado atual
    if (on) { const f = q - i, sec = Math.min(4, Math.floor(f * 4) + 1); g.globalAlpha = a; g.strokeStyle = 'rgba(42,28,20,.2)'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, 120, 0, TAU); g.stroke(); g.strokeStyle = GOLD; g.beginPath(); g.arc(cx, cy, 120, -PI / 2, -PI / 2 + f * TAU); g.stroke(); g.fillStyle = INK; g.font = F(900, 110); g.textAlign = 'center'; g.fillText(sec, cx, cy + 38); g.font = F(800, 26); g.fillText('segundos', cx, cy + 80); } });
  g.globalAlpha = a; const phase = Math.min(3, Math.floor(q)), lung = phase === 0 ? q % 1 : phase === 1 ? 1 : phase === 2 ? 1 - q % 1 : 0; body(g, B.x + 150, B.y + B.h - 200, .42, { lung: .2 + lung * .75, dia: lung, beat: .2 });
  g.fillStyle = INK; g.font = F(800, 28); g.textAlign = 'left'; g.fillText('~4 respirações por minuto', B.x + 300, B.y + B.h - 150); g.font = F(700, 24); g.fillText('(normal com medo: 15 a 20)', B.x + 300, B.y + B.h - 115); g.restore(); }

// ---------- 14) isso existe ----------
export function existe(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'ISSO EXISTE', 'respiração quadrada ("box breathing") de verdade');
  g.save(); g.globalAlpha = a; const ph = Math.floor(u * 1.4) % 4, rows = [B.y + 190, B.y + 520, B.y + 850], hh = 300;
  const mini = (x, y) => { g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(x, y, 60, 60); g.fillStyle = GOLD; const p = [[x, y], [x + 60, y], [x + 60, y + 60], [x, y + 60]][ph]; g.beginPath(); g.arc(p[0], p[1], 9, 0, TAU); g.fill(); };
  rows.forEach((y, i) => { const ap = sm(.2 + i * .5, .6 + i * .5, u); if (ap <= 0) return; g.globalAlpha = a * ap; g.fillStyle = 'rgba(255,250,240,.9)'; g.beginPath(); g.roundRect(B.x + 30, y, B.w - 60, hh, 18); g.fill(); g.strokeStyle = 'rgba(42,28,20,.2)'; g.stroke(); const x0 = B.x + 60, cy = y + hh / 2;
    if (i === 0) { // bombeiro: capacete, máscara, cilindro com manômetro
      g.fillStyle = '#2a2a2a'; g.beginPath(); g.roundRect(x0 + 40, cy - 40, 110, 150, 20); g.fill(); g.fillStyle = '#e8c020'; g.fillRect(x0 + 40, cy + 20, 110, 16); g.fillStyle = '#c83a2a'; g.beginPath(); g.ellipse(x0 + 95, cy - 70, 70, 40, 0, PI, TAU); g.fill(); g.fillRect(x0 + 20, cy - 72, 150, 14);
      g.fillStyle = SKIN; g.beginPath(); g.arc(x0 + 95, cy - 50, 34, 0, PI); g.fill(); g.fillStyle = 'rgba(160,200,230,.8)'; g.beginPath(); g.ellipse(x0 + 95, cy - 45, 32, 24, 0, 0, TAU); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#c8c8c8'; g.beginPath(); g.roundRect(x0 + 170, cy - 60, 50, 150, 22); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x0 + 195, cy - 70, 26, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); const ang = -PI * .8 + lerp(.9, .35, cl(u / d)) * PI * 1.6; g.strokeStyle = RED; g.beginPath(); g.moveTo(x0 + 195, cy - 70); g.lineTo(x0 + 195 + Math.cos(ang) * 20, cy - 70 + Math.sin(ang) * 20); g.stroke();
      g.fillStyle = INK; g.font = F(900, 34); g.textAlign = 'left'; g.fillText('BOMBEIRO', x0 + 270, cy - 40); g.font = F(700, 24); g.fillText('respira no quadrado antes de entrar', x0 + 270, cy); g.fillText('no fogo: gasta menos ar do cilindro', x0 + 270, cy + 32); }
    if (i === 1) { // militar com relógio de batimentos 130 → 90
      g.fillStyle = '#5a6a3a'; g.beginPath(); g.roundRect(x0 + 40, cy - 30, 120, 140, 20); g.fill(); g.fillStyle = SKIN; g.beginPath(); g.arc(x0 + 100, cy - 60, 40, 0, TAU); g.fill(); g.fillStyle = '#4a5a2a'; g.beginPath(); g.ellipse(x0 + 100, cy - 78, 48, 30, 0, PI, TAU); g.fill();
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.roundRect(x0 + 160, cy + 20, 70, 60, 12); g.fill(); g.fillStyle = '#2ad860'; g.font = F(900, 30); g.textAlign = 'center'; g.fillText(Math.round(lerp(130, 90, cl((u - .7) / (d - 1.2)))), x0 + 195, cy + 62);
      g.fillStyle = INK; g.font = F(900, 34); g.textAlign = 'left'; g.fillText('MILITAR', x0 + 270, cy - 40); g.font = F(700, 24); g.fillText('sob estresse: batimento cai de 130 para 90', x0 + 270, cy); g.fillText('e a mão fica firme para mirar', x0 + 270, cy + 32); }
    if (i === 2) { // mergulhador de apneia na borda da piscina
      g.fillStyle = '#3a8ab8'; g.fillRect(x0 + 20, cy + 40, 230, 80); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x0 + 30 + k * 55, cy + 60 + Math.sin(u * 3 + k) * 4); g.quadraticCurveTo(x0 + 55 + k * 55, cy + 52, x0 + 80 + k * 55, cy + 60); g.stroke(); }
      g.fillStyle = '#1a1a2a'; g.beginPath(); g.roundRect(x0 + 80, cy - 40, 90, 100, 20); g.fill(); g.fillStyle = SKIN; g.beginPath(); g.arc(x0 + 125, cy - 70, 32, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,200,240,.8)'; g.fillRect(x0 + 100, cy - 80, 50, 18); g.fillStyle = '#e8c020'; g.fillRect(x0 + 180, cy + 10, 60, 14);
      g.fillStyle = INK; g.font = F(900, 34); g.textAlign = 'left'; g.fillText('MERGULHADOR', x0 + 270, cy - 40); g.font = F(700, 24); g.fillText('respiração lenta antes da apneia:', x0 + 270, cy); g.fillText('coração calmo, gasta menos oxigênio', x0 + 270, cy + 32); }
    mini(B.x + B.w - 130, y + 30); });
  g.restore(); }

// ---------- utilidades de cena ----------
export function heartbeat(FR, g, W, H, u, rate) { const ph = (u * rate) % 1, k = Math.max(0, 1 - ph * 5); FR.ov.push(() => { g.save(); g.globalAlpha = .55 * k; g.strokeStyle = '#ff3a3a'; g.lineWidth = 18; g.strokeRect(0, 0, W, H); g.restore();
  g.save(); g.globalAlpha = .9; g.fillStyle = '#ff4a4a'; const s = 1 + k * .25; g.translate(W - 120, 300); g.scale(s, s); g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-52, -8, -26, -52, 0, -26); g.bezierCurveTo(26, -52, 52, -8, 0, 26); g.fill(); g.restore();
  g.save(); g.fillStyle = '#fff'; g.font = F(900, 36); g.textAlign = 'center'; g.fillText(`${Math.round(100 + u * 4)}`, W - 120, 370); g.font = F(700, 20); g.fillText('bpm', W - 120, 394); g.restore(); }); }
export function bubble(g, x, y, txt, a) { g.save(); g.globalAlpha = a; g.font = F(800, 46); const w = g.measureText(txt).width + 70; g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(x - w / 2, y - 50, w, 100, 50); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 40, y + 48); g.lineTo(x - 70, y + 110); g.lineTo(x + 5, y + 50); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(txt, x, y + 16); g.restore(); }
export function airLines(g, hp, u, br) { g.save(); g.strokeStyle = `rgba(255,240,200,${.35 + .3 * br})`; g.lineWidth = 3; g.setLineDash([16, 14]); g.lineDashOffset = -u * 60 * (br > .5 ? 1 : -1); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(hp[0] + 60, hp[1] + 30 + i * 10); g.bezierCurveTo(hp[0] + 140, hp[1] + 20 + i * 14, hp[0] + 170, hp[1] + 80, hp[0] + 240, hp[1] + 60 + i * 12); g.stroke(); } g.restore(); }
export function dizzyStars(g, hp, u) { g.save(); for (let i = 0; i < 5; i++) { const a = u * 4 + i / 5 * TAU, x = hp[0] + Math.cos(a) * 70, y = hp[1] - 60 + Math.sin(a) * 18; g.fillStyle = i % 2 ? '#ffd24a' : '#ffffff'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16, b = k / 10 * TAU - PI / 2; k ? g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r) : g.moveTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.fill(); } g.restore(); }
export function mirror(g, W, H, a) { g.save(); g.globalAlpha = a; const cx = W / 2, cy = H * .42, r = 300; g.fillStyle = 'rgba(10,4,6,.6)'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.ellipse(cx, cy, r, r * .55, 0, 0, TAU); g.clip();
  const gr = g.createRadialGradient(cx - 80, cy - 60, 20, cx, cy, r); gr.addColorStop(0, '#b82a48'); gr.addColorStop(1, '#4a0818'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.globalAlpha = a * .55; g.fillStyle = '#f0a868'; g.beginPath(); g.arc(cx, cy - 10, 110, 0, TAU); g.fill(); g.fillStyle = '#3a2418'; g.beginPath(); g.arc(cx, cy - 60, 115, PI, TAU); g.fill(); g.fillStyle = '#1a1210'; g.beginPath(); g.arc(cx - 35, cy - 5, 9, 0, TAU); g.arc(cx + 35, cy - 5, 9, 0, TAU); g.fill();
  g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(cx - 120, cy - 70, 70, 14, -.2, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = 'rgba(230,240,255,.9)'; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy, r, r * .55, 0, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.font = F(900, 50); g.textAlign = 'center'; g.fillText('liso como espelho', cx, cy + r * .55 + 90); g.restore(); }
export function endCard(g, W, H, u, d) { const a = sm(.2, .7, u); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,10,8,.35)'; g.fillRect(0, H * .72, W, H * .28);
  g.fillStyle = '#ffd24a'; g.font = F(900, 92); g.textAlign = 'center'; g.fillText('O GIRO: A ONDA', W / 2, H * .17); g.fillStyle = '#fff'; g.font = F(800, 44); g.fillText('episódio 1 · respirar pra não travar', W / 2, H * .17 + 62);
  g.fillStyle = '#fff'; g.font = F(900, 64); g.fillText('E TU, JÁ TRAVOU DE MEDO?', W / 2, H * .79); g.fillStyle = '#ffd24a'; g.font = F(900, 56); g.fillText('CONTA AÍ ↓', W / 2, H * .79 + 80); g.restore(); }
