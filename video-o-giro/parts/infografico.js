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

// =====================================================================
// INFOGRÁFICOS DO EP. 2 — RESSONÂNCIA (números reais, gráficos ao vivo)
// =====================================================================
const wave = (g, x, y, w, h, f, ph, col, lw = 4, amp = 1) => { g.save(); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 120; i++) { const q = i / 120; const yy = y + Math.sin(q * f * TAU + ph) * h * amp; i ? g.lineTo(x + q * w, yy) : g.moveTo(x + q * w, yy); } g.stroke(); g.restore(); };
const panel = (g, x, y, w, h, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(255,252,242,.9)'; g.strokeStyle = 'rgba(120,80,40,.3)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); g.stroke(); g.restore(); };
const txt = (g, s, x, y, size = 28, col = INK, w = 800, al = 'left', a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = col; g.font = F(w, size); g.textAlign = al; g.fillText(s, x, y); g.restore(); };
function glass(g, cx, cy, s, def = 0, ph = 0, broken = 0) {   // taça de cristal; def = deformação elíptica da borda (exagerada no desenho)
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = 'rgba(150,40,60,.55)'; g.beginPath(); g.moveTo(-46, -40); g.quadraticCurveTo(0, 18, 46, -40); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(60,80,110,.85)'; g.lineWidth = 3.5; g.fillStyle = 'rgba(200,225,245,.25)';
  const rx = 62 * (1 + def * Math.sin(ph)), ry = 14 * (1 - def * Math.sin(ph) * .6);
  if (!broken) { g.beginPath(); g.moveTo(-rx, -90); g.bezierCurveTo(-rx, 10, -14, 30, -6, 40); g.lineTo(6, 40); g.bezierCurveTo(14, 30, rx, 10, rx, -90); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, -90, rx, ry, 0, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-rx * .7, -70); g.quadraticCurveTo(-rx * .75, -20, -20, 8); g.stroke(); }
  else { g.fillStyle = 'rgba(200,225,245,.7)'; g.strokeStyle = 'rgba(60,80,110,.8)'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 40 + broken * 160; g.save(); g.translate(Math.cos(a) * r, -60 + Math.sin(a) * r * .7 + broken * broken * 60); g.rotate(a + broken * 6); g.beginPath(); g.moveTo(-12, -8); g.lineTo(14, -4); g.lineTo(2, 14); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  g.strokeStyle = 'rgba(60,80,110,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, 120); g.stroke(); g.beginPath(); g.ellipse(0, 122, 44, 9, 0, 0, TAU); g.stroke();
  g.restore(); }

export function freqNatural(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'FREQUÊNCIA NATURAL', 'tudo que balança tem o seu próprio ritmo');
  g.save(); g.globalAlpha = a; const x = B.x + 40, w = B.w - 80;
  // 1) pêndulo de 1 m: f = (1/2π)·√(g/L) = 0,50 Hz
  const a1 = sm(.3, .8, u); panel(g, x, 400, w, 330, a1);
  { const px = x + 170, py = 430, L = 230, th = .42 * Math.sin(u * TAU * .5); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px - 60, py); g.lineTo(px + 60, py); g.stroke();
    g.strokeStyle = 'rgba(42,28,20,.25)'; g.setLineDash([8, 8]); g.beginPath(); g.arc(px, py, L, PI / 2 - .42, PI / 2 + .42); g.stroke(); g.setLineDash([]);
    const bx = px + Math.sin(th) * L, by = py + Math.cos(th) * L; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(bx, by, 26, 0, TAU); g.fill();
    txt(g, 'PÊNDULO DE 1 m', x + 340, 470, 34, INK, 900, 'left', a1); txt(g, '0,5 Hz', x + 340, 535, 64, RED, 900, 'left', a1); txt(g, '1 vai-e-volta a cada 2 segundos', x + 340, 580, 26, INK, 700, 'left', a1);
    wave(g, x + 340, 650, 520, 34, 2, -u * TAU * .5 * 2, RED, 4); txt(g, 'f = (1/2π)·√(g/L)', x + 340, 712, 24, 'rgba(42,28,20,.6)', 700, 'left', a1); }
  // 2) régua presa na mesa: ~15 Hz
  const a2 = sm(1.2, 1.7, u); panel(g, x, 760, w, 280, a2);
  { g.globalAlpha = a * a2; g.fillStyle = '#8a5a34'; g.fillRect(x + 30, 900, 150, 60); g.fillStyle = '#a0a8b0'; const tip = Math.sin(u * TAU * 15) * 40;
    g.beginPath(); g.moveTo(x + 150, 893); g.quadraticCurveTo(x + 230, 893 + tip * .35, x + 310, 893 + tip); g.lineTo(x + 310, 905 + tip); g.quadraticCurveTo(x + 230, 905 + tip * .35, x + 150, 905); g.fill();
    g.fillStyle = 'rgba(160,168,176,.25)'; g.beginPath(); g.moveTo(x + 150, 893); g.lineTo(x + 310, 853); g.lineTo(x + 310, 945); g.closePath(); g.fill();
    txt(g, 'RÉGUA DE AÇO PRESA', x + 340, 830, 34, INK, 900); txt(g, '~15 Hz', x + 340, 895, 64, BLUE, 900); txt(g, '15 vai-e-voltas por segundo', x + 340, 940, 26); wave(g, x + 340, 995, 520, 26, 15, -u * 40, BLUE, 3); }
  // 3) taça de cristal: ~600 Hz
  const a3 = sm(2.2, 2.7, u); panel(g, x, 1070, w, 330, a3);
  { g.globalAlpha = a * a3; glass(g, x + 160, 1210, 1.05, .05, u * 90); txt(g, 'TAÇA DE CRISTAL', x + 340, 1140, 34, INK, 900); txt(g, '~600 Hz', x + 340, 1205, 64, GOLD, 900);
    txt(g, 'a borda vibra 600 vezes por segundo', x + 340, 1250, 26); txt(g, '(é a nota que ela "canta": quase um Ré)', x + 340, 1288, 24, 'rgba(42,28,20,.6)', 700); wave(g, x + 340, 1350, 520, 26, 60, -u * 200, GOLD, 2.5); }
  g.globalAlpha = a * sm(3.2, 3.7, u); txt(g, 'quanto MAIS leve e rígido, MAIS rápido o ritmo', W / 2, 1470, 32, INK, 900, 'center');
  txt(g, 'Hz (hertz) = vai-e-voltas por segundo', W / 2, 1520, 28, 'rgba(42,28,20,.65)', 700, 'center'); g.restore(); }

export function balanco(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'O BALANÇO', 'empurrão pequeno no ritmo certo vai somando');
  g.save(); g.globalAlpha = a; const x = B.x + 40, w = B.w - 80, T = 2.0, n = Math.floor(u / T * 2);   // período 2 s; empurra a cada volta
  // amplitude cresce a cada empurrão no ritmo (até 6 empurrões)
  const kIn = Math.min(6, Math.floor(u / T)), ampIn = .08 + kIn * .06, th = ampIn * Math.sin(u * TAU / T);
  panel(g, x, 380, w, 520);
  const px = W / 2, py = 410, L = 380; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(px - 220, py); g.lineTo(px + 220, py); g.stroke(); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(px + s * 220, py); g.lineTo(px + s * 260, py + 470); g.stroke(); });
  g.strokeStyle = 'rgba(42,28,20,.2)'; g.setLineDash([10, 10]); g.lineWidth = 3; g.beginPath(); g.arc(px, py, L, PI / 2 - .5, PI / 2 + .5); g.stroke(); g.setLineDash([]);
  const sx = px + Math.sin(th) * L, sy = py + Math.cos(th) * L; g.strokeStyle = '#6a4a2a'; g.lineWidth = 4; [-30, 30].forEach(o => { g.beginPath(); g.moveTo(px + o, py); g.lineTo(sx + o * Math.cos(th), sy - o * Math.sin(th)); g.stroke(); });
  g.save(); g.translate(sx, sy); g.rotate(-th); g.fillStyle = '#8a5a34'; g.fillRect(-50, -8, 100, 16); g.fillStyle = SKIN; g.beginPath(); g.arc(0, -78, 26, 0, TAU); g.fill(); g.fillStyle = BLUE; g.beginPath(); g.roundRect(-20, -54, 40, 50, 10); g.fill(); g.restore();
  // a mão empurra no ponto mais alto de trás (o momento certo)
  const ph = (u / T) % 1, push = ph > .72 && ph < .82 && kIn < 6;
  if (push) { const hx = px + Math.sin(-ampIn) * L - 70, hy = py + Math.cos(-ampIn) * L - 40; arrow(g, hx - 80, hy, hx, hy, RED, 8); txt(g, 'EMPURRA!', hx - 90, hy - 30, 34, RED, 900, 'center'); }
  txt(g, `empurrões no ritmo: ${kIn}`, x + 30, 870, 30, INK, 900); txt(g, `altura do balanço: ${Math.round(ampIn * 100 * 1.6)} cm`, x + w - 30, 870, 30, RED, 900, 'right');
  // gráfico: no ritmo (cresce) × fora do ritmo (não sai do lugar)
  panel(g, x, 930, w, 470); const gx = x + 70, gy = 1180, gw = w - 120, gh = 170;
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(gx, gy - gh - 20); g.lineTo(gx, gy + gh); g.moveTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke(); txt(g, 'tempo →', gx + gw, gy + 40, 24, INK, 700, 'right'); txt(g, 'altura', gx - 10, gy - gh - 30, 24, INK, 700, 'left');
  const span = 12, now = Math.min(u, span); [[RED, true], [BLUE, false]].forEach(([c, inR]) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 300; i++) { const tt = i / 300 * now, k = Math.min(6, Math.floor(tt / T));
      const amp = inR ? .08 + k * .06 : .08 + .03 * Math.abs(Math.sin(tt * .9)), yy = gy - Math.sin(tt * TAU / T) * amp / .44 * gh; i ? g.lineTo(gx + tt / span * gw, yy) : g.moveTo(gx, yy); } g.stroke(); });
  txt(g, '● no ritmo: cresce a cada volta', gx + 10, 1390, 28, RED, 900); txt(g, '● fora do ritmo: um empurrão desfaz o outro', gx + 10, 1350 - 0, 28, BLUE, 900);
  g.restore(); }

export function ressonancia(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'RESSONÂNCIA', 'quando o ritmo de fora bate com o ritmo natural');
  g.save(); g.globalAlpha = a; const x = B.x + 40, w = B.w - 80;
  // a voz varre o tom de 400 Hz até 600 Hz (o tom da taça)
  const f = lerp(400, 600, sm(.6, 3.6, u)), resp = (ff) => 1 / Math.sqrt((1 - (ff / 600) ** 2) ** 2 + (2 * .02 * ff / 600) ** 2), A = resp(f) / resp(600);
  panel(g, x, 380, w, 560); const gx = x + 80, gy = 860, gw = w - 140, gh = 400;
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(gx, gy - gh - 10); g.lineTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke();
  txt(g, 'tom da voz (Hz) →', gx + gw, gy + 44, 24, INK, 700, 'right'); txt(g, 'quanto a borda vibra', gx + 6, gy - gh - 20, 24, INK, 700); [400, 500, 600, 700, 800].forEach(v => { const xx = gx + (v - 400) / 400 * gw; txt(g, String(v), xx, gy + 30, 22, INK, 700, 'center'); });
  g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 400; i++) { const ff = 400 + i; const yy = gy - Math.min(1, resp(ff) / resp(600)) * gh; i ? g.lineTo(gx + i / 400 * gw, yy) : g.moveTo(gx, yy); } g.stroke();
  const mx = gx + (f - 400) / 400 * gw, my = gy - A * gh; g.fillStyle = RED; g.beginPath(); g.arc(mx, my, 14, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,48,42,.4)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(mx, gy); g.lineTo(mx, my); g.stroke(); g.setLineDash([]);
  txt(g, `${Math.round(f)} Hz`, mx, my - 26, 30, RED, 900, 'center'); if (f > 590) txt(g, 'PICO!', gx + gw * .5 + 90, gy - gh + 40, 40, GOLD, 900, 'left');
  // boca + ondas sonoras → taça
  panel(g, x, 970, w, 430); const brk = sm(4.3, 5.2, u);
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(x + 120, 1180, 70, 90, 0, 0, TAU); g.fill(); g.fillStyle = '#5a1a1a'; g.beginPath(); g.ellipse(x + 175, 1200, 20, 26, 0, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) { const r = ((u * 1.6 + i / 6) % 1) * 300; g.strokeStyle = `rgba(42,106,168,${.6 * (1 - r / 300)})`; g.lineWidth = 4; g.beginPath(); g.arc(x + 190, 1200, r + 20, -.5, .5); g.stroke(); }
  txt(g, 'voz forte: ~105 dB', x + 30, 1380, 26, BLUE, 900);
  glass(g, x + w - 200, 1190, 1.5, brk > 0 ? 0 : .02 + A * .22, u * 70, brk);
  txt(g, brk > 0 ? 'CRACK! a borda entortou demais' : A > .5 ? 'no tom: a borda entorta cada vez mais' : 'fora do tom: quase nada', x + w - 30, 1380, 26, brk > 0 || A > .5 ? RED : INK, 900, 'right');
  g.restore(); }

export function broughton(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'ISSO EXISTE · 1831', 'ponte de Broughton, perto de Manchester, Inglaterra');
  g.save(); g.globalAlpha = a; const x = B.x + 40, w = B.w - 80;
  panel(g, x, 380, w, 640); const k = sm(.4, 4.6, u), fail = sm(4.6, 5.0, u), amp = 6 + k * 34;
  const L0 = x + 60, L1 = x + w - 60, deckY = 820; g.fillStyle = '#9aa4a8'; g.fillRect(L0 - 50, deckY - 260, 60, 400); g.fillRect(L1 - 10, deckY - 260, 60, 400);   // torres de pedra
  g.fillStyle = 'rgba(42,106,168,.25)'; g.fillRect(x + 10, deckY + 110, w - 20, 80); wave(g, x + 10, deckY + 120, w - 20, 6, 5, u * 2, 'rgba(42,106,168,.6)', 3);
  const dy = (q) => Math.sin(q * PI) * amp * Math.sin(u * TAU * 1.9) + (q > .85 ? fail * (q - .85) / .15 * 140 : 0);
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; const yy = deckY - 250 + Math.pow(2 * q - 1, 2) * 210 + dy(q) * .3; i ? g.lineTo(L0 + q * (L1 - L0), yy) : g.moveTo(L0, deckY - 250); } g.stroke();   // corrente
  g.lineWidth = 2; for (let i = 1; i < 20; i++) { const q = i / 20, xx = L0 + q * (L1 - L0); g.beginPath(); g.moveTo(xx, deckY - 250 + Math.pow(2 * q - 1, 2) * 210 + dy(q) * .3); g.lineTo(xx, deckY + dy(q)); g.stroke(); }
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 14; g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; i ? g.lineTo(L0 + q * (L1 - L0), deckY + dy(q)) : g.moveTo(L0, deckY + dy(0)); } g.stroke();
  // 74 soldados marchando no passo (pontos em fileiras), botas batendo juntas
  const step = Math.floor(u * 1.9 * 2) % 2; for (let i = 0; i < 37; i++) for (let r = 0; r < 2; r++) { const q = .08 + i / 37 * .84, xx = L0 + q * (L1 - L0); g.fillStyle = r ? '#a8282a' : '#c8302a'; g.fillRect(xx - 5 + r * 4, deckY + dy(q) - 34 - (step === (i + r) % 2 ? 4 : 0), 10, 26); g.fillStyle = '#1a1a1a'; g.fillRect(xx - 6 + r * 4, deckY + dy(q) - 44, 12, 10); }
  if (fail > 0) { g.fillStyle = GOLD; for (let i = 0; i < 10; i++) { const s = fail * 80; g.fillRect(L1 - 70 + Math.cos(i) * s, deckY - 240 + Math.sin(i * 2) * s, 6, 6); } txt(g, 'um parafuso da corrente rompeu!', L1 - 20, deckY - 280, 30, RED, 900, 'right', fail); }
  txt(g, '74 soldados', x + 40, 430 + 40, 34, RED, 900); txt(g, 'marchando NO PASSO, ~2 passos por segundo', x + 40, 510, 26);
  // fatos
  panel(g, x, 1050, w, 350); txt(g, '12 de abril de 1831', x + 30, 1110, 34, INK, 900);
  txt(g, '• o passo de todo mundo junto batia no ritmo da ponte', x + 30, 1170, 27); txt(g, '• cada passada somava balanço (igual ao balanço do parquinho)', x + 30, 1215, 27);
  txt(g, '• a ponte cedeu e os soldados caíram no rio', x + 30, 1260, 27); txt(g, 'desde então, o exército manda QUEBRAR O PASSO', x + 30, 1340, 30, RED, 900);
  g.restore(); }

export function millennium(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'ISSO EXISTE · 2000', 'Millennium Bridge, Londres');
  g.save(); g.globalAlpha = a; const x = B.x + 40, w = B.w - 80;
  panel(g, x, 380, w, 560); const k = sm(.5, 4.0, u), sway = Math.sin(u * TAU * 1.0) * (8 + k * 40);
  // ponte vista de cima: a multidão balança pro lado junto com ela
  const by = 660; g.save(); g.translate(sway, 0); g.fillStyle = '#b8c0c8'; g.beginPath(); g.moveTo(x + 40, by - 30); g.quadraticCurveTo(W / 2, by - 50 + sway * .2, x + w - 40, by - 30); g.lineTo(x + w - 40, by + 30); g.quadraticCurveTo(W / 2, by + 10 + sway * .2, x + 40, by + 30); g.fill();
  const R = (i) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1; for (let i = 0; i < 90; i++) { const xx = x + 60 + R(i) * (w - 120), yy = by - 22 + R(i + 9) * 40 + Math.sin(u * TAU + (k > .5 ? 0 : i)) * 4; g.fillStyle = ['#c8302a', '#2a6aa8', '#e8a820', '#3a3a3a'][i % 4]; g.beginPath(); g.arc(xx, yy, 6, 0, TAU); g.fill(); } g.restore();
  g.fillStyle = 'rgba(42,106,168,.2)'; g.fillRect(x + 10, by - 125, w - 20, 60); g.fillRect(x + 10, by + 60, w - 20, 60); txt(g, 'rio Tâmisa', x + w - 30, by - 75, 24, BLUE, 800, 'right');
  arrow(g, W / 2 - 60, by + 160, W / 2 - 60 + sway * 2.2, by + 160, RED, 6); txt(g, `balanço pro lado: até 7 cm`, W / 2, by + 230, 30, RED, 900, 'center');
  txt(g, 'o povo andando...', x + 30, 450, 30, INK, 900); txt(g, 'inaugurada em 10/06/2000 · fechada 2 dias depois', x + 30, 495, 26);
  // o ciclo que realimenta
  panel(g, x, 970, w, 430); const cx = W / 2, cy = 1185, R2 = 150, steps = ['a ponte balança\num pouquinho', 'as pessoas abrem\nas pernas pra\nse equilibrar', 'os passos ficam\nNO MESMO RITMO', 'a ponte balança\nAINDA MAIS'];
  const act = Math.floor(u * 1.2) % 4; steps.forEach((s, i) => { const an = -PI / 2 + i * PI / 2, px = cx + Math.cos(an) * R2 * 1.9, py = cy + Math.sin(an) * R2 * .95; const on = i === act;
    s.split('\n').forEach((ln, j, arr) => txt(g, ln, px, py + (j - (arr.length - 1) / 2) * 30 + 10, on ? 28 : 25, on ? RED : INK, on ? 900 : 700, 'center')); });
  g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 80, u * 3, u * 3 + PI * 1.6); g.stroke(); txt(g, 'ciclo', cx, cy + 10, 26, GOLD, 900, 'center');
  txt(g, 'consertaram em 2002 com dezenas de amortecedores', W / 2, 1385, 26, 'rgba(42,28,20,.7)', 800, 'center');
  g.restore(); }

export function endCard2(g, W, H, u, d) { const a = sm(.2, .7, u); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,10,8,.35)'; g.fillRect(0, H * .72, W, H * .28);
  g.fillStyle = '#ffd24a'; g.font = F(900, 92); g.textAlign = 'center'; g.fillText('O GIRO: A ONDA', W / 2, H * .17); g.fillStyle = '#fff'; g.font = F(800, 44); g.fillText('episódio 2 · o ritmo certo', W / 2, H * .17 + 62);
  g.fillStyle = '#fff'; g.font = F(900, 60); g.fillText('E TU, JÁ SENTIU UMA', W / 2, H * .785); g.fillText('PONTE BALANÇAR?', W / 2, H * .785 + 66); g.fillStyle = '#ffd24a'; g.font = F(900, 56); g.fillText('CONTA AÍ ↓', W / 2, H * .785 + 146); g.restore(); }
