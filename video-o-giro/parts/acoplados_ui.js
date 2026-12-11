// ACOPLADOS · camadas de tela: o app FLUXO (rede social fictícia), a varredura do Instituto Valéria, o termômetro do corpo
// da Lia, os efeitos do poder (fluxo de calor, gelo, vapor, mãos em brasa) e os infográficos de termodinâmica.
const PI = Math.PI, TAU = PI * 2;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const F = (w, s) => `${w} ${s}px RC, sans-serif`;
const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : n >= 1e3 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0).replace('.', ',') + ' mil' : String(Math.round(n));
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// ---------- marca do FLUXO: onda dupla laranja→ciano dentro de um "F" arredondado ----------
function logo(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); const gr = g.createLinearGradient(-30, -30, 30, 30); gr.addColorStop(0, '#ff7a1a'); gr.addColorStop(1, '#1ad8e8'); g.fillStyle = gr; rr(g, -30, -30, 60, 60, 16); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 18); g.lineTo(-14, -16); g.quadraticCurveTo(-14, -20, -8, -20); g.lineTo(16, -20); g.stroke();
  g.beginPath(); g.moveTo(-14, 0); g.bezierCurveTo(-6, -10, 2, 10, 14, 0); g.stroke(); g.restore(); }
// ---------- ícones ----------
const heart = (g, x, y, s, fill) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-26, -6, -14, -26, 0, -12); g.bezierCurveTo(14, -26, 26, -6, 0, 12); g.closePath(); g.fillStyle = fill; g.fill(); g.restore(); };
const bubbleI = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -2, 20, 16, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-8, 10); g.lineTo(-14, 20); g.lineTo(2, 12); g.fill(); g.fillStyle = '#222'; [-8, 0, 8].forEach(dx => { g.beginPath(); g.arc(dx, -2, 2.5, 0, TAU); g.fill(); }); g.restore(); };
const shareI = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(18, -4); g.lineTo(-2, -20); g.lineTo(-2, -10); g.quadraticCurveTo(-20, -8, -20, 14); g.quadraticCurveTo(-12, 0, -2, 2); g.lineTo(-2, 12); g.closePath(); g.fill(); g.restore(); };
const saveI = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-12, -18); g.lineTo(12, -18); g.lineTo(12, 18); g.lineTo(0, 8); g.lineTo(-12, 18); g.closePath(); g.fill(); g.restore(); };
const avatar = (g, x, y, r, col = '#d02a2a', ring = true) => { g.save(); if (ring) { const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#ff7a1a'); gr.addColorStop(1, '#1ad8e8'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.fill(); }
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#f0f0f0'; g.beginPath(); g.arc(x, y - r * .1, r * .62, PI, TAU); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(x - r * .62, y - r * .12, r * 1.24, r * .2); g.restore(); };

// =====================================================================
// FLUXO: interface sobre o quadro (o próprio vídeo vertical é o conteúdo). u = tempo no plano; o = { views0, views1, t0, t1, caption, user, comments, sheet }
// =====================================================================
export function fluxo(g, W, H, u, o) {
  const a = sm(0, .25, u), views = Math.round(lerp(o.views0, o.views1, sm(o.t0, o.t1, u) ** 1.6)), likes = Math.round(views * .086), coms = Math.round(views * .0042), shares = Math.round(views * .011);
  g.save(); g.globalAlpha = a;
  // degradês de legibilidade em cima e embaixo
  let gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 260);
  gr = g.createLinearGradient(0, H - 620, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = gr; g.fillRect(0, H - 620, W, 620);
  // barra de status do celular
  g.fillStyle = '#fff'; g.font = F(700, 30); g.textAlign = 'left'; g.fillText(o.clock ?? '15:47', 48, 52); g.textAlign = 'right'; g.fillText('4G  87%', W - 48, 52); g.fillRect(W - 46, 34, 6, 20);
  // topo: logo + abas
  logo(g, 74, 118, .8); g.font = F(800, 34); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('Seguindo', W / 2 - 110, 128); g.fillStyle = '#fff'; g.fillText('Pra Você', W / 2 + 90, 128); g.fillRect(W / 2 + 60, 142, 60, 5);
  g.textAlign = 'right'; g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 70, 116, 16, 0, TAU); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.moveTo(W - 58, 128); g.lineTo(W - 46, 140); g.stroke();
  // selo de alta: "🔥 EM ALTA · SP"
  if (views > 100000) { g.fillStyle = 'rgba(255,90,30,.92)'; rr(g, W / 2 - 150, 176, 300, 50, 25); g.fill(); g.fillStyle = '#fff'; g.font = F(900, 28); g.textAlign = 'center'; g.fillText('🔥 EM ALTA · SÃO PAULO', W / 2, 211); }
  // coluna da direita: avatar, curtir, comentar, salvar, compartilhar
  const cx = W - 86; avatar(g, cx, H - 940, 44, '#c83a2a'); g.fillStyle = '#ff2a5a'; g.beginPath(); g.arc(cx, H - 892, 15, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 8, H - 894, 16, 4); g.fillRect(cx - 2, H - 900, 4, 16);
  const pulse = o.likePulse ? 1 + .25 * Math.max(0, Math.sin(u * 9)) : 1;
  heart(g, cx, H - 790, 2.0 * pulse, o.liked ? '#ff2a5a' : '#fff'); g.fillStyle = '#fff'; g.font = F(800, 30); g.textAlign = 'center'; g.fillText(fmt(likes), cx, H - 735);
  bubbleI(g, cx, H - 660, 1.7); g.fillText(fmt(coms), cx, H - 605); saveI(g, cx, H - 540, 1.6); g.fillText(fmt(Math.round(views * .0061)), cx, H - 485); shareI(g, cx, H - 420, 1.7); g.fillText(fmt(shares), cx, H - 365);
  // disco de áudio girando
  g.save(); g.translate(cx, H - 270); g.rotate(u * 2); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); g.fillStyle = '#c83a2a'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.restore();
  // rodapé: usuário, legenda, áudio rolando, visualizações
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = F(900, 38); g.fillText(o.user, 44, H - 330); g.font = F(700, 34); const cap = o.caption.split('\n'); cap.forEach((ln, i) => g.fillText(ln, 44, H - 280 + i * 44));
  g.font = F(600, 28); g.fillStyle = 'rgba(255,255,255,.85)'; g.save(); g.beginPath(); g.rect(44, H - 200, 560, 40); g.clip(); g.fillText('♫ som original · ' + o.user + ' · som original · ' + o.user, 44 - (u * 60) % 420, H - 170); g.restore();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.font = F(900, 32); g.fillText('▶ ' + fmt(views) + ' visualizações', 44, H - 120);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, H - 70, W, 5); g.fillStyle = '#fff'; g.fillRect(0, H - 70, W * ((u * .2) % 1), 5);
  // comentários subindo (balões flutuantes à esquerda)
  (o.comments || []).forEach((c, i) => { const t0 = o.c0 + i * o.cdt, k = u - t0; if (k < 0 || k > 3.2) return; const y = H - 470 - k * 140, al = Math.min(1, k * 4) * (1 - sm(2.4, 3.2, k)); g.save(); g.globalAlpha = a * al;
    avatar(g, 74, y - 12, 22, ['#3a6ac8', '#c8a03a', '#3a9a5a', '#8a3ac8', '#c83a6a'][i % 5], false); g.font = F(800, 28); const tw = g.measureText(c).width; g.fillStyle = 'rgba(20,20,24,.72)'; rr(g, 108, y - 46, tw + 40, 64, 20); g.fill(); g.fillStyle = '#fff'; g.fillText(c, 128, y - 4); g.restore(); });
  g.restore();
  return views;
}

// =====================================================================
// VARREDURA DO INSTITUTO (desenhada nas telas da parede e como HUD): análise do vídeo, vetores de fluxo, confiança, mapa, ficha
// =====================================================================
export function scanScreen(cv, kind, u, img) { const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.fillStyle = '#05080e'; g.fillRect(0, 0, W, H);
  const hud = (t, x, y, s = 18, c = '#7ad8ff') => { g.fillStyle = c; g.font = F(700, s); g.textAlign = 'left'; g.fillText(t, x, y); };
  if (kind === 'video' || kind === 'vectors') { if (img) g.drawImage(img, 0, 0, W, H); else { g.fillStyle = '#2a1a14'; g.fillRect(0, 0, W, H); }
    g.fillStyle = 'rgba(0,10,20,.25)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(122,216,255,.35)'; g.lineWidth = 1; for (let y = 0; y < H; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    if (kind === 'vectors') { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r0 = 140 - ((u * 60 + i * 13) % 120), cx = W * .5, cy = H * .55; const x0 = cx + Math.cos(a) * (r0 + 30), y0 = cy + Math.sin(a) * (r0 + 30) * .7, x1 = cx + Math.cos(a) * r0, y1 = cy + Math.sin(a) * r0 * .7;
        g.strokeStyle = '#ff6a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = '#ff6a2a'; g.beginPath(); g.arc(x1, y1, 3, 0, TAU); g.fill(); }
      g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.strokeRect(W * .36, H * .3, W * .28, H * .5); hud('FUMAÇA → MÃOS (contrário da convecção)', 12, H - 14, 17, '#ffd24a'); }
    hud('● FLUXO / @ruiboy.entregas', 12, 24, 16); hud(`QUADRO ${Math.floor(u * 30) + 1840}`, W - 150, 24, 16); return; }
  if (kind === 'thermal') { const gr = g.createRadialGradient(W * .5, H * .55, 10, W * .5, H * .55, W * .6); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(.2, '#ff8a1a'); gr.addColorStop(.45, '#c81a4a'); gr.addColorStop(.75, '#3a1a8a'); gr.addColorStop(1, '#0a0a3a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0a1aa8'; g.beginPath(); g.ellipse(W * .5, H * .62, 40, 26, 0, 0, TAU); g.fill(); hud('MAPA TÉRMICO ESTIMADO', 12, 24); hud('mão: 41 °C   chama: 380 °C → 90 °C em 1,2 s', 12, H - 14, 16, '#fff'); return; }
  if (kind === 'conf') { hud('ANÁLISE DE ANOMALIA', 16, 34, 24); const v = sm(0, 2.5, u) * .94; g.fillStyle = '#1a2a3a'; g.fillRect(16, 70, W - 32, 34); g.fillStyle = v > .9 ? '#ff3a3a' : '#ffd24a'; g.fillRect(16, 70, (W - 32) * v, 34);
    hud(`CONFIANÇA ${Math.round(v * 100)}%`, 16, 140, 28, v > .9 ? '#ff6a6a' : '#ffd24a'); ['✔ não é efeito de edição', '✔ não é IA generativa (ruído do sensor ok)', '✔ fumaça contra o fluxo térmico', '✔ 3 ângulos independentes'].forEach((s2, i) => { if (u > .6 + i * .5) hud(s2, 16, 190 + i * 28, 19, '#9affb0'); }); return; }
  if (kind === 'map') { g.fillStyle = '#0a1420'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e3a5a'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, i * 40 + 10); g.lineTo(W, i * 40 + 30); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 20, H); g.stroke(); }
    const k = sm(.3, 2.0, u), cx = lerp(W * .8, W * .45, k), cy = lerp(H * .2, H * .52, k); g.strokeStyle = '#ff3a3a'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 30 + 20 * Math.sin(u * 6), 0, TAU); g.stroke(); g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(cx, cy, 7, 0, TAU); g.fill();
    hud('GEOLOCALIZAÇÃO', 12, 26); if (k > .95) hud('R. GALVÃO BUENO · LIBERDADE', 12, H - 40, 22, '#ff8a8a'); if (k > .95) hud('pistas: lanternas vermelhas · placa "MITSUKO" · ônibus 2201', 12, H - 14, 15, '#9ab8d8'); return; }
  if (kind === 'face') { if (img) { g.save(); g.filter = 'grayscale(1) contrast(1.3)'; g.drawImage(img, img.width * .35, img.height * .25, img.width * .3, img.height * .25, 0, 0, W * .5, H); g.restore(); }
    g.strokeStyle = '#7ad8ff'; g.lineWidth = 2; g.strokeRect(W * .08, H * .12, W * .34, H * .7); hud('IDENTIFICAÇÃO', W * .55, 40, 22); ['nome: LIA ?', 'idade est.: 18–21', 'entregadora (bag "RANGO")', 'bike azul aro 26'].forEach((s2, i) => { if (u > .5 + i * .4) hud(s2, W * .55, 90 + i * 34, 19, '#d8ecff'); }); return; }
  if (kind === 'file') { g.fillStyle = '#0a0e16'; g.fillRect(0, 0, W, H); g.fillStyle = '#c81a2a'; g.fillRect(0, 0, W, 46); hud('ARQUIVO · ACOPLADO Nº 0417', 14, 32, 22, '#fff');
    ['NOME: LIA', 'ACOPLAMENTO: CALOR', 'RISCO: MÉDIO', 'PRIORIDADE: ALTA'].forEach((s2, i) => hud(s2, 20, 100 + i * 42, 26, i === 3 ? '#ff5a5a' : '#e8f2ff')); return; }
  if (kind === 'feed') { for (let i = 0; i < 6; i++) { const x = (i % 3) * W / 3, y = Math.floor(i / 3) * H / 2; g.fillStyle = ['#2a1a14', '#14202a', '#2a2a14', '#1a142a', '#142a1a', '#2a141a'][i]; g.fillRect(x + 3, y + 3, W / 3 - 6, H / 2 - 6); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = F(700, 14); g.fillText(['#calor', '#ovni', '#poste', '#gelo', '#luz', '#imã'][i], x + 10, y + 22); g.fillStyle = i === 0 ? '#ff3a3a' : 'rgba(122,216,255,.6)'; g.fillRect(x + 8, y + H / 2 - 18, (W / 3 - 20) * (i === 0 ? .94 : .1 + .3 * ((i * 37) % 10) / 10), 6); }
    hud('VARREDURA · 2,4 mi vídeos/h', 10, H - 8, 16); }
}

// =====================================================================
// TERMÔMETRO DO CORPO DA LIA (HUD lateral): 33–42 °C, zonas azul (hipotermia < 35) e vermelha (febre > 40)
// =====================================================================
export function thermo(g, W, H, temp, a = 1, name = 'Lia', tag = 'CALOR') { if (a <= .01) return; g.save(); g.globalAlpha = a; const x = 40, y = 120, w = 560, h = 104;
  const tc = cl(temp, 33, 42), col = tc > 39.5 ? '#ff4a2a' : tc < 35.5 ? '#3a9aff' : '#ffb03a';
  g.fillStyle = 'rgba(14,20,30,.82)'; rr(g, x, y, w, h, 18); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.stroke();
  // ícone: chama dentro de um losango
  g.save(); g.translate(x + 52, y + 52); g.rotate(PI / 4); g.fillStyle = '#2a1a1a'; rr(g, -30, -30, 60, 60, 10); g.fill(); g.strokeStyle = col; g.lineWidth = 4; g.stroke(); g.restore();
  g.fillStyle = col; g.beginPath(); g.moveTo(x + 52, y + 26); g.quadraticCurveTo(x + 74, y + 54, x + 58, y + 74); g.quadraticCurveTo(x + 52, y + 64, x + 46, y + 74); g.quadraticCurveTo(x + 30, y + 54, x + 52, y + 26); g.fill();
  g.fillStyle = '#fff'; g.font = F(900, 32); g.textAlign = 'left'; g.fillText(name, x + 100, y + 42); g.fillStyle = col; g.font = F(900, 22); g.fillText(tag, x + 100 + g.measureText(name).width * 1.45 + 14, y + 40);
  // barra de temperatura com zonas
  const bx = x + 100, by = y + 58, bw = w - 220, bh = 26, X = (c) => bx + (c - 33) / 9 * bw; g.fillStyle = '#1e2a38'; rr(g, bx, by, bw, bh, 13); g.fill();
  g.fillStyle = 'rgba(58,154,255,.35)'; g.fillRect(bx, by, X(35) - bx, bh); g.fillStyle = 'rgba(255,74,42,.35)'; g.fillRect(X(40), by, bx + bw - X(40), bh);
  const gr = g.createLinearGradient(bx, 0, X(tc), 0); gr.addColorStop(0, '#3a9aff'); gr.addColorStop(.5, '#ffb03a'); gr.addColorStop(1, col); g.fillStyle = gr; rr(g, bx + 3, by + 3, Math.max(10, X(tc) - bx - 6), bh - 6, 10); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; [35, 37, 40].forEach(c => g.fillRect(X(c) - 1, by - 4, 2, bh + 8));
  g.fillStyle = col; g.font = F(900, 34); g.textAlign = 'right'; g.fillText(tc.toFixed(1).replace('.', ',') + '°', x + w - 18, y + 82);
  if (tc > 39.5 || tc < 35.5) { g.font = F(900, 20); g.fillText(tc > 39.5 ? 'FEBRE' : 'HIPOTERMIA', x + w - 18, y + 40); }
  g.restore(); }
export function enemyPlate(g, W, H, name, hp, a = 1, tag = 'CAÇADOR') { if (a <= .01) return; g.save(); g.globalAlpha = a; const w = 440, h = 84, x = W - 40 - w, y = 120; g.fillStyle = 'rgba(30,14,14,.82)'; rr(g, x, y, w, h, 18); g.fill(); g.strokeStyle = 'rgba(255,120,100,.35)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff'; g.font = F(900, 30); g.textAlign = 'left'; g.fillText(name, x + 24, y + 36); g.fillStyle = '#ff7a5a'; g.font = F(900, 20); g.fillText(tag, x + 30 + g.measureText(name).width * 1.5, y + 34);
  g.fillStyle = '#2a1e1e'; rr(g, x + 24, y + 48, w - 48, 20, 10); g.fill(); g.fillStyle = '#e8402a'; rr(g, x + 26, y + 50, Math.max(8, (w - 52) * cl(hp)), 16, 8); g.fill(); g.restore(); }

// =====================================================================
// PODER: fluxo de calor (partículas de brasa correndo do alvo pra mão = esfriando o alvo; da mão pro alvo = esquentando)
// =====================================================================
export function heatFlow(g, a, b, u, k, dir = 1, cold = false) { if (k <= .01) return; g.save(); g.globalCompositeOperation = 'lighter';
  const n = 46; for (let i = 0; i < n; i++) { const ph = ((u * 1.4 + i / n) % 1), q = dir > 0 ? ph : 1 - ph, sw = Math.sin(i * 7.3 + u * 6) * 40 * (1 - Math.abs(q - .5) * 2);
    const x = lerp(a[0], b[0], q) + sw * .6, y = lerp(a[1], b[1], q) + sw - Math.sin(q * PI) * 60; const r = (3 + (i % 4) * 2) * (1 - q * .3);
    g.fillStyle = cold ? `rgba(150,210,255,${k * .8})` : `rgba(255,${120 + (i % 5) * 25},40,${k * .85})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.restore(); }
export function handGlow(g, p, k, cold = false) { if (k <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(p[0], p[1], 2, p[0], p[1], 120 * k); gr.addColorStop(0, cold ? 'rgba(210,240,255,.95)' : 'rgba(255,240,180,.95)'); gr.addColorStop(.35, cold ? 'rgba(90,170,255,.55)' : 'rgba(255,120,30,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], 120 * k, 0, TAU); g.fill(); g.restore(); }
export function frost(g, p, k, seed = 1) { if (k <= .01) return; g.save(); g.strokeStyle = `rgba(220,245,255,${.85 * k})`; g.lineWidth = 2.5; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + seed, L = (60 + (i % 3) * 30) * k; g.beginPath(); g.moveTo(p[0], p[1]); const x1 = p[0] + Math.cos(a) * L, y1 = p[1] + Math.sin(a) * L * .45; g.lineTo(x1, y1); g.stroke();
    for (let j = 1; j < 3; j++) { const q = j / 3, bx = p[0] + Math.cos(a) * L * q, by = p[1] + Math.sin(a) * L * .45 * q; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + .6) * 14 * k, by + Math.sin(a + .6) * 7 * k); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - .6) * 14 * k, by + Math.sin(a - .6) * 7 * k); g.stroke(); } } g.restore(); }
export function steam(g, p, k, u, spread = 1) { if (k <= .01) return; g.save(); for (let i = 0; i < 22; i++) { const q = ((u * .6 + i / 22) % 1), x = p[0] + Math.sin(i * 3.1 + u) * 120 * spread * q, y = p[1] - q * 420 * spread, r = (30 + q * 120) * spread; g.fillStyle = `rgba(230,235,245,${k * .32 * (1 - q)})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.restore(); }

// =====================================================================
// INFOGRÁFICOS (mesmo papel das séries anteriores, cor nova: grafite + laranja-brasa)
// =====================================================================
const INK = '#1e1a1a', HOT = '#e8501a', COLD = '#2a7ad8', PAPER = 'rgba(244,240,234,.95)';
function board(g, W, H, a, title, sub) { g.save(); g.globalAlpha = a;
  // fundo azul-petróleo com grade fina e pontinhos (estilo dos quadros da referência)
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0f3f52'); bg.addColorStop(1, '#0a2c3a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,200,220,.08)'; g.lineWidth = 1; for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = 'rgba(150,220,240,.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 263) % W, (i * 491) % H, 2 + (i % 3), 0, TAU); g.fill(); }
  // o quadro: creme claro, moldura dourada fina com losangos nos cantos
  const x = 60, y = 200, w = W - 120, h = H - 530; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.fillStyle = '#f4efe4'; rr(g, x, y, w, h, 14); g.fill(); g.shadowBlur = 0;
  g.strokeStyle = '#c8a860'; g.lineWidth = 4; rr(g, x, y, w, h, 14); g.stroke(); g.fillStyle = '#c8a860'; [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => { g.beginPath(); g.moveTo(cx, cy - 12); g.lineTo(cx + 12, cy); g.lineTo(cx, cy + 12); g.lineTo(cx - 12, cy); g.fill(); });
  g.fillStyle = HOT; rr(g, x + 34, y + 34, 12, 70, 6); g.fill(); g.fillStyle = INK; g.font = F(900, 50); g.textAlign = 'left'; g.fillText(title, x + 62, y + 82); g.fillStyle = 'rgba(30,26,26,.55)'; g.font = F(700, 28); g.fillText(sub, x + 64, y + 122);
  g.restore(); return { x, y, w, h }; }
const T = (g, s, x, y, size = 28, col = INK, wt = 800, al = 'left') => { g.fillStyle = col; g.font = F(wt, size); g.textAlign = al; g.fillText(s, x, y); };
const arrowH = (g, x0, y0, x1, y1, col, w = 8) => { const an = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(an - .45) * 26, y1 - Math.sin(an - .45) * 26); g.lineTo(x1 - Math.cos(an + .45) * 26, y1 - Math.sin(an + .45) * 26); g.fill(); g.restore(); };

export function primeiraLei(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, '1ª LEI DA TERMODINÂMICA', 'energia não se cria nem se destrói'); g.save(); g.globalAlpha = a;
  // xícara de café esfriando: 80 °C → 25 °C; setas de calor saindo pro ar; o ar esquenta um tiquinho
  const k = sm(.4, d - .8, u), tc = lerp(80, 26, k), cx = B.x + 230, cy = 700;
  g.fillStyle = '#f2ece4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 110, cy - 90); g.lineTo(cx + 110, cy - 90); g.lineTo(cx + 90, cy + 80); g.lineTo(cx - 90, cy + 80); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(cx + 125, cy - 10, 40, -PI / 2, PI / 2); g.stroke();
  g.fillStyle = `rgb(${lerp(120, 70, k)},${lerp(60, 40, k)},30)`; g.beginPath(); g.ellipse(cx, cy - 84, 104, 18, 0, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) { const q = ((u * .7 + i / 6) % 1), al = (1 - k) * (1 - q); arrowH(g, cx - 60 + i * 24, cy - 110 - q * 40, cx - 80 + i * 32, cy - 220 - q * 120, `rgba(232,80,26,${al})`, 6); }
  T(g, Math.round(tc) + ' °C', cx, cy + 150, 64, tc > 50 ? HOT : COLD, 900, 'center'); T(g, 'café', cx, cy + 190, 28, INK, 700, 'center');
  const ax = B.x + B.w - 230; g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(ax - 150, cy - 160, 300, 260); for (let i = 0; i < 30; i++) { const x = ax - 140 + ((i * 53) % 280), y = cy - 150 + ((i * 97) % 240); g.fillStyle = `rgba(232,80,26,${.15 + k * .5})`; g.beginPath(); g.arc(x + Math.sin(u * 3 + i) * 6, y, 6, 0, TAU); g.fill(); }
  T(g, (25 + k * .02).toFixed(2).replace('.', ',') + ' °C', ax, cy + 150, 54, INK, 900, 'center'); T(g, 'ar da sala (esquenta um tiquinho)', ax, cy + 190, 24, INK, 700, 'center');
  g.fillStyle = 'rgba(232,80,26,.12)'; rr(g, B.x + 40, 1020, B.w - 80, 330, 22); g.fill();
  T(g, 'ENERGIA TOTAL:', B.x + 70, 1090, 34, INK, 900); const bars = [[1 - k, HOT, 'no café'], [k, COLD, 'no ar']]; let bx = B.x + 70; bars.forEach(([v, c, l]) => { const w = (B.w - 140) * v; g.fillStyle = c; g.fillRect(bx, 1120, w, 60); if (w > 120) T(g, l, bx + 14, 1162, 26, '#fff', 800); bx += w; });
  T(g, '= sempre a mesma. O calor só MUDOU DE LUGAR.', B.x + 70, 1240, 32, INK, 900); T(g, 'e ele sempre corre do quente pro frio, sozinho', B.x + 70, 1290, 28, 'rgba(30,26,26,.7)', 700);
  g.restore(); }

export function bombaCalor(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'BOMBA DE CALOR', 'como a geladeira tira calor de dentro'); g.save(); g.globalAlpha = a;
  // geladeira em corte: compartimento (4 °C), evaporador (gás frio), compressor, condensador atrás (quente), gás circulando
  const gx = B.x + 60, gy = 400, gw = 330, gh = 560; g.fillStyle = '#e8eef2'; g.strokeStyle = INK; g.lineWidth = 5; rr(g, gx, gy, gw, gh, 20); g.fill(); g.stroke(); g.fillStyle = '#d8eaff'; g.fillRect(gx + 20, gy + 20, gw - 70, gh - 160);
  T(g, '4 °C', gx + 120, gy + 200, 54, COLD, 900, 'center'); T(g, 'dentro', gx + 120, gy + 240, 24, INK, 700, 'center'); for (let i = 0; i < 3; i++) { g.fillStyle = ['#e8c030', '#c83a2a', '#3a9a5a'][i]; g.fillRect(gx + 50 + i * 60, gy + 300, 40, 60); }
  g.fillStyle = '#4a4e56'; rr(g, gx + 30, gy + gh - 120, 110, 90, 14); g.fill(); T(g, 'compressor', gx + 85, gy + gh - 10, 22, INK, 700, 'center');
  // tubo do gás (circulando): frio dentro (azul), quente atrás (vermelho)
  const path = [[gx + 40, gy + 40], [gx + gw - 70, gy + 40], [gx + gw - 70, gy + gh - 180], [gx + gw + 20, gy + gh - 180], [gx + gw + 20, gy + 60], [gx + gw + 60, gy + 60], [gx + gw + 60, gy + gh - 60], [gx + 140, gy + gh - 60]];
  g.lineWidth = 10; for (let i = 0; i < path.length - 1; i++) { g.strokeStyle = i < 2 ? COLD : HOT; g.beginPath(); g.moveTo(...path[i]); g.lineTo(...path[i + 1]); g.stroke(); }
  const q = (u * .3) % 1, seg = Math.floor(q * (path.length - 1)), f = q * (path.length - 1) - seg, p0 = path[seg], p1 = path[seg + 1]; g.fillStyle = '#fff'; g.beginPath(); g.arc(lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f), 12, 0, TAU); g.fill();
  for (let i = 0; i < 5; i++) { const qq = ((u * .8 + i / 5) % 1); arrowH(g, gx + gw + 80, gy + 100 + i * 90, gx + gw + 80 + 40 + qq * 60, gy + 100 + i * 90 - 10, `rgba(232,80,26,${1 - qq})`, 6); } T(g, 'calor sai atrás (~45 °C)', gx + gw + 70, gy + gh + 40, 24, HOT, 800);
  // módulo Peltier (pastilha): lado frio −10 °C, lado quente +60 °C, ligado na bateria
  const px = B.x + B.w - 300, py = 520; g.fillStyle = '#9ac8ff'; g.fillRect(px, py, 220, 40); g.fillStyle = '#f2f2f2'; g.fillRect(px, py + 40, 220, 60); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3a3a3a' : '#8a8a8a'; g.fillRect(px + 10 + i * 26, py + 46, 18, 48); } g.fillStyle = '#ff8a6a'; g.fillRect(px, py + 100, 220, 40);
  T(g, '−10 °C', px + 110, py - 16, 38, COLD, 900, 'center'); T(g, '+60 °C', px + 110, py + 186, 38, HOT, 900, 'center'); T(g, 'PASTILHA PELTIER', px + 110, py - 70, 26, INK, 900, 'center');
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 220, py + 70); g.lineTo(px + 260, py + 70); g.lineTo(px + 260, py + 300); g.stroke(); g.fillStyle = '#2a2a2a'; g.fillRect(px + 220, py + 300, 80, 50); T(g, 'pilha', px + 260, py + 380, 22, INK, 700, 'center');
  g.fillStyle = 'rgba(42,122,216,.1)'; rr(g, B.x + 40, 1140, B.w - 80, 210, 22); g.fill();
  T(g, 'mover calor do FRIO pro QUENTE não é de graça:', B.x + 70, 1200, 30, INK, 900); T(g, 'sempre custa energia (motor, pilha...)', B.x + 70, 1248, 30, INK, 700); T(g, 'e o calor TEM que ir pra algum lugar', B.x + 70, 1306, 30, HOT, 900);
  g.restore(); }

export function corpoLia(g, W, H, u, d) { const a = sm(0, .35, u) * (1 - sm(d - .3, d, u)), B = board(g, W, H, a, 'A LIA (FICÇÃO)', 'inspirada na física real da bomba de calor'); g.save(); g.globalAlpha = a;
  // silhueta, setas e termômetro grande; dois cenários lado a lado: ESFRIAR algo × ESQUENTAR algo
  const ph = sm(.6, 2.6, u) - sm(3.6, 5.4, u), temp = 37 + 3.2 * sm(.6, 2.6, u) - 5.4 * sm(3.6, 5.4, u) + 2.2 * sm(5.4, 6.4, u);
  const cx = W / 2, cy = 760; g.fillStyle = '#3a2a2a'; g.beginPath(); g.arc(cx, cy - 230, 60, 0, TAU); g.fill(); rr(g, cx - 80, cy - 160, 160, 260, 40); g.fill(); g.fillRect(cx - 70, cy + 90, 55, 200); g.fillRect(cx + 15, cy + 90, 55, 200);
  const heat = temp - 37; g.fillStyle = heat > 0 ? `rgba(232,80,26,${cl(heat / 3.5) * .8})` : `rgba(42,122,216,${cl(-heat / 3.5) * .8})`; rr(g, cx - 80, cy - 160, 160, 260, 40); g.fill(); g.beginPath(); g.arc(cx, cy - 230, 60, 0, TAU); g.fill();
  // à esquerda: gelo (ela esfria um copo d'água) → setas entram nela; à direita: fogo (ela esquenta as mãos de alguém) → setas saem dela
  const L = u < 3.4, ox = L ? B.x + 150 : B.x + B.w - 150; g.fillStyle = L ? '#9ad0ff' : '#ff9a4a'; rr(g, ox - 60, cy - 40, 120, 150, 18); g.fill(); T(g, L ? 'ESFRIAR' : 'ESQUENTAR', ox, cy + 160, 30, L ? COLD : HOT, 900, 'center');
  for (let i = 0; i < 4; i++) { const q = ((u * 1.2 + i / 4) % 1); const x0 = L ? ox + 70 : cx + 90, x1 = L ? cx - 100 : ox - 70, yy = cy - 20 + i * 30; arrowH(g, lerp(x0, x1, q * .2), yy, lerp(x0, x1, .3 + q * .7), yy, `rgba(232,80,26,${1 - q * .6})`, 7); }
  T(g, L ? 'o calor do copo ENTRA nela' : 'o calor SAI dela', cx, cy + 340, 32, INK, 900, 'center');
  // termômetro grande
  const tx = B.x + B.w - 110, ty = 420, th = 640, T2Y = (c) => ty + th - (c - 33) / 9 * th; g.fillStyle = 'rgba(42,122,216,.25)'; g.fillRect(tx - 24, T2Y(35), 48, T2Y(33) - T2Y(35)); g.fillStyle = 'rgba(232,80,26,.25)'; g.fillRect(tx - 24, T2Y(42), 48, T2Y(40) - T2Y(42));
  g.strokeStyle = INK; g.lineWidth = 5; rr(g, tx - 24, ty, 48, th, 24); g.stroke(); g.fillStyle = temp > 39.5 ? HOT : temp < 35.5 ? COLD : '#e8a020'; rr(g, tx - 14, T2Y(temp), 28, ty + th - T2Y(temp), 14); g.fill(); g.beginPath(); g.arc(tx, ty + th + 30, 40, 0, TAU); g.fill();
  T(g, temp.toFixed(1).replace('.', ',') + '°', tx, ty - 20, 40, temp > 39.5 ? HOT : temp < 35.5 ? COLD : INK, 900, 'center');
  T(g, '40 °C: febre perigosa', tx - 40, T2Y(40.6), 22, HOT, 800, 'right'); T(g, '35 °C: hipotermia', tx - 40, T2Y(34.4), 22, COLD, 800, 'right');
  g.fillStyle = 'rgba(30,26,26,.08)'; rr(g, B.x + 40, 1230, B.w - 80, 130, 20); g.fill(); T(g, '⚠ o poder é ficção · a física por trás é real', W / 2, 1306, 28, INK, 800, 'center');
  g.restore(); }

export function endCardBrasa(g, W, H, u) { const a = sm(.2, .7, u); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,8,8,.4)'; g.fillRect(0, H * .72, W, H * .28);
  g.fillStyle = '#ff6a1a'; g.font = F(900, 104); g.textAlign = 'center'; g.fillText('ACOPLADOS', W / 2, H * .16); g.fillStyle = '#fff'; g.font = F(800, 44); g.fillText('a brasa · episódio 1', W / 2, H * .16 + 64);
  g.fillStyle = '#fff'; g.font = F(900, 58); g.fillText('E TU, USARIA ESSE PODER', W / 2, H * .785); g.fillText('SABENDO DO PREÇO?', W / 2, H * .785 + 66); g.fillStyle = '#ff6a1a'; g.font = F(900, 56); g.fillText('CONTA AÍ ↓', W / 2, H * .785 + 146); g.restore(); }
