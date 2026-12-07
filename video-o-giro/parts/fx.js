// Efeitos reaproveitáveis (Parte 4 em diante): rastro 3D, película antiga, chicote, luar, rebobinada em fita, chuva/relâmpago,
// quadros "sakuga" e vida automática (respiração e piscadas).
const G = window.G;
const { THREE, PI, W, H, FR, CH, EXTRA, scene, camera, ov, rng, clamp, lerp, sm, frameNo, speedStreaks, focusLines, halftone, backOut, pose, face, makeParticles, canvasTex } = G;
const TAU = PI * 2;

// fita de energia 3D que encara a câmera e some na cauda
export class Ribbon {
  constructor(color = 0xff4a3a, width = .05, n = 36) {
    this.n = n; this.width = width; const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 6); this.al = new Float32Array(n * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('alpha', new THREE.BufferAttribute(this.al, 1));
    const idx = []; for (let i = 0; i < n - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, k: { value: 1 } },
      vertexShader: 'attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 c; uniform float k; varying float vA; void main(){ gl_FragColor = vec4(c * vA * k * 1.7, vA * k); }',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.userData.noAO = true; scene.add(this.mesh); EXTRA.push(this.mesh);
  }
  set(pts, k = 1, width = this.width) {
    if (pts.length < 2 || k <= 0) return; this.mesh.visible = true; this.mat.uniforms.k.value = k; const n = this.n, T = new THREE.Vector3(), Vw = new THREE.Vector3(), S = new THREE.Vector3();
    const at = (s) => { const f = s * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
    for (let i = 0; i < n; i++) { const s = i / (n - 1), p = at(s), a = at(Math.max(0, s - .02)), b = at(Math.min(1, s + .02));
      T.copy(b).sub(a); Vw.copy(camera.position).sub(p); S.crossVectors(T, Vw).normalize().multiplyScalar(width * Math.pow(s, .7));
      this.pos.set([p.x + S.x, p.y + S.y, p.z + S.z, p.x - S.x, p.y - S.y, p.z - S.z], i * 6); this.al[i * 2] = this.al[i * 2 + 1] = Math.pow(s, 1.6); }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.alpha.needsUpdate = true;
  }
}
export const ribbonPair = (col, w) => ({ glow: new Ribbon(col, w), core: new Ribbon(0xfff0d0, w * .3), set(pts, k = 1) { this.glow.set(pts, k); this.core.set(pts, k * .9); } });

// película antiga (flashback)
export function filmFX(a = 1) { const r = rng(frameNo(FR.t)); ov.save(); ov.globalAlpha = a;
  for (let i = 0; i < 3; i++) { if (r() < .6) { const x = r() * W; ov.strokeStyle = 'rgba(40,25,10,.35)'; ov.lineWidth = 1 + r() * 2; ov.beginPath(); ov.moveTo(x, 0); ov.lineTo(x + (r() - .5) * 30, H); ov.stroke(); } }
  for (let i = 0; i < 25; i++) { ov.fillStyle = `rgba(${r() > .5 ? '30,20,10' : '255,245,220'},${.3 + r() * .4})`; ov.beginPath(); ov.arc(r() * W, r() * H, 1 + r() * 4, 0, TAU); ov.fill(); }
  const g = ov.createRadialGradient(W / 2, H / 2, W * .35, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(60,35,10,0)'); g.addColorStop(1, 'rgba(60,35,10,.65)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); ov.restore(); }
export const GR_SEPIA = { sat: .22, tint: [1.18, 1.0, .74], vig: .7, grain: .06, ca: .004, expo: 1.02 };
const glCanvas = document.getElementById('gl');
export function whipSmear(k, dir = 1) { if (k <= 0) return; ov.save(); ov.globalAlpha = .18 * k; for (let i = 1; i <= 7; i++) ov.drawImage(glCanvas, 0, 0, glCanvas.width, glCanvas.height, dir * i * 26 * k, 0, W, H); ov.restore();
  ov.save(); ov.globalAlpha = .5 * k; speedStreaks(0, k * .8, { color: 'rgba(255,255,255,', n: 30 }); ov.restore(); }

// REBOBINADA (o poder do Ramiro): fita VHS — faixas de ruído, cores separadas, imagem fantasma, ícone ◀◀ e contador
export function rewindFX(k, t = FR.t) { if (k <= 0) return; const r = rng(frameNo(t));
  ov.save(); ov.globalAlpha = .45 * k; ov.globalCompositeOperation = 'lighter';
  ov.drawImage(glCanvas, 0, 0, glCanvas.width, glCanvas.height, -14 * k, 0, W, H); ov.globalCompositeOperation = 'source-over'; ov.restore();
  ov.save(); ov.globalAlpha = .25 * k; ov.fillStyle = 'rgba(255,40,80,1)'; ov.globalCompositeOperation = 'multiply'; ov.fillRect(0, 0, W, H); ov.restore();
  for (let i = 0; i < 6; i++) { const y = r() * H, h = 4 + r() * 26; ov.save(); ov.globalAlpha = .6 * k; ov.drawImage(glCanvas, 0, y * glCanvas.height / H, glCanvas.width, h * glCanvas.height / H, (r() - .5) * 120 * k, y, W, h); ov.restore();
    ov.fillStyle = `rgba(255,255,255,${.15 * k})`; ov.fillRect(0, y, W, 2); }
  const by = ((t * 900) % (H + 200)) - 100; ov.fillStyle = `rgba(240,240,255,${.22 * k})`; ov.fillRect(0, by, W, 60); for (let x = 0; x < W; x += 6) if (r() < .5) { ov.fillStyle = `rgba(255,255,255,${.3 * k})`; ov.fillRect(x, by + r() * 60, 4, 2); }
  ov.save(); ov.globalAlpha = k; ov.font = '900 64px RC'; ov.fillStyle = '#ffffff'; ov.shadowColor = 'rgba(0,0,0,.6)'; ov.shadowBlur = 8; ov.textAlign = 'left'; ov.fillText('◀◀  REW', 70, 170);
  ov.font = '700 48px RC'; ov.textAlign = 'right'; const s = Math.max(0, 6 - Math.floor((t * 7) % 6)); ov.fillText(`-00:0${s}`, W - 70, 170); ov.restore();
  ov.save(); ov.globalAlpha = .18 * k; for (let y = 0; y < H; y += 4) { ov.fillStyle = '#000'; ov.fillRect(0, y, W, 1); } ov.restore(); }

// chuva + relâmpago (sobreposição) — gotas em perspectiva e respingos no chão
// still > 0: as gotas param no ar (rebobinada do Ramiro na chuva): viram contas curtas e brilhantes
export function rainFX(a = 1, slant = .18, still = 0, tt = FR.t) { const r = rng(frameNo(tt) % 4 + 77); ov.save(); ov.globalAlpha = a; ov.strokeStyle = `rgba(200,215,240,${.55 + .35 * still})`; ov.lineWidth = 2 + still * 2;
  for (let i = 0; i < 160; i++) { const x = r() * W * 1.2 - W * .1, y = ((r() * H + tt * 2600 * (.7 + r() * .6)) % (H + 200)) - 100, L = (40 + r() * 70) * (1 - .85 * still); ov.beginPath(); ov.moveTo(x, y); ov.lineTo(x - L * slant, y + L); ov.stroke();
    if (still > .3) { ov.fillStyle = `rgba(235,245,255,${still * .8})`; ov.beginPath(); ov.arc(x - L * slant, y + L, 3.5, 0, TAU); ov.fill(); } }
  for (let i = 0; i < 30; i++) { const x = r() * W, y = H * (.75 + r() * .25), s = r(); ov.strokeStyle = `rgba(220,230,250,${.5 * (1 - s)})`; ov.beginPath(); ov.ellipse(x, y, 6 + s * 20, 2 + s * 5, 0, 0, TAU); ov.stroke(); }
  ov.restore(); }
export function lightning(t0, x0 = W * .6, a = 1) { const k = FR.t - t0; if (k < 0 || k > .45) return 0; const fl = k < .06 ? 1 : k < .12 ? .2 : k < .18 ? .8 : Math.max(0, 1 - (k - .18) / .27);
  const r = rng(Math.floor(t0 * 100)); ov.save(); ov.globalAlpha = fl * a; ov.strokeStyle = '#eef4ff'; ov.lineWidth = 5; ov.shadowColor = '#9fc0ff'; ov.shadowBlur = 30; ov.beginPath(); let x = x0, y = 0; ov.moveTo(x, y);
  while (y < H * .55) { x += (r() - .5) * 90; y += 30 + r() * 50; ov.lineTo(x, y); if (r() < .2) { ov.moveTo(x, y); ov.lineTo(x + (r() - .5) * 160, y + 80); ov.moveTo(x, y); } } ov.stroke(); ov.restore();
  ov.save(); ov.fillStyle = `rgba(220,230,255,${.35 * fl * a})`; ov.fillRect(0, 0, W, H); ov.restore(); return fl; }

// quadro "sakuga": rabiscos de velocidade grossos em volta de um ponto (golpe)
export function sakuga(x, y, k, ang = 0, col = '#ffffff') { if (k <= 0) return; const r = rng(frameNo(FR.t) + 13); ov.save(); ov.translate(x, y); ov.rotate(ang);
  for (let i = 0; i < 22; i++) { const a = (r() - .5) * 1.2, L = 140 + r() * 380, w = 3 + r() * 14; ov.strokeStyle = col; ov.globalAlpha = k * (.4 + r() * .6); ov.lineWidth = w; ov.lineCap = 'round';
    ov.beginPath(); ov.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); ov.lineTo(Math.cos(a) * L, Math.sin(a) * L); ov.stroke(); }
  // faíscas: estilhaços de luz que saem do contato e caem
  const q = rng(77); ov.globalCompositeOperation = 'lighter'; const sp = (1 - k);
  for (let i = 0; i < 34; i++) { const a = (q() - .5) * 2.6, v = 300 + q() * 700, x = Math.cos(a) * v * sp, y = Math.sin(a) * v * sp + 600 * sp * sp, L = 18 + q() * 40;
    ov.globalAlpha = k * (.5 + q() * .5); ov.strokeStyle = i % 3 ? col : '#ffffff'; ov.lineWidth = 2 + q() * 4; ov.beginPath(); ov.moveTo(x, y); ov.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); ov.stroke(); }
  ov.restore(); }
// contagem na tela (o Davi decorando os golpes)
export function countFX(n, x, y, k = 1) { ov.save(); ov.globalAlpha = k; ov.font = '900 120px RC'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineWidth = 14; ov.strokeStyle = 'rgba(20,10,5,.85)'; ov.strokeText(String(n), x, y); ov.fillStyle = '#ffd34a'; ov.fillText(String(n), x, y); ov.restore(); }

// vida automática: respiração sutil e piscadas em quem está em cena (chamar no POSTFX)
export function liveCast(keys) { keys.forEach((k, i) => { const Hm = CH[k]; if (!Hm?.g.visible || !Hm.lastPose) return; const lp = Hm.lastPose, br = Math.sin(FR.t * 2.3 + i * 1.7);
  const sp = lp.spine ?? [0, 0, 0], hd = lp.head ?? [0, 0, 0]; pose(Hm, { ...lp, spine: [sp[0] + br * .02, sp[1], sp[2]], head: [hd[0] + Math.sin(FR.t * 2.3 + i * 1.7 + .7) * .025, hd[1], hd[2]] }); Hm.lastPose = lp;
  const f = Hm.f ?? {}; const bt = (FR.t + i * .83) % 3.1; if (bt < .11 && !['big', 'closed'].includes(f.eyes)) face(Hm, { ...f, eyes: 'closed' }); }); }
export function bars(k = 1) { const b = H * .055 * k; ov.fillStyle = '#000'; ov.fillRect(0, 0, W, b); ov.fillRect(0, H - b, W, b); }

// vórtice de partículas (Olho do Redemoinho / redemoinho de poeira): n partículas subindo em espiral
export function makeVortex(n = 900, color = 0xd9b07a, size = .08) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const r = rng(55), seed = Array.from({ length: n }, () => [r(), r(), r()]);
  const P = new THREE.Points(geo, new THREE.PointsMaterial({ size, color, transparent: true, opacity: .85, depthWrite: false, map: G.glowTex() })); P.frustumCulled = false;
  P.update = (t, { R = 3, Hh = 8, speed = 1, tight = .35 } = {}) => { for (let i = 0; i < n; i++) { const [a, b, c] = seed[i]; const h = ((b + t * .08 * speed) % 1); const rad = R * (tight + (1 - tight) * h) * (.7 + c * .5);
    const ang = a * TAU + t * (2.5 + (1 - h) * 3) * speed; pos[i * 3] = Math.cos(ang) * rad; pos[i * 3 + 1] = h * Hh; pos[i * 3 + 2] = Math.sin(ang) * rad; } geo.attributes.position.needsUpdate = true; };
  return P;
}

// ================= LUTA v2: legibilidade de anime =================
// congelar no contato: o tempo do plano para por `len` segundos em cada contato (3 a 4 quadros)
export const hitStop = (u, hits, len = .13) => { for (const h of hits) if (u >= h && u < h + len) return h; return u; };
// membros fantasma: cópias do trecho da tela em volta do golpe, deixadas para trás ao longo do movimento
const ghostC = document.createElement('canvas'); ghostC.width = ghostC.height = 512; const gx = ghostC.getContext('2d');
export function ghostLimbs(x, y, dx, dy, k, col = '255,80,60', r = 220) { if (k <= 0) return; const gw = glCanvas.width / W, gh = glCanvas.height / H;
  gx.globalCompositeOperation = 'source-over'; gx.clearRect(0, 0, 512, 512); gx.drawImage(glCanvas, (x - r) * gw, (y - r) * gh, 2 * r * gw, 2 * r * gh, 0, 0, 512, 512);
  gx.globalCompositeOperation = 'source-atop'; gx.fillStyle = `rgba(${col},.35)`; gx.fillRect(0, 0, 512, 512);
  gx.globalCompositeOperation = 'destination-in'; const gr = gx.createRadialGradient(256, 256, 40, 256, 256, 250); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 512, 512);
  ov.save(); for (let i = 3; i >= 1; i--) { ov.globalAlpha = k * .32 / i; ov.drawImage(ghostC, x - r - dx * i * .3, y - r - dy * i * .3, 2 * r, 2 * r); }
  ov.globalAlpha = k * .8; ov.strokeStyle = `rgba(${col},.9)`; ov.lineCap = 'round'; for (let j = -1; j <= 1; j++) { ov.lineWidth = 10 - Math.abs(j) * 4; ov.beginPath(); ov.moveTo(x - dx + j * dy * .08, y - dy - j * dx * .08); ov.lineTo(x, y); ov.stroke(); } ov.restore(); }
// golpe forte: o cenário some atrás dos personagens e vira linhas de velocidade (placa presa na câmera)
const SB = { mesh: null, tex: {} };
const SBPAL = { gold: ['#fff2c0', '#e0a030', '#4a2806', 'rgba(255,240,190,'], red: ['#ffd0c0', '#c0201a', '#2a0406', 'rgba(255,170,150,'], blue: ['#e0e8ff', '#4a6a9a', '#0a1020', 'rgba(200,215,255,'] };
function speedTex(kind, v) { const key = kind + v; const PL = SBPAL[kind] ?? SBPAL.red; return SB.tex[key] ||= canvasTex(512, 910, (g, w, h) => { const gold = kind === 'gold';
  const gr = g.createRadialGradient(w / 2, h * .45, 10, w / 2, h * .45, h * .7); gr.addColorStop(0, PL[0]); gr.addColorStop(.25, PL[1]); gr.addColorStop(1, PL[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(31 + v * 7); for (let i = 0; i < 140; i++) { const a = r() * TAU, w0 = .004 + r() * .018, r0 = 60 + r() * 140, R = h; g.fillStyle = PL[3] + (.3 + r() * .6) + ')';
    g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r0, h * .45 + Math.sin(a) * r0); g.lineTo(w / 2 + Math.cos(a - w0) * R, h * .45 + Math.sin(a - w0) * R); g.lineTo(w / 2 + Math.cos(a + w0) * R, h * .45 + Math.sin(a + w0) * R); g.fill(); } }); }
export function speedBg(k, kind = 'red', dist = 7) { if (k <= 0) return; if (!SB.mesh) { SB.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: true, fog: false })); SB.mesh.userData.noAO = true; SB.mesh.frustumCulled = false; camera.add(SB.mesh); EXTRA.push(SB.mesh); }
  const m = SB.mesh; m.visible = true; m.material.map = speedTex(kind, frameNo(FR.t) % 3); m.material.opacity = Math.min(1, k); m.material.needsUpdate = true;
  const hh = 2 * dist * Math.tan(camera.fov * PI / 360); m.position.set(0, 0, -dist); m.scale.set(hh * camera.aspect * 1.1, hh * 1.1, 1); m.rotation.set(0, 0, 0); FR.focus = Math.min(FR.focus, dist * .8); }
// quadro de impacto em traço preto e branco (mangá): posterizado em papel + linhas de foco pretas
export function inkFrame(u, t0, len = .07, x = W / 2, y = H * .45) { if (u < t0 || u >= t0 + len) return; FR.poster = 1; FR.pcol = [.97, .95, .9]; FR.inv = 0;
  FR.ov.push(() => { focusLines(x, y, 1, { color: 'rgba(12,8,8,', inner: .2, n: 110 }); halftone(.6, '12,8,8'); }); }
// close só nos olhos: tarja preta em cima e embaixo, faixa horizontal no meio
export function eyeStrip(k, cy = H * .42, hh = 300) { if (k <= 0 || window.NOSTRIP) return; const t = (cy - hh / 2) * k, b = (H - cy - hh / 2) * k; ov.fillStyle = '#07060a'; ov.fillRect(0, 0, W, t); ov.fillRect(0, H - b, W, b);
  ov.fillStyle = 'rgba(255,255,255,.85)'; ov.fillRect(0, t - 4, W, 4); ov.fillRect(0, H - b, W, 4); }
// contador de rebobinadas: relógio de bolso vermelho com "×n" (pula a cada Tic)
export function rewCounter(n, since, x = W - 170, y = 330) { if (n <= 0) return; const pop = backOut(clamp(since / .18)), shake = since < .4 ? Math.sin(since * 80) * 10 * (1 - since / .4) : 0;
  ov.save(); ov.translate(x + shake, y); ov.scale(pop, pop); ov.shadowColor = 'rgba(0,0,0,.5)'; ov.shadowBlur = 12;
  ov.fillStyle = '#f4ead2'; ov.strokeStyle = '#b02a20'; ov.lineWidth = 10; ov.beginPath(); ov.arc(-70, 0, 46, 0, TAU); ov.fill(); ov.stroke(); ov.shadowBlur = 0;
  ov.fillStyle = '#b02a20'; ov.fillRect(-78, -66, 16, 14); ov.strokeStyle = '#2a1410'; ov.lineWidth = 6; ov.lineCap = 'round'; const a = -since * 12; ov.beginPath(); ov.moveTo(-70, 0); ov.lineTo(-70 + Math.sin(a) * 34, -Math.cos(a) * 34); ov.stroke(); ov.beginPath(); ov.moveTo(-70, 0); ov.lineTo(-70 + 20, -8); ov.stroke();
  ov.font = '900 76px RC'; ov.textAlign = 'left'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = 12; ov.strokeStyle = '#1a0806'; ov.strokeText('×' + n, -10, 4); ov.fillStyle = '#ff5a44'; ov.fillText('×' + n, -10, 4); ov.restore(); }
