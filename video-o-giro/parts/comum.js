// O GIRO · base comum das Partes 2+: pátio rico, personagens novos (chefe, Kael), cenas de laboratório e efeitos de poder.
// Importado pelos arquivos parts/parteN.js. Usa o que main.js expõe em window.G.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, BBP, HANDS, SH, ANIME, scene, camera, ov,
  mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral, makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor,
  canvasTex, glowTex, gradientBg, woodTex, rng,
  makeHuman, pose, face, makeHand2D, palmPoint, paintedPlane,
  mixGrade, newSet, show, wp, put, cam, L3, proj, worldOf, stone, spiral, placeStone, SKIN,
  skyNight, sciBg, lights, plane, box, cyl, tree, flame,
  bigHand, grabHand, txt, label3d, line, arrow, circle, T0, wordT, v3, davi, monk, sitMonk, monkTip,
  FPS, frameNo, focusLines, speedStreaks, halftone, onoma, impact, decay, zoomPunch } = G;

const TAU = PI * 2;
const C = SETS.court;
// tempo (relativo ao plano) da palavra idx do plano id
const wt = (id, idx) => wordT(id, idx);

// =====================================================================
// PERSONAGENS NOVOS
// =====================================================================
CH.chefe = makeHuman({ strap: true, belt: 0x2a1a10, skin: 0xa8714a, shirt: 0x6a2420, sleeve: 0x6a2420, longSleeve: true, vest: 0x2a1c16,
  pants: 0x241c1a, shoes: 0x2a1a12, hair: 0x120e0c, beard: 0x1a120e, brow: 0x111, scarf: 0x3a1210, scale: [1.42, 1.22, 1.38] });
CH.kael = makeHuman({ hood: 0x15131c, scarf: 0x0e0c12, shirt: 0x1b1922, sleeve: 0x1b1922, longSleeve: true, pants: 0x121016, skin: 0x8a6a5a, brow: 0x111, hair: 0x0a0a0a });
CH.kael.tintFix = 0x14141c;   // silhueta contra a lua
scene.add(CH.chefe.g, CH.kael.g);
const chefHand = makeHand2D(0xa8714a, 0x6a2420); scene.add(chefHand); EXTRA.push(chefHand); HANDS.push(chefHand);

// =====================================================================
// TEXTURAS PINTADAS (objetos 2D detalhados)
// =====================================================================
const parchment = (g, w, h, seed = 3) => { const r = rng(seed);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f1dfb4'); gr.addColorStop(1, '#dcc08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() > .5 ? '120,80,30' : '255,245,215'},${r() * .08})`; g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 30, 0, 7); g.fill(); }
  const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .7); e.addColorStop(0, 'rgba(90,50,10,0)'); e.addColorStop(1, 'rgba(90,50,10,.45)'); g.fillStyle = e; g.fillRect(0, 0, w, h); };
const logSpiral = (g, cx, cy, R, turns = 3.2, rot = 0, arms = 1) => { for (let a = 0; a < arms; a++) { g.beginPath();
  for (let i = 0; i <= 220; i++) { const s = i / 220, ang = s * turns * TAU + rot + a * TAU / arms, rr = R * Math.exp((s - 1) * 2.2); i ? g.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr) : g.moveTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); } g.stroke(); } };
// pergaminho de diagramas do corpo (o Giro que cura)
const bodyScrollTex = canvasTex(700, 900, (g, w, h) => { parchment(g, w, h, 4);
  g.strokeStyle = 'rgba(70,40,15,.85)'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round';
  const fig = (cx, cy, s) => { g.beginPath(); g.arc(cx, cy - 150 * s, 40 * s, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - 108 * s); g.lineTo(cx, cy + 60 * s); g.moveTo(cx, cy - 80 * s); g.lineTo(cx - 90 * s, cy - 10 * s); g.moveTo(cx, cy - 80 * s); g.lineTo(cx + 90 * s, cy - 10 * s);
    g.moveTo(cx, cy + 60 * s); g.lineTo(cx - 55 * s, cy + 190 * s); g.moveTo(cx, cy + 60 * s); g.lineTo(cx + 55 * s, cy + 190 * s); g.stroke();
    g.strokeStyle = 'rgba(200,120,20,.9)'; g.lineWidth = 4; logSpiral(g, cx, cy - 30 * s, 60 * s, 2.4); [[-90, -10], [90, -10], [-55, 190], [55, 190]].forEach(([x, y]) => { g.beginPath(); g.arc(cx + x * s, cy + y * s, 12 * s, 0, 7); g.stroke(); });
    g.setLineDash([8, 10]); g.beginPath(); g.moveTo(cx - 90 * s, cy - 10 * s); g.quadraticCurveTo(cx, cy - 40 * s, cx + 90 * s, cy - 10 * s); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(70,40,15,.85)'; g.lineWidth = 6; };
  fig(w * .3, h * .45, 1.15); fig(w * .74, h * .52, .8);
  g.fillStyle = 'rgba(70,40,15,.7)'; for (let i = 0; i < 9; i++) g.fillRect(w * .1 + (i % 3) * 30, h * .8 + Math.floor(i / 3) * 26, 18, 12);
  g.strokeStyle = 'rgba(70,40,15,.6)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * .5, h * .78 + i * 22); g.lineTo(w * .9, h * .78 + i * 22); g.stroke(); }
  g.fillStyle = '#7a2a1a'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26); });
// pergaminho do Kael: espiral dourada e o nome
const kaelScrollTex = canvasTex(800, 900, (g, w, h) => { parchment(g, w, h, 9);
  g.save(); g.shadowColor = 'rgba(255,170,30,.9)'; g.shadowBlur = 18; g.strokeStyle = '#d99a1c'; g.lineWidth = 14; g.lineCap = 'round'; logSpiral(g, w / 2, h * .4, 280, 3.4, 0, 1); g.restore();
  g.strokeStyle = 'rgba(120,10,10,.75)'; g.lineWidth = 7; logSpiral(g, w / 2, h * .4, 280, 3.4, PI, 1);
  g.font = '900 150px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(40,10,5,.9)'; g.save(); g.translate(w / 2, h * .82); g.rotate(-.04); g.fillText('KAEL', 0, 0); g.restore();
  g.fillStyle = 'rgba(140,20,15,.85)'; g.beginPath(); g.arc(w * .82, h * .9, 40, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,220,180,.5)'; g.lineWidth = 4; logSpiral(g, w * .82, h * .9, 28, 2);
  g.fillStyle = '#5a1a12'; g.fillRect(0, 0, w, 28); g.fillRect(0, h - 28, w, 28); });
// concha espiralada
const shellTex = canvasTex(512, 512, (g, w, h) => { const cx = w * .5, cy = h * .5;
  for (let i = 60; i >= 0; i--) { const s = i / 60, a = s * 3.1 * TAU, rr = 220 * Math.exp((s - 1) * 2.4); const x = cx + Math.cos(a) * rr * .45, y = cy + Math.sin(a) * rr * .45;
    const k = .55 + s * .45; g.fillStyle = `rgb(${Math.round(240 * k)},${Math.round(196 * k)},${Math.round(150 * k)})`; g.beginPath(); g.arc(x, y, rr * .62, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,60,30,.35)'; g.lineWidth = 3; g.stroke(); }
  g.strokeStyle = 'rgba(255,250,235,.55)'; g.lineWidth = 6; g.beginPath(); g.arc(cx - 40, cy - 40, 150, PI * 1.05, PI * 1.5); g.stroke(); });
// girassol (sementes pelo ângulo de ouro)
function drawSunflower(g, cx, cy, R, nSeeds = 420, petals = true) {
  if (petals) for (let k = 0; k < 2; k++) for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + k * .09; g.save(); g.translate(cx, cy); g.rotate(a);
    const gr = g.createLinearGradient(R * .8, 0, R * 1.75, 0); gr.addColorStop(0, k ? '#f2a81c' : '#e08a10'); gr.addColorStop(1, k ? '#ffd23a' : '#f6b81e');
    g.fillStyle = gr; g.beginPath(); g.ellipse(R * 1.3, 0, R * .5, R * .13, 0, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = '#4a2a12'; g.beginPath(); g.arc(cx, cy, R * 1.0, 0, TAU); g.fill();
  const GA = PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nSeeds; i++) { const r = R * .96 * Math.sqrt(i / 420), a = i * GA; g.fillStyle = i % 2 ? '#2a170a' : '#6a4420'; g.beginPath(); g.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, R * .028, R * .02, a, 0, TAU); g.fill(); }
}
const sunflowerTex = canvasTex(512, 512, (g, w, h) => drawSunflower(g, w / 2, h / 2, 120));
// colher estabilizadora
const spoonTex = canvasTex(500, 1000, (g, w, h) => {
  g.lineJoin = 'round';
  const body = (x, y, ww, hh, r, c1, c2) => { const gr = g.createLinearGradient(x, 0, x + ww, 0); gr.addColorStop(0, c1); gr.addColorStop(.45, c2); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); g.strokeStyle = 'rgba(30,40,50,.35)'; g.lineWidth = 4; g.stroke(); };
  body(150, 470, 200, 480, 90, '#d7dde2', '#ffffff');
  g.fillStyle = '#3a8ad8'; g.beginPath(); g.roundRect(215, 560, 70, 110, 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(250, 600, 12, 0, 7); g.fill();
  g.fillStyle = '#9aa6b0'; for (let i = 0; i < 4; i++) g.fillRect(190, 760 + i * 30, 120, 10);
  body(205, 330, 90, 160, 30, '#aab4bc', '#e8eef2');
  g.fillStyle = '#c9ced2'; g.fillRect(238, 150, 24, 200);
  const gr = g.createRadialGradient(240, 100, 10, 250, 110, 120); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#b8c0c6'); g.fillStyle = gr; g.beginPath(); g.ellipse(250, 110, 95, 75, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(30,40,50,.35)'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#f2c94c'; g.beginPath(); g.ellipse(250, 105, 50, 30, 0, 0, TAU); g.fill(); });
// ouvido interno (canais semicirculares) — desenhado ao vivo na sobreposição
// marcas de cenário: hera
const ivyTex = canvasTex(512, 512, (g, w, h) => { const r = rng(44); g.strokeStyle = '#4a6a2a'; g.lineWidth = 5;
  for (let k = 0; k < 6; k++) { let x = r() * w, y = 0; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 12; i++) { x += (r() - .5) * 60; y += 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 260; i++) { const x = r() * w, y = Math.pow(r(), .7) * h; g.fillStyle = ['#3f6a2a', '#5a8a34', '#7aa848', '#2f5222'][i % 4]; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.beginPath(); g.ellipse(0, 0, 12 + r() * 8, 8 + r() * 5, 0, 0, TAU); g.fill(); g.restore(); } });
const herbTex = canvasTex(128, 256, (g, w, h) => { const r = rng(7); g.strokeStyle = '#6a4a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 40); g.stroke();
  for (let i = 0; i < 40; i++) { const a = (r() - .5) * 1.2, L = 100 + r() * 110; g.strokeStyle = ['#7a9a4a', '#a8b85a', '#5a7a3a', '#c9a24a'][i % 4]; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 40); g.lineTo(64 + Math.sin(a) * L * .4, 40 + Math.cos(a) * L); g.stroke(); }
  g.fillStyle = '#b8342c'; g.fillRect(48, 34, 32, 14); });

// =====================================================================
// PÁTIO MAIS RICO (só a Parte 2 carrega)
// =====================================================================
const R1 = rng(2024);
// toco de treino
C.stump = group(C, [1.6, 0, 1.5]);
{ const ring = canvasTex(256, 256, (g, w) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, w, w); for (let i = 12; i > 0; i--) { g.strokeStyle = `rgba(110,70,35,${.25 + (i % 2) * .2})`; g.lineWidth = 3; g.beginPath(); g.arc(w / 2 + Math.sin(i) * 3, w / 2, i * 10, 0, 7); g.stroke(); }
    g.strokeStyle = 'rgba(80,45,20,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w * .9, w * .62); g.stroke(); });
  const bark = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#6a4428'; g.fillRect(0, 0, w, h); const q = rng(3); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${q() > .5 ? '40,25,12' : '150,110,70'},.5)`; g.lineWidth = 2 + q() * 4; const x = q() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (q() - .5) * 20, h); g.stroke(); } });
  mesh(new THREE.CylinderGeometry(.34, .4, .42, 24), [toon(0xffffff, { map: bark }), toon(0xffffff, { map: ring }), toon(0xffffff, { map: ring })], { pos: [0, .21, 0], parent: C.stump, ol: true, olt: .01 });
  [0, 2.1, 4.2].forEach(a => cyl(.05, .11, .3, 0x5a3a22, { pos: [Math.cos(a) * .38, .08, Math.sin(a) * .38], rot: [Math.sin(a) * .9, 0, -Math.cos(a) * .9], parent: C.stump })); }
// tigela d'água sobre a mesa (superfície pintada ao vivo)
C.bowl = group(C, [-.3, .415, .3]);
const waterCv = document.createElement('canvas'); waterCv.width = waterCv.height = 512; const wctx = waterCv.getContext('2d');
const waterTex = new THREE.CanvasTexture(waterCv); waterTex.colorSpace = THREE.SRGBColorSpace;
{ const prof = [[0, 0], [.16, 0], [.2, .02], [.24, .09], [.26, .14], [.245, .145], [.22, .1], [.18, .04], [0, .035]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(prof, 40), toon(0xe7dccb, { side: THREE.DoubleSide }), { parent: C.bowl, ol: true, olt: .006 });
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.225 + i * .007, .004, 6, 40), basic(0x2f5a8a), { pos: [0, .1 + i * .012, 0], rot: [PI / 2, 0, 0], parent: C.bowl, shadow: false });
  C.water = mesh(new THREE.CircleGeometry(.225, 48), basic(0xffffff, { map: waterTex }), { pos: [0, .118, 0], rot: [-PI / 2, 0, 0], parent: C.bowl, shadow: false }); }
function drawWater(t, trem, spiralK) {
  const g = wctx, w = 512, c = w / 2; const gr = g.createRadialGradient(c - 60, c - 60, 20, c, c, c); gr.addColorStop(0, '#9fd6f2'); gr.addColorStop(1, '#2f7ab8'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  // ondas em espiral douradas que pulsam com o tremor
  for (let k = 0; k < 7; k++) { const ph = (t * .9 + k / 7) % 1, rr = 30 + ph * 230; g.save(); g.globalAlpha = (1 - ph) * .55; g.strokeStyle = '#e6f6ff'; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU; const r2 = rr + Math.sin(a * 9 + t * 18) * 9 * trem * (1 - ph); i ? g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2) : g.moveTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); } g.closePath(); g.stroke(); g.restore(); }
  if (spiralK > 0) { g.save(); g.globalAlpha = spiralK; g.shadowColor = '#ffb020'; g.shadowBlur = 24; g.strokeStyle = '#ffd34a'; g.lineWidth = 9; g.lineCap = 'round';
    for (let a = 0; a < 3; a++) { g.beginPath(); for (let i = 0; i <= 120; i++) { const s = i / 120, ang = s * 2.6 * TAU - t * 6 + a * TAU / 3, rr = 240 * Math.exp((s - 1) * 2.3) + Math.sin(s * 40 + t * 20) * 5 * trem; i ? g.lineTo(c + Math.cos(ang) * rr, c + Math.sin(ang) * rr) : g.moveTo(c + Math.cos(ang) * rr, c + Math.sin(ang) * rr); } g.stroke(); } g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(c - 90, c - 110, 70, 26, -.6, 0, TAU); g.fill();
  waterTex.needsUpdate = true;
}
// caminho de pedras até o poço, lenha, potes, ervas penduradas, hera, portão, sinos de vento
{ for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(-.8, -4.4, t) + Math.sin(i * 1.7) * .15, z = lerp(1.4, 2.4, t) + Math.cos(i) * .12;
    cyl(.22 + R1() * .06, .24 + R1() * .06, .04, 0x9c958a, { pos: [x, .02, z], parent: C, ol: true, olt: .006 }, 9); }
  const wood = group(C, [-6.2, 0, -1.6]); for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - row; i++) {
    const m = cyl(.09, .09, 1.1, 0x8a5a32, { pos: [0, .1 + row * .17, (i - (5 - row) / 2) * .19], rot: [0, 0, PI / 2], parent: wood }, 10);
    mesh(new THREE.CircleGeometry(.085, 12), toon(0xd4a46a), { pos: [.551, .1 + row * .17, (i - (5 - row) / 2) * .19], rot: [0, PI / 2, 0], parent: wood, shadow: false }); }
  box(.06, .9, .06, 0x4a2c18, { pos: [0, .45, -.65], parent: wood }); box(.06, .9, .06, 0x4a2c18, { pos: [0, .45, .65], parent: wood });
  const pots = group(C, [-6.15, 0, .4]); [[0, 0, .26, .5, 0xb8643a], [.1, .5, .18, .36, 0x9a4a2a], [-.05, .95, .14, .3, 0xc87a4a]].forEach(([x, z, r, h, c], i) => {
    const pr = [[0, 0], [r * .7, 0], [r, h * .35], [r * .85, h * .8], [r * .55, h * .92], [r * .6, h]].map(([a, b]) => new THREE.Vector2(a, b));
    mesh(new THREE.LatheGeometry(pr, 20), toon(c), { pos: [x, 0, z], parent: pots, ol: true, olt: .008 });
    mesh(new THREE.TorusGeometry(r * .92, .008, 4, 24), basic(0xf0d8a0), { pos: [x, h * .55, z], rot: [PI / 2, 0, 0], parent: pots, shadow: false }); });
  for (let i = 0; i < 7; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: herbTex, alphaTest: .4 })); sp.center.set(.5, 1); sp.scale.set(.22, .44, 1); sp.position.set(-6.0 + i * .5, 2.75, -4.18); C.add(sp); }
  cyl(.02, .02, 3.6, 0x5a3a22, { pos: [-4.5, 2.78, -4.18], rot: [0, 0, PI / 2], parent: C });
  [[-7.5, 0], [4.8, 0], [7.0, 0]].forEach(([x]) => mesh(new THREE.PlaneGeometry(2.6, 2.4), toon(0xffffff, { map: ivyTex, transparent: true, alphaTest: .3 }), { pos: [x, 2.1, -4.27], parent: C, shadow: false }));
  // portão de madeira no muro do fundo (abre no plano 20)
  C.gate = group(C, [-5.6, 0, -4.28]);
  box(2.0, .25, .5, 0x3a2f2a, { pos: [0, 2.75, .05], parent: C.gate, ol: true, olt: .01 }); [-.98, .98].forEach(x => box(.18, 2.7, .3, 0x5a3a22, { pos: [x, 1.35, .05], parent: C.gate, ol: true, olt: .01 }));
  mesh(new THREE.PlaneGeometry(1.8, 2.5), basic(0x0c0e18), { pos: [0, 1.25, -.02], parent: C.gate, shadow: false });
  const doorT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#6a3e22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(0,0,0,${.12 + (i % 2) * .06})`; g.fillRect(i * w / 4, 0, 4, h); }
    g.fillStyle = '#2a1a10'; [80, 420].forEach(y => g.fillRect(0, y, w, 26)); g.fillStyle = '#c9a24a'; [80, 420].forEach(y => { for (let x = 20; x < w; x += 54) { g.beginPath(); g.arc(x, y + 13, 7, 0, 7); g.fill(); } }); });
  C.doors = [-1, 1].map(sd => { const hg = group(C.gate, [sd * .9, 0, .02]); mesh(new THREE.PlaneGeometry(.9, 2.5), toon(0xffffff, { map: doorT, side: THREE.DoubleSide }), { pos: [-sd * .45, 1.25, 0], parent: hg }); return hg; });
  // sinos de vento sob o beiral
  C.chimes = [-3.8, 3.2].map(x => { const g = group(C, [x, 3.15, -3.75]); for (let i = 0; i < 5; i++) { const b = group(g, [(i - 2) * .05, 0, 0]); cyl(.003, .003, .2 + i * .03, basic(0x2a1a10), { pos: [0, -.1 - i * .015, 0], parent: b, shadow: false }); cyl(.012, .012, .12, toon(0xd9b25a), { pos: [0, -.26 - i * .03, 0], parent: b }); b.ph = i; } return g; });
  // flores nos canteiros
  for (let i = 0; i < 40; i++) { const x = (R1() > .5 ? 1 : -1) * (5.7 + R1() * .5), z = -3.6 + R1() * 7.6; mesh(new THREE.SphereGeometry(.04, 6, 4), basic([0xf6e05a, 0xf08ab0, 0xffffff, 0xb08af0][i % 4]), { pos: [x, .14 + R1() * .1, z], parent: C, shadow: false }); }
  // folhas caídas no chão
  const leafT = canvasTex(64, 64, (g) => { g.fillStyle = '#c87a2a'; g.beginPath(); g.ellipse(32, 32, 26, 12, .5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,40,10,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 44); g.lineTo(54, 20); g.stroke(); });
  for (let i = 0; i < 50; i++) mesh(new THREE.PlaneGeometry(.12, .12), basic(0xffffff, { map: leafT, transparent: true, alphaTest: .3, color: [0xffffff, 0xffd090, 0xd0ff90][i % 3] }), { pos: [-5.5 + R1() * 11, .014, -3.5 + R1() * 7], rot: [-PI / 2, 0, R1() * TAU], parent: C, shadow: false });
}
// céu noturno do pátio: lua, estrelas, vaga-lumes; dia: pássaros e raios de luz (sobreposição)
C.moonG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff1cf, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); C.moonG.scale.setScalar(16); C.moonG.position.set(-2, 11, -34); C.add(C.moonG);
C.moonD = mesh(new THREE.CircleGeometry(2.3, 40), basic(0xfff6e2), { pos: [-2, 11, -33.9], parent: C, shadow: false });
{ const craterT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill(); const q = rng(5); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(200,180,150,.35)'; g.beginPath(); g.arc(40 + q() * 176, 40 + q() * 176, 8 + q() * 22, 0, 7); g.fill(); } });
  C.moonD.material.map = craterT; C.moonD.material.transparent = true; C.moonD.material.needsUpdate = true; }
C.stars = makeParticles({ n: 260, size: .3, color: 0xffffff, box: [90, 30, 2], vel: [0, 0, 0], opacity: .85, add: true, seed: 66 }); C.add(C.stars);
C.flies = makeParticles({ n: 70, size: .06, color: 0xffe27a, box: [12, 2.4, 9], vel: [.05, .05, 0], wob: .6, opacity: 1, add: true, seed: 71 }); C.add(C.flies);
{ const prev = C.onShow; C.onShow = (o) => { prev(o); const n = !!o.night;
    C.moonG.visible = C.moonD.visible = C.stars.visible = C.flies.visible = n; if (n) { C.stars.update(0, [0, 16, -36]); C.flies.update(FR.t, [0, 1.3, 0]); }
    if (o.moonAt) { C.moonG.position.set(...o.moonAt); C.moonD.position.set(o.moonAt[0], o.moonAt[1], o.moonAt[2] + .1); } else { C.moonG.position.set(-2, 11, -34); C.moonD.position.set(-2, 11, -33.9); }
    C.chimes.forEach((g, k) => g.children.forEach(b => b.rotation.z = Math.sin(FR.t * 2.2 + b.ph + k) * .12));
    C.doors.forEach((d, i) => d.rotation.y = (i ? -1 : 1) * (o.gateOpen ?? 0) * 1.6);
    if (!n) FR.rays = true; }; }
// objetos pintados do pátio
C.bodyScroll = paintedPlane(C, .62, .8, bodyScrollTex, [0, 0, 0], { basic: false });
C.kaelScroll = paintedPlane(C, .7, .79, kaelScrollTex, [0, 0, 0], { basic: false });
C.shell = paintedPlane(C, .3, .3, shellTex, [0, 0, 0], { basic: false, alpha: true });
C.sunflower = paintedPlane(C, .5, .5, sunflowerTex, [0, 0, 0], { basic: false, alpha: true });
const PAINTED = [C.bodyScroll, C.kaelScroll, C.shell, C.sunflower];
PAINTED.forEach(m => { m.visible = false; EXTRA.push(m); });
// segunda pedra (o Davi pega a pedra no chão) e três pedras do Kael
const kStones = [0, 1, 2].map(() => { const s = makeStone(.05); scene.add(s); EXTRA.push(s); return s; });
const kSpirals = [0, 1, 2].map(() => { const s = makeSpiral(.12, 2.2, .004); s.children.forEach(m => { if (m.material?.color) m.material.color.set(0xff5a3a); }); scene.add(s); EXTRA.push(s); return s; });
const groundStone = makeStone(.055); scene.add(groundStone); EXTRA.push(groundStone);

// =====================================================================
// LABORATÓRIO (cenas científicas novas)
// =====================================================================
const L = newSet('lab2', [1300, 0, 0], sciBg);
lights(L, { hemi: [0xcfefff, 0x203040, .7], dir: [0xffffff, .7], dpos: [3, 6, 8], box: 6 });
{ const halo = (p, sc, c = 0xb48cff, op = .3) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); g.scale.setScalar(sc); g.position.set(...p); return g; };
  // bumerangue 3D
  const sh = new THREE.Shape(); sh.moveTo(-1.0, .55); sh.quadraticCurveTo(-.55, .2, 0, .05); sh.quadraticCurveTo(.55, .2, 1.0, .55); sh.quadraticCurveTo(1.12, .42, 1.0, .32);
  sh.quadraticCurveTo(.5, -.02, 0, -.28); sh.quadraticCurveTo(-.5, -.02, -1.0, .32); sh.quadraticCurveTo(-1.12, .42, -1.0, .55);
  const bTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c98a4a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(110,60,25,${.2 + (i % 3) * .1})`; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 9); g.bezierCurveTo(w * .3, i * 9 + 20, w * .7, i * 9 - 20, w, i * 9); g.stroke(); }
    g.fillStyle = '#e8463a'; [.18, .82].forEach(x => { g.fillRect(x * w - 18, 0, 36, h); }); g.fillStyle = '#2f6fb3'; [.18, .82].forEach(x => g.fillRect(x * w - 6, 0, 12, h)); });
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 24 });
  geo.computeBoundingBox(); const bb = geo.boundingBox; const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
  L.boom = group(L, [0, 0, 0]); L.boomMesh = mesh(geo, toon(0xffffff, { map: bTex }), { pos: [0, 0, -.05], parent: L.boom, ol: true, olt: .02 });
  L.boomMesh.geometry.translate(0, -.12, 0); L.add(halo([0, 0, -2], 7));
  // cérebro com trilhas (no plano 18 usa o cérebro da Parte 1, aqui ficam halos extras)
  L.spoon = paintedPlane(L, 1.5, 3.0, spoonTex, [40, 0, 0], { basic: false });
  L.add(halo([40, 0, -1.5], 6, 0x70c0ff, .25));
  L.sub = [L.boom, L.spoon];
  L.onShow = (o) => L.sub.forEach(x => x.visible = (o.sub ?? []).includes(x));
}

// =====================================================================
// EFEITOS DE PODER (sobreposição) — o Giro que cura (dourado) e o que machuca (vermelho)
// =====================================================================
const GOLD = ['#fff3b0', '#ffd34a', '#ff9a1a'], RED = ['#ffd0c0', '#ff4a3a', '#8a0a1a'];
function glowStroke(draw, col, w, blur = 22, a = 1) { ov.save(); ov.globalAlpha = a; ov.lineCap = ov.lineJoin = 'round';
  ov.shadowColor = col[2]; ov.shadowBlur = blur; ov.strokeStyle = col[2]; ov.lineWidth = w * 2.2; ov.globalAlpha = a * .35; ov.beginPath(); draw(); ov.stroke();
  ov.globalAlpha = a; ov.shadowColor = col[1]; ov.shadowBlur = blur * .6; ov.strokeStyle = col[1]; ov.lineWidth = w; ov.beginPath(); draw(); ov.stroke();
  ov.shadowBlur = 0; ov.strokeStyle = col[0]; ov.lineWidth = Math.max(1.5, w * .35); ov.beginPath(); draw(); ov.stroke(); ov.restore(); }
// espiral áurea viva: braços que giram, com faíscas na ponta
function spiralFX(x, y, R, rot, a = 1, { arms = 3, turns = 2.4, col = GOLD, w = 7, sy = 1, sparks = true } = {}) {
  if (a <= 0) return;
  for (let k = 0; k < arms; k++) glowStroke(() => { for (let i = 0; i <= 90; i++) { const s = i / 90, ang = s * turns * TAU + rot + k * TAU / arms, rr = R * Math.exp((s - 1) * 2.2); const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * sy; i ? ov.lineTo(px, py) : ov.moveTo(px, py); } }, col, w * (.6 + .4 * Math.sin(FR.t * 9 + k)), 24, a);
  if (sparks) sparkBurst(x, y, R * 1.1, 14, a * .9, col, 99);
}
// partículas que orbitam e sobem (deterministas por quadro)
function sparkBurst(x, y, R, n, a, col = GOLD, seed = 1) { const r = rng(seed * 31 + frameNo(FR.t)); ov.save(); ov.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ang = r() * TAU + FR.t * 3, rr = R * (.3 + r() * .9), s = 2 + r() * 5; ov.globalAlpha = a * (.4 + r() * .6); ov.fillStyle = col[r() > .5 ? 0 : 1];
    ov.beginPath(); ov.arc(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr - r() * 20, s, 0, TAU); ov.fill(); } ov.restore(); }
// onda de choque em espiral (anéis que se expandem torcidos)
function spiralWave(x, y, k, a = 1, { col = GOLD, R = 520, sy = .5, rings = 3 } = {}) {
  if (k <= 0 || k >= 1 || a <= 0) return;
  for (let j = 0; j < rings; j++) { const q = clamp(k * 1.25 - j * .12); if (q <= 0 || q >= 1) continue; const rr = 30 + easeOut(q) * R;
    glowStroke(() => { for (let i = 0; i <= 80; i++) { const ang = i / 80 * TAU, wob = 1 + Math.sin(ang * 3 + q * 10) * .08; const px = x + Math.cos(ang + q * 2) * rr * wob, py = y + Math.sin(ang + q * 2) * rr * wob * sy; i ? ov.lineTo(px, py) : ov.moveTo(px, py); } }, col, 10 * (1 - q) + 2, 26, a * (1 - q)); }
}
// rastro afunilado de luz atrás de um objeto (lista de pontos em tela)
function trailFX(pts, a = 1, col = GOLD, w = 16) { if (pts.length < 2 || a <= 0) return;
  ov.save(); ov.lineCap = 'round'; ov.globalCompositeOperation = 'lighter';
  for (let i = 1; i < pts.length; i++) { const k = i / (pts.length - 1); ov.globalAlpha = a * k * .9; ov.strokeStyle = k > .7 ? col[0] : col[1]; ov.shadowColor = col[2]; ov.shadowBlur = 18; ov.lineWidth = 2 + w * k;
    ov.beginPath(); ov.moveTo(...pts[i - 1]); ov.lineTo(...pts[i]); ov.stroke(); }
  ov.restore(); const e = pts[pts.length - 1]; sparkBurst(e[0], e[1], 40, 8, a, col, 7); }
// aura no corpo de um personagem (contorno brilhante pulsando + fiapos subindo)
function auraFX(Hm, a = 1, col = GOLD) { if (a <= 0) return; const p0 = proj(worldOf(Hm.hips).toArray()), p1 = proj(worldOf(Hm.head).toArray());
  const cx = (p0[0] + p1[0]) / 2, cy = (p0[1] + p1[1]) / 2, hh = Math.abs(p0[1] - p1[1]) * 1.9 + 40;
  ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(cx, cy, 10, cx, cy, hh * .7); g.addColorStop(0, `rgba(255,200,80,${.22 * a})`); g.addColorStop(1, 'rgba(255,160,40,0)');
  if (col === RED) { g.addColorStop(0, `rgba(255,60,40,${.25 * a})`); }
  ov.fillStyle = g; ov.fillRect(cx - hh, cy - hh, hh * 2, hh * 2); ov.restore();
  const r = rng(frameNo(FR.t) + 5); for (let i = 0; i < 10; i++) { const x = cx + (r() - .5) * hh * .6, y0 = cy + hh * .4 - ((FR.t * 300 + i * 97) % (hh * .9)); glowStroke(() => { ov.moveTo(x, y0); ov.quadraticCurveTo(x + 18 * Math.sin(FR.t * 6 + i), y0 - 40, x, y0 - 80); }, col, 3, 12, a * .6); }
}
// raios de luz do sol (cenas diurnas do pátio)
function godRays(a = .5) { ov.save(); ov.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const x0 = -200 + i * 170 + Math.sin(FR.t * .4 + i) * 30, w0 = 60 + (i % 3) * 50; const g = ov.createLinearGradient(x0, 0, x0 + 600, H);
    g.addColorStop(0, `rgba(255,220,150,${a * (.10 + (i % 2) * .05)})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ov.fillStyle = g;
    ov.beginPath(); ov.moveTo(x0, -10); ov.lineTo(x0 + w0, -10); ov.lineTo(x0 + w0 + 900, H); ov.lineTo(x0 + 900, H); ov.closePath(); ov.fill(); }
  ov.restore(); }
function birds(a = 1) { ov.save(); ov.strokeStyle = `rgba(40,30,30,${.55 * a})`; ov.lineWidth = 4; ov.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const x = ((FR.t * 60 + i * 230) % (W + 300)) - 150, y = 180 + i * 34 + Math.sin(FR.t * 2 + i) * 10, f = Math.sin(FR.t * 10 + i * 2) * 10;
    ov.beginPath(); ov.moveTo(x - 18, y - f); ov.quadraticCurveTo(x - 8, y - 6, x, y); ov.quadraticCurveTo(x + 8, y - 6, x + 18, y - f); ov.stroke(); } ov.restore(); }
// "olhos em espiral" (tontura)
function dizzyEyes(Hm, a = 1) { const p = proj(worldOf(Hm.head).toArray()); const s = Math.abs(proj(worldOf(Hm.hips).toArray())[1] - p[1]) / 9;
  [-1, 1].forEach(sd => { ov.save(); ov.globalAlpha = a; ov.strokeStyle = '#2a1a10'; ov.lineWidth = Math.max(2, s * .25); ov.beginPath();
    for (let i = 0; i <= 50; i++) { const ang = i / 50 * 3 * TAU + FR.t * 14 * sd, rr = s * i / 50; i ? ov.lineTo(p[0] + sd * s * 1.1 + Math.cos(ang) * rr, p[1] + Math.sin(ang) * rr) : ov.moveTo(p[0] + sd * s * 1.1, p[1]); } ov.stroke(); ov.restore(); });
  for (let i = 0; i < 3; i++) { const ang = FR.t * 5 + i * TAU / 3; txt('★', p[0] + Math.cos(ang) * s * 3, p[1] - s * 3 + Math.sin(ang) * s, { size: Math.max(20, s * 1.6), color: '#ffd34a', stroke: 4, a }); } }
// curva de Bézier quadrática em 3D
const bez = (A, Cc, B) => (t) => A.clone().multiplyScalar((1 - t) ** 2).add(Cc.clone().multiplyScalar(2 * t * (1 - t))).add(B.clone().multiplyScalar(t * t));
const trailOf = (P, q, len = .3, n = 22) => { const pts = []; for (let i = 0; i <= n; i++) { const t = q - len + len * i / n; if (t < 0) continue; pts.push(proj(P(t).toArray())); } return pts; };
const cw = (p) => v3(wp('court', p));
const hideStone = () => { stone.visible = false; spiral.visible = false; };

window.POSTFX = ({ id }) => { if (FR.rays && FR.grade !== GR.night) FR.ov.unshift(() => { godRays(.55); birds(); }); };

function closeHand(u, trem = 0, o = {}) {
  bigHand.visible = true; bigHand.scale.setScalar(1); bigHand.position.set(...wp('court', [0, 1.1, 1.2]));
  bigHand.rotation.set(-.35 + tremor(u, .06 * trem, 1), .3 + tremor(u, .05 * trem, 2), tremor(u, .07 * trem, 3));
  cam('court', o.pos ?? [1.0, 3.1, 4.3], [0, 1.12, 1.0], { fov: o.fov ?? 34, ap: .002 }); scene.updateMatrixWorld(true);
  return () => palmPoint(bigHand, camera);
}
const rot2cam = (m) => { m.getWorldPosition(G.V ||= new THREE.Vector3()); m.rotation.y = Math.atan2(camera.position.x - G.V.x, camera.position.z - G.V.z); };
const throwPose = (u, t0) => { const wind = sm(t0 - .7, t0 - .15, u), thr = sm(t0 - .15, t0 + .08, u);
  return { rsh: [lerp(-.3, -2.8, wind) + thr * 2.4, 0, -.2], rel: [-.4, 0, 0], lsh: [-.6, 0, .4], spine: [0, thr * -.5 + wind * .2, 0], lhip: [-.2 * thr, 0, 0], rkn: [.3 * thr, 0, 0] }; };

// =====================================================================
// GIRO 2.0 — efeitos de rotação (originais): bola de bronze com sigilo em espiral áurea, anéis de rotação dourados,
// marcas de vibração, rastro em VÓRTICE luminoso (abre no lançamento e afina até a bola) e impacto com TORÇÃO.
// Tudo desenhado em duas passadas: camada de brilho (desfocada, aditiva) + traço nítido por cima.
// =====================================================================
const BRONZE = ['#fffbe8', '#ffd25a', '#ff7a18'], CRIMSON = ['#fff0e8', '#ff5a3a', '#b0101a'];
let GLW = null;
function glow(draw, blur = 14, a = 1, hole = null) { // desenha numa camada à parte e cola desfocada com 'lighter'
  const c = ov.canvas; if (!GLW || GLW.width !== c.width) { GLW = document.createElement('canvas'); GLW.width = c.width; GLW.height = c.height; }
  const g = GLW.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, GLW.width, GLW.height); g.setTransform(ov.getTransform()); g.lineCap = g.lineJoin = 'round';
  draw(g); if (hole) { g.globalCompositeOperation = 'destination-out'; const hg = g.createRadialGradient(hole[0], hole[1], hole[2] * .7, hole[0], hole[1], hole[2] * 1.15); hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hg; g.beginPath(); g.arc(hole[0], hole[1], hole[2] * 1.15, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; } ov.save(); ov.setTransform(1, 0, 0, 1, 0, 0); ov.globalCompositeOperation = 'lighter'; ov.globalAlpha = a;
  ov.filter = `blur(${blur * c.width / W}px)`; ov.drawImage(GLW, 0, 0); ov.filter = 'none'; ov.globalAlpha = a * .8; ov.drawImage(GLW, 0, 0); ov.restore(); }
const rgbaH = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
// anéis de rotação: elipses que nascem na bola e se abrem ao longo do eixo, metade de trás mais fraca
function spinRings(x, y, R, a = 1, { axis = -.5, n = 6, speed = 2.6, col = BRONZE } = {}) {
  if (a <= 0 || R < 2) return;
  const rings = (g, core) => { g.save(); g.translate(x, y); g.rotate(axis);
    for (let i = 0; i < n; i++) { const ph = (FR.t * speed + i / n) % 1, rr = R * (1.1 + ph * .9), al = a * Math.sin(ph * PI) * (core ? 1 : .9), off = (ph - .5) * R * 1.1;
      g.strokeStyle = rgbaH(core ? (i % 2 ? col[0] : col[1]) : col[2], al); g.lineWidth = Math.max(1.2, R * (core ? .055 : .16) * (1 - ph * .5));
      g.beginPath(); g.ellipse(off, 0, rr * .26, rr, 0, -PI * .46, PI * .46); g.stroke();
      g.globalAlpha = .4; g.beginPath(); g.ellipse(off, 0, rr * .26, rr, 0, PI * .58, PI * 1.42); g.stroke(); g.globalAlpha = 1; }
    g.restore(); };
  glow(g => rings(g, false), 10, 1, [x, y, R]); rings(ov, true);
  // riscos de velocidade colados na borda (giro)
  ov.save(); ov.strokeStyle = rgbaH(col[0], a * .8); ov.lineCap = 'round'; ov.lineWidth = Math.max(1, R * .06);
  for (let i = 0; i < 7; i++) { const a0 = FR.t * 16 + i * .9; ov.beginPath(); ov.arc(x, y, R * 1.04, a0, a0 + .45); ov.stroke(); } ov.restore(); }
// sigilo: espiral áurea luminosa girando por cima da bola (o giro "visível")
function spinSigil(x, y, R, a = 1, col = BRONZE) {
  if (a <= 0) return; const draw = (g, w, c) => { g.strokeStyle = c; g.lineWidth = w; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 70; i++) { const s = i / 70, an = s * 2.6 * TAU - FR.t * 11 + k * PI, rr = R * .95 * Math.exp((s - 1) * 2.4); const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } };
  glow(g => draw(g, R * .22, rgbaH(col[2], a)), 8); ov.save(); ov.globalAlpha = a * .9; draw(ov, Math.max(1, R * .06), col[0]); ov.restore(); }
// marcas de vibração: traços curtos empilhados que tremem em volta
function vibMarks(x, y, R, a = 1, n = 4, col = '200,170,255') {
  if (a <= 0) return; const r = rng(frameNo(FR.t) + 41); ov.save(); ov.strokeStyle = `rgba(${col},${a})`; ov.lineCap = 'round'; ov.lineWidth = Math.max(2, R * .08);
  for (let k = 0; k < n; k++) { const an = -PI * .9 + k * (PI * 1.8 / Math.max(1, n - 1)) + (r() - .5) * .08, cx = x + Math.cos(an) * R * 2.1, cy = y + Math.sin(an) * R * 2.1;
    for (let j = 0; j < 3; j++) { const ox = cx + Math.cos(an + PI / 2) * (j - 1) * R * .22, oy = cy + Math.sin(an + PI / 2) * (j - 1) * R * .22 + (r() - .5) * R * .06;
      ov.beginPath(); ov.moveTo(ox - Math.cos(an) * R * .18, oy - Math.sin(an) * R * .18); ov.quadraticCurveTo(ox + Math.sin(an) * R * .07, oy - Math.cos(an) * R * .07, ox + Math.cos(an) * R * .18, oy + Math.sin(an) * R * .18); ov.stroke(); } }
  ov.restore(); }
// poeira dourada espiralando para dentro da bola (acúmulo de giro)
function swirlDust(x, y, R, a = 1, col = BRONZE, n = 26) {
  if (a <= 0) return; ov.save(); ov.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ph = (FR.t * .9 + i / n) % 1, rr = R * (4.2 - ph * 3.2), an = i * 2.39996 + ph * 5.5, px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * .8;
    ov.globalAlpha = a * Math.sin(ph * PI) * .9; ov.fillStyle = i % 3 ? col[1] : col[0]; ov.beginPath(); ov.arc(px, py, Math.max(1.2, R * .07 * (1.2 - ph)), 0, TAU); ov.fill(); }
  ov.restore(); }
// rastro em vórtice: pts em tela, do lançamento até a bola
function vortexTrail(pts, a = 1, { R0 = 80, turns = 3.2, col = BRONZE, spin = 9, holeR = 0 } = {}) {
  if (pts.length < 2 || a <= 0) return; const N = 110, P = (q) => { const f = q * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; };
  const pt = (q, ph) => { const [px, py] = P(q), [nx, ny] = P(Math.min(1, q + .01)); let dx = nx - px, dy = ny - py; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const an = q * turns * TAU - FR.t * spin + ph, rad = R0 * (1 - q * .85); return [px - dy * Math.cos(an) * rad + dx * Math.sin(an) * rad * .95, py + dx * Math.cos(an) * rad + dy * Math.sin(an) * rad * .95]; };
  const band = (g, ph, wk, c, al) => { for (let i = 0; i < N; i++) { const q0 = i / N, A = pt(q0, ph), B = pt((i + 1) / N, ph); g.globalAlpha = al * (.15 + .85 * q0) ; g.strokeStyle = c; g.lineWidth = R0 * .42 * wk * (1 - q0 * .6) + 2; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); } g.globalAlpha = 1; };
  const e = pts[pts.length - 1]; glow(g => { band(g, 0, 1.6, col[2], a); band(g, 1.2, 1.1, col[2], a * .7); }, 16, 1, holeR ? [e[0], e[1], holeR] : null);
  ov.save(); ov.lineCap = 'round'; band(ov, 0, .75, col[1], a); band(ov, 0, .3, col[0], a); band(ov, 1.2, .45, col[1], a * .8); band(ov, 1.2, .16, col[0], a * .8); ov.restore();
  // centelhas soltas ao longo do vórtice
  const r = rng(frameNo(FR.t) + 9); ov.save(); ov.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const q = r(), [px, py] = pt(q, r() * 6); ov.globalAlpha = a * q * (.5 + r() * .5); ov.fillStyle = col[0]; ov.beginPath(); ov.arc(px + (r() - .5) * 20, py + (r() - .5) * 20, 1.5 + r() * 3.5, 0, TAU); ov.fill(); } ov.restore(); }
// impacto com torção: clarão, anéis torcidos dourados que se abrem, estilhaços e respingos
function torsionHit(x, y, k, a = 1, { R = 460, col = BRONZE, drops = true } = {}) {
  if (k <= 0 || k >= 1 || a <= 0) return;
  if (k < .15) { ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(x, y, 5, x, y, R * .6); g.addColorStop(0, `rgba(255,255,240,${a * (1 - k / .15)})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ov.fillStyle = g; ov.fillRect(x - R, y - R, R * 2, R * 2); ov.restore(); }
  const rings = (g, core) => { for (let j = 0; j < 5; j++) { const q = clamp(k * 1.4 - j * .1); if (q <= 0 || q >= 1) continue; const rr = 40 + easeOut(q) * R;
    g.strokeStyle = rgbaH(core ? col[j % 2] : col[2], a * (1 - q)); g.lineWidth = (core ? 4 : 16) * (1 - q) + 1.5; g.beginPath();
    for (let i = 0; i <= 96; i++) { const an = i / 96 * TAU, tw = an + q * 3.2 + j * .55, wob = 1 + Math.sin(an * 4 - q * 12) * .12 * q; const px = x + Math.cos(tw) * rr * wob, py = y + Math.sin(tw) * rr * wob * .78; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } };
  glow(g => rings(g, false), 14); rings(ov, true);
  const r = rng(77); ov.save(); ov.lineCap = 'round'; ov.strokeStyle = rgbaH(col[0], a * (1 - k));
  for (let i = 0; i < 26; i++) { const an = r() * TAU, d0 = 30 + k * R * .6, d1 = d0 + 70 + r() * 160 * (1 - k); ov.lineWidth = 2 + r() * 6 * (1 - k); ov.beginPath(); ov.moveTo(x + Math.cos(an) * d0, y + Math.sin(an) * d0); ov.lineTo(x + Math.cos(an + .12) * d1, y + Math.sin(an + .12) * d1); ov.stroke(); }
  if (drops) { ov.fillStyle = `rgba(150,25,20,${a * (1 - k * .6)})`; for (let i = 0; i < 14; i++) { const an = r() * TAU, d = 40 + k * (220 + r() * 220); ov.beginPath(); ov.arc(x + Math.cos(an) * d, y + Math.sin(an) * d * .8 + k * k * 260, 4 + r() * 7, 0, TAU); ov.fill(); } }
  ov.restore(); }
// espiral orbital: braços luminosos que nascem rente à borda da bola e se abrem para fora (nunca cobrem a bola)
function orbitSpiral(x, y, R, a = 1, col = BRONZE, axis = -.5) {
  if (a <= 0) return; const draw = (g, w, c, al) => { g.strokeStyle = c; g.globalAlpha = al; for (let k = 0; k < 2; k++) { g.lineWidth = w; g.beginPath();
      for (let i = 0; i <= 60; i++) { const s = i / 60, an = s * 1.5 * TAU - FR.t * 9 + k * PI, rr = R * (1.25 + s * 1.6); const px = Math.cos(an) * rr, py = Math.sin(an) * rr * .62;
        const X = x + px * Math.cos(axis) - py * Math.sin(axis), Y = y + px * Math.sin(axis) + py * Math.cos(axis); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } g.globalAlpha = 1; };
  glow(g => { g.save(); g.beginPath(); g.rect(x - R * 6, y - R * 6, R * 12, R * 12); g.arc(x, y, R * 1.05, 0, TAU, true); g.clip('evenodd'); draw(g, R * .16, col[2], a); g.restore(); }, 10, .85, [x, y, R]);
  ov.save(); ov.beginPath(); ov.rect(x - R * 6, y - R * 6, R * 12, R * 12); ov.arc(x, y, R * 1.05, 0, TAU, true); ov.clip('evenodd'); ov.lineCap = 'round'; draw(ov, Math.max(1.2, R * .06), col[1], a * .9); draw(ov, Math.max(1, R * .024), col[0], a); ov.restore(); }
// a bola GIRANDO: faixas claras que correm pela superfície (recortadas dentro da bola) + brilho especular fixo
function ballSpin(x, y, R, a = 1, axis = -.5, speed = 18) {
  if (a <= 0 || R < 4) return; ov.save(); ov.beginPath(); ov.arc(x, y, R * .97, 0, TAU); ov.clip(); ov.translate(x, y); ov.rotate(axis);
  for (let i = 0; i < 4; i++) { const ph = ((FR.t * speed / TAU + i / 4) % 1), xx = Math.cos(ph * PI) * R; const al = a * .5 * Math.sin(ph * PI);
    ov.strokeStyle = `rgba(255,236,190,${al})`; ov.lineWidth = Math.max(1, R * .07); ov.beginPath(); ov.ellipse(0, 0, Math.abs(xx), R, 0, -PI / 2, PI / 2, xx < 0); ov.stroke();
    ov.strokeStyle = `rgba(60,25,8,${al * .8})`; ov.lineWidth = Math.max(1, R * .04); ov.beginPath(); ov.ellipse(0, 0, Math.abs(xx) * .8, R, 0, -PI / 2, PI / 2, xx < 0); ov.stroke(); }
  ov.restore(); ov.save(); ov.fillStyle = `rgba(255,252,235,${a * .75})`; ov.beginPath(); ov.ellipse(x - R * .35, y - R * .42, R * .2, R * .1, -.6, 0, TAU); ov.fill(); ov.restore(); }
// pacote: bola girando forte — tudo EM VOLTA da bola; a bola continua à vista, girando
function spinBallFX(x, y, R, a = 1, opt = {}) { if (a <= 0) return; const col = opt.col ?? BRONZE, ax = opt.axis ?? -.5;
  ov.save(); ov.beginPath(); ov.rect(x - R * 4, y - R * 4, R * 8, R * 8); ov.arc(x, y, R * 1.02, 0, TAU, true); ov.clip('evenodd'); ov.globalCompositeOperation = 'lighter';
  const g = ov.createRadialGradient(x, y, R, x, y, R * 3.4); g.addColorStop(0, rgbaH(col[1], .4 * a)); g.addColorStop(1, rgbaH(col[2], 0)); ov.fillStyle = g; ov.fillRect(x - R * 3.4, y - R * 3.4, R * 6.8, R * 6.8); ov.restore();
  ballSpin(x, y, R, a, ax); swirlDust(x, y, R, a * .9, col); orbitSpiral(x, y, R, a * .8, col, ax); spinRings(x, y, R, a, { ...opt, col }); if (opt.vib !== false) vibMarks(x, y, R, a * .85); }
export { BRONZE, CRIMSON, orbitSpiral, ballSpin, spinRings, spinSigil, swirlDust, vibMarks, vortexTrail, torsionHit, spinBallFX, chefHand, parchment, logSpiral, bodyScrollTex, kaelScrollTex, shellTex, drawSunflower, sunflowerTex, spoonTex, ivyTex, herbTex, drawWater, waterTex, PAINTED, kStones, kSpirals, groundStone, GOLD, RED, glowStroke, spiralFX, sparkBurst, spiralWave, trailFX, auraFX, godRays, birds, dizzyEyes, bez, trailOf, cw, hideStone, TAU, C, wt, closeHand, rot2cam, throwPose };
