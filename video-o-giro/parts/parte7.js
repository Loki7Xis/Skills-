// O GIRO · Parte 7 — "Cinco Segundos". Reaproveita cenários, personagens e efeitos da Parte 6 (import dinâmico).
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, makeHuman, pose, face, put, show, cam, wp, proj, worldOf, clamp, lerp, ease, sm, backOut, txt, canvasTex, glowTex, cyl, box } = G;
const P6 = await import('./parte6.js');
for (const k in SH) delete SH[k];
const { setAct, daviAt, kaelAt, davi, kael, groundFix, contactShadow, layDown } = P6;
const TAU = PI * 2;

// =====================================================================
// WALLACE — o Ômega: estancieiro imponente de sobretudo preto-azulado com forro vermelho, luvas brancas, bigode, cabelo prata
// =====================================================================
CH.wallace = makeHuman({ skin: 0xe8c0a0, shirt: 0x1c2030, sleeve: 0x161a28, longSleeve: true, coat: 0x161a28, coatLining: 0x8a1018, vest: 0x161a28, belt: 0x8a1a1a, collar: 0x161a28,
  pants: 0x1a1a22, shoes: 0x0e0c0c, hair: 0xc8ccd0, hairStyle: 'slick', brow: 0x9a9ea4, mustache: 0xb8bcc0, gloves: 0xf4f2ee, nscar: 0x8a3a3a, scale: [1.18, 1.25, 1.18] });
CH.wallaceHood = makeHuman({ hood: 0x16161e, shirt: 0x16161e, sleeve: 0x16161e, longSleeve: true, coat: 0x16161e, coatLining: 0x5a0a10, pants: 0x16161e, shoes: 0x0e0e14, skin: 0x5a4a48, hair: 0x2a2a30, brow: 0x2a2a30, mustache: 0x8a8e94, gloves: 0xf4f2ee, scale: [1.18, 1.25, 1.18] });
['wallace', 'wallaceHood'].forEach(k => scene.add(CH[k].g));
const wal = () => CH.wallace;
// bengala: haste preta e castão de bronze em espiral (segue a mão direita)
const CANE = (() => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(.018, .014, 1.05, 10), toon(0x0e0c0c), { pos: [0, -.5, 0], parent: g, ol: true, olt: .004 });
  mesh(new THREE.SphereGeometry(.045, 16, 12), toon(0xc8922e, { emissive: 0x3a2008, emissiveIntensity: .3 }), { pos: [0, .02, 0], parent: g, ol: true, olt: .004 }); mesh(new THREE.TorusGeometry(.035, .008, 6, 16), toon(0xe8c060), { rot: [PI / 2, 0, 0], pos: [0, -.03, 0], parent: g });
  cyl(.02, .02, .03, toon(0xc8922e), { pos: [0, -1.02, 0], parent: g }, 8); scene.add(g); EXTRA.push(g); return g; })();
function caneAt(Hm, tilt = .15) { scene.updateMatrixWorld(true); const h = worldOf(Hm.rtip); CANE.visible = true; CANE.position.copy(h).add(new THREE.Vector3(0, .02, .03)); CANE.rotation.set(0, 0, tilt); }

import { liveCast, bars, speedBg, filmFX, hitStop, whipSmear } from './fx.js';
const { goldSpin, gsAt, giroLayer, GOLDP, PHI, bands, goldArm, mangaHit, dustBurst, heartbeat, irisMask, sepiaPaper, engravedSpiral, faceCam, ballCam,
  seq, seqV, breathe, upper, GUARD_D, HOLD_D, WIND_D, REL_D, FOLL_D, CATCH_D, RUN_D, RUN, READY, HURT, KNEE1, LIE, THROW, pulse, sqz, armSmear, lay, placeSph, SPH, sphScreen, handD, scr, KST, faceTo, horse2, putH, rideOn, spirit } = P6;
const { focusLines, speedStreaks, onoma, impact, decay, zoomPunch, halftone, mixGrade, rng, easeOut, easeIn, v3, VCLOSE: _V, frameNo, circle, line } = G;
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s])); const POST = (id) => TLS[id]?.post || 0;
const S_ = (id, d) => d - POST(id);   // fim da fala do plano

// =====================================================================
// A VILA AO AMANHECER: céu de inverno, sol baixo atrás da capela (contraluz), neblina; o OLHO GRANDE girando no céu atrás da serra;
// relógio na torre da capela; escadaria. A neve e a fumaça podem CONGELAR (tempo parado).
// =====================================================================
const DAWN = gradientBg2([[0, '#141c3a'], [.35, '#3a3a6a'], [.6, '#b0708a'], [.78, '#f0a070'], [1, '#ffe0b0']]);
function gradientBg2(st) { return G.gradientBg(st); }
const N = SETS.neve;
{ // escadaria e relógio da capela
  const ch = N.children.find(c => c.isGroup && c.position.z === -22) ?? N; for (let i = 0; i < 4; i++) box(3.2 - i * .3, .18 * (i + 1), .4, toon(0xd8d4cc), { pos: [0, .09 * (i + 1), -16.2 - i * .4], parent: N, ol: true, olt: .005 });
  const clkT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, TAU); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 10; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 100, w / 2 + Math.sin(a) * 100); g.lineTo(w / 2 + Math.cos(a) * 114, w / 2 + Math.sin(a) * 114); g.stroke(); } });
  N.clock = mesh(new THREE.CircleGeometry(.62, 32), basic(0xffffff, { map: clkT }), { pos: [0, 4.0, -18.55 + 3.4 + .82 - 22 + 22], parent: N, shadow: false }); N.clock.position.set(0, 4.0, -22 + 3.4 + .82);
  N.hands = [0, 1].map(i => { const h = group(N, [0, 4.0, -22 + 3.4 + .84]); box(.04, i ? .5 : .34, .02, basic(0x1a1008), { pos: [0, i ? .22 : .15, 0], parent: h, shadow: false }); return h; });
  // o Olho Grande: disco de nuvem em espiral gigante + partículas girando, atrás da serra
  const eyeT = canvasTex(1024, 1024, (g, w) => { const c = w / 2; const gr = g.createRadialGradient(c, c, 10, c, c, c); gr.addColorStop(0, 'rgba(20,16,30,1)'); gr.addColorStop(.18, 'rgba(60,50,80,.95)'); gr.addColorStop(.55, 'rgba(200,190,210,.75)'); gr.addColorStop(1, 'rgba(240,220,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
    const r = rng(12); for (let k = 0; k < 14; k++) { g.strokeStyle = k % 3 ? 'rgba(255,255,255,.35)' : 'rgba(255,200,150,.45)'; g.lineWidth = 10 + r() * 26; g.beginPath(); for (let i = 0; i <= 120; i++) { const th = i / 120 * 5.5 + k * .45, rr = 40 + i * 3.6; g.lineTo(c + Math.cos(th) * rr, c + Math.sin(th) * rr); } g.stroke(); } });
  N.eye = mesh(new THREE.PlaneGeometry(1, 1), basic(0xffffff, { map: eyeT, transparent: true, depthWrite: false, fog: false }), { pos: [34, 30, -90], scale: [110, 110, 1], parent: N, shadow: false }); N.eye.renderOrder = -1; N.eye.lookAt(new THREE.Vector3(2900, 2, 0));
  N.eyeP = P6.makeVortex ? null : null;
  N.mist = makeParticlesN(); function makeParticlesN() { const P = G.makeParticles({ n: 160, size: 2.4, color: 0xe8e0f0, box: [40, 2, 30], vel: [.25, 0, 0], wob: .4, opacity: .22, seed: 171 }); N.add(P); return P; }
  N.onShow = (o = {}) => { const ft = o.freezeT ?? FR.t; N.snow.update(ft, [0, 6, -8]); N.mist.update(ft, [0, .6, -8]); N.smoke?.forEach(P => P.update(ft, [P.base.x + .3, P.base.y + 2, P.base.z])); N.lampGlow?.forEach((g, i) => g.material.opacity = .6 + Math.sin(ft * 5 + i) * .08);
    N.eye.rotation.z = -ft * (o.eyeSpeed ?? .05); const sec = o.clockT ?? ft; N.hands[0].rotation.z = -sec / 3600 * TAU - 1.2; N.hands[1].rotation.z = -sec / 60 * TAU;
    scene.background = DAWN; if (N.l) { N.l.d.color.set(o.cold ? 0xc8d4f0 : 0xffc090); N.l.d.intensity = o.cold ? 1.2 : 1.9; N.l.d.position.set(-3, 5, -30); N.l.h.color.set(0xb8c4e0); N.l.h.intensity = 1.2; } };
}
const NS = (o = {}) => { setAct('neve'); const s = show('neve', o); FR.grade = { ...GR.gold, tint: [1.06, .98, 1.02], sat: 1.0, vig: .62 }; FR.bloom = .85; FR.rays = true; return s; };

// ---- posições na rua (coordenadas do set) ----
const WP = [0, 0, -11], DP = [-1.3, 0, -5.2], KP = [1.5, 0, -5.6], STEP = [0, .18, -16.6], EYEDIR = [34, 30, -90];
const walAt = (p, ry, o = {}, f = {}) => { put(wal(), 'neve', p, ry ?? faceTo(p, DP)); pose(wal(), { hy: .97, rsh: [-.35, 0, -.12], rel: [-.2, 0, 0], lsh: [-.15, 0, .1], spine: [-.06, 0, 0], head: [-.08, 0, 0], ...o }); face(wal(), { eyes: 'squint', brows: 'angry', mouth: 'line', ...f }); };
const dAt = (p, ry, o = {}, f = {}) => daviAt(p, ry ?? faceTo(p, WP), o, f);
const kAt = (p, ry, o = {}, f = {}) => kaelAt(p, ry ?? faceTo(p, WP), o, f);
// poses do Wallace: de pé soberano, batida da bengala, caminhada lenta, golpe de bengala, mão estendida (reposiciona o que está no ar)
const STAND_W = { hy: .97, rsh: [-.35, 0, -.12], rel: [-.2, 0, 0], lsh: [-.15, 0, .1], lel: [-.4, 0, 0], spine: [-.06, 0, 0], head: [-.1, 0, 0] };
const TAP_UP = { ...STAND_W, rsh: [-.9, 0, -.15], rel: [-.6, 0, 0] }, TAP_DN = { ...STAND_W, rsh: [-.25, 0, -.1], rel: [0, 0, 0], spine: [.04, 0, 0] };
const WALK_W = (u) => { const w = walkP(u * .9, .55); return { ...w, rsh: [-.3, 0, -.12], rel: [-.2, 0, 0], lsh: [Math.sin(u * 2.8) * .25, 0, .1], spine: [-.06, 0, 0], head: [-.1, 0, 0] }; };
function walkP(t, k) { return G.walkPose(t, k, .5); }
const STRIKE_W = { hy: .95, rsh: [-1.9, 0, -.5], rel: [-.2, 0, 0], spine: [.2, -.5, 0], lsh: [-.4, 0, .4], lhip: [-.4, 0, .1], rkn: [.3, 0, 0] };
const STRIKE_W2 = { hy: .93, rsh: [-.5, 0, .5], rel: [-.1, 0, 0], spine: [.35, .45, 0], lsh: [-.3, 0, .6], lhip: [-.5, 0, .1], rkn: [.4, 0, 0] };
const REACH_W = { ...STAND_W, lsh: [-1.4, 0, .3], lel: [-.2, 0, 0], spine: [.1, 0, 0], head: [.1, 0, 0] };
const SIT_W = { hy: .55, lhip: [-1.5, 0, .2], rhip: [-1.5, 0, -.2], lkn: [1.5, 0, 0], rkn: [1.5, 0, 0], spine: [.25, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0], rsh: [-1.0, 0, -.3], rel: [-1.2, 0, 0], head: [.35, 0, 0] };
const FLIGHT_K = { hy: .95, lhip: [-1.2, 0, .1], lkn: [1.6, 0, 0], rhip: [-.4, 0, -.1], rkn: [1.2, 0, 0], spine: [.35, 0, 0], rsh: [-2.5, 0, -.6], rel: [-.5, 0, 0], lsh: [-1.4, 0, .6] };
const SHOOT_K = { ...GUARD_D, rsh: [-1.55, 0, -.1], rel: [-.05, 0, 0], spine: [.15, -.35, 0], lsh: [-.6, 0, .5] };

// =====================================================================
// TEMPO PARADO: o mundo vira azul-acinzentado, a neve congela, uma onda sai do Wallace, contador 5…1, inversão de cor no início e no fim
// =====================================================================
function timeStop(u, t0, center, len = 5) { const k = clamp((u - t0) / .25) * (1 - clamp((u - t0 - len) / .25)); if (u < t0 - .05 || u > t0 + len + .3) return 0;
  FR.grade = mixGrade(FR.grade, { sat: .22, tint: [.82, .93, 1.18], vig: .82, grain: .035, ca: .02, expo: .92 }, k);
  if (u >= t0 && u < t0 + .08) FR.inv = 1; if (u >= t0 + len && u < t0 + len + .08) FR.inv = 1;
  FR.ov.push(() => { const c = center ? scr(center) : [W / 2, H * .45]; const e = u - t0;
    if (e > 0 && e < .9) { const R = easeOut(e / .9) * H * 1.2; ov.save(); ov.globalCompositeOperation = 'difference'; ov.fillStyle = `rgba(255,255,255,${.9 * (1 - e / .9)})`; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.fill(); ov.restore();
      ov.save(); ov.strokeStyle = `rgba(200,225,255,${1 - e / .9})`; ov.lineWidth = 18; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.stroke(); ov.restore(); }
    const ee = u - (t0 + len); if (ee > -.6 && ee < 0) { const R = easeOut(-ee / .6) * H; ov.save(); ov.strokeStyle = `rgba(200,225,255,${-ee / .6})`; ov.lineWidth = 12; ov.beginPath(); ov.arc(c[0], c[1], R, 0, TAU); ov.stroke(); ov.restore(); }
    if (e > 0 && e < len) { const n = Math.max(1, 5 - Math.floor(e / len * 5)); const pop = backOut(((e / len * 5) % 1) / .25); ov.save(); ov.globalAlpha = .18 * k; ov.fillStyle = '#9ab8ff'; ov.fillRect(0, 0, W, H); ov.restore();
      ov.save(); ov.translate(W - 170, 380); ov.strokeStyle = '#e8f0ff'; ov.lineWidth = 8; ov.beginPath(); ov.arc(0, 0, 80, 0, TAU); ov.stroke(); ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(Math.cos(-PI / 2 + e / len * TAU) * 62, Math.sin(-PI / 2 + e / len * TAU) * 62); ov.stroke(); ov.restore();
      txt(String(n), W - 170, 540, { size: 150 * pop, color: '#e8f0ff', stroke: 12 }); } });
  return k; }
// unha do Kael girando (vermelho por fora, fio dourado no centro): voo em linha reta com anéis de rotação
const NAILS = Array.from({ length: 24 }, () => { const g = new THREE.Group(); mesh(new THREE.ConeGeometry(.018, .07, 4), toon(0xe8a0a0, { emissive: 0x8a1010, emissiveIntensity: .6 }), { rot: [PI / 2, 0, 0], parent: g, ol: true, olt: .003 }); scene.add(g); EXTRA.push(g); return g; });
const CRIM = ['#ffe8e0', '#ff4a3a', '#2a0806'];
function nailAt(i, p, dir, spin = 1) { const n = NAILS[i]; n.visible = true; n.position.copy(p); n.lookAt(p.clone().add(dir)); n.rotateZ(FR.t * 40 * spin); return n; }
function nailFX(p, from, a = 1, trail = true) { const pp = p.clone(), ff = from.clone(); FR.ov.push(() => { const c = scr(pp), f0 = scr(ff); if (trail) { ov.save(); ov.lineCap = 'round'; ov.globalAlpha = a; ov.strokeStyle = 'rgba(42,8,6,.9)'; ov.lineWidth = 9; ov.beginPath(); ov.moveTo(f0[0], f0[1]); ov.lineTo(c[0], c[1]); ov.stroke(); ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 5; ov.stroke(); ov.strokeStyle = '#ffd86a'; ov.lineWidth = 1.6; ov.stroke(); ov.restore(); }
  const R = 16; giroLayer(c[0], c[1], R, a, CRIM, -.5, false); giroLayer(c[0], c[1], R * 1.1, a * .8, GOLDP, 0, false); }); }
// boneco em pleno ar (salto/arremesso), ignorando o chão
const AIR = new Set();
// câmera de luta para a rua estreita da vila: sempre dentro da rua (|x| ≤ 2,2), atrás de quem está mais perto da entrada, na diagonal
function twoShotN(A, B, { bias = .55, h = 1.45, fov = 46, look = 1.1, push = 1 } = {}) { const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2, L = Math.hypot(B[0] - A[0], B[2] - A[2]);
  const zc = Math.max(A[2], B[2]) + (3.2 + L * .35) * push, xc = clamp(mx + Math.sign(bias || 1) * (.8 + Math.abs(bias) * .9), -1.5, 1.5); cam('neve', [xc, h + .4 * push, zc], [mx, look, mz], { fov }); }
const lowCam = (p, { dist = 3.2, h = .35, side = .8, look = 1.8, fov = 46 } = {}) => cam('neve', [p[0] + side, h, p[2] + dist], [p[0], look, p[2]], { fov });
const snowPuff = (p, u, t0, n = 50) => FR.ov.push(() => { const k = (u - t0) / 1.1; if (k > 0 && k < 1) { const c = scr(p); dustBurst(c[0], c[1], k, { n, R: 260, col: '#f4f8ff', seed: 5, up: .5 }); } });
const breath = (Hm, u, a = .5) => { scene.updateMatrixWorld(true); const h = worldOf(Hm.head).add(new THREE.Vector3(.12, -.05, .05)); FR.ov.push(() => { const c = scr(h); for (let i = 0; i < 6; i++) { const ph = ((u * .9 + i / 6) % 1); ov.save(); ov.globalAlpha = a * (1 - ph) * .35; ov.fillStyle = '#ffffff'; ov.beginPath(); ov.arc(c[0] + ph * 70, c[1] - ph * 30, 10 + ph * 40, 0, TAU); ov.fill(); ov.restore(); } }); };
function sepiaInset(draw, a) { FR.ov.push(() => { ov.save(); ov.globalAlpha = a; sepiaPaper(1); draw(); filmFX(.8); ov.restore(); }); }

// =====================================================================
// PLANOS
// =====================================================================
// 1 — gancho: a câmera desce do Olho Grande no céu até a rua da vila ao amanhecer
SH[1] = ({ u, d }) => { NS(); const k = ease(u / d), c = [lerp(2, .5, k), lerp(9, 2.2, k), lerp(4, 9, k)]; const t = [lerp(EYEDIR[0], 0, k), lerp(EYEDIR[1], 1.5, k), lerp(EYEDIR[2], -10, k)]; cam('neve', c, t, { fov: 50 }); FR.bars = 1; };
// 2 — os dois entram a cavalo na rua
SH[2] = ({ u, d }) => { NS(); const k = u / d, z = lerp(7, 2.5, k); putH(spirit, 'neve', [-.7, 0, z], PI, 'walk', u, 1); putH(horse2, 'neve', [1.0, 0, z + 1.1], PI, 'walk', u + .3, 1);
  cam('neve', [3.4, 1.2, z - 4.2], [0, 1.5, z], { fov: 46 }); rideOn(davi(), spirit); rideOn(kael(), horse2); face(davi(), { eyes: 'squint', hurt: 2 }); face(kael(), { eyes: 'squint', hurt: 1 }); FR.bars = 1; };
// 3 — na escadaria, um homem de capuz lendo o pergaminho (contra-plongée)
const SCROLLM = (() => { const g = new THREE.Group(); mesh(new THREE.PlaneGeometry(.42, .3), basic(0xe8d6ae, { side: THREE.DoubleSide }), { parent: g, shadow: false }); scene.add(g); EXTRA.push(g); return g; })();
function scrollIn(Hm) { scene.updateMatrixWorld(true); const a = worldOf(Hm.rtip), b = worldOf(Hm.ltip ?? Hm.rtip); SCROLLM.visible = true; SCROLLM.position.copy(a).lerp(b, .5).add(new THREE.Vector3(0, .05, .12)); SCROLLM.lookAt(camera.position); }
SH[3] = ({ u, d }) => { NS(); put(CH.wallaceHood, 'neve', STEP, 0); pose(CH.wallaceHood, SIT_W); face(CH.wallaceHood, {}); scrollIn(CH.wallaceHood); CANE.visible = false;
  const k = ease(u / d); cam('neve', [lerp(.8, .4, k), .5, -12.2], [0, 1.4, -16.6], { fov: 44 }); FR.bars = 1; };
// 4 — "Vocês demoraram. Eu odeio esperar." ele se levanta devagar e fica enorme
SH[4] = ({ u, d }) => { NS(); const up = sm(.3, d, u); put(CH.wallaceHood, 'neve', [0, .18, -16.6 + up * .4], 0); pose(CH.wallaceHood, mixP6(SIT_W, STAND_W, ease(up))); face(CH.wallaceHood, {}); caneAt(CH.wallaceHood, .1);
  cam('neve', [.6, .25, -12.4], [0, 2.0, -16.2], { fov: 48 }); FR.bars = 1; };
function mixP6(A, B, k) { return P6.mixP(A, B, k); }
// 5 — tira o capuz: o rosto (prata, olhos cinza-gelo); flashes dele ao lado do Ramiro e do Profeta jovens
SH[5] = ({ u, d }) => { NS(); const off = u > .9; const Hm = off ? wal() : CH.wallaceHood; put(Hm, 'neve', [0, .18, -16.2], 0); pose(Hm, u < .9 ? { ...STAND_W, lsh: [-2.4, 0, .3], lel: [-1.4, 0, 0] } : STAND_W); face(Hm, { eyes: 'squint', brows: 'angry' }); caneAt(Hm, .1);
  scene.updateMatrixWorld(true); faceCam(Hm, { dist: 3.2, fov: 30, strip: 0, dy: -.1 }); if (u > .8 && u < 1.0) FR.flash = .6;
  if (u > 2.2) sepiaInset(() => { const a = sm(2.2, 2.5, u); ov.globalAlpha = a; ov.fillStyle = '#1a120a'; ov.beginPath(); ov.ellipse(W * .32, H * .55, 90, 260, 0, 0, TAU); ov.fill(); ov.beginPath(); ov.arc(W * .32, H * .55 - 300, 80, 0, TAU); ov.fill();
    ov.fillStyle = '#6a4a2a'; ov.beginPath(); ov.ellipse(W * .66, H * .57, 80, 230, 0, 0, TAU); ov.fill(); ov.beginPath(); ov.arc(W * .66, H * .57 - 270, 70, 0, TAU); ov.fill(); txt(u < 3.2 ? 'RAMIRO' : 'O PROFETA', W * .66, H * .78, { size: 60, color: '#f4e4c8' }); }, sm(2.2, 2.4, u) * (1 - sm(d - .2, d, u)));
  FR.bars = 1; };
// 6 — "Meu nome é Wallace…" vira de costas: a cicatriz em espiral na nuca; o forro vermelho abre
SH[6] = ({ u, d }) => { NS(); const turn = sm(.4, 1.6, u); walAt([0, .18, -16.2], lerp(0, PI, ease(turn)), STAND_W); caneAt(wal(), .1); scene.updateMatrixWorld(true);
  const hd = worldOf(wal().head); cam('neve', [.8, 2.3, -12.6], [0, hd.y - .3, -16.2], { fov: 32 }); if (wal().coatTails) wal().coatTails.rotation.z = Math.sin(u * 3) * .04;
  FR.ov.push(() => { if (u > 1.6) { txt('WALLACE', W / 2, H * .17, { size: 140, color: '#f0e8d8', scale: backOut((u - 1.6) / .3), stroke: 14 }); txt('· ÔMEGA ·', W / 2, H * .17 + 120, { size: 64, color: '#d82a2a', a: sm(1.9, 2.2, u) }); } }); FR.bars = 1; };
// 7 — "É a gravidade." aponta a bengala para o Olho Grande no céu
SH[7] = ({ u, d }) => { NS({ eyeSpeed: .08 }); walAt([0, .18, -16.2], faceTo([0, 0, -16.2], EYEDIR), { ...STAND_W, rsh: [-1.7, 0, -.1], rel: [0, 0, 0] }); caneAt(wal(), -1.4); const k = ease(u / d);
  cam('neve', [-1.6, .7, -10.2], [lerp(0, EYEDIR[0] * .5, k), lerp(2.2, 16, k), lerp(-16, -50, k)], { fov: 52 }); FR.ov.push(() => { if (u > d * .6) txt('GRAVIDADE', W / 2, H * .78, { size: 100, color: '#ffd86a', scale: backOut((u - d * .6) / .25) }); }); FR.bars = 1; };
// 8–10 — Na real: relógio no pé e no topo da montanha; GPS
const SCI = () => { show('science', { sub: [] }); FR.grade = GR.sci; FR.dust = false; FR.noAO = true; cam('science', [0, 0, 5], [0, 0, 0]); };
function clockDraw(x, y, r, t, col = '#ffffff') { ov.save(); ov.translate(x, y); ov.fillStyle = '#f4ecd8'; ov.strokeStyle = '#2a1a10'; ov.lineWidth = 10; ov.beginPath(); ov.arc(0, 0, r, 0, TAU); ov.fill(); ov.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ov.lineWidth = 5; ov.beginPath(); ov.moveTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); ov.lineTo(Math.cos(a) * r * .92, Math.sin(a) * r * .92); ov.stroke(); }
  ov.strokeStyle = '#c0281a'; ov.lineWidth = 5; ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(Math.cos(t - PI / 2) * r * .8, Math.sin(t - PI / 2) * r * .8); ov.stroke(); ov.restore(); }
function mountainScene(u, slowK) { ov.fillStyle = '#1a2a4a'; ov.fillRect(0, 0, W, H); ov.fillStyle = '#4a6a8a'; ov.beginPath(); ov.moveTo(0, H * .8); ov.lineTo(W * .62, H * .28); ov.lineTo(W, H * .7); ov.lineTo(W, H); ov.lineTo(0, H); ov.fill(); ov.fillStyle = '#f4f8ff'; ov.beginPath(); ov.moveTo(W * .52, H * .38); ov.lineTo(W * .62, H * .28); ov.lineTo(W * .72, H * .38); ov.fill();
  ov.fillStyle = '#2a5a8a'; ov.fillRect(0, H * .86, W, H * .14); clockDraw(W * .62, H * .2, 90, u * 2.4); clockDraw(W * .25, H * .76, 90, u * 2.4 * (1 - slowK * .35)); txt('NO TOPO', W * .62, H * .2 + 130, { size: 44, color: '#fff' }); txt('NO NÍVEL DO MAR', W * .25, H * .76 + 130, { size: 40, color: '#fff' }); }
SH[8] = ({ u, d }) => { SCI(); FR.ov.push(() => { mountainScene(u, 0); txt('NA REAL', W / 2, 320, { size: 90, color: '#ffc21a', scale: backOut(u / .3) }); }); };
SH[9] = ({ u, d }) => { SCI(); FR.ov.push(() => { mountainScene(u, sm(.5, 2.5, u)); if (u > 2.5) txt('MAIS GRAVIDADE = TEMPO MAIS DEVAGAR', W / 2, 320, { size: 46, color: '#ffc21a', a: sm(2.5, 2.8, u) }); }); };
SH[10] = ({ u, d }) => { SCI(); FR.ov.push(() => { ov.fillStyle = '#05081a'; ov.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 160; i++) { ov.fillStyle = '#fff'; ov.globalAlpha = r(); ov.fillRect(r() * W, r() * H, 2, 2); } ov.globalAlpha = 1;
  ov.fillStyle = '#2a6ab8'; ov.beginPath(); ov.arc(W / 2, H * 1.15, 700, 0, TAU); ov.fill(); const a = u * .25 - PI / 2 - .4; const sx = W / 2 + Math.cos(a) * 560, sy = H * 1.15 + Math.sin(a) * 1100 * .9;
  ov.save(); ov.translate(sx, Math.max(380, sy)); ov.fillStyle = '#c8ccd4'; ov.fillRect(-30, -20, 60, 40); ov.fillStyle = '#3a6ad8'; ov.fillRect(-110, -14, 70, 28); ov.fillRect(40, -14, 70, 28); ov.restore();
  if (u > d * .5) { ov.save(); ov.fillStyle = '#e8eef6'; ov.fillRect(W * .2, H * .44, W * .6, H * .26); ov.strokeStyle = '#2a2a2a'; ov.lineWidth = 8; ov.strokeRect(W * .2, H * .44, W * .6, H * .26); ov.strokeStyle = '#8aa'; ov.lineWidth = 14; ov.beginPath(); ov.moveTo(W * .25, H * .6); ov.lineTo(W * .5, H * .5); ov.lineTo(W * .75, H * .62); ov.stroke();
    const sl = sm(d * .6, d, u); circle(W * (.5 + sl * .2), H * (.5 + sl * .1), 18, { fill: '#e8281a' }); ov.restore(); }
  txt('GRAVIDADE DOBRA O TEMPO', W / 2, 320, { size: 58, color: '#ffc21a' }); txt('GPS: 38 µs POR DIA', W / 2, 420, { size: 48, color: '#ffffff' }); }); };
// 11 — o Olho em corte: a espiral de vento descendo até o centro escuro
SH[11] = ({ u, d }) => { SCI(); FR.ov.push(() => { ov.fillStyle = '#0a0812'; ov.fillRect(0, 0, W, H); for (let k = 0; k < 22; k++) { const y = H * .2 + k * 46, rw = 460 * (1 - k / 26) * (1 + .05 * Math.sin(u * 2 + k)); ov.strokeStyle = `rgba(${200 - k * 6},${190 - k * 6},${220 - k * 4},.8)`; ov.lineWidth = 6; ov.beginPath(); ov.ellipse(W / 2, y, rw, rw * .18, 0, u * 2 + k * .4, u * 2 + k * .4 + 5.6); ov.stroke(); }
  const g = ov.createRadialGradient(W / 2, H * .72, 5, W / 2, H * .72, 120); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); clockDraw(W / 2, H * .72, 50, u * .4); txt('O CENTRO DO OLHO', W / 2, 320, { size: 64, color: '#ffc21a' }); }); };
// 12 — "um pedaço de tempo torto": 6 s do Ramiro, +10 s do Profeta
SH[12] = ({ u, d }) => { SCI(); const half = d * .5; FR.ov.push(() => { sepiaPaper(1); if (u < half) { clockDraw(W / 2, H * .45, 200, -u * 6); txt('−6 s', W / 2, H * .72, { size: 150, color: '#8a2a1a' }); txt('RAMIRO', W / 2, H * .2, { size: 70, color: '#3a2010' }); }
  else { ov.fillStyle = '#e8dcc0'; ov.fillRect(W * .15, H * .4, W * .7, 110); ov.strokeStyle = '#6a4a2a'; ov.lineWidth = 6; ov.strokeRect(W * .15, H * .4, W * .7, 110); txt('+10 s', W / 2, H * .62, { size: 150, color: '#8a2a1a' }); txt('O PROFETA', W / 2, H * .2, { size: 70, color: '#3a2010' }); } filmFX(.8); }); };
// 13–15 — "E eu… paro cinco." A BENGALA BATE: tempo parado. O Kael, congelado no meio do salto, leva as próprias pedras.
SH[13] = ({ u, d }) => {
  const S = S_(13, d), T0 = S + .15, T1 = T0 + 5, HIT = T1 + .12; const frozen = u >= T0 && u < T1; const uf = frozen ? T0 : u; NS({ freezeT: frozen ? G.T0[13] + T0 : undefined, clockT: frozen ? G.T0[13] + T0 : undefined });
  // Wallace: fala → batida da bengala → caminha até o Kael → reposiciona as pedras → volta
  const wpos = seqV(u, [[0, WP], [T0 + .4, WP], [T0 + 2.0, [KP[0] - .6, 0, KP[2] - 1.2]], [T0 + 3.4, [KP[0] - .6, 0, KP[2] - 1.2]], [T1 - .2, WP]]);
  const wposeK = seq(u, [[0, STAND_W], [S - .4, STAND_W], [S - .15, TAP_UP], [T0, TAP_DN], [T0 + .4, STAND_W], [T0 + .45, WALK_W], [T0 + 2.0, WALK_W], [T0 + 2.2, REACH_W], [T0 + 3.3, REACH_W], [T0 + 3.5, WALK_W], [T1 - .3, WALK_W], [T1, STAND_W]]);
  walAt(wpos, u > T0 + .4 && u < T0 + 2.0 ? faceTo(wpos, KP) : u > T0 + 3.4 && u < T1 ? faceTo(wpos, WP) + PI : null, wposeK); caneAt(wal(), .1);
  // Kael: salto de ataque (congela no ar) → leva as pedras → voa contra a cerca
  const jumpQ = clamp((uf - (S - 1.0)) / 1.3); const fly = sm(HIT, HIT + .7, u); const kp = u < HIT ? [lerp(KP[0], KP[0] - .5, jumpQ), Math.sin(jumpQ * PI) * .9, lerp(KP[2], KP[2] - 2.4, jumpQ)] : [lerp(KP[0] - .5, KDOWN[0], fly), Math.max(0, .5 * Math.sin(fly * PI)), lerp(KP[2] - 2.4, KDOWN[2], fly)];
  kAt(kp, null, u < S - 1.0 ? GUARD_D : u < HIT ? FLIGHT_K : fly < 1 ? HURT : LIE, { eyes: u < HIT ? 'squint' : 'closed', brows: 'angry', mouth: 'o', hurt: 1 }); if (fly >= 1) lay(kael(), 1.45); if (kp[1] > .02) AIR.add(kael());
  dAt(DP, null, breathe(GUARD_D, uf)(uf), { eyes: 'big', hurt: 2 });
  scene.updateMatrixWorld(true); const kh = worldOf(kael().rtip), wl = worldOf(wal().ltip ?? wal().rtip);
  // pedras: na mão do Kael → a mão do Wallace as vira → no fim, voam contra o Kael
  for (let i = 0; i < 3; i++) { const st = KST[i]; st.visible = true; const off = new THREE.Vector3(.25 + i * .12, .05 * i, .3); if (u < T0 + 2.2) st.position.copy(kh).add(new THREE.Vector3(0, .05 * i, 0)); else if (u < HIT) st.position.copy(worldOf(kael().spine)).add(off); else st.position.copy(worldOf(kael().spine)).add(off.multiplyScalar(1 - sm(HIT, HIT + .1, u)));
    if (u > T0 + 2.2 && u < T0 + 3.3) st.position.lerp(wl, .2); }
  // câmera
  if (u < S - .5) faceCam(wal(), { dist: 4.0, fov: 30, strip: 0 }); else if (u < T0 + .3) { lowCam(WP, { dist: 3.6, h: .3, side: .5, look: 2.0 }); zoomPunch(.12 * decay(u, T0, 6)); }
  else if (u < T1) { const a = (u - T0) / 5 * 1.4 - .7; cam('neve', [kp[0] + Math.sin(a) * 2.6, 1.5, kp[2] + Math.abs(Math.cos(a)) * 6.0 + 1], [kp[0], 1.3, kp[2]], { fov: 46 }); }
  else if (u < HIT + .55) { const c = worldOf(kael().spine); VCLOSE7(c, { dx: .5, dy: .3, dz: 2.6, fov: 34 }); } else twoShotN(kp, WP, { bias: .5 });
  timeStop(u, T0, worldOf(wal().spine)); FR.ov.push(() => { if (u >= HIT && u < HIT + .9) { const c = scr(worldOf(kael().spine)); mangaHit(c[0], c[1], (u - HIT) / .9, { word: 'PAH!', R: 480, rot: .3, big: .9 }); } });
  impact(u, HIT, [1, .3, .3], .1); FR.shake = .07 * decay(u, HIT + .3, 5); snowPuff(v3(wp('neve', [KDOWN[0], .2, KDOWN[2]])), u, HIT + .7); FR.bars = 1; FR.mute = frozen ? 1 : 0;
};
function handCam(Hm, { dist = 1.0, side = .35, dy = .08, fov = 30 } = {}) { scene.updateMatrixWorld(true); const t = worldOf(Hm.rtip), P0 = SETS.neve.position, a = Hm.g.rotation.y, fx = Math.sin(a), fz = Math.cos(a);
  cam('neve', [t.x - P0.x + fx * dist + fz * side, t.y + dy, t.z - P0.z + fz * dist - fx * side], [t.x - P0.x, t.y, t.z - P0.z], { fov }); }
function VCLOSE7(p, o = {}) { const C0 = SETS.neve.position, K = 1.7; cam('neve', [p.x - C0.x + (o.dx ?? .6) * K, p.y + (o.dy ?? .05), p.z - C0.z + (o.dz ?? 1.8) * K], [p.x - C0.x, p.y, p.z - C0.z], { fov: o.fov ?? 34, roll: o.roll ?? 0 }); }
const KDOWN = [1.2, 0, KP[2] + 1.4];
SH[15] = ({ u, d }) => { NS(); walAt(WP, null, breathe(STAND_W, u)(u)); caneAt(wal(), .1); kAt(KDOWN, 0, LIE, { eyes: 'closed', hurt: 2 }); lay(kael(), 1.45); dAt(DP, null, GUARD_D, { eyes: 'big', hurt: 2 }); twoShotN(DP, KDOWN, { bias: .3 }); FR.bars = 1; };
// 16–17 — "Por quê?" / "Escada não se agradece." (plano e contraplano; a esfera já girando dourada na mão do Davi)
SH[16] = ({ u, d }) => { NS(); dAt(DP, null, breathe(GUARD_D, u)(u), { eyes: 'squint', brows: 'angry', mouth: u < d * .7 ? 'o' : 'line', hurt: 2 }); walAt(WP, null, STAND_W); caneAt(wal(), .1); kAt(KDOWN, 0, LIE, { eyes: 'closed', hurt: 2 }); lay(kael(), 1.45);
  scene.updateMatrixWorld(true); gsAt(handD(), 1, { grow: .7 }); cam('neve', [WP[0] + .9, 1.9, WP[2] - 1.0], [DP[0], 1.3, DP[2]], { fov: 40 }); FR.bars = 1; };
SH[17] = ({ u, d }) => { NS(); walAt(WP, null, breathe(STAND_W, u)(u), { mouth: u < d * .8 ? 'line' : 'line' }); caneAt(wal(), .1); dAt(DP, null, GUARD_D, { eyes: 'squint', hurt: 2 }); lowCam(WP, { dist: 3.0, h: .25, side: -.6, look: 2.3, fov: 44 }); FR.grade = mixGrade(FR.grade, { sat: .8, tint: [1.0, .95, 1.05], vig: .75, grain: .03, ca: .01, expo: .95 }, .4); FR.bars = 1; };
// 18–20 — "Golden Spin." o arremesso; a bengala bate: a esfera congela a um palmo do peito; ele a gira nos dedos e a devolve
SH[18] = ({ u, d }) => {
  const S = S_(18, d), REL = S + .5, T0 = REL + .55, T1 = T0 + 5; const frozen = u >= T0 && u < T1; const uf = frozen ? T0 : u; NS({ freezeT: frozen ? G.T0[18] + T0 : undefined, clockT: frozen ? G.T0[18] + T0 : undefined });
  dAt(DP, null, seq(uf, [[0, GUARD_D], [.3, WIND_D], [REL - .15, { ...WIND_D, spine: [-.35, .85, 0] }], [REL, REL_D], [REL + .4, FOLL_D]]), { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 2 });
  sqz(davi(), .12 * pulse(uf, REL - .1, .35)); armSmear(davi(), uf, REL - .05, .22);
  walAt(WP, null, seq(u, [[0, STAND_W], [T0 - .3, TAP_UP], [T0, TAP_DN], [T0 + .5, REACH_W], [T0 + 1.5, { ...REACH_W, lel: [-1.2, 0, 0], lsh: [-1.0, 0, .2] }], [T0 + 3.6, { ...REACH_W, lel: [-1.2, 0, 0], lsh: [-1.0, 0, .2] }], [T0 + 4.2, REACH_W], [T1, STAND_W]]), { eyes: 'squint' }); caneAt(wal(), .1);
  kAt(KDOWN, 0, LIE, { eyes: 'closed', hurt: 2 }); lay(kael(), 1.45);
  scene.updateMatrixWorld(true); const h = handD(), chest = worldOf(wal().spine).add(new THREE.Vector3(0, .5, .45)), glove = worldOf(wal().ltip ?? wal().rtip);
  let sp = h; if (u >= REL && u < T0) sp = h.clone().lerp(chest, sm(REL, T0 + .1, u) * .92); else if (u >= T0 && u < T1) { sp = h.clone().lerp(chest, .92); if (u > T0 + 1.3 && u < T0 + 3.8) sp = glove.clone().add(new THREE.Vector3(0, .08, .08)); } else if (u >= T1) sp = chest.clone().lerp(h, sm(T1, T1 + .6, u));
  gsAt(sp, 1, { grow: 1 }); if (frozen && u > T0 + 1.3 && u < T0 + 3.8) SPH[0].ball.rotation.y = (u - T0) * 6;   // ele gira a esfera nos dedos
  if (u < S + .1) { cam('neve', [DP[0] + .8, .5, DP[2] + 2.6], [DP[0], 1.6, DP[2]], { fov: 48 }); FR.ov.push(() => { if (u > .1) txt('GOLDEN SPIN', W / 2, H * .17, { size: 120, color: '#ffc21a', scale: backOut((u - .1) / .25), stroke: 12 }); }); }
  else if (u < T0) twoShotN(DP, WP, { bias: .7 });
  else if (u < T0 + 1.3) VCLOSE7(chest, { dx: .6, dy: .1, dz: 2.0, fov: 34 });
  else if (u < T0 + 3.8) faceCam(wal(), { dist: 2.6, fov: 34, strip: 0, dy: -.55, side: .2 });
  else if (u < T1) twoShotN(DP, WP, { bias: -.5 }); else ballCam(chest, h, .9, .1, 44);
  timeStop(u, T0, chest); FR.bars = 1; FR.mute = frozen ? 1 : 0;
};
SH[20] = ({ u, d }) => { NS(); const HIT = .25, fall = sm(HIT + .1, HIT + 1.2, u); const dp = [DP[0] - fall * 1.2, 0, DP[2] + fall * .8];
  dAt(dp, null, u < HIT ? FOLL_D : fall < 1 ? { ...HURT, spine: [-.7, .9 * fall, .3] } : LIE, { eyes: u < HIT ? 'squint' : 'closed', mouth: 'o', hurt: 3 }); if (fall >= 1) lay(davi(), 1.45);
  walAt(WP, null, breathe(STAND_W, u)(u)); caneAt(wal(), .1); scene.updateMatrixWorld(true); const sh = worldOf(davi().rsh); if (u < HIT + .2) placeSph(0, sh.clone().add(new THREE.Vector3(.1, 0, .2)), u * 30, 1, .5); else placeSph(0, v3(wp('neve', [dp[0] + .8, .07, dp[2] + .4])), u * 8, 1, .3);
  if (u < HIT + .7) VCLOSE7(sh, { dx: .4, dy: .1, dz: 1.8, fov: 34, roll: .2 }); else twoShotN(dp, WP, { bias: .4 });
  FR.ov.push(() => { if (u >= HIT && u < HIT + .9) { const c = scr(sh); mangaHit(c[0], c[1], (u - HIT) / .9, { word: 'TÓC!', R: 520, rot: -.4 }); } }); impact(u, HIT, [1, .25, .2], .1); FR.shake = .07 * decay(u, HIT + .3, 5); snowPuff(v3(wp('neve', [dp[0], .2, dp[2]])), u, HIT + 1.1); FR.bars = 1; };
const DDOWN = [-1.2, 0, DP[2] + .8];
// 21 — "O Davi levantou. E começou a contar." close no olho
SH[21] = ({ u, d }) => { NS(); const up = sm(0, 1.6, u); dAt(DDOWN, null, up < 1 ? { ...KNEE1, hy: lerp(.5, .9, up) } : GUARD_D, { eyes: 'squint', brows: 'angry', hurt: 3 }); walAt(WP, null, STAND_W); caneAt(wal(), .1);
  if (u < .9) twoShotN(DDOWN, WP, { bias: .4 }); else { faceCam(davi(), { dist: 1.3, fov: 40, side: .25, dy: .08 }); } heartbeat(u, [.2, 1.0, 1.8], .6); FR.bars = 1; };
// 22 — "a bengala batia uma vez… e o mundo pulava": três flashes
SH[22] = ({ u, d }) => { NS(); const i = Math.min(2, Math.floor(u / (d / 3))), uu = u - i * d / 3; walAt([WP[0] + (i - 1) * .9, 0, WP[2] + i * .3], null, uu < .3 ? TAP_UP : TAP_DN); caneAt(wal(), .1); scene.updateMatrixWorld(true);
  const tip = CANE.position.clone().add(new THREE.Vector3(0, -1.02, 0)); const P0c = SETS.neve.position; cam('neve', [tip.x - P0c.x - .3, .5, tip.z - P0c.z + 4.2], [tip.x - P0c.x, .9, tip.z - P0c.z], { fov: 44, roll: (i - 1) * .12 }); if (uu > .3 && uu < .4) FR.inv = 1; snowPuff(tip, u, i * d / 3 + .3, 26);
  FR.ov.push(() => { if (uu > .3) { const c = scr(tip); ov.save(); ov.strokeStyle = `rgba(220,235,255,${1 - (uu - .3) / .8})`; ov.lineWidth = 10; ov.beginPath(); ov.ellipse(c[0], c[1], (uu - .3) * 600, (uu - .3) * 160, 0, 0, TAU); ov.stroke(); ov.restore(); } txt('TOC', W / 2, H * .2, { size: 110, color: '#e8f0ff', a: uu > .3 && uu < 1 ? 1 : 0 }); }); FR.bars = 1; };
// 23 — "Cinco segundos… precisava respirar." o peito sobe e desce, o vapor da respiração
SH[23] = ({ u, d }) => { NS(); walAt(WP, null, { ...STAND_W, spine: [.06 + Math.abs(Math.sin(u * 4)) * .08, 0, 0], head: [.05, 0, 0] }, { mouth: 'o' }); caneAt(wal(), .1); scene.updateMatrixWorld(true); const c = worldOf(wal().spine).add(new THREE.Vector3(0, .5, 0));
  VCLOSE7(c, { dx: -.4, dy: .2, dz: 2.6, fov: 34 }); breath(wal(), u, 1); FR.ov.push(() => { txt('5 s', W * .78, H * .5, { size: 130, color: '#e8f0ff' }); }); FR.bars = 1; };
// 24–26 — o Kael lembra do Giro que cura; a unha cresce (ciência)
function scrollDiagram(u, a, hand = false) { ov.save(); ov.globalAlpha = a; sepiaPaper(1); ov.fillStyle = '#e8d6ae'; ov.strokeStyle = '#6a4a22'; ov.lineWidth = 8; ov.fillRect(110, H * .22, W - 220, H * .56); ov.strokeRect(110, H * .22, W - 220, H * .56);
  ov.strokeStyle = '#5a3a1a'; ov.lineWidth = 6; if (!hand) { ov.beginPath(); ov.arc(W / 2, H * .34, 60, 0, TAU); ov.stroke(); ov.beginPath(); ov.moveTo(W / 2, H * .37); ov.lineTo(W / 2, H * .58); ov.moveTo(W / 2 - 150, H * .44); ov.lineTo(W / 2 + 150, H * .44); ov.moveTo(W / 2, H * .58); ov.lineTo(W / 2 - 100, H * .72); ov.moveTo(W / 2, H * .58); ov.lineTo(W / 2 + 100, H * .72); ov.stroke(); engravedSpiral(W / 2, H * .47, 70, u, 1, '#c8922e', 5); }
  else { ov.beginPath(); ov.ellipse(W / 2, H * .58, 150, 110, 0, 0, TAU); ov.stroke(); [-100, -35, 30, 95].forEach((x, i) => { ov.beginPath(); ov.ellipse(W / 2 + x, H * .43 - (i % 3) * 10, 34, 90, 0, 0, TAU); ov.stroke(); engravedSpiral(W / 2 + x, H * .43 - 80 - (i % 3) * 10, 40, u * 2 + i, 1, '#c8922e', 4); }); }
  txt(hand ? 'ACELERA O QUE É VIVO' : 'O GIRO QUE CURA', W / 2, H * .2, { size: 60, color: '#f4e4c8' }); filmFX(.7); ov.restore(); }
SH[24] = ({ u, d }) => { NS(); kAt(KDOWN, 0, LIE, { eyes: 'squint', hurt: 2 }); lay(kael(), 1.45); scene.updateMatrixWorld(true); cam('neve', [KDOWN[0] - 1.1, .7, KDOWN[2] + 4.4], [KDOWN[0] - .9, .3, KDOWN[2]], { fov: 42, roll: .08 });
  FR.ov.push(() => { if (u > d * .45) scrollDiagram(u, sm(d * .45, d * .55, u)); }); heartbeat(u, [.3, 1.4, 2.6], .5); FR.bars = 1; };
SH[25] = ({ u, d }) => { SCI(); FR.ov.push(() => scrollDiagram(u, 1, u > d * .45)); };
SH[26] = ({ u, d }) => { SCI(); FR.ov.push(() => { ov.fillStyle = '#2a1414'; ov.fillRect(0, 0, W, H); ov.fillStyle = '#e8b090'; ov.beginPath(); ov.ellipse(W / 2, H * .55, 260, 520, 0, 0, TAU); ov.fill();
  const grow = (u / d) * 120; ov.fillStyle = '#f4dcd0'; ov.strokeStyle = '#8a4a3a'; ov.lineWidth = 6; ov.beginPath(); ov.roundRect(W / 2 - 170, H * .3 - grow, 340, 380, 60); ov.fill(); ov.stroke();
  ov.fillStyle = '#c86a6a'; ov.fillRect(W / 2 - 180, H * .3 + 360, 360, 50); const r = rng(Math.floor(u * 4)); for (let i = 0; i < 24; i++) { ov.fillStyle = '#ff9a8a'; ov.beginPath(); ov.arc(W / 2 - 160 + r() * 320, H * .3 + 370 + r() * 30, 8, 0, TAU); ov.fill(); }
  G.arrow(W / 2 + 230, H * .62, W / 2 + 230, H * .38, { color: '#ffc21a', w: 10 }); txt('3 mm / MÊS', W / 2, 320, { size: 80, color: '#ffc21a' }); txt('RAIZ DA UNHA', W / 2, H * .82, { size: 56, color: '#fff' }); }); };
// ===== close desenhado da mão do Kael (anatomia de verdade): costas da mão direita, indicador apontando para a câmera em escorço,
// os outros dedos dobrados, polegar encostado; a UNHA do indicador vira um disco girando (vermelho por fora, anéis dourados por dentro)
const SK = { base: '#c9956e', hi: '#ecc29a', mid: '#b07a52', sh: '#7a4a2e', line: '#3a1a0c' };
function skinFill(path, x0, y0, x1, y1) { const g = ov.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, SK.hi); g.addColorStop(.45, SK.base); g.addColorStop(1, SK.sh); ov.fillStyle = g; ov.fill(path); ov.strokeStyle = SK.line; ov.lineWidth = 7; ov.lineJoin = 'round'; ov.stroke(path); }
const P2 = (fn) => { const p = new Path2D(); fn(p); return p; };
function nailDisk(x, y, r, u, a = 1) { ov.save(); ov.translate(x, y); ov.rotate(-.35); ov.globalAlpha = a; const sq = .55;
  const g = ov.createRadialGradient(0, 0, 2, 0, 0, r * 1.3); g.addColorStop(0, 'rgba(255,245,225,.85)'); g.addColorStop(.4, 'rgba(255,190,110,.35)'); g.addColorStop(1, 'rgba(220,40,30,0)'); ov.fillStyle = g; ov.beginPath(); ov.ellipse(0, 0, r * 1.3, r * 1.3 * sq, 0, 0, TAU); ov.fill();
  [[.45, '#ffd27a', 16], [.75, '#ff6a4a', -12], [1.0, '#d82a22', 9]].forEach(([k, c, sp]) => { const a0 = u * sp; ov.strokeStyle = c; ov.lineWidth = 4; ov.lineCap = 'round'; ov.beginPath(); ov.ellipse(0, 0, r * k, r * k * sq, 0, a0, a0 + 4.2); ov.stroke(); });
  ov.fillStyle = '#fff6ea'; ov.beginPath(); ov.ellipse(0, 0, r * .12, r * .12 * sq, 0, 0, TAU); ov.fill(); ov.restore(); }
function drawNailHand(u, { grow = 1, tremble = 0, glow = 1, fire = 0, bg = true, at = null, sc = 1.15, rot = -.18 } = {}) {
  ov.save(); const BASE = ov.getTransform(); let NAILPT = null; if (bg) { const g0 = ov.createRadialGradient(W * .42, H * .34, 40, W * .5, H * .5, H * .75); g0.addColorStop(0, '#5a1a1e'); g0.addColorStop(.5, '#2a0c10'); g0.addColorStop(1, '#08040a'); ov.fillStyle = g0; ov.fillRect(0, 0, W, H);
  focusLines(W * .4, H * .33, .8, { color: 'rgba(255,150,110,', inner: .16, n: 90, seed: 9 }); halftone(.6, '120,30,30'); }
  const jx = Math.sin(u * 70) * 9 * tremble, jy = Math.cos(u * 55) * 6 * tremble; ov.translate((at ? at[0] : W * .58) + jx, (at ? at[1] : H * .62) + jy); ov.rotate(rot); ov.scale(sc, sc);
  // unha minimalista: forma arredondada, um tom rosado suave e um único brilho
  const nailTip = (w, L) => { const nw = w * .66, nh = w * .85, top = -L + w * .14;
    const plate = P2(q => q.roundRect(-nw / 2, top, nw, nh, [nw * .48, nw * .48, nw * .22, nw * .22])); ov.fillStyle = '#f7d3c8'; ov.fill(plate); ov.strokeStyle = 'rgba(168,101,60,.55)'; ov.lineWidth = 2; ov.stroke(plate);
    ov.fillStyle = 'rgba(255,255,255,.6)'; ov.beginPath(); ov.ellipse(-nw * .14, top + nh * .42, nw * .08, nh * .22, 0, 0, TAU); ov.fill(); };
  // mão aberta no estilo da referência: palma de frente, dedos longos e finos, traço fino, pele em degradê suave, linhas da palma
  const SKIN = (x0, y0, x1, y1) => { const g = ov.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#ffd9b4'); g.addColorStop(.5, '#f2b98a'); g.addColorStop(1, '#d4955f'); return g; };
  const soft = (path, x0, y0, x1, y1) => { ov.fillStyle = SKIN(x0, y0, x1, y1); ov.fill(path); ov.strokeStyle = 'rgba(168,101,60,.8)'; ov.lineWidth = 2.5; ov.lineJoin = 'round'; ov.stroke(path); };
  // manga escura do Kael e a faixa vermelha
  ov.fillStyle = '#1d1a26'; ov.strokeStyle = '#0a0810'; ov.lineWidth = 4; ov.beginPath(); ov.roundRect(-150, 210, 300, 520, 40); ov.fill(); ov.stroke(); ov.fillStyle = '#9a1e22'; ov.fillRect(-152, 210, 304, 50);
  // pulso e palma
  const palm = P2(p => { p.moveTo(-120, 230); p.bezierCurveTo(-150, 120, -170, -10, -150, -120); p.bezierCurveTo(-140, -175, -90, -195, 0, -195); p.bezierCurveTo(90, -195, 150, -180, 160, -110); p.bezierCurveTo(175, 0, 150, 130, 120, 230); p.closePath(); }); soft(palm, -160, -195, 160, 230);
  // dedos: indicador (esquerda) um pouco à frente, médio, anelar, mínimo
  const fingers = [[-112, -168, -.16, 330, 62], [-35, -190, -.04, 370, 64], [42, -188, .07, 345, 60], [112, -165, .2, 275, 54]];
  fingers.forEach(([x, y, r, L, w], i) => { ov.save(); ov.translate(x, y); ov.rotate(r); const f = P2(p => p.roundRect(-w / 2, -L, w, L + 30, w / 2)); soft(f, -w / 2, -L, w / 2, 30);
    ov.fillStyle = 'rgba(255,240,225,.35)'; ov.beginPath(); ov.ellipse(-w * .16, -L * .55, w * .1, L * .28, 0, 0, TAU); ov.fill();
    if (!(i === 0 && fire > .05)) nailTip(w, L); if (i === 0) NAILPT = BASE.inverse().transformPoint(ov.getTransform().transformPoint(new DOMPoint(0, -L + w * .14 + w * .85 / 2))); ov.restore(); });
  // polegar saindo para a esquerda
  ov.save(); ov.translate(-150, 40); ov.rotate(-.85); const th = P2(p => p.roundRect(-34, -230, 68, 250, 34)); soft(th, -34, -230, 34, 20); nailTip(68, 230); ov.strokeStyle = 'rgba(168,101,60,.55)'; ov.lineWidth = 2.5; ov.beginPath(); ov.moveTo(-22, -120); ov.quadraticCurveTo(0, -112, 22, -120); ov.stroke(); ov.restore();
  // dorso da mão: limpo (minimalista)
  // luz quente na palma (o giro que cura acordando)
  const lg = ov.createRadialGradient(-20, -20, 5, -20, -20, 170); lg.addColorStop(0, `rgba(255,230,170,${.55 * glow})`); lg.addColorStop(1, 'rgba(255,200,120,0)'); ov.fillStyle = lg; ov.beginPath(); ov.arc(-20, -20, 170, 0, TAU); ov.fill();
  const tipX = -112 + Math.sin(-.16) * 330 * -1, tipY = -168 - Math.cos(-.16) * 330 + 10;
  const M = ov.getTransform(); ov.restore();
  const fx = NAILPT.x, fy = NAILPT.y;
  if (glow > 0 && fire < .05) nailDisk(fx, fy, 95 + 6 * Math.sin(u * 30), u, glow * grow);
  if (fire > 0) { const tx = lerp(fx, W * .12, easeIn(fire)), ty = lerp(fy, H * .08, easeIn(fire)); ov.save(); ov.lineCap = 'round'; [[46, 'rgba(120,10,10,.5)'], [26, '#ff4a3a'], [10, '#ffd86a'], [3, '#fff6d8']].forEach(([w, c]) => { ov.strokeStyle = c; ov.lineWidth = w; ov.beginPath(); ov.moveTo(fx, fy); ov.lineTo(tx, ty); ov.stroke(); }); ov.restore(); nailDisk(tx, ty, 125 * (1 - fire * .5), u, 1);
    onoma('TSC!', W * .3, H * .22, FR.t - fire * .3, { size: 170, rot: -.25, c1: '#ff9a3a', c2: '#d8180c', dur: .6 }); }
  return { fx, fy };
}
// corte no rosto do Wallace e o sangue escorrendo (sobre o rosto do boneco)
function faceCut(Hm, k = 1, drip = 0) { scene.updateMatrixWorld(true); const hd = worldOf(Hm.head), R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); const c = scr(hd), e = scr(hd.clone().addScaledVector(R, .28)); const r = Math.hypot(e[0] - c[0], e[1] - c[1]); if (r < 6) return;
  FR.ov.push(() => { ov.save(); ov.translate(c[0], c[1]); ov.lineCap = 'round'; ov.strokeStyle = `rgba(60,0,4,${k})`; ov.lineWidth = r * .06; ov.beginPath(); ov.moveTo(-r * .55, -r * .05); ov.lineTo(-r * .1, r * .28); ov.stroke(); ov.strokeStyle = `rgba(200,20,30,${k})`; ov.lineWidth = r * .03; ov.stroke();
    for (let i = 0; i < 3; i++) { const x = -r * (.45 - i * .14), y0 = r * (.02 + i * .1), L = r * (.08 + .5 * drip * (1 - i * .25)); ov.strokeStyle = `rgba(170,12,22,${k * .95})`; ov.lineWidth = r * (.04 - i * .008); ov.beginPath(); ov.moveTo(x, y0); ov.lineTo(x + r * .01, y0 + L); ov.stroke(); ov.fillStyle = `rgba(170,12,22,${k})`; ov.beginPath(); ov.arc(x + r * .01, y0 + L, r * (.03 - i * .006), 0, TAU); ov.fill(); }
    ov.restore(); }); }
// a luva branca com a ponta dos dedos manchada de sangue (insert desenhado)
function drawGloveBlood(u, k = 1) { ov.save(); ov.globalAlpha = k; const g0 = ov.createRadialGradient(W / 2, H * .45, 40, W / 2, H * .5, H * .7); g0.addColorStop(0, '#2a3044'); g0.addColorStop(1, '#05060c'); ov.fillStyle = g0; ov.fillRect(0, 0, W, H); halftone(.5, '20,30,60');
  ov.translate(W * .5, H * .66); ov.rotate(-.15); ov.scale(1.7, 1.7); const glove = (p) => { ov.fillStyle = '#f2f0ea'; ov.fill(p); ov.strokeStyle = '#1a1a22'; ov.lineWidth = 8; ov.stroke(p); };
  glove(P2(p => p.roundRect(-150, -40, 300, 330, 70))); [[-105, -.12], [-35, -.04], [35, .04], [100, .12]].forEach(([x, r], i) => { ov.save(); ov.translate(x, -20); ov.rotate(r); glove(P2(p => p.roundRect(-32, -260 + Math.abs(i - 1.5) * 30, 64, 280 - Math.abs(i - 1.5) * 30, 30))); ov.restore(); });
  ov.strokeStyle = 'rgba(60,60,80,.35)'; ov.lineWidth = 5; [-60, 0, 60].forEach(x => { ov.beginPath(); ov.moveTo(x, 260); ov.lineTo(x * 1.1, 40); ov.stroke(); });
  ov.fillStyle = '#1a1a22'; ov.fillRect(-160, 280, 320, 60);
  const bl = sm(0, .5, u); ov.fillStyle = `rgba(160,10,20,${.95 * bl})`; ov.beginPath(); ov.ellipse(-35, -235, 34, 42, -.1, 0, TAU); ov.fill(); ov.beginPath(); ov.ellipse(-105, -200, 26, 30, -.2, 0, TAU); ov.fill(); ov.beginPath(); ov.ellipse(-35, -175, 8, 26 * bl, 0, 0, TAU); ov.fill(); ov.beginPath(); ov.moveTo(-50, -235); ov.quadraticCurveTo(-46, -180 * bl - 30, -40, -230); ov.fill();
  ov.restore(); }

// ======================================================================================================
// CENAS DE DESTAQUE DO KAEL (linguagem de mangá de ação; desenho e cores próprios: capuz escuro, lenço vermelho, vermelho e dourado)
// ======================================================================================================
const KC = { hood: '#1d1a26', hoodHi: '#3a3448', scarf: '#9a1e22', scarfHi: '#c83a3a', skin: '#e8b48a', skinSh: '#c98a5e', line: 'rgba(40,20,20,.85)', hair: '#9a948e' };
const softFill = (path, c0, c1, x0, y0, x1, y1, lw = 3) => { const g = ov.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ov.fillStyle = g; ov.fill(path); ov.strokeStyle = KC.line; ov.lineWidth = lw; ov.stroke(path); };
function bigDisk(x, y, r, u, a = 1, rot = -.4, sq = .45) { ov.save(); ov.translate(x, y); ov.rotate(rot); ov.globalAlpha = a;
  const g = ov.createRadialGradient(0, 0, 4, 0, 0, r * 1.15); g.addColorStop(0, 'rgba(255,248,230,.95)'); g.addColorStop(.3, 'rgba(255,200,110,.45)'); g.addColorStop(.75, 'rgba(230,60,45,.22)'); g.addColorStop(1, 'rgba(160,10,10,0)'); ov.fillStyle = g; ov.beginPath(); ov.ellipse(0, 0, r * 1.15, r * 1.15 * sq, 0, 0, TAU); ov.fill();
  [[.22, '#fff1c8', 20], [.42, '#ffd27a', -16], [.62, '#ff8a5a', 13], [.82, '#ff4a3a', -10], [1.0, '#c81e1e', 8]].forEach(([k, c, sp], i) => { const a0 = u * sp + i; ov.strokeStyle = c; ov.lineWidth = Math.max(2, r * (.035 - i * .004)); ov.lineCap = 'round'; ov.beginPath(); ov.ellipse(0, 0, r * k, r * k * sq, 0, a0, a0 + 4.4); ov.stroke(); });
  const rnd = rng(frameNo(FR.t)); for (let i = 0; i < 14; i++) { const an = rnd() * TAU, rr = r * (.9 + rnd() * .5); ov.fillStyle = i % 2 ? '#ffe7a0' : '#ff7a5a'; ov.globalAlpha = a * rnd(); ov.beginPath(); ov.arc(Math.cos(an) * rr, Math.sin(an) * rr * sq, 2 + rnd() * 4, 0, TAU); ov.fill(); } ov.restore(); }
function kaelHead(x, y, s, { look = 0, eyes = 'angry' } = {}) { ov.save(); ov.translate(x, y); ov.scale(s, s);
  const hood = P2(p => { p.moveTo(-190, 160); p.bezierCurveTo(-230, -60, -150, -230, 0, -235); p.bezierCurveTo(150, -230, 230, -60, 190, 160); p.closePath(); }); softFill(hood, KC.hoodHi, KC.hood, -200, -230, 200, 160, 4);
  const face = P2(p => p.ellipse(0, 10, 128, 150, 0, 0, TAU)); softFill(face, '#f4c49a', KC.skinSh, -120, -130, 120, 160);
  ov.fillStyle = KC.hair; ov.beginPath(); ov.moveTo(-128, -40); ov.quadraticCurveTo(-60, -150, 0, -140); ov.quadraticCurveTo(60, -150, 128, -40); ov.quadraticCurveTo(70, -110, 0, -105); ov.quadraticCurveTo(-70, -110, -128, -40); ov.fill();
  [-1, 1].forEach(sd => { ov.fillStyle = '#ffffff'; ov.beginPath(); ov.ellipse(sd * 52 + look * 8, -2, 34, 15, 0, 0, TAU); ov.fill(); ov.fillStyle = '#5a2a1a'; ov.beginPath(); ov.arc(sd * 52 + look * 14, -2, 11, 0, TAU); ov.fill(); ov.fillStyle = '#120808'; ov.beginPath(); ov.arc(sd * 52 + look * 14, -2, 5, 0, TAU); ov.fill(); ov.strokeStyle = KC.line; ov.lineWidth = 3; ov.beginPath(); ov.ellipse(sd * 52 + look * 8, -2, 34, 15, 0, 0, TAU); ov.stroke();
    ov.fillStyle = '#4a443e'; ov.beginPath(); ov.moveTo(sd * 18, -34); ov.lineTo(sd * 92, eyes === 'angry' ? -48 : -40); ov.lineTo(sd * 90, -36); ov.lineTo(sd * 18, -24); ov.fill(); });
  const scarf = P2(p => { p.moveTo(-150, 40); p.quadraticCurveTo(0, 70, 150, 40); p.lineTo(170, 190); p.quadraticCurveTo(0, 220, -170, 190); p.closePath(); }); softFill(scarf, KC.scarfHi, KC.scarf, -170, 40, 170, 210, 4);
  ov.strokeStyle = 'rgba(60,0,0,.35)'; ov.lineWidth = 3; [70, 110, 150].forEach(y => { ov.beginPath(); ov.moveTo(-150, y); ov.quadraticCurveTo(0, y + 22, 150, y); ov.stroke(); }); ov.restore(); }
// 1) o rosto do Kael atrás da mão apontando (a mão em primeiro plano, a unha girando)
function kaelPeek(u, { glow = 1 } = {}) { const g0 = ov.createRadialGradient(W * .5, H * .42, 40, W * .5, H * .5, H * .75); g0.addColorStop(0, '#6a1e22'); g0.addColorStop(1, '#0a0406'); ov.fillStyle = g0; ov.fillRect(0, 0, W, H); halftone(.5, '120,30,30');
  focusLines(W * .5, H * .4, .6, { color: 'rgba(255,150,110,', inner: .25, n: 70, seed: 11 }); kaelHead(W * .5, H * .36, 1.35, { look: .2 }); drawNailHand(u, { bg: false, at: [W * .62, H * .78], sc: 1.05, rot: -.35, glow }); }
// 2) por cima do ombro: o disco grande na ponta do dedo e o tiro cruzando a tela até o Wallace, lá longe
function overShoulder(u, fire = 0) { const sky = ov.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a3460'); sky.addColorStop(.55, '#d89a8a'); sky.addColorStop(.62, '#eef2f8'); sky.addColorStop(1, '#c8d0dc'); ov.fillStyle = sky; ov.fillRect(0, 0, W, H);
  const tx = W * .78, ty = H * .5; ov.fillStyle = '#161a28'; ov.beginPath(); ov.moveTo(tx - 22, ty + 70); ov.lineTo(tx - 14, ty - 30); ov.lineTo(tx + 14, ty - 30); ov.lineTo(tx + 22, ty + 70); ov.fill(); ov.fillStyle = '#c8ccd0'; ov.beginPath(); ov.arc(tx, ty - 42, 13, 0, TAU); ov.fill();
  speedStreaks(-.32, .55, { color: 'rgba(255,255,255,' });
  // ombro/capuz em primeiro plano e o braço em diagonal até o centro
  const arm = P2(p => { p.moveTo(-60, H * .86); p.quadraticCurveTo(W * .22, H * .66, W * .4, H * .6); p.lineTo(W * .46, H * .72); p.quadraticCurveTo(W * .26, H * .8, W * .1, H * 1.05); p.closePath(); }); softFill(arm, KC.hoodHi, KC.hood, 0, H * .6, W * .46, H);
  const hood = P2(p => { p.moveTo(-60, H * .6); p.bezierCurveTo(W * .1, H * .48, W * .3, H * .6, W * .26, H * .82); p.lineTo(W * .2, H * 1.05); p.lineTo(-60, H * 1.05); p.closePath(); }); softFill(hood, KC.hoodHi, KC.hood, 0, H * .55, W * .3, H, 4);
  const T = drawNailHand(u, { bg: false, at: [W * .47, H * .72], sc: .5, rot: 1.05, glow: 0 }); const fx = T.fx, fy = T.fy;
  if (fire > 0) { const ex = lerp(fx, tx, easeIn(clamp(fire * 1.4))), ey = lerp(fy, ty - 20, easeIn(clamp(fire * 1.4))); ov.save(); ov.lineCap = 'round'; [[30, 'rgba(200,30,30,.35)'], [16, '#ff5a3a'], [7, '#ffd86a'], [2.5, '#fff8e6']].forEach(([w, c]) => { ov.strokeStyle = c; ov.lineWidth = w; ov.beginPath(); ov.moveTo(fx, fy); ov.lineTo(ex, ey); ov.stroke(); }); ov.restore(); bigDisk(ex, ey, 40, u, 1, -.2, .5); }
  bigDisk(fx, fy, 150 * (1 - fire * .5), u, 1, -.55, .5); onoma('TSC!', W * .62, H * .26, FR.t - fire * .4, { size: 190, rot: -.12, c1: '#ff9a3a', c2: '#d8180c', dur: .8 }); }
// 3) close lateral da ponta do dedo: o disco vira um funil girando, faíscas; a unha nasce de novo por baixo
function fingerFunnel(u, grow = 1) { const bg = ov.createRadialGradient(W * .55, H * .45, 30, W * .5, H * .5, H * .7); bg.addColorStop(0, '#2a1830'); bg.addColorStop(1, '#05030a'); ov.fillStyle = bg; ov.fillRect(0, 0, W, H);
  const fing = P2(p => { p.moveTo(-60, H * .62); p.bezierCurveTo(W * .2, H * .5, W * .45, H * .44, W * .62, H * .46); p.bezierCurveTo(W * .7, H * .47, W * .7, H * .58, W * .62, H * .6); p.bezierCurveTo(W * .45, H * .62, W * .2, H * .72, -60, H * .82); p.closePath(); }); softFill(fing, '#f4c49a', KC.skinSh, 0, H * .44, 0, H * .8, 4);
  ov.strokeStyle = 'rgba(160,90,60,.5)'; ov.lineWidth = 3; [[W * .38, H * .5], [W * .18, H * .58]].forEach(([x, y]) => { ov.beginPath(); ov.moveTo(x, y - 30); ov.quadraticCurveTo(x + 14, y + 20, x, y + 70); ov.stroke(); });
  ov.save(); ov.translate(W * .6, H * .465); ov.rotate(-.12); ov.fillStyle = '#f7d3c8'; ov.strokeStyle = 'rgba(168,101,60,.6)'; ov.lineWidth = 2; ov.beginPath(); ov.roundRect(-90 * grow, -22, 110 * grow, 30, 14); ov.fill(); ov.stroke(); ov.restore();
  for (let i = 0; i < 6; i++) bigDisk(W * (.66 + i * .025), H * (.46 - i * .004), 120 - i * 14, u + i * .05, .55 + (i ? 0 : .45), 0, .32 + i * .06);
  const r = rng(frameNo(FR.t) + 2); for (let i = 0; i < 40; i++) { const a = r() * TAU, d = 120 + r() * 330; ov.fillStyle = ['#ffe7a0', '#ff7a5a', '#a8ffd8'][i % 3]; ov.globalAlpha = r(); ov.fillRect(W * .7 + Math.cos(a) * d, H * .46 + Math.sin(a) * d * .7, 3 + r() * 6, 2 + r() * 3); } ov.globalAlpha = 1; }
// 4) o bote: o Kael na diagonal, o braço esticado para a câmera, os anéis gigantes em primeiro plano
function lunge(u, k = 1) { const bg = ov.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#3a1018'); bg.addColorStop(1, '#0c0408'); ov.fillStyle = bg; ov.fillRect(0, 0, W, H); speedStreaks(.75, .7, { color: 'rgba(255,190,170,' });
  ov.save(); ov.translate(W * .3, H * .3); ov.rotate(.5); const body = P2(p => p.roundRect(-150, -40, 300, 700, 120)); softFill(body, KC.hoodHi, KC.hood, -150, 0, 150, 600, 4); ov.restore();
  kaelHead(W * .3, H * .26, 1.0, { look: .5 });
  const arm = P2(p => { p.moveTo(W * .36, H * .42); p.quadraticCurveTo(W * .55, H * .55, W * .72, H * .66); p.lineTo(W * .66, H * .74); p.quadraticCurveTo(W * .5, H * .62, W * .3, H * .5); p.closePath(); }); softFill(arm, KC.hoodHi, KC.hood, W * .3, H * .42, W * .72, H * .74, 4);
  ov.fillStyle = KC.scarf; ov.save(); ov.translate(W * .68, H * .69); ov.rotate(.6); ov.fillRect(-60, -18, 120, 36); ov.restore();
  const tipX = W * .7, tipY = H * .7; const fist = P2(p => p.ellipse(tipX, tipY, 110, 90, .5, 0, TAU)); softFill(fist, '#f4c49a', KC.skinSh, tipX - 100, tipY - 90, tipX + 100, tipY + 90);
  const tip = P2(p => p.ellipse(tipX + 40, tipY + 30, 70, 60, .5, 0, TAU)); softFill(tip, '#ffd9b4', '#e8a878', tipX, tipY, tipX + 110, tipY + 90); ov.fillStyle = '#f7d3c8'; ov.beginPath(); ov.ellipse(tipX + 40, tipY + 10, 34, 24, .5, 0, TAU); ov.fill();
  bigDisk(tipX + 40, tipY + 10, 330 * k, u, .92, -.6, .42); }

// ---- cenas de destaque com o BONECO do Kael (o visual de sempre) + o poder desenhado por cima ----
function overShoulderCam(Hm, target, { back = 1.6, side = -.6, up = .35, fov = 44 } = {}) { scene.updateMatrixWorld(true); const hd = worldOf(Hm.head), P0 = SETS.neve.position; const d = new THREE.Vector3(target[0] + P0.x - hd.x, 0, target[2] + P0.z - hd.z).normalize();
  const c = hd.clone().addScaledVector(d, -back).add(new THREE.Vector3(-d.z * side, up, d.x * side)); cam('neve', [c.x - P0.x, c.y - P0.y, c.z - P0.z], [target[0], 1.2, target[2]], { fov }); }
function handPower(Hm, r, u, { beamTo = null, fire = 0 } = {}) { scene.updateMatrixWorld(true); const tip = worldOf(Hm.rtip); const tgt = beamTo ? beamTo.clone() : null;
  FR.ov.push(() => { const c = scr(tip); if (tgt && fire > 0) { const t = scr(tgt), k = easeIn(clamp(fire * 1.4)), ex = lerp(c[0], t[0], k), ey = lerp(c[1], t[1], k); ov.save(); ov.lineCap = 'round'; [[30, 'rgba(200,30,30,.35)'], [16, '#ff5a3a'], [7, '#ffd86a'], [2.5, '#fff8e6']].forEach(([w, col]) => { ov.strokeStyle = col; ov.lineWidth = w; ov.beginPath(); ov.moveTo(c[0], c[1]); ov.lineTo(ex, ey); ov.stroke(); }); ov.restore(); bigDisk(ex, ey, 34, u, 1, -.2, .5); }
    bigDisk(c[0], c[1], r * (1 - fire * .5), u, 1, -.5, .48); }); }
// 27–29 (+30) — a unha gira, a mão para de tremer, o tiro; a unha nasce de novo; rajada; o ataque dos dois
const KUP = [.8, 0, KP[2] + .8];
SH[27] = ({ u, d }) => { NS(); kAt(KUP, null, { ...SHOOT_K, rsh: [-1.4, 0, -.3], rel: [-.4, 0, 0] }, { eyes: 'squint', brows: 'angry', hurt: 2 }); walAt(WP, null, STAND_W); caneAt(wal(), .1); scene.updateMatrixWorld(true);
  twoShotN(KUP, WP, { bias: -.6 }); if (u >= d - 1.7) faceCam(kael(), { dist: 2.4, fov: 30, strip: 0, side: -.25 }); FR.ov.push(() => { if (u < d - 1.7) drawNailHand(u, { tremble: Math.max(0, 1 - u / (d * .5)), glow: sm(.2, 1.0, u) }); else drawNailHand(u, { bg: false, at: [W * .66, H * .93], sc: 1.1, rot: -.3, glow: 1 }); }); FR.bars = 1; };
function shotLine(from, to, q, i = 0) { const p = from.clone().lerp(to, clamp(q)); nailAt(i, p, to.clone().sub(from).normalize()); nailFX(p, from.clone().lerp(to, Math.max(0, q - .5)), 1); return p; }
SH[28] = ({ u, d }) => { NS(); const R = .25, HIT = .62; kAt(KUP, null, seq(u, [[0, SHOOT_K], [R, { ...SHOOT_K, rsh: [-1.6, 0, .1], spine: [.25, -.5, 0] }], [R + .5, SHOOT_K]]), { eyes: 'squint', brows: 'angry', hurt: 2 }); walAt(WP, null, u < HIT ? STAND_W : { ...STAND_W, lsh: [-.7, 0, .5], lel: [-1.0, 0, 0] }); caneAt(wal(), .1);
  scene.updateMatrixWorld(true); const from = worldOf(kael().rtip), glove = worldOf(wal().ltip ?? wal().rtip); if (u >= HIT - .05 && u < HIT + .1) shotLine(from, glove, 1); sqz(kael(), .1 * pulse(u, R - .05, .25));
  if (u < HIT) { overShoulderCam(kael(), WP); handPower(kael(), 130, u, { beamTo: worldOf(wal().spine).add(new THREE.Vector3(0, .5, 0)), fire: sm(R, HIT, u) }); FR.ov.push(() => { speedStreaks(-.3, .45, { color: 'rgba(255,255,255,' }); onoma('TSC!', W * .62, H * .24, FR.t - sm(R, HIT, u) * .4, { size: 190, rot: -.12, c1: '#ff9a3a', c2: '#d8180c', dur: .8 }); }); } else twoShotN(KUP, WP, { bias: -.6 });
  FR.ov.push(() => { if (u >= HIT && u < HIT + .9) { const c = scr(glove); mangaHit(c[0], c[1], (u - HIT) / .9, { word: 'TSC!', R: 440, rot: .9, big: .85 }); } }); impact(u, HIT, [1, .2, .25], .1); FR.bars = 1; };
SH[29] = ({ u, d }) => {
  const S = S_(29, d), B0 = S + .2, A = S + 2.6, HD = A + 3.6, CUT = A + 4.4; NS();
  // fala: close da unha crescendo de novo → rajada dedo por dedo → ataque combinado (unhas pelos lados, esfera pelo meio) → raspa o casaco, corta o rosto
  const wdodge = seqV(u, [[0, WP], [B0 + .4, WP], [B0 + .7, [WP[0] - .5, 0, WP[2]]], [B0 + 1.2, [WP[0] + .4, 0, WP[2] + .2]], [A, [WP[0] + .4, 0, WP[2] + .2]], [HD, [WP[0] + .1, 0, WP[2] - .3]]]);
  walAt(wdodge, null, seq(u, [[0, STAND_W], [B0 + .45, { ...STAND_W, spine: [-.05, 0, .35] }], [B0 + .9, STAND_W], [B0 + 1.25, { ...STAND_W, spine: [-.05, 0, -.35] }], [B0 + 1.7, STAND_W], [HD - .2, { ...STAND_W, spine: [-.2, 0, .2] }], [CUT, { ...STAND_W, head: [-.3, .4, 0] }], [CUT + 1, STAND_W]]), { eyes: u > CUT ? 'big' : 'squint' }); caneAt(wal(), .1);
  const dp = seqV(u, [[0, DDOWN], [A, DDOWN], [A + 1.2, [DP[0] - .4, 0, DP[2] - 1.4]]]);
  kAt(seqV(u, [[0, KUP], [A, KUP], [A + 1.2, [KP[0] + .6, 0, KP[2] - 2.0]]]), null, seq(u, [[0, SHOOT_K], [B0, SHOOT_K], ...[0, 1, 2, 3, 4].flatMap(i => [[B0 + .1 + i * .3, { ...SHOOT_K, rsh: [-1.6, 0, .1] }], [B0 + .25 + i * .3, SHOOT_K]]), [A, RUN_D], [A + 1.2, SHOOT_K], [A + 1.4, { ...SHOOT_K, rsh: [-1.6, 0, .1] }], [A + 1.6, SHOOT_K]]), { eyes: 'squint', brows: 'angry', hurt: 2 });
  dAt(dp, null, seq(u, [[0, GUARD_D], [A, RUN_D], [A + 1.2, GUARD_D], [HD - .7, WIND_D], [HD - .35, REL_D], [HD, FOLL_D], [HD + 1.2, GUARD_D]]), { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 3 }); sqz(davi(), .1 * pulse(u, HD - .4, .3)); armSmear(davi(), u, HD - .35);
  scene.updateMatrixWorld(true); const kf = worldOf(kael().rtip), wch = worldOf(wal().spine).add(new THREE.Vector3(0, .55, 0)), wface = worldOf(wal().head);
  for (let i = 0; i < 5; i++) { const t0 = B0 + .1 + i * .3; if (u > t0 && u < t0 + .5) shotLine(kf, wch.clone().add(new THREE.Vector3((i % 2 ? -1 : 1) * .6, (i - 2) * .15, 0)), (u - t0) / .4, i); }
  for (let i = 0; i < 6; i++) { const t0 = A + 1.3 + i * .22; if (u > t0 && u < t0 + .45) shotLine(kf, (i === 5 ? wface : wch.clone().add(new THREE.Vector3((i % 2 ? -1 : 1) * .7, 0, 0))), (u - t0) / .35, 5 + i); }
  const h = handD(); let sp = h; if (u > HD - .35 && u < HD + .6) sp = h.clone().lerp(wch.clone().add(new THREE.Vector3(.45, 0, 0)), sm(HD - .35, HD, u)).add(new THREE.Vector3(0, 0, 0)); gsAt(sp, 1, { grow: 1 });
  if (u < B0) { twoShotN(KUP, WP, { bias: -.6 }); FR.ov.push(() => fingerFunnel(u, sm(.2, S * .8, u))); }
  else if (u < B0 + .7) { scene.updateMatrixWorld(true); const t = worldOf(kael().spine).add(new THREE.Vector3(0, .4, 0)).lerp(worldOf(kael().rtip), .6), P0 = SETS.neve.position, a = kael().g.rotation.y; cam('neve', [t.x - P0.x + Math.sin(a) * 3.4 + Math.cos(a) * .9, .55, t.z - P0.z + Math.cos(a) * 3.4 - Math.sin(a) * .9], [t.x - P0.x, t.y, t.z - P0.z], { fov: 48, roll: .22 }); handPower(kael(), 230, u); FR.ov.push(() => speedStreaks(.75, .7, { color: 'rgba(255,190,170,' })); }
  else if (u < B0 + 1.4) { overShoulderCam(kael(), wdodge); handPower(kael(), 120, u, { beamTo: wch, fire: ((u - B0 - .7) / .35) % 1 }); }
  else if (u < A) twoShotN(KUP, wdodge, { bias: .6 });
  else twoShotN(dp, wdodge, { bias: .85 * Math.sin((u - A) * .7), push: .85 });
  FR.ov.push(() => { if (u > HD && u < HD + .8) { const c = scr(wch); mangaHit(c[0] + 60, c[1], (u - HD) / .8, { word: 'RASG!', R: 420, rot: .2, big: .8, drops: false }); } if (u > CUT && u < CUT + .8) { const c = scr(wface); mangaHit(c[0], c[1], (u - CUT) / .8, { word: 'TSC!', R: 360, rot: -.5, big: .75 }); } });
  if (u > CUT + .1) faceCut(wal(), 1, sm(CUT + .2, CUT + 3, u)); impact(u, HD, [1, .72, .1], .06); impact(u, CUT, [1, .2, .25], .08); FR.shake = .04 * decay(u, HD, 5) + .04 * decay(u, CUT, 5); FR.bars = 1;
};
// 31 (+32) — "Interessante." o sangue na luva; bate DUAS vezes: as unhas congeladas no ar viram contra o Kael; três bengaladas no Davi
SH[31] = ({ u, d }) => {
  const S = S_(31, d), T0 = S + .7, T1 = T0 + 5, BACK = T1 + .1; const frozen = u >= T0 && u < T1; const uf = frozen ? T0 : u; NS({ freezeT: frozen ? G.T0[31] + T0 : undefined, clockT: frozen ? G.T0[31] + T0 : undefined });
  const KQ = [KP[0] + .6, 0, KP[2] - 2.0], DQ = [DP[0] - .4, 0, DP[2] - 1.4];
  const wpos = seqV(u, [[0, WP], [T0 + .5, WP], [T0 + 1.6, [DQ[0] + .8, 0, DQ[2] - .3]], [T0 + 3.4, [DQ[0] + .8, 0, DQ[2] - .3]], [T1 - .1, WP]]);
  walAt(wpos, null, seq(u, [[0, STAND_W], [S - .6, { ...STAND_W, lsh: [-1.2, 0, .3], lel: [-1.6, 0, 0], head: [.1, 0, 0] }], [S - .1, STAND_W], [T0 - .5, TAP_UP], [T0 - .3, TAP_DN], [T0 - .15, TAP_UP], [T0, TAP_DN], [T0 + .5, WALK_W], [T0 + 1.6, STRIKE_W], [T0 + 1.9, STRIKE_W2], [T0 + 2.3, STRIKE_W], [T0 + 2.6, STRIKE_W2], [T0 + 3.0, STRIKE_W], [T0 + 3.3, STRIKE_W2], [T0 + 3.5, WALK_W], [T1 - .2, STAND_W]]), { eyes: 'squint', brows: 'angry' }); caneAt(wal(), u > T0 + 1.5 && u < T0 + 3.4 ? -1.2 + Math.sin(u * 14) * .6 : .1);
  const fallD = sm(BACK, BACK + .9, u), fallK = sm(BACK, BACK + .7, u);
  dAt(fallD > 0 ? [DQ[0] - fallD * .8, 0, DQ[2] + fallD * .6] : DQ, null, fallD < 1 ? (fallD > 0 ? HURT : { ...FOLL_D }) : LIE, { eyes: fallD > 0 ? 'closed' : 'squint', mouth: 'o', hurt: 3 }); if (fallD >= 1) lay(davi(), 1.45);
  kAt(fallK > 0 ? [KQ[0] + fallK * .9, 0, KQ[2] + fallK * .5] : KQ, null, fallK < 1 ? (fallK > 0 ? HURT : { ...SHOOT_K, rsh: [-1.6, 0, .1] }) : LIE, { eyes: fallK > 0 ? 'closed' : 'squint', mouth: 'o', hurt: 3 }); if (fallK >= 1) lay(kael(), 1.45);
  scene.updateMatrixWorld(true); const kf = worldOf(kael().rtip);
  // a fileira de unhas: sai do Kael antes da parada, congela no ar, o Wallace vira cada uma; no fim cravam no casaco do Kael
  for (let i = 0; i < 12; i++) { const t0 = T0 - .9 + i * .07; if (uf < t0) continue; const tgt = v3(wp('neve', [WP[0] + (i - 5.5) * .14, 1.2 + (i % 3) * .2, WP[2] + .6]));
    const qf = clamp((uf - t0) / .9) * .7; let p = kf.clone().lerp(tgt, qf); let dir = tgt.clone().sub(kf).normalize();
    const flipped = u > T0 + .8 + i * .05; if (flipped) dir.negate(); if (u >= BACK) { const back = kf.clone().add(new THREE.Vector3(0, -.1, 0)); p = p.clone().lerp(back, sm(BACK, BACK + .25, u)); }
    if (!(u > BACK + .3)) { nailAt(i, p, dir, frozen ? 0 : 1); if (!frozen) nailFX(p, p.clone().addScaledVector(dir, -.6), 1); } }
  // câmera: o sangue na luva → as duas batidas → travelling lento por entre as unhas congeladas → bengaladas → o tempo volta
  if (u < S * .45) { faceCam(wal(), { dist: 2.8, fov: 26, strip: 0, side: -.3 }); faceCut(wal(), 1, .6 + sm(0, S * .45, u) * .4); }
  else if (u < S) FR.ov.push(() => drawGloveBlood(u - S * .45, sm(S * .45, S * .45 + .15, u)));
  else if (u < T0 + .2) lowCam(WP, { dist: 3.6, h: .3, side: .5, look: 2.0 });
  else if (u < T0 + 1.6) { const k = (u - T0) / 1.6; cam('neve', [lerp(KQ[0] + 1.5, WP[0] + 1.0, k), 1.25, lerp(KQ[2] + 1.0, WP[2] + 1.5, k)], [WP[0], 1.25, WP[2] + .3], { fov: 44 }); }
  else if (u < T1) twoShotN(DQ, wpos, { bias: .4, push: .75 });
  else twoShotN(DQ, KQ, { bias: .3, push: .85 });
  timeStop(u, T0, worldOf(wal().spine)); FR.ov.push(() => { if (u > T0 + 1.6 && u < T0 + 3.4) { const c = scr(worldOf(davi().spine).add(new THREE.Vector3(0, .5, 0))); const ph = ((u - T0 - 1.6) % .35) / .35; if (ph < .3) onoma('TOC', c[0] + 80, c[1] - 120, FR.t - ph * .35, { size: 120, c1: '#e8f0ff', c2: '#8aa8e0', dur: .35 }); } });
  impact(u, BACK, [.6, .75, 1], .1); FR.shake = .08 * decay(u, BACK, 4); snowPuff(v3(wp('neve', [DQ[0] - .8, .2, DQ[2] + .6])), u, BACK + .9); FR.bars = 1; FR.mute = frozen ? 1 : 0;
};
// 33 — "Ainda não era suficiente." os dois no chão; silêncio
const DQd = [-1.2, 0, DP[2] - .8], KQd = [1.2, 0, KP[2] - 1.5];
const downBoth = () => { dAt(DQd, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(davi(), -1.45); kAt(KQd, 0, LIE, { eyes: 'closed', hurt: 3 }); lay(kael(), 1.45); };
SH[33] = ({ u, d }) => { NS(); downBoth(); walAt(WP, PI, STAND_W); caneAt(wal(), .1); const k = ease(u / d); cam('neve', [lerp(0, .3, k), lerp(1.5, 1.8, k), DQd[2] + lerp(6.5, 7.5, k)], [0, .2, DQd[2] - .6], { fov: 50 }); FR.grade = mixGrade(FR.grade, GR.cold, .5); FR.bars = 1; };
// 34–36 — o verso do pergaminho; "cinco segundos viram um minuto…"; ele vai para o Olho Grande
SH[34] = ({ u, d }) => { SCI(); FR.ov.push(() => { sepiaPaper(1); ov.fillStyle = '#e8d6ae'; ov.strokeStyle = '#6a4a22'; ov.lineWidth = 8; ov.fillRect(110, H * .22, W - 220, H * .56); ov.strokeRect(110, H * .22, W - 220, H * .56);
  const n = Math.floor(160 * sm(0, d * .7, u)); for (let i = 0; i < n; i++) { const th = i * 137.5 * PI / 180, r = 22 * Math.sqrt(i); ov.fillStyle = i % 13 === 0 ? '#8a2a1a' : '#5a3a1a'; ov.beginPath(); ov.arc(W / 2 + Math.cos(th) * r, H * .5 + Math.sin(th) * r, i % 13 === 0 ? 12 : 6, 0, TAU); ov.fill(); }
  if (u > d * .6) { circle(W / 2, H * .5, 30 + Math.sin(u * 8) * 6, { stroke: '#c0181a', w: 8 }); txt('CENTRO', W / 2, H * .5 - 70, { size: 54, color: '#c0181a', stroke: 0 }); } txt('O VERSO DO PERGAMINHO', W / 2, H * .17, { size: 60, color: '#ffc21a' }); filmFX(.5); }); };
SH[35] = ({ u, d }) => { NS({ eyeSpeed: .15 }); const k = u / d, wp0 = [0, 0, lerp(-11, -15, k)]; walAt(wp0, PI, WALK_W(u)); caneAt(wal(), .1); downBoth(); cam('neve', [-.8, 1.0, -4.5], [1.5, 3.2, -20], { fov: 48 });
  FR.ov.push(() => { const v = u < d * .33 ? '5 s' : u < d * .66 ? '1 MIN' : '∞'; txt(v, W / 2, H * .2, { size: 170, color: '#e8f0ff', scale: backOut(((u / d * 3) % 1) / .2) }); }); FR.bars = 1; };
SH[36] = ({ u, d }) => { NS({ eyeSpeed: .2 }); walAt([0, .18, -16.0], faceTo([0, 0, -16], EYEDIR), { ...STAND_W, spine: [-.1, 0, 0] }); caneAt(wal(), .1); if (wal().coatTails) wal().coatTails.rotation.z = Math.sin(u * 5) * .08; const k = ease(u / d);
  cam('neve', [lerp(-.9, -.7, k), .35, lerp(-12.4, -12.9, k)], [lerp(4, 12, k), lerp(3, 12, k), -45], { fov: 54 }); FR.bars = 1; };
// 37–39 — o que ele não viu: a mão do Davi; replay em tempo parado: os sulcos giram um milímetro; a espiral dourada
SH[37] = ({ u, d }) => { NS(); downBoth(); scene.updateMatrixWorld(true); const h = handD(); placeSph(0, h, 0, 1, .4); VCLOSE7(h, { dx: .25, dy: .2, dz: .9, fov: 32 }); FR.grade = mixGrade(FR.grade, GR.cold, .4); FR.bars = 1; };
SH[38] = ({ u, d }) => { NS({ freezeT: G.T0[18] + 1 }); walAt(WP, null, { ...REACH_W, lel: [-1.2, 0, 0], lsh: [-1.0, 0, .2] }); caneAt(wal(), .1); scene.updateMatrixWorld(true); const g = worldOf(wal().ltip ?? wal().rtip).add(new THREE.Vector3(0, .08, .08)); placeSph(0, g, 0, 1, .4);
  VCLOSE7(g, { dx: .15, dy: .05, dz: .5, fov: 28 }); FR.grade = mixGrade(FR.grade, { sat: .22, tint: [.82, .93, 1.18], vig: .82, grain: .035, ca: .02, expo: .92 }, 1); const tic = sm(d * .55, d * .62, u);
  FR.ov.push(() => { const [x, y, R] = sphScreen(g); ov.save(); ov.beginPath(); ov.arc(x, y, R * .97, 0, TAU); ov.clip(); engravedSpiral(x, y, R, -.6 - tic * .06, 1, `rgba(255,220,120,${.5 + tic * .5})`, Math.max(4, R * .05)); ov.restore(); if (tic > 0 && tic < 1) txt('tic', x + R * .9, y - R, { size: 60, color: '#ffe680' }); txt('TEMPO PARADO', W / 2, H * .17, { size: 70, color: '#e8f0ff' }); }); FR.bars = 1; };
SH[39] = ({ u, d }) => { NS(); downBoth(); scene.updateMatrixWorld(true); const h = handD(); placeSph(0, h, FR.t * 2, 1, .5); VCLOSE7(h, { dx: .15, dy: .1, dz: .55, fov: 30 });
  FR.ov.push(() => { const [x, y, R] = sphScreen(h); ov.save(); ov.beginPath(); ov.arc(x, y, R * .97, 0, TAU); ov.clip(); engravedSpiral(x, y, R, -u * .6, 1, 'rgba(255,220,120,.95)', Math.max(4, R * .05)); ov.restore(); txt('1,618', W / 2, H * .2, { size: 120, color: '#ffd86a' }); }); FR.bars = 1; };
// 40 — ele entra no Olho Grande; o tempo começa a falhar no mundo inteiro (neve para e volta, relógio pula)
SH[40] = ({ u, d }) => { const glitch = Math.floor(u * 3) % 2 === 0 && u > d * .4; NS({ freezeT: glitch ? G.T0[40] + Math.floor(u * 3) / 3 : undefined, clockT: G.T0[40] + Math.floor(u * 1.5) * 7, eyeSpeed: .35 });
  const k = ease(u / d); const vis = 1 - sm(d * .2, d * .4, u); if (vis > 0) { const p0 = [0, lerp(.18, .72, sm(0, d * .3, u)), lerp(-16, -17.3, sm(0, d * .3, u))]; walAt(p0, PI, WALK_W(u)); caneAt(wal(), .1); } cam('neve', [-.6, 2.0, -6], [1.5, lerp(3, 6, k), -22], { fov: 50 });
  FR.ov.push(() => { const a = pulse(u, d * .2, d * .25); if (a > 0) { const g = ov.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .45, H * .5); g.addColorStop(0, `rgba(255,250,240,${a})`); g.addColorStop(1, 'rgba(255,250,240,0)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); } });
  if (glitch && Math.floor(u * 6) % 3 === 0) FR.inv = 1; FR.ov.push(() => { if (glitch) { ov.save(); ov.globalAlpha = .25; ov.fillStyle = '#9ab8ff'; ov.fillRect(0, 0, W, H); ov.restore(); } }); FR.shake = glitch ? .02 : 0; FR.bars = 1; };
// 41 — "Segue pra parte 8. A final."
SH[41] = ({ u, d }) => { NS({ eyeSpeed: .3 }); cam('neve', [0, 6, 4], [EYEDIR[0] * .6, 24, -60], { fov: 50 }); FR.black = sm(.3, 2.0, u) * .85;
  FR.ov.push(() => { const a = sm(d * .45, d * .58, u); if (a) { txt('8.', W / 2, H * .4, { size: 380, color: '#ffd34a', a, scale: backOut((u - d * .45) / .3), stroke: 16 }); txt('FINAL', W / 2, H * .58, { size: 110, color: '#e8e0d0', a: sm(d * .6, d * .7, u) }); } });
  FR.black = Math.max(FR.black, sm(d - .6, d - .05, u)); };

// =====================================================================
// PÓS DE CENA
// =====================================================================
const LIVE7 = ['davi', 'daviBeat', 'kaelFull', 'wallace', 'wallaceHood'];
window.POSTFX = ({ u, d, id }) => {
  (FR.lay || []).forEach(([Hm, r, l]) => layDown(Hm, r, l));
  liveCast(LIVE7);
  const laid = new Set((FR.lay || []).filter(([, r]) => Math.abs(r) > .3).map(([Hm]) => Hm));
  (FR.sq || []).forEach(([Hm, a]) => { if (!Hm?.g.visible) return; Hm.g.scale.x *= 1 - a * .55; Hm.g.scale.y *= 1 + a; });
  LIVE7.forEach(k => { if (!AIR.has(CH[k]) && !laid.has(CH[k])) groundFix(CH[k], false); }); AIR.clear();   // deitados: já ficam rentes ao chão (layDown)
  if (SETS.neve.visible) LIVE7.forEach(k => contactShadow(k, CH[k], laid.has(CH[k])));
  if (FR.bars) FR.ov.push(() => bars(FR.bars));
};

// ---- reaproveitado pela Parte 8 (import dinâmico) ----
export { wal, CANE, caneAt, timeStop, NAILS, nailAt, nailFX, CRIM, STAND_W, STRIKE_W, STRIKE_W2, REACH_W, TAP_UP, TAP_DN, SHOOT_K, FLIGHT_K, WALK_W, AIR, handPower, drawNailHand, nailDisk };
