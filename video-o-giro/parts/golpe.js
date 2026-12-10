// GOLPES VISÍVEIS (padrão a partir do Ep. 2):
//  • rastro: arco desenhado no caminho do punho/pé/objeto (histórico dos últimos ~0,15 s, afinando na cauda)
//  • congelamento de 4 quadros no contato + avanço rápido pra recuperar (o som do impacto continua sincronizado)
//  • clarão + anel de impacto + estilhaços de tinta no ponto EXATO do contato (projetado na tela)
//  • linhas de velocidade e close de mangá (o plano de luta escolhe a câmera; aqui só os efeitos de tela)
export function makeGolpe(G) {
  const { THREE, FR, ov, W, H, proj } = G, TAU = Math.PI * 2;
  const hist = new Map(); let lastT = -1;
  // tempo com congelamento: hits = [t0...] em segundos do plano; congela FZ e recupera em CU
  const FZ = 4 / 30, CU = .22;
  const hitstop = (u, hits) => { let out = u; for (const h of hits) { if (u >= h && u < h + FZ) return h; if (u >= h + FZ && u < h + FZ + CU) out = h + (u - h - FZ) * ((FZ + CU) / CU); } return out; };
  // rastro: chame todo quadro com o ponto do mundo (Vector3) da ponta que se move
  const trail = (key, p, t, { col = '255,240,200', w = 34, life = .16, on = true } = {}) => {
    if (t < lastT - 1e-4) hist.clear(); lastT = t;
    let h = hist.get(key); if (!h) { h = []; hist.set(key, h); }
    while (h.length && (h[h.length - 1].t >= t - 1e-6)) h.pop();
    h.push({ t, p: p.clone() }); while (h.length && h[0].t < t - life) h.shift();
    if (!on || h.length < 3) return;
    FR.ov.push(() => { const pts = h.map(e => ({ s: proj(e.p.toArray()), k: 1 - (t - e.t) / life }));
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].s[0] - pts[i - 1].s[0], pts[i].s[1] - pts[i - 1].s[1]); if (len < 40) return;
      ov.save(); ov.lineCap = 'round'; ov.lineJoin = 'round';
      for (const [lw, a] of [[1.0, .22], [.55, .55], [.22, .95]]) { for (let i = 1; i < pts.length; i++) { const k = pts[i].k; ov.strokeStyle = `rgba(${col},${a * k})`; ov.lineWidth = w * lw * (.25 + .75 * k); ov.beginPath(); ov.moveTo(...pts[i - 1].s.slice(0, 2)); ov.lineTo(...pts[i].s.slice(0, 2)); ov.stroke(); } }
      ov.restore(); }); };
  // impacto no ponto: clarão, 2 anéis, raios e gotas de tinta; s = escala (1 = golpe médio)
  const burst = (u, t0, p, { s = 1, col = '255,236,150', ink = '#1a1012', len = .45 } = {}) => { const v = u - t0; if (v < 0 || v > len) return; const q = v / len;
    FR.ov.push(() => { const [x, y] = proj(p.toArray()); ov.save();
      if (v < 2 / 30) { ov.fillStyle = `rgba(255,255,255,${.85 - v * 12})`; ov.beginPath(); ov.arc(x, y, 260 * s, 0, TAU); ov.fill(); }
      for (let r = 0; r < 2; r++) { const rq = Math.min(1, q * (1.6 - r * .4)); ov.strokeStyle = `rgba(${col},${(1 - rq) * .95})`; ov.lineWidth = (16 - r * 6) * s * (1 - rq) + 2; ov.beginPath(); ov.arc(x, y, (40 + rq * 260) * s, 0, TAU); ov.stroke(); }
      const n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 2) * .13, r0 = (30 + q * 120) * s, r1 = r0 + (90 - q * 60) * s * (i % 2 ? .6 : 1); ov.strokeStyle = i % 3 ? `rgba(${col},${1 - q})` : `rgba(255,255,255,${1 - q})`; ov.lineWidth = 7 * s * (1 - q) + 1; ov.beginPath(); ov.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ov.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ov.stroke(); }
      ov.fillStyle = ink; for (let i = 0; i < 9; i++) { const a = i * 2.4 + .3, r = (60 + q * 220) * s * (.6 + (i % 3) * .2); ov.globalAlpha = 1 - q; ov.beginPath(); ov.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, (9 - q * 6) * s, 0, TAU); ov.fill(); }
      ov.restore(); }); };
  // linhas de velocidade na direção do movimento (ângulo de tela)
  const speed = (ang, a = 1, seed = 1) => FR.ov.push(() => { ov.save(); ov.globalAlpha = a; ov.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 40; i++) { const r = ((Math.sin(i * 12.9898 + seed) * 43758.5) % 1 + 1) % 1, off = (r - .5) * H * 1.2, l = 200 + r * 500;
      const cx = W / 2 - Math.sin(ang) * off, cy = H / 2 + Math.cos(ang) * off, dx = Math.cos(ang), dy = Math.sin(ang); ov.lineWidth = 2 + r * 4; ov.beginPath(); ov.moveTo(cx - dx * l, cy - dy * l); ov.lineTo(cx + dx * l * .2, cy + dy * l * .2); ov.stroke(); } ov.restore(); });
  // quadro de mangá: borda grossa inclinada e retícula nos cantos durante o close
  const mangaFrame = (a = 1, tilt = -.03) => FR.ov.push(() => { ov.save(); ov.globalAlpha = a; ov.translate(W / 2, H / 2); ov.rotate(tilt); ov.strokeStyle = '#111'; ov.lineWidth = 26; ov.strokeRect(-W / 2 + 30, -H / 2 + 120, W - 60, H - 240); ov.restore();
    ov.save(); ov.globalAlpha = a * .9; ov.fillStyle = '#0a0a0a'; ov.fillRect(0, 0, W, 110); ov.fillRect(0, H - 110, W, 110); ov.restore(); });
  return { hitstop, trail, burst, speed, mangaFrame, FZ };
}
