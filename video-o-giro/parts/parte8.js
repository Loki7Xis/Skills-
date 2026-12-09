// O GIRO · Parte 8 (final) — "Rotação Infinita". PRÉVIA DE COREOGRAFIA: dentro do Olho Grande, luta em arcos, saltos entre ilhas,
// câmera que corre junto, golpes com corrente de corpo inteiro, contato com giro/quique/derrapagem, combos encadeados.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, pose, face, put, show, cam, proj, worldOf, clamp, lerp, ease, sm, backOut,
  txt, canvasTex, glowTex, cyl, box, newSet, lights, makeParticles, gradientBg, rng, mixGrade, easeOut, easeIn, onoma, impact, decay, focusLines, speedStreaks } = G;
const P6 = await import('./parte6.js');
const P7 = await import('./parte7.js');
for (const k in SH) delete SH[k];
const { setAct, davi, kael, layDown, lay, contactShadow, faceTo, seq, mixP, breathe, gsAt, placeSph, sphScreen, mangaHit, dustBurst, pulse, sqz, armSmear, scr,
  GUARD_D, WIND_D, REL_D, FOLL_D, CATCH_D, RUN_D, KNEE1, HURT, DODGE_L, DODGE_R, HIT_P, GUARD_P, goldSpin, sepiaPaper, engravedSpiral, irisMask, seqV, LIE } = P6;
const { wal, CANE, caneAt, NAILS, nailAt, nailFX, STAND_W, STRIKE_W, STRIKE_W2, REACH_W, TAP_UP, TAP_DN, SHOOT_K, WALK_W, drawNailHand } = P7;
import { liveCast, bars, filmFX, whipSmear, hitStop, ghostLimbs } from './fx.js';
const TAU = PI * 2, V = (a) => new THREE.Vector3(...a);


// ---- Davi de chapéu (Parte 8), Davi sem chapéu (depois do golpe) e o contorno do Davi feito de giro (fantasma dourado) ----
const DAVI_OPT = { placket: true, skin: G.SKIN, shirt: 0xd6cfc0, sleeve: 0xd6cfc0, longSleeve: true, vest: 0x6b4a32, pants: 0x3e3c46, hair: 0x352416, hairStyle: 'curly', longHair: true, beard: 0x6a4a32, loupe: true, belt: 0x3a2a1c };
CH.davi8 = G.makeHuman({ ...DAVI_OPT, hat: 0x3a2618, hatBand: 0x8a5a2a, beat: true }); CH.davi8n = G.makeHuman({ ...DAVI_OPT, beat: true });
CH.daviGhost = G.makeHuman({ ...DAVI_OPT, hat: 0x3a2618 }); ['davi8', 'davi8n', 'daviGhost'].forEach(k => scene.add(CH[k].g));
CH.daviGhost.mats.forEach(m => { m.transparent = true; m.opacity = .55; m.depthWrite = false; m.alphaToCoverage = false; }); CH.daviGhost.tintFix = 0xffcf6a;
let DEATH_T = 1e9;   // a partir daqui o Davi fica sem chapéu (o chapéu vira objeto)
const dv = () => FR.t >= DEATH_T ? CH.davi8n : CH.davi8;
const HAT = (() => { const g = new THREE.Group(), m = toon(0x3a2618); cyl(.34, .34, .025, m, { parent: g, ol: true, olt: .004 }, 24); cyl(.16, .19, .2, m, { pos: [0, .11, 0], parent: g, ol: true, olt: .004 }, 18); cyl(.195, .195, .04, toon(0x8a5a2a), { pos: [0, .04, 0], parent: g }, 18); scene.add(g); EXTRA.push(g); return g; })();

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
  { const g = group(S.I[1], [-.6, 0, -.7]); S.bell = g; [-1, 1].forEach(sd => box(.16, 2.6, .16, wood, { pos: [sd * .9, 1.3, 0], parent: g, ol: true, olt: .006 })); box(2.1, .18, .2, wood, { pos: [0, 2.6, 0], parent: g, ol: true, olt: .006 });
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
  // o anel de luz do centro, em volta da ilha de baixo (onde o tempo quase não passa)
  S.ring = group(S, [-2.6, -3.0, -9.4]); mesh(new THREE.TorusGeometry(2.6, .07, 10, 96), basic(0xfff4dc, { transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), { rot: [PI / 2, 0, 0], parent: S.ring, shadow: false });
  mesh(new THREE.TorusGeometry(2.6, .32, 10, 96), basic(0xffc070, { transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), { rot: [PI / 2, 0, 0], parent: S.ring, shadow: false });
  const glowT = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,245,220,.9)'); gr.addColorStop(.5, 'rgba(255,200,130,.3)'); gr.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  S.ringGlow = mesh(new THREE.PlaneGeometry(9, 9), basic(0xffffff, { map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), { rot: [-PI / 2, 0, 0], pos: [0, .05, 0], parent: S.ring, shadow: false });
}
let SETN = 'olho';
const OS = (o = {}) => { SETN = 'olho'; setAct('olho'); S.ring.children[1].visible = true; S.ringGlow.material.opacity = 1; const s = show('olho', o); FR.grade = { sat: 1.02, tint: [1.04, .97, 1.04], vig: .62, grain: .024, ca: .01, expo: 1.04 }; FR.bloom = .9; FR.dust = false; return s; };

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
const spinAir = (Hm, roll, cy = 1.1) => { (FR.roll ||= []).push([Hm, roll, cy]); air(Hm); };   // giro no plano da câmera, sem mudar a vista do boneco 2D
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
const dA = (p, ry, P, f = {}) => { put(dv(), SETN, p, ry); pose(dv(), P); face(dv(), { brows: 'angry', hurt: 2, ...f }); };
const kA = (p, ry, P, f = {}) => { put(kael(), SETN, p, ry); pose(kael(), P); face(kael(), { brows: 'angry', hurt: 2, ...f }); };
const wA = (p, ry, P, f = {}) => { put(wal(), SETN, p, ry); pose(wal(), { hy: .97, ...P }); face(wal(), { eyes: 'squint', brows: 'angry', mouth: 'line', ...f }); caneAt(wal(), P.caneTilt ?? clamp(.15 - ((P.rsh?.[0] ?? -.35) + .35) * 1.25 + (P.rsh?.[2] ?? 0) * .6, -.8, 3.1)); };
const coatFlap = (a) => { if (wal().coatTails) wal().coatTails.rotation.z = a; };
// tempo parado (9 s comprimidos na prévia): mundo azul-acinzentado, onda, contador
function timeStop8(u, t0, len, center, N = 9) { const k = clamp((u - t0) / .2) * (1 - clamp((u - t0 - len) / .2)); if (u < t0 - .05 || u > t0 + len + .3) return 0;
  FR.grade = mixGrade(FR.grade, { sat: .2, tint: [.8, .92, 1.2], vig: .85, grain: .035, ca: .02, expo: .9 }, k);
  if (u >= t0 && u < t0 + .07) FR.inv = 1; if (u >= t0 + len && u < t0 + len + .07) FR.inv = 1;
  FR.ov.push(() => { const c = center ? scr(center) : [W / 2, H * .45]; const e = u - t0;
    if (e > 0 && e < .8) { const R = easeOut(e / .8) * H * 1.2; ov.save(); ov.globalCompositeOperation = 'difference'; ov.fillStyle = `rgba(255,255,255,${.9 * (1 - e / .8)})`; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.fill(); ov.restore();
      ov.save(); ov.strokeStyle = `rgba(200,225,255,${1 - e / .8})`; ov.lineWidth = 18; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.stroke(); ov.restore(); }
    if (e > 0 && e < len) { const n = Math.max(1, N - Math.floor(e / len * N)); const pop = backOut(((e / len * N) % 1) / .3); ov.save(); ov.globalAlpha = .16 * k; ov.fillStyle = '#9ab8ff'; ov.fillRect(0, 0, W, H); ov.restore();
      if (N !== 0) { ov.save(); ov.translate(W - 170, 380); ov.strokeStyle = '#e8f0ff'; ov.lineWidth = 8; ov.beginPath(); ov.arc(0, 0, 80, 0, TAU); ov.stroke(); ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(Math.cos(-PI / 2 + e / len * TAU) * 62, Math.sin(-PI / 2 + e / len * TAU) * 62); ov.stroke(); ov.restore(); }
      if (N !== 0) txt(N > 0 ? String(n) : '∞', W - 170, 540, { size: 150 * Math.min(1.2, pop), color: '#e8f0ff', stroke: 12 }); } });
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
const B = {};
B.fall = (u) => { OS(); const k = ease(clamp(u / 2.2));
  const fallD = clamp(u / 1.55), fallK = clamp((u - .2) / 1.6);
  const dp = u < 1.55 ? arcP([-.7, 6.6, 3.0], D0, .5, easeIn(fallD)) : D0, kp = u < 1.8 ? arcP([1.0, 7.6, 2.6], K0, .4, easeIn(fallK)) : K0;
  const dl = u - 1.55, kl = u - 1.8;
  dA(dp, faceTo(dp, W0), dl < 0 ? FALL : seq(dl, [[0, LAND], [.35, LAND], [.9, GUARD_D]]), { eyes: dl < 0 ? 'big' : 'squint' });
  kA(kp, faceTo(kp, W0), kl < 0 ? { ...FALL, lsh: [-2.2, 0, 1.1] } : seq(kl, [[0, LAND], [.3, LAND], [.9, { ...GUARD_D, rsh: [-1.3, 0, -.3] }]]), { eyes: kl < 0 ? 'big' : 'squint' });
  if (dl < 0) spinAir(dv(), (1 - easeOut(fallD)) * PI * 1.6); else onFloor(dv(), 0);
  if (kl < 0) spinAir(kael(), -(1 - easeOut(fallK)) * PI * 1.4); else onFloor(kael(), 0);
  if (dl >= 0 && dl < .14) sqz(dv(), -.22); if (kl >= 0 && kl < .14) sqz(kael(), -.22);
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
B.orbit = (u) => { OS();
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
  if (u >= .9 && u < 1.8) { air(dv()); spinAir(dv(), Math.sin(dj * PI) * .5); } else onFloor(dv(), u < .9 ? 0 : I1[1]);
  if (u >= 1.8 && u < 1.92) sqz(dv(), -.2); snowBurst(DJ, u, 1.8, { n: 30, R: 160 });
  // câmera na mão correndo por fora da órbita do Kael, olhando o Wallace
  frameCam([kp, wp], { hint: lerp(KA0, KA1, sm(0, 2.5, u)) - 1.0, pull: .4, fov: 46, elev: .12, hand: .045, minD: 5.5 }); FR.bars = 1;
  KF.forEach(f => { if (u > f && u < f + .05) FR.flash = .25; });
};

// 3 — Do alto da ilha, o Davi arremessa de cima para baixo; a esfera ricocheteia na pedra e vem pelas costas do Wallace
B.throw = (u) => { OS();
  dA(DJ, faceTo(DJ, W0), seq(u, [[0, WIND_D], [BREL - .12, { ...WIND_D, spine: [-.35, .8, 0] }], [BREL, OVER_THROW], [BREL + .25, FOLL_D], [1.0, FOLL_D], [1.25, DIVE]]), { eyes: 'squint', mouth: u > BREL - .1 && u < BREL + .3 ? 'o' : 'line' }); onFloor(dv(), I1[1]);
  armSmear(dv(), u, BREL - .05, .2); if (u > BREL - .03 && u < BREL + .08) sqz(dv(), .12);
  scene.updateMatrixWorld(true); const hand = worldOf(dv().rtip).sub(S.position).toArray();
  const bp = ball3(u, hand); if (bp) gsAt(v3w(bp), 1, { grow: clamp((u - BREL) / .2) }); else gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), .8, { grow: .6 });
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
B.stop9 = (u0, L = TLEN) => { const o = L - TLEN, u = u0 < .95 ? u0 : u0 < 1.5 + o ? .95 + (u0 - .95) * .55 / (.55 + o) : u0 - o; const frozen = u0 >= TS && u0 < TS + L; OS({ freezeT: frozen ? FR.t - u0 + TS : undefined });
  const wpath = (x) => x < .95 ? arcP(W0, [W0[0] - .15, 0, W0[2] - .2], 0, clamp(x / .6)) : arcP([W0[0] - .15, 0, W0[2] - .2], W1, 0, ease(clamp((x - .95) / .55)));
  const wp = wpath(u), walking = u > .95 && u < 1.5;
  // pose do Wallace: bate a bengala, estende a mão, pega a esfera, gira nos dedos, recoloca; anda; três golpes com o corpo inteiro
  const P = seq(u, [[0, TAP_UP], [TS, TAP_DN], [.35, STAND_W], [.55, REACH_W], [.8, { ...REACH_W, lel: [-1.1, 0, 0] }], [.95, REACH_W], [1.05, STAND_W],
    [1.45, STAND_W], [HITS[0] - .16, { ...STRIKE_W, caneTilt: 2.2 }], [HITS[0], { ...STRIKE_W2, caneTilt: -.6 }], [HITS[1] - .14, { ...STRIKE_W2, spine: [.3, .7, 0], caneTilt: -1.2 }], [HITS[1], { ...STRIKE_W, spine: [.25, -.6, 0], caneTilt: 1.6 }],
    [HITS[2] - .16, { ...STRIKE_W, rsh: [-2.8, 0, -.3], caneTilt: 2.8 }], [HITS[2], { ...STRIKE_W2, rsh: [-.3, 0, .2], spine: [.5, .3, 0], caneTilt: -.3 }], [2.7, STAND_W]]);
  wA(wp, walking ? heading(wpath, u) : u > 1.5 ? faceTo(wp, DA) : faceTo(wp, KS), walking ? { ...P6.RUN(u * .45, .45), ...P6.upper(STAND_W) } : P, { eyes: u > 1.5 ? 'angry' : 'squint' }); onFloor(wal(), 0);
  coatFlap(Math.sin(u * 3) * .05 + HITS.reduce((a, h) => a + pulse(u, h - .1, .3) * .3, 0));
  // Davi congelado no meio do mergulho, de cabeça para o Wallace
  dA(DA, faceTo(DA, W1), DIVE, { eyes: 'squint', mouth: 'o' }); spinAir(dv(), .55);
  kA(KS, faceTo(KS, W0), { ...SHOOT_K }, { eyes: 'squint' }); onFloor(kael(), 0);
  // unha congelada na frente do Kael
  const np = V(orbit(W0, KR - .7, KA1, 1.25)); nailAt(5, np.clone().add(S.position), V(W0).sub(np).normalize(), 0);
  // a esfera: congelada nas costas → na mão do Wallace (gira nos dedos) → recolocada no ar virada para o Kael
  scene.updateMatrixWorld(true); const lh = worldOf(wal().ltip ?? wal().rtip).add(V([0, .06, .05]));
  if (u < .62) gsAt(v3w(u < TS ? V(BF).lerp(V(BACK), 0).toArray() : BF), .9, { grow: .9 }); else if (u < .98) { placeSph(0, lh, FR.t * 12, 1, .3); } else gsAt(v3w(BRE), .8, { grow: .7 });
  // golpes guardados: marcas brancas e vermelhas ficam presas no ar em volta do Davi
  HITS.forEach((h, i) => { if (u > h) { const off = [[.15, .3, .2], [-.25, -.05, .25], [.05, -.35, .1]][i]; storedHit(add3(DA, off), Math.min(1, (u - h) / .08)); caneArc(u, h - .12, .2, add3(W1, [.6, 1.9, .1]), add3(DA, off)); spark(add3(DA, off), u, h, '#ffffff'); } });
  timeStop8(u0, TS, L, v3w([W0[0], 1.4, W0[2]]), 9);
  // câmera girando em volta do Wallace e do Davi congelado
  const ca = lerp(.2, 1.6, ease(clamp((u0 - .2) / (L - .1))));
  frameCam(u < 1.0 ? [wp, BF, KS] : [wp, DA], { hint: ca, pull: .12, fov: 46, elev: .1, hand: frozen ? .012 : .03, minD: 5.6, lookY: u < 1.0 ? 1.0 : 1.3 }); FR.bars = 1;
  HITS.forEach(h => { FR.shake = Math.max(FR.shake || 0, .025 * decay(u, h, 9)); });
};

// 5 — O tempo volta: os três golpes chegam de uma vez. O Davi voa girando, quica e derrapa na neve; a esfera dispara no Kael, que se abaixa
const DS = [-3.7, 0, 1.0];
const dFly = (u) => { const q = clamp((u - .62) / .5); if (u < .62) return DA; if (u < 1.12) return arcP(DA, [-3.3, 0, -.5], .8, q); const s = clamp((u - 1.12) / .55); return [lerp(-3.3, DS[0], easeOut(s)), 0, lerp(-.5, DS[2], easeOut(s))]; };
B.krac = (u) => { OS();
  const uf = hitStop(u, [.05], .5);   // congelamento de mangá no impacto
  const dp = dFly(uf), flying = uf >= .62 && uf < 1.12, sliding = uf >= 1.12;
  dA(dp, faceTo(dp, W1), flying ? HIT_P : sliding ? seq(uf - 1.12, [[0, SKID], [.5, { ...SKID, hy: .55 }]]) : DIVE, { eyes: uf < .62 ? 'squint' : 'closed', mouth: 'o', hurt: 3 });
  if (uf < 1.12) spinAir(dv(), uf < .62 ? .55 : .55 + (uf - .62) * 11); else onFloor(dv(), 0);
  if (uf >= 1.12 && uf < 1.22) sqz(dv(), -.25);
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
B.counter = (u) => { OS(); const s = slow(u);
  const dp = dOrb(s), kp = kOrb6(s);
  // Davi: levanta rápido, pega a esfera, circula; arremesso na batida 1; pega de volta na batida 4
  const PD = seq(s, [[0, { ...SKID, hy: .55 }], [.25, LAND], [.5, CATCH_D], [.7, GUARD_D], [B1 - .3, WIND_D], [B1, REL_D], [B1 + .25, FOLL_D], [B1 + .6, GUARD_D], [B4 - .25, GUARD_D], [B4, CATCH_D], [B4 + .3, GUARD_D]]);
  const moving = s > .6 && s < B1 - .3 || s > B1 + .6 && s < B4 - .25;
  dA(dp, moving ? lerp(heading(dOrb, s), faceTo(dp, C2), .65) : faceTo(dp, C2), moving ? { ...LEAN(RUN_D(s), -.2), ...P6.upper(GUARD_D) } : PD, { eyes: 'squint' }); onFloor(dv(), 0);
  armSmear(dv(), s, B1 - .05, .2);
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
  scene.updateMatrixWorld(true); const hand = worldOf(dv().rtip).sub(S.position).toArray();
  if (s < .45) { const bp = V(add3(KS, [.6, 1.7, .9])).lerp(V(add3(DS, [0, 1.1, 0])), easeOut(clamp(s / .5))).toArray(); gsAt(v3w(bp), 1, { grow: 1 }); }
  else if (s < B1) gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), .8, { grow: .7 });
  else if (s < B4) { const q = (s - B1) / (B4 - B1), a0 = Math.atan2(hand[0] - C2[0], hand[2] - C2[2]); const r = lerp(R2, .8, Math.sin(q * PI) * .9 + (q < .5 ? 0 : 0)), a = a0 + q * TAU * .92; const bp = orbit(C2, Math.max(.75, r), a, 1.6 + Math.sin(Math.min(1, q * 2.2) * PI) * .5);
    if (q > .9) { const t2 = (q - .9) / .1; const hp = worldOf(dv().rtip).sub(S.position); bp[0] = lerp(bp[0], hp.x, t2); bp[1] = lerp(bp[1], hp.y + .06, t2); bp[2] = lerp(bp[2], hp.z, t2); } gsAt(v3w(bp), 1, { grow: 1, perfect: q > .8 ? 1 : 0 }); }
  else gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), 1, { grow: 1, perfect: 1 });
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
B.leap = (u, hold = 0) => { OS();
  const W2 = add3(C2, [-.25, 0, -.3]), EDGE = [-1.5, 0, -4.2];
  const wpath = (x) => x < .35 ? V(W2).lerp(V(EDGE), ease(x / .35)).toArray() : x < 1.05 ? arcP(EDGE, WL, 1.0, (x - .35) / .7) : WL;
  const wp = wpath(u), inAir = u >= .35 && u < 1.05;
  wA(wp, faceTo(wp, [0, 0, 1.5]), u < .35 ? { ...P6.RUN(u * .9, .7), ...P6.upper(STAND_W) } : inAir ? LEAP_W : seq(u - 1.05, [[0, LAND_W], [.3, LAND_W], [.55, TAP_UP]]), { eyes: 'squint' });
  if (inAir) { air(wal()); spinAir(wal(), Math.sin((u - .35) / .7 * PI) * -.35); } else onFloor(wal(), u < .35 ? 0 : I2T[1]);
  coatFlap(inAir ? .55 + Math.sin(u * 14) * .12 : Math.sin(u * 3) * .06); if (u >= 1.05 && u < 1.15) sqz(wal(), -.2);
  snowBurst(WL, u, 1.05, { n: 40, R: 220 });
  dA(add3(DS, [1.2, 0, -.4]), faceTo(DS, WL), breathe(GUARD_D, u)(u), { eyes: 'squint' }); onFloor(dv(), 0); gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), .8, { grow: .8 });
  kA(add3(KS, [-1.0, 0, -.2]), faceTo(KS, WL), breathe(SHOOT_K, u)(u), { eyes: 'squint' }); onFloor(kael(), 0);
  // câmera alta, na borda da ilha, olhando para o fundo do funil
  const k = ease(clamp(u / 1.4)); hcam([lerp(1.8, .6, k), lerp(2.2, 3.2, k), lerp(1.6, .8, k)], [lerp(-1.2, -2.4, k), lerp(.2, -5.5, k), lerp(-4, -10, k)], { fov: 52, hand: .03 });
  FR.ov.push(() => { const a = sm(.9, 1.1, u); if (a > 0) { const n = u < 1.2 ? '5' : u < 1.35 ? '9' : '20'; txt(n, W - 170, 520, { size: 170 * backOut(((u - .9) % .15) / .15 + .5), color: '#e8f0ff', stroke: 12, a }); txt('SEGUNDOS', W - 170, 620, { size: 42, color: '#e8f0ff', a }); } });
  FR.shake = .03 * decay(u, 1.05, 6); FR.bars = 1;
};


// ---- a unha da Rotação Infinita: unha dourada girando, anéis de rotação e rastro fino (nada de esfera) ----
const GNAIL = (() => { const g = new THREE.Group(); mesh(new THREE.ConeGeometry(.03, .12, 5), toon(0xffe08a, { emissive: 0xc88a1a, emissiveIntensity: .9 }), { rot: [PI / 2, 0, 0], parent: g, ol: true, olt: .004 }); scene.add(g); EXTRA.push(g); return g; })();
function gNailAt(p, dir) { GNAIL.visible = true; GNAIL.position.copy(p); GNAIL.lookAt(p.clone().add(dir)); GNAIL.rotateZ(FR.t * 60); }
function goldDisk(x, y, r, u, a = 1, rot = -.35) { ov.save(); ov.translate(x, y); ov.rotate(rot); ov.globalAlpha = a; const sq = .5;
  const g = ov.createRadialGradient(0, 0, 2, 0, 0, r * 1.4); g.addColorStop(0, 'rgba(255,250,230,.95)'); g.addColorStop(.35, 'rgba(255,215,130,.45)'); g.addColorStop(1, 'rgba(255,180,60,0)'); ov.fillStyle = g; ov.beginPath(); ov.ellipse(0, 0, r * 1.4, r * 1.4 * sq, 0, 0, TAU); ov.fill();
  [[.4, '#fffbe8', 22], [.7, '#ffe08a', -16], [1.0, '#ffbe3a', 11], [1.25, '#fff0c0', -8]].forEach(([k, c, sp]) => { const a0 = u * sp; ov.strokeStyle = c; ov.lineWidth = 5; ov.lineCap = 'round'; ov.beginPath(); ov.ellipse(0, 0, r * k, r * k * sq, 0, a0, a0 + 4.4); ov.stroke(); });
  ov.save(); ov.scale(.25 + .75 * Math.abs(Math.cos(u * 26)), 1); ov.fillStyle = '#fff4d0'; ov.strokeStyle = '#c8821a'; ov.lineWidth = 3; ov.beginPath(); ov.roundRect(-r * .2, -r * .3, r * .4, r * .52, [r * .19, r * .19, r * .08, r * .08]); ov.fill(); ov.stroke(); ov.fillStyle = 'rgba(255,255,255,.8)'; ov.beginPath(); ov.ellipse(-r * .06, -r * .1, r * .04, r * .12, 0, 0, TAU); ov.fill(); ov.restore(); ov.restore(); }
function goldNailFX(pw, fromw, u, a = 1, r = 34) { FR.ov.push(() => { const c = scr(pw), f0 = scr(fromw); ov.save(); ov.lineCap = 'round'; ov.globalAlpha = a; [[22, 'rgba(255,190,80,.3)'], [10, '#ffd86a'], [3, '#fff8e0']].forEach(([w, col]) => { ov.strokeStyle = col; ov.lineWidth = w; ov.beginPath(); ov.moveTo(f0[0], f0[1]); ov.lineTo(c[0], c[1]); ov.stroke(); }); ov.restore();
  const ang = Math.atan2(c[1] - f0[1], c[0] - f0[0]) + PI / 2; goldDisk(c[0], c[1], r, u, a, ang); }); }
// =====================================================================
// O EPISÓDIO: planos da narração (ids do roteiro). Os silêncios de luta ("post") usam as batidas acima.
// =====================================================================
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s])); const POST = (id) => TLS[id]?.post || 0;
const N8 = SETS.neve; DEATH_T = TLS[23].start + (TLS[23].dur - POST(23)) + 3.0;
const NS8 = (o = {}) => { SETN = 'neve'; setAct('neve'); const s = show('neve', o); FR.grade = { sat: 1.0, tint: [1.06, .98, 1.0], vig: .62, grain: .024, ca: .008, expo: 1.04 }; FR.bloom = .85; return s; };
const vN = (p) => V(p).add(N8.position);
// porta da capela derramando luz branca (a entrada do Olho) e o túmulo no alto da serra
const DOOR = mesh(new THREE.PlaneGeometry(1.6, 2.6), basic(0xffffff, { transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }), { pos: [0, 2.1, -17.9], parent: N8, shadow: false });
const GRAVE = group(N8, [8.5, 0, 4.5]); { const w = toon(0x5a3a22); box(.12, 1.3, .12, w, { pos: [0, .65, 0], parent: GRAVE, ol: true, olt: .005 }); box(.7, .1, .12, w, { pos: [0, 1.0, 0], parent: GRAVE, ol: true, olt: .005 }); mesh(new THREE.SphereGeometry(.7, 16, 10), toon(0xf4f6fa), { pos: [0, -.2, .9], scale: [1, .35, 1.4], parent: GRAVE }); }
GRAVE.visible = false;
const sub = (u, segs) => { let t0 = 0; for (const [len, f] of segs) { if (u < t0 + len || f === segs[segs.length - 1][1]) return f(u - t0, len); t0 += len; } };
const KS_ = orbit(W0, KR, KA1), KL = add3(KS_, [-1.0, 0, -.2]), DL = add3(DS, [1.2, 0, -.4]), WK2 = add3(KL, [-1.4, 0, 0]);
const I1T = [-7.4, 2.4, -3.8], KB = add3(I1T, [-.6, 1.4, -.7]), KLY = add3(I1T, [-.1, 0, .6]);
const JD = (() => { const dx = WK2[0] - DL[0], dz = WK2[2] - DL[2], L = Math.hypot(dx, dz); return [dx / L, 0, dz / L]; })();
const J0 = add3(WK2, JD, -2.4), J1 = add3(WK2, JD, 1.2), JH = 3.0;
const jump = (k) => arcP(J0, J1, JH, k);
const DD = [J0[0] + (J1[0] - J0[0]) * .62, 0, J0[2] + (J1[2] - J0[2]) * .62 + .35];
const KD = add3(DD, [.75, 0, .55]);
const WR = [-2.6, -3.4, -9.4];
const closeTo = (tw, off, o = {}) => { const t = tw.clone().sub(SETS[SETN].position); hcam([t.x + off[0], t.y + off[1], t.z + off[2]], [t.x, t.y, t.z], { fov: o.fov ?? 30, hand: o.hand ?? .01, roll: o.roll ?? 0 }); };
const title = (s1, u, t0, o = {}) => FR.ov.push(() => { const k = u - t0; if (k < 0 || k > (o.dur ?? 1.6)) return; const a = Math.min(1, k / .12) * (1 - sm((o.dur ?? 1.6) - .3, o.dur ?? 1.6, k)); txt(s1, W / 2, o.y ?? H * .2, { size: o.size ?? 96, color: o.color ?? '#ffd34a', a, scale: backOut(Math.min(1, k / .25)), stroke: 14 }); if (o.sub) txt(o.sub, W / 2, (o.y ?? H * .2) + (o.size ?? 96) * .95, { size: (o.size ?? 96) * .7, color: o.color ?? '#ffd34a', a, stroke: 12 }); });
// braço envelhecido do Wallace (desenhado por cima da manga e da mão esquerda)
function agedArm(a = 1) { if (a <= 0) return; scene.updateMatrixWorld(true); const w = wal(); const p1 = scr(worldOf(w.lel)), p2 = scr(worldOf(w.ltip ?? w.lel)), p0 = scr(worldOf(w.lsh));
  FR.ov.push(() => { ov.save(); ov.globalAlpha = a; ov.lineCap = 'round'; const r = rng(31); [[p0, p1], [p1, p2]].forEach(([A, Bq]) => { for (let i = 0; i < 9; i++) { const t = r(), x = lerp(A[0], Bq[0], t), y = lerp(A[1], Bq[1], t); ov.strokeStyle = 'rgba(70,60,52,.75)'; ov.lineWidth = 2.5; ov.beginPath(); ov.moveTo(x - 14, y - 4 + r() * 8); ov.quadraticCurveTo(x, y + 6, x + 14, y - 4 + r() * 8); ov.stroke(); } });
    const g = ov.createRadialGradient(p2[0], p2[1], 2, p2[0], p2[1], 46); g.addColorStop(0, 'rgba(170,160,140,.95)'); g.addColorStop(1, 'rgba(120,110,100,0)'); ov.fillStyle = g; ov.beginPath(); ov.arc(p2[0], p2[1], 46, 0, TAU); ov.fill();
    ov.strokeStyle = 'rgba(60,50,44,.9)'; ov.lineWidth = 3; for (let i = 0; i < 5; i++) { ov.beginPath(); ov.moveTo(p2[0] - 18, p2[1] - 12 + i * 6); ov.lineTo(p2[0] + 16, p2[1] - 10 + i * 6 + (i % 2) * 3); ov.stroke(); } ov.restore(); }); }
// linhas de giro em volta do contorno do Davi
function ghostLines(a, u) { if (a <= 0) return; const Hm = CH.daviGhost; if (!Hm.g.visible) return; scene.updateMatrixWorld(true); const c = scr(worldOf(Hm.spine)), hd = scr(worldOf(Hm.head)); const R = Math.max(60, Math.hypot(hd[0] - c[0], hd[1] - c[1]) * 2.2);
  FR.ov.push(() => { ov.save(); ov.globalAlpha = a; ov.lineCap = 'round'; for (let k = 0; k < 7; k++) { const rr = R * (.5 + k * .16), a0 = u * (2 + k * .4) * (k % 2 ? 1 : -1); ov.strokeStyle = ['#fff2c8', '#ffd27a', '#ffb84a'][k % 3]; ov.lineWidth = 6 - k * .5; ov.beginPath(); ov.ellipse(c[0], c[1] - R * .1, rr * .55, rr, .2, a0, a0 + 3.6); ov.stroke(); }
    ov.globalAlpha = a * .5; engravedSpiral(c[0], c[1], R * 1.2, u * 2, 1, '#ffe6a0', 5, 1); ov.restore(); }); }
// "Na real": pulsar
function pulsar(u, d) { ov.fillStyle = '#04030c'; ov.fillRect(0, 0, W, H); const r = rng(5); for (let i = 0; i < 220; i++) { ov.fillStyle = '#fff'; ov.globalAlpha = .2 + r() * .8; ov.fillRect(r() * W, r() * H, 2, 2); } ov.globalAlpha = 1;
  const cx = W / 2, cy = H * .5, a = u * 9; for (const sd of [0, PI]) { ov.save(); ov.translate(cx, cy); ov.rotate(a + sd); const g = ov.createLinearGradient(0, 0, 0, -H * .7); g.addColorStop(0, 'rgba(200,230,255,.9)'); g.addColorStop(1, 'rgba(120,160,255,0)'); ov.fillStyle = g; ov.beginPath(); ov.moveTo(-12, 0); ov.lineTo(-110, -H * .7); ov.lineTo(110, -H * .7); ov.lineTo(12, 0); ov.fill(); ov.restore(); }
  const g = ov.createRadialGradient(cx, cy, 4, cx, cy, 140); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#cfe4ff'); g.addColorStop(1, 'rgba(80,120,255,0)'); ov.fillStyle = g; ov.beginPath(); ov.arc(cx, cy, 140, 0, TAU); ov.fill();
  ov.strokeStyle = 'rgba(200,220,255,.5)'; ov.lineWidth = 3; for (let k = 0; k < 3; k++) { ov.beginPath(); ov.ellipse(cx, cy, 190 + k * 70, 40 + k * 14, -.3, a * (k + 1) * .3, a * (k + 1) * .3 + 4.5); ov.stroke(); }
  txt('NA REAL', W / 2, 300, { size: 92, color: '#ffc21a', scale: backOut(Math.min(1, u / .3)) });
  if (u > d * .3) txt('ATÉ 700 GIROS POR SEGUNDO', W / 2, H * .64, { size: 52, color: '#e8f0ff', a: sm(d * .3, d * .36, u) });
  if (u > d * .55) txt('POR MILHÕES DE ANOS', W / 2, H * .7, { size: 52, color: '#ffd34a', a: sm(d * .55, d * .6, u) }); }
// retângulos áureos e espiral de ouro enchendo a tela
function phiRects(x, y, k, rot = 0, a = 1) { ov.save(); ov.translate(x, y); ov.rotate(rot); ov.globalAlpha = a; let s = 40 * Math.pow(PHI6, k * 7); const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let cx = 0, cy = 0; ov.lineWidth = 5; for (let i = 0; i < 11; i++) { ov.strokeStyle = i % 2 ? '#ffd27a' : '#fff0c0'; const [dx, dy] = dirs[i % 4]; ov.strokeRect(cx - s / 2, cy - s / 2, s, s); cx += dx * s * .81; cy += dy * s * .81; s /= PHI6; }
  ov.restore(); engravedSpiral(x, y, 900 * k + 60, rot + u8 * 2, 1, '#ffe08a', 8, 1); }
let u8 = 0; const PHI6 = (1 + Math.sqrt(5)) / 2;
// mestre em sépia: silhueta simples arremessando a pedra que entra na terra girando
function masterSepia(u, d) { sepiaPaper(1); ov.save(); ov.fillStyle = 'rgba(70,46,24,.85)'; ov.fillRect(0, H * .66, W, H * .34);
  const x = W * .34, y = H * .66; ov.fillStyle = '#3a2410'; ov.beginPath(); ov.moveTo(x - 90, y); ov.lineTo(x - 40, y - 300); ov.lineTo(x + 40, y - 300); ov.lineTo(x + 90, y); ov.fill(); ov.beginPath(); ov.arc(x, y - 340, 46, 0, TAU); ov.fill();
  const k = clamp(u / (d * .45)); ov.lineWidth = 24; ov.lineCap = 'round'; ov.strokeStyle = '#3a2410'; ov.beginPath(); ov.moveTo(x + 30, y - 270); ov.lineTo(x + 30 + 130 * Math.cos(-.6 + k * 1.4), y - 270 + 130 * Math.sin(-.6 + k * 1.4)); ov.stroke();
  const sx = lerp(x + 150, W * .66, easeOut(k)), sy = k < 1 ? lerp(y - 260, y + 10, easeIn(k)) : y + 10 + clamp((u - d * .45) / (d * .3)) * 60; ov.fillStyle = '#2a1808'; ov.beginPath(); ov.arc(sx, sy, 22, 0, TAU); ov.fill();
  engravedSpiral(sx, sy, 60 + 340 * clamp((u - d * .4) / (d * .5)), u * 6, clamp((u - d * .35) / (d * .4)), '#2a1808', 7, .35); ov.restore();
  if (u > d * .55) txt('ROTAÇÃO INFINITA', W / 2, H * .2, { size: 88, color: '#ffd34a', a: sm(d * .55, d * .62, u), stroke: 12 }); filmFX(.8); }

// 1 — a porta de luz da capela; a queda para dentro do Olho; o pouso
SH[1] = ({ u, d }) => { const F = d - 3.2;
  if (u < 2.4) { NS8(); DOOR.visible = true; DOOR.material.opacity = .4 + sm(.8, 2.2, u) * .6; const k = u / 2.4;
    const dp = [-.5, .18 * Math.min(4, 1 + Math.floor(k * 4)), lerp(-14.2, -17.2, k)], kp = [.6, dp[1], lerp(-14.6, -17.5, k)];
    put(dv(), 'neve', dp, PI); pose(dv(), RUN_D(u)); face(dv(), {}); put(kael(), 'neve', kp, PI); pose(kael(), RUN_D(u + .3)); face(kael(), {}); onFloor(dv(), dp[1]); onFloor(kael(), kp[1]);
    cam('neve', [lerp(1.6, .6, k), 1.0, -8.2], [0, 1.9, -17], { fov: 46 }); FR.flash = sm(1.7, 2.4, u); FR.bars = 1; return; }
  if (u < F) { OS(); const k = (u - 2.4) / (F - 2.4); const y0 = lerp(16, 10, k);
    ['dv', 'kael'].forEach((n, i) => { const Hm = n === 'dv' ? dv() : kael(); const p = [i ? 1.1 : -.6, lerp(22, 12, k) - i * .8, -2 + i * .4]; put(Hm, 'olho', p, i ? .4 : -.3); pose(Hm, FALL); face(Hm, { eyes: 'big', mouth: 'o' }); spinAir(Hm, (u * (i ? -2.2 : 2.6)) % TAU); });
    hcam([0, y0 + 4, 4], [0, y0 - 6, -3], { fov: 70, roll: u * .9, hand: .04 }); FR.flash = 1 - sm(2.4, 2.7, u); FR.ov.push(() => speedStreaks(PI / 2, .7, { color: 'rgba(255,240,220,' })); FR.bars = 1; return; }
  B.fall(u - F); };
// 3 — dentro do Olho, a neve caía pra cima (plano de beleza) e o rosto do Davi maravilhado
const D3_SMILE = .9;
SH[3] = ({ u, d }) => { OS(); const k = u / d;
  dA(D0, faceTo(D0, W0) + Math.sin(u * .8) * .4, breathe(GUARD_D, u)(u), { eyes: 'big', mouth: u > d - D3_SMILE - .4 ? 'smile' : 'o' }); onFloor(dv(), 0);
  kA(K0, faceTo(K0, W0) - .3, breathe({ ...GUARD_D, head: [-.3, 0, 0] }, u)(u), { eyes: 'big' }); onFloor(kael(), 0);
  if (u < d - D3_SMILE) { const a = lerp(-.4, .5, k); hcam(orbit([0, 0, .5], 7.5, a, 2.2 + k), [0, 2.4 + k * 1.5, -1], { fov: 54, hand: .02 }); }
  else P6.faceCam(dv(), { dist: 2.2, fov: 26, dy: .05, side: -.2, strip: 0 });
  FR.bars = 1; };
// 5 — o Wallace caminhando sem pressa; olhos dos dois; investida; órbita do Kael; arremesso de cima com ricochete
const WWALK0 = [2.4, 0, -3.9];
const wWalk = (k) => [lerp(WWALK0[0], W0[0], k), 0, lerp(WWALK0[2], W0[2], k)];
// investida (3,6 s): esfera do Davi desviada pela bengala e voltando; o Kael pula a bengala baixa, dá a volta, dispara; o Wallace pega a unha entre os dedos
B.rush = (u) => { OS();
  const dpath = (x) => x < 2.0 ? orbit(W0, Math.hypot(D0[0] - W0[0], D0[2] - W0[2]), Math.atan2(D0[0] - W0[0], D0[2] - W0[2]) - Math.sin(x / 2.0 * PI) * .45) : D0;
  const dp = dpath(u); dA(dp, faceTo(dp, W0), seq(u, [[0, GUARD_D], [.3, WIND_D], [.55, REL_D], [.8, FOLL_D], [1.2, GUARD_D], [2.45, GUARD_D], [2.6, CATCH_D], [3.0, GUARD_D]]), { eyes: 'squint' }); onFloor(dv(), 0); armSmear(dv(), u, .5, .2);
  scene.updateMatrixWorld(true); const hand = worldOf(dv().rtip).sub(S.position).toArray();
  const bpos = (x) => { if (x < .55) return null; if (x < .85) return V(hand).lerp(V([W0[0] + .2, 1.5, W0[2] + .2]), (x - .55) / .3).toArray(); const q = clamp((x - .85) / 1.75); return orbit(W0, lerp(.6, 2.6, Math.sin(q * PI * .5)), Math.atan2(.2, .2) + q * 3.2, 1.5 + Math.sin(q * PI) * .4); };
  const bp = bpos(u); if (bp && u < 2.6) { const bb = u > 2.4 ? V(bp).lerp(V(hand), (u - 2.4) / .2).toArray() : bp; gsAt(v3w(bb), 1, { grow: 1 }); } else gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), .9, { grow: .8 });
  spark([W0[0] + .2, 1.5, W0[2] + .2], u, .85, '#ffe8a0');
  const kpath = (x) => x < 1.2 ? arcP(K0, [1.6, 0, -.4], 0, ease(x / 1.2)) : x < 1.75 ? arcP([1.6, 0, -.4], [-.6, 0, -2.6], 1.1, (x - 1.2) / .55) : x < 3.6 ? orbit(W0, lerp(1.3, KR, ease((x - 1.75) / 1.85)), Math.atan2(-.6 - W0[0], -2.6 - W0[2]) + ease((x - 1.75) / 1.85) * (KA0 - Math.atan2(-.6 - W0[0], -2.6 - W0[2]) + TAU) % TAU) : K0;
  const kp = kpath(u), kAir = u >= 1.2 && u < 1.75; kA(kp, u < 1.2 ? heading(kpath, u) : faceTo(kp, W0), u < 1.2 ? LEAN(RUN_D(u * 1.2), .2) : kAir ? JUMP : u < 1.9 ? LAND : u < 2.5 ? LEAN(RUN_D(u * 1.2), .25) : u < 2.75 ? { ...RUN_D(u), rsh: SHOOT_K.rsh, rel: SHOOT_K.rel } : LEAN(RUN_D(u * 1.2), .25), { eyes: 'squint' });
  if (kAir) spinAir(kael(), -Math.sin((u - 1.2) / .55 * PI) * 1.2); else onFloor(kael(), 0); if (u >= 1.75 && u < 1.87) sqz(kael(), -.2);
  if (u > 2.6 && u < 2.85) { const f = (u - 2.6) / .25; const from = V(kp).add(V([0, 1.25, 0])), to = V([W0[0], 1.6, W0[2]]); const p = from.clone().lerp(to, f); nailAt(0, p.clone().add(S.position), to.clone().sub(from).normalize()); nailFX(p.clone().add(S.position), from.clone().lerp(p, .4).add(S.position), 1); }
  if (u >= 2.85 && u < 3.4) { scene.updateMatrixWorld(true); const g = worldOf(wal().ltip ?? wal().rtip); nailAt(0, g, V([1, 0, 0]), 0); }
  const PW = seq(u, [[0, STAND_W], [.65, STAND_W], [.8, { ...STRIKE_W2 }], [1.0, STAND_W], [1.1, { ...STRIKE_W, rsh: [-1.2, 0, .9] }], [1.4, { ...STRIKE_W2, rsh: [-.6, 0, 1.2] }], [1.7, STAND_W], [2.7, STAND_W], [2.85, REACH_W], [3.3, REACH_W], [3.6, STAND_W]]);
  wA(W0, faceTo(W0, u < 1.1 ? dp : kp), PW, { eyes: 'squint' }); onFloor(wal(), 0); coatFlap(Math.sin(u * 4) * .06 + pulse(u, 1.3, .4) * .3);
  caneArc(u, 1.25, .25, add3(W0, [1.0, .5, .5]), add3(W0, [-1.0, .4, .6]));
  frameCam([dp, kp, W0], { hint: .2 + u * .4, pull: .35, fov: 48, elev: .12, hand: .045, minD: 6.0 }); FR.bars = 1; FR.shake = .03 * decay(u, .85, 8);
  FR.ov.push(() => { if (u > 2.85 && u < 3.3) onoma('TIC.', W * .7, H * .3, FR.t - u + 2.85, { size: 90, c1: '#ffffff', c2: '#c8d8ff', dur: .45 }); }); };
SH[5] = ({ u, d }) => { const S0 = d - POST(5);
  sub(u, [[S0, (v, L) => { OS(); const k = v / L; const wp = wWalk(ease(k)); wA(wp, k < .92 ? heading(wWalk, ease(k)) : faceTo(wp, [0, 0, 1.4]), { ...WALK_W(v), ...(k > .92 ? STAND_W : {}) }, { eyes: 'squint' }); onFloor(wal(), 0); coatFlap(Math.sin(v * 3) * .08);
      dA(D0, faceTo(D0, wp), breathe(GUARD_D, v)(v), { eyes: 'squint' }); kA(K0, faceTo(K0, wp), breathe(GUARD_D, v)(v), { eyes: 'squint' }); onFloor(dv(), 0); onFloor(kael(), 0);
      hcam([lerp(.2, .1, k), lerp(2.0, 1.8, k), lerp(7.0, 6.0, k)], [lerp(1.6, .6, k), 1.3, -2.8], { fov: 46, hand: .02 }); FR.bars = 1; }],
    [1.0, (v) => { OS(); dA(D0, faceTo(D0, W0), GUARD_D, { eyes: 'squint', brows: 'angry' }); wA(W0, faceTo(W0, [0, 0, 1.4]), STAND_W); onFloor(dv(), 0); P6.faceCam(dv(), { dist: 1.2 - v * .1, fov: 16, strip: 1 }); FR.ov.push(() => speedStreaks(0, .35, {})); }],
    [1.0, (v) => { OS(); kA(K0, faceTo(K0, W0), GUARD_D, { eyes: 'squint', brows: 'angry' }); wA(W0, faceTo(W0, [0, 0, 1.4]), STAND_W); onFloor(kael(), 0); P6.faceCam(kael(), { dist: 1.6 - v * .1, fov: 18, dy: .1, strip: 1 }); FR.ov.push(() => speedStreaks(0, .35, {})); }],
    [3.6, (v) => B.rush(v)], [3.0, (v) => B.orbit(v)], [9, (v) => B.throw(Math.min(v, 1.55))]]); };
// 8 — tempo parado de nove segundos (longo), KRAC, contra-ataque em círculo
SH[8] = ({ u, d }) => { const L = 8.5; sub(u, [[L + .3, (v) => B.stop9(v, L)], [1.8, (v) => B.krac(v)], [9, (v) => B.counter(Math.min(v, 3.55))]]); };
// 12 — o salto para a ilha de baixo; o contador cresce; parada de 20: o Wallace sobe, acerta o Kael e o tempo volta — o Kael voa até o sino
SH[12] = ({ u, d }) => { const S0 = d - POST(12); if (u < S0) return B.leap(u);
  const v = u - S0, TS2 = .15, TL2 = 2.55, fz = v >= TS2 && v < TS2 + TL2; OS({ freezeT: fz ? FR.t - v + TS2 : undefined });
  const wpath = (x) => x < .3 ? WL : x < 1.0 ? arcP(WL, WK2, 2.2, (x - .3) / .7) : WK2; const wp = wpath(v), wAir = v >= .3 && v < 1.0;
  wA(wp, faceTo(wp, KL), v < .3 ? seq(v, [[0, TAP_UP], [TS2, TAP_DN]]) : wAir ? LEAP_W : seq(v, [[1.0, LAND_W], [1.2, STAND_W], [1.45, REACH_W], [1.8, REACH_W], [2.05, { ...STRIKE_W, rsh: [-2.8, 0, -.4] }], [2.35, { ...STRIKE_W2, spine: [.5, .4, 0] }], [2.9, STAND_W]]), { eyes: 'angry' });
  if (wAir) { air(wal()); spinAir(wal(), Math.sin((v - .3) / .7 * PI) * .3); } else onFloor(wal(), v < .3 ? WL[1] : 0); coatFlap(wAir ? .5 : Math.sin(v * 3) * .06);
  const RES = TS2 + TL2; const kfly = clamp((v - RES) / .9); const kp = v < RES ? KL : v < RES + .9 ? arcP(add3(KL, [0, .3, 0]), KB, 1.2, kfly) : v < RES + 1.2 ? V(KB).lerp(V(KLY), ease((v - RES - .9) / .3)).toArray() : KLY;
  kA(kp, faceTo(kp, WK2), v < RES ? SHOOT_K : v < RES + 1.2 ? HIT_P : LIE, { eyes: v < RES ? 'squint' : 'closed', mouth: 'o', hurt: 3 });
  if (v >= RES && v < RES + 1.2) spinAir(kael(), (v - RES) * 9); else if (v >= RES + 1.2) { lay(kael(), 1.45); air(kael()); } else onFloor(kael(), 0);
  dA(DL, faceTo(DL, WK2), v < RES ? GUARD_D : { ...GUARD_D, head: [.2, 0, 0] }, { eyes: v < RES ? 'squint' : 'big', mouth: v > RES ? 'o' : 'line' }); onFloor(dv(), 0); gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), .8, { grow: .7 });
  if (v > 2.35) storedHit(add3(KL, [0, 1.2, .1]), v < RES ? 1 : 1 - clamp((v - RES) / .3), v < RES ? 0 : clamp((v - RES) / .3));
  timeStop8(v, TS2, TL2, v3w([WK2[0], 1.4, WK2[2]]), 20);
  if (v < RES) frameCam(v < 1.0 ? [wp, KL, DL] : [wp, KL], { hint: .3 + v * .3, pull: .25, fov: 46, elev: .14, hand: fz ? .012 : .03, minD: 5.5 });
  else if (v < RES + 1.0) frameCam([kp, KB], { hint: -.6, pull: .5, fov: 50, elev: .15, hand: .05, minD: 7 });
  else { hcam(add3(I1T, [3.2, 1.6, 3.4]), add3(I1T, [-.3, 1.0, 0]), { fov: 46, hand: .03 }); }
  if (v > RES + .88 && v < RES + .96) FR.flash = .6; FR.shake = .05 * decay(v, RES + .9, 5);
  FR.ov.push(() => { if (v > RES + .9 && v < RES + 2.2) { const c = scr(v3w(add3(KB, [0, .3, 0]))); const k2 = (v - RES - .9) / 1.3; ov.save(); ov.strokeStyle = `rgba(30,18,8,${1 - k2 * .5})`; ov.lineWidth = 5; const r = rng(77); for (let i = 0; i < 7; i++) { let x = c[0], y = c[1]; ov.beginPath(); ov.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - .5) * 70; y += 20 + r() * 30; ov.lineTo(x, y); } ov.stroke(); } ov.restore(); onoma('DONNN', W * .5, H * .3, FR.t - v + RES + .9, { size: 120, c1: '#ffe8a0', c2: '#c8822e', dur: 1.0 }); } });
  FR.bars = 1; };
// 14 — a esfera na mão do Davi; lembrança azul: a esfera girou um milímetro no tempo parado
SH[14] = ({ u, d }) => { OS(); const half = d * .48;
  dA(DL, faceTo(DL, WK2), { ...GUARD_D, rsh: [-1.1, 0, -.5], rel: [-1.5, 0, 0], head: [.35, 0, 0] }, { eyes: 'squint', brows: 'up' }); onFloor(dv(), 0);
  kA(KLY, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(kael(), 1.45); air(kael()); wA(WK2, faceTo(WK2, DL), breathe(STAND_W, u)(u)); onFloor(wal(), 0);
  scene.updateMatrixWorld(true); const h = worldOf(dv().rtip).add(V([0, .07, 0]));
  if (u < half) { placeSph(0, h, FR.t * 3, 1, .3); closeTo(h, [.45, .25, .9], { fov: 34 }); }
  else { const fzK = 1; placeSph(0, h, Math.floor((u - half) / .8) * .02, 1, .2); closeTo(h, [.35, .15, .75], { fov: 24 }); FR.grade = mixGrade(FR.grade, { sat: .2, tint: [.8, .92, 1.2], vig: .85, grain: .035, ca: .02, expo: .9 }, fzK);
    FR.ov.push(() => { const [x, y, R] = sphScreen(h); ov.save(); ov.strokeStyle = '#ffd34a'; ov.lineWidth = 7; ov.beginPath(); ov.arc(x, y, R * 1.25, -PI / 2, -PI / 2 + .25); ov.stroke(); ov.restore(); txt('1 mm', x + R * 1.5, y - R * 1.1, { size: 60, color: '#ffd34a', a: sm(half + .6, half + .9, u) }); });
    FR.ov.push(() => onoma('TIC', W * .3, H * .3, FR.t - u + half + .5, { size: 110, c1: '#ffffff', c2: '#ffd34a', dur: .6 })); }
  FR.bars = 1; };
SH[15] = ({ u, d }) => { show('science', { sub: [] }); FR.grade = GR.sci; FR.dust = false; FR.noAO = true; cam('science', [0, 0, 5], [0, 0, 0]); FR.ov.push(() => pulsar(u, d)); };
SH[16] = ({ u, d }) => { OS(); dA(DL, faceTo(DL, WK2), { ...GUARD_D, rsh: [-1.1, 0, -.5], rel: [-1.5, 0, 0], head: [.35, 0, 0] }, { eyes: 'squint' }); onFloor(dv(), 0); wA(WK2, faceTo(WK2, DL), STAND_W); onFloor(wal(), 0);
  scene.updateMatrixWorld(true); const h = worldOf(dv().rtip).add(V([0, .07, 0])); closeTo(h, [.5, .3, 1.1 - u * .08], { fov: 34 }); u8 = u;
  gsAt(h, 1, { grow: 1, perfect: sm(1, 2.5, u) }); FR.ov.push(() => { const [x, y] = sphScreen(h); phiRects(x, y, sm(.5, d, u), u * .3, .85); }); FR.bars = 1; };
SH[17] = ({ u, d }) => { show('science', { sub: [] }); FR.grade = GR.sci; FR.dust = false; FR.noAO = true; cam('science', [0, 0, 5], [0, 0, 0]); FR.ov.push(() => masterSepia(u, d - POST(17))); };
// 18 — o braço do Davi acendendo em dourado; corrida em arco e salto por cima do Wallace
SH[18] = ({ u, d }) => { OS(); const S0 = d - POST(18);
  if (u < S0) { dA(DL, faceTo(DL, WK2), seq(u, [[0, { ...GUARD_D, rsh: [-1.1, 0, -.5], rel: [-1.5, 0, 0] }], [S0 * .7, GUARD_D], [S0, WIND_D]]), { eyes: 'squint', brows: 'angry', mouth: u > S0 * .7 ? 'line' : 'o' }); onFloor(dv(), 0); wA(WK2, faceTo(WK2, DL), STAND_W); onFloor(wal(), 0);
    scene.updateMatrixWorld(true); const tip = worldOf(dv().rtip), el = worldOf(dv().rel), shd = worldOf(dv().rsh), ch = worldOf(dv().spine).add(V([0, .3, 0])); gsAt(tip.clone().add(V([0, .07, 0])), .8, { grow: .7 });
    frameCam([DL], { hint: faceTo(DL, WK2) + PI / 2, pull: 1, minD: 3.2, fov: 38, elev: .05, h: .6, lookY: 1.15, hand: .012 }); const gk = sm(S0 * .45, S0 * .9, u);
    FR.ov.push(() => { const pts = [tip, el, shd, ch].map(scr); ov.save(); ov.lineCap = 'round'; ov.shadowColor = '#ffc860'; ov.shadowBlur = 25; const r = rng(4); for (let k = 0; k < 5; k++) { ov.strokeStyle = `rgba(255,${210 + k * 8},120,${gk * (.9 - k * .12)})`; ov.lineWidth = 5 - k * .6; ov.beginPath(); ov.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 4; i++) { const q = Math.min(1, gk * 3 - (i - 1)); if (q <= 0) break; ov.lineTo(lerp(pts[i - 1][0], pts[i][0], q) + (r() - .5) * 26, lerp(pts[i - 1][1], pts[i][1], q) + (r() - .5) * 26); } ov.stroke(); } ov.restore(); });
    FR.bars = 1; return; }
  const v = u - S0, P = POST(18); const run = (x) => V(DL).lerp(V(J0), ease(x)).toArray(); const k = clamp((v - 1.6) / (P - 1.6)) * .45;
  const dp = v < 1.6 ? orbit(WK2, lerp(Math.hypot(DL[0] - WK2[0], DL[2] - WK2[2]), 2.4, v / 1.6), Math.atan2(DL[0] - WK2[0], DL[2] - WK2[2]) - Math.sin(v / 1.6 * PI) * .5) : jump(k);
  dA(dp, v < 1.6 ? lerp(heading((x) => orbit(WK2, 2.4, Math.atan2(DL[0] - WK2[0], DL[2] - WK2[2]) - Math.sin(x / 1.6 * PI) * .5), v), faceTo(dp, WK2), .3) : faceTo(dp, J1), v < 1.6 ? LEAN(RUN_D(v * 1.3), -.25) : JUMP, { eyes: 'squint' });
  if (v < 1.6) onFloor(dv(), 0); else spinAir(dv(), -k * 1.2);
  wA(WK2, faceTo(WK2, dp), STAND_W); onFloor(wal(), 0); gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), 1, { grow: 1 });
  frameCam([dp, WK2], { hint: -1.2 + v * .4, pull: .3, fov: 50, elev: .05, h: .5, hand: .05, minD: 6 }); FR.bars = 1; snowBurst(J0, v, 1.6, { n: 30 }); };
// 20 — Golden Spin: Breaker Ball do alto; o tempo para, mas a esfera continua; acerta o braço esquerdo, que envelhece
const ST20 = 1.35;
const ballLate = (x, hand, wp) => { const T = x - .95; const tgt = V(add3(wp, [0, 1.55, 0])); if (T < 0) return null; if (T < .4) return V(hand).lerp(tgt, T / .4 * .55).toArray(); const p0 = V(hand).lerp(tgt, .55); const q = clamp((T - .4) / 4.6); return p0.clone().lerp(tgt, ease(q)).add(V([Math.sin(q * PI) * -1.1, Math.sin(q * PI) * .3, Math.sin(q * PI) * .7])).toArray(); };
SH[20] = ({ u, d }) => { const fz = u >= ST20; OS({ freezeT: fz ? FR.t - u + ST20 : undefined });
  const k = u < ST20 ? lerp(.45, .62, u / ST20) : .62; const dp = jump(k);
  dA(dp, faceTo(dp, WK2), seq(Math.min(u, ST20), [[0, JUMP], [.6, { ...WIND_D, spine: [-.4, .8, 0] }], [.95, OVER_THROW], [1.2, FOLL_D]]), { eyes: 'squint', mouth: u > .8 && u < 1.3 ? 'o' : 'line' }); spinAir(dv(), -.35 - Math.min(u, ST20) * .2);
  armSmear(dv(), u, .92, .22); scene.updateMatrixWorld(true);
  // Wallace: bate a bengala, vê a esfera ainda girando, arregala os olhos, desvia, a esfera faz a curva e acerta o braço esquerdo; a bengala cai; ele cai de joelhos
  const HIT = 6.4; const wpath = (x) => x < 4.0 ? WK2 : x < 4.6 ? V(WK2).lerp(V(add3(WK2, [.9, 0, .5])), ease((x - 4.0) / .6)).toArray() : add3(WK2, [.9, 0, .5]); const wp = wpath(u);
  const PW = seq(u, [[0, STAND_W], [1.1, TAP_UP], [ST20, TAP_DN], [2.0, STAND_W], [3.0, { ...STAND_W, head: [.1, 0, 0] }], [4.0, { ...DODGE_R, hy: .9 }], [4.6, STAND_W], [HIT, { ...STAND_W, lsh: [-1.4, 0, .9], spine: [.2, 0, -.3] }], [HIT + .4, { ...HURT, hy: .9 }], [8.0, { ...KNEE1, rsh: [-.4, 0, -.3], lsh: [-1.2, 0, .5], lel: [-1.3, 0, 0] }]]);
  wA(wp, faceTo(wp, dp), PW, { eyes: u > 2.6 && u < 4.6 ? 'big' : u > HIT ? 'big' : 'squint', mouth: u > HIT ? 'o' : 'line' }); onFloor(wal(), 0); if (u > HIT + .5) { const cp = add3(wp, [.5, .03, .4]); CANE.visible = true; const q = clamp((u - HIT - .5) / .35); CANE.position.copy(v3w(add3(wp, [.45, lerp(1.0, .03, easeIn(q)), .3]))); CANE.rotation.set(0, .4, lerp(.15, PI / 2, easeIn(q))); }
  agedArm(sm(HIT + .1, HIT + 1.2, u));
  const hand = worldOf(dv().rtip).sub(S.position).toArray(); const bp = u < .95 ? null : ballLate(u, hand, wp);
  if (!bp) gsAt(worldOf(dv().rtip).add(V([0, .06, 0])), 1, { grow: 1, perfect: 1 }); else if (u < HIT) gsAt(v3w(bp), 1, { grow: 1, perfect: 1 });
  if (u < ST20) title('GOLDEN SPIN', u, .9, { sub: 'BREAKER BALL', dur: 1.6, size: 110 });
  timeStop8(u, ST20, 20, v3w([WK2[0], 1.4, WK2[2]]), 20);
  if (u < ST20) frameCam([dp, WK2], { hint: -.6, pull: .3, fov: 50, elev: -.05, h: .2, hand: .04, minD: 6 });
  else if (u < 2.6) frameCam([dp, WK2, bp ?? dp], { hint: .2, pull: .3, fov: 46, elev: .1, hand: .01, minD: 5.5 });
  else if (u < 4.0) { P6.faceCam(wal(), { dist: 1.6, fov: 20, dy: .05, side: .2, strip: 1 }); }
  else if (u < HIT) { const b = bp ?? WK2; const dir = V(add3(wp, [0, 1.55, 0])).sub(V(b)).normalize(); hcam(V(b).addScaledVector(dir, -1.4).add(V([.3, .3, .2])).toArray(), add3(wp, [0, 1.5, 0]), { fov: 44, hand: .015 }); }
  else frameCam([wp], { hint: faceTo(wp, dp) + .9, pull: 1, fov: 40, elev: .05, minD: 4.0, hand: .012, lookY: 1.2 });
  FR.ov.push(() => { if (u >= HIT && u < HIT + .9) { scene.updateMatrixWorld(true); const c = scr(worldOf(wal().lel)); mangaHit(c[0], c[1], (u - HIT) / .9, { word: 'GRAK!', R: 560, rot: .3 }); } });
  FR.bars = 1; };
// 23 — "Impossível…"; ainda no tempo parado, ele pega a bengala e golpeia o peito do Davi; o tempo volta; o Davi cai; o chapéu rola
const WKN = add3(WK2, [.9, 0, .5]);
SH[23] = ({ u, d }) => { const S0 = d - POST(23), STRK = S0 + 2.4, RES = S0 + 3.0, LAND = RES + 1.4, SHOUT = d - 1.0;
  const fz = u < RES; OS({ freezeT: fz ? TLS[20].start + ST20 : undefined }); const eAbs = TLS[23].start + u - (TLS[20].start + ST20); if (fz) timeStop8(eAbs, 0, 20, null, 20);
  if (u >= RES && u < RES + .07) FR.inv = 1;
  // o Davi: congelado no ar; o golpe fica guardado; quando o tempo volta, cai em câmera lenta, girando de costas, e bate na neve
  const dAir = jump(.62), fk = clamp((u - RES) / 1.4); const dp = u < RES ? dAir : arcP(dAir, DD, .35, easeIn(fk));
  if (u < RES) { dA(dp, faceTo(dp, WK2), FOLL_D, { eyes: 'squint' }); spinAir(dv(), -.47); }
  else if (u < LAND) { dA(dp, faceTo(dp, WK2), mixP(HIT_P, LIE, fk), { eyes: fk < .3 ? 'big' : 'closed', mouth: 'o', hurt: 3 }); spinAir(dv(), -.47 - fk * .98); }
  else { dA(DD, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(dv(), -1.45); air(dv()); }
  if (u >= LAND && u < LAND + .12) sqz(dv(), -.18);
  // o Wallace: levanta, pega a bengala, anda até embaixo do Davi, ergue a bengala devagar e golpeia o peito; depois vai embora
  const UNDER = add3(dAir, [.95, 0, .45]).map((c, i) => i === 1 ? 0 : c), AWAY = add3(UNDER, [1.8, 0, -1.6]);
  const wpath = (x) => x < S0 + .6 ? WKN : x < S0 + 1.6 ? V(WKN).lerp(V(UNDER), ease((x - S0 - .6))).toArray() : x < LAND + .2 ? UNDER : V(UNDER).lerp(V(AWAY), clamp((x - LAND - .2) / 1.4)).toArray(); const wp = wpath(u);
  const PW = seq(u, [[0, { ...KNEE1, rsh: [-.4, 0, -.3], lsh: [-1.2, 0, .5], lel: [-1.3, 0, 0] }], [S0 + .35, { ...KNEE1, rsh: [-.9, 0, -.2] }], [S0 + .6, STAND_W], [S0 + 1.6, STAND_W], [STRK - .15, { ...STRIKE_W, rsh: [-3.0, 0, -.25], lsh: [-.3, 0, .4], spine: [-.15, -.4, 0] }], [STRK, { ...STRIKE_W2, rsh: [-1.3, 0, .3], spine: [.5, .3, 0] }], [LAND, { ...STRIKE_W2, rsh: [-1.1, 0, .3], spine: [.4, .3, 0] }], [LAND + .5, STAND_W]]);
  const walking = u > S0 + .6 && u < S0 + 1.6 || u > LAND + .2;
  wA(wp, u > LAND + .2 ? faceTo(wp, AWAY) : faceTo(wp, dAir), walking ? { ...WALK_W(u), ...P6.upper(STAND_W) } : PW, { eyes: u < S0 ? 'big' : 'angry', mouth: u < S0 && Math.sin(u * 14) > 0 ? 'o' : 'line' }); onFloor(wal(), 0); agedArm(1);
  if (u < S0 + .45) { CANE.visible = true; CANE.position.copy(v3w(add3(WKN, [.45, .03, .3]))); CANE.rotation.set(0, .4, PI / 2); }
  // o chapéu: sai da cabeça na queda, gira no ar e pousa na neve ao lado dele
  if (u >= RES) { const q = clamp((u - RES) / 1.9); HAT.visible = true; const hp = V(add3(dAir, [0, 2.1, 0])).lerp(V(add3(DD, [1.5, .03, 1.0])), easeIn(q)).toArray(); hp[1] += Math.sin(q * PI) * .6; HAT.position.copy(v3w(hp)); HAT.rotation.set(q * 9 * (1 - q * .9), q * 3, 1.4 * Math.sin(q * PI)); if (q >= 1) HAT.rotation.set(0, 2, 0); }
  // golpe guardado no peito: marca presa no ar; quando o tempo volta, ela estoura
  scene.updateMatrixWorld(true); const chest = worldOf(dv().spine).add(V([0, .25, 0])).sub(S.position).toArray();
  if (u > STRK && u < RES + .35) storedHit(chest, u < RES ? 1 : 1 - (u - RES) / .35, u < RES ? 0 : (u - RES) / .35);
  if (u > STRK && u < STRK + .1) caneArc(u, STRK - .1, .2, add3(wp, [.4, 2.4, .2]), chest);
  // gotas de sangue subindo devagar na queda (câmera lenta)
  if (u >= RES && u < LAND + .3) FR.ov.push(() => { const c = scr(v3w(chest)); const r = rng(23); const k = (u - RES) / 1.7; ov.save(); for (let i = 0; i < 16; i++) { const a = r() * TAU, sp = 40 + r() * 160; ov.fillStyle = `rgba(150,12,18,${(1 - k) * .9})`; ov.beginPath(); ov.arc(c[0] + Math.cos(a) * sp * k, c[1] - 60 * k + Math.sin(a) * sp * k * .6, 4 + r() * 7, 0, TAU); ov.fill(); } ov.restore(); });
  // câmeras
  if (u < S0) frameCam([wp], { hint: faceTo(wp, dAir) - .8, pull: 1, fov: 36, elev: .0, minD: 3.6, hand: .01, lookY: .7, h: .6 });
  else if (u < S0 + 1.6) frameCam([wp, dAir], { hint: faceTo(wp, dAir) + PI / 2, pull: .4, fov: 46, elev: .1, minD: 5.5, hand: .01 });
  else if (u < STRK) { const k = (u - S0 - 1.6) / .8; frameCam([UNDER, dAir], { hint: faceTo(UNDER, dAir) + PI / 2, pull: .8, fov: lerp(48, 40, k), elev: -.12, h: .1, minD: 4.6, lookY: 1.6, hand: .006, roll: .1 }); }
  else if (u < RES) { frameCam([UNDER, dAir], { hint: faceTo(UNDER, dAir) + PI / 2, pull: .8, fov: 40, elev: -.12, h: .1, minD: 4.6, lookY: 1.6, hand: .002, roll: .1 }); impact(u, STRK, [1, .25, .2], .22); FR.ov.push(() => { if (u < STRK + .5) focusLines(W / 2, H * .35, .7, { color: 'rgba(255,255,255,' }); }); if (u > STRK + .22) FR.grade = mixGrade(FR.grade, { sat: 0, tint: [1, 1, 1], vig: .95, grain: .05, ca: .02, expo: .75 }, 1); }
  else if (u < LAND + .1) { frameCam([dp, DD], { hint: faceTo(DD, wp) + PI / 2, pull: .7, fov: 46, elev: .05, h: .4, minD: 5, lookY: .6, hand: .01 }); FR.grade = mixGrade(FR.grade, { sat: .45, tint: [1.04, .96, .95], vig: .8, grain: .03, ca: .012, expo: .95 }, 1); }
  else if (u < SHOUT) { frameCam([DD], { hint: faceTo(DD, wp) + 1.2, pull: 1, fov: 38, elev: .2, h: .3, minD: 3.4, lookY: .25, hand: .008 }); FR.grade = mixGrade(FR.grade, { sat: .45, tint: [1.04, .96, .95], vig: .85, grain: .03, ca: .012, expo: .92 }, 1); }
  // no alto da ilha do sino, o Kael levanta a cabeça e grita
  if (u >= SHOUT) { kA(KLY, faceTo(KLY, DD), { ...KNEE1, hy: .5, spine: [.1, 0, 0], head: [-.25, 0, 0], lsh: [-.8, 0, .5], rsh: [-.6, 0, -.5] }, { eyes: 'big', brows: 'sad', mouth: 'o', hurt: 3 }); onFloor(kael(), I1T[1]);
    P6.faceCam(kael(), { dist: 2.8, fov: 28, dy: .15, strip: 0 }); FR.ov.push(() => { onoma('DAVI!!', W * .5, H * .26, FR.t - u + SHOUT + .1, { size: 170, rot: -.1, c1: '#ffffff', c2: '#ff5a4a', dur: .9 }); speedStreaks(0, .3, {}); }); FR.shake = .02; }
  else { kA(KLY, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(kael(), 1.45); air(kael()); }
  snowBurst(DD, u, LAND, { n: 60, R: 320 }); FR.shake = Math.max(FR.shake || 0, .05 * decay(u, LAND, 6));
  FR.bars = 1; };
// 26 — o Kael chegou até ele
SH[26] = ({ u, d }) => { OS(); FR.grade = { sat: .95, tint: [1.08, .98, .9], vig: .7, grain: .024, ca: .008, expo: 1.0 };
  const kp = u < .6 ? arcP(add3(KD, [-1.6, 0, -2.0]), KD, 1.2, u / .6) : KD; kA(kp, faceTo(kp, DD), u < .6 ? JUMP : seq(u - .6, [[0, LAND], [.4, { ...KNEE1, rsh: [-1.2, 0, -.2], lsh: [-1.0, 0, .3] }]]), { eyes: 'big', brows: 'sad', mouth: 'o' });
  if (u < .6) { air(kael()); spinAir(kael(), -.4); } else onFloor(kael(), 0); if (u >= .6 && u < .72) sqz(kael(), -.2);
  dA(DD, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(dv(), -1.45); air(dv()); HAT.visible = true; HAT.position.copy(v3w([DD[0] + 1.6, .03, DD[2] + 1.0])); HAT.rotation.set(0, 2, 0);
  frameCam([DD, KD], { hint: 0, pull: .5, fov: 44, elev: .12, minD: 5.0, lookY: .6, hand: .02 }); FR.bars = 1; };
// 27 — o rosto do Davi; mão na mão: a última esfera e a espiral passando de um para o outro
const DYING = { hy: .4, lhip: [-1.45, 0, .2], rhip: [-1.45, 0, -.2], lkn: [.25, 0, 0], rkn: [.35, 0, 0], spine: [-.45, 0, .15], head: [-.35, .2, .15], lsh: [-.2, 0, .5], lel: [-.2, 0, 0], rsh: [-.9, 0, -.4], rel: [-.6, 0, 0] };
SH[27] = ({ u, d }) => { OS(); FR.grade = { sat: .95, tint: [1.08, .98, .9], vig: .72, grain: .026, ca: .008, expo: 1.0 }; const S0 = d - POST(27);
  dA(DD, faceTo(DD, KD), { ...DYING, rsh: u > S0 ? [-1.2, 0, -.2] : DYING.rsh }, { eyes: u < S0 ? 'squint' : 'closed', mouth: u < S0 ? 'smile' : 'line', hurt: 3 }); onFloor(dv(), 0);
  const trem = 1 - sm(S0 + 1.5, S0 + 3.0, u); kA(KD, faceTo(KD, DD), { ...KNEE1, rsh: [-1.25 + Math.sin(u * 40) * .05 * trem, 0, -.2], lsh: [-1.1, 0, .4] }, { eyes: 'squint', brows: 'sad', mouth: 'o' }); onFloor(kael(), 0);
  scene.updateMatrixWorld(true);
  if (u < S0) { const hd = worldOf(dv().head); const fa = faceTo(DD, KD) - 1.3; closeTo(hd, [Math.sin(fa) * 1.5, .9, Math.cos(fa) * 1.5], { fov: 26 }); FR.ov.push(() => { const c = scr(worldOf(dv().head)); ov.save(); ov.strokeStyle = 'rgba(150,20,20,.85)'; ov.lineWidth = 6; ov.beginPath(); ov.moveTo(c[0] + 30, c[1] + 70); ov.quadraticCurveTo(c[0] + 34, c[1] + 100, c[0] + 28, c[1] + 130); ov.stroke(); ov.restore(); }); }
  else { const hd = worldOf(dv().rtip), hk = worldOf(kael().rtip); frameCam([DD, KD], { hint: faceTo(DD, KD) + PI / 2, pull: 1, fov: 34, elev: .2, minD: 3.6, lookY: .5, h: .5, hand: .01 }); const q = sm(S0 + .6, S0 + 2.6, u);
    placeSph(0, hd.clone().lerp(hk, sm(S0 + .3, S0 + 1.2, u)).add(V([0, .06, 0])), FR.t * 6, 1, .5);
    FR.ov.push(() => { const a = scr(hd), b = scr(hk); for (let i = 0; i < 18; i++) { const t = (q * 1.4 - i * .05); if (t < 0 || t > 1) continue; const x = lerp(a[0], b[0], t) + Math.cos(t * 14 + i) * 40 * (1 - t), y = lerp(a[1], b[1], t) + Math.sin(t * 14 + i) * 40 * (1 - t) - Math.sin(t * PI) * 60; ov.fillStyle = `rgba(255,${200 + i * 3},120,${.9 - i * .04})`; ov.beginPath(); ov.arc(x, y, 10 - i * .4, 0, TAU); ov.fill(); }
      if (q > .7) { const [x, y, R] = sphScreen(hk); goldSpin(x, y, R * 1.6, sm(.7, 1, q), { grow: 1, perfect: 1 }); } }); }
  FR.bars = 1; };
// 29 — a mão solta; a esfera para de girar; o Wallace entra no anel de luz
SH[29] = ({ u, d }) => { OS(); const S0 = d - POST(29);
  if (u < S0 + .9) { FR.grade = { sat: .85, tint: [1.04, .98, .95], vig: .75, grain: .028, ca: .008, expo: .96 }; dA(DD, faceTo(DD, KD), { ...DYING, rsh: seqV(u, [[0, [-1.2, 0, -.2]], [.6, [-.2, 0, -.6]]]) }, { eyes: 'closed', hurt: 3 }); onFloor(dv(), 0);
    kA(KD, faceTo(KD, DD), { ...KNEE1, rsh: [-1.25, 0, -.2], lsh: [-1.1, 0, .4] }, { eyes: 'closed', brows: 'sad' }); onFloor(kael(), 0); scene.updateMatrixWorld(true);
    const b0 = worldOf(dv().rtip), roll = clamp((u - .5) / 1.0); const bp = b0.clone().lerp(v3w(add3(DD, [.6, .12, .7])), roll); bp.y = Math.max(bp.y, S.position.y + .12);
    const sp = Math.max(0, 1 - u / (S0 + .8)); placeSph(0, bp, FR.t * 12 * sp * sp + 0, 1, .2 * sp); closeTo(bp, [.3, .25, .85], { fov: 34 }); }
  else { const v = u - S0 - .9; const wp = V(add3(WR, [2.6, 0, 1.2])).lerp(V(WR), ease(clamp(v / 1.9))).toArray(); wA(wp, faceTo(wp, [-4, 0, -14]), { ...WALK_W(v * .7), lsh: [-.3, 0, .5], lel: [-.6, 0, 0] }, { eyes: 'squint' }); onFloor(wal(), WR[1]); agedArm(1);
    S.ringGlow.material.opacity = .15; hcam([1.5, 2.8, -2.2], add3(WR, [0, .6, -1]), { fov: 46, hand: .02 }); }
  FR.bars = 1; };
// 31 — "Agora o mundo vai esperar por mim. Pra sempre." e o plano-quadro de mangá do Kael (referência do usuário)
function epicKael(v, L) { OS(); FR.grade = { sat: 1.12, tint: [1.0, .9, 1.12], vig: .7, grain: .03, ca: .02, expo: 1.0 };
  const kp = add3(KD, [0, .9, 0]); kA(kp, faceTo(kp, WR) + .4, { ...HIT_P, rsh: [-1.6, 0, -.4], rel: [0, 0, 0], lsh: [-2.4, 0, 1.0], spine: [-.6, 0, .2], head: [-.3, 0, 0] }, { eyes: 'squint', mouth: 'line', hurt: 3 }); spinAir(kael(), .7 + v * .02);
  const g = CH.daviGhost; put(g, 'olho', add3(kp, [-.9, -.6, -1.2]), faceTo(kp, WR) + .4); g.g.scale.multiplyScalar(1.4); pose(g, { ...SHOOT_K, rsh: [-1.6, 0, -.4], rel: [0, 0, 0], spine: [.3, 0, .2] }); face(g, { eyes: 'squint', mouth: 'smile' }); spinAir(g, .55);
  g.mats.forEach(m => m.opacity = .7 * sm(.3, 1.3, v));
  frameCam([kp, add3(kp, [-.5, -.4, -.9])], { hint: faceTo(kp, WR) + .4 + PI / 2, pull: .8, fov: 50, elev: -.15, minD: 4.6, lookY: 1.3, roll: -.3, hand: .02, bias: [0, 0, 0] }); ghostLines(sm(.3, 1.3, v), v);
  FR.ov.push(() => { const r = rng(9); ov.save(); for (let i = 0; i < 4; i++) { ov.strokeStyle = 'rgba(255,215,120,.85)'; ov.lineWidth = 6; ov.save(); ov.translate(W * .5, H * .5); ov.rotate(-.5 + v * (.15 + i * .05) + i * .3); const s0 = 300 + i * 220; ov.strokeRect(-s0 / 2, -s0 / PHI6 / 2, s0, s0 / PHI6); ov.restore(); }
    for (let i = 0; i < 40; i++) { ov.fillStyle = `rgba(150,10,20,${.5 + r() * .5})`; ov.beginPath(); ov.arc(r() * W, r() * H, 3 + r() * 9, 0, TAU); ov.fill(); } ov.restore();
    const h = drawNailHand(v, { glow: 0, bg: false, at: [W * .3, H * .78], sc: 1.25, rot: .45 }); for (let i = 0; i < 9; i++) { const t = ((v * .8 + i / 9) % 1); const x = lerp(W * .3 + 60, h.fx, t), y = lerp(H * .98, h.fy, t); ov.strokeStyle = `rgba(255,${200 + i * 5},110,${.95 - t * .3})`; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(x, y, 160 * (1 - t * .7), 50 * (1 - t * .7), .45, 0, TAU); ov.stroke(); }
    goldDisk(h.fx, h.fy, 95, v, 1, .45); onoma('VRRRRM', W * .72, H * .62, FR.t - v + .3, { size: 140, rot: -.6, c1: '#ff7a5a', c2: '#c8100c', dur: L }); }); FR.bars = 1; }
SH[31] = ({ u, d }) => { const S0 = d - POST(31);
  if (u < S0) { OS(); wA(WR, faceTo(WR, [0, 0, 2]), seq(u, [[0, STAND_W], [S0 * .7, STAND_W], [S0, TAP_UP]]), { eyes: 'squint', mouth: Math.sin(u * 13) > 0 && u < S0 - .3 ? 'o' : 'line' }); onFloor(wal(), WR[1]); agedArm(1); S.ringGlow.material.opacity = .12;
    hcam(add3(WR, [1.4, .5, 4.2]), add3(WR, [0, 1.9, 0]), { fov: 46, hand: .02 }); FR.bloom = .6; S.ring.children[1].visible = false; FR.bars = 1; return; }
  epicKael(u - S0, d - S0); };
// 32 — "Obrigado… Davi." (dois painéis) e o tempo parado para sempre: 20… 60… ∞
const STOPINF = () => TLS[32].start + (TLS[32].dur - POST(32)) + 1.6;
SH[32] = ({ u, d }) => { const S0 = d - POST(32);
  if (u < S0) { OS(); kA(KD, faceTo(KD, WR), { ...SHOOT_K, rsh: [-1.4, 0, -.2] }, { eyes: 'squint', brows: 'sad', mouth: 'smile', hurt: 3 }); onFloor(kael(), 0); P6.faceCam(kael(), { dist: 2.4, fov: 26, side: .25, strip: 0 });
    FR.ov.push(() => { scene.updateMatrixWorld(true); const c = scr(worldOf(kael().head)); ov.save(); ov.strokeStyle = 'rgba(200,230,255,.9)'; ov.lineWidth = 7; ov.beginPath(); ov.moveTo(c[0] - 60, c[1] + 10); ov.quadraticCurveTo(c[0] - 64, c[1] + 60, c[0] - 58, c[1] + 110); ov.stroke(); ov.restore(); });
    FR.panels = [{ poly: [[0, 0], [W * .6, 0], [W * .42, H], [0, H]], at: null, zoom: 1.75, cy: .45, ox: -40 }, { poly: [[W * .6 + 18, 0], [W, 0], [W, H], [W * .42 + 18, H]], at: TLS[3].start + TLS[3].dur - .3, zoom: 1.75, cy: .45, ox: 40 }]; return; }
  const v = u - S0, fz = v >= 1.6; OS({ freezeT: fz ? STOPINF() : undefined });
  wA(WR, faceTo(WR, KD), v < .4 ? TAP_UP : TAP_DN, { eyes: 'squint' }); onFloor(wal(), WR[1]); agedArm(1);
  kA(KD, faceTo(KD, WR), SHOOT_K, { eyes: 'squint', hurt: 3 }); onFloor(kael(), 0); dA(DD, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(dv(), -1.45); air(dv());
  if (v > .4) timeStop8(v + 50, 0, 99, null, v > 1.6 ? -1 : 0); const kk = clamp((v - .4) / .3); if (v > .4) FR.grade = mixGrade(FR.grade, { sat: .15, tint: [.78, .9, 1.22], vig: .88, grain: .035, ca: .02, expo: .88 }, kk); if (v >= .4 && v < .47) FR.inv = 1;
  FR.ov.push(() => { if (v > .4 && v < 1.9) { const n = v < .8 ? '20' : v < 1.2 ? '60' : '∞'; txt(n, W / 2, H * .4, { size: 300 * backOut(((v - .4) % .4) / .4 + .3), color: '#e8f0ff', stroke: 16, a: 1 - sm(1.6, 1.9, v) }); } });
  const k = clamp((v - 1.6) / (POST(32) - 1.6)); hcam([lerp(KD[0] + 3, KD[0] + 1.2, k), lerp(2.6, 1.6, k), lerp(KD[2] + 4, KD[2] + 2.2, k)], add3(KD, [-.3, 1.2, -.3]), { fov: 46, hand: .006 });
  FR.bars = 1; };
// 35 — mas um giro perfeito carrega o próprio tempo: a unha dourada começa a girar no dedo congelado
SH[35] = ({ u, d }) => { OS({ freezeT: STOPINF() }); timeStop8(50, 0, 99, null, -1); FR.grade = mixGrade(FR.grade, { sat: .15, tint: [.78, .9, 1.22], vig: .88, grain: .035, ca: .02, expo: .88 }, 1);
  kA(KD, faceTo(KD, WR), SHOOT_K, { eyes: 'squint', hurt: 3 }); onFloor(kael(), 0); frameCam([KD], { hint: faceTo(KD, WR) + PI / 2, pull: 1, minD: 2.8, fov: 34, elev: .05, h: .9, lookY: 1.3, hand: .006 });
  FR.ov.push(() => { scene.updateMatrixWorld(true); const [x, y] = scr(worldOf(kael().rtip)); goldDisk(x, y, 40 + u * 10, u, sm(.2, 1.0, u)); onoma('TIC', W * .3, H * .3, FR.t - u + .3, { size: 110, c1: '#ffffff', c2: '#ffd34a', dur: .6 }); });
  FR.bars = 1; };
// 36 — "Rotação Infinita": o contorno do Davi atrás do Kael guiando a mira; a unha atravessa o mundo parado e acerta o Wallace
const NAILP = (x) => { const a = V(KD).add(V([0, 1.3, 0])), b = V(add3(WR, [.2, 1.7, .3])); const m1 = a.clone().lerp(b, .35).add(V([3.5, 2.0, 2.0])), m2 = a.clone().lerp(b, .75).add(V([-3.0, -.5, 2.5])); const t = x, it = 1 - t;
  return a.clone().multiplyScalar(it * it * it).add(m1.clone().multiplyScalar(3 * it * it * t)).add(m2.clone().multiplyScalar(3 * it * t * t)).add(b.clone().multiplyScalar(t * t * t)).toArray(); };
SH[36] = ({ u, d }) => { OS({ freezeT: STOPINF() }); FR.grade = { sat: .15, tint: [.78, .9, 1.22], vig: .88, grain: .035, ca: .02, expo: .88 }; const S0 = d - POST(36);
  kA(KD, faceTo(KD, WR), SHOOT_K, { eyes: 'squint', hurt: 3 }); onFloor(kael(), 0); dA(DD, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(dv(), -1.45); air(dv());
  const g = CH.daviGhost; const gp = add3(KD, [-.7, .05, -.7]); put(g, 'olho', gp, faceTo(KD, WR)); g.g.scale.multiplyScalar(1.3); pose(g, { ...SHOOT_K, spine: [.25, 0, 0] }); face(g, { eyes: 'squint', mouth: 'smile' }); onFloor(g, 0);
  const ga = u < S0 + 1.0 ? sm(0, .3, u) : 1 - sm(S0 + 1.0, S0 + 2.0, u) * .4; g.mats.forEach(m => m.opacity = .7 * ga); ghostLines(ga, u);
  const HIT = S0 + 5.2, q = clamp((u - S0) / 5.2); const np = NAILP(ease(q)), nq = NAILP(Math.min(1, ease(q) + .02));
  const wdodge = u > S0 + 2.0 ? Math.sin(clamp((u - S0 - 2.0) / 2.6) * PI) * 1.2 : 0; const wp = add3(WR, [wdodge, 0, wdodge * .3]);
  wA(wp, faceTo(wp, np), u < S0 + 1.5 ? TAP_DN : u < HIT ? { ...WALK_W(u * 1.5), ...P6.upper({ ...DODGE_L, hy: .92 }) } : { ...HIT_P, hy: .95 }, { eyes: u > S0 + 1.2 ? 'big' : 'squint', mouth: u > S0 + 1.2 ? 'o' : 'line' }); onFloor(wal(), WR[1]); agedArm(1);
  if (u >= S0 && u < HIT) { const p = V(np).add(S.position), dir = V(nq).sub(V(np)).normalize(); gNailAt(p, dir); goldNailFX(p, V(NAILP(Math.max(0, ease(q) - .07))).add(S.position), u); }
  title('ROTAÇÃO INFINITA', u, .1, { dur: S0 + .4, size: 104, y: H * .16 });
  if (u < S0) frameCam([KD, gp], { hint: faceTo(KD, WR) + 1.1, pull: .9, fov: 46, elev: .05, minD: 4.8, lookY: 1.2, hand: .006 });
  else if (u < HIT - .3) { const dir = V(nq).sub(V(np)).normalize(); frameCam([np, wp], { hint: .8, pull: .4, fov: 50, elev: .15, minD: 6, hand: .015 }); FR.ov.push(() => speedStreaks(0, .3, { color: 'rgba(255,230,160,' })); }
  else frameCam([wp], { hint: faceTo(wp, KD) + .5, pull: 1, fov: 40, minD: 4.2, elev: .05, hand: .01, lookY: 1.3 });
  FR.ov.push(() => { if (u >= HIT && u < HIT + 1.1) { scene.updateMatrixWorld(true); const c = scr(worldOf(wal().spine).add(V([0, .4, 0]))); mangaHit(c[0], c[1], (u - HIT) / 1.1, { word: 'TSC!', R: 640, rot: -.2, big: 1.3 }); } });
  FR.bars = 1; };
// 39 — o Wallace começa a girar e é puxado para o centro; o contorno do Davi se desfaz em espiral
SH[39] = ({ u, d }) => { OS({ freezeT: STOPINF() }); const k = clamp(u / (d - .6)); FR.grade = mixGrade({ sat: .15, tint: [.78, .9, 1.22], vig: .88, grain: .035, ca: .02, expo: .88 }, { sat: 1.0, tint: [1.08, .98, .9], vig: .7, grain: .024, ca: .01, expo: 1.05 }, sm(d - 1.2, d - .3, u));
  const c0 = V(WR), c1 = V([AX[0], -20, AX[2]]); const r = 2.2 * (1 - k), an = k * 14; const p = c0.clone().lerp(c1, easeIn(k)).add(V([Math.cos(an) * r, 0, Math.sin(an) * r])).toArray();
  wA(p, an, { ...HIT_P, hy: .95 }, { eyes: 'big', mouth: 'o' }); air(wal()); spinAir(wal(), u * u * 9); wal().g.scale.multiplyScalar(Math.max(.05, 1 - k * .9)); CANE.visible = false;
  const g = CH.daviGhost; const gp = add3(KD, [-.7, .05, -.7]); put(g, 'olho', gp, faceTo(KD, WR)); g.g.scale.multiplyScalar(1.3); pose(g, { ...SHOOT_K, spine: [.25, 0, 0] }); face(g, { eyes: 'closed', mouth: 'smile' }); onFloor(g, 0); g.mats.forEach(m => m.opacity = .3 * (1 - sm(.5, 2.2, u))); ghostLines(1 - sm(.3, 2.4, u), u * 3);
  kA(KD, faceTo(KD, WR), SHOOT_K, { eyes: 'squint', hurt: 3 }); onFloor(kael(), 0);
  hcam(add3(p, [2.6 + (1 - k) * 2, 2.2, 3.2 + (1 - k) * 2]), p, { fov: 46, hand: .02 });
  FR.ov.push(() => { const c = scr(V(p).add(S.position)); ov.save(); ov.strokeStyle = 'rgba(255,220,150,.8)'; ov.lineWidth = 6; for (let i = 0; i < 6; i++) { const rr = 40 + i * 45 * (1 - k * .5), a0 = u * (5 + i); ov.beginPath(); ov.arc(c[0], c[1], rr, a0, a0 + 2.4); ov.stroke(); } ov.restore(); });
  FR.bars = 1; };
// 40 — o tempo volta: a neve cai para baixo; o funil se fecha como um olho
SH[40] = ({ u, d }) => { OS(); const k = clamp(u / d); S.snow.update(-FR.t * 1.6, [0, 4, -4]); FR.grade = { sat: 1.0, tint: [1.08, 1.0, .92], vig: .66, grain: .022, ca: .008, expo: 1.06 };
  kA(KD, faceTo(KD, DD), seq(u, [[0, SHOOT_K], [1.2, GUARD_D], [2.4, { ...KNEE1, rsh: [-.6, 0, -.3] }]]), { eyes: 'squint', brows: 'sad' }); onFloor(kael(), 0); dA(DD, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(dv(), -1.45); air(dv());
  HAT.visible = true; HAT.position.copy(v3w([DD[0] + 1.6, .03, DD[2] + 1.0])); HAT.rotation.set(0, 2, 0);
  hcam([lerp(KD[0] + 2.5, KD[0] + 4.5, k), lerp(1.4, 6, k), lerp(KD[2] + 4, KD[2] + 9, k)], add3(KD, [0, lerp(1, 0, k), 0]), { fov: 46, hand: .02 });
  FR.ov.push(() => irisMask(1 - sm(d * .55, d - .2, u) * .999)); FR.black = sm(d - .4, d, u); FR.bars = 1; };
// 41 — na vila, o relógio da capela volta a andar
SH[41] = ({ u, d }) => { NS8({ clockT: FR.t * 1 }); cam('neve', [lerp(.8, .4, u / d), 3.4, -12.5], [0, 4.0, -18.2], { fov: 30 }); FR.black = 1 - sm(0, .6, u); FR.bars = 1; };
// 42 — o túmulo no alto da serra
SH[42] = ({ u, d }) => { NS8(); GRAVE.visible = true; const gp = [8.5, 0, 4.5]; HAT.visible = true; HAT.position.copy(vN([8.5, 1.36, 4.5])); HAT.rotation.set(0, .3, .1); placeSph(0, vN([8.5, .1, 5.0]), 0, 1, .25);
  put(kael(), 'neve', [8.0, 0, 6.6], faceTo([8, 0, 6.6], gp)); pose(kael(), breathe({ hy: .95, spine: [.15, 0, 0], head: [.25, 0, 0] }, u)(u)); face(kael(), { eyes: 'closed', brows: 'sad' }); onFloor(kael(), 0);
  const k = u / d; cam('neve', [lerp(12.2, 11.6, k), 1.5, lerp(9.0, 8.4, k)], [8.3, .9, 5.0], { fov: 40 }); FR.bars = 1; };
// 43 — e arremessou uma pedra, que gira dourada e some no céu
SH[43] = ({ u, d }) => { NS8(); GRAVE.visible = true; HAT.visible = true; HAT.position.copy(vN([8.5, 1.36, 4.5])); HAT.rotation.set(0, .3, .1); placeSph(0, vN([8.5, .1, 5.0]), 0, 1, .25);
  const REL = 1.4; put(kael(), 'neve', [8.0, 0, 6.6], faceTo([8, 0, 6.6], [6, 0, -12])); pose(kael(), seq(u, [[0, GUARD_D], [.6, { ...WIND_D }], [REL, REL_D], [REL + .3, FOLL_D], [REL + 1.5, GUARD_D]])); face(kael(), { eyes: 'squint', mouth: 'line' }); onFloor(kael(), 0);
  scene.updateMatrixWorld(true); const hand = worldOf(kael().rtip); let sp; if (u < REL) sp = hand.clone().add(V([0, .06, 0])); else { const q = (u - REL) / (d - REL); sp = hand.clone().lerp(vN([3, 14, -40]), easeOut(q)); }
  G.placeStone(sp, FR.t * 30, 1, 1); FR.ov.push(() => { const c = scr(sp); goldSpin(c[0], c[1], 30, 1 - sm(d - 1.0, d, u), { grow: 1, perfect: 1 }); });
  cam('neve', [lerp(10.6, 10.2, u / d), 1.0, 10.6], [lerp(7.6, 6.5, u / d), lerp(1.6, 4.0, u / d), 3.0], { fov: 46 }); FR.bars = 1; };
// 44 — O GIRO NUNCA PARA. FIM.
SH[44] = ({ u, d }) => { NS8(); cam('neve', [0, 6, 4], [8, 18, -40], { fov: 50 });
  FR.ov.push(() => { ov.fillStyle = '#000'; ov.fillRect(0, 0, W, H); const a = sm(.3, 1.0, u) * (1 - sm(d - 1.2, d - .2, u)); const a2 = a * sm(2.9, 3.4, u); txt('O GIRO', W / 2, H * .42, { size: 150, color: '#ffd34a', a: a2, stroke: 14 }); txt('NUNCA PARA.', W / 2, H * .5, { size: 120, color: '#ffd34a', a: a2, stroke: 14 }); txt('FIM', W / 2, H * .62, { size: 60, color: '#e8e0d0', a: a * sm(3.6, 4.2, u) }); }); };

// =====================================================================
// PÓS DE CENA: giro no ar, achatamento, pés colados no chão da ilha certa, sombras de contato só na ilha principal
// =====================================================================
const LIVE8 = ['davi8', 'davi8n', 'daviGhost', 'kaelFull', 'wallace', 'wallaceHood'];
window.POSTFX = () => {
  (FR.lay || []).forEach(([Hm, r, l]) => layDown(Hm, r, l));
  liveCast(LIVE8);
  (FR.roll || []).forEach(([Hm, r, cy]) => { if (!Hm?.g.visible) return; const pv = Hm.g.position.clone().add(new THREE.Vector3(0, cy, 0)); const ax = camera.position.clone().sub(pv).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(ax, -r); Hm.g.position.sub(pv).applyQuaternion(q).add(pv); Hm.g.quaternion.premultiply(q); });
  (FR.sq || []).forEach(([Hm, a]) => { if (!Hm?.g.visible) return; Hm.g.scale.x *= 1 - a * .55; Hm.g.scale.y *= 1 + a; });
  const BXX = new THREE.Box3();
  LIVE8.forEach(k => { const Hm = CH[k]; if (!Hm?.g.visible || AIR8.has(Hm) || !FLOOR.has(Hm)) return; Hm.g.updateMatrixWorld(true); let minY = Infinity; Hm.shoes.forEach(m => { BXX.setFromObject(m); minY = Math.min(minY, BXX.min.y); });
    const fy = S.position.y + FLOOR.get(Hm) + .005; if (isFinite(minY)) Hm.g.position.y += fy - minY; });
  LIVE8.forEach(k => { const Hm = CH[k]; if (!Hm?.g.visible) return; const p = Hm.g.position; if (Math.hypot(p.x - S.position.x, p.z - S.position.z) < 4.6 && (FLOOR.get(Hm) ?? (AIR8.has(Hm) ? 0 : -1)) === 0 && p.y - S.position.y < 2.4) contactShadow(k, Hm, false); });
  AIR8.clear(); FLOOR.clear();
  if (FR.bars) FR.ov.push(() => bars(FR.bars));
};
