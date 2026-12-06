// O GIRO · Parte 3 — o Kael desce do muro. Carregado por main.js com ?p=3.
// Novidades desta parte (além do que vem de comum.js): rastros de energia 3D dentro da cena, névoa ao luar,
// muro que racha, efeito "metade esquerda em branco", efeito vertigo, flashback em sépia e transições em chicote.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, BBP, HANDS, SH, ANIME, scene, camera, ov,
  mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral, makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor,
  canvasTex, glowTex, gradientBg, rng, makeHuman, pose, face, makeHand2D, palmPoint, paintedPlane,
  mixGrade, newSet, show, wp, put, cam, proj, worldOf, stone, spiral, placeStone, SKIN, sciBg, lights, box, cyl,
  bigHand, txt, label3d, line, arrow, circle, T0, v3, davi, monk, sitMonk,
  FPS, frameNo, focusLines, speedStreaks, halftone, onoma, impact, decay, zoomPunch } = G;
import { chefHand, GOLD, RED, glowStroke, spiralFX, sparkBurst, spiralWave, trailFX, auraFX, godRays, dizzyEyes, bez, cw, TAU, C, closeHand, rot2cam, throwPose, bodyScrollTex } from './comum.js';

// =====================================================================
// PERSONAGENS
// =====================================================================
CH.kaelFull = makeHuman({ hood: 0x1d1a26, scarf: 0x9a1e22, shirt: 0x26222e, sleeve: 0x26222e, longSleeve: true, vest: 0x15131b, belt: 0x6a1c1c, strap: true,
  pants: 0x18161e, shoes: 0x1a1414, skin: 0xc9956e, hair: 0x9a948e, beard: 0x5a544e, brow: 0x4a443e });
CH.kaelYoung = makeHuman({ skin: 0xd9a57a, shirt: 0x9a3a22, sleeve: 0x9a3a22, longSleeve: true, pants: 0x7e2e1a, belt: 0x5a3a20, hair: 0x241810, hairStyle: 'curly', brow: 0x241810 });
CH.monkYoung = makeHuman({ monk: true, sideHair: 0x3a2a1a, skin: 0xf6c79e, shirt: 0x9a3a22, sleeve: 0x9a3a22, longSleeve: true, pants: 0x9a3a22, skirt: 0x7e2e1a, shoes: 0x5a3a20, hairStyle: 'bald', brow: 0x3a2a1a, eyes: 'squint' });
CH.patient = makeHuman({ skin: 0xe0b08a, shirt: 0xc9b48a, pants: 0x6a5a48, hair: 0x5a4a3a, brow: 0x3a2a1a });
CH.skater = makeHuman({ skin: 0xf0c49a, shirt: 0x2f7ad8, sleeve: 0x2f7ad8, longSleeve: true, skirt: 0x2f7ad8, pants: 0xf0c49a, shoes: 0xf4f4f4, hair: 0x5a3018, hairStyle: 'curly', brow: 0x3a2010 });
scene.add(CH.kaelFull.g, CH.kaelYoung.g, CH.monkYoung.g, CH.patient.g, CH.skater.g);
const kaelHand = makeHand2D(0xc9956e, 0x26222e); scene.add(kaelHand); EXTRA.push(kaelHand); HANDS.push(kaelHand);
const kael = () => CH.kaelFull;

// =====================================================================
// RASTRO DE ENERGIA 3D (fita que encara a câmera, some na cauda, brilho aditivo)
// =====================================================================
class Ribbon {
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
    this.core = null;
  }
  // pts: Vector3 do mais antigo ao mais novo
  set(pts, k = 1, width = this.width) {
    if (pts.length < 2 || k <= 0) return; this.mesh.visible = true; this.mat.uniforms.k.value = k; const n = this.n, T = new THREE.Vector3(), Vw = new THREE.Vector3(), S = new THREE.Vector3();
    const at = (s) => { const f = s * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
    for (let i = 0; i < n; i++) { const s = i / (n - 1), p = at(s), a = at(Math.max(0, s - .02)), b = at(Math.min(1, s + .02));
      T.copy(b).sub(a); Vw.copy(camera.position).sub(p); S.crossVectors(T, Vw).normalize().multiplyScalar(width * Math.pow(s, .7));
      this.pos.set([p.x + S.x, p.y + S.y, p.z + S.z, p.x - S.x, p.y - S.y, p.z - S.z], i * 6); this.al[i * 2] = this.al[i * 2 + 1] = Math.pow(s, 1.6); }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.alpha.needsUpdate = true;
  }
}
// par brilho + núcleo claro
const ribbonPair = (col, w) => ({ glow: new Ribbon(col, w), core: new Ribbon(0xfff0d0, w * .3), set(pts, k = 1) { this.glow.set(pts, k); this.core.set(pts, k * .9); } });
const RR = [0, 1, 2].map(() => ribbonPair(0xff3a2a, .07));      // rastros das pedrinhas do Kael
const RG = ribbonPair(0xffb42a, .08);                            // rastro dourado (pedra do Davi)
const RBIG = ribbonPair(0xff2a1a, .12);                          // pedra grande do Kael
// pedrinhas vermelhas e a pedra grande
const redStones = [0, 1, 2].map(() => { const s = makeStone(.042); s.ball.material = s.ball.material.clone(); s.ball.material.color.set(0xffb0a0); scene.add(s); EXTRA.push(s); return s; });
const redSpirals = [0, 1, 2].map(() => { const s = makeSpiral(.11, 2.2, .004); s.traverse(m => { if (m.material?.color) m.material.color.set(0xff4a2a); }); scene.add(s); EXTRA.push(s); return s; });
const bigRed = makeStone(.075); bigRed.ball.material = bigRed.ball.material.clone(); bigRed.ball.material.color.set(0xffa090); scene.add(bigRed); EXTRA.push(bigRed);
const bigSpiral = makeSpiral(.2, 2.6, .006); bigSpiral.traverse(m => { if (m.material?.color) m.material.color.set(0xff3a1a); }); scene.add(bigSpiral); EXTRA.push(bigSpiral);
function placeRed(i, p, spin, op = 1, sc = 1) { const s = redStones[i]; s.visible = true; s.position.copy(p); s.scale.setScalar(sc); s.ball.rotation.set(.3, spin, 0);
  if (op > 0) { redSpirals[i].position.copy(p); redSpirals[i].scale.setScalar(sc); redSpirals[i].set(op, spin * .5); } }
// órbita em volta de um centro (3 pedrinhas); devolve as posições e desenha os rastros
function orbit3(center, R, ang, op = 1, { tilt = .25, trail = .9, k = 1, sc = 1 } = {}) {
  const P = (i, a) => center.clone().add(new THREE.Vector3(Math.cos(a + i * TAU / 3) * R, Math.sin(a * 2 + i) * R * tilt, Math.sin(a + i * TAU / 3) * R));
  for (let i = 0; i < 3; i++) { placeRed(i, P(i, ang), ang * 6, op, sc); const pts = []; for (let j = 0; j <= 14; j++) pts.push(P(i, ang - trail + trail * j / 14)); RR[i].set(pts, k * op); }
  return [0, 1, 2].map(i => P(i, ang));
}

// três pedrinhas girando na palma da mão: juntinhas, cada uma girando no próprio eixo, com a espiral vermelha
function palm3(hand, R, ang, op = 1, { sc = .8, roll = .35 } = {}) {
  for (let i = 0; i < 3; i++) { const a = ang * roll + i * TAU / 3; const p = hand.clone().add(new THREE.Vector3(Math.cos(a) * R, .035 + Math.sin(ang * 3 + i) * .006, Math.sin(a) * R)); placeRed(i, p, ang * 8 + i, op, sc); }
}
// =====================================================================
// AMBIENTE NOTURNO MAIS RICO: névoa baixa ao luar, brasas das tochas, muro que racha
// =====================================================================
C.mist3 = []; { const r = rng(303); for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x50608a, transparent: true, opacity: .06, depthWrite: false }));
  sp.scale.set(4 + r() * 3, 1.0 + r() * .6, 1); sp.position.set(-6 + r() * 12, .25 + r() * .5, -4 + r() * 8); sp.base = sp.position.x; sp.ph = r() * 6; C.add(sp); C.mist3.push(sp); } }
C.embers = makeParticles({ n: 90, size: .045, color: 0xff9a40, box: [12, 4, 9], vel: [.15, .55, 0], wob: .3, opacity: 1, add: true, seed: 81 }); C.add(C.embers);
const crackCv = document.createElement('canvas'); crackCv.width = 1024; crackCv.height = 900; const crackCtx = crackCv.getContext('2d');
const crackTex = new THREE.CanvasTexture(crackCv); crackTex.colorSpace = THREE.SRGBColorSpace;
C.crack = mesh(new THREE.PlaneGeometry(3.2, 2.8), basic(0xffffff, { map: crackTex, transparent: true, depthWrite: false }), { pos: [1.4, 1.75, -4.25], parent: C, shadow: false });
const CRACKS = (() => { const r = rng(17), segs = []; const grow = (x, y, a, len, depth) => { if (depth > 5 || len < 14) return; let px = x, py = y; const n = 5 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) { const nx = px + Math.cos(a) * len / n * (1 + r() * .4), ny = py + Math.sin(a) * len / n * (1 + r() * .4); segs.push([px, py, nx, ny, depth, segs.length]); px = nx; py = ny; a += (r() - .5) * .7;
      if (r() < .32) grow(px, py, a + (r() > .5 ? 1 : -1) * (.5 + r() * .7), len * .55, depth + 1); } };
  for (let k = 0; k < 7; k++) grow(512, 450, k / 7 * TAU + r() * .4, 360 + r() * 140, 0); return segs; })();
let crackLast = -1;
function drawCrack(k) { if (Math.abs(k - crackLast) < .002) return; crackLast = k; const g = crackCtx; g.clearRect(0, 0, 1024, 900); if (k <= 0) { crackTex.needsUpdate = true; return; }
  const N = Math.floor(CRACKS.length * k); g.lineCap = 'round';
  for (let i = 0; i < N; i++) { const [x0, y0, x1, y1, d] = CRACKS[i]; g.strokeStyle = 'rgba(25,12,8,.92)'; g.lineWidth = Math.max(1.5, 9 - d * 1.6); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = 'rgba(255,215,170,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 3, y0 + 3); g.lineTo(x1 + 3, y1 + 3); g.stroke(); }
  g.fillStyle = 'rgba(20,10,6,.85)'; g.beginPath(); g.arc(512, 450, 30 * Math.min(1, k * 3), 0, TAU); g.fill(); crackTex.needsUpdate = true; }
{ const prev = C.onShow; C.onShow = (o) => { prev(o); const n = !!o.night;
    C.mist3.forEach(m => { m.visible = n; m.position.x = m.base + Math.sin(FR.t * .15 + m.ph) * .8; m.material.opacity = .05 + Math.sin(FR.t * .3 + m.ph) * .015; });
    if (C.smoke) C.smoke.material.opacity = .05;
    C.embers.visible = n; if (n) C.embers.update(FR.t, [0, 1.8, -1]);
    drawCrack(o.crack ?? 0); C.crack.visible = (o.crack ?? 0) > 0; }; }

// =====================================================================
// EFEITOS DE TELA NOVOS
// =====================================================================
// "metade esquerda em branco": papel com traços de lápis e borda rasgada que respira
const paperPat = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f3ede0'; g.fillRect(0, 0, 256, 256); const r = rng(5);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > .5 ? '120,100,70' : '255,255,255'},${r() * .08})`; g.fillRect(r() * 256, r() * 256, 2, 2); } return ov.createPattern(c, 'repeat'); })();
function neglectFX(edge, a = 1) { if (a <= 0 || edge <= 0) return; ov.save(); ov.globalAlpha = a; ov.beginPath(); ov.moveTo(0, 0);
  for (let y = 0; y <= H; y += 24) { const x = edge + Math.sin(y * .02 + FR.t * 3) * 14 + Math.sin(y * .071) * 9; ov.lineTo(x, y); } ov.lineTo(0, H); ov.closePath();
  ov.fillStyle = paperPat; ov.fill(); ov.clip(); const r = rng(frameNo(FR.t) % 3 + 2); ov.strokeStyle = 'rgba(90,80,70,.18)'; ov.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = r() * edge, y = r() * H, L = 40 + r() * 120; ov.beginPath(); ov.moveTo(x, y); ov.lineTo(x + L * .7, y - L * .3); ov.stroke(); }
  ov.restore(); ov.save(); ov.globalAlpha = a * .5; ov.strokeStyle = 'rgba(70,55,40,.6)'; ov.lineWidth = 3; ov.beginPath();
  for (let y = 0; y <= H; y += 24) { const x = edge + Math.sin(y * .02 + FR.t * 3) * 14 + Math.sin(y * .071) * 9; y ? ov.lineTo(x, y) : ov.moveTo(x, y); } ov.stroke(); ov.restore(); }
// feixe de luar (cenas noturnas)
function moonBeam(a = .5) { ov.save(); ov.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x0 = W * .55 + i * 90 + Math.sin(FR.t * .3 + i) * 20;
  const g = ov.createLinearGradient(x0, 0, x0 - 500, H); g.addColorStop(0, `rgba(150,175,255,${a * .12})`); g.addColorStop(1, 'rgba(150,175,255,0)'); ov.fillStyle = g;
  ov.beginPath(); ov.moveTo(x0, -10); ov.lineTo(x0 + 70, -10); ov.lineTo(x0 - 420, H); ov.lineTo(x0 - 560, H); ov.closePath(); ov.fill(); } ov.restore(); }
// película antiga (flashback): riscos, poeira, cantos queimados e tremulação
function filmFX(a = 1) { const r = rng(frameNo(FR.t)); ov.save(); ov.globalAlpha = a;
  for (let i = 0; i < 3; i++) { if (r() < .6) { const x = r() * W; ov.strokeStyle = 'rgba(40,25,10,.35)'; ov.lineWidth = 1 + r() * 2; ov.beginPath(); ov.moveTo(x, 0); ov.lineTo(x + (r() - .5) * 30, H); ov.stroke(); } }
  for (let i = 0; i < 25; i++) { ov.fillStyle = `rgba(${r() > .5 ? '30,20,10' : '255,245,220'},${.3 + r() * .4})`; ov.beginPath(); ov.arc(r() * W, r() * H, 1 + r() * 4, 0, TAU); ov.fill(); }
  const g = ov.createRadialGradient(W / 2, H / 2, W * .35, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(60,35,10,0)'); g.addColorStop(1, 'rgba(60,35,10,.65)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H);
  ov.fillStyle = `rgba(255,240,210,${(r() - .5) * .06 + .03})`; ov.fillRect(0, 0, W, H); ov.restore(); }
const GR_SEPIA = { sat: .22, tint: [1.18, 1.0, .74], vig: .7, grain: .06, ca: .004, expo: 1.02 };
const GR_NIGHT3 = { ...GR.night, sat: .92, tint: [.93, .98, 1.1], vig: .64 };
// transição em chicote: borra a imagem 3D na horizontal perto do corte
const glCanvas = document.getElementById('gl');
function whipSmear(k, dir = 1) { if (k <= 0) return; ov.save(); ov.globalAlpha = .18 * k; for (let i = 1; i <= 7; i++) ov.drawImage(glCanvas, 0, 0, glCanvas.width, glCanvas.height, dir * i * 26 * k, 0, W, H); ov.restore();
  ov.save(); ov.globalAlpha = .5 * k; speedStreaks(0, k * .8, { color: 'rgba(255,255,255,', n: 30 }); ov.restore(); }
const WHIPS = [3, 6, 8, 10, 17, 19, 22, 23];   // planos que entram com chicote

// =====================================================================
// LABORATÓRIO: Terra e Lua, patinadora, prato que gira
// =====================================================================
const L = SETS.lab2;
{ const earthT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2a6ac8'; g.fillRect(0, 0, w, h); const r = rng(12); g.fillStyle = '#4aa84a';
    for (let i = 0; i < 26; i++) { const x = r() * w, y = h * .2 + r() * h * .6; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = 30 + r() * 70; g.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr); } g.fill(); }
    g.fillStyle = '#f4f8fa'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 60, 12, 0, 0, TAU); g.fill(); } });
  const moonT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#c9c6c0'; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(120,115,110,.5)'; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 9, 0, TAU); g.fill(); } });
  L.earth = group(L, [80, 0, 0]); L.earthBall = mesh(new THREE.SphereGeometry(.8, 48, 32), toon(0xffffff, { map: earthT }), { parent: L.earth, ol: true, olt: .015 });
  const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x6ab8ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); atm.scale.setScalar(2.4); L.earth.add(atm);
  L.moon3 = mesh(new THREE.SphereGeometry(.2, 32, 20), toon(0xffffff, { map: moonT }), { parent: L.earth, ol: true, olt: .01 });
  const ringPts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; ringPts.push(new THREE.Vector3(Math.cos(a) * 2.0, 0, Math.sin(a) * 2.0)); }
  { const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: .08, gapSize: .06, transparent: true, opacity: .5 })); ln.computeLineDistances(); L.earth.add(ln); }
  // gelo da patinadora
  L.ice = group(L, [100, 0, 0]); cyl(1.6, 1.6, .05, toon(0xd8f0ff, { transparent: true, opacity: .8 }), { pos: [0, -.03, 0], parent: L.ice }, 48);
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(.4 + i * .25, .006, 4, 64), basic(0xffffff, { transparent: true, opacity: .4 }), { pos: [0, .005, 0], rot: [PI / 2, 0, 0], parent: L.ice, shadow: false });
  // prato
  const plateT = canvasTex(512, 512, (g, w) => { const c = w / 2; g.fillStyle = '#f6f2ea'; g.beginPath(); g.arc(c, c, 250, 0, TAU); g.fill(); g.strokeStyle = '#2f6fb3'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, 232, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 4; g.beginPath(); g.arc(c, c, 180, 0, TAU); g.stroke(); });
  const foodT = canvasTex(512, 512, (g, w) => { const c = w / 2, r = rng(4); g.save(); g.beginPath(); g.arc(c, c, 170, PI / 2, PI * 1.5); g.closePath(); g.clip();
    g.fillStyle = '#f4ead0'; g.beginPath(); g.arc(c - 40, c - 50, 90, 0, TAU); g.fill(); for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(220,205,170,.9)'; g.beginPath(); g.ellipse(c - 40 + (r() - .5) * 160, c - 50 + (r() - .5) * 160, 6, 3, r() * 3, 0, TAU); g.fill(); }
    g.fillStyle = '#7a3a1a'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(c - 90 + (r() - .5) * 90, c + 80 + (r() - .5) * 60, 9, 6, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#4aa83a'; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(c - 30 + (r() - .5) * 70, c + 70 + (r() - .5) * 70, 9, 0, TAU); g.fill(); }
    g.fillStyle = '#ff8a2a'; for (let i = 0; i < 10; i++) { g.save(); g.translate(c - 120 + r() * 40, c - 10 + (r() - .5) * 100); g.rotate(r() * 3); g.fillRect(-14, -5, 28, 10); g.restore(); } g.restore(); });
  L.plate = group(L, [120, 0, 0]); mesh(new THREE.CylinderGeometry(1.0, .8, .08, 64), [toon(0xf0ece4), toon(0xffffff, { map: plateT }), toon(0xf0ece4)], { parent: L.plate, ol: true, olt: .01 });
  L.food = mesh(new THREE.CircleGeometry(.66, 48), basic(0xffffff, { map: foodT, transparent: true }), { pos: [0, .05, 0], rot: [-PI / 2, 0, 0], parent: L.plate, shadow: false });
  L.sub.push(L.earth, L.ice, L.plate);
}

const NIGHT = (o = {}) => { const s = show('court', { night: true, ...o }); if (o.crack === 1) { C.bodyScroll.visible = true; C.bodyScroll.scale.setScalar(.6); C.bodyScroll.position.set(-.62, .44, -.02); C.bodyScroll.rotation.set(-PI / 2, 0, .3); } FR.grade = GR_NIGHT3; FR.bloom = .9; FR.dust = false; FR.moon3 = true; return s; };
const LIVE = ['davi', 'monk', 'kaelFull', 'kaelYoung', 'monkYoung', 'patient', 'chefe'];
const FIGHT = [17, 18, 19, 20, 22, 23, 24];
window.POSTFX = ({ u, d, id }) => {
  // vida: respiração sutil e piscadas em quem está em cena
  LIVE.forEach((k, i) => { const Hm = CH[k]; if (!Hm?.g.visible || !Hm.lastPose) return; const lp = Hm.lastPose, br = Math.sin(FR.t * 2.3 + i * 1.7);
    const sp = lp.spine ?? [0, 0, 0], hd = lp.head ?? [0, 0, 0]; pose(Hm, { ...lp, spine: [sp[0] + br * .02, sp[1], sp[2]], head: [hd[0] + Math.sin(FR.t * 2.3 + i * 1.7 + .7) * .025, hd[1], hd[2]] }); Hm.lastPose = lp;
    const f = Hm.f ?? {}; const bt = (FR.t + i * .83) % 3.1; if (bt < .11 && !['big', 'closed'].includes(f.eyes)) face(Hm, { ...f, eyes: 'closed' }); });
  if (FIGHT.includes(id)) FR.shake = Math.max(FR.shake || 0, .006);
  if (FR.bars) FR.ov.push(() => { const b = H * .055 * FR.bars; ov.fillStyle = '#000'; ov.fillRect(0, 0, W, b); ov.fillRect(0, H - b, W, b); });
  if (FR.moon3) FR.ov.unshift(() => moonBeam(.7));
  if (FR.rays && FR.grade !== GR.night && FR.grade !== GR_NIGHT3) FR.ov.unshift(() => godRays(.55));
  if (WHIPS.includes(id) && u < .14) FR.ov.push(() => whipSmear(1 - u / .14, 1));
  if (WHIPS.includes(id + 1) && d - u < .1) FR.ov.push(() => whipSmear(1 - (d - u) / .1, -1));
};
// posições do confronto
const KP = [1.6, 0, -2.3], MP = [-1.0, 0, .5];
const MRY = Math.atan2(KP[0] - MP[0], KP[2] - MP[2]), KRY = Math.atan2(MP[0] - KP[0], MP[2] - KP[2]);
const LEFT_OF_MONK = [MP[0] + Math.cos(MRY) * 1.0, 0, MP[2] - Math.sin(MRY) * 1.0];
const standMonk = (o = {}, f = {}) => { put(monk(), 'court', MP, MRY); pose(monk(), { lsh: [-.3, 0, .2], rsh: [-.3, 0, -.2], ...o }); face(monk(), { eyes: 'squint', ...f }); };
const standKael = (o = {}, f = {}, p = KP, ry = KRY) => { put(kael(), 'court', p, ry); pose(kael(), { lsh: [-.4, 0, .4], rsh: [-.4, 0, -.4], ...o }); face(kael(), { brows: 'angry', eyes: 'dot', ...f }); };
const MONK_R = [MP[0] - Math.cos(MRY) * .38, 1.58, MP[2] + Math.sin(MRY) * .38];   // alvo à esquerda da tela: o monge fica na metade direita
const chest = (Hm) => worldOf(Hm.spine).add(new THREE.Vector3(0, .45, 0));

// ---- os planos ----
// 1 — gancho: "E se uma pedrinha te fizesse esquecer metade do mundo?" (rosto do monge, a esquerda vira papel)
SH[1] = ({ u, d }) => {
  NIGHT(); standMonk({}, { eyes: u > 1.95 ? 'big' : 'squint', brows: u > 1.95 ? 'sad' : 'neutral' });
  const k = ease(u / d); cam('court', [MP[0] + Math.sin(MRY) * lerp(3.0, 2.6, k), 1.7, MP[2] + Math.cos(MRY) * lerp(3.0, 2.6, k)], MONK_R, { fov: 34 });
  const P = redStones[0]; const pq = clamp((u - .45) / 1.5); const from = cw([MP[0] - 1.6, 2.1, MP[2] + .4]), to = worldOf(monk().lsh);
  if (u > .45 && u < 1.95) { const B = bez(from, cw([MP[0] - .6, 2.6, MP[2] + 1.2]), to); placeRed(0, B(pq), u * 40, 1); const pts = []; for (let j = 0; j <= 14; j++) pts.push(B(Math.max(0, pq - .35 + .35 * j / 14))); RR[0].set(pts, 1); }
  FR.ov.push(() => neglectFX(W / 2 * easeOut(clamp((u - 1.95) / .5)), 1));
  impact(u, 1.95, [1, .3, .2], .06); zoomPunch(.12 * decay(u, 1.95, 4)); FR.shake = .03 * decay(u, 1.95, 6);
  FR.ov.push(() => onoma('TÓC!', W * .72, H * .3, FR.t - u + 1.95, { size: 120, rot: .12 }));
};
// 2 — recap: o Kael no muro com as três pedrinhas
SH[2] = ({ u, d }) => {
  const camP = [1.0, .9, 1.6], tgt = [1.5, 4.3, -4.45]; const dir = tgt.map((v, i) => v - camP[i]); const n = Math.hypot(...dir);
  NIGHT({ moonAt: camP.map((v, i) => v + dir[i] / n * 34 + (i === 1 ? .6 : 0)) }); FR.bloom = 1.1;
  const K = CH.kael; put(K, 'court', [1.5, 3.45, -4.45], 0); pose(K, { rsh: [-1.4, 0, -.5], rel: [-1.0, 0, 0], lsh: [-.2, 0, .2] }); face(K, { eyes: 'dot', brows: 'angry' });
  const k = ease(u / d); cam('court', [camP[0], camP[1] + k * .25, camP[2] + k * .5], tgt, { fov: 36, ap: .0008 });
  scene.updateMatrixWorld(true); palm3(worldOf(K.rtip).add(new THREE.Vector3(0, .05, 0)), .065, u * 5, sm(.2, .6, u), { sc: .9 });
  FR.ov.unshift(() => focusLines(W / 2, H * .3, .28, { color: 'rgba(0,0,10,' }));
};
// 3 — ele pulou; as pedrinhas continuaram em órbita com o giro que ele tinha dado
SH[3] = ({ u, d }) => {
  NIGHT(); const land = .95; const q = clamp(u / land);
  const p = [lerp(1.5, KP[0], q), u < land ? lerp(3.45, 0, easeIn(q)) + Math.sin(q * PI) * .8 : 0, lerp(-4.45, KP[2], q)];
  standKael(u < land ? { lsh: [-2.6, 0, .6], rsh: [-2.6, 0, -.6], lkn: [1.0, 0, 0], rkn: [.6, 0, 0] } : { hy: lerp(.6, .95, sm(land, land + .5, u)), lkn: [1.4 * (1 - sm(land, land + .5, u)), 0, 0], rkn: [1.4 * (1 - sm(land, land + .5, u)), 0, 0], spine: [.4 * (1 - sm(land, land + .5, u)), 0, 0], rsh: [-1.3, 0, -.4], rel: [-.9, 0, 0] }, {}, p);
  standMonk({}, { eyes: 'big', brows: 'up' }); put(davi(), 'court', [-2.4, 0, 1.7], .6); pose(davi(), { lsh: [-.6, 0, .4], rsh: [-.6, 0, -.4] }); face(davi(), { eyes: 'big', mouth: 'o' });
  scene.updateMatrixWorld(true); palm3(worldOf(kael().rtip).add(new THREE.Vector3(0, .05, 0)), .065, u * 5 + 1, 1, { sc: .9 });
  const k = ease(u / d); cam('court', [lerp(3.6, 3.2, k), lerp(2.2, 1.9, k), lerp(3.4, 3.0, k)], [.6, 1.2, -1.6], { fov: 44 });
  FR.shake = .07 * decay(u, land, 6); impact(u, land, [1, .4, .3], .06);
  FR.ov.push(() => { if (u > land) { const [x, y] = proj(cw([KP[0], .05, KP[2]]).toArray()); spiralWave(x, y, (u - land) / .8, .8, { col: RED, R: 380, sy: .3 }); }
    onoma('TUM!', W * .62, H * .55, FR.t - u + land, { size: 140, rot: -.1, c1: '#ffffff', c2: '#ff7a5a' }); });
};
// 4 — a regra: o giro nasce na mão de quem gira; sem toque, sem giro
SH[4] = ({ u, d }) => {
  NIGHT(); FR.bloom = 1.0;
  kaelHand.visible = true; kaelHand.scale.setScalar(1); kaelHand.position.set(...wp('court', [0, 1.1, 1.2])); kaelHand.rotation.set(-.35, .3, 0);
  cam('court', [1.0, 3.1, 4.3], [0, 1.12, 1.0], { fov: 34, ap: .002 }); scene.updateMatrixWorld(true);
  const pal = palmPoint(kaelHand, camera); const touches = [.96, 2.24, 3.24];
  const offs = [new THREE.Vector3(-.28, .02, .1), new THREE.Vector3(0, .05, -.05), new THREE.Vector3(.28, .02, .1)];
  touches.forEach((t0, i) => { const on = u > t0; const p = pal.clone().add(offs[i]); placeRed(i, p, on ? (u - t0) * 30 : 0, on ? sm(t0, t0 + .2, u) : 0, 2.2); });
  const still = u > 3.8; if (still) { stone.visible = true; stone.position.copy(pal.clone().add(new THREE.Vector3(.0, .02, .55))); stone.scale.setScalar(2.2); stone.ball.rotation.set(.3, 0, 0); }
  FR.ov.push(() => { touches.forEach((t0, i) => { const p = proj(pal.clone().add(offs[i]).toArray()); if (u > t0 - .15 && u < t0 + .4) { const kk = 1 - Math.abs(u - t0) / .4; sparkBurst(p[0], p[1], 60, 16, kk, RED, i + 3); circle(p[0], p[1], 50 + (u - t0) * 120, { stroke: '#ff6a4a', w: 6, a: Math.max(0, kk) }); } });
    if (still) { const p = proj(stone.position.toArray()); const a = sm(3.8, 4.0, u); circle(p[0], p[1], 70, { stroke: '#ffffff', w: 6, a }); if (u > 4.7) { line([[p[0] - 60, p[1] - 60], [p[0] + 60, p[1] + 60]], { color: '#ff4a3a', w: 10 }); line([[p[0] + 60, p[1] - 60], [p[0] - 60, p[1] + 60]], { color: '#ff4a3a', w: 10 }); } txt('SEM TOQUE', p[0], p[1] + 120, { size: 48, color: '#fff', a }); }
    txt('REGRA DO GIRO', W / 2, 300, { size: 70, color: '#ffc21a', a: sm(.9, 1.1, u), scale: backOut((u - .9) / .25) }); });
  FR.ov.unshift(() => focusLines(W / 2, H * .55, .2, { color: 'rgba(255,200,170,' }));
};
// 5 — Na real: coisa que gira voa firme — frisbee com giro x frisbee sem giro
const FRIS = (() => { const L = SETS.lab2; const mk = (col) => { const g = group(L, [180, 0, 0]); mesh(new THREE.CylinderGeometry(.5, .45, .06, 40), toon(col), { parent: g, ol: true, olt: .012 }, 40); mesh(new THREE.TorusGeometry(.48, .04, 8, 40), toon(new THREE.Color(col).multiplyScalar(.8)), { pos: [0, -.02, 0], rot: [PI / 2, 0, 0], parent: g });
  mesh(new THREE.CircleGeometry(.25, 32), basic(0xffffff, { map: canvasTex(128, 128, (q, w) => { q.strokeStyle = '#ffffff'; q.lineWidth = 8; q.beginPath(); for (let k = 0; k < 80; k++) { const t = k / 80; q.lineTo(w / 2 + Math.cos(t * 12) * t * 50, w / 2 + Math.sin(t * 12) * t * 50); } q.stroke(); }), transparent: true }), { pos: [0, .032, 0], rot: [-PI / 2, 0, 0], parent: g, shadow: false }); L.sub.push(g); return g; };
  return [mk(0xe8463a), mk(0x2f8ad8)]; })();
SH[5] = ({ u, d }) => {
  show('lab2', { sub: FRIS }); FR.grade = GR.sci; FR.bloom = .6; FR.dust = false;
  const fly = (u % 3) / 3; FRIS[0].position.set(180 + lerp(-2.4, 2.4, fly), 1.0 + Math.sin(fly * PI) * .2, 0); FRIS[0].rotation.set(.12, u * 18, 0);
  const t2 = clamp((u - 1.0) / 2.8); FRIS[1].position.set(180 + lerp(-1.8, 1.2, t2), -.7 - t2 * t2 * 1.1, 0); FRIS[1].rotation.set(t2 * 3.4, 0, t2 * 2.2);
  cam('lab2', [180, 2.6, 5.6], [180, -.1, 0], { fov: 44 });
  FR.ov.push(() => { const a = proj(FRIS[0].getWorldPosition(new THREE.Vector3()).toArray()), b = proj(FRIS[1].getWorldPosition(new THREE.Vector3()).toArray());
    txt('COM GIRO: VOA FIRME', W / 2, H * .22, { size: 50, color: '#ffd34a', a: sm(1.6, 2.0, u) }); for (let i = 0; i < 2; i++) glowStroke(() => ov.ellipse(a[0], a[1], 150, 40, 0, -u * 12 + i * PI, -u * 12 + i * PI + 1.6), GOLD, 4, 10, .7);
    txt('SEM GIRO: VIRA E CAI', W / 2, H * .7, { size: 50, color: '#ff8a6a', a: sm(3.0, 3.4, u) }); if (u > 2.4) txt('FRISBEE', W / 2, 300, { size: 70, color: '#ffc21a', scale: backOut((u - 2.4) / .25) }); });
};
// 6 — o Kael fechou os braços e as pedrinhas giraram mais rápido
SH[6] = ({ u, d }) => {
  NIGHT(); const cl = sm(.9, 1.7, u);
  standKael({ rsh: [-1.25, 0, -.1], rel: [-1.25, 0, 0], lsh: [lerp(-.5, -1.35, cl), 0, lerp(.3, -.05, cl)], lel: [lerp(-.3, -1.5, cl), 0, 0], head: [.25, 0, 0] }, { eyes: 'squint', mouth: 'smile', lookY: -.5 });
  const R = lerp(.09, .04, cl); const ang = u * lerp(4, 14, cl) + cl * 6;
  scene.updateMatrixWorld(true); const hand = worldOf(kael().rtip).add(new THREE.Vector3(0, .04, 0)); palm3(hand, R, ang, 1, { sc: 1.0, roll: .5 });
  const C0 = SETS.court.position; cam('court', [hand.x - C0.x - .7, hand.y + .45, hand.z - C0.z + 1.7], [hand.x - C0.x, hand.y + .05, hand.z - C0.z], { fov: 34, ap: .003 });
  FR.ov.push(() => { const p = proj(hand.toArray()); for (let i = 0; i < 2; i++) glowStroke(() => ov.arc(p[0], p[1], lerp(150, 80, cl), -ang + i * PI, -ang + i * PI + 1.3), RED, 5, 14, .4 + .5 * cl); sparkBurst(p[0], p[1], 90, 14, cl, RED, 6); });
  FR.ov.unshift(() => focusLines(W / 2, H * .5, .2 + .3 * cl, { color: 'rgba(30,0,0,' }));
};
// 7 — Na real: patinadora — braço fechado, giro mais rápido; o giro se concentra
SH[7] = ({ u, d }) => {
  show('lab2', { sub: [SETS.lab2.ice] }); FR.grade = GR.sci; FR.bloom = .6; FR.dust = false;
  const cl = sm(1.1, 1.6, u); const S = CH.skater; const ang = u * lerp(5, 5, 0) + Math.max(0, u - 1.1) * Math.max(0, u - 1.1) * 7 * cl + u * 4;
  put(S, 'lab2', [100, .02, 0], ang); pose(S, { lsh: [-1.5 + cl * .9, 0, lerp(1.4, .15, cl)], rsh: [-1.5 + cl * .9, 0, lerp(-1.4, -.15, cl)], lel: [-1.4 * cl, 0, 0], rel: [-1.4 * cl, 0, 0], lhip: [-.1, 0, .1], rkn: [.6, 0, 0] }); face(S, { eyes: 'closed', mouth: 'smile' });
  cam('lab2', [100, 1.6, 4.0], [100, 1.0, 0], { fov: 40 });
  FR.ov.push(() => { const cx = W / 2, cy = H * .5, Rr = lerp(330, 140, cl);
    for (let i = 0; i < 3; i++) { ov.save(); ov.globalAlpha = .6; ov.strokeStyle = '#ffffff'; ov.lineWidth = 5; ov.beginPath(); ov.ellipse(cx, cy - 80 + i * 40, Rr, Rr * .22, 0, -ang * 2 - i, -ang * 2 - i + 2); ov.stroke(); ov.restore(); }
    const rpm = Math.round(lerp(60, 240, cl) / 10) * 10; txt(`${rpm} RPM`, W / 2, 300, { size: 70, color: cl > .5 ? '#ffc21a' : '#ffffff' });
    const v = sm(2.9, 3.2, u); if (v) { const y0 = H * .78; ov.save(); ov.globalAlpha = v; ov.fillStyle = 'rgba(255,255,255,.15)'; ov.fillRect(W * .15, y0, W * .7, 26);
      ov.fillStyle = '#8fd0ff'; ov.fillRect(W * .15, y0, W * .7 * lerp(1, .35, cl), 26); ov.fillStyle = '#ffd34a'; ov.fillRect(W * .15, y0 + 50, W * .7 * lerp(.35, 1, cl), 26); ov.restore();
      txt('RAIO', W * .12, y0 + 13, { size: 36, color: '#8fd0ff', align: 'right', a: v }); txt('VELOCIDADE', W * .12, y0 + 63, { size: 36, color: '#ffd34a', align: 'right', a: v }); txt('O GIRO SE CONCENTRA', W / 2, y0 - 60, { size: 48, color: '#ffffff', a: sm(4.1, 4.4, u) }); } });
};
// 8 — girou a pedra grande na palma e jogou; no ar, as três pequenas se soltaram
SH[8] = ({ u, d }) => {
  NIGHT(); const thr = 2.0, split = 3.4;
  if (u < thr) { standKael({ rsh: [lerp(-1.2, -2.6, sm(1.5, 1.9, u)), 0, -.4], rel: [-1.0, 0, 0] }, { mouth: 'smile', eyes: 'squint' });
    scene.updateMatrixWorld(true); const p = worldOf(kael().rtip).add(new THREE.Vector3(0, .12, 0)); const spin = u * (10 + u * 14);
    bigRed.visible = true; bigRed.position.copy(p); bigRed.ball.rotation.set(.3, spin, 0); bigSpiral.position.copy(p); bigSpiral.set(sm(1.2, 1.5, u), spin * .4);
    const k = ease(u / thr); cam('court', [KP[0] - 1.5 + k * .3, 1.7, KP[2] + 2.8 - k * .4], [KP[0], 1.5, KP[2]], { fov: 38 });
    FR.ov.push(() => { const pp = proj(p.toArray()); spiralFX(pp[0], pp[1], 90 + 60 * sm(1.2, 1.6, u), -spin * .3, sm(1.2, 1.5, u), { col: RED, w: 5 }); });
  } else { standKael({ rsh: [-.4, 0, -.4], rel: [-.2, 0, 0] }, { mouth: 'smile' }); const A = cw([KP[0] - .1, 1.8, KP[2] + .1]), Bm = cw([MP[0] + .6, 1.6, MP[2] - .5]);
    const q = (u - thr) / (d - thr); const P = (t) => A.clone().lerp(Bm, t * .85).add(new THREE.Vector3(0, Math.sin(t * PI) * .4, 0)); const p = P(q);
    if (u < split) { bigRed.visible = true; bigRed.position.copy(p); bigRed.ball.rotation.set(.3, u * 50, 0); bigSpiral.position.copy(p); bigSpiral.set(1, u * 20); const pts = []; for (let j = 0; j <= 16; j++) pts.push(P(Math.max(0, q - .3 + .3 * j / 16))); RBIG.set(pts, 1); }
    else { const s = sm(split, d, u); for (let i = 0; i < 3; i++) { const off = new THREE.Vector3(Math.cos(i * TAU / 3 + u * 4) * .35 * s, Math.sin(i * TAU / 3 + u * 4) * .35 * s, 0); placeRed(i, p.clone().add(off), u * 40, 1); RR[i].set([p.clone(), p.clone().add(off.clone().multiplyScalar(.5)), p.clone().add(off)], 1); } }
    const back = P(Math.max(0, q - .14)); camera.position.copy(back.clone().add(new THREE.Vector3(.5, .3, .9))); camera.up.set(0, 1, 0); camera.lookAt(p); camera.fov = 44; camera.updateProjectionMatrix(); FR.focus = camera.position.distanceTo(p);
    if (u > split && u < split + .1) FR.flash = .35; zoomPunch(.08 * decay(u, split, 5));
    FR.ov.unshift(() => speedStreaks(-.4, .5));
  }
};
// 9 — "Que nem o Wekapipo, de JoJo." (as três pedrinhas abrindo em leque, câmera lenta)
SH[9] = ({ u, d }) => {
  NIGHT(); const c = cw([.4, 1.7, -.8]); const s = .6 + u * .25;
  const pos = [0, 1, 2].map(i => { const a = -PI / 2 + (i - 1) * .9; return c.clone().add(new THREE.Vector3(Math.cos(a) * s * .9, -Math.sin(a) * s * .5 * 0 + (i - 1) * .1, Math.sin(a) * s * .4 + .2)); });
  pos.forEach((p, i) => { placeRed(i, p, u * 8, 1, 1.4); RR[i].set([c.clone(), c.clone().lerp(p, .5).add(new THREE.Vector3(0, .1, 0)), p], 1, .09); });
  cam('court', [.4, 1.75, 1.3], [.4, 1.65, -.8], { fov: 40, ap: .002 });
  FR.ov.unshift(() => { focusLines(W / 2, H * .45, .55, { color: 'rgba(255,190,170,' }); halftone(.3, '60,10,10'); });
  FR.ov.push(() => pos.forEach((p, i) => { const pp = proj(p.toArray()); sparkBurst(pp[0], pp[1], 50, 10, .9, RED, 20 + i); }));
};
// 10 — cada uma fez uma curva diferente e acertou o monge pela esquerda
SH[10] = ({ u, d }) => {
  NIGHT(); const hit = 2.8; standMonk(u < hit ? {} : { lsh: [-.2, 0, 1.0], spine: [0, 0, .25] }, u < hit ? { eyes: 'squint' } : { eyes: 'big', mouth: 'o', brows: 'up' });
  standKael({ rsh: [-1.3, 0, -.6], rel: [-.2, 0, 0] }, { mouth: 'smile' });
  put(davi(), 'court', [-2.4, 0, 1.7], .6); pose(davi(), { lsh: [-.6, 0, .4], rsh: [-1.6, 0, -.4] }); face(davi(), { eyes: 'big', mouth: 'o' });
  scene.updateMatrixWorld(true); const T = worldOf(monk().lsh); const start = cw([.4, 1.7, -.8]);
  const ctrls = [cw([-2.6, 2.6, -2.4]), cw([.2, 3.2, 1.6]), cw([-3.0, .7, 1.2])];
  const q = clamp(u / hit);
  ctrls.forEach((cc, i) => { const B = bez(start, cc, T); const qi = clamp(q * (1 + i * .06)); if (u < hit) { placeRed(i, B(qi), u * 40, 1); const pts = []; for (let j = 0; j <= 18; j++) pts.push(B(Math.max(0, qi - .3 + .3 * j / 18))); RR[i].set(pts, 1); } });
  cam('court', [2.6, 3.4, 4.6], [-.6, 1.0, -.2], { fov: 46 });
  impact(u, hit, [1, .3, .2]); FR.shake = .07 * decay(u, hit, 6);
  FR.ov.push(() => { if (u > hit) { const [x, y] = proj(T.toArray()); spiralWave(x, y, (u - hit) / .6, 1, { col: RED, R: 360, sy: .6 }); }
    onoma('TÓC!', W * .3, H * .32, FR.t - u + hit, { size: 160, rot: -.12 }); });
  if (u > hit) FR.ov.unshift(() => halftone(decay(u, hit, 3) * .8, '80,10,10'));
};
// 11 — e a metade esquerda do mundo sumiu pra ele (efeito vertigo + papel em branco)
SH[11] = ({ u, d }) => {
  NIGHT(); standMonk({ lsh: [-.2, 0, .6] }, { eyes: 'big', brows: 'sad', mouth: 'o', mouthSize: .7 });
  const k = ease(u / d), dist = lerp(1.2, 3.4, k), hgt = .9, fov = 2 * Math.atan(hgt / dist) * 180 / PI;
  cam('court', [MP[0] + Math.sin(MRY) * dist, 1.66, MP[2] + Math.cos(MRY) * dist], [MP[0] - Math.cos(MRY) * .3, 1.62, MP[2] + Math.sin(MRY) * .3], { fov, ap: .002 });
  FR.ov.push(() => neglectFX(W / 2 * easeOut(clamp((u - .45) / .7)), 1));
};
// 12 — ele não ficou cego; só esqueceu que a esquerda existia (o Davi acena e o monge não vê)
SH[12] = ({ u, d }) => {
  NIGHT(); const look = Math.sin(u * 2.4) * .6 - .4; standMonk({ head: [0, look, 0] }, { eyes: 'dot', brows: 'sad', look: -1 });
  put(davi(), 'court', LEFT_OF_MONK.map((v, i) => i === 2 ? v + .6 : v), MRY - PI * .8); pose(davi(), { rsh: [-2.5, 0, -.5 + Math.sin(u * 12) * .3], rel: [-.6, 0, 0], lsh: [-.4, 0, .3] }); face(davi(), { mouth: 'o', brows: 'up' });
  cam('court', [MP[0] + .4, 1.6, MP[2] + 3.4], [MP[0] - .2, 1.3, MP[2] - .2], { fov: 42 });
  FR.ov.push(() => { neglectFX(W * .48, .55); const [x, y] = proj(worldOf(davi().head).toArray()); if (u > 1.2) txt('?', proj(worldOf(monk().head).toArray())[0] + 80, proj(worldOf(monk().head).toArray())[1] - 120, { size: 110, color: '#ffffff', scale: backOut((u - 1.2) / .2) }); });
};
// 13 — Na real: heminegligência
SH[13] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.brain] }); s.cereb.visible = false; FR.grade = GR.sci; FR.bloom = .7; FR.dust = false;
  const k = ease(u / d); cam('science', [lerp(.6, 0, k), .4, lerp(5.6, 4.6, k)], [0, 0, 0], { fov: 38 });
  FR.ov.push(() => { const a = sm(1.1, 1.4, u); txt('HEMINEGLIGÊNCIA', W / 2, 300, { size: 76, color: '#ffc21a', a, scale: backOut((u - 1.1) / .25) });
    const c = proj(wp('science', [.35, .2, .3])); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(c[0], c[1], 10, c[0], c[1], 260); g.addColorStop(0, `rgba(255,190,80,${.4 * a})`); g.addColorStop(1, 'rgba(255,190,80,0)'); ov.fillStyle = g; ov.fillRect(c[0] - 260, c[1] - 260, 520, 520); ov.restore(); });
};
// 14 — o lado direito do cérebro cuida da esquerda do mundo
SH[14] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { const cy = H * .36, bx = W / 2; const hurt = sm(2.9, 3.2, u), fade = sm(3.6, 4.3, u);
    // cérebro visto de cima: duas metades
    ov.save(); ov.fillStyle = '#f0a8b8'; ov.beginPath(); ov.ellipse(bx - 95, cy, 90, 150, 0, 0, TAU); ov.fill(); ov.fillStyle = hurt ? `rgb(${240},${lerp(168, 70, hurt) | 0},${lerp(184, 60, hurt) | 0})` : '#f0a8b8'; ov.beginPath(); ov.ellipse(bx + 95, cy, 90, 150, 0, 0, TAU); ov.fill(); ov.restore();
    txt('ESQ.', bx - 95, cy, { size: 40, color: '#5a2030', stroke: 0 }); txt('DIR.', bx + 95, cy, { size: 40, color: '#5a2030', stroke: 0 });
    if (hurt) { line([[bx + 50, cy - 50], [bx + 140, cy + 50]], { color: '#ff2a2a', w: 12 }); line([[bx + 140, cy - 50], [bx + 50, cy + 50]], { color: '#ff2a2a', w: 12 }); }
    // mundo: duas metades embaixo
    const wy = H * .74; ov.save(); ov.fillStyle = '#3a8ad8'; ov.fillRect(W * .1, wy - 140, W * .38, 280); ov.fillStyle = '#5ab04a'; ov.fillRect(W * .52, wy - 140, W * .38, 280); ov.restore();
    txt('MUNDO ESQUERDO', W * .29, wy, { size: 38, color: '#fff' }); txt('MUNDO DIREITO', W * .71, wy, { size: 38, color: '#fff' });
    const a1 = sm(.8, 1.4, u); if (a1) { glowStroke(() => { ov.moveTo(bx + 95, cy + 150); ov.quadraticCurveTo(bx, H * .55, lerp(bx + 95, W * .29, a1), lerp(cy + 150, wy - 150, a1)); }, GOLD, 8, 16, 1 - hurt * .7);
      glowStroke(() => { ov.moveTo(bx - 95, cy + 150); ov.quadraticCurveTo(bx, H * .55, lerp(bx - 95, W * .71, a1), lerp(cy + 150, wy - 150, a1)); }, ['#e0f0ff', '#8fd0ff', '#3a8ad8'], 6, 12, 1); }
    if (fade) { ov.save(); ov.globalAlpha = fade; ov.fillStyle = paperPat; ov.fillRect(W * .1, wy - 140, W * .38, 280); ov.restore(); txt('SOME DA ATENÇÃO', W * .29, wy + 190, { size: 40, color: '#ff8a6a', a: fade }); } });
};
// 15 — desenha um relógio com todos os números de um lado só
SH[15] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { const cx = W / 2, cy = H * .45, R = 300; ov.save(); ov.fillStyle = paperPat; ov.translate(cx, cy); ov.rotate(-.03); ov.fillRect(-420, -480, 840, 960); ov.restore();
    const draw = sm(.3, 1.0, u); ov.save(); ov.strokeStyle = '#2a2a3a'; ov.lineWidth = 7; ov.lineCap = 'round'; ov.beginPath(); for (let i = 0; i <= 90 * draw; i++) { const a = -PI / 2 + i / 90 * TAU; const rr = R + Math.sin(i * .7) * 4; ov[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ov.stroke(); ov.restore();
    const nums = Math.floor(clamp((u - 1.0) / 1.6) * 12); for (let i = 0; i < nums; i++) { const a = -PI / 2 + (i / 11) * PI; const rr = R * .78; ov.save(); ov.font = '700 64px RC'; ov.fillStyle = '#2a2a3a'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.fillText(String(i + 1), cx + Math.cos(a) * rr * .9 + 30, cy + Math.sin(a) * rr); ov.restore(); }
    if (u > 2.6) { ov.save(); ov.globalAlpha = sm(2.6, 2.8, u); ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 6; ov.setLineDash([16, 12]); ov.beginPath(); ov.arc(cx, cy, R * .82, PI / 2, PI * 1.5); ov.stroke(); ov.restore(); txt('VAZIO', cx - R * .5, cy, { size: 56, color: '#ff4a3a', stroke: 0 }); }
    const pen = [cx + Math.cos(-PI / 2 + draw * TAU) * R, cy + Math.sin(-PI / 2 + draw * TAU) * R]; if (u < 2.7) { ov.save(); ov.translate(pen[0], pen[1]); ov.rotate(.7); ov.fillStyle = '#f2c94c'; ov.fillRect(-10, -160, 20, 150); ov.fillStyle = '#2a2a3a'; ov.beginPath(); ov.moveTo(-10, -10); ov.lineTo(10, -10); ov.lineTo(0, 10); ov.fill(); ov.restore(); } });
};
// 16 — Isso existe: come só metade do prato; gira o prato… e come o resto
SH[16] = ({ u, d }) => {
  const L2 = show('lab2', { sub: [SETS.lab2.plate] }); FR.grade = GR.sci; FR.dust = false; FR.bloom = .6;
  const spin = sm(3.1, 3.9, u); L2.plate.rotation.y = spin * PI; L2.food.material.opacity = 1 - sm(4.2, 5.0, u);
  cam('lab2', [120, 2.6, 1.6], [120, 0, 0], { fov: 40 });
  FR.ov.push(() => { const c = proj(wp('lab2', [120, .05, 0])); if (u > 3.0 && u < 4.2) spiralFX(c[0], c[1], 300, -u * 6, sm(3.0, 3.2, u) * (1 - sm(3.9, 4.2, u)), { w: 6 });
    if (u > .3 && u < 3.0) { txt('SÓ VÊ ESTE LADO', W * .72, H * .2, { size: 42, color: '#8fd0ff', a: sm(.3, .6, u) }); }
    txt('ISSO EXISTE', W / 2, 260, { size: 64, color: '#ffc21a', a: sm(.1, .3, u), scale: backOut((u - .1) / .25) }); if (u > 3.2) txt('GIRA O PRATO', W / 2, H * .78, { size: 60, color: '#ffd34a', scale: backOut((u - 3.2) / .25) }); });
};
// 17 — "Bah, e o Kael sabia: o próximo ataque viria pela esquerda do monge."
SH[17] = ({ u, d }) => {
  NIGHT(); standKael({ rsh: [-1.3, 0, -.5], rel: [-1.2, 0, 0] }, { mouth: 'smile', eyes: 'squint', brows: 'angry' });
  standMonk({ head: [0, -.3, 0] }, { eyes: 'dot', brows: 'sad' });
  scene.updateMatrixWorld(true); palm3(worldOf(kael().rtip).add(new THREE.Vector3(0, .05, 0)), .065, u * 6, 1, { sc: .9 });
  const k = ease(u / d); const fx = (MP[0] - KP[0]) / 3.82, fz = (MP[2] - KP[2]) / 3.82; cam('court', [KP[0] - fx * lerp(2.7, 2.4, k) - 1.1, lerp(1.4, 1.3, k), KP[2] - fz * lerp(2.7, 2.4, k)], [MP[0], 1.2, MP[2]], { fov: 46 });
  FR.ov.unshift(() => { const gr = ov.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, H * .8); gr.addColorStop(0, 'rgba(160,20,30,0)'); gr.addColorStop(1, 'rgba(160,20,30,.4)'); ov.fillStyle = gr; ov.fillRect(0, 0, W, H); });
  FR.ov.push(() => { const a = sm(2.9, 3.2, u); if (!a) return; const m = proj(worldOf(monk().head).toArray()), l = proj(cw(LEFT_OF_MONK).add(new THREE.Vector3(0, 1.4, 0)).toArray());
    glowStroke(() => { ov.moveTo(m[0], m[1] - 40); ov.quadraticCurveTo((m[0] + l[0]) / 2, m[1] - 200, l[0], l[1]); }, RED, 8, 18, a); circle(l[0], l[1], 40, { stroke: '#ff4a3a', w: 8, a, glow: 16 }); txt('ESQUERDA', l[0], l[1] - 80, { size: 50, color: '#ff6a5a', a }); });
};
// 18 — o Davi entendeu e virou o olho esquerdo do mestre (+ ação: o Kael lança as três pedrinhas em sequência)
SH[18] = ({ u, d }) => {
  NIGHT(); const S = 2.56;
  if (u < S) { standMonk({}, { eyes: 'dot', brows: 'sad' }); const q = sm(.2, 1.6, u);
    const from = [-2.4, 0, 1.7]; const p = from.map((v, i) => lerp(v, LEFT_OF_MONK[i], q)); put(davi(), 'court', p, q < 1 ? Math.atan2(LEFT_OF_MONK[0] - from[0], LEFT_OF_MONK[2] - from[2]) : MRY);
    pose(davi(), q > 0 && q < 1 ? walkPose(u, 1.3, .5) : { lsh: [-.9, 0, .5], rsh: [-.9, 0, -.5], lkn: [.3, 0, 0], rkn: [.3, 0, 0], hy: .9 }); face(davi(), { brows: 'angry', eyes: 'dot' });
    cam('court', [MP[0] - 2.6, 1.9, MP[2] + 3.0], [MP[0] - .4, 1.1, MP[2] - .4], { fov: 42 });
    FR.ov.push(() => { const a = sm(1.4, 1.7, u); if (!a) return; const h = proj(worldOf(davi().head).toArray()); ov.save(); ov.globalAlpha = a; ov.strokeStyle = '#ffd34a'; ov.lineWidth = 7; ov.shadowColor = '#ffb020'; ov.shadowBlur = 20;
      ov.beginPath(); ov.ellipse(h[0], h[1] - 110, 46, 26, 0, 0, TAU); ov.stroke(); ov.fillStyle = '#ffd34a'; ov.beginPath(); ov.arc(h[0], h[1] - 110, 13, 0, TAU); ov.fill(); ov.restore(); auraFX(davi(), a * .8); });
  } else { const v = u - S; FR.bars = 1;
    standKael({ rsh: [-1.4 - Math.sin(v * 18) * .3, 0, -.6], rel: [-.3, 0, 0], lsh: [-.6, 0, .6], spine: [.1, -.25, 0], lhip: [-.3, 0, 0], rkn: [.4, 0, 0] }, { mouth: 'smile', eyes: 'squint', brows: 'angry' });
    scene.updateMatrixWorld(true); const hand = worldOf(kael().rtip).add(new THREE.Vector3(0, .1, 0)); const launch = [.15, .45, .75];
    for (let i = 0; i < 3; i++) { const t = v - launch[i]; if (t < 0) { const a = u * 2 + i * TAU / 3; placeRed(i, hand.clone().add(new THREE.Vector3(Math.cos(a) * .065, .03, Math.sin(a) * .065)), u * 40, 1, .9); }
      else { const dir = new THREE.Vector3(MP[0] - KP[0] + (i - 1) * 1.6, .1 + (i - 1) * .15, MP[2] - KP[2] + (1 - i) * .8).normalize(); const p = hand.clone().add(dir.clone().multiplyScalar(t * 7)); placeRed(i, p, u * 40, 1); RR[i].set([hand.clone(), hand.clone().lerp(p, .6), p], 1); } }
    const k = ease(v / (d - S)); cam('court', [KP[0] - 1.9 + k * .4, .6, KP[2] + 3.2 - k * .6], [KP[0], 1.45, KP[2]], { fov: 42, roll: -.14 });
    FR.ov.push(() => launch.forEach((t0, i) => { if (v > t0 && v < t0 + .25) { const p = proj(hand.toArray()); sparkBurst(p[0], p[1], 90, 18, 1 - (v - t0) / .25, RED, 40 + i); } }));
    launch.forEach(t0 => { if (v > t0 && v < t0 + .05) FR.flash = .25; });
    FR.ov.unshift(() => focusLines(W / 2, H * .35, .3, { color: 'rgba(20,0,0,' }));
  }
};
// 19 — "Esquerda!" Ele girou o corpo e desviou a primeira pedrinha (+ ação: a pedrinha volta por trás; giro no ar; antebraço girando desvia a terceira)
SH[19] = ({ u, d }) => {
  NIGHT(); FR.bloom = 1.0; const D = davi();
  if (u < 3.12) { standMonk({}, { eyes: 'big', brows: 'up' });
    const dodge = sm(1.5, 2.3, u);
    put(D, 'court', LEFT_OF_MONK, MRY + dodge * 1.4); pose(D, { spine: [-dodge * .3, -dodge * .4, dodge * .2], lsh: [-1.0, 0, .9], rsh: [-.8, 0, -.9], rkn: [.4 * dodge, 0, 0] }); face(D, { mouth: u < .7 ? 'o' : 'line', brows: 'angry', mouthSize: 1.2 });
    const slow = (x) => x < 1.4 ? x : 1.4 + (x - 1.4) * .35; const A = cw([-3.6, 1.6, -2.6]), Bp = cw([1.2, 1.5, 2.6]); const q = clamp(slow(u) / slow(3.4)); const P = (t) => A.clone().lerp(Bp, t).add(new THREE.Vector3(Math.sin(t * PI) * -.4, 0, 0));
    placeRed(0, P(q), u * 40, 1); const pts = []; for (let j = 0; j <= 16; j++) pts.push(P(Math.max(0, q - .25 + .25 * j / 16))); RR[0].set(pts, 1);
    cam('court', [LEFT_OF_MONK[0] + 1.2, 1.6, LEFT_OF_MONK[2] + 4.4], [LEFT_OF_MONK[0] - .1, 1.15, LEFT_OF_MONK[2]], { fov: 42 });
    if (u > 1.4 && u < 2.4) { FR.bars = 1; FR.ov.unshift(() => halftone(.25, '40,20,60')); }
    FR.ov.push(() => { if (dodge > 0) { auraFX(D, dodge * (1 - sm(2.6, 3.1, u))); const [x, y] = proj(worldOf(D.hips).toArray()); spiralFX(x, y - 80, 220, -u * 7, dodge * (1 - sm(2.6, 3.1, u)), { w: 6, sy: .55 }); }
      onoma('ESQUERDA!', W * .5, H * .22, FR.t - u + .08, { size: 120, rot: -.06, dur: .7, c1: '#ffffff', c2: '#ffd34a' }); });
  } else if (u < 4.3) { const v = u - 3.12, q = v / 1.18; FR.bars = 1;
    // a pedrinha faz a curva e volta por trás: giro no ar
    const jump = Math.sin(clamp((v - .25) / .6) * PI); put(D, 'court', [LEFT_OF_MONK[0], jump * .55, LEFT_OF_MONK[2]], MRY + 1.4 + clamp((v - .25) / .6) * TAU);
    pose(D, jump > 0 ? { lkn: [1.6, 0, 0], rkn: [1.6, 0, 0], lhip: [-1.2, 0, 0], rhip: [-1.2, 0, 0], lsh: [-1.6, 0, 1.2], rsh: [-1.6, 0, -1.2] } : { lsh: [-1.0, 0, .9], rsh: [-.8, 0, -.9] }); face(D, { brows: 'angry', eyes: 'squint', mouth: 'line' });
    standMonk({}, { eyes: 'dot', brows: 'up' });
    const B = bez(cw([1.4, 1.2, 2.4]), cw([-4.5, .4, 2.6]), cw([-1.6, .45, -3.2])); placeRed(0, B(clamp(q)), u * 40, 1); const pts = []; for (let j = 0; j <= 16; j++) pts.push(B(Math.max(0, q - .3 + .3 * j / 16))); RR[0].set(pts, 1);
    const a = -1.25 + v * .9; cam('court', [LEFT_OF_MONK[0] + Math.sin(a) * 3.6, 1.0 + jump * .3, LEFT_OF_MONK[2] + Math.cos(a) * 3.6], [LEFT_OF_MONK[0], .9 + jump * .4, LEFT_OF_MONK[2]], { fov: 44, roll: .1 });
    FR.ov.push(() => { if (jump > 0) { const [x, y] = proj(worldOf(D.hips).toArray()); for (let i = 0; i < 3; i++) { ov.save(); ov.globalAlpha = .6 * jump; ov.strokeStyle = '#ffd34a'; ov.lineWidth = 6; ov.beginPath(); ov.ellipse(x, y - 40 + i * 40, 200, 50, 0, -v * 20 - i, -v * 20 - i + 2.4); ov.stroke(); ov.restore(); } }
      onoma('VUSH!', W * .35, H * .3, FR.t - v + .3, { size: 110, rot: -.15, c1: '#ffffff', c2: '#ffd34a' }); });
  } else { const v = u - 4.3, hit = .55; FR.bars = 1;
    // a terceira pedrinha mergulha de cima: o antebraço girando desvia (faíscas)
    put(D, 'court', LEFT_OF_MONK, MRY); pose(D, { lsh: [-2.4, 0, .5], lel: [-1.0, 0, 0], rsh: [-.6, 0, -.6], lkn: [.5, 0, 0], rkn: [.5, 0, 0], hy: .85, spine: [.15, 0, 0] }); face(D, { brows: 'angry', eyes: 'squint', mouth: v > hit ? 'o' : 'line' });
    scene.updateMatrixWorld(true); const arm = worldOf(D.lel); const A = cw([.6, 4.2, -1.0]);
    if (v < hit) { const q = v / hit; const p = A.clone().lerp(arm, easeIn(q)); placeRed(2, p, u * 50, 1); RR[2].set([A.clone().lerp(arm, Math.max(0, easeIn(q) - .4)), p], 1); }
    else { const t = v - hit; const p = arm.clone().add(new THREE.Vector3(-t * 5, t * 2 - t * t * 4, -t * 3)); placeRed(2, p, u * 50, 1); RR[2].set([arm.clone(), p], 1 - t); }
    const k = ease(v / (d - 4.3)); cam('court', [LEFT_OF_MONK[0] + LINE[0] * (3.0 - k * .4) - PERP[0] * .8, .6, LEFT_OF_MONK[2] + LINE[1] * (3.0 - k * .4) - PERP[1] * .8], [LEFT_OF_MONK[0], 1.55, LEFT_OF_MONK[2]], { fov: 40, roll: -.12, ap: .002 });
    FR.ov.push(() => { const p = proj(arm.toArray()); spiralFX(p[0], p[1], 130, -u * 14, 1, { w: 6, sy: .6 });
      if (v > hit) { const kk = decay(v, hit, 4); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line([[p[0] + Math.cos(a) * 30, p[1] + Math.sin(a) * 30], [p[0] + Math.cos(a) * (80 + 160 * (1 - kk)), p[1] + Math.sin(a) * (80 + 160 * (1 - kk))]], { color: i % 2 ? '#ffd34a' : '#ff6a4a', w: 6, a: kk }); } sparkBurst(p[0], p[1], 200, 30, kk, GOLD, 50); }
      onoma('TCHING!', W * .62, H * .3, FR.t - v + hit, { size: 130, rot: .1, c1: '#ffffff', c2: '#bfe8ff' }); });
    impact(u, 4.3 + hit, [1, .9, .5], .06); zoomPunch(.12 * decay(v, hit, 5)); FR.shake = .05 * decay(v, hit, 6);
  }
};
// 20 — pegou a segunda no ar, deu o giro dele e devolveu (+ ação: o Kael rebate; corpo a corpo, palma contra palma; câmera em volta)
const MEET = [lerp(LEFT_OF_MONK[0], KP[0], .5), 0, lerp(LEFT_OF_MONK[2], KP[2], .5)];
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const LINE = (() => { const dx = KP[0] - LEFT_OF_MONK[0], dz = KP[2] - LEFT_OF_MONK[2], n = Math.hypot(dx, dz); return [dx / n, dz / n]; })();
const PERP = [-LINE[1], LINE[0]].map(v => v * (-LINE[1] * (MP[0] - MEET[0]) + LINE[0] * (MP[2] - MEET[2]) > 0 ? -1 : 1));   // lado oposto ao monge
const ARC0 = Math.atan2(PERP[0], PERP[1]);
SH[20] = ({ u, d }) => {
  NIGHT(); const grab = .66, mine = 1.74, back = 3.1, S = 4.52;
  if (u < back) { const P = closeHand(u, 0, { pos: [1.0, 3.1, 4.3] }); FR.grade = GR_NIGHT3; const pal = P();
    if (u < grab) { const from = pal.clone().add(new THREE.Vector3(-1.4, .8, -.8)); const q = clamp(u / grab); placeRed(1, from.clone().lerp(pal, easeIn(q)), u * 40, 1, 2.4); const pts = []; for (let j = 0; j <= 12; j++) pts.push(from.clone().lerp(pal, easeIn(Math.max(0, q - .4 + .4 * j / 12)))); RR[1].set(pts, 1, .12); }
    else if (u < mine) { placeRed(1, pal, u * 40 * (1 - sm(grab, mine, u) * .9), 1 - sm(mine - .4, mine, u), 2.4); }
    else { placeStone(pal, -(u - mine) * 35, sm(mine, mine + .25, u), 2.4, 1.5); }
    FR.ov.push(() => { const [x, y] = proj(pal.toArray()); if (u > mine - .3 && u < mine + .5) { spiralWave(x, y, (u - mine + .3) / .8, 1, { R: 420, sy: .6 }); sparkBurst(x, y, 180, 30, 1, GOLD, 6); } if (u > mine) spiralFX(x, y, 160, -u * 8, sm(mine, mine + .3, u), { w: 6 }); });
    impact(u, grab, [1, .4, .3], .06); impact(u, mine, [1, .85, .3], .06); zoomPunch(.08 * decay(u, mine, 5));
    FR.ov.push(() => onoma('PLAFT!', W * .3, H * .3, FR.t - u + grab, { size: 110, rot: -.12, c1: '#ffffff', c2: '#ff9a7a' }));
    return; }
  standMonk({}, { eyes: 'dot', brows: 'up' }); const D = davi(), K = kael();
  if (u < S + 1.0) { // devolução + o Kael rebate com a pedra grande
    const clash = S + .45;
    standKael(u < clash - .25 ? { lsh: [-.6, 0, .6], rsh: [-.6, 0, -.6] } : { rsh: [lerp(-2.6, -.4, sm(clash - .2, clash + .1, u)), 0, -.9], rel: [-.2, 0, 0], spine: [0, .4, 0] }, { eyes: u < clash - .25 ? 'big' : 'squint', brows: 'angry', mouth: u > clash ? 'smile' : 'o' });
    put(D, 'court', LEFT_OF_MONK, MRY); pose(D, { rsh: [-.4, 0, -.2], rel: [-.2, 0, 0], lsh: [-.6, 0, .4] }); face(D, { brows: 'angry' });
    scene.updateMatrixWorld(true); const Akp = chest(K); const A = cw([LEFT_OF_MONK[0] + .2, 1.6, LEFT_OF_MONK[2] + .1]); const B = bez(A, cw([.8, 2.8, 1.8]), Akp.clone().add(new THREE.Vector3(.35, .1, .2)));
    const hand = worldOf(K.rtip).add(new THREE.Vector3(0, .08, 0)); bigRed.visible = true; bigRed.position.copy(hand); bigRed.ball.rotation.set(.3, u * 40, 0); bigSpiral.position.copy(hand); bigSpiral.set(.9, u * 15);
    if (u < clash) { const q = clamp((u - back) / (clash - back)); placeStone(B(q), u * 40, 1, 1.2); const pts = []; for (let j = 0; j <= 16; j++) pts.push(B(Math.max(0, q - .35 + .35 * j / 16))); RG.set(pts, 1);
      cam('court', [-.2, 2.6, 4.6], [.2, 1.2, -.9], { fov: 46 }); FR.ov.unshift(() => speedStreaks(-.5, .4)); }
    else { const t = u - clash; const p0 = B(1); const p = p0.clone().add(new THREE.Vector3(-t * 4, t * 3 - t * t * 6, t * 2)); placeStone(p, u * 40, .6, 1.2); RG.set([p0, p], 1 - t * 1.5);
      cam('court', [KP[0] - 2.4, 1.4, KP[2] + 2.6], [KP[0] + .1, 1.4, KP[2]], { fov: 40, roll: .12 }); FR.bars = 1;
      FR.ov.push(() => { const c = proj(p0.toArray()); const kk = decay(t, 0, 3); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line([[c[0] + Math.cos(a) * 30, c[1] + Math.sin(a) * 30], [c[0] + Math.cos(a) * (90 + 200 * (1 - kk)), c[1] + Math.sin(a) * (90 + 200 * (1 - kk))]], { color: i % 2 ? '#ffd34a' : '#ff5a3a', w: 7, a: kk }); }
        sparkBurst(c[0], c[1], 220, 30, kk, GOLD, 60); sparkBurst(c[0], c[1], 220, 30, kk, RED, 61); onoma('CLANG!', W * .55, H * .28, FR.t - t, { size: 150, rot: -.1, c1: '#ffffff', c2: '#ffb347' }); }); }
    impact(u, clash, [1, .6, .3], .07); FR.shake = Math.max(FR.shake || 0, .06 * decay(u, clash, 6));
  } else if (u < S + 1.8) { // investida: os dois avançam até o meio
    const q = easeIn(clamp((u - S - 1.0) / .8)); const kp = KP.map((v, i) => lerp(v, MEET[i] + (KP[i] - MEET[i]) * .18, q)), dp = LEFT_OF_MONK.map((v, i) => lerp(v, MEET[i] + (LEFT_OF_MONK[i] - MEET[i]) * .18, q));
    standKael({ ...walkPose(u, 2.4, .9), rsh: [-1.6, 0, -.3], rel: [-.2, 0, 0], spine: [.35, 0, 0] }, { brows: 'angry', mouth: 'o' }, kp, faceTo(KP, MEET));
    put(D, 'court', dp, faceTo(LEFT_OF_MONK, MEET)); pose(D, { ...walkPose(u, 2.4, .9), lsh: [-1.5, 0, .3], lel: [-.4, 0, 0], spine: [.35, 0, 0] }); face(D, { brows: 'angry', mouth: 'line' });
    const side = [MEET[0] - PERP[0] * 7.2, 2.3, MEET[2] - PERP[1] * 7.2]; cam('court', side, [MEET[0], 1.0, MEET[2]], { fov: 50 }); monk().g.visible = false; FR.ov.unshift(() => speedStreaks(0, .8)); FR.bars = 1;
  } else if (u < S + 3.1) { // corpo a corpo: três golpes palma contra palma, câmera girando em volta (câmera lenta)
    const v = u - S - 1.8; const kp = MEET.map((v2, i) => MEET[i] + (KP[i] - MEET[i]) * .18), dp = MEET.map((v2, i) => MEET[i] + (LEFT_OF_MONK[i] - MEET[i]) * .18);
    const hits = [.12, .52, .92]; const hi = hits.filter(h => v >= h).length; const ph = (v - (hits[hi - 1] ?? 0)); const strike = hi % 2;  // alterna quem ataca
    const kAtk = (hi === 1 || hi === 3) ? 1 - sm(.0, .3, ph) * .4 : sm(0, .1, v) * .3, dAtk = hi === 2 ? 1 - sm(0, .3, ph) * .4 : .3;
    standKael({ rsh: [lerp(-.8, -1.6, kAtk), 0, -.2], rel: [lerp(-1.4, 0, kAtk), 0, 0], lsh: [-1.2, 0, .5], lel: [-1.2, 0, 0], spine: [.2 * kAtk, .2, 0], lhip: [-.4, 0, 0], rkn: [.5, 0, 0], hy: .88 }, { brows: 'angry', mouth: hi ? 'o' : 'line', eyes: 'squint' }, kp, faceTo(KP, MEET));
    put(D, 'court', dp, faceTo(LEFT_OF_MONK, MEET)); pose(D, { lsh: [lerp(-.8, -1.6, dAtk), 0, .2], lel: [lerp(-1.4, 0, dAtk), 0, 0], rsh: [-1.2, 0, -.5], rel: [-1.2, 0, 0], spine: [.2 * dAtk, -.2, 0], rhip: [-.4, 0, 0], lkn: [.5, 0, 0], hy: .88 }); face(D, { brows: 'angry', eyes: 'squint', mouth: 'line' });
    const a = ARC0 + PI - .55 + v * .85; cam('court', [MEET[0] + Math.sin(a) * 3.4, 1.15 + Math.sin(v * 2) * .15, MEET[2] + Math.cos(a) * 3.4], [MEET[0], 1.3, MEET[2]], { fov: 42, roll: Math.sin(v * 2.4) * .07 }); FR.bars = 1; monk().g.visible = false;
    scene.updateMatrixWorld(true); const contact = worldOf(K.rtip).lerp(worldOf(D.ltip), .5);
    FR.ov.push(() => { const c = proj(contact.toArray()); hits.forEach((h, i) => { if (v >= h && v < h + .35) { const kk = 1 - (v - h) / .35; spiralWave(c[0], c[1], (v - h) / .35, 1, { col: i % 2 ? GOLD : RED, R: 380, sy: .7, rings: 2 }); sparkBurst(c[0], c[1], 160, 26, kk, GOLD, 70 + i); sparkBurst(c[0], c[1], 160, 20, kk, RED, 80 + i); } });
      spiralFX(proj(worldOf(K.rtip).toArray())[0], proj(worldOf(K.rtip).toArray())[1], 70, -u * 12, .8, { col: RED, w: 4, sparks: false }); spiralFX(proj(worldOf(D.ltip).toArray())[0], proj(worldOf(D.ltip).toArray())[1], 70, u * 12, .8, { w: 4, sparks: false });
      ['PÁ!', 'TCHÁ!', 'PÁ!'].forEach((s2, i) => onoma(s2, W * (.3 + i * .2), H * (.25 + (i % 2) * .08), FR.t - v + hits[i], { size: 110, rot: (i - 1) * .12, dur: .35 })); });
    hits.forEach(h => { impact(u, S + 1.8 + h, [1, .85, .35], .05); }); FR.shake = Math.max(FR.shake || 0, .04 * Math.max(...hits.map(h => decay(v, h, 7))));
  } else { // os dois são empurrados para trás, deslizando
    const v = u - S - 3.1, q = easeOut(clamp(v / .5)); const kp = MEET.map((x, i) => lerp(MEET[i] + (KP[i] - MEET[i]) * .18, KP[i], q)), dp = MEET.map((x, i) => lerp(MEET[i] + (LEFT_OF_MONK[i] - MEET[i]) * .18, LEFT_OF_MONK[i], q));
    standKael({ hy: .8, lkn: [.8, 0, 0], rkn: [.8, 0, 0], spine: [.3, 0, 0], lsh: [-.8, 0, .9], rsh: [-.8, 0, -.9] }, { brows: 'angry', mouth: 'line' }, kp, faceTo(KP, MEET));
    put(D, 'court', dp, faceTo(LEFT_OF_MONK, MEET)); pose(D, { hy: .8, lkn: [.8, 0, 0], rkn: [.8, 0, 0], spine: [.3, 0, 0], lsh: [-.8, 0, .9], rsh: [-.8, 0, -.9] }); face(D, { brows: 'angry' });
    cam('court', [.4, 2.8, 5.6], [0, 1.0, -.9], { fov: 48 });
    FR.ov.push(() => { [kp, dp].forEach(pp => { const c = proj(cw([pp[0], .05, pp[2]]).toArray()); for (let i = 0; i < 8; i++) circle(c[0] + (i - 4) * 18, c[1] - i * 3, 18 + v * 60, { fill: 'rgba(200,190,170,.4)', a: Math.max(0, 1 - v * 2) }); }); });
  }
};
// 21 — flashback em sépia: "Ele queria curar mais rápido. E aprendeu a desligar o corpo dos outros."
SH[21] = ({ u, d }) => {
  if (u < 1.0) { NIGHT(); standMonk({ head: [.15, 0, 0] }, { eyes: 'closed', brows: 'sad' }); cam('court', [MP[0] + Math.sin(MRY) * 2.1, 1.7, MP[2] + Math.cos(MRY) * 2.1], MONK_R, { fov: 34 }); FR.flash = sm(.75, 1.0, u) * .9; return; }
  show('court'); FR.grade = GR_SEPIA; FR.bloom = .4; FR.dust = true; const off = sm(3.3, 3.8, u);
  put(CH.monkYoung, 'court', [-1.8, 0, -.4], .9); pose(CH.monkYoung, { lsh: [-.3, 0, .2], rsh: [-.6, 0, -.3] }); face(CH.monkYoung, { eyes: 'squint', mouth: off ? 'o' : 'smile', brows: off ? 'up' : 'neutral' });
  put(CH.patient, 'court', [.3, 0, 1.15], -1.4); pose(CH.patient, { ...SIT_CROSS, spine: [off * .6, 0, off * .3], head: [off * .5, 0, 0], lsh: [-.3, 0, .3 + off * .6], rsh: [-.3, 0, -.3 - off * .6] }); face(CH.patient, off ? { eyes: 'closed', mouth: 'o' } : { eyes: 'squint', mouth: 'smile' });
  put(CH.kaelYoung, 'court', [1.35, 0, 1.75], -2.2); pose(CH.kaelYoung, { rsh: [-1.4, 0, -.2], rel: [-.6, 0, 0], lsh: [-.4, 0, .3] }); face(CH.kaelYoung, { brows: off ? 'angry' : 'up', eyes: 'dot', mouth: off ? 'smile' : 'line' });
  scene.updateMatrixWorld(true); const tip = worldOf(CH.kaelYoung.rtip).add(new THREE.Vector3(0, .06, 0)); placeStone(tip, u * 30, 0);
  const k = ease((u - 1) / (d - 1)); cam('court', [lerp(1.4, 1.1, k), 1.7, lerp(6.2, 5.8, k)], [.6, 1.0, 1.3], { fov: 44 });
  FR.ov.push(() => { const p = proj(tip.toArray()), pt = proj(worldOf(CH.patient.head).toArray()); const col = off > .5 ? RED : GOLD;
    spiralFX(p[0], p[1], 90, u * 6 * (off ? -2 : 1), .9, { col, w: 4 }); trailFX([p, [lerp(p[0], pt[0], .5), lerp(p[1], pt[1], .5) - 60], pt], .7, col, 8);
    filmFX(1); txt('ANOS ATRÁS', W / 2, 260, { size: 56, color: '#f3e2c0', a: sm(1.0, 1.3, u) }); });
};
// 22 — o Kael juntou tudo numa onda só (+ ação: o chão levanta pedrinhas, raios vermelhos, câmera recua)
SH[22] = ({ u, d }) => {
  NIGHT({ crack: sm(.3, 1.6, u) * .55 }); standKael({ lsh: [-1.3, 0, .2], rsh: [lerp(-1.25, -2.4, sm(1.8, 2.0, u)) + sm(2.0, 2.2, u) * 1.6, 0, -.1], lel: [-1.4, 0, 0], rel: [-1.0, 0, 0], hy: .9, lkn: [.3, 0, 0], rkn: [.3, 0, 0] }, { mouth: 'o', brows: 'angry' });
  const merge = sm(.3, 1.4, u), after = sm(1.94, d, u); scene.updateMatrixWorld(true); const c = chest(kael()).add(new THREE.Vector3(0, .1, .3));
  const thr = sm(2.0, 2.6, u); const cc = c.clone().lerp(cw([MEET[0], 1.45, MEET[2]]), easeIn(thr) * .6);
  const palmP = worldOf(kael().rtip).add(new THREE.Vector3(0, .05, 0)); const flyP = palmP.clone().lerp(cw([MEET[0], 1.45, MEET[2]]), easeIn(thr) * .7);
  palm3(thr > 0 ? flyP : palmP, lerp(.07, .05, merge), u * (6 + merge * 12), 1, { sc: .95, roll: .6 });
  if (thr > 0) for (let i = 0; i < 3; i++) RR[i].set([palmP.clone(), palmP.clone().lerp(flyP, .6), flyP], thr);
  const back = easeOut(after); cam('court', [KP[0] - .6 - back * 1.4, 1.4 + back * .6, KP[2] + 2.6 + back * 2.2], [KP[0], 1.45, KP[2]], { fov: 40, roll: back * -.14 }); if (after) FR.bars = 1;
  FR.ov.push(() => { const p = proj(c.toArray()); for (let i = 0; i < 3; i++) glowStroke(() => ov.ellipse(p[0], p[1], 150 + i * 30 + merge * 60, 60 + i * 12, -.15, 0, TAU), RED, 8 - i * 2, 22, merge * (1 - i * .25)); sparkBurst(p[0], p[1], 260, 30, merge, RED, 31);
    const r = rng(7); for (let i = 0; i < 18; i++) { const x = p[0] + (r() - .5) * 700, y0 = H * .9 - ((u * (120 + r() * 160) + r() * 400) % 700); circle(x, y0, 4 + r() * 7, { fill: '#5a4a40', a: merge * .9 }); }
    if (merge > .5) { const rr = rng(frameNo(FR.t)); for (let k = 0; k < 3; k++) { let x = p[0], y = p[1]; const a0 = rr() * TAU; glowStroke(() => { ov.moveTo(x, y); for (let j = 0; j < 7; j++) { x += Math.cos(a0) * 60 + (rr() - .5) * 60; y += Math.sin(a0) * 60 + (rr() - .5) * 60; ov.lineTo(x, y); } }, RED, 3, 14, merge); } } });
  FR.ov.unshift(() => focusLines(W / 2, H * .45, .35 + merge * .3, { color: 'rgba(20,0,0,' }));
  FR.shake = .01 + .03 * merge;
};
// 23 — o Davi girou a pedra dele na palma, no sentido contrário, no mesmo ritmo
SH[23] = ({ u, d }) => {
  NIGHT({ crack: .55 }); const P = closeHand(u, 0); FR.grade = mixGrade(GR_NIGHT3, GR.gold, .35); const pal = P(); const go = easeIn(clamp((u - 3.1) / .3)); placeStone(pal.clone().add(new THREE.Vector3(-go * 1.5, go * 1.6, -go * 1.2)), -u * 40, 1, 2.6, 1.5);
  FR.ov.push(() => { const [x, y] = proj(pal.toArray()); spiralFX(x, y, 200, u * 9, 1, { w: 7 }); const rk = sm(1.8, 2.2, u);
    if (rk) { spiralFX(W * .5, H * .16, 140, -u * 9, rk, { col: RED, w: 6, sparks: false }); arrow(W * .5 - 170, H * .16, W * .5 - 170, H * .16 + 60, { color: '#ff6a5a', w: 8, a: rk }); }
    const sync = sm(2.8, 3.1, u); if (sync) { txt('MESMO RITMO', W / 2, H * .27, { size: 56, color: '#ffffff', a: sync }); const ph = u * 8; for (let i = 0; i < 2; i++) { const yy = H * .3 + i * 30; line(Array.from({ length: 60 }, (_, j) => [W * .2 + j * 11, yy + Math.sin(j * .4 + ph) * 12 * (i ? -1 : 1)]), { color: i ? '#ff6a5a' : '#ffd34a', w: 5, a: sync }); } } });
};
// 24 — as pedras param no ar, frente a frente, cada uma girando num sentido e soltando ondas; o giro vai se anulando até parar
const spinAng = (u, w0, t0, t1) => { if (u < t0) return w0 * u; let a = w0 * t0; const n = 40, du = (Math.min(u, t1) - t0) / n; for (let i = 0; i < n; i++) a += w0 * (1 - sm(t0, t1, t0 + (i + .5) * du)) * du; return a; };
const COLL = () => { const M = cw([MEET[0], 1.45, MEET[2]]), L = new THREE.Vector3(LINE[0], 0, LINE[1]); return { M, Kc: M.clone().add(L.clone().multiplyScalar(.3)), Dc: M.clone().add(L.clone().multiplyScalar(-.3)), L }; };
SH[24] = ({ u, d }) => {
  const stop = 2.72, slow0 = 1.3, drop = 3.15; NIGHT({ crack: .55 + sm(.2, stop, u) * .45 });
  const { M, Kc, Dc, L } = COLL(); const amp = 1 - sm(slow0, stop, u); const ang = spinAng(u, 26, slow0, stop);
  const arrive = easeOut(clamp(u / .4));                        // chegam voando e travam no ar
  const kc = Kc.clone().add(L.clone().multiplyScalar(1.4 * (1 - arrive))), dc = Dc.clone().add(L.clone().multiplyScalar(-1.4 * (1 - arrive)));
  const fall = u > drop ? easeIn(clamp((u - drop) / .5)) : 0;
  const tremble = (s) => new THREE.Vector3(Math.sin(u * 61 + s) * .006 * amp, Math.sin(u * 47 + s) * .006 * amp, 0);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; const p = kc.clone().add(L.clone().multiplyScalar(Math.cos(a) * .13)).add(new THREE.Vector3(0, Math.sin(a) * .13, 0)).add(tremble(i)); p.y -= fall * 1.4; placeRed(i, p, ang * 3, .9 * amp, 1.1); }
  const dp = dc.clone().add(tremble(9)); dp.y -= fall * 1.4; placeStone(dp, -ang * 3, 0, 1.4);
  // personagens empurrando com as mãos estendidas
  standKael({ lsh: [-1.5, 0, .4], rsh: [-1.5, 0, -.4], lel: [-.2, 0, 0], rel: [-.2, 0, 0], spine: [.25, 0, 0], hy: .86, lkn: [.5, 0, 0], rkn: [.3, 0, 0] }, { eyes: u > stop ? 'big' : 'squint', mouth: u > stop ? 'o' : 'line', brows: u > stop ? 'up' : 'angry' });
  put(davi(), 'court', LEFT_OF_MONK, MRY); pose(davi(), { rsh: [-1.5, 0, -.3], rel: [-.2, 0, 0], lsh: [-1.2, 0, .3], spine: [.25, 0, 0], hy: .86, lkn: [.5, 0, 0], rkn: [.3, 0, 0] }); face(davi(), { brows: u > stop ? 'up' : 'angry', eyes: u > stop ? 'big' : 'squint', mouth: 'line' }); standMonk({}, { eyes: 'dot' });
  if (u < slow0) { const k = ease(u / slow0); const side = [MEET[0] - PERP[0] * lerp(5.2, 4.4, k), 1.7, MEET[2] - PERP[1] * lerp(5.2, 4.4, k)]; cam('court', side, [MEET[0], 1.25, MEET[2]], { fov: 46 }); FR.bars = 1; }
  else { const k = ease((u - slow0) / (d - slow0)); const a = Math.atan2(-PERP[0], -PERP[1]) + lerp(-.25, .2, k); const r = lerp(2.6, 2.1, k);
    cam('court', [MEET[0] + Math.sin(a) * r, 1.5, MEET[2] + Math.cos(a) * r], [MEET[0], 1.42 - fall * .6, MEET[2]], { fov: 38, ap: .004, focus: r }); if (u < stop) FR.bars = 1; monk().g.visible = false; }
  FR.ov.push(() => { const pk = proj(kc.toArray()), pd = proj(dc.toArray()); if (amp <= 0) return; const m = [(pk[0] + pd[0]) / 2, (pk[1] + pd[1]) / 2];
    spiralFX(pk[0], pk[1], 120, -ang, amp * arrive, { col: RED, w: 5, arms: 3, sparks: false }); spiralFX(pd[0], pd[1], 120, ang, amp * arrive, { col: GOLD, w: 5, arms: 3, sparks: false });
    // cada pedra solta ondas circulares; no meio elas se cruzam e se apagam
    for (let j = 0; j < 4; j++) { const ph = ((u * 2.2 + j / 4) % 1); const R = 40 + ph * 520; const al = (1 - ph) * .75 * amp * arrive;
      glowStroke(() => ov.arc(pk[0], pk[1], R, 0, TAU), RED, 5, 16, al); glowStroke(() => ov.arc(pd[0], pd[1], R, 0, TAU), GOLD, 5, 16, al); }
    const flick = .6 + .4 * Math.sin(u * 40); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createLinearGradient(m[0] - 30, 0, m[0] + 30, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,250,235,${.55 * amp * arrive * flick})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ov.fillStyle = g; ov.fillRect(m[0] - 30, 0, 60, H); ov.restore(); sparkBurst(m[0], m[1], 90, 18, amp * arrive, GOLD, 92); sparkBurst(m[0], m[1], 90, 14, amp * arrive, RED, 93); });
  if (u > stop) FR.grade = { ...GR_NIGHT3, sat: lerp(.92, .45, sm(stop, stop + .3, u)), expo: .92 };
  if (u > stop && u < stop + .06) FR.flash = .25;
  FR.shake = u < stop ? .004 + .02 * amp * arrive : 0;
};
// 25 — Na real: fone que cancela ruído solta a mesma onda, invertida
SH[25] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { const ph = u * 6; const row = (y, f, col, a = 1) => line(Array.from({ length: 140 }, (_, j) => [W * .1 + j * 6.2, y + f(j)]), { color: col, w: 7, a, glow: 10 });
    const amp = 80; const wv = (j) => Math.sin(j * .09 + ph) * amp + Math.sin(j * .23 + ph * 1.7) * amp * .35;
    // fone
    ov.save(); ov.strokeStyle = '#e8eef2'; ov.lineWidth = 22; ov.beginPath(); ov.arc(W / 2, 420, 160, PI, TAU); ov.stroke(); ov.fillStyle = '#2a2f38'; ov.fillRect(W / 2 - 200, 400, 70, 130); ov.fillRect(W / 2 + 130, 400, 70, 130); ov.restore();
    txt('RUÍDO', W * .1, H * .38 - 110, { size: 44, color: '#ff6a5a', align: 'left' }); row(H * .38, wv, '#ff4a3a');
    const inv = sm(2.4, 2.8, u); if (inv) { txt('ONDA INVERTIDA', W * .1, H * .55 - 110, { size: 44, color: '#ffd34a', align: 'left', a: inv }); row(H * .55, (j) => -wv(j), '#ffd34a', inv); }
    const sum = sm(3.3, 3.7, u); if (sum) { txt('SILÊNCIO', W * .1, H * .72 - 70, { size: 44, color: '#ffffff', align: 'left', a: sum }); row(H * .72, (j) => wv(j) * (1 - sum), '#ffffff', 1); } });
};
// 26 — as pedrinhas caíram; a esquerda do monge foi voltando, aos poucos
SH[26] = ({ u, d }) => {
  NIGHT({ crack: 1 }); if (u < 1.2) { const fall = (i) => clamp((u - i * .18) / .35); for (let i = 0; i < 3; i++) { const p = cw([MEET[0] + LINE[0] * (.25 + i * .12), lerp(1.0, .045, easeIn(fall(i))), MEET[2] + LINE[1] * (.25 + i * .12) + (i - 1) * .1]); placeRed(i, p, 0, 0, 1); }
      placeStone(cw([MEET[0] - LINE[0] * .3, lerp(1.0, .055, easeIn(fall(1))), MEET[2] - LINE[1] * .3]), 0, 0, 1);
      cam('court', [MEET[0] - PERP[0] * 2.4, .6, MEET[2] - PERP[1] * 2.4], [MEET[0], .2, MEET[2]], { fov: 40, ap: .003 });
      FR.ov.push(() => [0, 1, 2].forEach(i => onoma('TOC', W * (.35 + i * .15), H * (.55 + i * .05), FR.t - u + i * .18 + .35, { size: 70, rot: -.1 + i * .1, dur: .35 }))); }
  else { standMonk({ head: [0, Math.sin(u * 1.5) * .2, 0] }, { eyes: 'dot', brows: 'neutral' }); const k = ease((u - 1.2) / (d - 1.2)); cam('court', [MP[0] + Math.sin(MRY) * lerp(2.4, 2.0, k), 1.7, MP[2] + Math.cos(MRY) * lerp(2.4, 2.0, k)], MONK_R, { fov: 34 });
    for (let i = 0; i < 3; i++) placeRed(i, cw([MEET[0] + LINE[0] * (.25 + i * .12), .045, MEET[2] + LINE[1] * (.25 + i * .12) + (i - 1) * .1]), 0, 0, 1);
    FR.ov.push(() => neglectFX(W / 2 * (1 - easeOut(clamp((u - 2.3) / 1.6))), 1)); }
};
// 27 — mas a onda anulada voltou pra mão de quem girou
SH[27] = ({ u, d }) => {
  NIGHT({ crack: 1 }); const hit = 2.12; const hurt = sm(hit, hit + .2, u);
  standKael(hurt ? { rsh: [-1.0, 0, -.4], rel: [-1.4, 0, 0], lsh: [-1.1, 0, .3], lel: [-1.3, 0, 0], spine: [.35, 0, 0], head: [.3, 0, 0], hy: .88 } : { lsh: [-1.3, 0, .5], rsh: [-1.3, 0, -.5] }, hurt ? { eyes: 'closed', brows: 'sad', mouth: 'sad' } : { eyes: 'big', brows: 'up', mouth: 'o' });
  const k = ease(u / d); cam('court', [KP[0] - 2.0, 1.6, KP[2] + lerp(4.0, 3.4, k)], [KP[0] - .5, 1.3, KP[2]], { fov: 40 });
  scene.updateMatrixWorld(true); const hand = worldOf(kael().rtip); const from = cw([MEET[0], 1.4, MEET[2]]);
  const q = clamp((u - .2) / (hit - .2)); const B = bez(from, cw([KP[0] - 1.6, 2.6, KP[2] + .8]), hand);
  if (u < hit) { const pts = []; for (let j = 0; j <= 18; j++) pts.push(B(Math.max(0, easeIn(q) - .35 + .35 * j / 18))); RR[0].set(pts, 1, .09); RR[1].set(pts.map(p => p.clone().add(new THREE.Vector3(0, .05, 0))), .6, .05); }
  FR.ov.push(() => { const h = proj(hand.toArray()); if (u > hit) { spiralWave(h[0], h[1], (u - hit) / .5, 1, { col: RED, R: 260, sy: .7 }); sparkBurst(h[0], h[1], 110, 24, decay(u, hit, 3), RED, 9); }
    onoma('ZZT!', W * .62, H * .3, FR.t - u + hit, { size: 120, rot: .1, c1: '#ffffff', c2: '#ff6a5a' }); });
  impact(u, hit, [1, .3, .2], .06); FR.shake = .04 * decay(u, hit, 6); zoomPunch(.08 * decay(u, hit, 5));
};
// 28 — aí o Davi viu uma coisa
SH[28] = ({ u, d }) => {
  NIGHT({ crack: 1 }); put(davi(), 'court', LEFT_OF_MONK, MRY + .3); pose(davi(), { lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3] }); face(davi(), { eyes: u > .7 ? 'big' : 'dot', brows: 'up', mouth: u > .7 ? 'o' : 'line', mouthSize: .6 });
  const k = ease(u / d); cam('court', [LEFT_OF_MONK[0] + Math.sin(MRY + .3) * lerp(3.0, 2.6, k), 1.7, LEFT_OF_MONK[2] + Math.cos(MRY + .3) * lerp(3.0, 2.6, k)], [LEFT_OF_MONK[0], 1.58, LEFT_OF_MONK[2]], { fov: 34 });
  FR.ov.unshift(() => focusLines(W / 2, H * .4, .3 + .4 * decay(u, .7, 3) * (u > .7 ? 1 : 0), { color: 'rgba(255,255,255,' })); zoomPunch(.08 * decay(u, .7, 5));
};
// 29 — a mão do Kael tremia. Igual à dele.
SH[29] = ({ u, d }) => {
  NIGHT(); FR.bloom = .8; const split = 1.44;
  kaelHand.visible = true; kaelHand.scale.setScalar(u < split ? 1 : .62); kaelHand.position.set(...wp('court', u < split ? [0, 1.1, 1.2] : [-.48, 1.1, 1.2])); kaelHand.rotation.set(-.35 + tremor(u, .08, 1), .3 + tremor(u, .06, 2), tremor(u, .09, 3));
  if (u >= split) { bigHand.visible = true; bigHand.scale.setScalar(.62); bigHand.position.set(...wp('court', [.48, 1.1, 1.2])); bigHand.rotation.set(-.35 + tremor(u, .08, 4), .3 + tremor(u, .06, 5), tremor(u, .09, 6)); }
  cam('court', [1.0, 3.1, 4.3], [0, 1.12, 1.0], { fov: 34, ap: .002 });
  FR.ov.push(() => { const c = proj(kaelHand.position.toArray()); for (let i = 0; i < 3; i++) { const ph = ((u * 1.6 + i / 3) % 1); circle(c[0], c[1], 120 + ph * 260, { stroke: '#ff4a3a', w: 6, a: (1 - ph) * .6 }); }
    if (u >= split) { const b = proj(bigHand.position.toArray()); for (let i = 0; i < 3; i++) { const ph = ((u * 1.6 + i / 3) % 1); circle(b[0], b[1], 80 + ph * 200, { stroke: '#ffd34a', w: 5, a: (1 - ph) * .6 }); }
      txt('KAEL', c[0], H * .2, { size: 54, color: '#ff6a5a' }); txt('DAVI', b[0], H * .2, { size: 54, color: '#ffd34a' }); line([[W / 2, H * .15], [W / 2, H * .85]], { color: '#ffffff', w: 4, a: .5 }); } });
  impact(u, .76, [1, .3, .2], .06); zoomPunch(.12 * decay(u, .76, 4)); if (u > split && u < split + .08) FR.flash = .4;
};
// 30 — "Se o giro nasce na mão… e a mão do Kael treme… o Giro que machuca, machuca quem usa." (o Kael encara a própria mão)
SH[30] = ({ u, d }) => {
  NIGHT({ crack: 1 }); const fist = sm(4.0, 4.4, u);
  standKael({ rsh: [-2.0, 0, -.2], rel: [-1.6 + fist * .3, 0, 0], rwr: [tremor(u, .25 * (1 - fist * .7), 2), 0, 0], lsh: [-.3, 0, .3], head: [.25, -.2, 0] }, { eyes: fist ? 'squint' : 'dot', brows: fist ? 'angry' : 'sad', mouth: 'line', lookY: -.6 });
  standMonk({}, { eyes: 'dot', brows: 'sad' }); put(davi(), 'court', LEFT_OF_MONK, MRY); pose(davi(), { lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3] }); face(davi(), { eyes: 'dot', brows: 'sad' });
  const k = ease(u / d); cam('court', [KP[0] - 1.1 - k * .2, 1.8, KP[2] + lerp(3.4, 2.8, k)], [KP[0] - .05, 1.8, KP[2]], { fov: 38, ap: .002 });
  scene.updateMatrixWorld(true);
  FR.ov.push(() => { const h = proj(worldOf(kael().rtip).toArray()); const a = sm(.3, .7, u); const brk = Math.sin(u * 30) > .2 ? 1 : .35;   // espiral vermelha falhando
    spiralFX(h[0], h[1], 110, -u * 4, a * brk * (1 - fist * .6), { col: RED, w: 4, sparks: false });
    for (let i = 0; i < 3; i++) { const ph = ((u * 1.6 + i / 3) % 1); circle(h[0], h[1], 50 + ph * 160, { stroke: '#ff4a3a', w: 5, a: (1 - ph) * .5 * (1 - fist) }); } });
  FR.ov.unshift(() => { const gr = ov.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, H * .8); gr.addColorStop(0, 'rgba(160,20,30,0)'); gr.addColorStop(1, 'rgba(160,20,30,.32)'); ov.fillStyle = gr; ov.fillRect(0, 0, W, H); });
  zoomPunch(.06 * decay(u, 4.2, 4));
};
// 31 — na mesa do monge, o Kael viu o pergaminho do Giro que cura; pegou e pulou o muro
const TABLE = [-.62, .42, -.02];
const WALLTOP = [.6, 3.45, -4.45];
const KGRAB = [TABLE[0] + .55, 0, TABLE[2] - .55];
SH[31] = ({ u, d }) => {
  NIGHT({ crack: 1 }); const sc = C.bodyScroll; const grab = 3.42, jump = 4.08;
  standMonk({ lsh: [-.6, 0, .4] }, { eyes: u > grab ? 'big' : 'dot', brows: 'up', mouth: u > grab ? 'o' : 'line' }); put(davi(), 'court', LEFT_OF_MONK, MRY); pose(davi(), { lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3] }); face(davi(), { eyes: u > grab ? 'big' : 'dot', brows: 'up' });
  sc.visible = true; sc.scale.setScalar(.6);
  if (u < 1.0) { // os olhos do Kael encontram a mesa
    standKael({ rsh: [-.6, 0, -.3], head: [.1, .35, 0] }, { eyes: 'squint', brows: 'angry', look: .6 });
    sc.position.set(TABLE[0], TABLE[1] + .02, TABLE[2]); sc.rotation.set(-PI / 2, 0, .3);
    cam('court', [KP[0] - .9, 1.75, KP[2] + 2.6], [KP[0], 1.68, KP[2]], { fov: 34 });
  } else if (u < grab - .25) { // close no pergaminho na mesa, à luz da tocha
    standKael({}, {}); sc.position.set(TABLE[0], TABLE[1] + .02, TABLE[2]); sc.rotation.set(-PI / 2, 0, .3);
    const k = ease((u - 1.0) / (grab - 1.25)); cam('court', [TABLE[0] + .55, TABLE[1] + lerp(.95, .7, k), TABLE[2] - .45], [TABLE[0], TABLE[1], TABLE[2]], { fov: 40, ap: .003 }); monk().g.visible = false;
    FR.ov.push(() => { const p = proj(cw(TABLE).toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(p[0], p[1], 10, p[0], p[1], 340); g.addColorStop(0, `rgba(255,190,80,${.35 * sm(1.0, 1.6, u)})`); g.addColorStop(1, 'rgba(255,190,80,0)'); ov.fillStyle = g; ov.fillRect(p[0] - 340, p[1] - 340, 680, 680); ov.restore(); spiralFX(p[0], p[1], 120, u * 2, .5 * sm(1.6, 2.2, u), { w: 3, arms: 2 }); });
  } else if (u < jump) { // investida e o pergaminho na mão
    const q = easeIn(clamp((u - (grab - .25)) / .45)); const p = KP.map((v, i) => lerp(v, KGRAB[i], q));
    standKael(q < 1 ? { ...walkPose(u, 2.6, .9), spine: [.4, 0, 0], lsh: [-1.6, 0, .3] } : { lsh: [-1.2, 0, .5], lel: [-.6, 0, 0], spine: [.3, 0, 0] }, { brows: 'angry', mouth: 'line' }, p, faceTo(KP, KGRAB));
    scene.updateMatrixWorld(true); if (q < 1) { sc.position.set(TABLE[0], TABLE[1] + .02, TABLE[2]); sc.rotation.set(-PI / 2, 0, .3); } else { sc.position.copy(C.worldToLocal(worldOf(kael().ltip).add(new THREE.Vector3(0, .05, 0)))); sc.rotation.set(0, 0, .2); rot2cam(sc); }
    cam('court', [MP[0] + 2.2, 1.5, MP[2] + 2.6], [lerp(KP[0], KGRAB[0], .6), 1.1, lerp(KP[2], KGRAB[2], .6)], { fov: 46 }); FR.ov.unshift(() => speedStreaks(.2, .6 * (1 - q * .5))); FR.bars = 1;
    if (q >= 1 && u < grab + .3) FR.ov.push(() => onoma('PÁ!', W * .4, H * .32, FR.t - u + grab + .2, { size: 110, rot: -.1, dur: .35 }));
  } else { // salto até o alto do muro
    const q = clamp((u - jump) / (d - jump - .1)); const p = [lerp(KGRAB[0], WALLTOP[0], q), lerp(0, WALLTOP[1], easeOut(q)) + Math.sin(q * PI) * 1.0, lerp(KGRAB[2], WALLTOP[2], q)];
    standKael(q < 1 ? { lkn: [1.4, 0, 0], rkn: [1.2, 0, 0], lhip: [-1.0, 0, 0], rhip: [-.8, 0, 0], lsh: [-1.2, 0, .4], rsh: [-2.0, 0, -.6] } : {}, { brows: 'angry' }, p, faceTo(KGRAB, WALLTOP) + PI);
    scene.updateMatrixWorld(true); sc.position.copy(C.worldToLocal(worldOf(kael().ltip).add(new THREE.Vector3(0, .05, 0)))); rot2cam(sc);
    cam('court', [.2, 1.0, 3.2], [.4, 1.6 + q * 1.6, -2.4], { fov: 48, roll: -.08 }); FR.bars = 1;
    FR.ov.push(() => { const pp = proj(worldOf(kael().hips).toArray()); trailFX([[pp[0] + 60, pp[1] + 340], [pp[0] + 30, pp[1] + 180], pp], .7, RED, 10); });
  }
};
// 32 — no muro, contra a lua: "Se o Giro que cura existe… eu aprendo sozinho."
SH[32] = ({ u, d }) => {
  const camP = [.2, .9, 1.4], tgt = [WALLTOP[0], 4.3, WALLTOP[2]]; const dir = tgt.map((v, i) => v - camP[i]); const n = Math.hypot(...dir);
  NIGHT({ crack: 1, moonAt: camP.map((v, i) => v + dir[i] / n * 34 + (i === 1 ? .6 : 0)) }); FR.bloom = 1.1;
  const K = CH.kael; const turn = sm(2.4, 2.9, u); put(K, 'court', WALLTOP, turn * PI); pose(K, { lsh: [-2.4, 0, .4], lel: [-.4, 0, 0], rsh: [-.8, 0, -.3], rel: [-1.2, 0, 0], rwr: [tremor(u, .3, 4), 0, 0] }); face(K, { eyes: 'dot', brows: 'angry' });
  scene.updateMatrixWorld(true); const sc = C.bodyScroll; sc.visible = true; sc.scale.setScalar(.9); sc.position.copy(C.worldToLocal(worldOf(K.ltip).add(new THREE.Vector3(0, .16, .2)))); rot2cam(sc);
  const k = ease(u / d); cam('court', [camP[0], camP[1] + k * .2, camP[2] + k * .4], tgt, { fov: 34, ap: .0008 });
  FR.ov.push(() => { const p = proj(sc.getWorldPosition(new THREE.Vector3()).toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(p[0], p[1], 5, p[0], p[1], 200); g.addColorStop(0, 'rgba(255,200,90,.45)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ov.fillStyle = g; ov.fillRect(p[0] - 200, p[1] - 200, 400, 400); ov.restore();
    const h = proj(worldOf(K.rtip).toArray()); for (let i = 0; i < 2; i++) { const ph = ((u * 1.6 + i / 2) % 1); circle(h[0], h[1], 30 + ph * 110, { stroke: '#ff4a3a', w: 4, a: (1 - ph) * .6 }); } });
  if (u > 2.85) K.g.visible = false;
  FR.ov.unshift(() => focusLines(W / 2, H * .3, .25, { color: 'rgba(0,0,10,' }));
};
// 33 — o monge: "Sem toque, sem giro. E sem mestre, sem cura."
SH[33] = ({ u, d }) => {
  NIGHT({ crack: 1, fx: 'leaves', fxAt: [MP[0], 2.4, MP[2]] }); C.bodyScroll.visible = false; FR.grade = mixGrade(GR_NIGHT3, GR.cold, .3);
  standMonk({ head: [.1, 0, 0] }, { eyes: 'squint', brows: 'sad', mouth: 'line' });
  put(davi(), 'court', LEFT_OF_MONK, MRY - .4 + sm(3.0, 3.4, u) * .5); pose(davi(), { lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3], head: [0, -.3 + sm(3.0, 3.4, u) * .5, 0] }); face(davi(), { eyes: 'dot', brows: 'sad' });
  const k = ease(u / d); const dist = lerp(3.4, 2.8, k); cam('court', [MP[0] + Math.sin(MRY) * dist, 1.7, MP[2] + Math.cos(MRY) * dist], [MP[0] - Math.cos(MRY) * .55, 1.5, MP[2] + Math.sin(MRY) * .55], { fov: 34 });
};
// 34 — CTA: parte 4
SH[34] = ({ u, d }) => {
  show('paint', { sub: 'mtnNight' }); const k = ease(u / d); FR.grade = GR.night; FR.bloom = .7; FR.dust = false; FR.noAO = true;
  cam('paint', [0, lerp(7.2, 6.6, k), lerp(4, 10, k)], [0, lerp(10.2, 9.8, k), -22], { fov: 40, ap: .00005 });
  FR.ov.push(() => { const a = sm(.65, .95, u); if (a) { txt('4.', W / 2, 330, { size: 240, color: '#ffe6a0', a, scale: backOut((u - .65) / .3), stroke: 14 }); spiralFX(W / 2 - 60, 330, 220, u * 2, a * .5, { w: 4, arms: 2 }); spiralFX(W / 2 + 60, 330, 220, -u * 2, a * .5, { w: 4, arms: 2, col: RED, sparks: false }); } });
  FR.black = sm(d - .7, d - .05, u);
};
