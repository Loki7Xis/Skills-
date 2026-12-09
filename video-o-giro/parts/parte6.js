// O GIRO · Parte 6 — "Golden Spin". Carregado por main.js com ?p=6.
// Abre com 1:30 de luta no pátio do bolicho (a janela estoura), Golden Spin: Breaker Ball, a morte do Profeta, o pergaminho sumido e a vila nevada.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, HANDS, SH, ANIME, scene, camera, ov,
  mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral, makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor,
  canvasTex, glowTex, gradientBg, woodTex, rng, makeHuman, pose, face, makeHand2D, palmPoint, paintedPlane,
  mixGrade, newSet, show, wp, put, cam, proj, worldOf, stone, spiral, placeStone, SKIN, sciBg, skyDay, skyGold, skyNight, lights, plane, box, cyl, tree, flame,
  bigHand, txt, label3d, line, arrow, circle, T0, v3, monk, sitMonk,
  FPS, frameNo, focusLines, speedStreaks, halftone, onoma, impact, decay, zoomPunch, bokehDots } = G;
import { BRONZE, CRIMSON, orbitSpiral, ballSpin, spinRings, spinSigil, swirlDust, vibMarks, vortexTrail, torsionHit, spinBallFX, GOLD, RED, glowStroke, spiralFX, sparkBurst, spiralWave, trailFX, auraFX, godRays, dizzyEyes, bez, TAU, C, closeHand, rot2cam, throwPose, bodyScrollTex, kStones } from './comum.js';
import { ribbonPair, filmFX, GR_SEPIA, whipSmear, rainFX, lightning, sakuga, countFX, liveCast, bars, makeVortex, hitStop, ghostLimbs, speedBg, inkFrame, eyeStrip } from './fx.js';
import { makeHorse, horsePose, horseBillboard } from './horse.js';

// =====================================================================
// PERSONAGENS
// =====================================================================
const PROF = { skin: 0xd8a47e, shirt: 0x46566a, sleeve: 0x46566a, longSleeve: true, poncho: 0x5a6a80, ponchoStripe: 0x8a2a22, belt: 0x3a2418, pants: 0x3a3430, shoes: 0x2a1c14,
  hair: 0xb8b4ac, hairStyle: 'curly', longHair: true, beard: 0x9a948e, brow: 0x8a847e, blindfold: 0xe8dcc0, age: true };
CH.profeta = makeHuman({ ...PROF, hat: 0x34343c, fscar: 0x8a5a5a, bolas: true, scale: [1.04, 1.1, 1.04] });
CH.profYoung = makeHuman({ ...PROF, poncho: 0x6a5a48, ponchoStripe: 0x4a3a2a, hair: 0x5a4a3a, beard: 0x5a4a3a, brow: 0x4a3a2a, age: false, scale: [1.0, 1.04, 1.0] });
CH.profYoungS = makeHuman({ ...PROF, poncho: 0x6a5a48, ponchoStripe: 0x4a3a2a, hair: 0x5a4a3a, beard: 0x5a4a3a, brow: 0x4a3a2a, age: false, fscar: 0x8a5a5a, scale: [1.0, 1.04, 1.0] });
CH.profBoy = makeHuman({ skin: 0xd8a47e, shirt: 0xd8c8a8, sleeve: 0xd8c8a8, pants: 0x5a4a3a, shoes: 0x3a2a1a, hair: 0x4a3a2a, hairStyle: 'curly', brow: 0x4a3a2a, blindfold: 0xe8dcc0, scale: [.72, .72, .72] });
CH.kaelFull = makeHuman({ hood: 0x1d1a26, scarf: 0x9a1e22, shirt: 0x26222e, sleeve: 0x26222e, longSleeve: true, vest: 0x15131b, belt: 0x6a1c1c, strap: true,
  pants: 0x18161e, shoes: 0x1a1414, skin: 0xc9956e, hair: 0x9a948e, beard: 0x5a544e, brow: 0x4a443e });
CH.hooded = makeHuman({ hood: 0x0e0e14, shirt: 0x0e0e14, sleeve: 0x0e0e14, longSleeve: true, pants: 0x0e0e14, shoes: 0x0e0e14, skin: 0x0e0e14, hair: 0x0e0e14, brow: 0x0e0e14, scale: [1.06, 1.12, 1.06] });
CH.hooded.tintFix = 0x15151c;
CH.ramiroYoung = makeHuman({ skin: 0xe2b48a, shirt: 0x6a2a2e, sleeve: 0x6a2a2e, longSleeve: true, apron: 0x5a3a24, pants: 0x2a2730, shoes: 0x2a1c14, hair: 0x3a2a20, hairStyle: 'curly', brow: 0x3a2a20, loupe: true });
['profeta', 'profYoung', 'profYoungS', 'profBoy', 'kaelFull', 'hooded', 'ramiroYoung'].forEach(k => scene.add(CH[k].g));
const prof = () => CH.profeta, kael = () => CH.kaelFull;
const DAVI_OPT = { placket: true, skin: SKIN, shirt: 0xd6cfc0, sleeve: 0xd6cfc0, longSleeve: true, vest: 0x6b4a32, pants: 0x3e3c46, hair: 0x352416, hairStyle: 'curly', longHair: true, beard: 0x6a4a32, loupe: true, belt: 0x3a2a1c };
CH.daviBeat = makeHuman({ ...DAVI_OPT, beat: true }); scene.add(CH.daviBeat.g);
const BEAT_T = () => -1;   // na Parte 6 o Davi já está com a roupa rasgada
const davi = () => (FR.t >= BEAT_T() ? CH.daviBeat : CH.davi);
const HURTLV = () => 3;
const KHURT = () => 1;
const spirit = makeHorse(); scene.add(spirit.g); EXTRA.push(spirit.g);
function putHorse(set, p, heading, gait, t, k = 1, sc = 1.12) { spirit.g.visible = true; spirit.g.position.set(...wp(set, p)); spirit.g.rotation.set(0, 0, 0); spirit.g.scale.setScalar(sc); spirit.heading = heading; spirit.gait = gait; horsePose(spirit, t, gait, k); horseBillboard(spirit, camera, heading); }

// =====================================================================
// ESFERAS DE BRONZE DO SINO
// =====================================================================
const bronzeTex = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2c46a'); gr.addColorStop(.5, '#c98a2e'); gr.addColorStop(1, '#7a4a18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,35,10,.8)'; g.lineWidth = 5; for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = (x / w * 2 * h + k * h / 3) % (h * 2) - h / 2; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(255,240,190,.55)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = (x / w * 2 * h + k * h / 3) % (h * 2) - h / 2 + 4; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
function makeSphere(r = .06) { const g = new THREE.Group(); g.ball = mesh(new THREE.SphereGeometry(r, 32, 20), toon(0xffffff, { map: bronzeTex, emissive: 0x3a2008, emissiveIntensity: .25 }), { parent: g, ol: true, olc: 0xfff0c0, olt: r * .12 });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb030, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(r * 5); g.add(sp); g.glow = sp; scene.add(g); EXTRA.push(g); return g; }
const SPH = [makeSphere(), makeSphere()];
const SPR = [ribbonPair(0xffb42a, .07), ribbonPair(0xffb42a, .07)];
const RR = [ribbonPair(0xff3a2a, .06)];
function placeSph(i, p, spin, sc = 1, glow = .5) { const s = SPH[i]; s.visible = true; s.position.copy(p); s.scale.setScalar(sc); s.ball.rotation.set(.4, spin, .2); s.glow.material.opacity = glow; }
// GIRO 2.0: raio da bola em tela + anéis/vibração quando ela está girando forte (glow >= .7)
const RIGHT = new THREE.Vector3();
function sphScreen(p, sc = 1) { RIGHT.setFromMatrixColumn(camera.matrixWorld, 0); const c = proj(p.toArray()), e = proj(p.clone().addScaledVector(RIGHT, .06 * sc).toArray()); return [c[0], c[1], Math.hypot(e[0] - c[0], e[1] - c[1])]; }
const _placeSph = placeSph;
placeSph = function (i, p, spin, sc = 1, glow = .5) { _placeSph(i, p, spin, sc, glow); if (!window.NOSPIN2) SPH[i].glow.material.opacity = glow * .25; if (glow >= .7 && !window.NOSPIN2) { const pp = p.clone(); FR.ov.push(() => { const [x, y, R] = sphScreen(pp, sc); spinBallFX(x, y, R, clamp((glow - .6) * 2.5), { vib: R > 14 }); }); } };
const MILLS = [];
function windmill(parent, p, h = 5, R = 1.1, rate = 2, nb = 16) {
  const g = group(parent, p); const steel = toon(0x8a8e94), dark = toon(0x5a5e64);
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; const b = h * .12;
  legs.forEach(([x, z]) => { const m = cyl(.03, .045, h * 1.01, steel, { parent: g }, 6); m.position.set(x * b * .55, h / 2, z * b * .55); m.rotation.set(-z * .1, 0, x * .1); });
  for (let k = 1; k < 5; k++) { const y = h * k / 5, w = b * 1.1 * (1 - k / 5 * .55); [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([x, z]) => box(x ? .02 : w, .02, z ? .02 : w, dark, { pos: [x * w / 2, y, z * w / 2], parent: g, shadow: false })); }
  const head = group(g, [0, h, 0]); cyl(.08, .08, .3, dark, { rot: [PI / 2, 0, 0], parent: head }); box(.04, .5, 1.3, steel, { pos: [0, .1, -.9], parent: head, ol: true, olt: .006 });
  const rot = group(head, [0, 0, .2]); for (let i = 0; i < nb; i++) { const a = i / nb * TAU, bl = group(rot); bl.rotation.z = a; box(R * .78, .02, .16, toon(i % 2 ? 0xc8ccd2 : 0xa8acb4), { pos: [R * .55, 0, 0], rot: [.35, 0, 0], parent: bl, shadow: false }); }
  mesh(new THREE.TorusGeometry(R * .93, .02, 6, 40), dark, { parent: rot }); cyl(.1, .1, .1, dark, { rot: [PI / 2, 0, 0], parent: rot });
  const m = { g, rot, rate, ph: rng(MILLS.length + 3)() * TAU }; MILLS.push(m); return m;
}
// =====================================================================
// O BOLICHO DO PROFETA (bar de campanha ao pé da torre): balcão, prateleiras de garrafas, ventiladores de teto,
// vitrola, roleta, mesas, janela e porta abertas para o vale (tudo que gira é "visível" para o Profeta)
// =====================================================================
const FANS = [], SPINNERS = [];
const pampaTex = (night = false) => canvasTex(512, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h * .6); gr.addColorStop(0, '#5a96d8'); gr.addColorStop(1, '#cfe4f0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a9a4a'; g.beginPath(); g.moveTo(0, h * .62); g.quadraticCurveTo(w * .3, h * .52, w * .6, h * .6); g.quadraticCurveTo(w * .8, h * .66, w, h * .58); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.strokeStyle = '#4a4e54'; g.lineWidth = 3; [[.2, .62, 70], [.55, .6, 110], [.8, .6, 55]].forEach(([x, y, hh]) => { const X = x * w, Y = y * h; g.beginPath(); g.moveTo(X - 10, Y); g.lineTo(X, Y - hh); g.lineTo(X + 10, Y); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(X, Y - hh); g.lineTo(X + Math.cos(a) * hh * .25, Y - hh + Math.sin(a) * hh * .25); g.stroke(); } }); });
{ const s = newSet('bar', [2400, 0, 0], gradientBg([[0, '#1a120c'], [1, '#2a1c12']]));
  const R = rng(23);
  plane(10, 12, toon(0xffffff, { map: woodTex('#6a4a2c', 'rgba(30,15,8,.4)', [6, 6]) }), { pos: [0, 0, 1.5], parent: s });
  const wall = toon(0xffffff, { map: woodTex('#8a6440', 'rgba(40,20,10,.3)', [4, 1]) });
  box(9.2, 3.4, .15, wall, { pos: [0, 1.7, -3.0], parent: s }); [-4.6, 4.6].forEach(x => box(.15, 3.4, 9, wall, { pos: [x, 1.7, 1.5], parent: s }));
  box(9.2, .12, 9, toon(0x4a3020), { pos: [0, 3.4, 1.5], parent: s }); [-3, -1, 1, 3].forEach(x => box(.16, .16, 9, toon(0x3a2416), { pos: [x, 3.3, 1.5], parent: s }));
  box(9.2, .9, .05, toon(0x5a3a22), { pos: [0, .45, -2.92], parent: s });   // lambri
  // balcão e prateleiras com garrafas
  box(5.2, 1.05, .6, toon(0x6a3a1e), { pos: [-.4, .52, -1.95], parent: s, ol: true, olt: .008 }); box(5.4, .08, .75, toon(0x8a5a32), { pos: [-.4, 1.08, -1.95], parent: s, ol: true, olt: .006 });
  const glassC = [0x3a7a4a, 0x8a3a22, 0xc89a3a, 0x3a4a8a, 0xd8d0b0, 0x5a2a3a];
  s.bottles = []; [1.35, 1.85, 2.35].forEach(y => { box(5.0, .05, .3, toon(0x5a3a22), { pos: [-.4, y - .02, -2.8], parent: s }); for (let x = -2.7; x < 1.9; x += .22 + R() * .08) { const hh = .2 + R() * .14; const b = cyl(.04, .045, hh, toon(glassC[Math.floor(R() * 6)], { transparent: true, opacity: .85 }), { pos: [x, y + hh / 2, -2.78], parent: s }, 10); cyl(.015, .02, .06, toon(0x2a1a10), { pos: [x, y + hh + .03, -2.78], parent: s }, 6); s.bottles.push(b); } });
  // prateleira da parede direita (as pedras do Kael estouram ali)
  [1.45, 1.85].forEach(y => { box(.28, .05, 1.8, toon(0x5a3a22), { pos: [4.42, y - .02, 1.0], parent: s }); for (let z = .2; z < 1.8; z += .2 + R() * .06) { const hh = .18 + R() * .1; cyl(.04, .045, hh, toon(glassC[Math.floor(R() * 6)], { transparent: true, opacity: .85 }), { pos: [4.42, y + hh / 2, z], parent: s }, 10); } });
  // placa
  const sign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#3a2214'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.font = '900 64px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0d8a0'; g.fillText('BOLICHO DO PROFETA', w / 2, h / 2 + 4); });
  paintedPlane(s, 2.6, .65, sign, [-.4, 2.85, -2.9], { basic: true, alpha: false });
  // banquinhos giratórios no balcão
  for (let i = 0; i < 4; i++) { const st = group(s, [-2.4 + i * 1.1, 0, -1.25]); cyl(.2, .2, .07, toon(0x8a2a22), { pos: [0, .72, 0], parent: st, ol: true, olt: .005 }); cyl(.03, .03, .7, toon(0x8a8e94), { pos: [0, .36, 0], parent: st }); cyl(.18, .2, .03, toon(0x5a5e64), { pos: [0, .02, 0], parent: st }); }
  // vitrola no balcão (disco girando) e roleta na parede
  const vit = group(s, [-2.3, 1.12, -2.0]); box(.5, .14, .4, toon(0x6a2a1a), { pos: [0, .07, 0], parent: vit, ol: true, olt: .005 }); s.disc = group(vit, [0, .15, 0]); cyl(.17, .17, .01, toon(0x141414), { parent: s.disc }, 32); cyl(.06, .06, .012, toon(0xd8282a), { parent: s.disc }, 16);
  const horn = mesh(new THREE.ConeGeometry(.22, .45, 20, 1, true), toon(0xd9a441, { side: THREE.DoubleSide }), { pos: [.15, .42, -.1], rot: [0, 0, -.9], parent: vit });
  const rolT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 12; i++) { g.fillStyle = ['#c0392b', '#f0e0c0', '#2a6ab8', '#f0e0c0'][i % 4]; g.beginPath(); g.moveTo(w / 2, w / 2); g.arc(w / 2, w / 2, w / 2 - 4, i / 12 * TAU, (i + 1) / 12 * TAU); g.fill(); } g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, TAU); g.stroke(); });
  s.rol = mesh(new THREE.CircleGeometry(.42, 40), basic(0xffffff, { map: rolT }), { pos: [2.75, 2.1, -2.9], parent: s, shadow: false });
  // ventiladores de teto
  [[-2.2, .8], [.4, .4], [2.4, .9]].forEach(([x, z], i) => { const f = group(s, [x, 3.3, z]); cyl(.015, .015, .45, toon(0x2a2a2a), { pos: [0, -.22, 0], parent: f }); const r = group(f, [0, -.48, 0]); cyl(.1, .1, .1, toon(0x8a6a3a), { parent: r, ol: true, olt: .004 });
    for (let b = 0; b < 4; b++) { const bl = group(r); bl.rotation.y = b * PI / 2; box(.72, .02, .14, toon(0x7a5232), { pos: [.42, 0, 0], rot: [.15, 0, 0], parent: bl, ol: true, olt: .004 }); }
    const F = { g: f, rot: r, rate: 5 + i * 1.3, ph: i, R: .78 }; FANS.push(F); SPINNERS.push({ obj: r, R: .78, rate: F.rate, axis: 'y' }); });
  // mesas e cadeiras; a mesa da conversa (térmica, cuia e pião)
  const table = (p, r = .45) => { const t = group(s, p); cyl(r, r, .05, toon(0x7a4a26), { pos: [0, .76, 0], parent: t, ol: true, olt: .006 }, 28); cyl(.05, .07, .74, toon(0x4a2c18), { pos: [0, .37, 0], parent: t }); cyl(.28, .3, .03, toon(0x4a2c18), { pos: [0, .02, 0], parent: t }); return t; };
  table([.4, 0, 1.15]); table([-3.2, 0, -.3], .4); table([3.3, 0, -.4], .4); table([-3.4, 0, 3.0], .4);
  [[-3.7, -.3], [-2.7, -.3], [3.8, -.4], [2.8, -.4]].forEach(([x, z]) => { const c = group(s, [x, 0, z]); box(.4, .05, .4, toon(0x6a4026), { pos: [0, .45, 0], parent: c }); [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]].forEach(([a, b]) => box(.04, .45, .04, toon(0x4a2c18), { pos: [a, .22, b], parent: c })); box(.4, .5, .04, toon(0x6a4026), { pos: [0, .72, x > 0 ? .19 : -.19], parent: c }); });
  s.thermo = group(s, [.62, .79, 1.0]); cyl(.075, .075, .42, toon(0xc8ccd2), { pos: [0, .21, 0], parent: s.thermo, ol: true, olt: .005 }); cyl(.05, .06, .07, toon(0x2a2a2a), { pos: [0, .45, 0], parent: s.thermo });
  s.cuia = group(s); mesh(new THREE.SphereGeometry(.07, 16, 10, 0, TAU, 0, PI * .62), toon(0x8a5a2a), { rot: [PI, 0, 0], parent: s.cuia, ol: true, olt: .004 }); mesh(new THREE.CircleGeometry(.055, 16), toon(0x5a8a2a), { pos: [0, .045, 0], rot: [-PI / 2, 0, 0], parent: s.cuia }); cyl(.006, .006, .2, toon(0xd8d8d8), { pos: [.02, .1, 0], rot: [0, 0, -.25], parent: s.cuia });
  const pt = canvasTex(256, 64, (g, w, h) => { ['#b8743a', '#e8c070', '#8a2a22', '#e8c070'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 4, w, h / 4); }); });
  s.top = mesh(new THREE.LatheGeometry([[0, 0], [.012, .012], [.06, .06], [.08, .1], [.065, .12], [.02, .13], [.012, .18], [0, .18]].map(([x, y]) => new THREE.Vector2(x, y)), 20), toon(0xffffff, { map: pt }), { pos: [.2, .79, 1.25], parent: s, ol: true, olt: .004 });
  // janela (esquerda) e porta (direita) abertas para o vale, com cata-ventos lá fora
  paintedPlane(s, 1.6, 1.1, pampaTex(), [-4.5, 1.8, 1.6], { rotY: PI / 2, basic: true, alpha: false }); [[-4.48, 1.8, .7], [-4.48, 1.8, 2.5]].forEach(p => box(.04, 1.2, .3, toon(0x8a2a22), { pos: p, parent: s }));
  paintedPlane(s, 1.2, 2.2, pampaTex(), [4.5, 1.1, 3.6], { rotY: -PI / 2, basic: true, alpha: false });
  // lampiões pendurados
  s.lamps = [[-1.2, 2.6, -.6], [1.6, 2.6, -.4], [-.2, 2.7, 2.4]].map(p => { const L = flame(s, p); L.l.intensity = 3.5; cyl(.004, .004, .7, basic(0x2a1a10), { pos: [p[0], p[1] + .45, p[2]], parent: s, shadow: false }); return L; });
  s.shards = []; const qq = rng(19); for (let i = 0; i < 50; i++) { const m = mesh(new THREE.TetrahedronGeometry(.025 + qq() * .035), toon(glassC[i % 6], { transparent: true, opacity: .8 }), { parent: s, shadow: false }); m.v = [(qq() - .5) * 4, qq() * 3 + 1, (qq() - .5) * 4]; m.w = [qq() * 12, qq() * 12, qq() * 12]; m.visible = false; s.shards.push(m); }
  s.motes = makeParticles({ n: 100, size: .03, color: 0xffe0a0, box: [8, 3, 7], vel: [.03, .02, 0], wob: .2, opacity: .6, add: true, seed: 71 }); s.add(s.motes);
  lights(s, { hemi: [0xffd8a8, 0x3a2414, .6], dir: [0xffe0b0, .7], dpos: [3, 6, 5], box: 7 });
  s.onShow = (o) => { FANS.forEach((F, i) => { const stop = (o.fanStop && o.fanStop[i] != null) ? o.fanStop[i] : null; const tt = stop != null ? Math.min(FR.t, stop) : FR.t; F.rot.rotation.y = F.ph + tt * F.rate; });
    s.disc.rotation.y = FR.t * 3.5; s.rol.rotation.z = FR.t * 1.2; s.top.rotation.set(Math.sin(FR.t * 3) * .1, FR.t * 30, Math.cos(FR.t * 3) * .1);
    s.lamps.forEach((L, i) => { L.l.intensity = 3.5 + Math.sin(FR.t * 9 + i) * .4; }); s.motes.update(FR.t, [0, 1.5, 1]); s.shards.forEach(m => m.visible = false);
    if (o.cuia) { s.cuia.visible = true; s.cuia.position.copy(o.cuia); s.cuia.rotation.z = o.cuiaRot ?? 0; } else { s.cuia.visible = true; s.cuia.position.set(.45, .83, 1.3); s.cuia.rotation.z = 0; } };
}
function barShards(center, t, n = 40) { const s = SETS.bar; s.shards.slice(0, n).forEach(m => { if (t < 0 || t > 1.6) return; m.visible = true;
  m.position.set(center[0] + m.v[0] * t * .5, Math.max(.03, center[1] + m.v[1] * t - 4.9 * t * t), center[2] + m.v[2] * t * .5); m.rotation.set(m.w[0] * t, m.w[1] * t, m.w[2] * t); }); }
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s]));
const POST = (id) => TLS[id].post || 0, PRE = (id) => TLS[id].pre || 0;
const SEPIA = () => { FR.grade = GR_SEPIA; FR.ov.push(() => filmFX(.8)); FR.dust = false; };
const KNEEL = { hy: .5, lhip: [-1.4, 0, .1], rhip: [-.2, 0, -.1], lkn: [1.6, 0, 0], rkn: [1.5, 0, 0] };
const SIT = { hy: .62, lhip: [-1.5, 0, .15], rhip: [-1.5, 0, -.15], lkn: [1.5, 0, 0], rkn: [1.5, 0, 0] };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const STRIKE = { rsh: [-1.6, 0, -.1], rel: [0, 0, 0], spine: [.25, -.3, 0], lsh: [-.6, 0, .5], lhip: [-.4, 0, 0], rkn: [.4, 0, 0] };
const WIND = { rsh: [-1.0, 0, -.6], rel: [-1.6, 0, 0], spine: [-.1, .4, 0], lsh: [-1.2, 0, .3], lel: [-.4, 0, 0] };
const HURT = { spine: [-.5, 0, .2], head: [-.4, 0, 0], lsh: [-1.8, 0, 1.0], rsh: [-1.8, 0, -1.0], hy: .85 };
const THROW = (k, side = 0) => ({ rsh: [side !== 1 ? lerp(-2.6, -1.5, k) : -.6, 0, -.3], rel: [side !== 1 ? lerp(-1.2, 0, k) : -.8, 0, 0], lsh: [side !== 0 ? lerp(-2.6, -1.5, k) : -.6, 0, .3], lel: [side !== 0 ? lerp(-1.2, 0, k) : -.8, 0, 0], spine: [k * .3, (side === 0 ? -.3 : .3) * k, 0], lhip: [-.3 * k, 0, 0], rkn: [.3 * k, 0, 0] });
const SPIN_OVER = (a) => ({ rsh: [-2.9, 0, -.2], rel: [-.3 + Math.sin(a) * .2, 0, 0], lsh: [-.5, 0, .3], spine: [-.05, 0, 0] });   // boleadeiras girando acima da cabeça
// posições no vale: Kael e Davi à esquerda, Profeta à direita
const VK = [-1.6, 0, .9], VD = [-.6, 0, 1.3], VP = [1.4, 0, 1.0];
let ACT = 'bar';   // set da cena (o bolicho; 'vale' nos planos de fora)
const V = (p) => cwSet(ACT, p);
const VSIDE = (o = {}) => cam(ACT, [o.x ?? 0, o.y ?? 1.4, o.z ?? 6.6], [o.lx ?? 0, o.ly ?? 1.15, 1.0], { fov: o.fov ?? 50, roll: o.roll ?? 0, ap: .0012 });
const VCLOSE = (p, o = {}) => { const C0 = SETS[ACT].position; cam(ACT, [p.x - C0.x + (o.dx ?? .6), p.y + (o.dy ?? .05), p.z - C0.z + (o.dz ?? 1.8)], [p.x - C0.x + (o.lx ?? 0), p.y + (o.ly ?? 0), p.z - C0.z], { fov: o.fov ?? 34, ap: .003, roll: o.roll ?? 0 }); };
const profAt = (p, ry, o = {}, f = {}) => { put(prof(), ACT, p, ry ?? faceTo(p, VD)); pose(prof(), { lsh: [-.5, 0, .3], rsh: [-.5, 0, -.3], ...o }); face(prof(), { mouth: 'line', ...f }); };
const daviAt = (p, ry, o = {}, f = {}) => { put(davi(), ACT, p, ry ?? faceTo(p, VP)); pose(davi(), { lsh: [-.7, 0, .4], rsh: [-.7, 0, -.4], ...o }); face(davi(), { brows: 'angry', hurt: HURTLV(), ...f }); };
const kaelAt = (p, ry, o = {}, f = {}) => { put(kael(), ACT, p, ry ?? faceTo(p, VP)); pose(kael(), { lsh: [-.6, 0, .4], rsh: [-.6, 0, -.4], ...o }); face(kael(), { brows: 'angry', hurt: KHURT(), ...f }); };
const TIED = { lsh: [-.9, 0, .25], rsh: [-.9, 0, -.25], lel: [-1.2, 0, 0], rel: [-1.2, 0, 0] };
function barShow(o = {}) { ACT = 'bar'; const s = show('bar', o); FR.grade = { ...GR.warm, vig: .7 }; FR.bloom = .9; FR.rays = true; return s; }
function valeShow(o = {}) { ACT = 'vale'; const s = show('vale', o); FR.grade = o.dusk ? { ...GR.gold, tint: [1.1, .92, .9] } : { ...GR.warm, sat: 1.02 }; FR.bloom = .7; return s; }
// cuia na mão do Profeta (ou caída)
const cuiaAt = (p, rot = 0) => ({ cuia: p, cuiaRot: rot });

// ---------- visão do Profeta: só o que gira existe, com o rastro do futuro ----------
function vision(k = 1) { if (k <= 0) return; FR.grade = mixGrade(FR.grade, { sat: .04, tint: [.82, .9, 1.05], vig: .85, grain: .05, ca: .01, expo: .62 }, k);
  FR.ov.push(() => { ov.save(); ov.globalAlpha = .35 * k; ov.fillStyle = '#0a0c14'; ov.fillRect(0, 0, W, H); ov.restore();
    ov.save(); ov.globalAlpha = k; ov.translate(W - 180, 330); ov.strokeStyle = '#cfd8ff'; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(-60, 0, 46, 26, 0, 0, TAU); ov.stroke(); ov.beginPath(); ov.arc(-60, 0, 12, 0, TAU); ov.fillStyle = '#cfd8ff'; ov.fill();
    ov.font = '900 60px RC'; ov.textBaseline = 'middle'; ov.fillStyle = FR.visBlind ? '#6a6a74' : '#ff5a44'; ov.fillText('+10s', 0, 4); ov.restore();
    if (SETS.bar.visible) FANS.forEach(F => { const c = F.rot.getWorldPosition(new THREE.Vector3()), p = proj(c.toArray()), e = proj(c.clone().add(new THREE.Vector3(F.R, 0, 0)).toArray()); if (p[2] > 1) return; const rx = Math.max(20, Math.abs(e[0] - p[0])), a0 = -F.rot.rotation.y;
      ov.save(); ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 6; ov.shadowColor = '#ff4a3a'; ov.shadowBlur = 16; ov.globalAlpha = .85 * k; ov.beginPath(); ov.ellipse(p[0], p[1], rx, rx * .22, 0, a0, a0 + 2.2); ov.stroke(); ov.restore(); }); }); }
function futureTrail(P, q0, q1, k = 1, col = '#ff4a3a', w = 10) { if (k <= 0) return; const pts = []; for (let i = 0; i <= 24; i++) { const p = proj(P(lerp(q0, q1, i / 24)).toArray()); if (p[2] < 1) pts.push(p); }
  if (pts.length < 2) return; glowStroke(() => { pts.forEach((p, i) => i ? ov.lineTo(p[0], p[1]) : ov.moveTo(p[0], p[1])); }, col, w, 24, .85 * k);
  const e = pts[pts.length - 1]; circle(e[0], e[1], 14, { fill: col, a: .9 * k }); }
function holeAt(p, r = 70, k = 1) { const c = proj(p.toArray()); ov.save(); ov.globalAlpha = k; ov.fillStyle = '#000'; ov.beginPath(); ov.arc(c[0], c[1], r, 0, TAU); ov.fill(); ov.strokeStyle = 'rgba(200,210,230,.5)'; ov.lineWidth = 3; ov.beginPath(); ov.arc(c[0], c[1], r + 6, 0, TAU); ov.stroke(); ov.restore(); }

// ---------- boleadeiras: três bolas de pedra presas por tiras de couro ----------
const BOLA = (() => { const g = new THREE.Group(); scene.add(g); EXTRA.push(g); const m = toon(0x8a867e);
  g.balls = [0, 1, 2].map(() => mesh(new THREE.SphereGeometry(.055, 14, 10), m, { parent: g, ol: true, olt: .006 }));
  const lg = new THREE.BufferGeometry(); g.lp = new Float32Array(18); lg.setAttribute('position', new THREE.BufferAttribute(g.lp, 3)); g.cords = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4a2e18 })); g.cords.frustumCulled = false; g.add(g.cords);
  // c = centro (nó), a = ângulo, r = raio, n = normal do plano de giro
  g.set = (c, a, r = .38, n = new THREE.Vector3(0, 1, 0)) => { g.visible = true; const u = new THREE.Vector3(1, 0, 0); if (Math.abs(n.dot(u)) > .9) u.set(0, 0, 1); const v1 = u.clone().cross(n).normalize(), v2 = n.clone().cross(v1).normalize();
    g.balls.forEach((b, i) => { const t = a + i * TAU / 3; b.position.copy(c).addScaledVector(v1, Math.cos(t) * r).addScaledVector(v2, Math.sin(t) * r); g.lp.set([c.x, c.y, c.z, b.position.x, b.position.y, b.position.z], i * 6); });
    g.cords.geometry.attributes.position.needsUpdate = true; g.c = c.clone(); }; return g; })();

// ---------- placar ----------
function placar(n, since = 9) { ov.save(); const x = 70, y = 300; ov.font = '900 54px RC'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = 10; ov.strokeStyle = '#120c08'; const s = `ACERTOS: ${n}`;
  const pop = since < .5 ? backOut(since / .2) : 1; ov.translate(x, y); ov.scale(pop, pop); ov.strokeText(s, 0, 0); ov.fillStyle = n ? '#ffd34a' : '#ffffff'; ov.fillText(s, 0, 0); ov.restore(); }

// =====================================================================
// PLANOS 1–10: FLASHBACK EM SÉPIA (o Profeta contando)
const KST = [0, 1, 2, 3, 4, 5].map(() => { const g = new THREE.Group(); mesh(new THREE.DodecahedronGeometry(.045), toon(0x8a2a22, { emissive: 0x3a0806, emissiveIntensity: .4 }), { parent: g, ol: true, olt: .005 });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff3a2a, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(.3); g.add(sp); scene.add(g); EXTRA.push(g); return g; });
const KR = [ribbonPair(0xff3a2a, .05), ribbonPair(0xff3a2a, .05), ribbonPair(0xff3a2a, .05)];
const BR = ribbonPair(0x8aa8e0, .05);
const VPF = [1.8, 0, 1.0], VKF = [-1.3, 0, 1.0], VDF = [-.4, 0, 1.4];   // posições de luta
function stoneFly(i, a, b, q, bend = .3, wob = 0, k = 1) { const B = bez(a, a.clone().lerp(b, .5).add(new THREE.Vector3(0, bend, 0)), b); const qq = clamp(q), wv = (t) => new THREE.Vector3(Math.sin(t * 30) * wob, Math.cos(t * 23) * wob, 0);
  const p = B(qq).add(wv(qq)); const s = KST[i]; s.visible = true; s.position.copy(p); s.rotation.set(q * 20, q * 13, 0); if (i < 3) { const pts = []; for (let j = 0; j <= 12; j++) { const t = Math.max(0, qq - .2 + .2 * j / 12); pts.push(B(t).add(wv(t))); } KR[i].set(pts, k * (window.NOSPIN2 ? 1 : .12));
    if (!window.NOSPIN2 && qq > 0 && qq < 1) { const vp = []; for (let j = 0; j <= 18; j++) { const t = Math.max(0, qq - .45 + .45 * j / 18); vp.push(B(t).add(wv(t))); } FR.ov.push(() => { const sp = vp.map(v => proj(v.toArray())); let len = 0; for (let j = 1; j < sp.length; j++) len += Math.hypot(sp[j][0] - sp[j - 1][0], sp[j][1] - sp[j - 1][1]); vortexTrail(sp, k * .85, { R0: clamp(len * .12, 30, 110), turns: clamp(len / 120, 1.5, 4.5), col: CRIMSON }); }); } } return { B, p }; }
function flySph(i, a, b, q, bend = .4, k = 1, spin = 40, trail = true) { const B = bez(a, a.clone().lerp(b, .5).add(new THREE.Vector3(0, bend, .5 * bend)), b); const qq = clamp(q); const p = B(qq); placeSph(i, p, q * spin, 1, .85);
  if (trail) { const pts = []; for (let j = 0; j <= 14; j++) pts.push(B(Math.max(0, qq - .25 + .25 * j / 14))); SPR[i].set(pts, k * (window.NOSPIN2 ? 1 : .1));
    if (!window.NOSPIN2 && qq < 1) { const vp = []; for (let j = 0; j <= 24; j++) vp.push(B(Math.max(0, qq - .55 + .55 * j / 24))); FR.ov.push(() => { const sp = vp.map(v => proj(v.toArray())), [x, y, R] = sphScreen(p);
      let len = 0; for (let j = 1; j < sp.length; j++) len += Math.hypot(sp[j][0] - sp[j - 1][0], sp[j][1] - sp[j - 1][1]); vortexTrail(sp, k * (1 - sm(.85, 1, qq) * .5), { R0: clamp(len * .16, 45, 170), turns: clamp(len / 110, 2, 5.5), holeR: R }); spinRings(x, y, Math.max(R, 10), k); ballSpin(x, y, R, k); orbitSpiral(x, y, Math.max(R, 10), k * .7); }); } } return p; }
const fightLive = (id) => [20, 21, 22, 23, 24, 25, 26, 30, 31, 32, 33].includes(id);

const KNEE1 = { hy: .55, lhip: [-1.4, 0, .1], rkn: [1.5, 0, 0], lkn: [1.4, 0, 0], spine: [.4, 0, 0], lsh: [-.3, 0, .4], rsh: [-.6, 0, -.4] };

// =====================================================================
// PARTE 6 — PERSONAGENS EXTRAS: o Profeta envelhecendo (duas etapas) e o segundo cavalo
// =====================================================================
CH.profOld1 = makeHuman({ ...PROF, hat: 0x34343c, fscar: 0x8a5a5a, bolas: false, hair: 0xdcd8d0, beard: 0xdcd8d0, brow: 0xd0ccc4, skin: 0xd09c7a, scale: [1.02, 1.06, 1.02] });
CH.profOld2 = makeHuman({ ...PROF, fscar: 0x8a5a5a, bolas: false, hair: 0xf6f6f2, beard: 0xf8f8f4, brow: 0xf0f0ec, skin: 0xc4a088, shirt: 0x5a6470, sleeve: 0x5a6470, poncho: 0x6a7482, scale: [1.0, .98, 1.0] });
['profOld1', 'profOld2'].forEach(k => scene.add(CH[k].g));
const horse2 = makeHorse(); scene.add(horse2.g); EXTRA.push(horse2.g);
function putH(hz, set, p, heading, gait, t, k = 1, sc = 1.12) { hz.g.visible = true; hz.g.position.set(...wp(set, p)); hz.g.rotation.set(0, 0, 0); hz.g.scale.setScalar(sc); hz.heading = heading; hz.gait = gait; horsePose(hz, t, gait, k); horseBillboard(hz, camera, heading); }
function rideOn(D, hz, side = 1) { scene.updateMatrixWorld(true); const s = hz.saddle.getWorldPosition(new THREE.Vector3()); D.g.visible = true;
  const toCam = new THREE.Vector3(camera.position.x - s.x, 0, camera.position.z - s.z).normalize(); D.g.position.set(s.x + toCam.x * .08, s.y - .62, s.z + toCam.z * .08);
  const camAng = Math.atan2(toCam.x, toCam.z); D.g.rotation.set(0, camAng + side * hz.root.scale.x * .85, 0); D.base ||= D.g.scale.clone(); D.g.scale.copy(D.base);
  pose(D, { hy: .62, lhip: [-.62, 0, .18], rhip: [-.62, 0, -.18], lkn: [.85, 0, 0], rkn: [.85, 0, 0], lsh: [-.9, 0, .2], lel: [-.9, 0, 0], rsh: [-.9, 0, -.2], rel: [-.9, 0, 0], spine: [.15, 0, 0] });
  const far = hz.root.scale.x > 0 ? D.rhip : D.lhip, near = far === D.rhip ? D.lhip : D.rhip; far.visible = false; near.visible = true; D.hiddenLeg = far; }

// =====================================================================
// GOLDEN SPIN — efeito próprio: braços de espiral áurea (r cresce 1,618× a cada quarto de volta) em tinta dourada,
// sempre EM VOLTA da bola (a bola continua à vista, girando). Sem brilho aditivo: traço de nanquim + faixas de cor.
// =====================================================================
const PHI = 1.618;
function goldArm(g, x, y, r0, th0, thMax, rot, sq = 1) { g.beginPath(); for (let i = 0; i <= 64; i++) { const th = th0 + (thMax - th0) * i / 64, r = r0 * Math.pow(PHI, th / (PI / 2)); const px = Math.cos(th + rot) * r, py = Math.sin(th + rot) * r * sq; i ? g.lineTo(x + px, y + py) : g.moveTo(x + px, y + py); } }
function bands(path, w, a, cols = ['#3a1806', '#ff7a10', '#ffc02a', '#fff2b0']) { ov.save(); ov.lineCap = ov.lineJoin = 'round'; ov.globalAlpha = a; [1, .72, .44, .16].forEach((f, i) => { ov.strokeStyle = cols[i]; ov.lineWidth = Math.max(1, w * f); path(ov); ov.stroke(); }); ov.restore(); }
// GOLDEN SPIN = o efeito de giro da Parte 5 (tinta: bola girando, arcos de rotação, espiral de ar, poeira, tremor)
// + uma cópia EXATAMENTE igual em dourado, um pouco maior e defasada no tempo, para as duas camadas aparecerem juntas.
const GOLDP = ['#ffe45a', '#ffc21a', '#6a3a04'];
function giroLayer(x, y, R, a, col, ax, vib) { swirlDust(x, y, R, a, col); orbitSpiral(x, y, R, a * .8, col, ax); spinRings(x, y, R, a, { axis: ax, col }); if (vib) vibMarks(x, y, R, a * .85, 4, col); }
function goldSpin(x, y, R, a = 1, { grow = 1, perfect = 0, axis = -.5 } = {}) {
  if (a <= 0 || R < 3) return; const r = rng(frameNo(FR.t) + 3), j = R * .04 * (1 - perfect); x += (r() - .5) * j; y += (r() - .5) * j;
  ballSpin(x, y, R, a, axis, lerp(26, 60, perfect));
  giroLayer(x, y, R, a * (1 - perfect * .5), BRONZE, axis, perfect < .5);                       // o giro da Parte 5
  const t0 = FR.t; FR.t = t0 * 1.15 + .37; giroLayer(x, y, R * lerp(1.0, 1.14, grow), a * lerp(.5, 1, grow), GOLDP, axis + .5, perfect < .5); FR.t = t0;   // a cópia dourada
  if (perfect > 0) { ov.save(); ov.globalAlpha = a * perfect; ov.strokeStyle = '#6a3a04'; ov.lineWidth = Math.max(2, R * .1); ov.beginPath(); ov.arc(x, y, R * 1.14, 0, TAU); ov.stroke(); ov.strokeStyle = '#ffe45a'; ov.lineWidth = Math.max(1, R * .045); ov.stroke(); ov.restore(); } }

// =====================================================================
// CLOSE DE ACERTO EM ESTILO MANGÁ (planos 10, 15 e 23): quadro congelado inclinado, fundo em hachura de nanquim,
// espiral em faixas laranja-amarelo saindo do ponto de contato (do pequeno para o grande), respingos e raios vermelhos.
// =====================================================================
function zig(x, y, ang, L, w, a) { const pts = [[0, 0], [L * .35, -w], [L * .3, w * .3], [L * .7, -w * .6], [L * .62, w * .6], [L, 0]];
  const P = (g) => { g.beginPath(); pts.forEach(([u, v], i) => { const X = x + Math.cos(ang) * u - Math.sin(ang) * v, Y = y + Math.sin(ang) * u + Math.cos(ang) * v; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); };
  ov.save(); ov.globalAlpha = a; ov.lineJoin = 'miter'; ov.strokeStyle = '#1a0806'; ov.lineWidth = w * .9; P(ov); ov.stroke(); ov.strokeStyle = '#e8281a'; ov.lineWidth = w * .5; P(ov); ov.stroke(); ov.restore(); }
function mangaHit(x, y, k, { word = 'TÓC!', R = 520, rot = 0, freeze = .45, wx = W * .62, wy = H * .26, drops = true, big = 1 } = {}) {
  if (k < 0 || k > 1) return; const fz = k < freeze ? 1 : 1 - sm(freeze, 1, k);
  // fundo: lavagem creme + hachura diagonal + linhas de foco escuras
  if (fz > 0) { ov.save(); ov.globalAlpha = .5 * fz; ov.fillStyle = '#f4ead6'; ov.fillRect(0, 0, W, H); ov.globalAlpha = .28 * fz; ov.strokeStyle = '#2a1a10'; ov.lineWidth = 2.2;
    for (let i = -H; i < W + H; i += 14) { ov.beginPath(); ov.moveTo(i, 0); ov.lineTo(i - H * .45, H); ov.stroke(); } ov.restore();
    focusLines(x, y, fz, { color: 'rgba(30,14,8,', inner: .18, n: 110, seed: 5 }); }
  // espiral: abre do ponto de contato para fora
  const g = easeOut(clamp(k / (freeze + .15))), th = lerp(.4, 3.6, g) * PI, r0 = R * .045 * big, a = 1 - sm(.75, 1, k);
  bands(q => goldArm(q, x, y, r0, 0, th, rot - k * .8, .92), 70 * big, a); bands(q => goldArm(q, x, y, r0 * .7, 0, th * .92, rot - k * .8 + PI * .9, .92), 38 * big, a * .85);
  // respingos e lascas
  if (drops) { const r = rng(31); ov.save(); for (let i = 0; i < 26; i++) { const an = r() * TAU, d = (40 + r() * R * .9) * (.3 + g * .7); ov.globalAlpha = a; ov.fillStyle = i % 4 ? '#8a1410' : '#2a1006'; ov.beginPath(); ov.arc(x + Math.cos(an) * d, y + Math.sin(an) * d * .85, (3 + r() * 8) * big, 0, TAU); ov.fill(); } ov.restore(); }
  // raios vermelhos de impacto (marcas de mangá)
  const r2 = rng(47); for (let i = 0; i < 4; i++) { const an = rot + i * 1.6 + r2() * .6; zig(x + Math.cos(an) * 70 * big, y + Math.sin(an) * 70 * big, an, (150 + r2() * 90) * big, 34 * big, a * fz); }
  onoma(word, wx, wy, FR.t - k * .9, { size: 210 * big, rot: -.18, c1: '#ff9a3a', c2: '#d8180c', dur: .9 });
}
// faísca de pó: o que a Breaker Ball toca vira pó (partículas de tela)
function dustBurst(x, y, k, { n = 40, col = '#b8a488', R = 200, seed = 3, up = 1 } = {}) { if (k <= 0 || k >= 1) return; const r = rng(seed); ov.save();
  for (let i = 0; i < n; i++) { const an = r() * TAU, sp = (.3 + r()) * R, px = x + Math.cos(an) * sp * easeOut(k) + k * 120, py = y + Math.sin(an) * sp * easeOut(k) * .6 - k * 80 * up; ov.globalAlpha = (1 - k) * (.5 + r() * .5); ov.fillStyle = col; ov.beginPath(); ov.arc(px, py, 2 + r() * 6 * (1 - k * .5), 0, TAU); ov.fill(); }
  ov.restore(); }
// batimento: pulso vermelho nas bordas
const heartbeat = (u, beats, k = 1) => FR.ov.push(() => beats.forEach(b => { const ph = u - b; if (ph > 0 && ph < .35) { const g = ov.createRadialGradient(W / 2, H / 2, W * .25, W / 2, H / 2, H * .65); g.addColorStop(0, 'rgba(90,0,0,0)'); g.addColorStop(1, `rgba(110,0,0,${(1 - ph / .35) * .55 * k})`); ov.fillStyle = g; ov.fillRect(0, 0, W, H); } }));

// =====================================================================
// O PÁTIO DO BOLICHO AO ENTARDECER: fachada com a janela estourada, porta aberta com luz quente, varanda com lampião,
// carroça, barril, palanque de amarrar cavalo, cerca, cata-ventos e coxilhas ao fundo. Sol baixo e sombras compridas.
// =====================================================================
const DUSK = gradientBg([[0, '#1c1a3c'], [.38, '#6a3a5a'], [.62, '#e07a4a'], [.78, '#f6b46a'], [1, '#f8d8a0']]);
{ const s = newSet('patio', [2600, 0, 0], DUSK); const R = rng(61);
  const dirt = canvasTex(512, 512, (g, w) => { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#7a5a3a', '#9a7a56', '#6a4c32', '#a88a62'][i % 4]; g.globalAlpha = .5; g.beginPath(); g.ellipse(R() * w, R() * w, 1 + R() * 4, 1 + R() * 2, R() * 3, 0, TAU); g.fill(); }
    g.globalAlpha = .35; g.strokeStyle = '#5a3e28'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { g.beginPath(); const y = R() * w; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 20, w * .6, y - 20, w, y + 8); g.stroke(); } g.globalAlpha = 1; }, [12, 12]);
  plane(60, 60, toon(0xffffff, { map: dirt }), { parent: s });
  const grass = canvasTex(256, 256, (g, w) => { g.fillStyle = '#6a7a3a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.strokeStyle = ['#5a6a2e', '#7a8a44', '#8a8a4a'][i % 3]; g.lineWidth = 2; const x = R() * w, y = R() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 4, y - 6); g.stroke(); } }, [20, 20]);
  [[-16, 0], [16, 0]].forEach(([x]) => plane(18, 60, toon(0xffffff, { map: grass }), { pos: [x, .005, -10], parent: s }));
  // coxilhas e cata-ventos no fundo, silhueta contra o pôr do sol
  [[-30, -40, 40, 6], [10, -46, 50, 8], [40, -38, 36, 5], [-6, -60, 70, 12]].forEach(([x, z, r, h]) => mesh(new THREE.SphereGeometry(1, 24, 12), toon(0x4a4a3a), { pos: [x, 0, z], scale: [r, h, r * .5], parent: s, shadow: false }));
  for (let i = 0; i < 10; i++) { const x = -26 + i * 5.6 + R() * 2, z = -16 - R() * 14; windmill(s, [x, 0, z], 4 + R() * 3, .8 + R() * .4, .8 + R() * 2); }
  // fachada do bolicho (parede de frente para a câmera em z = -3)
  const wl = toon(0xffffff, { map: woodTex('#9a7448', 'rgba(40,20,10,.32)', [4, 1]) });
  box(10, 3.2, .2, wl, { pos: [0, 1.6, -3.1], parent: s, ol: true, olt: .01 }); [-5, 5].forEach(x => box(.2, 3.2, 5, wl, { pos: [x, 1.6, -5.5], parent: s }));
  box(11, .16, 2.4, toon(0x5a3020), { pos: [0, 3.35, -2.3], rot: [.22, 0, 0], parent: s, ol: true, olt: .01 });   // telhado da varanda
  [-4.6, -1.0, 1.4, 4.6].forEach(x => cyl(.07, .08, 3.0, toon(0x5a3a22), { pos: [x, 1.5, -1.25], parent: s, ol: true, olt: .006 }, 8));
  box(10.4, .12, 1.8, toon(0x6a4a2c, { map: woodTex('#6a4a2c', 'rgba(30,15,8,.4)', [6, 1]) }), { pos: [0, .06, -2.2], parent: s });   // assoalho da varanda
  const sign = canvasTex(512, 128, (g, w, hh) => { g.fillStyle = '#3a2214'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, hh - 16); g.font = '900 56px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0d8a0'; g.fillText('BOLICHO DO PROFETA', w / 2, hh / 2 + 4); });
  paintedPlane(s, 3.4, .85, sign, [0, 2.75, -2.98], { basic: true, alpha: false });
  // porta aberta e janela estourada, com o interior quente
  const warm = basic(0xffc078); box(1.1, 2.1, .05, warm, { pos: [2.6, 1.05, -2.99], parent: s, shadow: false }); box(.12, 2.2, .14, toon(0x4a2a18), { pos: [2.0, 1.1, -2.95], parent: s }); box(.12, 2.2, .14, toon(0x4a2a18), { pos: [3.2, 1.1, -2.95], parent: s });
  const door = group(s, [3.2, 0, -2.95]); box(1.1, 2.1, .06, toon(0x6a3a22), { pos: [-.55, 1.05, 0], parent: door, ol: true, olt: .006 }); door.rotation.y = -1.9; s.door = door;
  const brokenTex = canvasTex(256, 192, (g, w, h) => { g.fillStyle = 'rgba(255,200,120,1)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,225,235,.55)'; const q = rng(9);
    for (let i = 0; i < 9; i++) { const cx = i % 2 ? 0 : w, cy = q() * h; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (i % 2 ? 1 : -1) * (30 + q() * 50), cy + (q() - .5) * 40); g.lineTo(cx, cy + 20 + q() * 30); g.fill(); }
    g.strokeStyle = '#4a2a18'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * .2); g.moveTo(w / 2, h * .85); g.lineTo(w / 2, h); g.stroke(); });
  paintedPlane(s, 1.7, 1.25, brokenTex, [-1.7, 1.55, -2.98], { basic: true, alpha: false });
  s.winL = new THREE.PointLight(0xffa860, 9, 9, 1.5); s.winL.position.set(-1.7, 1.6, -2.2); s.add(s.winL); s.doorL = new THREE.PointLight(0xffa860, 7, 8, 1.5); s.doorL.position.set(2.6, 1.4, -2.2); s.add(s.doorL);
  s.lamp = flame(s, [.2, 2.55, -1.5]); s.lamp.l.intensity = 4; cyl(.004, .004, .5, basic(0x2a1a10), { pos: [.2, 3.0, -1.5], parent: s, shadow: false });
  // feixe de luz da janela no chão (mancha quente)
  const pool = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,190,110,.55)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  [[-1.7, .4], [2.6, .2]].forEach(([x, z]) => plane(3.2, 4.2, basic(0xffffff, { map: pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { pos: [x, .012, z - 1.2], parent: s, shadow: false }));
  // barril, palanque, cerca e a carroça (cada uma com material próprio para envelhecer)
  const barrel = group(s, [-4.5, 0, -1.7]); cyl(.36, .36, .9, toon(0x7a4a26), { pos: [0, .45, 0], parent: barrel, ol: true, olt: .008 }, 18); [.15, .75].forEach(y => cyl(.375, .375, .06, toon(0x3a3a3e), { pos: [0, y, 0], parent: barrel }, 18));
  const rail = group(s, [-4.4, 0, 1.6]); [-.8, .8].forEach(z => cyl(.06, .07, 1.0, toon(0x6a4a2a), { pos: [0, .5, z], parent: rail, ol: true, olt: .006 }, 8)); box(.09, .09, 1.9, toon(0x7a5232), { pos: [0, .92, 0], parent: rail, ol: true, olt: .006 });
  s.fence = []; for (let i = 0; i < 9; i++) { const m = toon(0x7a5a36); const p = cyl(.05, .06, 1.1, m, { pos: [-6.2, .55, -2 + i * 1.0], parent: s, ol: true, olt: .006 }, 6); s.fence.push(p); } box(.05, .06, 8.2, toon(0x7a5a36), { pos: [-6.2, .9, 2], parent: s }); box(.05, .06, 8.2, toon(0x7a5a36), { pos: [-6.2, .5, 2], parent: s });
  const cart = group(s, [3.9, 0, .4]); cart.rotation.y = -.35; const cm = [toon(0x8a5a30), toon(0x6a3e20), toon(0x5a3a22)];
  box(1.8, .12, 1.0, cm[0], { pos: [0, .72, 0], parent: cart, ol: true, olt: .008 }); [[0, .95, .5], [0, .95, -.5]].forEach(p => box(1.8, .36, .06, cm[1], { pos: p, parent: cart, ol: true, olt: .006 })); box(.06, .36, 1.0, cm[1], { pos: [-.9, .95, 0], parent: cart });
  box(1.6, .06, .06, cm[2], { pos: [-1.6, .6, .2], rot: [0, 0, .25], parent: cart }); box(1.6, .06, .06, cm[2], { pos: [-1.6, .6, -.2], rot: [0, 0, .25], parent: cart });
  cart.wheels = [.56, -.56].map(z => { const w = group(cart, [.2, .5, z]); mesh(new THREE.TorusGeometry(.45, .05, 8, 28), cm[2], { parent: w, ol: true, olt: .006 }); for (let k = 0; k < 8; k++) box(.03, .86, .03, cm[1], { rot: [0, 0, k * PI / 8], parent: w }); cyl(.08, .08, .12, cm[2], { rot: [PI / 2, 0, 0], parent: w }); return w; });
  cart.mats = cm; cart.base = cm.map(m => m.color.clone()); s.cart = cart;
  cart.age = (k) => { const old = new THREE.Color(0x4a443c); cm.forEach((m, i) => m.color.copy(cart.base[i]).lerp(old, k)); cart.rotation.z = -.12 * sm(.5, 1, k); cart.position.y = -.12 * sm(.5, 1, k); cart.wheels[0].rotation.x = .35 * sm(.5, 1, k); };
  s.fence.forEach(p => { p.baseC = p.material.color.clone(); });
  s.fenceAge = (k) => s.fence.forEach((p, i) => { const kk = clamp(k[i] ?? 0); p.material.color.copy(p.baseC).lerp(new THREE.Color(0x4a443c), kk); p.rotation.z = .25 * kk * (i % 2 ? 1 : -1); });
  // cacos de vidro no chão (pisca quando a luz pega) + cacos voando no estouro
  s.glass = []; const gq = rng(77); for (let i = 0; i < 46; i++) { const m = mesh(new THREE.TetrahedronGeometry(.02 + gq() * .03), toon(0xd8f0f8, { transparent: true, opacity: .8, emissive: 0x6a8a9a, emissiveIntensity: .3 }), { pos: [-1.7 + (gq() - .3) * 3.4, .02, -1.0 + gq() * 3.0], rot: [gq() * 3, gq() * 3, 0], parent: s, shadow: false }); m.p0 = m.position.clone(); s.glass.push(m); }
  s.fly = []; for (let i = 0; i < 60; i++) { const m = mesh(new THREE.TetrahedronGeometry(.025 + gq() * .04), toon(0xd8f0f8, { transparent: true, opacity: .85, emissive: 0xffc080, emissiveIntensity: .4 }), { parent: s, shadow: false }); m.v = [(gq() - .5) * 3, .5 + gq() * 2.5, 2 + gq() * 3.5]; m.w = [gq() * 12, gq() * 12, gq() * 12]; s.fly.push(m); }
  // chapéu e venda do Profeta (ficam no chão depois do pó)
  s.hat = group(s); cyl(.2, .2, .02, toon(0x34343c), { parent: s.hat, ol: true, olt: .005 }, 24); cyl(.12, .13, .14, toon(0x34343c), { pos: [0, .08, 0], parent: s.hat, ol: true, olt: .005 }, 20);
  s.blind = mesh(new THREE.TorusGeometry(.1, .025, 6, 20), toon(0xe8dcc0), { rot: [PI / 2, 0, 0], parent: s, ol: true, olt: .004 });
  // rastros de ferradura no barro, indo para a direita (rumo à Serra)
  const hoof = canvasTex(64, 64, (g) => { g.strokeStyle = 'rgba(50,30,18,.85)'; g.lineWidth = 9; g.beginPath(); g.arc(32, 34, 18, PI * .15, PI * .85, true); g.stroke(); });
  s.prints = []; for (let i = 0; i < 40; i++) { const x = 3.2 + i * .55, z = 1.8 - i * .22 + (i % 2 ? .14 : -.14); const m = plane(.34, .34, basic(0xffffff, { map: hoof, transparent: true, depthWrite: false }), { pos: [x, .015, z], parent: s, shadow: false }); m.rotation.z = -.4 - PI / 2; s.prints.push(m); }
  s.motes = makeParticles({ n: 120, size: .035, color: 0xffd8a0, box: [12, 3.5, 8], vel: [.12, .02, 0], wob: .25, opacity: .55, add: true, seed: 91 }); s.add(s.motes);
  s.gold = makeParticles({ n: 160, size: .045, color: 0xffd060, box: [8, 3, 6], vel: [.05, .08, 0], wob: .3, opacity: .9, add: true, seed: 93 }); s.add(s.gold);
  s.snow = makeParticles({ n: 500, size: .05, color: 0xffffff, box: [14, 6, 10], vel: [.15, -.6, 0], wob: .3, opacity: .9, seed: 95 }); s.add(s.snow);
  s.l = lights(s, { hemi: [0xffc0a0, 0x3a2a3a, .55], dir: [0xff9a5a, 1.15], dpos: [-12, 4.5, 7], box: 9, target: [0, 0, 0] });
  s.onShow = (o) => { MILLS.forEach(m => m.rot.rotation.z = m.ph + FR.t * m.rate); s.lamp.l.intensity = 4 + Math.sin(FR.t * 7) * .6; s.lamp.position.x = .2 + Math.sin(FR.t * 1.4) * .04;
    s.motes.update(FR.t, [0, 1.5, 0]); s.gold.visible = !!o.gold; if (o.gold) { s.gold.material.opacity = .9 * o.gold; s.gold.update(FR.t, [0, 1.5, .5]); }
    s.snow.visible = !!o.snow; if (o.snow) { s.snow.material.opacity = .9 * o.snow; s.snow.update(FR.t, [2, 3, 0]); }
    s.fly.forEach(m => m.visible = false); s.glass.forEach(m => { m.visible = !o.noGlass; m.position.copy(m.p0); });
    s.cart.age(o.cartAge ?? 0); s.fenceAge(o.fenceAge ?? []); s.hat.visible = s.blind.visible = !!o.relics; if (o.relics) { s.hat.position.set(1.0, .02, -1.95); s.hat.rotation.set(0, .5, .3); s.blind.position.set(1.4, .03, -1.7); }
    s.prints.forEach(m => m.visible = !!o.prints);
    if (o.cold) { scene.background = G.coldBg ||= gradientBg([[0, '#1a2240'], [.5, '#5a6a8a'], [1, '#b8c4d4']]); s.l.h.color.set(0xb8c8e0); s.l.d.color.set(0xc8d4f0); s.l.d.intensity = 1.2; } else { s.l.h.color.set(0xffc0a0); s.l.d.color.set(0xff9a5a); s.l.d.intensity = 2.0; } };
}
function windowBurst(t) { const s = SETS.patio; s.fly.forEach(m => { if (t < 0 || t > 2) return; m.visible = true; m.position.set(-1.7 + m.v[0] * t * .5, Math.max(.02, 1.55 + m.v[1] * t - 4.9 * t * t), -2.95 + m.v[2] * t * .6); m.rotation.set(m.w[0] * t, m.w[1] * t, m.w[2] * t); }); }
function glassShake(k) { SETS.patio.glass.forEach((m, i) => { m.position.y = m.p0.y + Math.abs(Math.sin(FR.t * 40 + i)) * .03 * k; }); }

// =====================================================================
// A VILA NEVADA DA SERRA (planos 40 e 43): casas de madeira com telhado branco, araucárias, neve caindo, luz fria
// =====================================================================
{ const s = newSet('neve', [2900, 0, 0], gradientBg([[0, '#2a3456'], [.55, '#8a9ab8'], [1, '#dfe6ee']])); const R = rng(66);
  const snowT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#eef2f6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 500; i++) { g.fillStyle = ['#dfe6ee', '#ffffff', '#d4dce8'][i % 3]; g.beginPath(); g.arc(R() * w, R() * w, 1 + R() * 3, 0, TAU); g.fill(); } }, [10, 10]);
  plane(80, 80, toon(0xffffff, { map: snowT }), { parent: s });
  [[-30, -50, 50, 14], [20, -60, 60, 18], [50, -40, 40, 10]].forEach(([x, z, r, h]) => mesh(new THREE.SphereGeometry(1, 24, 12), toon(0xdfe6ee), { pos: [x, 0, z], scale: [r, h, r * .5], parent: s, shadow: false }));
  const house = (p, w = 3, d = 2.6, h = 2.2, ry = 0) => { const g = group(s, p); g.rotation.y = ry; const wm = toon(0xffffff, { map: woodTex(['#7a4a2a', '#8a5a34', '#6a3e24'][Math.floor(R() * 3)], 'rgba(30,15,8,.35)', [3, 1]) });
    box(w, h, d, wm, { pos: [0, h / 2, 0], parent: g, ol: true, olt: .01 }); [-1, 1].forEach(sd => box(w * 1.12, .14, d * .62, toon(0xf4f8fc), { pos: [0, h + d * .2, sd * d * .26], rot: [sd * .62, 0, 0], parent: g, ol: true, olt: .008 }));
    const gab = new THREE.Shape(); gab.moveTo(-d / 2, 0); gab.lineTo(d / 2, 0); gab.lineTo(0, d * .38); gab.lineTo(-d / 2, 0); [-1, 1].forEach(sd => mesh(new THREE.ShapeGeometry(gab), wm, { pos: [sd * w / 2, h, 0], rot: [0, PI / 2, 0], parent: g }));
    box(.5, .45, .05, basic(0xffc070), { pos: [-w * .22, h * .55, d / 2 + .03], parent: g, shadow: false }); box(.5, .45, .05, basic(0xffc070), { pos: [w * .22, h * .55, d / 2 + .03], parent: g, shadow: false });
    box(.35, 1.0, .35, toon(0x5a4a44), { pos: [w * .3, h + d * .45, 0], parent: g }); return g; };
  [[-6, 0, -6, .2], [-1.5, 0, -9, -.1], [3.5, 0, -7, -.3], [8, 0, -11, .15], [-10, 0, -12, .3], [1, 0, -15, 0], [-4, 0, -17, .2]].forEach(([x, y, z, ry]) => house([x, y, z], 2.6 + R(), 2.4 + R() * .6, 2.0 + R() * .5, ry));
  const arauc = (p, h = 9) => { const g = group(s, p); cyl(.12, .2, h, toon(0x4a3a2e), { pos: [0, h / 2, 0], parent: g }, 8);
    for (let k = 0; k < 3; k++) { const y = h - k * .9, r = 1.6 + k * .5; mesh(new THREE.CylinderGeometry(r, r * .7, .35, 14), toon(0x2a4a34), { pos: [0, y, 0], parent: g, ol: true, olt: .01 }); mesh(new THREE.CylinderGeometry(r * .95, r, .1, 14), toon(0xf4f8fc), { pos: [0, y + .2, 0], parent: g }); } return g; };
  [[-12, -4], [11, -5], [-14, -14], [14, -16], [6, -20], [-8, -22], [0, -26]].forEach(([x, z]) => arauc([x, 0, z], 8 + R() * 4));
  s.snow = makeParticles({ n: 900, size: .07, color: 0xffffff, box: [30, 14, 24], vel: [.2, -.7, 0], wob: .4, opacity: .95, seed: 97 }); s.add(s.snow);
  s.l = lights(s, { hemi: [0xd8e4f4, 0x8a96a8, .8], dir: [0xe8eefa, .9], dpos: [-8, 10, 6], box: 14 });
  s.onShow = () => { s.snow.update(FR.t, [0, 6, -8]); };
}

// =====================================================================
// CENÁRIOS MAIS RICOS (sem bichos): vegetação ampla no pátio e uma vila nevada estruturada
// =====================================================================
function scatter(parent, geo, mat, n, place, seed = 1) { const m = new THREE.InstancedMesh(geo, mat, n), r = rng(seed), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { place(o, r, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.receiveShadow = true; parent.add(m); return m; }
const offFight = (x, z) => !(x > -5.6 && x < 5.6 && z > -3.4 && z < 4.2);   // a vegetação não entra na área da luta nem na varanda
{ const s = SETS.patio;
  // capim do pampa em touceiras (dois tons), capim alto na cerca, flores do campo
  [[0x7a8a3a, 900, 3], [0xa89a4a, 700, 4], [0x5a6a2a, 500, 5]].forEach(([c, n, sd]) => scatter(s, new THREE.ConeGeometry(.05, .42, 4), toon(c), n, (o, r) => { let x, z; do { x = (r() - .5) * 34; z = -14 + r() * 26; } while (!offFight(x, z)); o.position.set(x, .18, z); o.rotation.set((r() - .5) * .5, r() * 3, (r() - .5) * .5); const k = .6 + r() * 1.2; o.scale.set(k, k * (.8 + r() * .8), k); }, sd));
  scatter(s, new THREE.ConeGeometry(.04, .8, 4), toon(0x9a8a42), 260, (o, r) => { const z = -2.5 + r() * 9; o.position.set(-6.2 + (r() - .5) * .9, .35, z); o.rotation.set((r() - .5) * .4, r() * 3, (r() - .5) * .4); o.scale.setScalar(.7 + r() * .7); }, 6);
  [[0xf6e05a, 7], [0xffffff, 8], [0xc890e0, 9], [0xe86a4a, 10]].forEach(([c, sd]) => scatter(s, new THREE.SphereGeometry(.035, 6, 4), basic(c), 140, (o, r) => { let x, z; do { x = (r() - .5) * 30; z = -12 + r() * 22; } while (!offFight(x, z)); o.position.set(x, .3 + r() * .15, z); }, sd));
  // moitas e arbustos (três verdes) nas laterais e nos cantos do bolicho
  [[0x3a5a2a, 11], [0x4f7a32, 12], [0x2e4a26, 13]].forEach(([c, sd]) => scatter(s, new THREE.SphereGeometry(1, 10, 8), toon(c), 34, (o, r) => { let x, z; do { x = (r() - .5) * 36; z = -12 + r() * 10; } while (Math.abs(x) < 7 && z > -5); const k = .35 + r() * .55; o.position.set(x, k * .55, z); o.scale.set(k * (1 + r() * .5), k * .75, k); }, sd));
  [[-6.4, -4.2], [6.4, -4.0]].forEach(([x, z], i) => { const g = group(s, [x, 0, z]); for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(.45 + k * .08, 10, 8), toon([0x3a5a2a, 0x4f7a32, 0x2e4a26][k % 3]), { pos: [(k - 1.5) * .35, .35 + (k % 2) * .15, (k % 2) * .25], scale: [1, .8, 1], parent: g, shadow: false }); });
  // árvores (umbus e cinamomos estilizados) atrás e dos lados, e uma fileira de eucaliptos ao longe
  [[-9, -7, 1.6], [-12, -3, 1.3], [9.5, -6, 1.7], [12, -2, 1.2], [-7.5, -12, 1.4], [7, -13, 1.5], [-15, 4, 1.3], [15, 3, 1.4]].forEach(([x, z, k]) => tree(s, [x, 0, z], k));
  for (let i = 0; i < 12; i++) { const x = -24 + i * 4.2, z = -24 - (i % 3) * 1.5; cyl(.08, .12, 7, toon(0xd8d0c0), { pos: [x, 3.5, z], parent: s, shadow: false }, 6); mesh(new THREE.SphereGeometry(1.4, 10, 8), toon(0x5a6a4a), { pos: [x, 7.2, z], scale: [.8, 1.6, .8], parent: s, shadow: false }); }
}
{ const s = SETS.neve; const R = rng(81);
  const wood = (c) => toon(0xffffff, { map: woodTex(c, 'rgba(30,15,8,.35)', [3, 1]) }), snowM = toon(0xf4f8fc), ice = toon(0xdff0ff, { transparent: true, opacity: .85 }), win = basic(0xffc070), frameM = toon(0x4a2a18), shutM = [toon(0x2a5a4a), toon(0x8a2a22), toon(0x2a3a6a)];
  // rua principal batida (neve escura) e trilhas
  plane(5.2, 40, toon(0xc8ccd4), { pos: [0, .01, -10], parent: s }); plane(18, 2.2, toon(0xc8ccd4), { pos: [0, .012, -12], parent: s });
  const CHIM = [];
  const house2 = (p, w, d, h, ry, ci) => { const g = group(s, p); g.rotation.y = ry; const wm = wood(['#7a4a2a', '#8a5a34', '#6a3e24', '#5a4030'][ci % 4]);
    box(w, h, d, wm, { pos: [0, h / 2, 0], parent: g, ol: true, olt: .01 }); box(w + .1, .25, d + .1, toon(0x5a4a44), { pos: [0, .12, 0], parent: g });   // base de pedra
    [-1, 1].forEach(sd => { box(w * 1.16, .12, d * .64, toon(0x5a3a2a), { pos: [0, h + d * .19, sd * d * .26], rot: [sd * .62, 0, 0], parent: g }); box(w * 1.18, .14, d * .64, snowM, { pos: [0, h + d * .19 + .1, sd * d * .26], rot: [sd * .62, 0, 0], parent: g, ol: true, olt: .006 }); });
    box(w * 1.18, .16, .2, snowM, { pos: [0, h + d * .38, 0], parent: g });   // cumeeira com neve
    const gab = new THREE.Shape(); gab.moveTo(-d / 2, 0); gab.lineTo(d / 2, 0); gab.lineTo(0, d * .38); gab.lineTo(-d / 2, 0); [-1, 1].forEach(sd => mesh(new THREE.ShapeGeometry(gab), wm, { pos: [sd * w / 2, h, 0], rot: [0, sd * PI / 2, 0], parent: g }));
    for (let i = 0; i < Math.floor(w / .35); i++) mesh(new THREE.ConeGeometry(.03, .14 + (i % 3) * .06, 5), ice, { pos: [-w / 2 + .2 + i * .35, h - .05, d / 2 + .25], rot: [PI, 0, 0], parent: g, shadow: false });   // pingentes de gelo
    // porta com batente, janelas com moldura e postigos
    box(.7, 1.3, .06, toon(0x5a2e1a), { pos: [0, .75, d / 2 + .03], parent: g, ol: true, olt: .005 }); box(.86, .1, .1, frameM, { pos: [0, 1.45, d / 2 + .05], parent: g }); cyl(.03, .03, .03, basic(0xd8b060), { pos: [.25, .75, d / 2 + .07], rot: [PI / 2, 0, 0], parent: g });
    [-1, 1].forEach(sd => { const x = sd * w * .3; box(.55, .5, .04, win, { pos: [x, h * .55, d / 2 + .03], parent: g, shadow: false }); box(.65, .06, .08, frameM, { pos: [x, h * .55 + .28, d / 2 + .05], parent: g }); box(.65, .08, .12, snowM, { pos: [x, h * .55 - .28, d / 2 + .07], parent: g }); box(.04, .5, .05, frameM, { pos: [x, h * .55, d / 2 + .05], parent: g });
      [-1, 1].forEach(q => box(.22, .55, .04, shutM[ci % 3], { pos: [x + q * .4, h * .55, d / 2 + .04], parent: g })); });
    [-1, 1].forEach(sd => { box(.04, .45, .45, win, { pos: [sd * (w / 2 + .02), h * .55, 0], parent: g, shadow: false }); });
    // varandinha com dois esteios e telhadinho nevado
    box(1.6, .1, .9, wood('#6a4a2c'), { pos: [0, .2, d / 2 + .45], parent: g }); [-.7, .7].forEach(x => cyl(.05, .05, 1.6, frameM, { pos: [x, .95, d / 2 + .85], parent: g }, 6)); box(1.8, .08, 1.1, toon(0x5a3a2a), { pos: [0, 1.78, d / 2 + .5], rot: [.25, 0, 0], parent: g }); box(1.85, .1, 1.1, snowM, { pos: [0, 1.85, d / 2 + .5], rot: [.25, 0, 0], parent: g });
    // chaminé de pedra com neve, lenha empilhada e cerquinha
    box(.4, 1.2, .4, toon(0x6a5a54), { pos: [w * .3, h + d * .4, -d * .15], parent: g, ol: true, olt: .005 }); box(.48, .1, .48, snowM, { pos: [w * .3, h + d * .4 + .62, -d * .15], parent: g }); s.updateMatrixWorld(true); g.updateMatrixWorld(true); CHIM.push(g.localToWorld(new THREE.Vector3(w * .3, h + d * .4 + .7, -d * .15)));
    const lg = group(g, [w / 2 + .35, 0, .2]); for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 4 - r2; c++) cyl(.09, .09, .7, toon(0x8a5a32), { pos: [0, .1 + r2 * .17, -.27 + c * .18 + r2 * .09], rot: [PI / 2, 0, 0], parent: lg }, 8); box(.3, .08, .8, snowM, { pos: [0, .62, 0], parent: lg });
    for (let i = 0; i < 6; i++) { cyl(.03, .035, .7, wood('#7a5a36'), { pos: [-w / 2 + i * w / 5, .35, d / 2 + 1.7], parent: g }, 5); box(.1, .06, .1, snowM, { pos: [-w / 2 + i * w / 5, .72, d / 2 + 1.7], parent: g }); } box(w, .05, .04, wood('#7a5a36'), { pos: [0, .5, d / 2 + 1.7], parent: g });
    return g; };
  // esconde as casas simples antigas e monta a vila: duas fileiras ao longo da rua + capela + armazém
  s.children.filter(c => c.isGroup && c.children.some(m => m.geometry?.type === 'ShapeGeometry')).forEach(c => c.visible = false);
  [[-5.8, -4, .1], [5.8, -5.5, -.1], [-6.2, -9, .05], [6.2, -10.5, -.05], [-6.0, -15, .0], [6.4, -16, .1], [-10, -7, .4], [10, -8, -.4], [-9, -14, .3], [10, -15, -.3]].forEach(([x, z, ry], i) => house2([x, 0, z], 3.0 + R() * 1.0, 2.6 + R() * .6, 2.1 + R() * .5, (x < 0 ? PI / 2 : -PI / 2) + ry, i));
  const chapel = group(s, [0, 0, -22]); box(4, 3.4, 6, wood('#e8e0d0'), { pos: [0, 1.7, 0], parent: chapel, ol: true, olt: .01 }); [-1, 1].forEach(sd => box(4.6, .14, 3.6, snowM, { pos: [sd * 1.15, 4.1, 0], rot: [0, 0, -sd * .62], parent: chapel }));
  box(1.6, 5.5, 1.6, wood('#e8e0d0'), { pos: [0, 2.75, 3.4], parent: chapel, ol: true, olt: .01 }); mesh(new THREE.ConeGeometry(1.3, 2.2, 4), snowM, { pos: [0, 6.6, 3.4], rot: [0, PI / 4, 0], parent: chapel }); box(.08, 1.0, .08, frameM, { pos: [0, 8.1, 3.4], parent: chapel }); box(.5, .08, .08, frameM, { pos: [0, 8.3, 3.4], parent: chapel });
  box(.9, .9, .1, basic(0x3a2a1a), { pos: [0, 4.6, 4.21], parent: chapel }); cyl(.25, .3, .4, toon(0xc8922e), { pos: [0, 4.5, 4.15], parent: chapel }, 10); box(1.2, 2.0, .08, toon(0x6a3a22), { pos: [0, 1.0, 4.22], parent: chapel });
  // postes de luz com lampião (brilho quente) ao longo da rua
  s.lampGlow = []; for (let i = 0; i < 6; i++) { const x = (i % 2 ? 2.7 : -2.7), z = -2 - i * 3.2; cyl(.05, .06, 2.6, toon(0x2a2a2e), { pos: [x, 1.3, z], parent: s }, 6); box(.28, .36, .28, basic(0xffc070), { pos: [x, 2.7, z], parent: s, shadow: false }); box(.34, .06, .34, snowM, { pos: [x, 2.92, z], parent: s });
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb050, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); g.scale.setScalar(1.6); g.position.set(x, 2.7, z); s.add(g); s.lampGlow.push(g); }
  // poço, carroça coberta de neve, montes de neve
  const well = group(s, [3.0, 0, -13.2]); cyl(.6, .65, .8, toon(0x7a7068), { pos: [0, .4, 0], parent: well, ol: true, olt: .006 }, 14); cyl(.62, .62, .1, snowM, { pos: [0, .82, 0], parent: well }, 14); [-.5, .5].forEach(x => box(.08, 1.4, .08, frameM, { pos: [x, 1.2, 0], parent: well })); box(1.3, .1, .9, snowM, { pos: [0, 2.0, 0], rot: [0, 0, 0], parent: well });
  scatter(s, new THREE.SphereGeometry(1, 12, 8), snowM, 50, (o, r) => { let x = (r() - .5) * 40; const z = -30 + r() * 30; if (Math.abs(x) < 4) x = Math.sign(x || 1) * (4 + r() * 6); o.position.set(x, 0, z); o.scale.set(.6 + r() * 1.6, .2 + r() * .35, .5 + r() * 1.2); }, 21);
  // vegetação: pinheiros nevados, mais araucárias, moitas com neve, capim seco furando a neve
  const pine = (x, z, k) => { const g = group(s, [x, 0, z]); g.scale.setScalar(k); cyl(.1, .14, 1.2, toon(0x4a3a2e), { pos: [0, .6, 0], parent: g }, 6); for (let i = 0; i < 4; i++) { const y = 1.0 + i * .75, r = 1.2 - i * .25; mesh(new THREE.ConeGeometry(r, 1.2, 9), toon(0x2a4a34), { pos: [0, y, 0], parent: g, ol: true, olt: .01 }); mesh(new THREE.ConeGeometry(r * .8, .5, 9), snowM, { pos: [0, y + .35, 0], parent: g }); } };
  for (let i = 0; i < 34; i++) { let x, z; do { x = (R() - .5) * 44; z = -34 + R() * 34; } while (Math.abs(x) < 7 && z > -19); pine(x, z, .8 + R() * .9); }
  [[-16, -2], [16, -3], [-18, -10], [18, -12], [-13, -24], [13, -26], [-20, -30], [20, -32]].forEach(([x, z]) => { const g = group(s, [x, 0, z]), h = 8 + R() * 4; cyl(.12, .2, h, toon(0x4a3a2e), { pos: [0, h / 2, 0], parent: g }, 8); for (let k = 0; k < 3; k++) { const y = h - k * .9, r = 1.6 + k * .5; mesh(new THREE.CylinderGeometry(r, r * .7, .35, 14), toon(0x2a4a34), { pos: [0, y, 0], parent: g, ol: true, olt: .01 }); mesh(new THREE.CylinderGeometry(r * .95, r, .1, 14), snowM, { pos: [0, y + .2, 0], parent: g }); } });
  [[0x3a5a3a, 22], [0x4a6a44, 23]].forEach(([c, sd]) => scatter(s, new THREE.SphereGeometry(1, 9, 7), toon(c), 40, (o, r) => { const x = (r() - .5) * 36, z = -26 + r() * 26; if (Math.abs(x) < 2.2) o.position.set(x + 4 * Math.sign(x || 1), 0, z); else o.position.set(x, 0, z); const k = .3 + r() * .4; o.position.y = k * .5; o.scale.set(k * 1.3, k * .8, k); }, sd));
  scatter(s, new THREE.SphereGeometry(1, 9, 7), snowM, 60, (o, r) => { let x = (r() - .5) * 36; const z = -26 + r() * 26; const k = .25 + r() * .3; if (Math.abs(x) < 4) x = Math.sign(x || 1) * (4 + r() * 6); o.position.set(x, k * .75, z); o.scale.set(k * 1.2, k * .5, k); }, 24);
  scatter(s, new THREE.ConeGeometry(.03, .4, 3), toon(0xb8a070), 500, (o, r) => { const x = (r() - .5) * 40, z = -30 + r() * 32; o.position.set(Math.abs(x) < 2 ? x + 3 : x, .15, z); o.rotation.set((r() - .5) * .6, r() * 3, (r() - .5) * .6); }, 25);
  // fumaça das chaminés
  s.smoke = CHIM.map((p, i) => { const P = makeParticles({ n: 40, size: .35, color: 0xd8dce4, box: [.6, 4, .6], vel: [.15, .5, 0], wob: .25, opacity: .45, seed: 140 + i }); P.base = s.worldToLocal(p.clone()); s.add(P); return P; });
  const prev = s.onShow; s.onShow = (o) => { prev(o); s.smoke.forEach(P => P.update(FR.t, [P.base.x + .3, P.base.y + 2, P.base.z])); s.lampGlow.forEach((g, i) => g.material.opacity = .6 + Math.sin(FR.t * 5 + i) * .08); };
}
// =====================================================================
// UTILITÁRIOS DA PARTE 6
// =====================================================================
ACT = 'patio';
const CAMK = 1.4;   // os planos do pátio ficam mais abertos (corpo inteiro na tela)
const pcam = (pos, look, o = {}) => cam('patio', look.map((v, i) => v + (pos[i] - v) * (o.k ?? CAMK)), look, o);
// deitar o boneco 2D: ele fica de frente para a câmera e gira no plano da imagem (roll), rente ao chão
const LIE = { lsh: [-.25, 0, .35], rsh: [-.25, 0, -.35], spine: [0, 0, .08], lhip: [0, 0, .05], rhip: [0, 0, -.05] };
const lay = (Hm, roll = 1.45, lift = .14) => (FR.lay ||= []).push([Hm, roll, lift]);   // aplicado no pós, depois da câmera
function layDown(Hm, roll = 1.45, lift = .14) { Hm.g.updateMatrixWorld(true); const p = Hm.g.position; const a = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); Hm.g.rotation.set(0, a, roll); Hm.g.position.y += lift; }
const PS = (o = {}) => { ACT = 'patio'; const s = show('patio', o); FR.grade = o.cold ? { ...GR.cold, vig: .62 } : { ...GR.gold, tint: [1.12, .94, .86], vig: .62, sat: 1.04 }; FR.bloom = .75; FR.rays = true; return s; };
const DP = [-1.2, 0, 1.0], PP = [1.7, 0, .2], KP = [-3.0, 0, -.1];   // posições: Davi, Profeta, Kael
const pAt = (p, ry, o = {}, f = {}) => profAt(p, ry ?? faceTo(p, DP), o, f);
const dAt = (p, ry, o = {}, f = {}) => daviAt(p, ry ?? faceTo(p, PP), o, f);
const kAt = (p, ry, o = {}, f = {}) => kaelAt(p, ry ?? faceTo(p, PP), o, f);
const handD = () => worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0));
const scr = (p) => proj(p.toArray());
const RUN = (u, k = 1) => walkPose(u * 2.2, 1.0 * k, .9);
const READY = { rsh: [-1.3, 0, -.4], rel: [-1.0, 0, 0], lsh: [-.8, 0, .5], lel: [-.6, 0, 0], spine: [.15, 0, 0], lhip: [-.3, 0, .1], rkn: [.3, 0, 0] };
const HOLD_UP = { rsh: [-2.4, 0, -.3], rel: [-.4, 0, 0], lsh: [-.7, 0, .5], spine: [-.05, 0, 0] };
const TOSSED = { hy: .7, spine: [-.9, 0, .5], lsh: [-2.6, 0, .9], rsh: [-2.4, 0, -.9], lhip: [-.9, 0, .3], rhip: [.4, 0, -.2], lkn: [1.2, 0, 0], rkn: [.6, 0, 0] };
// esfera em mão/voo com Golden Spin
function gsAt(p, a = 1, o = {}) { placeSph(0, p, FR.t * 60, 1, .5); const pp = p.clone(); FR.ov.push(() => { const [x, y, R] = sphScreen(pp); goldSpin(x, y, R, a, o); }); }
// boleadeiras: três bolas abertas voando (a, b = centro inicial e final)
function bolasFly(a, b, q, spin = 14, r = .4) { const c = a.clone().lerp(b, q).add(new THREE.Vector3(0, Math.sin(q * PI) * .4, 0)); BOLA.set(c, -FR.t * spin, r, new THREE.Vector3(0, 0, 1)); return c; }
const LIVE6 = ['davi', 'daviBeat', 'kaelFull', 'profeta', 'profOld1', 'profOld2'];

// =====================================================================
// COREOGRAFIA: poses-chave interpoladas (antecipação → golpe → acompanhamento → volta à guarda), base de pernas,
// torção de tronco, respiração na guarda e passos. seq(u, [[t, pose ou função(u)], ...]) mistura suave entre as chaves.
// =====================================================================
const DEFJ = { lsh: [0, 0, .08], rsh: [0, 0, -.08], lel: [-.1, 0, 0], rel: [-.1, 0, 0] }, JOINTS = ['lsh', 'rsh', 'lel', 'rel', 'lwr', 'rwr', 'lhip', 'rhip', 'lkn', 'rkn', 'spine', 'head'];
const fnP = (P, u) => typeof P === 'function' ? P(u) : P;
function mixP(A, B, k) { const o = {}; for (const j of JOINTS) { const a = A[j] ?? DEFJ[j] ?? [0, 0, 0], b = B[j] ?? DEFJ[j] ?? [0, 0, 0]; o[j] = [0, 1, 2].map(i => lerp(a[i] ?? 0, b[i] ?? 0, k)); } o.hy = lerp(A.hy ?? .95, B.hy ?? .95, k); return o; }
function seq(u, keys) { if (u <= keys[0][0]) return fnP(keys[0][1], u); for (let i = 0; i < keys.length - 1; i++) { const [t0, A] = keys[i], [t1, B] = keys[i + 1]; if (u < t1) return mixP(fnP(A, u), fnP(B, u), ease(clamp((u - t0) / Math.max(1e-3, t1 - t0)))); } return fnP(keys[keys.length - 1][1], u); }
function seqV(u, keys) { if (u <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [t0, A] = keys[i], [t1, B] = keys[i + 1]; if (u < t1) { const k = ease(clamp((u - t0) / Math.max(1e-3, t1 - t0))); return A.map((v, j) => lerp(v, B[j], k)); } } return keys[keys.length - 1][1]; }
const breathe = (P, u, a = .035) => (uu) => { const B = fnP(P, uu); const b = Math.sin(uu * 2.4) * a; return { ...B, spine: [(B.spine?.[0] ?? 0) + b, B.spine?.[1] ?? 0, B.spine?.[2] ?? 0], hy: (B.hy ?? .95) - Math.abs(b) * .25, lsh: B.lsh && [B.lsh[0] - b, B.lsh[1], B.lsh[2]], rsh: B.rsh && [B.rsh[0] - b * .6, B.rsh[1], B.rsh[2]] }; };
// ---- Davi (arremessa com a direita) ----
const GUARD_D = { hy: .88, lhip: [-.45, 0, .12], rhip: [.25, 0, -.12], lkn: [.55, 0, 0], rkn: [.4, 0, 0], spine: [.18, .15, 0], rsh: [-1.2, 0, -.35], rel: [-1.4, 0, 0], lsh: [-.9, 0, .45], lel: [-.8, 0, 0], head: [.05, 0, 0] };
const HOLD_D = { ...GUARD_D, hy: .92, rsh: [-2.7, 0, -.25], rel: [-.3, 0, 0], spine: [-.1, 0, 0], lsh: [-.6, 0, .7], lel: [-.5, 0, 0] };
const WIND_D = { hy: .86, lhip: [-.7, 0, .15], rhip: [.35, 0, -.1], lkn: [.25, 0, 0], rkn: [.7, 0, 0], spine: [-.2, .6, 0], rsh: [-2.7, 0, -.6], rel: [-1.1, 0, 0], lsh: [-1.4, 0, .5], lel: [-.2, 0, 0], head: [0, -.3, 0] };
const REL_D = { hy: .87, lhip: [-.8, 0, .15], rhip: [.55, 0, -.1], lkn: [.45, 0, 0], rkn: [.35, 0, 0], spine: [.45, -.55, 0], rsh: [-1.5, 0, -.1], rel: [-.05, 0, 0], lsh: [-.4, 0, .7], lel: [-.6, 0, 0] };
const FOLL_D = { hy: .84, lhip: [-.9, 0, .15], rhip: [.6, 0, -.1], lkn: [.6, 0, 0], rkn: [.3, 0, 0], spine: [.65, -.75, 0], rsh: [-.7, 0, .4], rel: [-.3, 0, 0], lsh: [-.2, 0, .8], lel: [-.9, 0, 0] };
const LWIND_D = { hy: .7, lhip: [-1.0, 0, .2], rhip: [.2, 0, -.1], lkn: [1.1, 0, 0], rkn: [1.3, 0, 0], spine: [.5, .6, 0], rsh: [-.2, 0, -.9], rel: [-.4, 0, 0], lsh: [-1.0, 0, .4], lel: [-.5, 0, 0] };
const LREL_D = { hy: .62, lhip: [-1.2, 0, .2], rhip: [.6, 0, -.1], lkn: [1.2, 0, 0], rkn: [.9, 0, 0], spine: [.8, -.5, 0], rsh: [-1.2, 0, .2], rel: [0, 0, 0], lsh: [-.4, 0, .8], lel: [-.6, 0, 0] };
const CATCH_D = { ...GUARD_D, hy: .9, spine: [.1, -.6, 0], rsh: [-.6, 0, -1.6], rel: [-1.8, 0, 0], lsh: [-1.0, 0, .6], head: [0, .3, 0] };
const SLIDE_D = { hy: .42, lhip: [-1.5, 0, .1], lkn: [0, 0, 0], rhip: [-.4, 0, -.1], rkn: [1.6, 0, 0], spine: [-.7, 0, 0], lsh: [-1.6, 0, .3], rsh: [-.4, 0, -.9], rel: [-1.2, 0, 0] };
const RUN_D = (u) => { const R = RUN(u), b = Math.abs(Math.sin(u * 2.2 * PI)); return { ...R, spine: [.32 + b * .06, Math.sin(u * 2.2 * PI) * .12, 0], head: [-.12 - b * .08, -Math.sin(u * 2.2 * PI) * .1, 0], hy: (R.hy ?? .95) - .03 - b * .05 }; };
// ---- Profeta ----
const GUARD_P = { hy: .9, lhip: [-.3, 0, .15], rhip: [.2, 0, -.15], lkn: [.35, 0, 0], rkn: [.25, 0, 0], spine: [.1, 0, 0], rsh: [-.9, 0, -.3], rel: [-.9, 0, 0], lsh: [-.7, 0, .4], lel: [-.7, 0, 0] };
const SPIN_P = (rate = 12) => (u) => { const a = u * rate; return { ...GUARD_P, rsh: [-2.9, 0, -.2], rel: [-.3 + Math.sin(a) * .25, 0, 0], lsh: [-.8, 0, .6], lel: [-.6, 0, 0], spine: [.05, Math.sin(a) * .22, Math.cos(a) * .05], head: [0, -Math.sin(a) * .12, 0], hy: .9 + Math.sin(a * 2) * .01 }; };
const BOTH_P = (u) => { const a = u * 16; return { ...GUARD_P, rsh: [-2.9, 0, -.2], lsh: [-2.9, 0, .2], rel: [-.3 + Math.sin(a) * .2, 0, 0], lel: [-.3 - Math.sin(a) * .2, 0, 0], spine: [-.05, Math.sin(a) * .15, 0], hy: .88 }; };
const WIND_P = { hy: .86, lhip: [-.5, 0, .15], rhip: [.4, 0, -.1], lkn: [.3, 0, 0], rkn: [.7, 0, 0], spine: [-.25, .55, 0], rsh: [-2.6, 0, -.9], rel: [-.6, 0, 0], lsh: [-1.3, 0, .5], lel: [-.3, 0, 0] };
const REL_P = { hy: .86, lhip: [-.85, 0, .15], rhip: [.55, 0, -.1], lkn: [.5, 0, 0], rkn: [.3, 0, 0], spine: [.5, -.6, 0], rsh: [-1.6, 0, -.1], rel: [0, 0, 0], lsh: [-.3, 0, .8], lel: [-.5, 0, 0] };
const FOLL_P = { ...REL_P, spine: [.65, -.7, 0], rsh: [-.8, 0, .4], hy: .84 };
const SWIND_P = { ...GUARD_P, hy: .88, spine: [0, .7, 0], rsh: [-1.3, 0, -1.5], rel: [-.8, 0, 0], lsh: [-1.0, 0, .5], lhip: [-.4, 0, .15], rkn: [.6, 0, 0] };
const SREL_P = { ...GUARD_P, hy: .87, spine: [.3, -.7, 0], rsh: [-1.4, 0, .7], rel: [-.1, 0, 0], lsh: [-.4, 0, .6], lhip: [-.7, 0, .15], lkn: [.4, 0, 0] };
const DODGE_L = { ...GUARD_P, hy: .86, spine: [.1, 0, .4], lhip: [-.2, 0, .45], rhip: [.1, 0, -.05], rsh: [-.5, 0, -.9], lsh: [-.3, 0, .3], head: [0, 0, .2] };
const DODGE_R = { ...GUARD_P, hy: .86, spine: [.1, 0, -.4], rhip: [.2, 0, -.45], lhip: [-.1, 0, .05], lsh: [-.5, 0, .9], rsh: [-.3, 0, -.3], head: [0, 0, -.2] };
const JUMP_P = { hy: .95, lhip: [-1.2, 0, .1], lkn: [1.8, 0, 0], rhip: [-.9, 0, -.1], rkn: [1.7, 0, 0], spine: [.3, 0, 0], lsh: [-1.8, 0, .6], rsh: [-1.8, 0, -.6] };
const LAND_P = { hy: .72, lhip: [-1.0, 0, .1], lkn: [1.3, 0, 0], rhip: [-.4, 0, -.1], rkn: [1.2, 0, 0], spine: [.5, 0, 0], lsh: [-.9, 0, .7], rsh: [-.9, 0, -.7] };
const BLOCK_P = { hy: .88, spine: [-.15, 0, 0], rsh: [-1.9, 0, .3], rel: [-1.9, 0, 0], lsh: [-1.9, 0, -.3], lel: [-1.9, 0, 0], lhip: [-.3, 0, .1], rhip: [.3, 0, -.1], lkn: [.3, 0, 0] };
const HIT_P = { hy: .9, spine: [-.8, 0, .1], head: [-.5, 0, 0], lsh: [-2.4, 0, 1.2], rsh: [-2.2, 0, -1.2], lel: [-.3, 0, 0], rel: [-.3, 0, 0], lhip: [.4, 0, .1], rhip: [-.5, 0, -.1], lkn: [.2, 0, 0], rkn: [.5, 0, 0] };
const POINT_P = { ...GUARD_P, rsh: [-1.55, 0, -.15], rel: [-.1, 0, 0], spine: [.25, -.2, 0], head: [.1, 0, 0] };
const upper = (P) => ({ lsh: P.lsh, rsh: P.rsh, lel: P.lel, rel: P.rel, spine: P.spine, head: P.head });

// ---- vida no movimento: sombra de contato sob os pés, squash & stretch nos golpes, borrão do braço e quique na corrida ----
const SHADOWS = {}; const blobT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(20,10,5,.55)'); gr.addColorStop(1, 'rgba(20,10,5,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function contactShadow(k, Hm, laid) { const m = SHADOWS[k] ||= (() => { const q = mesh(new THREE.PlaneGeometry(1, 1), basic(0xffffff, { map: blobT, transparent: true, depthWrite: false }), { rot: [-PI / 2, 0, 0], shadow: false }); scene.add(q); EXTRA.push(q); return q; })();
  if (!Hm?.g.visible) return; Hm.g.updateMatrixWorld(true); let x = 0, z = 0, n = 0, minY = Infinity; Hm.shoes.forEach(sh => { const p = sh.getWorldPosition(new THREE.Vector3()); x += p.x; z += p.z; minY = Math.min(minY, p.y); n++; });
  const c = laid ? Hm.g.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(x / n, 0, z / n); const P0 = SETS[ACT]?.position; const fy = (P0?.y ?? 0) + (ACT === 'patio' && c.z - (P0?.z ?? 0) < -1.25 ? .13 : .012);
  const air = laid ? 0 : clamp((minY - fy) / 1.2); m.visible = true; m.position.set(c.x, fy, c.z); const w = laid ? 2.0 : 1.0; m.scale.set(w * (1 - air * .4), (laid ? .8 : .55) * (1 - air * .4), 1); m.material.opacity = 1 - air * .7; }
const pulse = (u, t0, dur = .25) => (u < t0 || u > t0 + dur) ? 0 : Math.sin((u - t0) / dur * PI);
const sqz = (Hm, amt) => (FR.sq ||= []).push([Hm, amt]);   // amt > 0 estica (golpe), < 0 achata (impacto/aterrissagem)
function armSmear(Hm, u, t0, dur = .18, col = '255,214,120') { const k = pulse(u, t0, dur); if (k <= 0) return; scene.updateMatrixWorld(true); const a = scr(worldOf(Hm.rtip)), b = scr(worldOf(Hm.rsh)); FR.ov.push(() => ghostLimbs(a[0], a[1], a[0] - b[0], a[1] - b[1], k, col, 160)); }
// ---- linguagem de anime de ação (genérica): close no olho antes do golpe, esfera vindo na câmera, reação em close ----
function fwdOf(Hm) { const a = Hm.g.rotation.y; return [Math.sin(a), Math.cos(a)]; }
function faceCam(Hm, { dist = 1.3, fov = 16, dy = .03, side = .15, strip = 1 } = {}) { scene.updateMatrixWorld(true); const hd = worldOf(Hm.head), P0 = SETS[ACT].position, [fx, fz] = fwdOf(Hm);
  const t = [hd.x - P0.x, hd.y - P0.y + dy, hd.z - P0.z]; cam(ACT, [t[0] + fx * dist + fz * side, t[1] + .02, t[2] + fz * dist - fx * side], t, { fov }); if (strip) FR.ov.push(() => eyeStrip(strip, H * .45, 440)); }
function ballCam(from, to, back = .9, up = .12, fov = 40) { const P0 = SETS[ACT].position; const d = to.clone().sub(from).setY(0).normalize(); const c = to.clone().addScaledVector(d, back).add(new THREE.Vector3(.25, up, 0));
  cam(ACT, [c.x - P0.x, c.y - P0.y, c.z - P0.z], [from.x - P0.x, from.y - P0.y, from.z - P0.z], { fov }); }
// câmera de luta automática: enquadra os dois lutadores inteiros, na diagonal (3/4), sempre do lado aberto do pátio
function twoShot(A, B, { bias = .55, h = 1.35, fov = 44, margin = 2.2, look = 1.05, flip = false, push = 1 } = {}) {
  const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2; let dx = B[0] - A[0], dz = B[2] - A[2]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  let px = -dz, pz = dx; if ((pz < 0) !== flip) { px = -px; pz = -pz; }
  const hf = 2 * Math.atan(Math.tan(fov * PI / 360) * W / H), span = L * Math.cos(bias) + margin, dist = Math.max(4.5, span / 2 / Math.tan(hf / 2)) * push;
  const cx = mx + (px * Math.cos(bias) - dx * Math.sin(bias)) * dist, cz = mz + (pz * Math.cos(bias) - dz * Math.sin(bias)) * dist;
  cam('patio', [cx, h + dist * .06, cz], [mx, look, mz], { fov }); }
// =====================================================================
// PARTE A — A LUTA (planos 1 a 25, dentro dos planos narrados 1, 3, 4, 5, 7, 12, 18, 21)
// =====================================================================
// 1 — a janela estoura: o Davi e o Kael atravessam o vidro (câmera lenta) e caem no pátio; a esfera rola até a mão; close dos dedos
SH[1] = ({ u: u0, d }) => {
  const slow = (x) => x < .3 ? x : x < 1.5 ? .3 + (x - .3) * .3 : .66 + (x - 1.5);   // câmera lenta no voo
  const u = slow(u0), LAND = 1.25, CLOSE = d - 1.5; const s = PS({ noGlass: u0 < 1.6 });
  const flyK = clamp(u / LAND); const pD = new THREE.Vector3().lerpVectors(v3(wp('patio', [-1.7, 1.2, -2.9])), v3(wp('patio', DP)), easeOut(flyK)), pK = new THREE.Vector3().lerpVectors(v3(wp('patio', [-1.5, 1.4, -2.9])), v3(wp('patio', KP)), easeOut(flyK));
  const arcY = Math.sin(flyK * PI) * .6;
  const LY = { hy: .25, lhip: [-1.5, 0, .3], rhip: [-1.4, 0, -.3], spine: [-1.15, 0, .1], lsh: [-.5, 0, 1.1], rsh: [-.3, 0, -.9] };
  if (u < LAND) { put(davi(), 'patio', [pD.x - s.position.x, pD.y - s.position.y + arcY, pD.z - s.position.z], -.6); pose(davi(), TOSSED); face(davi(), { eyes: 'closed', mouth: 'o', hurt: 2 }); lay(davi(), .9 * flyK, 0);
    put(kael(), 'patio', [pK.x - s.position.x, pK.y - s.position.y + arcY * .8, pK.z - s.position.z], .4); pose(kael(), { ...TOSSED, spine: [-.7, 0, -.4] }); face(kael(), { eyes: 'closed', mouth: 'o', hurt: 1 }); lay(kael(), -.8 * flyK, 0); }
  else { dAt(DP, 0, LIE, { eyes: 'squint', mouth: 'o', hurt: 3 }); lay(davi(), 1.45); kAt(KP, 0, LIE, { eyes: 'closed', hurt: 1 }); lay(kael(), -1.45); }
  pAt([-1.7, 0, -4.2], 0, { rsh: [-1.6, 0, -.2], lsh: [-1.4, 0, .2] }, { mouth: 'line' }); prof().g.visible = u < LAND;   // silhueta do Profeta lá dentro
  windowBurst(u - .05); scene.updateMatrixWorld(true);
  const roll = sm(LAND + .6, CLOSE - .2, u0); const hp = worldOf(davi().rtip); const sp = v3(wp('patio', [1.2, .06, 2.0])).lerp(hp.clone().setY(.06).add(new THREE.Vector3(.12, 0, .05)), easeOut(roll)); placeSph(0, sp, -roll * 30, 1, .3);
  if (u0 < 1.7) pcam([lerp(-.2, .3, u0 / 1.7), lerp(1.3, 1.0, u0 / 1.7), lerp(4.2, 3.6, u0 / 1.7)], [-1.6, 1.05, -1.0], { fov: 44, roll: .06 });
  else if (u0 < CLOSE) pcam([DP[0] + 1.9, .16, DP[2] + 1.6], [DP[0] - .2, .25, DP[2] - .2], { fov: 48, roll: -.08 });
  else { VCLOSE(sp, { dx: .28, dy: .07, dz: .42, fov: 28, roll: .1 }); }
  FR.ov.push(() => { onoma('CRASH!', W * .35, H * .3, FR.t - u0 + .12, { size: 200, rot: -.2, c1: '#e8f6ff', c2: '#7ab8e0', dur: 1.4 }); if (u0 > CLOSE) { const [x, y, R] = sphScreen(sp); ov.save(); ov.strokeStyle = `rgba(255,220,140,${.6 * sm(CLOSE + .4, d, u0)})`; ov.lineWidth = 3; ov.beginPath(); ov.arc(x, y, R * 1.25, 0, TAU); ov.stroke(); ov.restore(); } });
  impact(u0, .05, [1, .95, .85], .05); FR.shake = .05 * decay(u0, .05, 4) + .06 * decay(u0, 1.75, 6); FR.bars = 1;
  heartbeat(u0, [2.2, 3.3, 4.6, 6.0], .8); if (u0 > 1.7) FR.grade = mixGrade(FR.grade, { sat: .55, tint: [1.05, .9, .9], vig: .85, grain: .04, ca: .015, expo: .92 }, .7);
};
// 3 — a galáxia gira, o furacão gira, o sangue gira dentro do coração (flashes sobre o olho do Davi)
function drawGalaxy(t, a = 1) { const cx = W / 2, cy = H * .45, r = rng(5); ov.save(); ov.globalAlpha = a; ov.fillStyle = '#05040c'; ov.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { const arm = i % 2, s = r(), th = s * 4.2 + arm * PI + t * .25, rr = 20 + s * 470, sc = (r() - .5) * 60 * s; const x = cx + Math.cos(th) * rr + sc, y = cy + Math.sin(th) * rr * .62 + sc * .6;
    ov.fillStyle = s < .25 ? '#fff4d0' : r() < .5 ? '#ffc870' : '#a8b8ff'; ov.globalAlpha = a * (1 - s * .6); ov.beginPath(); ov.arc(x, y, 1 + r() * 2.4, 0, TAU); ov.fill(); }
  const g = ov.createRadialGradient(cx, cy, 2, cx, cy, 120); g.addColorStop(0, `rgba(255,236,190,${a})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ov.globalAlpha = 1; ov.fillStyle = g; ov.fillRect(cx - 120, cy - 120, 240, 240); ov.restore(); }
function drawHurricane(t, a = 1) { const cx = W / 2, cy = H * .45; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#1a3a6a'; ov.fillRect(0, 0, W, H); ov.lineCap = 'round';
  for (let k = 0; k < 9; k++) { ov.strokeStyle = k % 2 ? 'rgba(240,246,255,.75)' : 'rgba(200,214,232,.6)'; ov.lineWidth = 30 - k * 2; ov.beginPath(); for (let i = 0; i <= 80; i++) { const th = i / 80 * 3.4 + k * .7 - t * .8, rr = 40 + i * 5.4; const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr * .9; i ? ov.lineTo(x, y) : ov.moveTo(x, y); } ov.stroke(); }
  ov.fillStyle = '#123060'; ov.beginPath(); ov.arc(cx, cy, 34, 0, TAU); ov.fill(); ov.restore(); }
function drawHeart(t, a = 1, labels = false) { const cx = W / 2, cy = H * .46; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#1a0608'; ov.fillRect(0, 0, W, H);
  const beat = 1 + .04 * Math.max(0, Math.sin(t * 7)); ov.translate(cx, cy); ov.scale(beat, beat);
  ov.fillStyle = '#a82a2a'; ov.strokeStyle = '#3a0a0a'; ov.lineWidth = 10; ov.beginPath(); ov.moveTo(0, 300); ov.bezierCurveTo(-420, 40, -300, -330, 0, -170); ov.bezierCurveTo(300, -330, 420, 40, 0, 300); ov.fill(); ov.stroke();
  ov.fillStyle = '#5a0e12'; ov.beginPath(); ov.ellipse(70, 40, 150, 190, -.25, 0, TAU); ov.fill();   // ventrículo esquerdo em corte
  ov.strokeStyle = '#ff8a7a'; ov.lineWidth = 9; ov.lineCap = 'round'; for (let k = 0; k < 3; k++) { ov.beginPath(); for (let i = 0; i <= 50; i++) { const th = i / 50 * 4.6 + k * 2.1 - t * 4, rr = 30 + i * 2.2; ov.lineTo(70 + Math.cos(th) * rr, 40 + Math.sin(th) * rr * 1.2); } ov.stroke();
    const th = 4.6 + k * 2.1 - t * 4, rr = 140; const ex = 70 + Math.cos(th) * rr, ey = 40 + Math.sin(th) * rr * 1.2; ov.fillStyle = '#ff8a7a'; ov.beginPath(); ov.arc(ex, ey, 12, 0, TAU); ov.fill(); }
  ov.restore(); if (labels) { txt('VÓRTICE DO CORAÇÃO', W / 2, 300, { size: 64, color: '#ffc21a', a }); } }
function irisMask(k) { if (k <= 0) return; ov.save(); ov.fillStyle = '#000'; ov.beginPath(); ov.rect(0, 0, W, H); ov.ellipse(W / 2, H * .45, W * .6 * k, H * .42 * k, 0, 0, TAU, true); ov.fill('evenodd'); ov.restore(); }
// lembranças do giro (sépia, desenhadas): a pedra na palma, o sino que virou esfera, os sulcos gravados com a lupa
function sepiaPaper(a) { ov.save(); ov.globalAlpha = a; ov.fillStyle = '#2a1c10'; ov.fillRect(0, 0, W, H); const g = ov.createRadialGradient(W / 2, H * .45, 60, W / 2, H * .45, H * .6); g.addColorStop(0, '#d8b888'); g.addColorStop(1, '#5a3c20'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); ov.restore(); }
function engravedSpiral(cx, cy, R, rot, k, col = '#3a2008', w = 7, sq = .9) { ov.save(); ov.strokeStyle = col; ov.lineWidth = w; ov.lineCap = 'round'; ov.beginPath(); const th1 = 3.2 * PI * k;
  for (let i = 0; i <= 90; i++) { const th = th1 * i / 90, r = R * .06 * Math.pow(PHI, th / (PI / 2)); if (r > R * .95) break; const x = cx + Math.cos(th + rot) * r, y = cy + Math.sin(th + rot) * r * sq; i ? ov.lineTo(x, y) : ov.moveTo(x, y); } ov.stroke(); ov.restore(); }
function drawMemStone(t, a) { sepiaPaper(a); const cx = W / 2, cy = H * .5; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#e8c49a'; ov.strokeStyle = '#3a2410'; ov.lineWidth = 8;
  ov.beginPath(); ov.ellipse(cx, cy + 90, 300, 170, 0, 0, TAU); ov.fill(); ov.stroke(); [-200, -80, 40, 160].forEach((x, i) => { ov.beginPath(); ov.ellipse(cx + x, cy - 70 - (i % 3) * 14, 50, 120, 0, 0, TAU); ov.fill(); ov.stroke(); });
  ov.fillStyle = '#8a7a68'; ov.beginPath(); ov.arc(cx, cy + 40, 95, 0, TAU); ov.fill(); ov.stroke(); engravedSpiral(cx, cy + 40, 95, -t * 9, 1, '#f4e4c8', 6); ov.restore(); filmFX(.8 * a); txt('A PEDRA NA PALMA', W / 2, H * .2, { size: 60, color: '#f4e4c8', a }); }
function drawMemBell(t, k, a) { sepiaPaper(a); const cx = W / 2, cy = H * .48; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#c8922e'; ov.strokeStyle = '#3a2008'; ov.lineWidth = 8; const m = sm(.2, .9, k);
  ov.beginPath(); const hw = lerp(230, 150, m), top = lerp(-260, -150, m), bot = lerp(200, 150, m); ov.moveTo(cx - hw * .45, cy + top); ov.bezierCurveTo(cx - hw * .5, cy - 40, cx - hw, cy + bot * .6, cx - hw * (1 - m * .3), cy + bot); ov.lineTo(cx + hw * (1 - m * .3), cy + bot); ov.bezierCurveTo(cx + hw, cy + bot * .6, cx + hw * .5, cy - 40, cx + hw * .45, cy + top); ov.closePath();
  if (m > .8) { ov.beginPath(); ov.arc(cx, cy, 150, 0, TAU); } ov.fill(); ov.stroke(); ov.globalAlpha = a * (1 - m) * .8; ov.fillStyle = '#ff9a2a'; for (let i = 0; i < 8; i++) { ov.beginPath(); ov.ellipse(cx - 120 + i * 34, cy + bot + 20 + (i % 3) * 18, 10, 26, 0, 0, TAU); ov.fill(); } ov.restore(); filmFX(.8 * a); txt('O SINO VIROU ESFERA', W / 2, H * .2, { size: 60, color: '#f4e4c8', a }); }
function drawMemEngrave(t, k, a) { sepiaPaper(a); const cx = W / 2, cy = H * .48, R = 230; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#c8922e'; ov.strokeStyle = '#3a2008'; ov.lineWidth = 8; ov.beginPath(); ov.arc(cx, cy, R, 0, TAU); ov.fill(); ov.stroke();
  engravedSpiral(cx, cy, R, .3, sm(0, 1, k), '#3a2008', 9); // lupa
  const th = 3.2 * PI * sm(0, 1, k), r = R * .06 * Math.pow(PHI, th / (PI / 2)), tx = cx + Math.cos(th + .3) * Math.min(r, R * .95), ty = cy + Math.sin(th + .3) * Math.min(r, R * .95) * .9;
  ov.strokeStyle = '#2a1408'; ov.lineWidth = 16; ov.beginPath(); ov.moveTo(tx, ty); ov.lineTo(tx + 220, ty + 260); ov.stroke(); ov.lineWidth = 10; ov.fillStyle = 'rgba(230,240,240,.35)'; ov.beginPath(); ov.arc(cx - 260, cy - 300, 110, 0, TAU); ov.fill(); ov.stroke(); ov.restore();
  filmFX(.8 * a); txt('OS SULCOS QUE ELE GRAVOU', W / 2, H * .2, { size: 56, color: '#f4e4c8', a }); }
SH[3] = ({ u, d }) => {
  PS(); dAt(DP, 0, LIE, { eyes: 'squint', hurt: 3 }); layDown(davi(), 1.45); scene.updateMatrixWorld(true); const hd = worldOf(davi().head); VCLOSE(hd, { dx: .1, dy: .05, dz: 1.6, fov: 30, roll: .3 });
  const S1 = 2.2, S2 = 4.2, S3 = 5.9; FR.dust = false; FR.grade = mixGrade(FR.grade, { sat: .5, tint: [1.05, .9, .9], vig: .85, grain: .04, ca: .015, expo: .92 }, .7);
  FR.ov.push(() => { if (u < S1) return; const i = u < S2 ? 0 : u < S3 ? 1 : 2, t0 = [S1, S2, S3][i], t1 = [S2, S3, d][i], k = (u - t0) / (t1 - t0), a = sm(0, .18, u - t0);
    if (i === 0) drawMemStone(u, a); else if (i === 1) drawMemBell(u, k, a); else drawMemEngrave(u, k, a); irisMask(1 - .1 * Math.sin((u - t0) * 2)); });
  heartbeat(u, [.3, 1.4, 2.6, 3.9, 5.3, 6.8], .5); FR.bars = 1;
};
// 4 — "nunca mediu a espiral, gravou no olho… e sem perceber, gravou a proporção áurea": close na esfera no chão; a espiral dos sulcos
// acende e os quadrados da proporção áurea se encaixam nela; no fim ele começa a se levantar (contraluz)
SH[4] = ({ u, d }) => {
  const s = PS(); const R0 = d - 2.4, kneel = sm(R0, R0 + 1.2, u), stand = sm(R0 + 1.2, d, u);
  const P = stand > 0 ? { ...KNEE1, hy: lerp(.55, .8, stand), lkn: [1.4 * (1 - stand * .6), 0, 0], rkn: [1.5 * (1 - stand * .6), 0, 0], lhip: [-1.4 * (1 - stand * .5), 0, .1], spine: [.4 * (1 - stand), 0, 0], rsh: [-1.0, 0, -.3], rel: [-.8, 0, 0] }
    : { hy: lerp(.25, .55, kneel), spine: [.4 * kneel, 0, .1], lsh: [-.5, 0, 1.1 - kneel], rsh: [-.9, 0, -.3], rel: [-.8, 0, 0], lhip: [-1.4 * kneel, 0, .1], lkn: [1.4 * kneel, 0, 0], rkn: [1.5 * kneel, 0, 0] };
  dAt(DP, -.4, kneel < 1 ? (kneel > 0 ? P : LIE) : P, { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 3 }); if (kneel < 1) lay(davi(), 1.45 * (1 - ease(kneel)), .14 * (1 - kneel)); kAt(KP, 0, LIE, { eyes: 'closed', hurt: 1 }); lay(kael(), -1.45);
  scene.updateMatrixWorld(true); const ground = v3(wp('patio', [DP[0] + .75, .07, DP[2] + .25])); const sp = u < R0 ? ground : ground.clone().lerp(handD(), sm(R0, R0 + .8, u)); placeSph(0, sp, u < R0 ? FR.t * 1.5 : FR.t * 10, 1, .4);
  if (u < R0) VCLOSE(ground, { dx: .18, dy: .14, dz: .42, fov: 30 }); else cam('patio', [DP[0] + 1.0, .3, DP[2] + 3.4], [DP[0] - .1, lerp(.7, 1.3, stand), DP[2] - .3], { fov: 46 });
  FR.ov.push(() => { if (u < R0) { const [x, y, R] = sphScreen(sp); const k1 = sm(.3, 2.0, u), k2 = sm(R0 - 3.0, R0 - .6, u);
      ov.save(); ov.beginPath(); ov.arc(x, y, R * .97, 0, TAU); ov.clip(); engravedSpiral(x, y, R, -.6, k1, 'rgba(255,220,120,.95)', Math.max(4, R * .05)); ov.restore();
      if (k2 > 0) { ov.save(); ov.globalAlpha = k2; const w0 = R * 2.2, x0 = x - w0 * .62, y0 = y - w0 / PHI * .5; ov.strokeStyle = '#ffd86a'; ov.lineWidth = 5; let xx = x0, yy = y0, ww = w0, hh = w0 / PHI;
        for (let i = 0; i < 7; i++) { const sq = Math.min(ww, hh), dir = i % 4; let sx, sy; if (dir === 0) { sx = xx; sy = yy; xx += sq; ww -= sq; } else if (dir === 1) { sx = xx; sy = yy; yy += sq; hh -= sq; } else if (dir === 2) { sx = xx + ww - sq; sy = yy; ww -= sq; } else { sx = xx; sy = yy + hh - sq; hh -= sq; } ov.strokeRect(sx, sy, sq, sq); }
        ov.restore(); txt('1,618', W / 2, H * .2, { size: 130, color: '#ffd86a', a: k2, stroke: 12 }); } }
    else { const c = scr(worldOf(davi().spine).add(new THREE.Vector3(0, .5, -.3))); const g = ov.createRadialGradient(c[0], c[1], 40, c[0], c[1], 520); g.addColorStop(0, `rgba(255,214,130,${.55 * stand})`); g.addColorStop(1, 'rgba(255,160,80,0)'); ov.save(); ov.globalCompositeOperation = 'screen'; ov.fillStyle = g; ov.fillRect(0, 0, W, H); ov.restore(); } });
  sqz(davi(), .05 * pulse(u, d - .8, .4) - .04 * pulse(u, R0 + 1.0, .3)); heartbeat(u, [.4, 1.6, 2.7, 3.7, 4.6, 5.4], .45); FR.bars = 1;
};
// 5–6 — o Profeta sai pela porta girando as boleadeiras ("Ainda de pé, guri?") → close na palma: a esfera começa a girar dourado
SH[5] = ({ u, d }) => {
  const s = PS(); const W1 = 1.3, out = sm(0, W1, u); const pp = [lerp(2.6, PP[0], out), 0, lerp(-2.6, PP[2], out)]; s.door.rotation.y = -1.9;
  pAt(pp, null, out < 1 ? { ...RUN(u, .6), ...upper(SPIN_P()(u)) } : breathe(SPIN_P(), u)(u), { mouth: u < 1.3 ? 'smile' : 'line', brows: 'angry' }); dAt(DP, null, breathe(GUARD_D, u)(u), { eyes: 'squint', brows: 'angry', hurt: 3 }); kAt(KP, 0, LIE, { eyes: 'closed', hurt: 1 }); lay(kael(), -1.45);
  scene.updateMatrixWorld(true); const ph = worldOf(prof().rtip); BOLA.set(ph.clone().add(new THREE.Vector3(0, .1, 0)), -u * 14, .45); const h = handD();
  if (u < 1.6) { placeSph(0, h, 0, 1, .4); pcam([pp[0] + .6, 1.75, pp[2] - .9], [DP[0], 1.0, DP[2]], { fov: 46, roll: -.03 }); }
  else { const k = sm(1.6, d, u); gsAt(h, k, { grow: k * .5, cap: 160 }); VCLOSE(h, { dx: .25, dy: .1, dz: .6, fov: 30 }); speedBg(k * .5, 'gold', 4.0); }
  FR.ov.push(() => { if (u < 1.6) { const c = scr(ph); ov.save(); ov.globalAlpha = .5; ov.strokeStyle = '#2a1a10'; ov.lineWidth = 4; for (let i = 0; i < 3; i++) { ov.beginPath(); ov.arc(c[0], c[1] - 20, 60 + i * 14, -u * 14 + i, -u * 14 + i + 1.2); ov.stroke(); } ov.restore(); } });
  FR.bars = 1;
};
// 7–11 (+ respiro) — GOLDEN SPIN: título, visão do Profeta embaralhada, travelling + deslize, close de acerto 1 (TÓC!), a volta da esfera
const VISION6 = (k, davK = 1) => { if (k <= 0) return; FR.grade = mixGrade(FR.grade, { sat: .04, tint: [.82, .9, 1.05], vig: .85, grain: .05, ca: .01, expo: .62 }, k);
  FR.ov.push(() => { ov.save(); ov.globalAlpha = .35 * k; ov.fillStyle = '#0a0c14'; ov.fillRect(0, 0, W, H); ov.restore();
    ov.save(); ov.globalAlpha = k; ov.translate(W - 180, 330); ov.strokeStyle = '#cfd8ff'; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(-60, 0, 46, 26, 0, 0, TAU); ov.stroke(); ov.beginPath(); ov.arc(-60, 0, 12, 0, TAU); ov.fillStyle = '#cfd8ff'; ov.fill(); ov.font = '900 60px RC'; ov.textBaseline = 'middle'; ov.fillStyle = '#ff5a44'; ov.fillText('+10s', 0, 4); ov.restore();
    MILLS.forEach(m => { const c = m.rot.getWorldPosition(new THREE.Vector3()), p = proj(c.toArray()); if (p[2] > 1 || p[0] < -50 || p[0] > W + 50) return; ov.save(); ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 4; ov.globalAlpha = .8 * k; ov.beginPath(); ov.arc(p[0], p[1], 26, -FR.t * m.rate, -FR.t * m.rate + 2); ov.stroke(); ov.restore(); });
    if (davK > 0) { const c = scr(worldOf(davi().spine).add(new THREE.Vector3(0, .3, 0))); const r = rng(frameNo(FR.t)); ov.save(); ov.globalAlpha = k * davK;
      for (let i = 0; i < 26; i++) { const an = r() * TAU, rr = 40 + r() * 200; ov.strokeStyle = i % 3 ? 'rgba(220,226,240,.55)' : 'rgba(255,214,120,.7)'; ov.lineWidth = 3 + r() * 6; ov.beginPath(); ov.arc(c[0] + (r() - .5) * 40, c[1] + (r() - .5) * 120, rr, an - FR.t * 3, an - FR.t * 3 + .8); ov.stroke(); }
      ov.font = '900 90px RC'; ov.textAlign = 'center'; ov.fillStyle = 'rgba(220,226,240,.85)'; ov.fillText('???', c[0], c[1] - 260); ov.restore(); } }); };
SH[7] = ({ u: u0, d }) => {
  const T1 = 2.2, T2 = 4.6, T3 = 8.6, HIT = 9.6, T4 = 11.6, T5 = 14.0; const u = hitStop(u0, [HIT], .45); const s = PS({ gold: u < T2 ? sm(0, 1, u) : 0 });
  const kDown = { hy: .25, spine: [-1.0, 0, -.3], lsh: [-.5, 0, 1.1], rsh: [-.3, 0, -.9], lhip: [-1.5, 0, .3], rhip: [-1.4, 0, -.3] }; kAt(KP, 0, LIE, { eyes: 'closed', hurt: 1 }); lay(kael(), -1.45);
  // Davi: segura a esfera no alto → corre de lado e desliza sob o palanque → arremessa → apara de costas
  let dp = DP, dry = null;
  if (u >= T2 && u < T3) { const q = sm(T2 + .6, T3 - .3, u); dp = [lerp(-1.6, .9, q), 0, lerp(DP[2], 2.6, sm(T2, T2 + .6, u))]; dry = PI / 2; }
  else if (u >= T3) dp = [.9, 0, 2.6];
  const dpose = seq(u, [[0, HOLD_D], [T1 - .3, HOLD_D], [T1 + .2, breathe(GUARD_D, u)], [T2 + .4, breathe(GUARD_D, u)], [T2 + .7, RUN_D], [6.2, RUN_D], [6.5, SLIDE_D], [7.3, SLIDE_D], [7.7, RUN_D], [T3 - .3, RUN_D], [T3 + .1, { ...GUARD_D, rsh: [-.6, 0, -.5], rel: [-.9, 0, 0], lsh: [-.4, 0, .55], lel: [-.4, 0, 0] }], [HIT - .6, { ...GUARD_D, rsh: [-.6, 0, -.5], rel: [-.9, 0, 0], lsh: [-.4, 0, .55], lel: [-.4, 0, 0] }], [HIT - .45, WIND_D], [HIT - .4, { ...WIND_D, spine: [-.3, .8, 0] }], [HIT - .25, REL_D], [HIT + .2, FOLL_D], [T4 - .7, GUARD_D], [T4 - .15, CATCH_D], [T4 + .9, CATCH_D], [T4 + 1.4, breathe(GUARD_D, u)]]);
  dAt(dp, dry, dpose, { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 3 }); sqz(davi(), .09 * pulse(u, HIT - .3, .3) - .07 * pulse(u, T4 - .15, .3) - .06 * pulse(u, 7.5, .3) - .05 * pulse(u, HIT - .55, .2)); armSmear(davi(), u, HIT - .3);
  // Profeta: gira (visão) → solta as boleadeiras → recolhe e gira de novo
  const pRel = T2 + .5; const ppos = seqV(u, [[0, PP], [pRel - .3, PP], [pRel + .1, [PP[0] - .35, 0, PP[2] + .25]], [T4, [PP[0] - .35, 0, PP[2] + .25]], [T4 + .6, [PP[0] + .1, 0, PP[2] - .1]]]);
  pAt(ppos, null, seq(u, [[0, SPIN_P()], [pRel - .55, SPIN_P()], [pRel - .25, WIND_P], [pRel, REL_P], [pRel + .5, FOLL_P], [pRel + 1.1, breathe(GUARD_P, u)], [HIT, GUARD_P], [HIT + .12, { ...GUARD_P, spine: [-.3, 0, 0], head: [-.35, 0, 0], hy: .86 }], [HIT + .9, GUARD_P], [T4, { ...GUARD_P, spine: [-.1, 0, 0] }], [T5 - .4, GUARD_P], [T5, SPIN_P(10)]]), { mouth: u > T4 && u < T5 ? 'o' : 'line', brows: 'angry' });
  scene.updateMatrixWorld(true); const ph = worldOf(prof().rtip), h = handD();
  // boleadeiras: no alto → voam no Davi → batem na esfera em HIT e caem → (nova) no alto
  const bA = ph.clone().add(new THREE.Vector3(0, .1, 0)), bHit = v3(wp('patio', [.3, 1.1, 1.9]));
  if (u < pRel - .25) BOLA.set(bA, -u * 14, .45); else if (u < pRel) BOLA.set(bA, -u * 18, .5); else if (u < HIT) bolasFly(bA, bHit, sm(pRel, HIT, u)); else if (u < T5) { const f = sm(HIT, HIT + .8, u); BOLA.set(bHit.clone().add(new THREE.Vector3(.5 * f, -1.0 * f * f, .2 * f)), -u * 4, .3); } else BOLA.set(bA, -u * 14, .45);
  // esfera
  let sp = h; if (u >= HIT - .3 && u < HIT) sp = h.clone().lerp(bHit, sm(HIT - .3, HIT, u)); else if (u >= HIT && u < T4 + .6) { const q = sm(HIT, T4 + .6, u); const B = bez(bHit, v3(wp('patio', [-.4, 1.8, 3.8])), h); sp = B(q); }
  gsAt(sp, u < T1 ? sm(0, .5, u) : 1, { grow: u < T1 ? sm(0, T1, u) : .8, cap: 200 });
  // câmera
  if (u0 < T1) { pcam([DP[0] + .3, .9, DP[2] + 2.6], [DP[0] - .1, 1.25, DP[2]], { fov: 50 }); glassShake(1); FR.shake = .02; FR.ov.push(() => { if (u0 > .25) txt('GOLDEN SPIN', W / 2, H * .2, { size: 120, color: '#ffc21a', scale: backOut((u0 - .25) / .25), stroke: 12 }); }); }
  else if (u0 < T2) { pcam([PP[0] + .5, 1.7, PP[2] + .9], [DP[0], 1.1, DP[2]], { fov: 48 }); VISION6(sm(T1, T1 + .3, u0) * (1 - sm(T2 - .2, T2, u0))); }
  else if (u0 < T3) { const x = lerp(-1.6, .9, sm(T2 + .6, T3 - .3, u0)); pcam([x + .2, .8, 5.6], [x, .8, 2.6], { fov: 50 }); FR.ov.push(() => speedStreaks(0, .4 * sm(T2 + .6, T2 + 1, u0), { color: 'rgba(60,30,20,' })); }
  else if (u0 < HIT - .6) { faceCam(davi(), { dist: 1.3, fov: 40, side: .25, dy: .08 }); speedBg(1, 'gold', 3.0); }
  else if (u0 < HIT - .3) twoShot([.9, 0, 2.6], ppos, { bias: .7 });
  else if (u0 < HIT) { ballCam(h, bHit, .9, .1, 44); FR.ov.push(() => focusLines(W / 2, H * .45, .8, { color: 'rgba(255,230,170,' })); }
  else if (u0 < HIT + .5) { VCLOSE(bHit, { dx: .35, dy: .05, dz: .7, fov: 30, roll: -.2 }); }
  else if (u0 < HIT + 1.3) { faceCam(prof(), { dist: 2.8, fov: 24, strip: 0 }); zoomPunch(.12 * decay(u0, HIT + .5, 6)); }
  else if (u0 < T5) twoShot([.9, 0, 2.6], ppos, { bias: .35 });
  else { const a = (u0 - T5) * .15; pcam([Math.sin(a) * 3.4 + .2, 1.1, Math.cos(a) * 3.4 + 1.6], [.3, 1.1, .6], { fov: 48 }); }
  FR.ov.push(() => { if (u0 >= HIT && u0 < HIT + .9) { const c = scr(bHit); mangaHit(c[0], c[1], (u0 - HIT) / .9, { word: 'TÓC!', R: 520, rot: .4 }); } });
  impact(u0, HIT, [.55, 1, .35], .1); FR.shake = Math.max(FR.shake || 0, .06 * decay(u0, HIT + .45, 5)); FR.bars = 1;
};
// 12–17 — o Kael acorda; ataque combinado; o Profeta desvia de tudo e acerta a cuia no Kael (PÁ!); arremesso rasteiro; a carroça envelhece
SH[12] = ({ u: u0, d }) => {
  const T1 = 2.6, T2 = 7.0, CU = 9.2, HIT2 = 10.4, T3 = 12.6, J = 15.0, HIT3 = 15.6; const u = hitStop(u0, [HIT2], .4);
  const cartAge = sm(HIT3, HIT3 + 2.4, u); const s = PS({ cartAge });
  // Kael: acorda → levanta e arremessa → leva a cuia → cai contra o barril
  const kp = [KP[0] + .3, 0, KP[2] + .4];
  const kp2 = u < T1 ? { hy: lerp(.25, .4, sm(.5, 2, u)), spine: [lerp(-1.0, -.4, sm(.5, 2, u)), 0, -.3], lsh: [-.5, 0, 1.1], rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0], lhip: [-1.5, 0, .3], rhip: [-1.4, 0, -.3] }
    : u < HIT2 ? (u < T2 ? THROW(((u - T1) * 1.3) % 1, 0) : READY) : u < T3 ? { ...HURT, spine: [-.7, .8 * sm(HIT2, HIT2 + .6, u), .4] } : { hy: .45, spine: [-.6, 0, .4], lsh: [-1.6, 0, .9], rsh: [-.6, 0, -.6], lhip: [-1.4, 0, .3], rkn: [1.2, 0, 0] };
  const kpos = u < T1 ? KP : u < T3 ? kp : [KP[0] - .2, 0, KP[2] - .2]; const wake = sm(.6, 2.4, u); kAt(kpos, u < T1 ? 0 : null, u < T1 ? { ...LIE, rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] } : kp2, { eyes: u < T1 ? 'squint' : 'big', brows: 'angry', mouth: u > HIT2 ? 'o' : 'line', hurt: 1 + (u > HIT2 ? 1 : 0) }); if (u < T1) lay(kael(), -1.45 * (1 - wake * .55), .14);
  // Davi: corre pelo outro lado → arremesso rasteiro em T3
  const dp = u < T2 ? [lerp(.9, .2, sm(T1, T2, u)), 0, lerp(2.6, 2.4, sm(T1, T2, u))] : [.2, 0, 2.4];
  const dps = seq(u, [[0, breathe(GUARD_D, u)], [T1, GUARD_D], [T1 + .35, RUN_D], [T2 - .25, RUN_D], [T2 + .2, breathe(GUARD_D, u)], [T3, GUARD_D], [T3 + .2, LWIND_D], [T3 + .42, { ...LWIND_D, spine: [.55, .8, 0] }], [T3 + .55, LREL_D], [T3 + 1.1, LREL_D], [T3 + 1.7, breathe(GUARD_D, u)]]);
  dAt(dp, null, dps, { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 3 }); sqz(davi(), .08 * pulse(u, T3 + .45, .3) - .05 * pulse(u, T3 + .15, .25)); armSmear(davi(), u, T3 + .45);
  // Profeta: passos curtos desviando (3 tempos), arremessa a cuia, pula a esfera
  const sidestep = [T1 + 1.2, T1 + 2.2, T1 + 3.2].reduce((acc, t, i) => acc + (i % 2 ? -.35 : .35) * sm(t - .15, t + .1, u), 0);
  const jump = Math.max(0, Math.sin(clamp((u - J) / .7) * PI)) * .55;
  const pp = [PP[0] + sidestep, jump, PP[2]]; const ppose = seq(u, [[0, breathe(GUARD_P, u)], [T1 + 1.0, GUARD_P], [T1 + 1.3, DODGE_L], [T1 + 1.7, GUARD_P], [T1 + 2.0, GUARD_P], [T1 + 2.3, DODGE_R], [T1 + 2.7, GUARD_P], [T1 + 3.0, GUARD_P], [T1 + 3.3, { ...DODGE_L, hy: .8, spine: [.4, 0, .3] }], [T1 + 3.8, breathe(GUARD_P, u)], [CU - .7, GUARD_P], [CU - .3, SWIND_P], [CU, SREL_P], [CU + .6, breathe(GUARD_P, u)], [J - .3, GUARD_P], [J - .1, LAND_P], [J + .05, JUMP_P], [J + .55, JUMP_P], [J + .75, LAND_P], [J + 1.2, GUARD_P], [HIT3 + .3, GUARD_P], [HIT3 + .7, { ...GUARD_P, spine: [-.15, .5, 0], head: [0, .8, 0] }]]);
  pAt(pp, null, ppose, { mouth: u > HIT3 ? 'o' : 'line', brows: u > HIT3 ? 'up' : 'angry' });
  scene.updateMatrixWorld(true); const ph = worldOf(prof().rtip); BOLA.set(ph.clone().add(new THREE.Vector3(0, .05, 0)), -u * 2, .2);
  // pedras do Kael (3 arremessos, todas desviadas)
  for (let i = 0; i < 3; i++) { const t0 = T1 + .6 + i * 1.0, q = (u - t0) / .9; if (q > 0 && q < 1.1) { const a = worldOf(kael().rtip), b = v3(wp('patio', [PP[0] + (i % 2 ? -.5 : .5), 1.1 + i * .15, PP[2] - 1.5])); stoneFly(i, a, b, q, .25, .03); } }
  // cuia no ombro do Kael
  const kS = worldOf(kael().spine).add(new THREE.Vector3(0, .45, 0)); if (u > CU && u < HIT2 + .1) SETS.bar.cuia.visible = false;
  const cuiaP = u < CU ? ph : u < HIT2 ? ph.clone().lerp(kS, sm(CU, HIT2, u)) : kS.clone().add(new THREE.Vector3(-.4 * sm(HIT2, HIT2 + .8, u), -1 * sm(HIT2, HIT2 + .8, u), 0));
  FR.ov.push(() => { if (u0 > CU - .1 && u0 < HIT2 + 1.0) { const c = scr(cuiaP); ov.save(); ov.translate(c[0], c[1]); ov.rotate(u * 12); ov.fillStyle = '#8a5a2a'; ov.strokeStyle = '#2a1408'; ov.lineWidth = 5; ov.beginPath(); ov.arc(0, 0, 24, 0, PI); ov.closePath(); ov.fill(); ov.stroke(); ov.fillStyle = '#5a8a2a'; ov.fillRect(-20, -6, 40, 8); ov.restore(); } });
  // esfera: na mão → rasteira pelo chão → passa sob o Profeta e acerta a roda da carroça → volta em curva
  const h = handD(), wheel = v3(wp('patio', [3.6, .5, .7])); let sp = h;
  if (u > T3 + .5 && u < HIT3) { const q = sm(T3 + .5, HIT3, u); sp = h.clone().lerp(wheel, q); sp.y = lerp(h.y, .12, sm(0, .2, q)) + (q > .8 ? (q - .8) * 1.9 : 0); }
  else if (u >= HIT3 && u < d - .6) { const q = sm(HIT3 + .3, d - .6, u); sp = bez(wheel, v3(wp('patio', [1.5, 2.4, 2.8])), h)(q); }
  gsAt(sp, 1, { grow: .8, cap: 170 });
  // câmera
  if (u0 < T1) pcam([KP[0] + 1.3, .7, KP[2] + 1.7], [KP[0] + .2, .4, KP[2]], { fov: 42, roll: .18, k: 1.3 });
  else if (u0 < CU - .8) twoShot(kp, pp, { bias: .75 });
  else if (u0 < HIT2) twoShot(pp, kp, { bias: .75 });
  else if (u0 < HIT2 + .5) VCLOSE(kS, { dx: .3, dy: .05, dz: .9, fov: 30, roll: .25 });
  else if (u0 < T3) pcam([kp[0] + 1.8, .9, kp[2] + 2.0], [kp[0] - .2, .7, kp[2]], { fov: 44 });
  else if (u0 >= T3 && u0 < T3 + .45) { VCLOSE(h, { dx: .3, dy: .1, dz: .9, fov: 30, roll: -.2 }); speedBg(1, 'gold', 3.0); }
  else if (u0 >= J - .35 && u0 < HIT3 - .15) twoShot([PP[0] - .6, 0, PP[2]], [3.6, 0, .7], { bias: .2, h: .5, look: .8 });
  else if (u0 < HIT3) { const c = sp.clone(); pcam([c.x - s.position.x - .9, .28, c.z - s.position.z + .9], [c.x - s.position.x + .8, .25, c.z - s.position.z - .2], { fov: 42 }); }
  else pcam([2.0, 1.1, 3.3], [3.5, .7, .5], { fov: 44 });
  FR.ov.push(() => { if (u0 >= HIT2 && u0 < HIT2 + .8) { const c = scr(kS); mangaHit(c[0], c[1], (u0 - HIT2) / .8, { word: 'PÁ!', R: 460, rot: -.6, wx: W * .4, big: .85 }); }
    if (u0 >= HIT3 && u0 < HIT3 + 1.6) { const c = scr(wheel); dustBurst(c[0], c[1], (u0 - HIT3) / 1.6, { n: 60, R: 260 }); }
    if (u0 > HIT3 + .3 && u0 < HIT3 + 2.5) txt('ENVELHECEU', W / 2, H * .2, { size: 84, color: '#d8c8a8', a: sm(HIT3 + .3, HIT3 + .6, u0) }); });
  impact(u0, HIT2, [1, .3, .45], .1); impact(u0, HIT3, [1, .95, .7], .03); FR.shake = .05 * decay(u0, HIT2 + .4, 5) + .03 * decay(u0, HIT3, 5); FR.bars = 1;
};
// 18–20 — "O que tu fez com a minha carroça?" → boleadeiras com as duas mãos, vindo na câmera → close extremo: espiral áurea perfeita, silêncio
SH[18] = ({ u, d }) => {
  const T1 = 2.0, REL = 3.6, T2 = 6.0; const s = PS({ cartAge: 1 });
  const pp18 = seqV(u, [[0, PP], [REL - .2, PP], [REL + .2, [PP[0] - .4, 0, PP[2] + .3]]]);
  pAt(pp18, null, seq(u, [[0, POINT_P], [T1 - .2, POINT_P], [T1 + .3, BOTH_P], [REL - .4, BOTH_P], [REL - .15, WIND_P], [REL + .1, REL_P], [REL + .6, FOLL_P], [REL + 1.3, breathe(GUARD_P, u)]]), { mouth: u < 1.8 ? 'o' : 'line', brows: 'angry' });
  dAt([.2, 0, 2.4], null, seq(u, [[0, breathe(GUARD_D, u)], [T2 - .3, GUARD_D], [T2 + .2, { ...GUARD_D, rsh: [-1.6, 0, -.25], rel: [-1.1, 0, 0], spine: [.1, .3, 0] }]]), { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 3 }); kAt([KP[0] - .2, 0, KP[2] - .2], null, { hy: .45, spine: [-.6, 0, .4], lsh: [-1.6, 0, .9], lhip: [-1.4, 0, .3], rkn: [1.2, 0, 0] }, { eyes: 'squint', hurt: 2 });
  scene.updateMatrixWorld(true); const ph = worldOf(prof().head).add(new THREE.Vector3(0, .25, 0)), h = handD();
  if (u < REL) BOLA.set(ph, -u * 22, .5); else BOLA.set(ph.clone().lerp(h, sm(REL, d + 1.5, u) * .7), -u * 18, .45, new THREE.Vector3(0, 0, 1));
  const perf = sm(T2, T2 + 1.6, u); gsAt(h, 1, { grow: 1, perfect: perf, cap: 260 });
  if (u < T1) { const hd = worldOf(prof().head); VCLOSE(hd, { dx: -.7, dy: -.1, dz: lerp(3.6, 3.2, u / T1), fov: 32 }); FR.ov.push(() => { const c = scr(hd); const g = ov.createRadialGradient(c[0] - 80, c[1], 10, c[0] - 80, c[1], 260); g.addColorStop(0, 'rgba(255,200,90,.35)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); }); zoomPunch(.08 * decay(u, .1, 4)); }
  else if (u < T2) { twoShot([.2, 0, 2.4], pp18, { bias: .7, look: 1.3 }); FR.ov.push(() => speedStreaks(-.3, .35, { color: 'rgba(40,20,10,' })); }
  else VCLOSE(h, { dx: .2, dy: .05, dz: .75, fov: 28 });
  if (u > T2 + .4 && u < T2 + 1.6) FR.mute = 1; FR.bars = 1;
};
// 21–25 — "Golden Spin: Breaker Ball": as boleadeiras viram pó, a cerca envelhece, o golpe final (DÓG!), a parede, o respiro
SH[21] = ({ u: u0, d }) => {
  const REL = 2.4, BR = 3.6, HIT = 6.6, WALL = 7.6, T4 = 10.5, T5 = 13.0; const u = hitStop(u0, [HIT], .55);
  const pFrom = [PP[0], 0, PP[2]], pWall = [2.0, 0, -2.4]; const push = sm(HIT, WALL, u);
  const fenceAge = SETS.patio.fence.map((p, i) => sm(BR + .3 + i * .12, BR + 1.2 + i * .12, u) * (i > 2 && i < 7 ? 1 : 0));
  const s = PS({ cartAge: 1, fenceAge, gold: u > T5 ? 1 - sm(d - 3, d, u) : 0 });
  dAt(seqV(u, [[0, [.2, 0, 2.4]], [REL - .1, [.2, 0, 2.4]], [REL + .2, [.5, 0, 2.1]]]), null, seq(u, [[0, GUARD_D], [.5, WIND_D], [REL - .2, { ...WIND_D, spine: [-.35, .85, 0], hy: .84 }], [REL, REL_D], [REL + .45, FOLL_D], [T4 - .7, FOLL_D], [T4 - .2, CATCH_D], [T4 + .5, GUARD_D], [T5, breathe({ ...GUARD_D, hy: .92, lkn: [.25, 0, 0], rkn: [.2, 0, 0], spine: [.05, 0, 0], rsh: [-1.0, 0, -.3] }, u)]]), { eyes: 'squint', brows: 'angry', mouth: 'line', hurt: 3 }); sqz(davi(), .13 * pulse(u, REL - .1, .35) - .08 * pulse(u, REL - .5, .3) - .05 * pulse(u, T4 - .2, .3)); armSmear(davi(), u, REL - .05, .22);
  kAt([KP[0] - .2, 0, KP[2] - .2], null, u < T5 ? { hy: .45, spine: [-.6, 0, .4], lsh: [-1.6, 0, .9], lhip: [-1.4, 0, .3], rkn: [1.2, 0, 0] } : { lsh: [-1.4, 0, .6], spine: [.2, 0, .2], hy: .85 }, { eyes: 'squint', hurt: 2 });
  const sitK = sm(T4, T5, u); const pp = [lerp(pFrom[0], pWall[0], easeOut(push)), 0, lerp(pFrom[2], pWall[2], easeOut(push))];
  pAt(pp, faceTo(pp, DP) + 1.35 * sitK, seq(u, [[0, GUARD_P], [BR - .3, GUARD_P], [BR + .1, { ...GUARD_P, spine: [-.25, 0, 0], head: [-.35, 0, 0], hy: .86 }], [HIT - .7, BLOCK_P], [HIT, BLOCK_P], [HIT + .06, HIT_P], [WALL, HIT_P], [WALL + .2, { ...HURT, spine: [-.4, 0, .15] }], [T4, { ...HURT, spine: [-.3, 0, .1] }], [T5, PSIT]]), u < HIT ? { mouth: 'o', brows: 'up' } : { eyes: 'big', mouth: 'o', brows: 'up' });
  scene.updateMatrixWorld(true); const h = handD(), chest = worldOf(prof().spine).add(new THREE.Vector3(0, .4, 0)); const bMid = v3(wp('patio', [1.0, 1.25, 1.4]));
  // boleadeiras: chegam e viram pó em BR
  if (u < BR) bolasFly(v3(wp('patio', [1.6, 1.5, .4])), bMid, sm(0, BR, u) * .9 + .1); else BOLA.visible = false;
  // esfera: mão → reto pelas boleadeiras → peito → cola girando → volta
  let sp = h; if (u >= REL && u < HIT) sp = h.clone().lerp(chest, sm(REL, HIT, u)); else if (u >= HIT && u < WALL + .8) sp = chest.clone(); else if (u >= WALL + .8 && u < T4) sp = bez(chest, v3(wp('patio', [1.6, 2.6, 2.6])), h)(sm(WALL + .8, T4, u));
  gsAt(sp, u < T5 ? 1 : 1 - sm(T5, T5 + 2, u), { grow: 1, perfect: u < HIT ? .6 : .2, cap: u0 > HIT && u0 < HIT + .55 ? 300 : 200 });
  // câmera
  if (u0 < REL) { cam('patio', [.9, .45, .4], [.2, 1.3, 2.4], { fov: 50 }); FR.ov.push(() => { if (u0 > .2) { txt('GOLDEN SPIN:', W / 2, H * .16, { size: 92, color: '#ffc21a', scale: backOut((u0 - .2) / .25), stroke: 12 }); txt('BREAKER BALL', W / 2, H * .16 + 110, { size: 118, color: '#ffe680', scale: backOut((u0 - .45) / .25), stroke: 14 }); } }); }
  else if (u0 < REL - .9) twoShot([.4, 0, 2.2], [PP[0], 0, PP[2]], { bias: .8 });
  else if (u0 < REL - .45) { faceCam(davi(), { dist: 2.6, fov: 18, strip: 0 }); speedBg(1, 'gold', 3.0); }
  else if (u0 < REL + .3) twoShot([.4, 0, 2.2], [PP[0], 0, PP[2]], { bias: .8 });
  else if (u0 < BR + .3) { ballCam(h, bMid, 1.0, .1, 46); speedBg(.6, 'gold', 6.0); }
  else if (u0 < HIT) { const c = sp.clone(); cam('patio', [c.x - s.position.x - 1.2, c.y + .45, c.z - s.position.z + 1.8], [c.x - s.position.x + .6, c.y, c.z - s.position.z - .8], { fov: 46 }); }
  else if (u0 < HIT + .55) VCLOSE(chest, { dx: -.2, dy: .05, dz: 1.1, fov: 32, roll: -.25 });
  else if (u0 < HIT + 1.3) { faceCam(prof(), { dist: 2.8, fov: 26, strip: 0 }); zoomPunch(.1 * decay(u0, HIT + .55, 6)); }
  else if (u0 < T4) twoShot([.5, 0, 2.1], pp, { bias: .5 });
  else { const k = sm(T4, d, u0); cam('patio', [lerp(-4.2, -4.8, k), lerp(1.5, 1.9, k), lerp(5.2, 5.8, k)], [.6, 1.0, 0], { fov: 46 }); }
  FR.ov.push(() => { if (u0 >= BR && u0 < BR + 1.4) { const c = scr(bMid); dustBurst(c[0], c[1], (u0 - BR) / 1.4, { n: 70, R: 300, col: '#9a8a78', seed: 7 }); }
    if (u0 >= HIT && u0 < HIT + 1.1) { const c = scr(chest); mangaHit(c[0], c[1], (u0 - HIT) / 1.1, { word: 'DÓG!', R: 700, rot: -.9, freeze: .5, big: 1.25, wx: W * .58, wy: H * .2 }); }
    if (u0 > HIT + .5 && u0 < T4) { const c = scr(chest); goldSpin(c[0], c[1], 60, 1 - sm(T4 - .6, T4, u0), { grow: 1, perfect: .5 }); } });
  impact(u0, HIT, [1, .72, .08], .12); FR.inv = u0 >= HIT + .05 && u0 < HIT + .12 ? 1 : FR.inv; FR.shake = .08 * decay(u0, HIT + .55, 4) + .04 * decay(u0, WALL, 6); FR.bars = 1;
  if (u0 > d - 2.5) FR.mute = 1;
};

// =====================================================================
// PARTE B — A PROPORÇÃO ÁUREA (26 a 30)
// =====================================================================
const SCI = () => { show('science', { sub: [] }); FR.grade = GR.sci; FR.dust = false; FR.noAO = true; cam('science', [0, 0, 5], [0, 0, 0]); };
function goldRect(k, spiralK = 0, x0 = 90, y0 = H * .3, w0 = W - 180) { const h0 = w0 / PHI; ov.save(); ov.fillStyle = '#120a22'; ov.fillRect(0, 0, W, H);
  let x = x0, y = y0, w = w0, h = h0; const cols = ['#ffc21a', '#ff9a2a', '#ffd86a', '#e8a030', '#ffe8a0', '#d88a20', '#fff0c0', '#c87a18'];
  const sq = []; for (let i = 0; i < 8; i++) { const s = Math.min(w, h); let sx, sy; const dir = i % 4;
    if (dir === 0) { sx = x; sy = y; x += s; w -= s; } else if (dir === 1) { sx = x; sy = y; y += s; h -= s; } else if (dir === 2) { sx = x + w - s; sy = y; w -= s; } else { sx = x; sy = y + h - s; h -= s; } sq.push([sx, sy, s, dir]); }
  sq.forEach(([sx, sy, s], i) => { const a = clamp(k * 8 - i); if (a <= 0) return; ov.globalAlpha = a; ov.fillStyle = cols[i] + '33'; ov.fillRect(sx, sy, s, s); ov.strokeStyle = cols[i]; ov.lineWidth = 6; ov.strokeRect(sx, sy, s, s); if (s > 90) txt(i === 0 ? '1' : '', sx + s / 2, sy + s / 2, { size: 60, color: '#fff' }); });
  ov.globalAlpha = 1; ov.strokeStyle = '#fff6d0'; ov.lineWidth = 6; ov.strokeRect(x0, y0, w0, h0);
  if (spiralK > 0) { ov.save(); ov.strokeStyle = '#ffffff'; ov.lineWidth = 9; ov.lineCap = 'round'; ov.shadowColor = '#ffc21a'; ov.shadowBlur = 20; ov.beginPath(); const n = sq.length * spiralK;
    sq.forEach(([sx, sy, s, dir], i) => { if (i > n) return; const f = clamp(n - i); const c = [[sx + s, sy + s], [sx, sy + s], [sx, sy], [sx + s, sy]][dir]; const a0 = [PI, -PI / 2, 0, PI / 2][dir]; ov.arc(c[0], c[1], s, a0, a0 + PI / 2 * f); }); ov.stroke(); ov.restore(); }
  ov.restore(); }
SH[26] = ({ u, d }) => {
  PS({ cartAge: 1 }); dAt([.2, 0, 2.4], null, READY, { eyes: 'squint', brows: 'angry', hurt: 3 }); pAt([2.0, 0, -2.4], null, { ...KNEE1, hy: .45, spine: [-.3, 0, 0] }, { eyes: 'big', mouth: 'o' });
  scene.updateMatrixWorld(true); cam('patio', [-4.4, 1.6, 5.4], [.6, 1.0, 0], { fov: 46 }); const k = sm(.2, d, u);
  FR.grade = mixGrade(FR.grade, GR.grey, k); FR.ov.push(() => { ov.save(); ov.globalAlpha = .55 * k; ov.fillStyle = '#efe6d2'; ov.fillRect(0, 0, W, H); ov.globalAlpha = .25 * k; ov.strokeStyle = '#2a1a10'; ov.lineWidth = 2; for (let i = -H; i < W; i += 16) { ov.beginPath(); ov.moveTo(i, 0); ov.lineTo(i + H * .4, H); ov.stroke(); } ov.restore(); });
  FR.black = sm(d - .4, d, u) * .9;
};
SH[27] = ({ u, d }) => { SCI(); const k = sm(.2, d * .8, u); FR.ov.push(() => { goldRect(k, 0); txt('PROPORÇÃO ÁUREA', W / 2, 320, { size: 74, color: '#ffc21a' }); if (u > d * .35) txt('1,618', W / 2, H * .69, { size: 180, color: '#ffffff', scale: backOut((u - d * .35) / .3), stroke: 12 }); }); };
SH[28] = ({ u, d }) => { SCI(); FR.ov.push(() => { goldRect(1, sm(.1, d - .4, u)); txt('UMA ESPIRAL SEM FIM', W / 2, 320, { size: 70, color: '#ffc21a' }); }); };
function drawSunflower(t, a = 1, n = 420) { const cx = W / 2, cy = H * .48; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#2a3a1a'; ov.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const an = i / 26 * TAU; ov.fillStyle = i % 2 ? '#f6c21a' : '#e8a812'; ov.save(); ov.translate(cx, cy); ov.rotate(an); ov.beginPath(); ov.ellipse(0, -400, 60, 150, 0, 0, TAU); ov.fill(); ov.restore(); }
  ov.fillStyle = '#4a2a12'; ov.beginPath(); ov.arc(cx, cy, 330, 0, TAU); ov.fill(); const m = Math.floor(n * clamp(t)); for (let i = 0; i < m; i++) { const th = i * 137.5 * PI / 180, r = 15.5 * Math.sqrt(i); ov.fillStyle = i % 2 ? '#7a4a1a' : '#a8702a'; ov.beginPath(); ov.arc(cx + Math.cos(th) * r, cy + Math.sin(th) * r, 9, 0, TAU); ov.fill(); }
  ov.restore(); }
function drawShell(t, a = 1) { const cx = W / 2 + 40, cy = H * .5; ov.save(); ov.globalAlpha = a; ov.fillStyle = '#1a2a3a'; ov.fillRect(0, 0, W, H); ov.translate(cx, cy); ov.rotate(t * .1);
  for (let i = 60; i > 0; i--) { const th = i / 60 * 4.4 * PI, r = 12 * Math.pow(PHI, th / (PI / 2)) * .55; ov.fillStyle = i % 2 ? '#f0d8b8' : '#d8b890'; ov.strokeStyle = '#6a4a2a'; ov.lineWidth = 3; ov.beginPath(); ov.arc(Math.cos(th) * r * .6, Math.sin(th) * r * .6, r * .5, 0, TAU); ov.fill(); ov.stroke(); }
  ov.restore(); }
function drawScrollBack(t, k, a) { ov.save(); ov.globalAlpha = a; ov.fillStyle = '#1a120a'; ov.fillRect(0, 0, W, H); ov.fillStyle = '#e8d6ae'; ov.strokeStyle = '#6a4a22'; ov.lineWidth = 8; ov.fillRect(110, H * .22, W - 220, H * .56); ov.strokeRect(110, H * .22, W - 220, H * .56);
  const cx = W / 2, cy = H * .5, n = Math.floor(140 * clamp(k * 1.3)); for (let i = 0; i < n; i++) { const th = i * 137.5 * PI / 180, r = 22 * Math.sqrt(i); ov.fillStyle = i % 13 === 0 ? '#8a2a1a' : '#5a3a1a'; ov.beginPath(); ov.arc(cx + Math.cos(th) * r, cy + Math.sin(th) * r, i % 13 === 0 ? 12 : 6, 0, TAU); ov.fill(); }
  ov.restore(); filmFX(.5 * a); }
SH[29] = ({ u, d }) => { SCI(); const half = d * .5;
  FR.ov.push(() => { if (u < half) { drawSunflower(u / half * 1.3, sm(0, .2, u)); txt('GIRASSOL · 137,5°', W / 2, H * .84, { size: 70, color: '#ffc21a' }); }
    else { drawScrollBack(u, (u - half) / (d - half), sm(half, half + .2, u)); txt('O VERSO DO PERGAMINHO', W / 2, H * .17, { size: 62, color: '#ffc21a' }); txt('137,5°', W / 2, H * .84, { size: 90, color: '#ffd86a' }); } }); };
SH[30] = ({ u, d }) => {
  PS({ cartAge: 1, gold: .6 }); dAt([.2, 0, 2.4], null, READY, { eyes: 'squint', brows: 'angry', hurt: 3 }); pAt(PP, null, SPIN_OVER(u * 12), { mouth: 'o', brows: 'up' }); scene.updateMatrixWorld(true);
  BOLA.set(worldOf(prof().rtip).add(new THREE.Vector3(0, .1, 0)), -u * 14, .45); gsAt(handD(), 1, { grow: 1, perfect: 1, cap: 120 }); pcam([PP[0] + .4, 1.7, PP[2] + .8], [.2, 1.1, 2.4], { fov: 44 }); VISION6(1, 1);
  FR.ov.push(() => { if (u > d * .55) txt('COMO ENXERGAR O VENTO', W / 2, H * .8, { size: 60, color: '#cfd8ff', a: sm(d * .55, d * .65, u) }); }); FR.bars = 1;
};

// =====================================================================
// PARTE C — O RELÓGIO DO CORPO E A MORTE DO PROFETA (31 a 36)
// =====================================================================
const PSIT = { ...KNEE1, hy: .45, spine: [-.3, 0, 0], lsh: [-.5, 0, .6], rsh: [-.5, 0, -.6], lhip: [-1.5, 0, .2], rhip: [-1.5, 0, -.2], lkn: [1.6, 0, 0], rkn: [1.5, 0, 0] };
const PW = [2.0, 0, -2.4];
const profV = (stage) => stage === 0 ? CH.profeta : stage === 1 ? CH.profOld1 : CH.profOld2;
function profSit(stage, o = {}, f = {}, hatOn = true) { const P = profV(stage); put(P, 'patio', PW, faceTo(PW, [.2, 0, 2.4]) + 1.35); pose(P, { ...PSIT, ...o }); face(P, { mouth: 'line', ...f }); if (!hatOn && P.hat) P.hat.visible = false; return P; }
function chestMark(P, k = 1, clock = 0) { scene.updateMatrixWorld(true); const c = worldOf(P.spine).add(new THREE.Vector3(.0, .6, .08)); FR.ov.push(() => { const p = scr(c), R = 46; ov.save(); ov.globalAlpha = k; bands(g => goldArm(g, p[0], p[1], 6, 0, 3.2 * PI, -FR.t * 2), 16, k); ov.restore();
  if (clock > 0) { ov.save(); ov.translate(p[0], p[1]); ov.globalAlpha = clock; ov.strokeStyle = '#2a1406'; ov.lineWidth = 12; ov.beginPath(); ov.arc(0, 0, R * 2, 0, TAU); ov.stroke(); ov.strokeStyle = '#ffe080'; ov.lineWidth = 5; ov.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ov.beginPath(); ov.moveTo(Math.cos(a) * R * 1.7, Math.sin(a) * R * 1.7); ov.lineTo(Math.cos(a) * R * 1.95, Math.sin(a) * R * 1.95); ov.stroke(); }
    const sp = FR.t * 40 * clock; ov.lineCap = 'round'; ov.strokeStyle = '#fff6d0'; ov.lineWidth = 8; ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(Math.cos(sp) * R * 1.6, Math.sin(sp) * R * 1.6); ov.stroke(); ov.lineWidth = 11; ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(Math.cos(sp / 12) * R, Math.sin(sp / 12) * R); ov.stroke(); ov.restore(); } }); return c; }
const after = () => { dAt([.2, 0, 2.4], null, { lsh: [-.6, 0, .4], rsh: [-1.0, 0, -.3], rel: [-.6, 0, 0] }, { eyes: 'squint', hurt: 3 }); kAt([-1.2, 0, .4], null, { lsh: [-1.4, 0, .6], spine: [.2, 0, .2], hy: .9 }, { eyes: 'squint', hurt: 2 }); };
SH[31] = ({ u, d }) => { PS({ cartAge: 1 }); after(); const P = profSit(0, {}, { eyes: 'big', mouth: 'o' }); const c = chestMark(P, sm(.1, .6, u)); VCLOSE(c, { dx: -.9, dy: .2, dz: lerp(4.8, 4.2, u / d), fov: 38 }); FR.bars = 1; };
function drawCells(u, d) { ov.save(); ov.fillStyle = '#10241e'; ov.fillRect(0, 0, W, H); const n = Math.min(4, Math.floor(u / (d / 4.5))), cx = W / 2, cy = H * .42, cnt = 1 << n;
  for (let i = 0; i < cnt; i++) { const cols = Math.ceil(Math.sqrt(cnt)), rr = 300 / cols; const x = cx + ((i % cols) - (cols - 1) / 2) * rr * 2.1, y = cy + (Math.floor(i / cols) - (Math.ceil(cnt / cols) - 1) / 2) * rr * 2.1;
    ov.fillStyle = 'rgba(120,220,170,.35)'; ov.strokeStyle = '#8ae8b8'; ov.lineWidth = 5; ov.beginPath(); ov.arc(x, y, rr, 0, TAU); ov.fill(); ov.stroke(); ov.fillStyle = '#3a8a6a'; ov.beginPath(); ov.arc(x, y, rr * .35, 0, TAU); ov.fill(); }
  // telômero: pavio que encurta a cada divisão
  const L = 700 * (1 - n * .2), y = H * .74; ov.fillStyle = '#3a6ab8'; ov.fillRect(W / 2 - 350, y - 26, 700 - L * 0, 52); ov.fillStyle = '#ffc21a'; ov.fillRect(W / 2 + 350 - 140 * (4 - n) / 4 * 1 - 0, y - 26, 0, 52);
  ov.fillStyle = '#ff9a2a'; ov.fillRect(W / 2 - 350, y - 26, 140 * (4 - n) / 4 + 20, 52); ov.fillRect(W / 2 + 350 - (140 * (4 - n) / 4 + 20), y - 26, 140 * (4 - n) / 4 + 20, 52);
  txt('TELÔMERO', W / 2, y + 80, { size: 48, color: '#ff9a2a' }); txt(`DIVISÕES: ${[1, 12, 25, 38, 50][n]}`, W / 2, y - 90, { size: 54, color: '#ffffff' }); ov.restore(); }
SH[32] = ({ u, d }) => { SCI(); FR.ov.push(() => { drawCells(u, d); txt('LIMITE DE HAYFLICK', W / 2, 320, { size: 74, color: '#ffc21a', a: sm(d * .6, d * .7, u) }); if (u < d * .6) txt('O RELÓGIO DA CÉLULA', W / 2, 320, { size: 66, color: '#8ae8b8' }); }); };
SH[33] = ({ u, d }) => { PS({ cartAge: 1 }); after(); const P = profSit(0, {}, { eyes: 'big', mouth: 'o' }); const c = chestMark(P, 1, sm(.2, 1.2, u)); VCLOSE(c, { dx: -.4, dy: .05, dz: 2.9, fov: 32 }); FR.ov.push(() => { if (u > 1.4) txt('ANOS EM SEGUNDOS', W / 2, H * .2, { size: 70, color: '#ffe680', a: sm(1.4, 1.7, u) }); }); FR.bars = 1; };
SH[34] = ({ u, d }) => { PS({ cartAge: 1 }); after(); const seg = d / 3, i = Math.min(2, Math.floor(u / seg)); const stage = i === 0 ? (u < seg * .5 ? 0 : 1) : 2;
  const P = profSit(stage, i === 2 ? { lsh: [-1.3, 0, .2], lel: [-1.0, 0, 0], rsh: [-1.3, 0, -.2], rel: [-1.0, 0, 0] } : {}, { eyes: i === 1 ? 'closed' : 'big', mouth: 'o' }); scene.updateMatrixWorld(true);
  if (i === 2) { const t = worldOf(P.rtip); P.g.position.x += Math.sin(u * 40) * .004; VCLOSE(t, { dx: -.4, dz: 2.6, fov: 32 }); } else { const hd = worldOf(P.head); VCLOSE(hd, { dx: -.5, dy: i ? -.05 : .05, dz: i ? 2.6 : 3.0, fov: 32 }); }
  FR.ov.push(() => { txt(['BRANCO', 'RUGAS', 'TREMOR'][i], W / 2, H * .2, { size: 80, color: '#e8e0d0', a: sm(i * seg, i * seg + .2, u) }); }); FR.grade = mixGrade(FR.grade, GR.grey, .25 * i); FR.bars = 1; };
SH[35] = ({ u, d }) => { PS({ cartAge: 1 }); after(); const P = profSit(2, { head: [.2, 0, .1] }, { eyes: 'closed', mouth: u > .6 ? 'smile' : 'line' }); scene.updateMatrixWorld(true); const hd = worldOf(P.head); VCLOSE(hd, { dx: -.8, dy: -.2, dz: 3.2, fov: 36 }); FR.grade = mixGrade(FR.grade, GR.grey, .4); FR.bars = 1; };
SH[36] = ({ u, d }) => { const s = PS({ cartAge: 1, relics: u > .9 }); after(); const P = profSit(2, { head: [.3, 0, .1], spine: [-.4, 0, .1] }, { eyes: 'closed', mouth: 'smile' }); scene.updateMatrixWorld(true);
  const c = worldOf(P.spine).add(new THREE.Vector3(0, .3, 0)), k = sm(.2, 1.6, u); if (u > .9) P.g.visible = false; pcam([1.2, .9, .6], [PW[0], .6, PW[2]], { fov: 42 });
  FR.ov.push(() => { const p = scr(c); const r = rng(5); ov.save(); for (let i = 0; i < 380; i++) { const sx = (r() - .5) * 260, sy = (r() - .2) * 520, del = r() * .5, kk = clamp((k - del) / .6); if (kk <= 0 && u > .9) continue;
      const x = p[0] + sx + kk * (240 + r() * 500), y = p[1] + sy - kk * (120 + r() * 160) + Math.sin(kk * 8 + i) * 12; ov.globalAlpha = (1 - kk) * .9; ov.fillStyle = ['#b8aa98', '#9a8a78', '#d8ccb8'][i % 3]; ov.beginPath(); ov.arc(x, y, 3 + r() * 5, 0, TAU); ov.fill(); } ov.restore(); });
  FR.grade = mixGrade(FR.grade, GR.grey, .4); FR.bars = 1; };

// =====================================================================
// PARTE D — O PERGAMINHO SUMIU; RASTROS; A VILA NEVADA (37 a 43)
// =====================================================================
const box3 = (() => { const g = group(SETS.bar, [-.4, 1.12, -1.95]); box(.5, .05, .3, toon(0x5a3a22), { parent: g, ol: true, olt: .004 }); [[0, .08, .15], [0, .08, -.15]].forEach(p => box(.5, .16, .02, toon(0x6a4226), { pos: p, parent: g })); [[.25, .08, 0], [-.25, .08, 0]].forEach(p => box(.02, .16, .3, toon(0x6a4226), { pos: p, parent: g })); const lid = group(g, [0, .16, -.15]); box(.5, .02, .3, toon(0x7a5232), { pos: [0, 0, .15], parent: lid, ol: true, olt: .004 }); lid.rotation.x = -1.9;
  const dustT = canvasTex(128, 64, (q, w, h) => { q.fillStyle = 'rgba(170,150,120,.6)'; q.fillRect(0, 0, w, h); q.clearRect(14, 20, w - 28, h - 40); }); plane(.42, .22, basic(0xffffff, { map: dustT, transparent: true }), { pos: [0, .03, 0], parent: g, shadow: false }); return g; })();
SH[37] = ({ u, d }) => { barShow(); FR.grade = { ...GR.warm, vig: .7 }; const run = sm(0, 2.2, u); const kp = [lerp(3.6, -.2, run), 0, lerp(2.6, -1.2, run)];
  kaelAt(kp, run < 1 ? faceTo(kp, [-.4, 0, -1.95]) : PI, run < 1 ? RUN(u) : { lsh: [-1.4, 0, .3], rsh: [-1.4 + Math.sin(u * 9) * .3, 0, -.3], spine: [.5, 0, 0] }, { brows: 'angry', mouth: 'o', hurt: 2 });
  daviAt([3.4, 0, 2.6], faceTo([3.4, 0, 2.6], [-.4, 0, -1.95]), { lsh: [-.6, 0, .4], rsh: [-1.0, 0, -.3] }, { eyes: 'squint', hurt: 3 });
  cam('bar', [1.6, 1.7, 3.4], [-.3, 1.0, -1.4], { fov: 46 }); };
SH[38] = ({ u, d }) => { barShow(); FR.grade = { ...GR.warm, vig: .8 }; kaelAt([.9, 0, -1.0], PI - .6, { lsh: [-.8, 0, .3], rsh: [-.8, 0, -.3], spine: [.4, 0, 0] }, { eyes: 'big', mouth: 'o', hurt: 2 });
  const b = v3(wp('bar', [-.4, 1.2, -1.95])); VCLOSE(b, { dx: .3, dy: .55, dz: 1.7, fov: 40 }); FR.ov.push(() => { if (u > .5) txt('SUMIU', W / 2, H * .24, { size: 150, color: '#ff5a44', scale: backOut((u - .5) / .25), stroke: 12 }); }); zoomPunch(.06 * decay(u, .5, 5)); };
SH[39] = ({ u, d }) => { PS({ cartAge: 1, relics: true, prints: true, cold: u > d * .5 ? sm(d * .5, d, u) : 0 }); FR.grade = mixGrade(FR.grade, GR.cold, sm(0, d, u) * .6);
  kAt([2.6, 0, 1.9], -PI / 2 - .3, { spine: [.6, 0, 0], hy: .6, lkn: [1.2, 0, 0], rkn: [1.2, 0, 0], lhip: [-1.2, 0, 0], rhip: [-1.2, 0, 0] }, { eyes: 'squint', hurt: 2 }); dAt([2.0, 0, 2.4], -PI / 2, { lsh: [-.6, 0, .4] }, { eyes: 'squint', hurt: 3 });
  const k = ease(u / d); cam('patio', [lerp(2.4, 3.4, k), lerp(.7, 1.1, k), lerp(2.9, 2.7, k)], [lerp(5, 12, k), .1, lerp(1.2, -1.5, k)], { fov: 46 });
  FR.ov.push(() => { if (u > d * .6) txt('RUMO À SERRA', W / 2, H * .22, { size: 70, color: '#e8eef8', a: sm(d * .6, d * .7, u) }); }); FR.bars = 1; };
SH[40] = ({ u, d }) => { show('neve'); FR.grade = { ...GR.cold, sat: .9, vig: .55 }; FR.bloom = .6; const k = ease(u / d); cam('neve', [lerp(-2, 2, k), lerp(2.2, 2.8, k), 8], [0, 2, -8], { fov: 48 });
  FR.ov.push(() => { if (u > .6) { txt('NA REAL:', W / 2, 300, { size: 60, color: '#ffffff' }); txt('NEVA NO RS', W / 2, 400, { size: 110, color: '#ffc21a', scale: backOut((u - .6) / .25), stroke: 12 }); } }); };
SH[41] = ({ u, d }) => { SCI(); FR.ov.push(() => { ov.fillStyle = '#e8dcc0'; ov.fillRect(0, 0, W, H); ov.save(); ov.globalAlpha = .15; ov.strokeStyle = '#6a4a2a'; for (let i = 0; i < 40; i++) { ov.beginPath(); ov.moveTo(0, i * 50); ov.bezierCurveTo(W * .3, i * 50 + 30, W * .6, i * 50 - 30, W, i * 50); ov.stroke(); } ov.restore();
  const A = [260, H * .72], B = [800, H * .3], k = sm(.2, d - .6, u); ov.save(); ov.setLineDash([24, 18]); ov.lineDashOffset = -u * 60; ov.strokeStyle = '#8a2a1a'; ov.lineWidth = 10; ov.beginPath(); ov.moveTo(...A); ov.bezierCurveTo(A[0] + 300, A[1] - 100, B[0] - 300, B[1] + 300, lerp(A[0], B[0], k), lerp(A[1], B[1], k)); ov.stroke(); ov.restore();
  [[A, 'BOLICHO'], [B, 'VILA NEVADA']].forEach(([p, s], i) => { circle(p[0], p[1], 34, { fill: i ? '#dfe6ee' : '#8a5a30', stroke: '#2a1a10', w: 6 }); txt(s, p[0], p[1] + (i ? -80 : 90), { size: 50, color: '#2a1a10', stroke: 0 }); });
  ov.save(); ov.fillStyle = '#6a7a8a'; [[640, 560], [720, 520], [860, 600]].forEach(([x, y]) => { ov.beginPath(); ov.moveTo(x - 90, y + 120); ov.lineTo(x, y - 40); ov.lineTo(x + 90, y + 120); ov.fill(); }); ov.restore();
  if (u > .5) txt('15 KM', W / 2 + 60, H * .52, { size: 130, color: '#8a2a1a', stroke: 10, scale: backOut((u - .5) / .25) }); }); };
SH[42] = ({ u, d }) => { PS({ cartAge: 1, relics: true, prints: true, cold: 1, snow: sm(0, 2, u) }); FR.grade = mixGrade(FR.grade, GR.cold, .7);
  const k = u / d, x0 = lerp(3.0, 9.0, k); putH(spirit, 'patio', [x0, 0, lerp(1.4, -.6, k)], -.25, 'walk', u, 1); putH(horse2, 'patio', [x0 - 2.0, 0, lerp(3.0, 1.2, k)], -.25, 'walk', u + .3, 1);
  pcam([lerp(.6, 1.6, k), 1.6, 4.6], [x0 - .6, 1.3, .6], { fov: 48, k: 1.7 }); rideOn(davi(), spirit); rideOn(kael(), horse2); face(davi(), { eyes: 'squint', hurt: 3 }); face(kael(), { eyes: 'squint', hurt: 2 }); FR.bars = 1; };
SH[43] = ({ u, d }) => { show('neve'); FR.grade = { ...GR.cold, sat: .7, vig: .8 }; cam('neve', [0, 3, 10], [0, 3, -6], { fov: 50 }); FR.black = sm(.3, 2.2, u) * .8;
  FR.ov.push(() => { const a = sm(d * .5, d * .62, u); if (a) { ov.save(); ov.translate(W / 2, H * .42); ov.rotate(u * .25); txt('7.', 0, 0, { size: 260, color: '#ffd34a', a, scale: backOut((u - d * .5) / .3), stroke: 14 }); ov.restore(); } }); FR.black = Math.max(FR.black, sm(d - .6, d - .05, u)); };

// =====================================================================
// PÓS DE CENA
// =====================================================================
// ninguém atravessa o chão: depois da pose, sobe o boneco até o pé (ou o corpo deitado) ficar em cima do chão
const BX = new THREE.Box3();
function groundFix(Hm, laid) { if (!Hm?.g.visible || Hm.hiddenLeg?.visible === false) return; Hm.g.updateMatrixWorld(true); let minY = Infinity;
  if (laid) { BX.setFromObject(Hm.g); minY = BX.min.y; } else Hm.shoes.forEach(m => { BX.setFromObject(m); minY = Math.min(minY, BX.min.y); });
  const P0 = SETS[ACT]?.position, rz = P0 ? Hm.g.position.z - P0.z : 0, rx = P0 ? Hm.g.position.x - P0.x : 0; const floor = ACT === 'patio' && rz < -1.25 && Math.abs(rx) < 5.2 ? .125 : .005; if (minY < floor) Hm.g.position.y += floor - minY; }
window.POSTFX = ({ u, d, id }) => {
  (FR.lay || []).forEach(([Hm, r, l]) => layDown(Hm, r, l));
  liveCast(LIVE6);
  const laid = new Set((FR.lay || []).filter(([, r]) => Math.abs(r) > .3).map(([Hm]) => Hm));
  (FR.sq || []).forEach(([Hm, a]) => { if (!Hm?.g.visible) return; Hm.g.scale.x *= 1 - a * .55; Hm.g.scale.y *= 1 + a; });
  LIVE6.forEach(k => groundFix(CH[k], laid.has(CH[k])));
  if (['patio', 'bar'].includes(ACT) && SETS[ACT].visible) LIVE6.forEach(k => contactShadow(k, CH[k], laid.has(CH[k])));
  if (FR.bars) FR.ov.push(() => bars(FR.bars));
};

// ---- reaproveitado pela Parte 7 (import dinâmico) ----
export function setAct(a) { ACT = a; }
export { goldSpin, gsAt, giroLayer, GOLDP, PHI, bands, goldArm, mangaHit, zig, dustBurst, heartbeat, irisMask, sepiaPaper, engravedSpiral, twoShot, faceCam, ballCam, fwdOf,
  seq, seqV, breathe, mixP, upper, GUARD_D, HOLD_D, WIND_D, REL_D, FOLL_D, LWIND_D, LREL_D, CATCH_D, SLIDE_D, RUN_D, RUN, READY, HURT, KNEE1, LIE, THROW, STRIKE,
  DODGE_L, DODGE_R, BLOCK_P, HIT_P, GUARD_P, pulse, sqz, armSmear, contactShadow, groundFix, layDown, lay, daviAt, kaelAt, davi, kael, placeSph, SPH, SPR, sphScreen, handD, scr, BOLA, KST, KR, stoneFly, faceTo, horse2, putH, rideOn, spirit };
