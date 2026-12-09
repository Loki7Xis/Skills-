// O GIRO · Parte 8 (final) — "Rotação Infinita". PRÉVIA DE COREOGRAFIA: dentro do Olho Grande, luta em arcos, saltos entre ilhas,
// câmera que corre junto, golpes com corrente de corpo inteiro, contato com giro/quique/derrapagem, combos encadeados.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, pose, face, put, show, cam, proj, worldOf, clamp, lerp, ease, sm, backOut,
  txt, canvasTex, glowTex, cyl, box, newSet, lights, makeParticles, gradientBg, rng, mixGrade, easeOut, easeIn, onoma, impact, decay, focusLines, speedStreaks } = G;
const P6 = await import('./parte6.js');
const P7 = await import('./parte7.js');
for (const k in SH) delete SH[k];
const { setAct, davi, kael, layDown, lay, contactShadow, faceTo, seq, mixP, breathe, gsAt, placeSph, sphScreen, mangaHit, dustBurst, pulse, sqz, armSmear, scr,
  GUARD_D, WIND_D, REL_D, FOLL_D, CATCH_D, RUN_D, KNEE1, HURT, DODGE_L, DODGE_R, HIT_P, GUARD_P } = P6;
const { wal, CANE, caneAt, NAILS, nailAt, nailFX, STAND_W, STRIKE_W, STRIKE_W2, REACH_W, TAP_UP, TAP_DN, SHOOT_K } = P7;
import { liveCast, bars, filmFX, whipSmear, hitStop, ghostLimbs } from './fx.js';
const TAU = PI * 2, V = (a) => new THREE.Vector3(...a);

// =====================================================================
// DENTRO DO OLHO GRANDE: funil em espiral visto por dentro, ilhas flutuantes, neve subindo, faixas de luz, núcleo escuro com anel
// =====================================================================
const AX = [0, 0, -9];   // eixo do funil (as coisas orbitam em volta dele)
const S = newSet('olho', [3400, 0, 0], gradientBg([[0, '#1a1236'], [.4, '#4a2c62'], [.7, '#b0685a'], [1, '#f0c07a']]));
S.fog = new THREE.Fog(0x5a3a6a, 16, 80);
{ const R = rng(808);
  // paredes do funil: faixas helicoidais violeta, cobre e dourado; escurece para o fundo
  const wallT = canvasTex(1024, 1024, (g, w) => { const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, '#f4d8a8'); gr.addColorStop(.35, '#b87a6a'); gr.addColorStop(.7, '#4a2c5e'); gr.addColorStop(1, '#0c0814'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 70; i++) { const y0 = R() * w * 1.6 - w * .3, th = 6 + R() * 40; g.save(); g.globalAlpha = .1 + R() * .28; g.strokeStyle = ['#ffffff', '#ffd9a0', '#c8a0ff', '#2a1a3a'][i % 4]; g.lineWidth = th; g.beginPath(); g.moveTo(-20, y0); g.bezierCurveTo(w * .3, y0 - 120, w * .7, y0 - 260, w + 20, y0 - 380); g.stroke(); g.restore(); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(3, 1);
  S.wall = mesh(new THREE.CylinderGeometry(78, 7, 110, 72, 1, true), basic(0xffffff, { map: wallT, side: THREE.BackSide, fog: false }), { pos: [AX[0], -18, AX[2]], parent: S, shadow: false });
  // segunda camada: vento e neve em faixas transparentes girando mais rápido
  const windT = canvasTex(1024, 512, (g, w, h) => { for (let i = 0; i < 160; i++) { const y = R() * 512, x = R() * w, L = 80 + R() * 300; g.strokeStyle = `rgba(255,${230 + R() * 25 | 0},${210 + R() * 45 | 0},${.08 + R() * .25})`; g.lineWidth = 2 + R() * 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L * .5, y - 30, x + L, y - 60); g.stroke(); } });
  windT.wrapS = windT.wrapT = THREE.RepeatWrapping; windT.repeat.set(4, 2);
  S.wind = mesh(new THREE.CylinderGeometry(52, 5, 100, 64, 1, true), basic(0xffffff, { map: windT, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), { pos: [AX[0], -14, AX[2]], parent: S, shadow: false });
  // núcleo: ponto escuro com anel de luz, lá no fundo
  const coreT = canvasTex(512, 512, (g, w) => { const c = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.28, 'rgba(6,2,12,1)'); gr.addColorStop(.36, 'rgba(255,250,235,1)'); gr.addColorStop(.42, 'rgba(255,210,140,.9)'); gr.addColorStop(.6, 'rgba(200,120,220,.35)'); gr.addColorStop(1, 'rgba(120,60,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  S.core = mesh(new THREE.PlaneGeometry(1, 1), basic(0xffffff, { map: coreT, transparent: true, depthWrite: false, fog: false }), { pos: [AX[0], -58, AX[2]], rot: [-PI / 2, 0, 0], scale: [34, 34, 1], parent: S, shadow: false });
  // faixas de luz subindo do núcleo (aditivas)
  const shaftT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,220,160,0)'); gr.addColorStop(.5, 'rgba(255,230,180,.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const g2 = g.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(.3, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.6)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g2; g.fillRect(0, 0, w, h); });
  S.shafts = group(S, [AX[0], -40, AX[2]]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(); const m = mesh(new THREE.PlaneGeometry(3 + R() * 5, 90), basic(i % 3 ? 0xffd8a0 : 0xd8b0ff, { map: shaftT, transparent: true, opacity: .16 + R() * .12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }), { pos: [Math.cos(a) * (8 + R() * 14), 40, Math.sin(a) * (8 + R() * 14)], rot: [(R() - .5) * .5, a, (R() - .5) * .6], parent: S.shafts, shadow: false }); }
  // ilhas: topo de neve, base de pedra pontuda, pedras na borda
  const snowT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#eef0f6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 600; i++) { g.fillStyle = ['#dfe2ee', '#ffffff', '#d4d0e4', '#f4e8dc'][i % 4]; g.beginPath(); g.arc(R() * w, R() * w, 1 + R() * 3, 0, TAU); g.fill(); } });
  snowT.wrapS = snowT.wrapT = THREE.RepeatWrapping; snowT.repeat.set(3, 3);
  const rockM = toon(0x5a4658), rockM2 = toon(0x3e3044), snowM = toon(0xffffff, { map: snowT });
  const island = (p, r, seed = 1) => { const rr = rng(seed), g = group(S, p);
    const top = new THREE.CylinderGeometry(r, r * .94, .5, 36, 1); const tp = top.attributes.position; for (let i = 0; i < tp.count; i++) if (tp.getY(i) > 0) { const x = tp.getX(i), z = tp.getZ(i), rad = Math.hypot(x, z); if (rad > r * .8) tp.setY(i, .25 - (rad / r - .8) * .4 + rr() * .06); }
    top.computeVertexNormals(); mesh(top, snowM, { pos: [0, -.25, 0], parent: g, ol: true, olt: .01 });
    const cone = new THREE.ConeGeometry(r * .98, r * 1.7, 11, 4); const cp = cone.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i); if (y < r * .8) { cp.setX(i, cp.getX(i) * (.8 + rr() * .4)); cp.setZ(i, cp.getZ(i) * (.8 + rr() * .4)); } }
    cone.computeVertexNormals(); mesh(cone, rockM, { pos: [0, -.5 - r * .85, 0], rot: [PI, 0, 0], parent: g, ol: true, olt: .012 });
    for (let k = 0; k < Math.round(r * 3); k++) { const a = rr() * TAU, d = r * (.82 + rr() * .14), s = .12 + rr() * .3; mesh(new THREE.DodecahedronGeometry(s, 0), rr() > .5 ? rockM : rockM2, { pos: [Math.cos(a) * d, .02, Math.sin(a) * d], rot: [rr() * 3, rr() * 3, 0], scale: [1, .6, 1], parent: g, ol: true, olt: .006 }); }
    for (let k = 0; k < Math.round(r * 2); k++) { const a = rr() * TAU, d = r * (.4 + rr() * .4); mesh(new THREE.SphereGeometry(.4 + rr() * .5, 12, 8), snowM, { pos: [Math.cos(a) * d, -.05, Math.sin(a) * d], scale: [1, .22, 1], parent: g, shadow: false }); }
    return g; };
  S.I = { 0: island([0, 0, 0], 4.8, 2), 1: island([-7.4, 2.4, -3.8], 2.3, 3), 2: island([-2.6, -3.4, -9.4], 2.8, 4), 3: island([5.5, 4.2, -15], 3.0, 5), 4: island([-12, -2, -17], 3.6, 6), 5: island([13, 7, -26], 4.2, 7), 6: island([-16, 9, -30], 3.8, 8), 7: island([9, -6, -8], 2.0, 9), 8: island([2, 10, -22], 2.4, 10) };
  // pedaços da história nas ilhas: o sino rachado da Parte 4 numa forca de madeira, cerca quebrada, poste de lampião da vila
  const wood = toon(0x6a4428), bronze = toon(0xc8922e, { emissive: 0x3a2008, emissiveIntensity: .25 });
  { const g = group(S.I[3], [0, 0, 0]); [-1, 1].forEach(sd => box(.16, 2.6, .16, wood, { pos: [sd * .9, 1.3, 0], parent: g, ol: true, olt: .006 })); box(2.1, .18, .2, wood, { pos: [0, 2.6, 0], parent: g, ol: true, olt: .006 });
    const bell = new THREE.LatheGeometry([[0, .0], [.42, .02], [.46, .12], [.4, .3], [.32, .7], [.26, .86], [.12, .94], [0, .96]].map(([x, y]) => new THREE.Vector2(x, y)), 24); mesh(bell, bronze, { pos: [0, 1.5, 0], parent: g, ol: true, olt: .008 }); }
  { const g = group(S.I[0], [0, 0, 0]); for (let k = 0; k < 5; k++) { const a = 2.3 + k * .16; box(.1, .7 + (k % 2) * .25, .1, wood, { pos: [Math.cos(a) * 4.2, .35, Math.sin(a) * 4.2], rot: [0, 0, (k - 2) * .12], parent: g, ol: true, olt: .005 }); }
    box(.06, .08, 1.6, wood, { pos: [Math.cos(2.6) * 4.2, .55, Math.sin(2.6) * 4.2], rot: [0, -2.6 + PI / 2, .2], parent: g, ol: true, olt: .005 }); }
  { const g = group(S.I[1], [0, 0, 0]); cyl(.05, .06, 2.4, toon(0x1a1a20), { pos: [1.2, 1.2, -.6], rot: [0, 0, .18], parent: g, ol: true, olt: .004 }, 8); mesh(new THREE.SphereGeometry(.14, 10, 8), basic(0xffd080), { pos: [1.42, 2.4, -.6], parent: g, shadow: false }); }
  // araucária torta na ilha 4 e pinheirinhos nas outras
  const pine = (par, p, h = 2) => { const g = group(par, p); cyl(.06, .1, h * .4, toon(0x4a3a2e), { pos: [0, h * .2, 0], parent: g }, 6); for (let k = 0; k < 3; k++) { mesh(new THREE.ConeGeometry(h * (.38 - k * .09), h * .45, 9), toon(0x24402e), { pos: [0, h * (.38 + k * .22), 0], parent: g, ol: true, olt: .008 }); mesh(new THREE.ConeGeometry(h * (.3 - k * .08), h * .14, 9), toon(0xf4f6fa), { pos: [0, h * (.52 + k * .22), 0], parent: g }); } return g; };
  pine(S.I[4], [1, 0, -.5], 3.2); pine(S.I[4], [-1.4, 0, .6], 2.2); pine(S.I[5], [0, 0, 0], 3.6); pine(S.I[6], [.5, 0, -.5], 3); pine(S.I[1], [-.9, 0, .4], 1.6); pine(S.I[8], [0, 0, 0], 2.2);
  // detritos em órbita: pedras e torrões girando em volta do eixo do funil
  S.debris = group(S, [AX[0], 0, AX[2]]); const dg = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 160; i++) { const a = R() * TAU, d = 9 + R() * 26, y = -14 + R() * 30; const s = .08 + R() * R() * .7; const m = mesh(dg, R() > .3 ? rockM : snowM, { pos: [Math.cos(a) * d, y, Math.sin(a) * d], rot: [R() * 3, R() * 3, R() * 3], scale: [s, s * .7, s], parent: S.debris, shadow: false });
    if (Math.hypot(m.position.x - (0 - AX[0]), m.position.z - (0 - AX[2])) < 7 && y > -3 && y < 6) m.visible = false; }
  // pedra de ricochete perto da ilha principal
  S.rico = mesh(new THREE.DodecahedronGeometry(.55, 0), rockM, { pos: [-3.0, 1.6, -5.4], scale: [1, .7, 1], parent: S, ol: true, olt: .008 });
  // neve subindo em espiral + pó dourado
  S.snow = makeParticles({ n: 1600, size: .075, color: 0xffffff, box: [36, 22, 36], vel: [.35, 1.1, .1], wob: .6, opacity: .9, seed: 41 }); S.add(S.snow);
  S.gold = makeParticles({ n: 260, size: .1, color: 0xffd890, box: [30, 18, 30], vel: [.2, .5, 0], wob: .8, opacity: .8, add: true, seed: 42 }); S.add(S.gold);
  S.l = lights(S, { hemi: [0xe4dcff, 0x7a5040, .72], dir: [0xffdcb0, 1.2], dpos: [-5, 11, -9], box: 9 });
  S.onShow = (o = {}) => { const t = o.freezeT ?? FR.t; S.wall.material.map.offset.x = -t * .012; S.wind.material.map.offset.x = -t * .05; S.wind.material.map.offset.y = t * .02; S.debris.rotation.y = t * .05; S.shafts.rotation.y = t * .03;
    S.snow.update(t, [0, 4, -4]); S.gold.update(t, [0, 3, -6]); [3, 4, 5, 6, 7, 8].forEach((k, i) => S.I[k].position.y = S.I[k].userData.y0 + Math.sin(t * .6 + i * 1.7) * .25); S.rico.rotation.y = t * .4; };
  Object.values(S.I).forEach(g => g.userData.y0 = g.position.y);
}
const OS = (o = {}) => { setAct('olho'); const s = show('olho', o); FR.grade = { sat: 1.02, tint: [1.04, .97, 1.04], vig: .62, grain: .024, ca: .01, expo: 1.04 }; FR.bloom = .9; FR.dust = false; return s; };

// =====================================================================
// FERRAMENTAS DE COREOGRAFIA: arcos, órbitas, direção pelo movimento, inclinação na curva, câmera na mão, giro no ar
// =====================================================================
const AIR8 = new Set(), FLOOR = new Map();
const arcP = (a, b, h, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 4 * h * k * (1 - k), lerp(a[2], b[2], k)];
const orbit = (c, r, a, y = 0) => [c[0] + Math.sin(a) * r, c[1] + y, c[2] + Math.cos(a) * r];
const heading = (f, u, e = .02) => { const a = f(u - e), b = f(u + e); return Math.atan2(b[0] - a[0], b[2] - a[2]); };
const spd = (f, u, e = .02) => { const a = f(u - e), b = f(u + e); return Math.hypot(b[0] - a[0], b[2] - a[2]) / (2 * e); };
const shake = (t, s) => [Math.sin(t * 13.1) * s + Math.sin(t * 29.3) * s * .4, Math.sin(t * 11.7 + 1) * s * .8, Math.sin(t * 17.9 + 2) * s * .5];
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const air = (Hm) => AIR8.add(Hm), onFloor = (Hm, y) => FLOOR.set(Hm, y);
const ROLLQ = []; const spinAir = (Hm, roll, cy = 1.1) => { ROLLQ.push([Hm, roll, cy]); air(Hm); };   // giro no plano da câmera, sem mudar a vista do boneco 2D
const v3w = (p) => V(p).add(S.position);
// cam com mão: posição + tremor
const hcam = (pos, look, o = {}) => { const s = shake(FR.t, o.hand ?? .05); cam('olho', add3(pos, s), add3(look, s, .4), o); };
// enquadramento automático: todos os atores cabem no quadro vertical; a câmera fica perpendicular ao eixo da ação, puxada para o lado pedido (hint)
function frameCam(pts, { hint = 0, pull = .35, elev = .18, fov = 46, margin = 1.25, minD = 4.2, h = 1.1, lookY = 1.0, hand = .04, roll = 0, bias = [0, 0, 0] } = {}) {
  const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
  let A = pts[0], B = pts[pts.length - 1], best = -1; pts.forEach(p => pts.forEach(q => { const dd = Math.hypot(p[0] - q[0], p[2] - q[2]); if (dd > best) { best = dd; A = p; B = q; } }));
  let nx = -(B[2] - A[2]), nz = B[0] - A[0]; const L = Math.hypot(nx, nz); const hx = Math.sin(hint), hz = Math.cos(hint);
  if (L < .3) { nx = hx; nz = hz; } else { nx /= L; nz /= L; if (nx * hx + nz * hz < 0) { nx = -nx; nz = -nz; } }
  let dx = lerp(nx, hx, pull), dz = lerp(nz, hz, pull); const l2 = Math.hypot(dx, dz) || 1; dx /= l2; dz /= l2;
  const vf = fov * PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * W / H); let half = 0, top = 0, near = 0;
  pts.forEach(p => { const rx = p[0] - c[0], rz = p[2] - c[2]; half = Math.max(half, Math.abs(rx * dz - rz * dx) + .7); top = Math.max(top, Math.abs(p[1] + 1.1 - c[1] - lookY) + 1.3); near = Math.max(near, rx * dx + rz * dz); });
  const D = Math.max(minD, half / Math.tan(hf / 2) * margin, top / Math.tan(vf / 2) * margin) + Math.max(0, near);
  const pos = [c[0] + dx * D * Math.cos(elev) + bias[0], c[1] + h + D * Math.sin(elev) + bias[1], c[2] + dz * D * Math.cos(elev) + bias[2]];
  hcam(pos, [c[0], c[1] + lookY, c[2]], { fov, hand, roll }); return pos; }
// poses novas: queda, aterrissagem, salto, mergulho, corrida inclinada, agachar sob golpe, levantar rápido, arremesso de cima
const FALL = { hy: .95, lhip: [-.7, 0, .35], rhip: [.4, 0, -.3], lkn: [1.0, 0, 0], rkn: [.3, 0, 0], spine: [-.2, 0, .1], lsh: [-2.7, 0, .9], lel: [-.5, 0, 0], rsh: [-2.3, 0, -1.0], rel: [-.6, 0, 0], head: [-.3, 0, 0] };
const LAND = { hy: .58, lhip: [-1.3, 0, .3], rhip: [-1.1, 0, -.3], lkn: [1.5, 0, 0], rkn: [1.4, 0, 0], spine: [.55, 0, 0], lsh: [-.5, 0, 1.1], lel: [-.3, 0, 0], rsh: [-.6, 0, -1.1], rel: [-.3, 0, 0], head: [-.25, 0, 0] };
const JUMP = { hy: .9, lhip: [-1.5, 0, .2], lkn: [1.7, 0, 0], rhip: [-.3, 0, -.1], rkn: [1.1, 0, 0], spine: [.3, 0, 0], lsh: [-2.4, 0, .7], lel: [-.4, 0, 0], rsh: [-2.0, 0, -.8], rel: [-.6, 0, 0] };
const DIVE = { hy: .95, lhip: [-.9, 0, .15], lkn: [1.3, 0, 0], rhip: [.35, 0, -.1], rkn: [.5, 0, 0], spine: [.55, -.2, 0], rsh: [-2.9, 0, -.3], rel: [-.2, 0, 0], lsh: [-1.4, 0, .9], lel: [-.6, 0, 0], head: [.1, 0, 0] };
const DUCK = { hy: .5, lhip: [-1.6, 0, .25], rhip: [-.6, 0, -.25], lkn: [1.8, 0, 0], rkn: [1.9, 0, 0], spine: [.9, 0, 0], lsh: [-.9, 0, .6], lel: [-1.0, 0, 0], rsh: [-.4, 0, -.6], rel: [-.8, 0, 0], head: [-.4, 0, 0] };
const POP_K = { ...SHOOT_K, hy: .8, spine: [.35, -.4, 0], rsh: [-2.3, 0, -.15], rel: [0, 0, 0], lhip: [-.9, 0, .2], lkn: [.9, 0, 0] };
const TUCK_K = { ...SHOOT_K, rsh: [-.6, 0, -.6], rel: [-1.6, 0, 0] };
const LEAN = (P, z) => ({ ...P, spine: [(P.spine?.[0] ?? 0) + .12, P.spine?.[1] ?? 0, (P.spine?.[2] ?? 0) + z] });
const SKID = { hy: .62, lhip: [-1.2, 0, .35], rhip: [.4, 0, -.25], lkn: [1.3, 0, 0], rkn: [.6, 0, 0], spine: [-.1, 0, .25], lsh: [-1.2, 0, 1.2], rsh: [-.3, 0, -.8], rel: [-.6, 0, 0], head: [.2, 0, 0] };
const OVER_THROW = { hy: .86, lhip: [-.6, 0, .15], rhip: [.4, 0, -.1], lkn: [.5, 0, 0], spine: [.75, -.5, 0], rsh: [-.9, 0, .1], rel: [-.05, 0, 0], lsh: [-.3, 0, .7], lel: [-.6, 0, 0], head: [.3, 0, 0] };
const LEAP_W = { hy: .95, lhip: [-1.1, 0, .2], lkn: [1.2, 0, 0], rhip: [.3, 0, -.1], rkn: [.6, 0, 0], spine: [-.25, 0, 0], rsh: [-1.6, 0, -.9], rel: [-.3, 0, 0], lsh: [-1.0, 0, 1.0], lel: [-.3, 0, 0], head: [-.2, 0, 0] };
const LAND_W = { ...LAND, hy: .7, spine: [.35, 0, 0], rsh: [-.4, 0, -.2], rel: [0, 0, 0] };
const DODGE_BACK = { ...STAND_W, hy: .9, spine: [-.75, 0, .1], head: [-.5, 0, 0], lhip: [.35, 0, .1], rhip: [-.6, 0, -.1], lkn: [.7, 0, 0], lsh: [-.4, 0, .8], rsh: [-.6, 0, -.7] };
// atores
const dA = (p, ry, P, f = {}) => { put(davi(), 'olho', p, ry); pose(davi(), P); face(davi(), { brows: 'angry', hurt: 2, ...f }); };
const kA = (p, ry, P, f = {}) => { put(kael(), 'olho', p, ry); pose(kael(), P); face(kael(), { brows: 'angry', hurt: 2, ...f }); };
const wA = (p, ry, P, f = {}) => { put(wal(), 'olho', p, ry); pose(wal(), { hy: .97, ...P }); face(wal(), { eyes: 'squint', brows: 'angry', mouth: 'line', ...f }); caneAt(wal(), P.caneTilt ?? clamp(.15 - ((P.rsh?.[0] ?? -.35) + .35) * 1.25 + (P.rsh?.[2] ?? 0) * .6, -.8, 3.1)); };
const coatFlap = (a) => { if (wal().coatTails) wal().coatTails.rotation.z = a; };
// tempo parado (9 s comprimidos na prévia): mundo azul-acinzentado, onda, contador
function timeStop8(u, t0, len, center, N = 9) { const k = clamp((u - t0) / .2) * (1 - clamp((u - t0 - len) / .2)); if (u < t0 - .05 || u > t0 + len + .3) return 0;
  FR.grade = mixGrade(FR.grade, { sat: .2, tint: [.8, .92, 1.2], vig: .85, grain: .035, ca: .02, expo: .9 }, k);
  if (u >= t0 && u < t0 + .07) FR.inv = 1; if (u >= t0 + len && u < t0 + len + .07) FR.inv = 1;
  FR.ov.push(() => { const c = center ? scr(center) : [W / 2, H * .45]; const e = u - t0;
    if (e > 0 && e < .8) { const R = easeOut(e / .8) * H * 1.2; ov.save(); ov.globalCompositeOperation = 'difference'; ov.fillStyle = `rgba(255,255,255,${.9 * (1 - e / .8)})`; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.fill(); ov.restore();
      ov.save(); ov.strokeStyle = `rgba(200,225,255,${1 - e / .8})`; ov.lineWidth = 18; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.stroke(); ov.restore(); }
    if (e > 0 && e < len) { const n = Math.max(1, N - Math.floor(e / len * N)); const pop = backOut(((e / len * N) % 1) / .3); ov.save(); ov.globalAlpha = .16 * k; ov.fillStyle = '#9ab8ff'; ov.fillRect(0, 0, W, H); ov.restore();
      ov.save(); ov.translate(W - 170, 380); ov.strokeStyle = '#e8f0ff'; ov.lineWidth = 8; ov.beginPath(); ov.arc(0, 0, 80, 0, TAU); ov.stroke(); ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(Math.cos(-PI / 2 + e / len * TAU) * 62, Math.sin(-PI / 2 + e / len * TAU) * 62); ov.stroke(); ov.restore();
      txt(String(n), W - 170, 540, { size: 150 * Math.min(1.2, pop), color: '#e8f0ff', stroke: 12 }); } });
  return k; }
// rastro de neve levantada (derrapagem/aterrissagem) e faísca de ricochete
const snowBurst = (p, u, t0, o = {}) => FR.ov.push(() => { const k = (u - t0) / (o.len ?? .9); if (k > 0 && k < 1) { const c = scr(v3w(p)); dustBurst(c[0], c[1], k, { n: o.n ?? 46, R: o.R ?? 240, col: '#f6f6ff', seed: o.seed ?? 5, up: o.up ?? .6 }); } });
const spark = (p, u, t0, col = '#ffe8a0') => FR.ov.push(() => { const k = (u - t0) / .25; if (k <= 0 || k >= 1) return; const c = scr(v3w(p)); ov.save(); ov.globalAlpha = 1 - k; ov.strokeStyle = col; ov.lineWidth = 6; ov.lineCap = 'round'; const r = rng(Math.round(t0 * 100));
  for (let i = 0; i < 12; i++) { const a = r() * TAU, L = 40 + r() * 120; ov.beginPath(); ov.moveTo(c[0] + Math.cos(a) * L * k * .4, c[1] + Math.sin(a) * L * k * .4); ov.lineTo(c[0] + Math.cos(a) * L * (k + .3), c[1] + Math.sin(a) * L * (k + .3)); ov.stroke(); } ov.restore(); });
// arco do golpe de bengala (meia-lua branca/vermelha seguindo a ponta)
const caneArc = (u, t0, dur, from, to) => FR.ov.push(() => { const k = (u - t0) / dur; if (k <= 0 || k >= 1.4) return; const a = scr(v3w(from)), b = scr(v3w(to)); ov.save(); ov.globalAlpha = Math.min(1, 1.4 - k); ov.lineCap = 'round';
  const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .35, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .35; [[38, 'rgba(255,255,255,.25)'], [18, 'rgba(255,240,230,.7)'], [6, '#ff5a4a']].forEach(([w, c]) => { ov.strokeStyle = c; ov.lineWidth = w; ov.beginPath(); ov.moveTo(a[0], a[1]); ov.quadraticCurveTo(mx, my, b[0], b[1]); ov.stroke(); }); ov.restore(); });
// marcas de golpe guardadas no tempo parado (aparecem congeladas e explodem quando o tempo volta)
const storedHit = (p, a, burst = 0) => FR.ov.push(() => { const c = scr(v3w(p)); ov.save(); ov.translate(c[0], c[1]); ov.globalAlpha = a; const R = 60 + burst * 260;
  ov.strokeStyle = '#ffffff'; ov.lineWidth = 8 - burst * 5; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + .2; ov.beginPath(); ov.moveTo(Math.cos(an) * R * .3, Math.sin(an) * R * .3); ov.lineTo(Math.cos(an) * R, Math.sin(an) * R); ov.stroke(); }
  ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 5; ov.beginPath(); ov.arc(0, 0, R * .32, 0, TAU); ov.stroke(); ov.restore(); });

// ---- posições-chave (coordenadas do set) ----
const W0 = [.6, 0, -1.9], D0 = [-1.9, 0, 1.5], K0 = [2.1, 0, 1.3];
const KR = 2.7, KA0 = Math.atan2(K0[0] - W0[0], K0[2] - W0[2]), KA1 = KA0 + 1.35;
const kOrb = (u) => orbit(W0, KR, lerp(KA0, KA1, sm(0, 2.5, u)));
const I1 = [-7.4, 2.4, -3.8], DJ = [-6.4, 2.4, -2.9];          // Davi pousa na ilha 1
const dRun = (u) => u < .9 ? [lerp(D0[0], -3.9, ease(u / .9)), 0, lerp(D0[2], .4, ease(u / .9))] : arcP([-3.9, 0, .4], DJ, 2.2, clamp((u - .9) / .9));
const BREL = .45;   // soltura da esfera no plano 3
const RICO = [-3.0, 1.6, -5.4], BACK = [W0[0] - .2, 1.3, W0[2] - .7];
const ball3 = (u, hand) => u < BREL ? null : u < .85 ? V(hand).lerp(V(RICO), easeIn((u - BREL) / .4)).toArray() : V(RICO).lerp(V(BACK), easeOut(clamp((u - .85) / .7)) * .72).toArray();
const DA = [-2.35, 1.05, -2.3];   // Davi congelado em pleno mergulho
const W1 = [-.7, 0, -1.7];      // Wallace embaixo do Davi (golpes)
const BF = [W0[0] - .25, 1.3, W0[2] - .55];   // esfera congelada nas costas do Wallace
const BRE = [W0[0] + .25, 1.25, W0[2] + .45];   // esfera reposicionada, virada para o Kael
const KS = orbit(W0, KR, KA1);    // onde o Kael terminou a órbita

// 1 — A queda: os dois caem girando, a gravidade vira, pousam na ilha; o Wallace lá na frente
SH[1] = ({ u, d }) => { OS(); const k = ease(clamp(u / 2.2));
  const fallD = clamp(u / 1.55), fallK = clamp((u - .2) / 1.6);
  const dp = u < 1.55 ? arcP([-.7, 6.6, 3.0], D0, .5, easeIn(fallD)) : D0, kp = u < 1.8 ? arcP([1.0, 7.6, 2.6], K0, .4, easeIn(fallK)) : K0;
  const dl = u - 1.55, kl = u - 1.8;
  dA(dp, faceTo(dp, W0), dl < 0 ? FALL : seq(dl, [[0, LAND], [.35, LAND], [.9, GUARD_D]]), { eyes: dl < 0 ? 'big' : 'squint' });
  kA(kp, faceTo(kp, W0), kl < 0 ? { ...FALL, lsh: [-2.2, 0, 1.1] } : seq(kl, [[0, LAND], [.3, LAND], [.9, { ...GUARD_D, rsh: [-1.3, 0, -.3] }]]), { eyes: kl < 0 ? 'big' : 'squint' });
  if (dl < 0) spinAir(davi(), (1 - easeOut(fallD)) * PI * 1.6); else onFloor(davi(), 0);
  if (kl < 0) spinAir(kael(), -(1 - easeOut(fallK)) * PI * 1.4); else onFloor(kael(), 0);
  if (dl >= 0 && dl < .14) sqz(davi(), -.22); if (kl >= 0 && kl < .14) sqz(kael(), -.22);
  snowBurst(D0, u, 1.55, { seed: 3 }); snowBurst(K0, u, 1.8, { seed: 4 });
  wA(W0, faceTo(W0, [0, 0, 1.4]) + (1 - sm(1.6, 2.6, u)) * .9, breathe(STAND_W, u)(u)); onFloor(wal(), 0); coatFlap(Math.sin(u * 3) * .06);
  // câmera: começa olhando o funil lá em cima (de cabeça pra baixo) e desce girando até enquadrar os três
  const c = [lerp(.2, .5, k), lerp(1.0, 2.3, k), lerp(8.6, 10.4, k)], l = [lerp(0, .1, k), lerp(5.2, 1.3, k), lerp(0, -.4, k)];
  hcam(c, l, { fov: lerp(64, 48, k), roll: lerp(PI * .55, 0, easeOut(clamp(u / 1.9))), hand: .03 });
  FR.shake = .03 * (decay(u, 1.55, 7) + decay(u, 1.8, 7)); FR.bars = 1;
  FR.ov.push(() => { if (u < 1.0) speedStreaks(PI / 2, .6 * (1 - u), { color: 'rgba(255,240,220,' }); });
};

// 2 — Abertura: o Kael corre em arco em volta do Wallace disparando unhas; o Wallace desvia, apara com a bengala; o Davi corre e salta para a ilha alta
const KF = [.7, 1.3, 1.9];
SH[2] = ({ u, d }) => { OS();
  // Kael: corrida em órbita, inclinado para dentro da curva; vira o tronco e dispara em cada tiro
  const kp = kOrb(u), run = RUN_D(u * 1.15), shotK = Math.max(...KF.map(f => pulse(u, f - .08, .34)));
  const kh = heading(kOrb, u), toW = faceTo(kp, W0);
  kA(kp, lerp(kh, toW, sm(0, .15, shotK)), shotK > .05 ? mixP(LEAN(run, .25), { ...run, ...{ rsh: SHOOT_K.rsh, rel: SHOOT_K.rel, spine: [.2, -.35, .2] } }, shotK) : LEAN(run, .28), { eyes: 'squint' }); onFloor(kael(), 0);
  KF.forEach((f, i) => armSmear(kael(), u, f - .05, .16, '255,90,70'));
  // as unhas: saem da ponta do dedo e voam reto; 1 e 3 passam raspando (desvio), 2 bate na bengala (faísca)
  scene.updateMatrixWorld(true);
  KF.forEach((f, i) => { const q = (u - f) / .28; if (q < 0 || q > (i === 1 ? 1 : 1.8)) return; const from = orbit(W0, KR, lerp(KA0, KA1, sm(0, 2.5, f)), 1.25), tgt = [W0[0] + (i === 0 ? -.35 : i === 2 ? .4 : .25), 1.25, W0[2]];
    const dir = V(tgt).sub(V(from)).normalize(), p = V(from).addScaledVector(dir, V(tgt).distanceTo(V(from)) * q); nailAt(i, p.clone().add(S.position), dir); nailFX(p.clone().add(S.position), V(from).lerp(p, .5).add(S.position), 1);
    if (i === 1) spark(tgt, u, f + .28); });
  // Wallace: gira para acompanhar o Kael; desvio para o lado, aparada com a bengala, passo lateral
  const wp = [W0[0] + sm(1.75, 2.1, u) * .35, 0, W0[2] - sm(1.75, 2.1, u) * .2];
  wA(wp, faceTo(wp, kp), seq(u, [[0, STAND_W], [.82, STAND_W], [.92, { ...DODGE_L, hy: .92, rsh: STAND_W.rsh }], [1.15, STAND_W], [1.45, STAND_W], [1.55, { ...STRIKE_W2, caneTilt: 1.2 }], [1.75, STAND_W], [2.0, { ...DODGE_R, hy: .92 }], [2.3, STAND_W]]), { eyes: 'squint' }); onFloor(wal(), 0);
  coatFlap(Math.sin(u * 4) * .08 + pulse(u, 1.5, .3) * .25);
  // Davi: corre e salta em arco para a ilha alta (fica no fundo do quadro)
  const dp = dRun(u), dj = clamp((u - .9) / .9);
  dA(dp, u < .9 ? heading(dRun, u) : faceTo(dp, W0), u < .9 ? LEAN(RUN_D(u * 1.2), -.2) : u < 1.8 ? JUMP : seq(u - 1.8, [[0, LAND], [.25, LAND], [.7, WIND_D]]), {});
  if (u >= .9 && u < 1.8) { air(davi()); spinAir(davi(), Math.sin(dj * PI) * .5); } else onFloor(davi(), u < .9 ? 0 : I1[1]);
  if (u >= 1.8 && u < 1.92) sqz(davi(), -.2); snowBurst(DJ, u, 1.8, { n: 30, R: 160 });
  // câmera na mão correndo por fora da órbita do Kael, olhando o Wallace
  frameCam([kp, wp], { hint: lerp(KA0, KA1, sm(0, 2.5, u)) - 1.0, pull: .4, fov: 46, elev: .12, hand: .045, minD: 5.5 }); FR.bars = 1;
  KF.forEach(f => { if (u > f && u < f + .05) FR.flash = .25; });
};

// 3 — Do alto da ilha, o Davi arremessa de cima para baixo; a esfera ricocheteia na pedra e vem pelas costas do Wallace
SH[3] = ({ u, d }) => { OS();
  dA(DJ, faceTo(DJ, W0), seq(u, [[0, WIND_D], [BREL - .12, { ...WIND_D, spine: [-.35, .8, 0] }], [BREL, OVER_THROW], [BREL + .25, FOLL_D], [1.0, FOLL_D], [1.25, DIVE]]), { eyes: 'squint', mouth: u > BREL - .1 && u < BREL + .3 ? 'o' : 'line' }); onFloor(davi(), I1[1]);
  armSmear(davi(), u, BREL - .05, .2); if (u > BREL - .03 && u < BREL + .08) sqz(davi(), .12);
  scene.updateMatrixWorld(true); const hand = worldOf(davi().rtip).sub(S.position).toArray();
  const bp = ball3(u, hand); if (bp) gsAt(v3w(bp), 1, { grow: clamp((u - BREL) / .2) }); else gsAt(worldOf(davi().rtip).add(V([0, .06, 0])), .8, { grow: .6 });
  spark(RICO, u, .85, '#fff4c0'); if (u > .85 && u < .9) FR.flash = .35;
  FR.ov.push(() => onoma('TÁC!', W * .3, H * .3, FR.t - u + .85, { size: 120, c1: '#ffffff', c2: '#ffd27a', dur: .45 }));
  kA(KS, faceTo(KS, W0), breathe({ ...SHOOT_K }, u)(u), { eyes: 'squint' }); onFloor(kael(), 0);
  wA(W0, faceTo(W0, KS) + sm(.9, 1.3, u) * .3, seq(u, [[0, STAND_W], [1.0, STAND_W], [1.25, TAP_UP]]), { eyes: 'squint' }); onFloor(wal(), 0);
  if (u < .62) { // atrás do Davi, de cima, olhando a ilha lá embaixo (plongée)
    const c = add3(DJ, [-2.3, 2.6, .9]); hcam(c, [lerp(-2.6, -.6, u / .62), 1.0, lerp(-2.6, -2.0, u / .62)], { fov: 56, hand: .03, roll: -.06 }); }
  else { // câmera presa na esfera
    const q = u - .62, bpp = bp ?? RICO, nx = ball3(Math.min(u + .05, 1.55), hand) ?? bpp; const dir = V(nx).sub(V(bpp)); if (dir.length() < 1e-3) dir.set(1, 0, 0); dir.normalize();
    const c = V(bpp).addScaledVector(dir, -1.5).add(V([.35, .35, .2])).toArray(); hcam(c, V(bpp).addScaledVector(dir, 2).toArray(), { fov: lerp(44, 56, clamp(q / .8)), hand: .02 }); FR.ov.push(() => speedStreaks(-.2, .5, {})); }
  if (u > .6 && u < .64) FR.flash = .3; FR.bars = 1;
};

// 4 — A bengala bate: tempo parado (9). Só o Wallace se mexe: tira a esfera do ar e vira para o Kael, anda em arco até o Davi congelado no mergulho e dá três golpes de bengala
const TS = .12, TLEN = 2.5, HITS = [1.62, 1.98, 2.32];
SH[4] = ({ u, d }) => { const frozen = u >= TS && u < TS + TLEN; OS({ freezeT: frozen ? G.T0[4] + TS : undefined });
  const wpath = (x) => x < .95 ? arcP(W0, [W0[0] - .15, 0, W0[2] - .2], 0, clamp(x / .6)) : arcP([W0[0] - .15, 0, W0[2] - .2], W1, 0, ease(clamp((x - .95) / .55)));
  const wp = wpath(u), walking = u > .95 && u < 1.5;
  // pose do Wallace: bate a bengala, estende a mão, pega a esfera, gira nos dedos, recoloca; anda; três golpes com o corpo inteiro
  const P = seq(u, [[0, TAP_UP], [TS, TAP_DN], [.35, STAND_W], [.55, REACH_W], [.8, { ...REACH_W, lel: [-1.1, 0, 0] }], [.95, REACH_W], [1.05, STAND_W],
    [1.45, STAND_W], [HITS[0] - .16, { ...STRIKE_W, caneTilt: 2.2 }], [HITS[0], { ...STRIKE_W2, caneTilt: -.6 }], [HITS[1] - .14, { ...STRIKE_W2, spine: [.3, .7, 0], caneTilt: -1.2 }], [HITS[1], { ...STRIKE_W, spine: [.25, -.6, 0], caneTilt: 1.6 }],
    [HITS[2] - .16, { ...STRIKE_W, rsh: [-2.8, 0, -.3], caneTilt: 2.8 }], [HITS[2], { ...STRIKE_W2, rsh: [-.3, 0, .2], spine: [.5, .3, 0], caneTilt: -.3 }], [2.7, STAND_W]]);
  wA(wp, walking ? heading(wpath, u) : u > 1.5 ? faceTo(wp, DA) : faceTo(wp, KS), walking ? { ...P6.RUN(u * .45, .45), ...P6.upper(STAND_W) } : P, { eyes: u > 1.5 ? 'angry' : 'squint' }); onFloor(wal(), 0);
  coatFlap(Math.sin(u * 3) * .05 + HITS.reduce((a, h) => a + pulse(u, h - .1, .3) * .3, 0));
  // Davi congelado no meio do mergulho, de cabeça para o Wallace
  dA(DA, faceTo(DA, W1), DIVE, { eyes: 'squint', mouth: 'o' }); spinAir(davi(), .55);
  kA(KS, faceTo(KS, W0), { ...SHOOT_K }, { eyes: 'squint' }); onFloor(kael(), 0);
  // unha congelada na frente do Kael
  const np = V(orbit(W0, KR - .7, KA1, 1.25)); nailAt(5, np.clone().add(S.position), V(W0).sub(np).normalize(), 0);
  // a esfera: congelada nas costas → na mão do Wallace (gira nos dedos) → recolocada no ar virada para o Kael
  scene.updateMatrixWorld(true); const lh = worldOf(wal().ltip ?? wal().rtip).add(V([0, .06, .05]));
  if (u < .62) gsAt(v3w(u < TS ? V(BF).lerp(V(BACK), 0).toArray() : BF), .9, { grow: .9 }); else if (u < .98) { placeSph(0, lh, FR.t * 12, 1, .3); } else gsAt(v3w(BRE), .8, { grow: .7 });
  // golpes guardados: marcas brancas e vermelhas ficam presas no ar em volta do Davi
  HITS.forEach((h, i) => { if (u > h) { const off = [[.15, .3, .2], [-.25, -.05, .25], [.05, -.35, .1]][i]; storedHit(add3(DA, off), Math.min(1, (u - h) / .08)); caneArc(u, h - .12, .2, add3(W1, [.6, 1.9, .1]), add3(DA, off)); spark(add3(DA, off), u, h, '#ffffff'); } });
  timeStop8(u, TS, TLEN, v3w([W0[0], 1.4, W0[2]]), 9);
  // câmera girando em volta do Wallace e do Davi congelado
  const ca = lerp(.2, 1.6, ease(clamp((u - .2) / 2.4)));
  frameCam(u < 1.0 ? [wp, BF, KS] : [wp, DA], { hint: ca, pull: .12, fov: 46, elev: .1, hand: frozen ? .012 : .03, minD: 5.6, lookY: u < 1.0 ? 1.0 : 1.3 }); FR.bars = 1;
  HITS.forEach(h => { FR.shake = Math.max(FR.shake || 0, .025 * decay(u, h, 9)); });
};

// 5 — O tempo volta: os três golpes chegam de uma vez. O Davi voa girando, quica e derrapa na neve; a esfera dispara no Kael, que se abaixa
const DS = [-3.7, 0, 1.0];
const dFly = (u) => { const q = clamp((u - .62) / .5); if (u < .62) return DA; if (u < 1.12) return arcP(DA, [-3.3, 0, -.5], .8, q); const s = clamp((u - 1.12) / .55); return [lerp(-3.3, DS[0], easeOut(s)), 0, lerp(-.5, DS[2], easeOut(s))]; };
SH[5] = ({ u, d }) => { OS();
  const uf = hitStop(u, [.05], .5);   // congelamento de mangá no impacto
  const dp = dFly(uf), flying = uf >= .62 && uf < 1.12, sliding = uf >= 1.12;
  dA(dp, faceTo(dp, W1), flying ? HIT_P : sliding ? seq(uf - 1.12, [[0, SKID], [.5, { ...SKID, hy: .55 }]]) : DIVE, { eyes: uf < .62 ? 'squint' : 'closed', mouth: 'o', hurt: 3 });
  if (uf < 1.12) spinAir(davi(), uf < .62 ? .55 : .55 + (uf - .62) * 11); else onFloor(davi(), 0);
  if (uf >= 1.12 && uf < 1.22) sqz(davi(), -.25);
  snowBurst([-3.3, 0, -.5], u, 1.12, { n: 60, R: 300, seed: 9 }); FR.ov.push(() => { if (sliding && uf < 1.7) { const c = scr(v3w(dp)); dustBurst(c[0], c[1] + 30, ((uf - 1.12) * 3) % 1, { n: 18, R: 140, col: '#ffffff', seed: 12, up: .3 }); } });
  wA(W1, faceTo(W1, dp), seq(uf, [[0, { ...STRIKE_W2, rsh: [-.3, 0, .2], spine: [.5, .3, 0], caneTilt: -.3 }], [.9, STAND_W]]), { eyes: 'angry' }); onFloor(wal(), 0);
  // a esfera reposicionada dispara no Kael; ele se abaixa e ela passa raspando por cima, fazendo a curva de volta
  const bq = clamp((uf - .62) / .55); const bp = V(BRE).lerp(V(add3(KS, [.6, 1.7, .9])), bq).toArray(); if (uf > .6 && uf < 1.2) gsAt(v3w(bp), 1, { grow: 1 });
  kA(KS, faceTo(KS, W0), seq(uf, [[0, SHOOT_K], [.6, SHOOT_K], [.75, DUCK], [1.2, DUCK], [1.6, { ...GUARD_D }]]), { eyes: 'big' }); onFloor(kael(), 0);
  if (u < .6) { // close de acerto em mangá no Davi
    frameCam([DA], { hint: faceTo(DA, W1) - PI / 2, pull: 1, minD: 3.8, fov: 40, elev: .08, lookY: 1.1, h: 1.0, hand: .01 }); FR.ov.push(() => { const c = scr(v3w(add3(DA, [0, 1.1, 0]))); mangaHit(c[0], c[1], (u - .05) / .9, { word: 'KRAC!', R: 560, rot: -.3, freeze: .55 }); });
    HITS.forEach((h, i) => { const off = [[.15, .3, .2], [-.25, -.05, .25], [.05, -.35, .1]][i]; storedHit(add3(DA, off), 1 - clamp((u - .05) / .3), clamp((u - .05) / .3)); }); }
  else { // câmera baixa, quase no chão, acompanhando o voo e a derrapagem (com chicote na entrada)
    frameCam([dp, KS], { hint: .5, pull: .5, fov: 46, elev: .03, h: .2, hand: .04, minD: 5.5, lookY: .9 }); FR.ov.push(() => whipSmear(1 - clamp((u - .6) / .15), -1)); }
  if (u > .55 && u < .6) impact(u, .55, [1, .4, .3], .06); FR.shake = .05 * decay(u, .6, 5) + .03 * decay(u, 1.12 + .5, 7); FR.bars = 1;
};

// 6 — Contra-ataque: o Davi levanta e pega a esfera que volta; os dois circulam o Wallace em sentidos opostos.
// batida 1: esfera do Davi, o Wallace se inclina pra trás (câmera lenta); 2: o Kael entra em arco, a bengala passa por cima dele;
// 3: unha à queima-roupa corta o sobretudo; 4: a esfera volta pra mão do Davi
const C2 = W1, R2 = 2.5;
const slow = (u) => u < 1.2 ? u : u < 1.65 ? 1.2 + (u - 1.2) * .35 : 1.2 + .45 * .35 + (u - 1.65);   // câmera lenta na esquiva
const dAng0 = Math.atan2(DS[0] - C2[0], DS[2] - C2[2]), kAng0 = Math.atan2(KS[0] - C2[0], KS[2] - C2[2]);
const dOrb = (s) => s < .6 ? V(DS).lerp(V(orbit(C2, R2, dAng0 - .15)), ease(clamp(s / .6))).toArray() : orbit(C2, R2, dAng0 - .15 - (s - .6) * .7);
const kOrb6 = (s) => s < 1.75 ? orbit(C2, lerp(Math.hypot(KS[0] - C2[0], KS[2] - C2[2]), R2, clamp(s / .6)), kAng0 + s * .55) : s < 2.05 ? V(orbit(C2, R2, kAng0 + 1.75 * .55)).lerp(V(orbit(C2, .95, kAng0 + 1.75 * .55 + .5)), ease((s - 1.75) / .3)).toArray()
  : s < 2.5 ? orbit(C2, .95, kAng0 + 1.75 * .55 + .5) : V(orbit(C2, .95, kAng0 + 1.75 * .55 + .5)).lerp(V(orbit(C2, 2.6, kAng0 + 1.75 * .55 + .7)), easeOut(clamp((s - 2.5) / .4))).toArray();
const B1 = 1.05, B2 = 2.0, B3 = 2.28, B4 = 3.0;
SH[6] = ({ u, d }) => { OS(); const s = slow(u);
  const dp = dOrb(s), kp = kOrb6(s);
  // Davi: levanta rápido, pega a esfera, circula; arremesso na batida 1; pega de volta na batida 4
  const PD = seq(s, [[0, { ...SKID, hy: .55 }], [.25, LAND], [.5, CATCH_D], [.7, GUARD_D], [B1 - .3, WIND_D], [B1, REL_D], [B1 + .25, FOLL_D], [B1 + .6, GUARD_D], [B4 - .25, GUARD_D], [B4, CATCH_D], [B4 + .3, GUARD_D]]);
  const moving = s > .6 && s < B1 - .3 || s > B1 + .6 && s < B4 - .25;
  dA(dp, moving ? lerp(heading(dOrb, s), faceTo(dp, C2), .65) : faceTo(dp, C2), moving ? { ...LEAN(RUN_D(s), -.2), ...P6.upper(GUARD_D) } : PD, { eyes: 'squint' }); onFloor(davi(), 0);
  armSmear(davi(), s, B1 - .05, .2);
  // Kael: circula, entra em arco, se abaixa sob a bengala, sobe disparando à queima-roupa, sai derrapando
  const PK = s < 1.75 ? LEAN(RUN_D(s * 1.1), .25) : s < 2.05 ? LEAN(RUN_D(s * 1.4), .1) : s < B3 ? DUCK : s < 2.5 ? POP_K : SKID;
  kA(kp, s < 1.75 ? lerp(heading(kOrb6, s), faceTo(kp, C2), .5) : faceTo(kp, C2), PK, { eyes: 'squint', mouth: s > B3 && s < 2.5 ? 'o' : 'line' }); onFloor(kael(), 0);
  if (s >= B3 && s < B3 + .1) sqz(kael(), .15);
  // Wallace: acompanha, inclina para trás na esfera, gira a bengala na horizontal, toma o corte, recua um passo
  const wp = s < B3 + .05 ? C2 : V(C2).lerp(V(add3(C2, V(C2).sub(V(kp)).normalize().toArray(), .4)), easeOut(clamp((s - B3) / .3))).toArray();
  const PW = seq(s, [[0, STAND_W], [B1 + .05, STAND_W], [B1 + .22, DODGE_BACK], [B1 + .55, DODGE_BACK], [B1 + .8, STAND_W], [B2 - .2, { ...STRIKE_W, caneTilt: 2.4 }], [B2, { ...STRIKE_W2, caneTilt: -1.4 }], [B3, { ...STRIKE_W2, caneTilt: -1.0 }], [B3 + .12, { ...HURT, hy: .92 }], [2.8, STAND_W]]);
  const look = s < 1.8 ? (s < B1 + .8 ? dp : kp) : kp; wA(wp, faceTo(wp, look), PW, { eyes: s > B3 && s < 2.7 ? 'big' : 'squint', mouth: s > B3 && s < 2.7 ? 'o' : 'line' }); onFloor(wal(), 0);
  coatFlap(Math.sin(s * 4) * .06 + pulse(s, B3, .4) * .4);
  if (s > B2 - .1 && s < B2 + .15) caneArc(s, B2 - .12, .22, add3(wp, [.8, 1.5, .3]), add3(wp, [-.8, 1.3, .6]));
  // esfera da batida 1: sai da mão, passa na frente do rosto do Wallace (inclinado), faz a curva por trás dele e volta (batida 4)
  scene.updateMatrixWorld(true); const hand = worldOf(davi().rtip).sub(S.position).toArray();
  if (s < .45) { const bp = V(add3(KS, [.6, 1.7, .9])).lerp(V(add3(DS, [0, 1.1, 0])), easeOut(clamp(s / .5))).toArray(); gsAt(v3w(bp), 1, { grow: 1 }); }
  else if (s < B1) gsAt(worldOf(davi().rtip).add(V([0, .06, 0])), .8, { grow: .7 });
  else if (s < B4) { const q = (s - B1) / (B4 - B1), a0 = Math.atan2(hand[0] - C2[0], hand[2] - C2[2]); const r = lerp(R2, .8, Math.sin(q * PI) * .9 + (q < .5 ? 0 : 0)), a = a0 + q * TAU * .92; const bp = orbit(C2, Math.max(.75, r), a, 1.6 + Math.sin(Math.min(1, q * 2.2) * PI) * .5);
    if (q > .9) { const t2 = (q - .9) / .1; const hp = worldOf(davi().rtip).sub(S.position); bp[0] = lerp(bp[0], hp.x, t2); bp[1] = lerp(bp[1], hp.y + .06, t2); bp[2] = lerp(bp[2], hp.z, t2); } gsAt(v3w(bp), 1, { grow: 1, perfect: q > .8 ? 1 : 0 }); }
  else gsAt(worldOf(davi().rtip).add(V([0, .06, 0])), 1, { grow: 1, perfect: 1 });
  // unha à queima-roupa: corta o sobretudo, o forro vermelho aparece
  if (s > B3 && s < B3 + .3) { scene.updateMatrixWorld(true); const from = worldOf(kael().rtip), tgt = worldOf(wal().spine).add(V([0, .4, 0])); const q = clamp((s - B3) / .1); const p = from.clone().lerp(tgt.clone().add(tgt.clone().sub(from).multiplyScalar(.8)), q); nailAt(0, p, tgt.clone().sub(from).normalize()); nailFX(p, from, 1); }
  spark(add3(wp, [0, 1.5, 0]), s, B3 + .05, '#ff6a5a');
  FR.ov.push(() => { onoma('TSC!', W * .7, H * .32, FR.t - u + (B3 - (s - u)), { size: 130, c1: '#ffffff', c2: '#ff5a4a', dur: .5 }); });
  impact(s, B3, [1, .35, .3], .06);
  // câmera: gira em volta do Wallace no sentido oposto dos dois; chicote do Wallace para o Davi na batida 4
  const ca = dAng0 + .9 + s * .35, base = orbit(C2, 5.6, ca, 1.45); let lk = [C2[0], 1.15, C2[2]];
  if (s > B4 - .35) { const t2 = ease(clamp((s - (B4 - .35)) / .2)); lk = V(lk).lerp(V(add3(dp, [0, 1.2, 0])), t2).toArray(); FR.ov.push(() => whipSmear(pulse(s, B4 - .35, .25), 1)); }
  const t2 = s > B1 + .05 && s < B1 + .55 ? sm(B1 + .05, B1 + .15, s) * (1 - sm(B1 + .45, B1 + .55, s)) : 0;
  if (t2 > .5) { const ad = Math.atan2(dp[0] - C2[0], dp[2] - C2[2]), ak = Math.atan2(kp[0] - C2[0], kp[2] - C2[2]); const cand = [ad + .8, ad - .8]; const df = (a) => Math.abs(Math.atan2(Math.sin(a - ak), Math.cos(a - ak))); const da = df(cand[0]) > df(cand[1]) ? cand[0] : cand[1]; hcam(add3(C2, [Math.sin(da) * 3.4, 2.1, Math.cos(da) * 3.4]), [C2[0], 1.9, C2[2]], { fov: 40, hand: .02 }); }
  else frameCam(s > B4 - .35 ? [dp, wp] : [dp, kp, wp], { hint: ca, pull: .45, fov: 48, elev: .12, hand: .045, minD: 5.5 });
  if (s > B1 + .05 && s < B1 + .55) FR.ov.push(() => focusLines(W / 2, H * .42, .5, { color: 'rgba(255,255,255,' }));
  FR.shake = .04 * decay(s, B3, 6); FR.bars = 1;
};

// 7 — O Wallace salta para trás, para fora da ilha, e cai na ilha de baixo, mais perto do centro. O contador cresce: 5 → 9 → 20
const I2T = [-2.6, -3.4, -9.4], WL = [-2.4, -3.4, -8.6];
SH[7] = ({ u, d }) => { OS();
  const W2 = add3(C2, [-.25, 0, -.3]), EDGE = [-1.5, 0, -4.2];
  const wpath = (x) => x < .35 ? V(W2).lerp(V(EDGE), ease(x / .35)).toArray() : x < 1.05 ? arcP(EDGE, WL, 1.0, (x - .35) / .7) : WL;
  const wp = wpath(u), inAir = u >= .35 && u < 1.05;
  wA(wp, faceTo(wp, [0, 0, 1.5]), u < .35 ? { ...P6.RUN(u * .9, .7), ...P6.upper(STAND_W) } : inAir ? LEAP_W : seq(u - 1.05, [[0, LAND_W], [.3, LAND_W], [.55, TAP_UP]]), { eyes: 'squint' });
  if (inAir) { air(wal()); spinAir(wal(), Math.sin((u - .35) / .7 * PI) * -.35); } else onFloor(wal(), u < .35 ? 0 : I2T[1]);
  coatFlap(inAir ? .55 + Math.sin(u * 14) * .12 : Math.sin(u * 3) * .06); if (u >= 1.05 && u < 1.15) sqz(wal(), -.2);
  snowBurst(WL, u, 1.05, { n: 40, R: 220 });
  dA(add3(DS, [1.2, 0, -.4]), faceTo(DS, WL), breathe(GUARD_D, u)(u), { eyes: 'squint' }); onFloor(davi(), 0); gsAt(worldOf(davi().rtip).add(V([0, .06, 0])), .8, { grow: .8 });
  kA(add3(KS, [-1.0, 0, -.2]), faceTo(KS, WL), breathe(SHOOT_K, u)(u), { eyes: 'squint' }); onFloor(kael(), 0);
  // câmera alta, na borda da ilha, olhando para o fundo do funil
  const k = ease(clamp(u / 1.4)); hcam([lerp(1.8, .6, k), lerp(2.2, 3.2, k), lerp(1.6, .8, k)], [lerp(-1.2, -2.4, k), lerp(.2, -5.5, k), lerp(-4, -10, k)], { fov: 52, hand: .03 });
  FR.ov.push(() => { const a = sm(.9, 1.1, u); if (a > 0) { const n = u < 1.2 ? '5' : u < 1.35 ? '9' : '20'; txt(n, W - 170, 520, { size: 170 * backOut(((u - .9) % .15) / .15 + .5), color: '#e8f0ff', stroke: 12, a }); txt('SEGUNDOS', W - 170, 620, { size: 42, color: '#e8f0ff', a }); } });
  FR.shake = .03 * decay(u, 1.05, 6); FR.bars = 1; FR.black = sm(d - .35, d - .02, u);
};

// =====================================================================
// PÓS DE CENA: giro no ar, achatamento, pés colados no chão da ilha certa, sombras de contato só na ilha principal
// =====================================================================
const LIVE8 = ['davi', 'daviBeat', 'kaelFull', 'wallace', 'wallaceHood'];
window.POSTFX = () => {
  (FR.lay || []).forEach(([Hm, r, l]) => layDown(Hm, r, l));
  liveCast(LIVE8);
  ROLLQ.forEach(([Hm, r, cy]) => { if (!Hm?.g.visible) return; const pv = Hm.g.position.clone().add(new THREE.Vector3(0, cy, 0)); const ax = camera.position.clone().sub(pv).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(ax, -r); Hm.g.position.sub(pv).applyQuaternion(q).add(pv); Hm.g.quaternion.premultiply(q); }); ROLLQ.length = 0;
  (FR.sq || []).forEach(([Hm, a]) => { if (!Hm?.g.visible) return; Hm.g.scale.x *= 1 - a * .55; Hm.g.scale.y *= 1 + a; });
  const BXX = new THREE.Box3();
  LIVE8.forEach(k => { const Hm = CH[k]; if (!Hm?.g.visible || AIR8.has(Hm) || !FLOOR.has(Hm)) return; Hm.g.updateMatrixWorld(true); let minY = Infinity; Hm.shoes.forEach(m => { BXX.setFromObject(m); minY = Math.min(minY, BXX.min.y); });
    const fy = S.position.y + FLOOR.get(Hm) + .005; if (isFinite(minY)) Hm.g.position.y += fy - minY; });
  LIVE8.forEach(k => { const Hm = CH[k]; if (!Hm?.g.visible) return; const p = Hm.g.position; if (Math.hypot(p.x - S.position.x, p.z - S.position.z) < 4.6 && (FLOOR.get(Hm) ?? (AIR8.has(Hm) ? 0 : -1)) === 0 && p.y - S.position.y < 2.4) contactShadow(k, Hm, false); });
  AIR8.clear(); FLOOR.clear();
  if (FR.bars) FR.ov.push(() => bars(FR.bars));
};
