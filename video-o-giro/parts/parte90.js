// A ONDA · TESTE DE ESTILO (prévia de ~10 s): bonecos no estilo novo (cabeça grande, membros em tubo, contorno de luz,
// sobrancelhas grossas, olhos de pálpebra) dentro de uma cantina de pedra com a luz da Parte 8. Sem narração.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, makeHuman, pose, face, put, show, cam, wp, proj, worldOf,
  clamp, lerp, ease, sm, canvasTex, glowTex, cyl, box, newSet, lights, makeParticles, gradientBg, rng, focusLines, speedStreaks, onoma, impact, decay, zoomPunch, halftone } = G;
for (const k in SH) delete SH[k];
const TAU = PI * 2, V3 = (a) => new THREE.Vector3(...a);
const easeOut = (x) => 1 - (1 - x) ** 3, easeIn = (x) => x * x * x;

// ---------------- personagens no estilo novo ----------------
const SK = 0xeea064;
CH.enzo = makeHuman({ k: true, skin: SK, shirt: 0xe0a63a, sleeve: 0xe0a63a, longSleeve: true, pants: 0x34466e, shoes: 0xf2efe8, hair: 0x3a2418, brow: 0x2c1c14, hairStyle: 'messy', eyes: 'lid', lid: .36 });
CH.nona = makeHuman({ k: true, skin: 0xf0aa74, shirt: 0x6a2a32, sleeve: 0x6a2a32, longSleeve: true, skirt: 0x2e2630, pants: 0x2e2630, shoes: 0x3a2a24, hair: 0xd8d6d2, brow: 0xb8b4ae, hairStyle: 'bun', eyes: 'lid', lid: .55, age: true, scale: .86 });
CH.grandao = makeHuman({ k: true, skin: 0xb8703e, shirt: 0x24262e, pants: 0x2a2a30, shoes: 0x16141a, hair: 0x18141a, brow: 0x18141a, hairStyle: 'bald', beard: 0x2a1a14, eyes: 'lid', lid: .5, scale: [1.22, 1.16, 1.22] });
['enzo', 'nona', 'grandao'].forEach(k => scene.add(CH[k].g));

// ---------------- poses ----------------
const STAND = { hy: .96, lsh: [-.05, 0, .05], rsh: [-.05, 0, -.05], lel: [-.25, 0, 0], rel: [-.25, 0, 0], spine: [0, 0, 0] };
const BREATH_IN = { ...STAND, hy: .97, spine: [-.12, 0, 0], head: [-.18, 0, 0], lsh: [-.05, 0, .32], rsh: [-.05, 0, -.32], lel: [-.5, 0, 0], rel: [-.5, 0, 0] };
const GUARD = { hy: .88, lhip: [-.45, 0, .12], rhip: [.25, 0, -.12], lkn: [.55, 0, 0], rkn: [.4, 0, 0], spine: [.18, .15, 0], rsh: [-1.2, 0, -.35], rel: [-1.6, 0, 0], lsh: [-1.0, 0, .45], lel: [-1.5, 0, 0], head: [.08, 0, 0] };
const DUCK = { hy: .7, lhip: [-.9, 0, .2], rhip: [.3, 0, -.15], lkn: [1.3, 0, 0], rkn: [1.0, 0, 0], spine: [.55, -.3, .35], rsh: [-1.0, 0, -.4], rel: [-1.7, 0, 0], lsh: [-.8, 0, .5], lel: [-1.6, 0, 0], head: [.25, 0, .15] };
const PUNCH = { hy: .9, lhip: [-.8, 0, .15], rhip: [.55, 0, -.1], lkn: [.45, 0, 0], rkn: [.25, 0, 0], spine: [.35, -.6, 0], rsh: [-1.55, 0, -.05], rel: [-.05, 0, 0], lsh: [-.6, 0, .6], lel: [-1.4, 0, 0], head: [.1, 0, 0] };
const WIND_G = { hy: .9, lhip: [-.5, 0, .1], rhip: [.3, 0, -.1], lkn: [.3, 0, 0], rkn: [.5, 0, 0], spine: [-.2, .4, -.15], rsh: [-1.2, 0, -2.4], rel: [-.9, 0, 0], lsh: [-.6, 0, .5], lel: [-.4, 0, 0], head: [0, -.3, 0] };
const SWING_G = { hy: .88, lhip: [-.7, 0, .1], rhip: [.5, 0, -.1], lkn: [.5, 0, 0], rkn: [.3, 0, 0], spine: [.4, -.5, .25], rsh: [-1.4, 0, .5], rel: [-.1, 0, 0], lsh: [-.3, 0, .6], lel: [-.3, 0, 0], head: [.1, .3, 0] };
const HIT_G = { hy: .92, spine: [-.85, 0, .1], head: [-.6, 0, 0], lsh: [-2.4, 0, 1.2], rsh: [-2.2, 0, -1.2], lel: [-.3, 0, 0], rel: [-.3, 0, 0], lhip: [.4, 0, .1], rhip: [-.5, 0, -.1], lkn: [.2, 0, 0], rkn: [.5, 0, 0] };
const SIT_N = { hy: .55, lhip: [-1.5, 0, .1], rhip: [-1.5, 0, -.1], lkn: [1.5, 0, 0], rkn: [1.5, 0, 0], lsh: [-.7, 0, .2], rsh: [-.9, 0, -.2], lel: [-.9, 0, 0], rel: [-.6, 0, 0], spine: [.08, 0, 0] };
const J = ['lsh', 'rsh', 'lel', 'rel', 'lwr', 'rwr', 'lhip', 'rhip', 'lkn', 'rkn', 'spine', 'head'];
const mixP = (A, B, k) => { const o = {}; J.forEach(j => { const a = A[j] ?? [0, 0, 0], b = B[j] ?? [0, 0, 0]; o[j] = [0, 1, 2].map(i => lerp(a[i] ?? 0, b[i] ?? 0, k)); }); o.hy = lerp(A.hy ?? .95, B.hy ?? .95, k); return o; };
const seq = (u, keys) => { if (u <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [t0, A] = keys[i], [t1, B] = keys[i + 1]; if (u < t1) return mixP(A, B, ease(clamp((u - t0) / (t1 - t0)))); } return keys[keys.length - 1][1]; };
const breath = (u) => .5 - .5 * Math.cos(clamp(u / 3.2, 0, 1) * TAU * .5 * 2);   // 0 → 1 → 0 (puxa e solta)

// =====================================================================
// CANTINA DE PEDRA: paredes de pedra, chão de tábua, barris deitados, prateleira de garrafas, taças penduradas, lamparina, janela azul
// =====================================================================
const S = newSet('cantina', [5200, 0, 0], gradientBg([[0, '#0c1024'], [1, '#1c2440']]));
S.fog = new THREE.Fog(0x2a1e1a, 9, 26);
{ const R = rng(90);
  const stoneT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#6a5446'; g.fillRect(0, 0, w, h);
    for (let row = 0, y = 0; y < h; row++) { const rh = 40 + R() * 30; for (let x = -(row % 2) * 50; x < w; ) { const sw = 70 + R() * 90; const c = 90 + R() * 50 | 0;
      g.fillStyle = `rgb(${c + 18},${c - 2},${c - 22})`; g.beginPath(); g.roundRect(x + 4, y + 4, sw - 8, rh - 8, 14); g.fill();
      const gr = g.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, 'rgba(255,230,200,.16)'); gr.addColorStop(1, 'rgba(40,20,10,.25)'); g.fillStyle = gr; g.fill(); x += sw; } y += rh; } });
  stoneT.wrapS = stoneT.wrapT = THREE.RepeatWrapping; stoneT.repeat.set(3, 1.6);
  const woodT = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const c = 92 + R() * 30 | 0; g.fillStyle = `rgb(${c + 40},${c + 6},${c - 30})`; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(30,15,5,.5)'; g.fillRect(0, i * 64 + 62, w, 2);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(60,30,10,${.1 + R() * .15})`; g.lineWidth = 1 + R() * 2; g.beginPath(); const yy = i * 64 + R() * 60; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + R() * 10 - 5, w * .7, yy + R() * 10 - 5, w, yy); g.stroke(); } } });
  woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; woodT.repeat.set(3, 3);
  const stoneM = toon(0xffffff, { map: stoneT }), woodM = toon(0xffffff, { map: woodT });
  mesh(new THREE.PlaneGeometry(16, 16), woodM, { rot: [-PI / 2, 0, 0], parent: S, shadow: false });
  mesh(new THREE.PlaneGeometry(16, 7), stoneM, { pos: [0, 3.5, -4], parent: S, shadow: false });
  mesh(new THREE.PlaneGeometry(12, 7), stoneM, { pos: [-5, 3.5, 2], rot: [0, PI / 2, 0], parent: S, shadow: false });
  mesh(new THREE.PlaneGeometry(12, 7), stoneM, { pos: [5, 3.5, 2], rot: [0, -PI / 2, 0], parent: S, shadow: false });
  // vigas do teto
  for (let i = 0; i < 5; i++) box(10, .25, .3, toon(0x4a3020), { pos: [0, 4.2, -3.5 + i * 2], parent: S, ol: true, olt: .01 });
  // janela em arco com a noite azul
  const winT = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224a'); gr.addColorStop(1, '#3a4a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0c1430'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(R() * w, h * .85 + R() * 40, 30 + R() * 40, 20, 0, 0, TAU); g.fill(); } g.fillStyle = '#fff8e0'; for (let i = 0; i < 30; i++) { g.globalAlpha = .4 + R() * .6; g.fillRect(R() * w, R() * h * .6, 2, 2); } g.globalAlpha = 1;
    g.fillStyle = '#f4f0dc'; g.beginPath(); g.arc(w * .7, h * .22, 22, 0, TAU); g.fill(); g.strokeStyle = '#3a2618'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
  mesh(new THREE.PlaneGeometry(1.3, 1.9), basic(0xffffff, { map: winT }), { pos: [2.6, 2.4, -3.97], parent: S, shadow: false });
  // barris deitados em berço, empilhados ao fundo e à esquerda
  const barrelT = canvasTex(512, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const c = 110 + R() * 30 | 0; g.fillStyle = `rgb(${c + 30},${c - 10},${c - 50})`; g.fillRect(i * 32, 0, 31, h); g.fillStyle = 'rgba(30,10,0,.4)'; g.fillRect(i * 32 + 30, 0, 2, h); }
    [.12, .3, .7, .88].forEach(y => { g.fillStyle = '#2a2a2e'; g.fillRect(0, y * h - 8, w, 16); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y * h - 8, w, 3); }); });
  const barrelM = toon(0xffffff, { map: barrelT }), capM = toon(0x8a5a34);
  const barrel = (p, ry = 0, s = 1) => { const g = group(S, p); g.rotation.y = ry; g.scale.setScalar(s);
    const geo = new THREE.CylinderGeometry(.5, .5, 1.1, 24, 6); const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = 1 + .14 * Math.cos(y / .55 * PI / 2); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } geo.computeVertexNormals();
    mesh(geo, barrelM, { rot: [0, 0, PI / 2], parent: g, ol: true, olt: .012 });
    [-1, 1].forEach(sd => { mesh(new THREE.CircleGeometry(.5, 24), capM, { pos: [sd * .551, 0, 0], rot: [0, sd * PI / 2, 0], parent: g });
      mesh(new THREE.CircleGeometry(.08, 12), toon(0x3a2010), { pos: [sd * .553, -.2, 0], rot: [0, sd * PI / 2, 0], parent: g }); });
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
  cyl(.08, .08, .34, toon(0x3a1420), { pos: [.3, 1.01, -.1], parent: S.table, ol: true, olt: .005 }, 12);
  for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(.045, 10, 8), toon(0x5a2a6a), { pos: [-.4 + (i % 3) * .07 - Math.floor(i / 3) * .03, .87 + (2 - Math.floor(i / 3)) * .06, .15 + (i % 2) * .04], parent: S.table });
  box(.6, .55, .5, toon(0x5a3a22), { pos: [-2.6, .28, -1.6], parent: S, ol: true, olt: .01 });   // banquinho da Nona
  // taças: vidro + vinho; algumas penduradas numa régua acima da mesa (vibram no fim)
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .05, metalness: 0, depthWrite: false });
  const wineM = toon(0x7a1028, { emissive: 0x2a0008 });
  const taca = (parent, p, wine = true, flip = false) => { const g = group(parent, p); if (flip) g.rotation.x = PI;
    mesh(new THREE.CylinderGeometry(.07, .03, .13, 16, 1, true), glassM, { pos: [0, .2, 0], parent: g, shadow: false }); cyl(.006, .006, .14, glassM, { pos: [0, .07, 0], parent: g, shadow: false }, 6); cyl(.045, .045, .005, glassM, { pos: [0, 0, 0], parent: g, shadow: false }, 16);
    if (wine) cyl(.058, .035, .06, wineM, { pos: [0, .17, 0], parent: g, shadow: false }, 16); return g; };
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
  // poeira dourada no ar
  S.dust = makeParticles({ n: 260, size: .03, color: 0xffd8a0, box: [8, 4, 6], vel: [.05, .08, 0], wob: .15, opacity: .55, add: true, seed: 9 }); S.add(S.dust);
}
const ON = 'cantina';
const SHAD = (() => { const t = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  return ['enzo', 'nona', 'grandao'].map(() => { const m = mesh(new THREE.PlaneGeometry(1, 1), basic(0xffffff, { map: t, transparent: true, depthWrite: false }), { rot: [-PI / 2, 0, 0], shadow: false }); scene.add(m); EXTRA.push(m); return m; }); })();
const shadowUnder = (i, Hm, s = 1.2) => { const m = SHAD[i]; m.visible = true; m.position.set(Hm.g.position.x, Hm.g.position.y + .01, Hm.g.position.z); m.scale.set(s, s * .6, 1); };

// ---------- A ONDA: linhas douradas que correm pelos braços + quadrado da respiração nos olhos ----------
const jointPx = (o) => proj(worldOf(o).toArray());
function ondaArms(Hm, k, t) {
  if (k <= .01) return;
  FR.ov.push(() => { ov.save(); ov.globalCompositeOperation = 'lighter'; ov.lineCap = ov.lineJoin = 'round';
    [['lsh', 'lel', 'lwr', 'ltip'], ['rsh', 'rel', 'rwr', 'rtip']].forEach((ch, side) => { const pts = ch.map(n => jointPx(Hm[n]));
      // traçado com ondinhas senoidais ao longo do braço
      const path = []; for (let s = 0; s < pts.length - 1; s++) { const [a, b] = [pts[s], pts[s + 1]]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        for (let i = 0; i <= 14; i++) { const q = i / 14, w = Math.sin((s + q) * 9 - t * 14 + side) * 7 * k; path.push([a[0] + dx * q + nx * w, a[1] + dy * q + ny * w]); } }
      const head = (t * 1.6 + side * .3) % 1;
      [[22, `rgba(255,170,40,${.18 * k})`], [9, `rgba(255,210,90,${.55 * k})`], [3.5, `rgba(255,250,220,${.95 * k})`]].forEach(([lw, c]) => { ov.lineWidth = lw; ov.strokeStyle = c; ov.beginPath(); path.forEach((p, i) => i ? ov.lineTo(...p) : ov.moveTo(...p)); ov.stroke(); });
      const hp = path[Math.floor(head * (path.length - 1))]; const gr = ov.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], 40); gr.addColorStop(0, `rgba(255,250,210,${k})`); gr.addColorStop(1, 'rgba(255,190,60,0)'); ov.fillStyle = gr; ov.fillRect(hp[0] - 40, hp[1] - 40, 80, 80); });
    ov.restore(); });
}
// quadrado 4-4-4-4 desenhado lado a lado em volta dos olhos (q de 0 a 4 = lados prontos)
function breathSquare(Hm, q, a = 1, sizeM = .5) {
  if (a <= .01) return;
  FR.ov.push(() => { const c = worldOf(Hm.head), up = camera.up.clone(), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const p0 = proj(c.toArray()), p1 = proj(c.clone().add(right.multiplyScalar(sizeM / 2)).toArray()); const r = Math.abs(p1[0] - p0[0]), cx = p0[0], cy = p0[1] + r * .2;
    const P = [[cx - r, cy - r * .45], [cx + r, cy - r * .45], [cx + r, cy + r * .45], [cx - r, cy + r * .45], [cx - r, cy - r * .45]];
    ov.save(); ov.globalCompositeOperation = 'lighter'; ov.lineCap = 'round';
    [[14, `rgba(255,170,40,${.25 * a})`], [5, `rgba(255,220,110,${.8 * a})`], [2, `rgba(255,255,235,${a})`]].forEach(([lw, col]) => { ov.lineWidth = lw; ov.strokeStyle = col; ov.beginPath(); ov.moveTo(...P[0]);
      for (let s = 0; s < 4; s++) { const f = clamp(q - s, 0, 1); if (f <= 0) break; ov.lineTo(lerp(P[s][0], P[s + 1][0], f), lerp(P[s][1], P[s + 1][1], f)); } ov.stroke(); });
    const s = Math.min(3, Math.floor(q)), f = clamp(q - s, 0, 1), hx = lerp(P[s][0], P[s + 1][0], f), hy = lerp(P[s][1], P[s + 1][1], f);
    const gr = ov.createRadialGradient(hx, hy, 0, hx, hy, 34); gr.addColorStop(0, `rgba(255,250,220,${a})`); gr.addColorStop(1, 'rgba(255,190,60,0)'); ov.fillStyle = gr; ov.fillRect(hx - 34, hy - 34, 68, 68);
    ov.font = `900 ${Math.round(r * .26)}px RC`; ov.fillStyle = `rgba(255,230,150,${.85 * a})`; ov.textAlign = 'center'; ['4', '4', '4', '4'].forEach((n, i) => { if (q > i + .5) { const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; const o = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; ov.fillText(n, m[0] + o[0] * r * .14, m[1] + o[1] * r * .16 + r * .08); } });
    ov.restore(); });
}
// vinheta de pânico (visão de túnel) e batida do coração
function tunnel(k) { if (k <= .01) return; FR.ov.unshift(() => { const g = ov.createRadialGradient(W / 2, H * .42, W * (.55 - .35 * k), W / 2, H * .42, H * .62); g.addColorStop(0, 'rgba(10,0,4,0)'); g.addColorStop(1, `rgba(10,0,4,${.92 * k})`); ov.fillStyle = g; ov.fillRect(0, 0, W, H); }); }

const common = (t) => { show(ON); FR.grade = { ...GR.warm, vig: .62, expo: 1.0, tint: [1.06, .98, .9] }; FR.bloom = .7; S.dust.update(t, [0, 2, 0]); S.dust.visible = true;
  S.lamp.rotation.z = Math.sin(t * 1.3) * .04; S.rollBarrel.visible = false; };

// =====================================================================
// PLANOS
// =====================================================================
const EZ = [.2, 0, .9], NO = [-2.25, 0, -1.25], GZ = [2.4, 0, -.6];
// 1) Plano médio: o Enzo respira; o quadrado dourado se desenha nos olhos; a Onda acende nos braços. Nona ao fundo, sentada.
SH[1] = ({ u, t }) => { common(t);
  const b = breath(u); const E = put(CH.enzo, ON, EZ, -.35); pose(E, mixP(STAND, BREATH_IN, b)); face(E, { eyes: u > 1.0 && u < 2.6 ? 'closed' : 'lid', brows: u < 1 ? 'sad' : 'neutral', mouth: b > .6 ? 'o' : 'line', mouthSize: .45 });
  const N = put(CH.nona, ON, NO, .5); pose(N, SIT_N); face(N, { eyes: 'lid', brows: 'oneup', mouth: 'smile' }); shadowUnder(0, E); shadowUnder(1, N, 1);
  const cz = lerp(4.4, 3.6, ease(u / 3.6)); cam(ON, [EZ[0] + .9, 1.75, EZ[2] + cz], [EZ[0] - .1, 1.45, EZ[2]], { fov: 34, ap: .0022 });
  tunnel(.8 * (1 - sm(.4, 2.2, u)));
  breathSquare(E, sm(.5, 3.0, u) * 4, sm(.4, .8, u), .62); ondaArms(E, sm(1.8, 3.2, u), t); };
// 2) Close no rosto: abre os olhos, decidido; o Grandão entra desfocado atrás (contraluz da porta)
SH[2] = ({ u, t }) => { common(t);
  const E = put(CH.enzo, ON, EZ, -.35); pose(E, mixP(BREATH_IN, GUARD, sm(1.6, 2.4, u))); face(E, { eyes: u < .5 ? 'closed' : 'lid', lid: .3, brows: 'angry', mouth: 'line' });
  const Gd = put(CH.grandao, ON, [GZ[0] + lerp(1.2, 0, ease(clamp(u / 2.2))), 0, GZ[2] - .8], -1.9 + PI * .55); pose(Gd, G.walkPose(u, .7, .4)); face(Gd, { brows: 'angry', mouth: 'line' }); shadowUnder(2, Gd, 1.5);
  const hp = worldOf(E.head); const d = lerp(2.1, 1.75, ease(u / 2.8));
  camera.position.set(hp.x + .35, hp.y - .02, hp.z + d); camera.up.set(0, 1, 0); camera.lookAt(hp.x - .05, hp.y - .06, hp.z); camera.fov = 30; camera.updateProjectionMatrix(); FR.focus = d; FR.aperture = .006; FR.maxblur = .012;
  breathSquare(E, 4, 1 - sm(.8, 1.6, u) * .6, .5); ondaArms(E, .5 + .5 * sm(1.6, 2.4, u), t);
  if (u > 1.6) FR.ov.push(() => { const [x, y] = proj(worldOf(E.head).toArray()); focusLines(x, y, .25 * sm(1.6, 2.0, u), { color: 'rgba(255,220,140,' }); }); };
// 3) Luta: o Grandão gira o braço; o Enzo se abaixa (o soco passa por cima) e responde com um soco na direção da câmera → quadro de impacto
const S3 = { sw: 1.0, hit: 1.7, out: 2.2 };
SH[3] = ({ u, t }) => { common(t);
  const ep0 = [EZ[0] + lerp(0, .45, sm(1.3, 1.7, u)), 0, EZ[2] - lerp(0, .25, sm(1.3, 1.7, u))];
  const AXD = [(GZ[0] - .55) - EZ[0], (GZ[2] + .5) - EZ[2]], AL = Math.hypot(...AXD), fly = u > S3.hit ? easeOut(clamp((u - S3.hit) / .7)) * 1.1 : 0;
  const gx = GZ[0] - .55 + AXD[0] / AL * fly, gy = u > S3.hit ? Math.sin(clamp((u - S3.hit) / .7) * PI) * .35 : 0, gp = [gx, gy, GZ[2] + .5 + AXD[1] / AL * fly];
  const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const E = put(CH.enzo, ON, ep0, fT(ep0, gp));
  pose(E, seq(u, [[0, GUARD], [.8, GUARD], [1.05, DUCK], [1.3, DUCK], [1.6, PUNCH], [2.6, PUNCH], [3.4, GUARD]])); face(E, { eyes: 'lid', lid: .3, brows: 'angry', mouth: u > 1.5 && u < 2.3 ? 'o' : 'line', mouthSize: .8 });
  const Gd = put(CH.grandao, ON, gp, fT(gp, ep0)); pose(Gd, u < S3.hit ? seq(u, [[0, WIND_G], [.7, WIND_G], [1.1, SWING_G]]) : mixP(SWING_G, HIT_G, sm(S3.hit, S3.hit + .15, u))); face(Gd, { brows: 'angry', mouth: 'o', mouthSize: u > S3.hit ? 1 : .6, hurt: u > S3.hit ? 1 : 0 });
  shadowUnder(0, E); shadowUnder(2, Gd, 1.6);
  // câmera baixa na mão, gira do Grandão para o Enzo e chega no soco
  // câmera de lado ao eixo da luta, baixa, aproximando no soco e girando um pouco em volta
  const mk = lerp(.45, .72, sm(S3.hit, S3.hit + .6, u)), M = [lerp(ep0[0], gp[0], mk), 0, lerp(ep0[2], gp[2], mk)], ax = Math.atan2(AXD[1], AXD[0]);
  const ang = ax + PI - lerp(1.25, 1.05, sm(0, 2.4, u)), dist = lerp(4.8, 4.1, sm(.6, 1.7, u)) + 1.1 * sm(S3.hit, S3.hit + .8, u);
  cam(ON, [M[0] + Math.cos(ang) * dist, lerp(1.2, 1.0, sm(.6, 1.6, u)), M[2] + Math.sin(ang) * dist], [M[0], 1.45, M[2]], { fov: 44, ap: .0012 }); camera.position.x += Math.sin(t * 7) * .012; camera.position.y += Math.sin(t * 9) * .01;
  ondaArms(E, 1, t);
  impact(u, S3.hit, [1, .82, .3], .1); FR.shake = .05 * decay(u, S3.hit, 5); zoomPunch(.1 * decay(u, S3.hit, 4));
  if (u >= S3.hit) FR.ov.push(() => { const [x, y] = proj(worldOf(Gd.head).toArray()); focusLines(x, y, .5 * decay(u, S3.hit, 1.6) + .12, { color: 'rgba(255,225,140,', inner: .2 }); onoma('TUM!', W * .62, H * .25, t - u + S3.hit, { size: 190, rot: -.12, dur: .9 }); });
  if (u > S3.hit + .1) { const sw = Math.sin((u - S3.hit) * 60) * .06 * decay(u, S3.hit + .1, 1.4); S.hang.forEach((g, i) => g.rotation.z = sw * (i % 2 ? 1 : -1)); } else S.hang.forEach(g => g.rotation.z = 0); };
// 4) Final da prévia: a Nona respira uma vez e as taças penduradas vibram sozinhas
SH[4] = ({ u, t }) => { common(t);
  const N = put(CH.nona, ON, NO, .5); pose(N, mixP(SIT_N, { ...SIT_N, spine: [-.1, 0, 0], head: [-.15, 0, 0] }, breath(u * 1.6))); face(N, { eyes: u > .6 && u < 1.8 ? 'closed' : 'lid', brows: 'neutral', mouth: 'line' }); shadowUnder(1, N, 1);
  const vib = sm(1.2, 1.8, u); S.hang.forEach((g, i) => { g.rotation.z = Math.sin(t * 70 + i) * .05 * vib; });
  cam(ON, [-1.3, 1.55, 2.4 - u * .2], [-2.0, 1.55, -1.4], { fov: 36, ap: .0016 });
  if (vib > 0) FR.ov.push(() => { ov.save(); ov.globalCompositeOperation = 'lighter'; S.hang.forEach((g, i) => { const [x, y] = proj(worldOf(g).toArray()); for (let r = 0; r < 3; r++) { const ph = ((t * 2 + r / 3 + i * .1) % 1); ov.strokeStyle = `rgba(255,220,140,${(1 - ph) * .5 * vib})`; ov.lineWidth = 3; ov.beginPath(); ov.arc(x, y + 30, 20 + ph * 70, 0, TAU); ov.stroke(); } }); ov.restore(); });
  if (u > 2.4) FR.ov.push(() => G.txt('A ONDA', W / 2, H * .2, { size: 150, color: '#ffd24a', a: sm(2.4, 2.8, u) })); };

// 5) Ficha: os três lado a lado, de frente (só para conferir o design)
SH[5] = ({ u, t }) => { common(t);
  [['nona', [-.75, 0, 0]], ['enzo', [0, 0, 0]], ['grandao', [.85, 0, 0]]].forEach(([k, p]) => { const Hm = put(CH[k], ON, [p[0], 0, 1.2], 0); pose(Hm, STAND); face(Hm, { eyes: 'lid', brows: k === 'grandao' ? 'angry' : 'neutral', mouth: 'line' }); });
  cam(ON, [0, 1.4, 9.5], [0, 1.25, 1.2], { fov: 30, ap: .0003 }); };
