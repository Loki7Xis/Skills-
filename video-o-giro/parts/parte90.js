// A ONDA · TESTE DE ESTILO: personagens desenhados do zero (toon2d.js) no estilo da referência, dentro da cantina com a luz da Parte 8.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, put, show, cam, wp, proj, worldOf,
  clamp, lerp, ease, sm, canvasTex, glowTex, cyl, box, newSet, lights, makeParticles, gradientBg, rng, focusLines, onoma, impact, decay, zoomPunch } = G;
for (const k in SH) delete SH[k];
const TAU = PI * 2;
const easeOut = (x) => 1 - (1 - x) ** 3;
const { makeToon } = await import('../toon2d.js');
const { buildRoma } = await import('./roma.js');
const RM = buildRoma(G); window.RM = RM;

// ---------------- personagens ----------------
const T = {
  enzo: makeToon({ skin: 0xf0a25c, shirt: 0xe3a838, sleeve: 0xe3a838, longSleeve: true, logo: 0x2a6a5a, jeans: true, laces: 0xe8e4dc, pants: 0x34466e, shoes: 0xf2efe8, hair: 0x4a2c1c, brow: 0x2c1c14, hairStyle: 'curly', height: 1.72, seed: 3 }),
  nona: makeToon({ seated: true, skin: 0xeea068, shirt: 0x7a2c36, longSleeve: true, buttons: 0xe8d8b0, apron: 0xe8dcc4, hem: false, skirt: 0x2e2630, pants: 0x2e2630, shoes: 0x3a2a24, hair: 0xd4d2ce, brow: 0x9a948c, hairStyle: 'bun', height: 1.5, blush: true }),
  grandao: makeToon({ skin: 0xc07a40, shirt: 0x262a34, chain: true, pants: 0x2a2a30, shoes: 0x1c1a20, hair: 0x18141a, brow: 0x18141a, hairStyle: 'bowl', stubble: 0x2a1a14, height: 2.0 }),
  // gente do beco (Trastevere vivo): dois velhinhos jogando cartas na mesa da calçada, uma senhora com sacola, um menino correndo, um motoqueiro
  vecchio1: makeToon({ seated: true, skin: 0xe8a070, shirt: 0xd8d0c0, longSleeve: true, buttons: 0x8a7a60, pants: 0x5a5048, shoes: 0x3a2a20, hair: 0xd8d4d0, brow: 0xb8b4b0, hairStyle: 'bald', height: 1.68 }),
  vecchio2: makeToon({ seated: true, skin: 0xd8925a, shirt: 0x6a7a5a, longSleeve: true, pants: 0x3a3a40, shoes: 0x2a2020, hair: 0x9a9690, brow: 0x6a6660, hairStyle: 'bowl', stubble: 0x8a8480, height: 1.7 }),
  signora: makeToon({ skin: 0xf0aa78, shirt: 0x3a6a9a, longSleeve: true, skirt: 0x2a2a3a, pants: 0x2a2a3a, shoes: 0x4a2a20, hair: 0x5a3020, brow: 0x3a2014, hairStyle: 'bun', height: 1.62 }),
  bimbo: makeToon({ skin: 0xf0a868, shirt: 0xd83a3a, pants: 0x3a5a8a, jeans: true, shoes: 0xf0f0f0, hair: 0x2a1a10, brow: 0x2a1a10, hairStyle: 'curly', height: 1.25, seed: 9 }),
  garcom: makeToon({ skin: 0xe8a070, shirt: 0xf4f2ee, longSleeve: true, buttons: 0x2a2a2a, apron: 0x2a2a2a, pants: 0x1e1e22, shoes: 0x141414, hair: 0x2a1a10, brow: 0x2a1a10, hairStyle: 'bowl', height: 1.78 }),
  turista1: makeToon({ skin: 0xf4c8a0, shirt: 0x4ab0c0, pants: 0xd8c8a0, shoes: 0xf0f0f0, hair: 0xe8c878, brow: 0xb89858, hairStyle: 'bun', height: 1.66, blush: true }),
  turista2: makeToon({ skin: 0xf0c098, shirt: 0xf0f0ec, pants: 0x3a4a6a, jeans: true, shoes: 0x8a5a3a, hair: 0xb87a3a, brow: 0x8a5a2a, hairStyle: 'curly', height: 1.84, seed: 4 }),
  amiga1: makeToon({ skin: 0xc88050, shirt: 0xe85a7a, longSleeve: true, skirt: 0x2a2a3a, pants: 0x2a2a3a, shoes: 0x2a2020, hair: 0x1a1210, brow: 0x1a1210, hairStyle: 'bun', height: 1.64 }),
  amiga2: makeToon({ skin: 0xf0aa78, shirt: 0x8ab84a, pants: 0x4a4a5a, shoes: 0xe8e8e8, hair: 0x6a3a20, brow: 0x4a2a14, hairStyle: 'bowl', height: 1.68 }),
  moto: makeToon({ seated: true, skin: 0xe0985a, shirt: 0x2a2a2a, longSleeve: true, pants: 0x3a4a6a, shoes: 0x1a1a1a, hair: 0x1a1a1a, brow: 0x1a1a1a, hairStyle: 'bowl', height: 1.75 }),
};
Object.values(T).forEach(t => { scene.add(t.g); EXTRA.push(t.g); });
const TL_ = Object.values(T); window.TOONS = T;
const putT = (t, p, ry) => { t.g.visible = true; t.g.position.set(...wp(ON, p)); t.g.rotation.set(0, ry, 0); return t; };
const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
// desenha os personagens visíveis para a câmera do quadro (antes do render)
let RIM = null;
let LIGHT = null;
window.POSTFX = () => { scene.updateMatrixWorld(true); if (FR.t >= 12) { FR.aperture = Math.max(FR.aperture, .0028); FR.maxblur = Math.max(FR.maxblur, .014); } Object.values(T).forEach(t => t.draw(camera, RIM, [1, .6], LIGHT)); };

// ---------------- poses (0 = braço/perna para baixo; + = para a frente) ----------------
const STAND = { lsh: .05, rsh: -.05, lel: .1, rel: .1, lhip: 0, rhip: 0 };
const BREATH = { ...STAND, hy: .8, lsh: .15, rsh: .1, lel: .35, rel: .35 };
const GUARD = { hy: -3, lean: 2, lsh: .9, rsh: .5, lel: 1.7, rel: 1.9, lhand: 'fist', rhand: 'fist', lhip: .35, rhip: -.3, lkn: .3, rkn: .5 };
const DUCK = { hy: -10, lean: 5, lsh: .7, rsh: .4, lel: 1.9, rel: 2.0, lhand: 'fist', rhand: 'fist', lhip: .8, rhip: -.4, lkn: 1.2, rkn: 1.0, tilt: .15 };
const PUNCH = { hy: -4, lean: 6, rsh: 1.55, rel: .05, lsh: .3, lel: 1.8, rhand: 'fist', lhand: 'fist', lhip: .55, rhip: -.5, lkn: .4, rkn: .2 };
const WIND_G = { lean: -2, rsh: -2.4, rel: -.9, lsh: .5, lel: .6, rhand: 'fist', lhand: 'fist', lhip: .3, rhip: -.25, lkn: .2, rkn: .3, tilt: -.1 };
const SWING_G = { lean: 4, rsh: 1.4, rel: .3, lsh: -.3, lel: .4, rhand: 'fist', lhand: 'fist', lhip: .45, rhip: -.4, lkn: .4, rkn: .2 };
const HIT_G = { lean: -7, hy: 1, rsh: -2.6, rel: -.4, lsh: -2.2, lel: -.5, lhip: -.3, rhip: .5, lkn: .3, rkn: .6, tilt: -.35 };
const SIT = { hy: -21, lhip: 1.45, rhip: 1.35, lkn: -1.5, rkn: -1.45, lsh: .45, rsh: .55, lel: .9, rel: .8 };
const KEYS = ['lsh', 'rsh', 'lel', 'rel', 'lhip', 'rhip', 'lkn', 'rkn', 'lean', 'hy', 'tilt'];
const mixP = (A, B, k) => { const o = { ...(k < .5 ? A : B) }; KEYS.forEach(j => { o[j] = lerp(A[j] ?? 0, B[j] ?? 0, k); }); return o; };
const seq = (u, keys) => { if (u <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [t0, A] = keys[i], [t1, B] = keys[i + 1]; if (u < t1) return mixP(A, B, ease(clamp((u - t0) / (t1 - t0)))); } return keys[keys.length - 1][1]; };
const breath = (u) => .5 - .5 * Math.cos(clamp(u / 3.2, 0, 1) * TAU);

// =====================================================================
// ENOTECA DA IDA (Roma, Trastevere): abóbada de tijolo, nichos em arco com garrafas, chão de cotto, lousa, toalha xadrez, barris deitados, prateleira de garrafas, taças penduradas, lamparina, janela azul
// =====================================================================
const S = newSet('cantina', [5200, 0, 0], gradientBg([[0, '#0c1024'], [1, '#1c2440']]));
S.fog = new THREE.Fog(0x3a2418, 10, 28);
{ const R = rng(90);
  const stoneT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#c88a5a'; g.fillRect(0, 0, w, h); if (0)
    for (let row = 0, y = 0; y < h; row++) { const rh = 40 + R() * 30; for (let x = -(row % 2) * 50; x < w; ) { const sw = 70 + R() * 90; const c = 90 + R() * 50 | 0;
      g.fillStyle = `rgb(${c + 18},${c - 2},${c - 22})`; g.beginPath(); g.roundRect(x + 4, y + 4, sw - 8, rh - 8, 14); g.fill();
      const gr = g.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, 'rgba(255,230,200,.16)'); gr.addColorStop(1, 'rgba(40,20,10,.25)'); g.fillStyle = gr; g.fill(); x += sw; } y += rh; } });
  stoneT.wrapS = stoneT.wrapT = THREE.RepeatWrapping; stoneT.repeat.set(2, 1);
  { const c = stoneT.canvas, g = c.getContext('2d'); for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,235,200' : '110,60,30'},${.05 + R() * .08})`; g.beginPath(); g.ellipse(R() * c.width, R() * c.height, 40 + R() * 120, 30 + R() * 80, R() * 3, 0, TAU); g.fill(); }
    for (let p = 0; p < 4; p++) { const px = R() * c.width, py = R() * c.height; g.save(); g.beginPath(); g.ellipse(px, py, 90 + R() * 60, 50 + R() * 40, R(), 0, TAU); g.clip(); for (let row = 0; row < 30; row++) for (let x = -40 * (row % 2); x < c.width; x += 70) { const k2 = R(); g.fillStyle = `rgb(${150 + k2 * 40 | 0},${80 + k2 * 25 | 0},${50 + k2 * 20 | 0})`; g.fillRect(x + 2, row * 26 + 2, 66, 22); } g.restore(); }
    stoneT.needsUpdate = true; }
  const woodT = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const c = 92 + R() * 30 | 0; g.fillStyle = `rgb(${c + 40},${c + 6},${c - 30})`; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(30,15,5,.5)'; g.fillRect(0, i * 64 + 62, w, 2);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(60,30,10,${.1 + R() * .15})`; g.lineWidth = 1 + R() * 2; g.beginPath(); const yy = i * 64 + R() * 60; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + R() * 10 - 5, w * .7, yy + R() * 10 - 5, w, yy); g.stroke(); } } });
  woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; woodT.repeat.set(3, 3);
  const stoneM = toon(0xffffff, { map: stoneT }), woodM = toon(0xffffff, { map: woodT });
  const cottoT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#7a3a24'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const c = R(); g.fillStyle = `rgb(${170 + c * 40 | 0},${88 + c * 30 | 0},${58 + c * 20 | 0})`; g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
    for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(${R() > .5 ? '255,220,180' : '80,30,15'},${.05 + R() * .08})`; g.beginPath(); g.arc(x * 128 + R() * 128, y * 128 + R() * 128, 4 + R() * 14, 0, TAU); g.fill(); } } });
  cottoT.wrapS = cottoT.wrapT = THREE.RepeatWrapping; cottoT.repeat.set(5, 5);
  mesh(new THREE.PlaneGeometry(16, 16), toon(0xffffff, { map: cottoT }), { rot: [-PI / 2, 0, 0], parent: S, shadow: false });
  mesh(new THREE.PlaneGeometry(16, 7), stoneM, { pos: [0, 3.5, -4], parent: S, shadow: false });
  mesh(new THREE.PlaneGeometry(12, 7), stoneM, { pos: [-5, 3.5, 2], rot: [0, PI / 2, 0], parent: S, shadow: false });
  mesh(new THREE.PlaneGeometry(12, 7), stoneM, { pos: [5, 3.5, 2], rot: [0, -PI / 2, 0], parent: S, shadow: false });
  // vigas do teto
  const brickT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#8a5a40'; g.fillRect(0, 0, w, h); for (let row = 0; row * 34 < h; row++) for (let x = -(row % 2) * 40; x < w; x += 80) { const c = R(); g.fillStyle = `rgb(${150 + c * 50 | 0},${80 + c * 30 | 0},${52 + c * 22 | 0})`; g.fillRect(x + 3, row * 34 + 3, 74, 28); } });
  brickT.wrapS = brickT.wrapT = THREE.RepeatWrapping; brickT.repeat.set(4, 3);
  mesh(new THREE.CylinderGeometry(5, 5, 12, 40, 1, true, -PI / 2, PI), toon(0xffffff, { map: brickT, side: THREE.BackSide }), { pos: [0, 3.4, 2], rot: [-PI / 2, 0, 0], scale: [1, 1, .45], parent: S, shadow: false }).userData.nocollide = true;
  // arcos de tijolo na parede do fundo (nichos com garrafas)
  [-2.9, -.2, 2.5].forEach(x => { const a = group(S, [x, 0, -3.95]); mesh(new THREE.PlaneGeometry(1.9, 2.6), toon(0x2a1a12), { pos: [0, 1.3, .01], parent: a, shadow: false }); mesh(new THREE.CircleGeometry(.95, 20, 0, PI), toon(0x2a1a12), { pos: [0, 2.6, .01], parent: a, shadow: false });
    mesh(new THREE.TorusGeometry(1.05, .12, 6, 20, PI), toon(0xb06a46), { pos: [0, 2.6, .05], parent: a }); [-1, 1].forEach(sd => box(.24, 2.6, .12, toon(0xb06a46), { pos: [sd * 1.05, 1.3, .05], parent: a }));
    for (let r2 = 0; r2 < 5; r2++) for (let c2 = 0; c2 < 6; c2++) mesh(new THREE.CircleGeometry(.07, 10), toon([0x3a1a14, 0x1e3a22, 0x4a1a24, 0x2a2a1a][(r2 + c2) % 4], { emissive: 0x100804 }), { pos: [-.62 + c2 * .25, .5 + r2 * .42, .03], parent: a, shadow: false }); });
  // lousa com o cardápio e fotos antigas
  { const chT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#20241f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a34'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.fillStyle = '#f0ead8'; g.font = '700 44px serif'; g.textAlign = 'center'; g.fillText('VINO DELLA CASA', w / 2, 80); g.font = '400 34px serif'; ['Rosso ......... 5€', 'Bianco ........ 5€', 'Bruschetta ... 4€', 'Supplì ......... 2€'].forEach((s2, k) => g.fillText(s2, w / 2, 150 + k * 52)); });
    mesh(new THREE.PlaneGeometry(1.2, .9), toon(0xffffff, { map: chT }), { pos: [-4.97, 2.0, 0], rot: [0, PI / 2, 0], parent: S, shadow: false });
    [[-4.97, 2.2, 1.6], [-4.97, 1.7, 2.2]].forEach(([x, y, z], k) => { const fT = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#3a2418'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8c8a0'; g.fillRect(12, 12, w - 24, h - 24); g.fillStyle = 'rgba(90,60,40,.55)'; g.beginPath(); g.arc(w / 2, h * .42, 26, 0, TAU); g.fill(); g.fillRect(w / 2 - 34, h * .62, 68, 40); });
      mesh(new THREE.PlaneGeometry(.4, .5), toon(0xffffff, { map: fT }), { pos: [x, y, z], rot: [0, PI / 2, 0], parent: S, shadow: false }); }); }
  // janela em arco com a noite azul
  const winT = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a3a7a'); gr.addColorStop(.55, '#e08a6a'); gr.addColorStop(1, '#ffc88a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5a3a4a'; g.beginPath(); g.arc(w * .62, h * .58, 52, PI, TAU); g.fill(); g.fillRect(w * .62 - 8, h * .58 - 74, 16, 22); g.fillRect(w * .62 - 60, h * .58, 120, 40);
    for (let i = 0; i < 9; i++) { const bx = i * 32 - 10, bh = 60 + R() * 70; g.fillStyle = ['#7a4a3a', '#8a5a40', '#6a3a30'][i % 3]; g.fillRect(bx, h - bh, 34, bh); for (let k = 0; k < 3; k++) if (R() > .4) { g.fillStyle = '#ffd890'; g.fillRect(bx + 8 + (k % 2) * 12, h - bh + 14 + k * 20, 7, 9); } }
    g.strokeStyle = '#3a2618'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
  mesh(new THREE.PlaneGeometry(1.3, 1.9), basic(0xffffff, { map: winT }), { pos: [2.6, 2.4, -3.97], parent: S, shadow: false });
  // barris deitados em berço, empilhados ao fundo e à esquerda
  const barrelT = canvasTex(512, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const c = 110 + R() * 30 | 0; g.fillStyle = `rgb(${c + 30},${c - 10},${c - 50})`; g.fillRect(i * 32, 0, 31, h); g.fillStyle = 'rgba(30,10,0,.4)'; g.fillRect(i * 32 + 30, 0, 2, h); }
    for (let i = 0; i < 16; i++) for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(60,30,10,${.08 + R() * .12})`; g.lineWidth = 1 + R() * 1.5; g.beginPath(); const xx = i * 32 + 3 + R() * 26; g.moveTo(xx, 0); g.bezierCurveTo(xx + R() * 6 - 3, h * .3, xx + R() * 6 - 3, h * .7, xx, h); g.stroke(); }
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(90,10,30,${.15 + R() * .2})`; g.beginPath(); g.ellipse(R() * w, h * (.35 + R() * .3), 8 + R() * 14, 14 + R() * 30, 0, 0, TAU); g.fill(); }   // manchas de vinho
    [.12, .3, .7, .88].forEach(y => { g.fillStyle = '#2a2a2e'; g.fillRect(0, y * h - 8, w, 16); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y * h - 8, w, 3); g.fillStyle = 'rgba(160,80,40,.35)'; for (let x = 0; x < w; x += 9) if (R() > .6) g.fillRect(x, y * h - 8, 6, 16);
      g.fillStyle = '#8a8a90'; for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y * h, 3.2, 0, TAU); g.fill(); } }); });
  const capT = (lab) => canvasTex(256, 256, (g, w) => { g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, w); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? 'rgba(255,220,170,.08)' : 'rgba(40,20,5,.08)'; g.fillRect(0, i * w / 6, w, w / 6); g.fillStyle = 'rgba(40,20,5,.5)'; g.fillRect(0, (i + 1) * w / 6 - 2, w, 3); }
    for (let k = 0; k < 30; k++) { g.strokeStyle = 'rgba(60,30,10,.18)'; g.lineWidth = 1; g.beginPath(); const yy = R() * w; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + 4, w * .6, yy - 4, w, yy); g.stroke(); }
    g.strokeStyle = '#2a2a2e'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, TAU); g.stroke();
    if (lab) { g.save(); g.translate(w / 2, w / 2 - 20); g.rotate(-.08); g.fillStyle = 'rgba(245,240,230,.85)'; g.font = '700 30px serif'; g.textAlign = 'center'; g.fillText(lab[0], 0, 0); g.font = '400 22px serif'; g.fillText(lab[1], 0, 32); g.restore(); } });
  const LABS = [['ROSSO', '2023'], ['CESANESE', 'N° 4'], ['BIANCO', 'FRASCATI'], ['ROSSO', 'RISERVA'], null, ['2021', 'NON TOCCARE!'], ['MERLOT', '2022'], null, ['IDA', '1962']]; let li = 0;
  const barrelM = toon(0xffffff, { map: barrelT }), capM = toon(0x8a5a34);
  const barrel = (p, ry = 0, s = 1) => { const g = group(S, p); g.rotation.y = ry; g.scale.setScalar(s);
    const geo = new THREE.CylinderGeometry(.5, .5, 1.1, 24, 6); const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = 1 + .14 * Math.cos(y / .55 * PI / 2); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } geo.computeVertexNormals();
    mesh(geo, barrelM, { rot: [0, 0, PI / 2], parent: g, ol: true, olt: .012 });
    const lab = LABS[li++ % LABS.length];
    [-1, 1].forEach(sd => { mesh(new THREE.CircleGeometry(.5, 24), toon(0xffffff, { map: capT(sd > 0 ? lab : null) }), { pos: [sd * .551, 0, 0], rot: [0, sd * PI / 2, 0], parent: g });
      // torneira de latão
      if (sd > 0) { cyl(.035, .04, .12, toon(0xc89a40), { pos: [.62, -.22, 0], rot: [0, 0, PI / 2], parent: g, ol: true, olt: .004 }, 10); cyl(.025, .02, .1, toon(0xc89a40), { pos: [.68, -.28, 0], parent: g }, 8); box(.03, .08, .02, toon(0xc89a40), { pos: [.66, -.15, 0], parent: g }); mesh(new THREE.SphereGeometry(.012, 6, 5), toon(0x6a0a1a), { pos: [.68, -.34, 0], parent: g }); }
      else mesh(new THREE.CircleGeometry(.06, 12), toon(0x3a2010), { pos: [sd * .553, .3, 0], rot: [0, sd * PI / 2, 0], parent: g }); });
    box(.12, .3, .9, toon(0x3a2416), { pos: [-.35, -.42, 0], parent: g, ol: true, olt: .006 }); box(.12, .3, .9, toon(0x3a2416), { pos: [.35, -.42, 0], parent: g, ol: true, olt: .006 }); return g; };
  [[-3.6, .62, -3.2, 0], [-2.4, .62, -3.2, 0], [-1.2, .62, -3.2, 0], [-3.0, 1.62, -3.2, 0], [-1.8, 1.62, -3.2, 0], [-4.2, .62, -1.6, PI / 2], [-4.2, .62, -.4, PI / 2], [-4.2, 1.62, -1.0, PI / 2]].forEach(([x, y, z, r]) => barrel([x, y, z], r));
  S.rollBarrel = barrel([1.9, .62, .6], .2);
  // prateleira de garrafas à direita
  const shelf = group(S, [3.9, 0, -2.6]); shelf.rotation.y = -.5;
  for (let k = 0; k < 4; k++) { box(2.2, .06, .5, toon(0x5a3a22), { pos: [0, .6 + k * .7, 0], parent: shelf, ol: true, olt: .006 });
    for (let i = 0; i < 9; i++) { const bc = [0x2a4a2a, 0x4a1a24, 0x1e3a22, 0x6a2a1a][(i + k) % 4]; cyl(.07, .07, .32, toon(bc, { emissive: 0x100804 }), { pos: [-.9 + i * .22, .6 + k * .7 + .19, 0], parent: shelf, ol: true, olt: .005 }, 12);
      cyl(.025, .05, .12, toon(bc), { pos: [-.9 + i * .22, .6 + k * .7 + .41, 0], parent: shelf }, 8); } }
  box(.08, 3.2, .5, toon(0x4a3020), { pos: [-1.1, 1.6, 0], parent: shelf }); box(.08, 3.2, .5, toon(0x4a3020), { pos: [1.1, 1.6, 0], parent: shelf });
  // mesa da Nona com garrafa, taças e cacho de uva
  S.table = group(S, [-1.7, 0, -1.6]);
  box(1.6, .08, .9, woodM, { pos: [0, .8, 0], parent: S.table, ol: true, olt: .01 }); [[-.7, -.38], [.7, -.38], [-.7, .38], [.7, .38]].forEach(([x, z]) => box(.08, .8, .08, toon(0x4a3020), { pos: [x, .4, z], parent: S.table }));
  { const ckT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4ece0'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(200,40,40,.85)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, w); g.fillRect(0, i * 32, w, 16); } }); ckT.wrapS = ckT.wrapT = THREE.RepeatWrapping; ckT.repeat.set(2, 1.2);
    box(1.75, .02, 1.05, toon(0xffffff, { map: ckT }), { pos: [0, .85, 0], parent: S.table }); [-1, 1].forEach(sd => box(1.75, .3, .01, toon(0xffffff, { map: ckT }), { pos: [0, .7, sd * .525], parent: S.table })); }
  cyl(.08, .08, .34, toon(0x3a1420), { pos: [.3, 1.01, -.1], parent: S.table, ol: true, olt: .005 }, 12);
  for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(.045, 10, 8), toon(0x5a2a6a), { pos: [-.4 + (i % 3) * .07 - Math.floor(i / 3) * .03, .87 + (2 - Math.floor(i / 3)) * .06, .15 + (i % 2) * .04], parent: S.table });
  box(.6, .55, .5, toon(0x5a3a22), { pos: [-2.75, .28, -1.6], parent: S, ol: true, olt: .01 }).userData.seat = true;   // banquinho da Nona
  // taças: vidro + vinho; algumas penduradas numa régua acima da mesa (vibram no fim)
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .05, metalness: 0, depthWrite: false });
  const wineM = toon(0x7a1028, { emissive: 0x2a0008 });
  // taça de verdade: torno (bojo, haste, pé) em vidro fino, borda com brilho, vinho dentro
  const glassProfile = [[0, 0], [.045, 0], [.046, .004], [.008, .012], [.006, .1], [.012, .115], [.045, .15], [.058, .19], [.06, .235], [.058, .236], [.055, .19], [.042, .152], [.01, .12], [0, .118]].map(([x, y]) => new THREE.Vector2(x, y));
  const glassGeo = new THREE.LatheGeometry(glassProfile, 24), rimGeo = new THREE.TorusGeometry(.059, .0025, 4, 24);
  const glassMat = new THREE.MeshPhongMaterial({ color: 0xe8f2ff, specular: 0xffffff, shininess: 160, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide });
  const taca = (parent, p, wine = true, flip = false) => { const g = group(parent, p); if (flip) g.rotation.x = PI;
    mesh(glassGeo, glassMat, { parent: g, shadow: false }); mesh(rimGeo, basic(0xffffff, { transparent: true, opacity: .7 }), { pos: [0, .235, 0], rot: [PI / 2, 0, 0], parent: g, shadow: false });
    if (wine) { mesh(new THREE.LatheGeometry([[0, .12], [.012, .121], [.04, .15], [.05, .175], [0, .175]].map(([x, y]) => new THREE.Vector2(x, y)), 20), toon(0x7a1028, { emissive: 0x2a0008 }), { parent: g, shadow: false }); }
    return g; };
  S.tacas = [taca(S.table, [-.1, .84, .1]), taca(S.table, [.05, .84, -.15])];
  box(1.8, .05, .08, toon(0x4a3020), { pos: [-1.7, 2.35, -1.6], parent: S });
  S.hang = []; for (let i = 0; i < 7; i++) S.hang.push(taca(S, [-2.4 + i * .23, 2.32, -1.6], false, true));
  // lamparina pendurada (luz quente) + brilho
  S.lamp = group(S, [-.4, 2.9, -.6]); cyl(.004, .004, 1.3, toon(0x1a1a1a), { pos: [0, .65, 0], parent: S.lamp }, 4);
  cyl(.1, .14, .22, toon(0x3a2a1a), { pos: [0, -.02, 0], parent: S.lamp, ol: true, olt: .006 }, 12);
  mesh(new THREE.SphereGeometry(.1, 16, 12), basic(0xffd890), { pos: [0, -.16, 0], parent: S.lamp, shadow: false });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb860, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(1.6); glow.position.y = -.16; S.lamp.add(glow);
  const pl = new THREE.PointLight(0xffb070, 22, 9, 1.6); pl.position.set(0, -.2, 0); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -.002; S.lamp.add(pl);
  lights(S, { hemi: [0x8a90c8, 0x3a2418, .38], dir: [0x9ab0ff, .45], dpos: [5, 7, -3], box: 7 });
  // ---------- DETALHES (regra: tudo extremamente detalhado) ----------
  // mesa: cesta de pão, vela na garrafa com cera escorrida, galheteiro de azeite, guardanapo, rolhas, saca-rolhas
  { const T0 = S.table; const bk = group(T0, [-.55, .87, -.15]); cyl(.16, .12, .1, toon(0xb88a4a), { pos: [0, .05, 0], parent: bk, ol: true, olt: .004 }, 14);
    for (let i = 0; i < 5; i++) mesh(new THREE.CapsuleGeometry(.035, .12, 4, 8), toon(0xe0b070), { pos: [-.08 + i * .04, .12, (i % 2 - .5) * .06], rot: [PI / 2, 0, .3 * i], parent: bk });
    const cb = group(T0, [.55, .87, .18]); cyl(.05, .06, .22, toon(0x2a4a2a, { transparent: true, opacity: .9 }), { pos: [0, .11, 0], parent: cb, ol: true, olt: .004 }, 12); cyl(.02, .03, .06, toon(0x2a4a2a), { pos: [0, .25, 0], parent: cb }, 8);
    for (let i = 0; i < 6; i++) cyl(.012, .006, .08 + R() * .08, toon([0xe8d0a0, 0xd84a3a, 0xf0e8d8][i % 3]), { pos: [Math.cos(i) * .045, .22 - i * .02, Math.sin(i) * .045], parent: cb }, 6);
    cyl(.018, .018, .1, toon(0xf4ecd8), { pos: [0, .33, 0], parent: cb }, 8); S.flame = mesh(new THREE.SphereGeometry(.022, 8, 6), basic(0xffd070), { pos: [0, .4, 0], scale: [1, 1.8, 1], parent: cb, shadow: false });
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb050, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); fl.scale.setScalar(.35); fl.position.set(0, .4, 0); cb.add(fl);
    const oil = group(T0, [.65, .87, -.25]); cyl(.04, .05, .16, toon(0xb8a030, { transparent: true, opacity: .85 }), { pos: [0, .08, 0], parent: oil }, 12); cyl(.008, .012, .08, toon(0xc0c0c0), { pos: [0, .2, 0], rot: [0, 0, .4], parent: oil }, 6);
    box(.22, .01, .22, toon(0xf4ece0), { pos: [-.15, .875, .3], rot: [0, .4, 0], parent: T0 }); for (let i = 0; i < 3; i++) cyl(.014, .014, .04, toon(0xc8a070), { pos: [.15 + i * .05, .88, .32], rot: [0, 0, PI / 2], parent: T0 }, 8);
    const cs = group(T0, [-.3, .88, .05]); box(.12, .012, .02, toon(0x5a3a22), { parent: cs }); cyl(.004, .004, .06, toon(0xc0c0c0), { pos: [0, -.0, .03], rot: [PI / 2, 0, 0], parent: cs }, 5); }
  // tranças de alho e pimentas secas penduradas, panelas de cobre, relógio de parede, sino da porta
  { for (let k = 0; k < 2; k++) { const gb = group(S, [-4.8, 2.6, -2.6 + k * .5]); cyl(.006, .006, .7, toon(0xd8c090), { pos: [0, -.35, 0], parent: gb }, 4);
      for (let i = 0; i < 8; i++) mesh(new THREE.SphereGeometry(.05, 8, 6), toon(k ? 0xc83a2a : 0xf0e8d8), { pos: [(i % 2 - .5) * .06, -.08 - i * .08, 0], scale: k ? [.6, 1.6, .6] : [1, .9, 1], parent: gb }); }
    [[-4.9, 3.0, 2.6, .22], [-4.9, 2.95, 3.2, .17], [-4.9, 2.9, 3.7, .13]].forEach(([x, y, z, r]) => { const pn = group(S, [x + .08, y, z]); cyl(r, r * .85, r * .6, toon(0xc8703a, { emissive: 0x2a0a00 }), { pos: [0, 0, 0], rot: [0, 0, PI / 2], parent: pn, ol: true, olt: .006 }, 18); cyl(.012, .012, r * 1.4, toon(0x6a3a1a), { pos: [0, -r * 1.1, 0], parent: pn }, 5); });
    const clT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, TAU); g.fill(); g.strokeStyle = '#3a2618'; g.lineWidth = 12; g.stroke(); g.fillStyle = '#2a1a10'; g.font = '700 26px serif'; g.textAlign = 'center'; ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * PI / 2 - PI / 2; g.fillText(n, w / 2 + Math.cos(a) * 92, w / 2 + Math.sin(a) * 92 + 9); });
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.fillRect(w / 2 + Math.cos(a) * 112 - 1, w / 2 + Math.sin(a) * 112 - 1, i % 5 ? 2 : 5, i % 5 ? 2 : 5); } g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + 50, w / 2 - 30); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 - 10, w / 2 - 85); g.stroke(); });
    mesh(new THREE.CircleGeometry(.32, 32), toon(0xffffff, { map: clT }), { pos: [1.2, 3.1, -3.96], parent: S, shadow: false });
    // balcão com caixa registradora antiga
    const ct = group(S, [3.6, 0, .9]); ct.rotation.y = -PI / 2; box(1.8, 1.0, .6, toon(0x6a3a22), { pos: [0, .5, 0], parent: ct, ol: true, olt: .01 }); box(1.9, .06, .7, toon(0x3a2418), { pos: [0, 1.03, 0], parent: ct });
    for (let i = 0; i < 3; i++) box(.5, .7, .02, toon(0x5a2e1a), { pos: [-.6 + i * .6, .5, .31], parent: ct, ol: true, olt: .004 });
    const reg = group(ct, [.4, 1.06, 0]); box(.45, .28, .35, toon(0xc8a050, { emissive: 0x2a1a00 }), { pos: [0, .14, 0], parent: reg, ol: true, olt: .004 }); box(.45, .12, .2, toon(0xb89040), { pos: [0, .34, -.08], parent: reg });
    for (let r2 = 0; r2 < 3; r2++) for (let c2 = 0; c2 < 5; c2++) mesh(new THREE.CylinderGeometry(.018, .018, .02, 8), toon(0xf4ecd8), { pos: [-.16 + c2 * .08, .3, .05 + r2 * .05], parent: reg }); cyl(.01, .01, .2, toon(0x8a8a90), { pos: [.27, .25, 0], rot: [0, 0, -.4], parent: reg }, 5);
    for (let i = 0; i < 5; i++) cyl(.035, .035, .3, toon([0x3a1420, 0x1e3a22, 0x4a1a24][i % 3]), { pos: [-.7 + i * .12, 1.21, -.1], parent: ct }, 10); }
  // cordão de lampadinhas ao longo da abóbada
  { const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = -PI / 2 + t * PI; pts.push(new THREE.Vector3(Math.sin(a) * 4.4, 4.0 + Math.cos(a) * 4.4 * .45 - .2, -2.5 + t * 0)); }
    for (let z of [-2.5, .5]) { const pp = pts.map(p => new THREE.Vector3(p.x, p.y, z)); S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pp), new THREE.LineBasicMaterial({ color: 0x1a1210 })));
      for (let i = 2; i < 30; i += 3) { const p = pp[i]; mesh(new THREE.SphereGeometry(.04, 8, 6), basic(0xffe0a0), { pos: [p.x, p.y - .05, p.z], parent: S, shadow: false }); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc070, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(.4); sp.position.set(p.x, p.y - .05, p.z); S.add(sp); } } }
  // poeira dourada no ar
  S.dust = makeParticles({ n: 260, size: .03, color: 0xffd8a0, box: [8, 4, 6], vel: [.05, .08, 0], wob: .15, opacity: .55, add: true, seed: 9 }); S.add(S.dust);
}

const ON = 'cantina';
const SHAD = (() => { const t = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  return [0, 1, 2].map(() => { const m = mesh(new THREE.PlaneGeometry(1, 1), basic(0xffffff, { map: t, transparent: true, depthWrite: false }), { rot: [-PI / 2, 0, 0], shadow: false }); scene.add(m); EXTRA.push(m); return m; }); })();
const shadowUnder = (i, t, s = 1.1) => { const m = SHAD[i]; m.visible = true; m.position.set(t.g.position.x, t.g.position.y + .01, t.g.position.z); m.scale.set(s, s * .55, 1); };

// ---------- A ONDA: linhas douradas correndo pelos braços + quadrado da respiração ----------
const jpx = (t, n) => proj(t.joint(n).toArray());
function ondaArms(t, k, tt) { if (k <= .01) return;
  FR.ov.push(() => { ov.save(); ov.globalCompositeOperation = 'lighter'; ov.lineCap = ov.lineJoin = 'round';
    [['lsh', 'lel', 'lwr', 'ltip'], ['rsh', 'rel', 'rwr', 'rtip']].forEach((ch, side) => { const pts = ch.map(n => jpx(t, n)), path = [];
      for (let s = 0; s < pts.length - 1; s++) { const [a, b] = [pts[s], pts[s + 1]]; const dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln;
        for (let i = 0; i <= 14; i++) { const q = i / 14, w = Math.sin((s + q) * 9 - tt * 14 + side) * 6 * k; path.push([a[0] + dx * q + nx * w, a[1] + dy * q + ny * w]); } }
      [[20, `rgba(255,170,40,${.18 * k})`], [8, `rgba(255,210,90,${.55 * k})`], [3, `rgba(255,250,220,${.95 * k})`]].forEach(([lw, c]) => { ov.lineWidth = lw; ov.strokeStyle = c; ov.beginPath(); path.forEach((p, i) => i ? ov.lineTo(...p) : ov.moveTo(...p)); ov.stroke(); }); });
    ov.restore(); }); }
function breathSquare(t, q, a = 1) { if (a <= .01) return;
  FR.ov.push(() => { const c = t.joint('head'), r0 = proj(c.toArray()), r1 = proj(c.clone().add(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(.2)).toArray());
    const r = Math.abs(r1[0] - r0[0]), cx = r0[0], cy = r0[1] + r * .08, P = [[cx - r * 1.1, cy - r * .45], [cx + r * 1.1, cy - r * .45], [cx + r * 1.1, cy + r * .35], [cx - r * 1.1, cy + r * .35], [cx - r * 1.1, cy - r * .45]];
    ov.save(); ov.globalCompositeOperation = 'lighter'; ov.lineCap = 'round';
    [[12, `rgba(255,170,40,${.25 * a})`], [4, `rgba(255,220,110,${.8 * a})`], [1.6, `rgba(255,255,235,${a})`]].forEach(([lw, c2]) => { ov.lineWidth = lw; ov.strokeStyle = c2; ov.beginPath(); ov.moveTo(...P[0]);
      for (let s = 0; s < 4; s++) { const f = clamp(q - s, 0, 1); if (f <= 0) break; ov.lineTo(lerp(P[s][0], P[s + 1][0], f), lerp(P[s][1], P[s + 1][1], f)); } ov.stroke(); });
    ov.restore(); }); }
function tunnel(k) { if (k <= .01) return; FR.ov.unshift(() => { const g = ov.createRadialGradient(W / 2, H * .42, W * (.55 - .35 * k), W / 2, H * .42, H * .62); g.addColorStop(0, 'rgba(10,0,4,0)'); g.addColorStop(1, `rgba(10,0,4,${.9 * k})`); ov.fillStyle = g; ov.fillRect(0, 0, W, H); }); }
const common = (t) => { show(ON); camera.far = 900; camera.updateProjectionMatrix(); T.enzo.prop = null; T.nona.hold = null; VESPA.visible = false; FR.grade = { ...GR.warm, vig: .42, expo: 1.12, tint: [1.03, 1.0, .95] }; FR.bloom = .75; S.dust.update(t, [0, 2, 0]); S.dust.visible = true; S.lamp.rotation.z = Math.sin(t * 1.3) * .04; S.rollBarrel.visible = false; RIM = null; LIGHT = { pos: S.lamp.localToWorld(new THREE.Vector3(0, -.16, 0)), col: '#ffd890', shade: 'rgba(40,16,50,.5)', rim: 1.8, halo: .5 }; };

// =====================================================================
// PLANOS
// =====================================================================
const EZ = [.2, 0, .9], NO = [-2.78, 0, -1.6], GZ = [2.4, 0, -.6];
SH[1] = ({ u, t }) => { common(t);
  const b = breath(u), E = putT(T.enzo, EZ, -.35); E.setPose(mixP(STAND, BREATH, b)); E.setFace({ eyes: u > 1.0 && u < 2.6 ? 'closed' : 'lid', brows: u < 1 ? 'sad' : 'neutral', mouth: b > .6 ? 'o' : 'line', mouthSize: .6 });
  const N = putT(T.nona, NO, 1.15); N.setPose(SIT); N.hold = { l: [13, 57], r: [17, 57] }; N.setFace({ eyes: 'dot', brows: 'oneup', mouth: 'smile' }); shadowUnder(0, E); shadowUnder(1, N, .9);
  cam(ON, [EZ[0] + .8, 1.45, EZ[2] + lerp(4.4, 3.7, ease(u / 3.6))], [EZ[0] - .1, 1.15, EZ[2]], { fov: 34, ap: .0018 });
  tunnel(.8 * (1 - sm(.4, 2.2, u))); breathSquare(E, sm(.5, 3.0, u) * 4, sm(.4, .8, u)); ondaArms(E, sm(1.8, 3.2, u), t); };
SH[2] = ({ u, t }) => { common(t);
  const E = putT(T.enzo, EZ, -.35); E.setPose(mixP(BREATH, GUARD, sm(1.6, 2.4, u))); E.setFace({ eyes: u < .5 ? 'closed' : 'dot', brows: 'angry', mouth: 'line' });
  const gp = [GZ[0] + lerp(1.2, 0, ease(clamp(u / 2.2))), 0, GZ[2] - .8], Gd = putT(T.grandao, gp, fT(gp, EZ)); Gd.setPose(STAND); Gd.setFace({ brows: 'angry', mouth: 'frown' }); shadowUnder(2, Gd, 1.3);
  const d = lerp(2.5, 2.15, ease(u / 2.8)), hp = [EZ[0], 1.5, EZ[2]];
  cam(ON, [hp[0] + .35, hp[1] + .02, hp[2] + d], [hp[0] - .05, hp[1] - .04, hp[2]], { fov: 30, ap: .006 }); FR.maxblur = .012;
  breathSquare(E, 4, 1 - sm(.8, 1.6, u) * .6); ondaArms(E, .5 + .5 * sm(1.6, 2.4, u), t); };
const S3 = { hit: 1.7 };
SH[3] = ({ u, t }) => { common(t);
  const ep0 = [EZ[0] + lerp(0, .45, sm(1.3, 1.7, u)), 0, EZ[2] - lerp(0, .25, sm(1.3, 1.7, u))];
  const AXD = [(GZ[0] - .55) - EZ[0], (GZ[2] + .5) - EZ[2]], AL = Math.hypot(...AXD), fly = u > S3.hit ? easeOut(clamp((u - S3.hit) / .7)) * 1.1 : 0;
  const gp = [GZ[0] - .55 + AXD[0] / AL * fly, u > S3.hit ? Math.sin(clamp((u - S3.hit) / .7) * PI) * .35 : 0, GZ[2] + .5 + AXD[1] / AL * fly];
  const E = putT(T.enzo, ep0, fT(ep0, gp)); E.setPose(seq(u, [[0, GUARD], [.8, GUARD], [1.05, DUCK], [1.3, DUCK], [1.6, PUNCH], [2.6, PUNCH], [3.4, GUARD]])); E.setFace({ eyes: 'dot', brows: 'angry', mouth: u > 1.5 && u < 2.3 ? 'o' : 'line', mouthSize: .9 });
  const Gd = putT(T.grandao, gp, fT(gp, ep0)); Gd.setPose(u < S3.hit ? seq(u, [[0, WIND_G], [.7, WIND_G], [1.1, SWING_G]]) : mixP(SWING_G, HIT_G, sm(S3.hit, S3.hit + .15, u))); Gd.setFace({ brows: 'angry', mouth: 'o', mouthSize: u > S3.hit ? 1.2 : .7, hurt: u > S3.hit, eyes: u > S3.hit ? 'closed' : 'dot' });
  shadowUnder(0, E); shadowUnder(2, Gd, 1.4);
  const mk = lerp(.45, .72, sm(S3.hit, S3.hit + .6, u)), M = [lerp(ep0[0], gp[0], mk), 0, lerp(ep0[2], gp[2], mk)], ax = Math.atan2(AXD[1], AXD[0]);
  const ang = ax + PI - lerp(1.25, 1.05, sm(0, 2.4, u)), dist = lerp(4.8, 4.1, sm(.6, 1.7, u)) + 1.1 * sm(S3.hit, S3.hit + .8, u);
  cam(ON, [M[0] + Math.cos(ang) * dist, lerp(1.2, 1.0, sm(.6, 1.6, u)), M[2] + Math.sin(ang) * dist], [M[0], 1.4, M[2]], { fov: 44, ap: .0012 });
  camera.position.x += Math.sin(t * 7) * .012; camera.position.y += Math.sin(t * 9) * .01;
  ondaArms(E, 1, t);
  impact(u, S3.hit, [1, .82, .3], .1); FR.shake = .05 * decay(u, S3.hit, 5); zoomPunch(.1 * decay(u, S3.hit, 4));
  if (u >= S3.hit) FR.ov.push(() => { const [x, y] = proj(Gd.joint('head').toArray()); focusLines(x, y, .5 * decay(u, S3.hit, 1.6) + .12, { color: 'rgba(255,225,140,', inner: .2 }); onoma('TUM!', W * .62, H * .25, t - u + S3.hit, { size: 190, rot: -.12, dur: .9 }); });
  if (u > S3.hit + .1) { const sw = Math.sin((u - S3.hit) * 60) * .06 * decay(u, S3.hit + .1, 1.4); S.hang.forEach((g, i) => g.rotation.z = sw * (i % 2 ? 1 : -1)); } else S.hang.forEach(g => g.rotation.z = 0); };
SH[4] = ({ u, t }) => { common(t);
  const N = putT(T.nona, NO, 1.15); N.hold = { l: [13, 57], r: [17, 57] }; N.setPose(mixP(SIT, { ...SIT, hy: -20.2, lsh: .6, rsh: .7 }, breath(u * 1.6))); N.setFace({ eyes: u > .6 && u < 1.8 ? 'closed' : 'dot', brows: 'neutral', mouth: 'line' }); shadowUnder(1, N, .9);
  const vib = sm(1.2, 1.8, u); S.hang.forEach((g, i) => { g.rotation.z = Math.sin(t * 70 + i) * .05 * vib; });
  cam(ON, [-3.9, 1.75, 1.7 - u * .15], [-2.0, 1.55, -1.6], { fov: 44, ap: .0016 });
  if (vib > 0) FR.ov.push(() => { ov.save(); ov.globalCompositeOperation = 'lighter'; S.hang.forEach((g, i) => { const [x, y] = proj(worldOf(g).toArray()); for (let r = 0; r < 3; r++) { const ph = ((t * 2 + r / 3 + i * .1) % 1); ov.strokeStyle = `rgba(255,220,140,${(1 - ph) * .5 * vib})`; ov.lineWidth = 3; ov.beginPath(); ov.arc(x, y + 30, 20 + ph * 70, 0, TAU); ov.stroke(); } }); ov.restore(); });
  if (u > 2.4) FR.ov.push(() => G.txt('A ONDA', W / 2, H * .2, { size: 150, color: '#ffd24a', a: sm(2.4, 2.8, u) })); };
// 5) ficha: os três de frente
SH[5] = ({ u, t }) => { common(t);
  [['nona', -.8], ['enzo', 0], ['grandao', .9]].forEach(([k, x]) => { const t2 = putT(T[k], [x, 0, 1.2], 0); t2.setPose(STAND); t2.setFace({ eyes: 'dot', brows: k === 'grandao' ? 'angry' : 'neutral', mouth: k === 'nona' ? 'smile' : 'line' }); });
  cam(ON, [0, 1.3, 8.8], [0, 1.15, 1.2], { fov: 30, ap: .0003 }); };

// 6) comparação com a referência: Enzo de frente acenando, do peito para cima
SH[6] = ({ u, t }) => { common(t);
  const E = putT(T.enzo, [0, 0, 1.2], 0); E.setPose({ ...STAND, lsh: -2.3, lel: -.9 }); E.setFace({ eyes: 'lid', brows: 'oneup', mouth: 'smile' });
  cam(ON, [0, 1.35, 3.0], [-.08, 1.22, 1.2], { fov: 34, ap: .0008 }); };

// 0) abertura: o beco de Roma ao entardecer; o Enzo chega carregando uma caixa de vinho até a ENOTECA DA IDA
const walkT = (u, sp = 1) => { const ph = u * sp * 6.0, a = Math.sin(ph); return { lhip: a * .45, rhip: -a * .45, lkn: Math.max(0, -Math.cos(ph)) * .7, rkn: Math.max(0, Math.cos(ph)) * .7, lsh: .2, rsh: .2, lel: .9, rel: .9, hy: -Math.abs(Math.sin(ph)) * .8, lean: 1 }; };
// andar carregando peso: passo curto, tronco inclinado para trás para equilibrar a caixa, quique no passo, cabeça acompanhando
const walkCarry = (u, sp = 1) => { const ph = u * sp * 5.2, a = Math.sin(ph); return { lhip: a * .36, rhip: -a * .36, lkn: Math.max(0, -Math.cos(ph)) * .6 + .08, rkn: Math.max(0, Math.cos(ph)) * .6 + .08, hy: -.6 - Math.abs(Math.sin(ph)) * 1.1, lean: -1.6 + Math.sin(ph * 2) * .25, tilt: Math.sin(ph) * .03 - .04 }; };
// 0) ABERTURA: a câmera vem do alto sobre Roma ao entardecer (Tibre, pontes, cúpulas, Coliseu), aparece ROMA,
//    desce sobre os telhados de Trastevere, entra no beco e encontra o Enzo chegando com a caixa de vinho.
const AIR = { end: 7.6, P: [[470, 190, 110], [270, 140, 150], [70, 70, 80], [2, 24, 26], [1.2, 6, 12]], L: [[200, 0, -200], [70, 0, -120], [0, 0, -40], [0, 3, -25], [0, 2.4, -18]] };
const airP = new THREE.CatmullRomCurve3(AIR.P.map(p => new THREE.Vector3(...p))), airL = new THREE.CatmullRomCurve3(AIR.L.map(p => new THREE.Vector3(...p)));
SH[0] = ({ u, t, d }) => { show('roma'); RM.update(t); FR.grade = { ...GR.warm, vig: .42, expo: 1.1, tint: [1.04, .98, .95] }; FR.bloom = .85; RIM = null;
  const sz = RM.shopZ ?? -6, w0 = AIR.end - .6, p0 = [.3, 0, sz - 11], p1 = [-.9, 0, sz + .6], k = clamp((u - w0) / (d - .4 - w0)), p = [lerp(p0[0], p1[0], k), 0, lerp(p0[2], p1[2], k)];
  const E = T.enzo; E.g.visible = true; E.g.position.set(...G.wp('roma', p)); E.g.rotation.set(0, Math.atan2(p1[0] - p0[0], p1[2] - p0[2]) + sm(d - .9, d - .3, u) * -1.2, 0);
  const walking = u < d - .4; E.setPose(walking ? walkCarry(u, .95) : { ...walkCarry(0, 0), hy: -.6 }); E.prop = { kind: 'crate', dy: walking ? Math.sin(u * .95 * 5.2 * 2 + .6) * .35 : 0 }; E.setFace({ eyes: 'lid', brows: 'neutral', mouth: 'line' });
  LIGHT = { pos: new THREE.Vector3(...G.wp('roma', [1, 7, -40])), col: '#ffc890', shade: 'rgba(50,30,70,.45)', rim: 1.8, halo: .5 };
  // câmera da rua (segue o Enzo) e câmera aérea (spline), misturadas na descida final
  const cy = lerp(4.6, 1.45, ease(clamp((u - w0) / 3))), cz = p[2] + lerp(6.0, 3.4, ease(clamp((u - w0) / (d - w0))));
  const streetP = new THREE.Vector3(...G.wp('roma', [p[0] + .35, cy, cz])), streetL = new THREE.Vector3(...G.wp('roma', [p[0], lerp(2.6, 1.75, ease(clamp((u - w0) / (d - w0)))), p[2] - 5]));
  const sa = ease(clamp(u / AIR.end)), ap = airP.getPoint(sa).add(S0V), al = airL.getPoint(sa).add(S0V), mixk = ease(clamp((u - (AIR.end - .8)) / 1.4));
  camera.position.copy(ap.lerp(streetP, mixk)); camera.up.set(0, 1, 0); camera.lookAt(al.lerp(streetL, mixk)); camera.fov = lerp(50, 44, mixk); camera.far = 2400; camera.near = .05; camera.updateProjectionMatrix();
  FR.focus = mixk > .5 ? Math.hypot(.35, cy - 1.2, cz - p[2]) : camera.position.distanceTo(al); FR.aperture = lerp(.0002, .0016, mixk); FR.maxblur = lerp(.002, .012, mixk);
  const fog = SETS.roma.fog, hgt = camera.position.y; fog.near = lerp(30, 520, clamp(hgt / 100)); fog.far = lerp(120, 2600, clamp(hgt / 100)); fog.color.setHex(0xc88a7a);
  RM.city.visible = true; RM.camLocal = camera.position.clone().sub(S0V); lifeAlley(u, d, (q) => { const kq = clamp((q - w0) / (d - .4 - w0)); return [lerp(p0[0], p1[0], kq), 0, lerp(p0[2], p1[2], kq)]; });
  // título ROMA
  const ta = sm(.9, 1.6, u) * (1 - sm(4.6, 5.6, u));
  if (ta > 0) FR.ov.push(() => { ov.save(); ov.globalAlpha = ta; const sc = 1 + (u - .9) * .025; ov.translate(W / 2, H * .3); ov.scale(sc, sc); ov.textAlign = 'center'; ov.textBaseline = 'middle';
    ov.shadowColor = 'rgba(60,20,10,.6)'; ov.shadowBlur = 30; ov.font = '900 230px serif'; ov.fillStyle = '#ffe2a8'; ov.fillText('ROMA', 0, 0);
    ov.shadowBlur = 0; ov.strokeStyle = 'rgba(255,240,210,.85)'; ov.lineWidth = 3; ov.beginPath(); ov.moveTo(-260, 130); ov.lineTo(260, 130); ov.stroke();
    ov.font = '700 52px serif'; ov.fillStyle = '#fff2d8'; ov.fillText('I T A L I A', 0, 190); ov.restore(); }); };
const S0V = new THREE.Vector3(...G.wp('roma', [0, 0, 0]));
const VESPA = (() => { const v = new THREE.Group(), m1 = toon(0xc83a3a), m2 = toon(0x1a1a1a);
  mesh(new THREE.CapsuleGeometry(.28, .7, 6, 12), m1, { pos: [0, .55, 0], rot: [PI / 2, 0, 0], scale: [1, 1, .9], parent: v, ol: true, olt: .015 });
  v.wheels = [-.55, .55].map(z => mesh(new THREE.TorusGeometry(.2, .07, 8, 18), m2, { pos: [0, .22, z], rot: [0, PI / 2, 0], parent: v }));
  box(.36, .1, .55, toon(0x3a2418), { pos: [0, .86, .15], parent: v }); cyl(.03, .03, .8, m2, { pos: [0, 1.0, -.55], rot: [.3, 0, 0], parent: v }, 6); cyl(.025, .025, .6, m2, { pos: [0, 1.38, -.66], rot: [0, 0, PI / 2], parent: v }, 6);
  mesh(new THREE.SphereGeometry(.08, 10, 8), basic(0xfff2c0), { pos: [0, 1.15, -.72], parent: v, shadow: false }); scene.add(v); EXTRA.push(v); return v; })();
function lifeAlley(u, d, enzoP) {
  const sz = RM.shopZ ?? -6;
  // velhinhos sentados frente a frente na mesa de fora, mãos na toalha segurando as cartas
  const tb = [-2.6, sz - 2.4];
  [[T.vecchio1, -.66, PI / 2], [T.vecchio2, .66, -PI / 2]].forEach(([t, dx, ry], i) => { putR(t, [tb[0] + dx, 0, tb[1]], ry); t.setPose({ hy: -21, lhip: 1.45, rhip: 1.35, lkn: -1.5, rkn: -1.45, tilt: Math.sin(u * 1.3 + i) * .04 }); t.hold = { l: [14, 50], r: [17, 51] };
    t.setFace({ eyes: i ? 'dot' : 'lid', brows: i ? 'angry' : 'up', mouth: Math.sin(u * 2 + i * 2) > .6 ? 'o' : 'line', mouthSize: .5 }); });
  // senhora com sacola andando para o fundo do beco pela direita
  { const k = clamp(u / d), p = [1.95, 0, lerp(sz + 1, sz - 22, k)]; putR(T.signora, p, PI); T.signora.setPose(walkLite(u, 1.0)); T.signora.setFace({ eyes: 'dot', mouth: 'line' }); }
  // menino atravessando correndo
  { const k = clamp((u - 8.6) / 1.6), p = [lerp(-2.0, 2.3, k), 0, sz - 4.6]; if (k > 0 && k < 1) { putR(T.bimbo, p, PI / 2); T.bimbo.setPose(runLite(u)); T.bimbo.setFace({ eyes: 'dot', mouth: 'smile' }); } }
  // motoqueiro passando por trás da câmera e seguindo beco adentro
  { const k = clamp((u - 8.8) / 2.6), z = lerp(sz + 14, sz - 30, k); if (k > 0 && k < 1) { VESPA.visible = true; VESPA.position.set(...G.wp('roma', [.95, 0, z])); VESPA.rotation.y = 0; VESPA.wheels.forEach(w => w.rotation.x = u * 20);
      putR(T.moto, [.95, .45, z + .05], PI); T.moto.setPose({ hy: -24, lhip: 1.4, rhip: 1.4, lkn: -1.2, rkn: -1.2, lean: 1.5 }); T.moto.hold = { l: [22, 53], r: [22, 53] }; T.moto.setFace({ eyes: 'dot', brows: 'neutral', mouth: 'line' }); } }
  // garçom na porta da enoteca com a bandeja (mão por baixo, a outra segurando a borda)
  { putR(T.garcom, [-2.55, 0, sz - .4], .9); T.garcom.setPose({ lsh: .1, rsh: .05 }); T.garcom.hold = { l: [9, 62], r: [15, 64] }; T.garcom.setFace({ eyes: 'dot', brows: 'up', mouth: 'smile' }); }
  // casal de turistas vindo pela direita, ela apontando o celular para as casas
  { const k = clamp(u / d), z = lerp(sz - 30, sz - 15.5, ease(k)); putR(T.turista1, [2.25, 0, z], .2); T.turista1.setPose(k < .98 ? walkLite(u, .7) : {}); T.turista1.hold = { r: [12, 72], l: [10, 62] }; T.turista1.setFace({ eyes: 'dot', brows: 'up', mouth: 'o', mouthSize: .5, look: 1 });
    putR(T.turista2, [1.6, 0, z - .9], -.1); T.turista2.setPose(k < .98 ? walkLite(u + .3, .7) : {}); T.turista2.setFace({ eyes: 'dot', mouth: 'smile' }); }
  // duas amigas conversando paradas junto à parede da direita
  [[T.amiga1, [-2.5, 0, sz - 23.5], 2.2], [T.amiga2, [-1.8, 0, sz - 24.3], -.8]].forEach(([t, p, ry], i) => { putR(t, p, ry); t.setPose({ lsh: .1 + Math.sin(u * 2 + i) * .1, rsh: i ? .8 : .1, rel: i ? 1.6 : .2, tilt: Math.sin(u * 1.5 + i) * .05 }); t.setFace({ eyes: Math.sin(u * 3 + i) > .9 ? 'closed' : 'dot', mouth: Math.sin(u * 7 + i * 2) > 0 ? 'o' : 'smile', mouthSize: .4, brows: 'up' }); });
  // pombos levantam voo quando o Enzo chega perto
  RM.pigeons.forEach((pg, i) => { const h = pg.userData.home; let tf = null;   // instante em que o Enzo chega a 3,2 m (calculado, sem estado entre quadros)
    for (let q = 0; q <= u; q += .05) { const e = enzoP(q); if (Math.hypot(h.x - S0V.x - e[0], h.z - S0V.z - e[2]) < 3.2) { tf = q; break; } }
    const f = tf === null ? 0 : u - tf;
    pg.position.set(h.x + f * (1.5 + i * .3), h.y + f * f * 2.5 + f * 1.5, h.z - f * (2 + i * .2)); pg.scale.setScalar(1); pg.children.forEach((c, j) => { if (j === 0 && f > 0) c.scale.set(1 + Math.abs(Math.sin(u * 30 + i)) * .8, .85, 1.4); }); });
}
const putR = (t, p, ry) => { t.g.visible = true; t.g.position.set(...G.wp('roma', p)); t.g.rotation.set(0, ry, 0); return t; };
const walkLite = (u, sp = 1) => { const ph = u * sp * 6, a = Math.sin(ph); return { lhip: a * .4, rhip: -a * .4, lkn: Math.max(0, -Math.cos(ph)) * .6, rkn: Math.max(0, Math.cos(ph)) * .6, lsh: -a * .35, rsh: a * .35, lel: .3, rel: .3, hy: -Math.abs(Math.sin(ph)) * .6 }; };
const runLite = (u) => { const ph = u * 11, a = Math.sin(ph); return { lhip: a * .8, rhip: -a * .8, lkn: Math.max(0, -Math.cos(ph)) * 1.3, rkn: Math.max(0, Math.cos(ph)) * 1.3, lsh: -a * .9, rsh: a * .9, lel: 1.3, rel: 1.3, lean: 3, hy: -Math.abs(Math.sin(ph)) * 2 }; };

// =====================================================================
// VERIFICADOR DE COLISÃO (regra: personagem nunca atravessa objeto)
// pisada de cada personagem visível (círculo no chão, raio proporcional à altura) contra a caixa de todo objeto sólido visível
// do cenário que ocupe a altura do corpo. Chãos, paredes de fundo muito finas, partículas, luzes e decalques ficam de fora;
// o assento de quem está sentado (userData.seat) também.
// =====================================================================
const BB = new THREE.Box3();
window.COLLIDE = () => {
  const out = []; scene.updateMatrixWorld(true);
  const solids = []; for (const k in SETS) { const S2 = SETS[k]; if (!S2.visible) continue;
    S2.traverse(o => { if (!o.isMesh || !o.visible) return; for (let q = o; q; q = q.parent) if (q.userData.seat || q.userData.nocollide) return; let v = o; while (v) { if (!v.visible) return; v = v.parent; }
      BB.setFromObject(o); const sz = BB.getSize(new THREE.Vector3()); if (sz.y < .06 || sz.x > 40 || sz.z > 40) return; if (Math.min(sz.x, sz.z) < .015 && sz.y < .5) return; solids.push({ b: BB.clone(), n: o.geometry.type + ' ' + sz.toArray().map(x => x.toFixed(2)).join('x') }); }); }
  const vis = Object.entries(T).filter(([, t]) => t.g.visible);
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const [a, A] = vis[i], [b, Bt] = vis[j], d = Math.hypot(A.g.position.x - Bt.g.position.x, A.g.position.z - Bt.g.position.z), rr = .16 * (A.C.height + Bt.C.height) / 1.75;
    if (d < rr && !(FR.contact && FR.contact.includes(a) && FR.contact.includes(b))) out.push(`${a} x ${b} (pen ${(rr - d).toFixed(2)}m)`); }
  for (const [name, t] of Object.entries(T)) { if (!t.g.visible) continue; const p = t.g.position, r = .16 * t.C.height / 1.75, top = p.y + t.C.height * (t.seated ? .75 : .95), bot = p.y + (t.seated ? .5 : .03);
    for (const s2 of solids) { const b = s2.b; if (b.max.y < bot || b.min.y > top) continue; const cx = Math.max(b.min.x, Math.min(p.x, b.max.x)), cz = Math.max(b.min.z, Math.min(p.z, b.max.z)); const d = Math.hypot(p.x - cx, p.z - cz);
      if (d < r) out.push(`${name} x ${s2.n} (pen ${(r - d).toFixed(2)}m) @ ${(p.x % 100).toFixed(2)},${p.z.toFixed(2)}`); } }
  return out;
};
// 7) (conferência) close nos carros estacionados do beco
SH[7] = ({ u, t }) => { show('roma'); RM.update(t); FR.grade = { ...GR.warm, vig: .4, expo: 1.1 }; FR.bloom = .7; RM.city.visible = true; RIM = null; LIGHT = null;
  cam('roma', [.6, 1.3, -6.0], [-2.0, .7, -11.5], { fov: 42, ap: .0004 }); camera.far = 2400; camera.updateProjectionMatrix(); };
// 8) (conferência) vira o Enzo devagar: frente → 3/4 → perfil → costas
SH[8] = ({ u, t }) => { common(t); const E = putT(T.enzo, [0, 0, 1.2], u * PI / 2 * 1.0); E.setPose(STAND); E.setFace({ eyes: 'lid', brows: 'neutral', mouth: 'line' });
  cam(ON, [0, 1.5, 3.6], [0, 1.35, 1.2], { fov: 30, ap: .0004 }); };

// reaproveitado pelos episódios (parte9.js em diante)
function setLight(v) { LIGHT = v; }
function setRim(v) { RIM = v; }
export { T, S, RM, ON, putT, putR, common, shadowUnder, ondaArms, breathSquare, tunnel, STAND, BREATH, GUARD, DUCK, PUNCH, WIND_G, SWING_G, HIT_G, SIT, mixP, seq, breath, EZ, NO, GZ, VESPA, lifeAlley, walkCarry, walkLite, runLite, S0V, setLight, setRim, makeToon };
