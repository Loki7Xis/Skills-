// O GIRO · Parte 5 — "O Pião Dormindo". Carregado por main.js com ?p=5.
// Novidades: o Profeta (venda, chapéu, poncho, boleadeiras), flashback em sépia, interior do Olho com memórias girando,
// Vale dos Cata-ventos, visão do Profeta (só o que gira, com o futuro), esfera dormindo, o Vulto (vento de pé).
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
const BEAT_T = () => T0[41] + 8.4;   // depois de bater no balcão: roupa rasgada e suja
const davi = () => (FR.t >= BEAT_T() ? CH.daviBeat : CH.davi);
const HURTLV = () => { const t = FR.t; return t < T0[25] + 5.6 ? 0 : t < T0[41] + 2.3 ? 1 : t < T0[42] + 3.1 ? 2 : 3; };
const KHURT = () => (FR.t >= T0[39] + 3.0 ? 2 : FR.t >= T0[24] + 3.2 ? 1 : 0);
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
const cwSet = (set, p) => v3(wp(set, p));

// =====================================================================
// GALPÃO DO FLASHBACK (chão de terra, tábuas, fardos, roda de carroça, cata-vento de brinquedo, pião)
// =====================================================================
{ const s = newSet('galpao', [2100, 0, 0], gradientBg([[0, '#2a1c10'], [1, '#4a3420']]));
  const dirt = canvasTex(512, 512, (g, w) => { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, w, w); const r = rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > .5 ? '60,40,20' : '190,160,120'},${.15 + r() * .2})`; g.beginPath(); g.arc(r() * w, r() * w, 1 + r() * 4, 0, TAU); g.fill(); } }, [4, 4]);
  plane(12, 12, toon(0xffffff, { map: dirt }), { parent: s });
  const wall = toon(0xffffff, { map: woodTex('#7a5a3a', 'rgba(40,20,10,.35)', [3, 1]) });
  box(9, 3.4, .15, wall, { pos: [0, 1.7, -3], parent: s }); box(.15, 3.4, 7, wall, { pos: [-4.2, 1.7, .5], parent: s });
  for (let x = -4; x <= 4; x += 1.2) box(.12, 3.4, .14, toon(0x4a3020), { pos: [x, 1.7, -2.9], parent: s });
  // porta aberta com luz entrando
  box(1.3, 2.4, .05, toon(0xffe8b0, { emissive: 0xffd080, emissiveIntensity: 1.2 }), { pos: [2.2, 1.2, -2.92], parent: s, shadow: false });
  // fardos de feno, roda de carroça encostada, ferramentas
  const hay = toon(0xd8b860); [[-3.2, .3, -2.2], [-2.3, .3, -2.4], [-2.8, .9, -2.3]].forEach(p => box(.9, .6, .6, hay, { pos: p, parent: s, ol: true, olt: .006 }));
  s.wheel = group(s, [-3.9, .75, -.2]); s.wheel.rotation.y = PI / 2; mesh(new THREE.TorusGeometry(.7, .05, 8, 32), toon(0x6a4a2a), { parent: s.wheel, ol: true, olt: .006 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; box(.04, .68, .03, toon(0x7a5a3a), { pos: [Math.cos(a) * .34, Math.sin(a) * .34, 0], rot: [0, 0, a + PI / 2], parent: s.wheel }); }
  cyl(.1, .1, .12, toon(0x4a3020), { rot: [PI / 2, 0, 0], parent: s.wheel });
  // cata-vento de papel num palito
  s.pin = group(s, [1.0, .0, -1.6]); cyl(.015, .015, 1.1, toon(0x8a6a4a), { pos: [0, .55, 0], parent: s.pin }); s.pinR = group(s.pin, [0, 1.1, .03]);
  for (let i = 0; i < 4; i++) { const b = mesh(new THREE.ConeGeometry(.12, .2, 3), toon([0xd84a3a, 0xf0c040, 0x4a8ad8, 0x6ab84a][i]), { pos: [Math.cos(i * PI / 2) * .1, Math.sin(i * PI / 2) * .1, 0], rot: [0, 0, i * PI / 2], parent: s.pinR }); }
  // o pião (madeira com listras) — gira no chão
  const pt = canvasTex(256, 64, (g, w, h) => { ['#b8743a', '#e8c070', '#8a2a22', '#e8c070'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 4, w, h / 4); }); });
  s.top = group(s, [0, 0, .4]); s.topB = mesh(new THREE.LatheGeometry([[0, 0], [.02, .02], [.1, .1], [.13, .16], [.11, .2], [.03, .22], [.02, .3], [0, .3]].map(([x, y]) => new THREE.Vector2(x, y)), 24), toon(0xffffff, { map: pt }), { parent: s.top, ol: true, olt: .006 });
  lights(s, { hemi: [0xffe0b0, 0x4a3020, .6], dir: [0xffd090, .9], dpos: [4, 4, -1], box: 6 });
  s.onShow = (o) => { s.pinR.rotation.z = FR.t * (o.pinRate ?? 2); s.wheel.rotation.z = FR.t * (o.wheelRate ?? 0); const w = o.wob ?? .12; s.topB.rotation.set(Math.sin(FR.t * 3) * w, FR.t * 30, Math.cos(FR.t * 3) * w); };
}

// =====================================================================
// OLHO DO REDEMOINHO (de fora) e INTERIOR com memórias girando
// =====================================================================
{ const s = newSet('eye', [1900, 0, 0], gradientBg([[0, '#3a2a40'], [.5, '#a0583a'], [1, '#e0a060']]));
  const sand = canvasTex(512, 512, (g, w) => { g.fillStyle = '#b08a5a'; g.fillRect(0, 0, w, w); const r = rng(6); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() > .5 ? '90,60,30' : '230,200,150'},.2)`; g.fillRect(r() * w, r() * w, 3, 3); } }, [12, 12]);
  plane(200, 200, toon(0xffffff, { map: sand }), { parent: s });
  [[-30, -60, 20, 18], [25, -70, 26, 22], [0, -100, 40, 30]].forEach(([x, z, rr, hh]) => mesh(new THREE.ConeGeometry(rr, hh, 7), toon(0x8a5a3a), { pos: [x, hh / 2, z], parent: s }));
  s.vortex = makeVortex(1400, 0xd9b07a, .22); s.vortex.position.set(0, 0, -14); s.add(s.vortex);
  s.leaves = makeVortex(260, 0x8a6a3a, .3); s.leaves.position.set(0, 0, -14); s.add(s.leaves);
  s.core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc070, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); s.core.scale.set(6, 16, 1); s.core.position.set(0, 7, -14); s.add(s.core);
  lights(s, { hemi: [0xffc8a0, 0x4a2a20, .6], dir: [0xffa060, .8], dpos: [-10, 6, 10], box: 14 });
  s.onShow = (o) => { s.vortex.update(FR.t, { R: o.R ?? 5, Hh: 18, speed: o.speed ?? 1 }); s.leaves.update(FR.t * 1.2, { R: (o.R ?? 5) * 1.1, Hh: 16, speed: (o.speed ?? 1) * .8 }); s.core.material.opacity = .4 + Math.sin(FR.t * 3) * .1; };
}
const memTex = (draw) => canvasTex(256, 256, (g, w) => { g.fillStyle = 'rgba(240,220,180,.95)'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, TAU); g.fill(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 8; g.stroke(); g.save(); g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 12, 0, TAU); g.clip(); draw(g, w); g.restore(); });
{ const s = newSet('eyeIn', [2200, 0, 0], gradientBg([[0, '#1a1018'], [.5, '#5a3020'], [1, '#2a1810']]));
  s.dust = makeVortex(2600, 0xd9b07a, .09); s.dust.position.set(0, -6, 0); s.add(s.dust);
  s.leaves = makeVortex(400, 0x9a6a3a, .16); s.leaves.position.set(0, -6, 0); s.add(s.leaves);
  // memórias: pião, estrada escura, mãos tateando, roda, a porta de luz
  const M = [memTex((g, w) => { g.fillStyle = '#b8743a'; g.beginPath(); g.moveTo(w / 2, w * .8); g.lineTo(w * .3, w * .45); g.lineTo(w * .7, w * .45); g.closePath(); g.fill(); g.fillRect(w * .47, w * .25, w * .06, w * .2); }),
    memTex((g, w) => { g.fillStyle = '#1a1a24'; g.fillRect(0, 0, w, w); g.fillStyle = '#6a6a60'; g.beginPath(); g.moveTo(w * .4, w * .3); g.lineTo(w * .6, w * .3); g.lineTo(w * .95, w); g.lineTo(w * .05, w); g.closePath(); g.fill(); }),
    memTex((g, w) => { g.fillStyle = '#d8a47e'; [[.35, .55], [.65, .55]].forEach(([x, y]) => { g.beginPath(); g.ellipse(w * x, w * y, w * .12, w * .2, 0, 0, TAU); g.fill(); for (let k = 0; k < 4; k++) g.fillRect(w * (x - .1 + k * .06), w * (y - .38), w * .04, w * .2); }); }),
    memTex((g, w) => { g.strokeStyle = '#6a4a2a'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, w / 2, w * .3, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.cos(a) * w * .3, w / 2 + Math.sin(a) * w * .3); g.stroke(); } }),
    memTex((g, w) => { g.fillStyle = '#2a1c10'; g.fillRect(0, 0, w, w); g.fillStyle = '#ffe8b0'; g.fillRect(w * .35, w * .2, w * .3, w * .6); })];
  s.mems = []; for (let i = 0; i < 10; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: M[i % 5], transparent: true, depthWrite: false })); m.scale.setScalar(.7); s.add(m); s.mems.push(m); }
  s.add(new THREE.HemisphereLight(0xffd0a0, 0x3a2010, 1.2));
  s.onShow = (o) => { s.dust.update(FR.t, { R: 4.5, Hh: 14, speed: 1.4, tight: .6 }); s.leaves.update(FR.t, { R: 4, Hh: 13, speed: 1.1, tight: .6 });
    s.mems.forEach((m, i) => { const a = FR.t * .7 + i / 10 * TAU, r = 2.2 + (i % 3) * .4; m.position.set(Math.cos(a) * r, 1.2 + Math.sin(FR.t + i) * .8 + (i % 4 - 1.5) * .5, Math.sin(a) * r); m.material.opacity = o.memA ?? 1; }); };
}

// =====================================================================
// VALE DOS CATA-VENTOS (pampa, coxilhas, cata-ventos de metal, torre grande, banquinhos, térmica e cuia)
// =====================================================================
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
{ const s = newSet('vale', [2300, 0, 0], gradientBg([[0, '#4a86c8'], [.6, '#9cc8e8'], [1, '#e8f0e0']]));
  const grass = canvasTex(512, 512, (g, w) => { g.fillStyle = '#7a9a4a'; g.fillRect(0, 0, w, w); const r = rng(4); for (let i = 0; i < 1600; i++) { g.strokeStyle = ['#6a8a3a', '#8aaa52', '#5a7a30', '#a8b860'][i % 4]; g.lineWidth = 2; const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y - 8 - r() * 8); g.stroke(); }
    for (let i = 0; i < 50; i++) { g.fillStyle = ['#f6e05a', '#ffffff', '#c890e0'][i % 3]; g.beginPath(); g.arc(r() * w, r() * w, 2.5, 0, TAU); g.fill(); } }, [30, 30]);
  plane(300, 300, toon(0xffffff, { map: grass }), { parent: s });
  [[-40, -90, 60, 8], [30, -110, 70, 11], [-90, -60, 50, 7], [80, -70, 60, 9], [0, -150, 120, 16]].forEach(([x, z, r, h]) => mesh(new THREE.SphereGeometry(1, 24, 12), toon(0x6a8a42), { pos: [x, 0, z], scale: [r, h, r * .6], parent: s, shadow: false }));
  // cata-ventos espalhados (cada um num ritmo) e a torre grande do Profeta
  const R = rng(17); for (let i = 0; i < 26; i++) { const a = -PI * .9 + R() * PI * .8, d = 9 + R() * 40; windmill(s, [Math.cos(a) * d, 0, Math.sin(a) * d - 4], 4 + R() * 3, .8 + R() * .5, .8 + R() * 2.5); }
  s.big = windmill(s, [2.8, 0, -2.2], 7.5, 1.6, 1.4, 20);
  // cerca de arame
  for (let x = -14; x <= 14; x += 2.2) { cyl(.04, .05, 1.1, toon(0x6a5034), { pos: [x, .55, -5.5], parent: s }, 6); } [.45, .8].forEach(y => box(28, .01, .01, basic(0x5a5a5a), { pos: [0, y, -5.5], parent: s, shadow: false }));
  // base da torre: três banquinhos, térmica, cuia com bomba
  [[-1.6, .9], [-.6, 1.3], [1.4, 1.0]].forEach(([x, z]) => { const st = group(s, [x, 0, z]); cyl(.2, .2, .05, toon(0x7a5232), { pos: [0, .45, 0], parent: st, ol: true, olt: .005 }); [0, 2.1, 4.2].forEach(a => cyl(.02, .025, .45, toon(0x4a2c18), { pos: [Math.cos(a) * .13, .22, Math.sin(a) * .13], parent: st })); });
  s.thermo = group(s, [1.85, 0, .7]); cyl(.09, .09, .5, toon(0xc8ccd2), { pos: [0, .25, 0], parent: s.thermo, ol: true, olt: .005 }); cyl(.06, .07, .08, toon(0x2a2a2a), { pos: [0, .54, 0], parent: s.thermo });
  s.cuia = group(s); const cu = mesh(new THREE.SphereGeometry(.07, 16, 10, 0, TAU, 0, PI * .62), toon(0x8a5a2a), { rot: [PI, 0, 0], parent: s.cuia, ol: true, olt: .004 }); mesh(new THREE.CircleGeometry(.055, 16), toon(0x5a8a2a), { pos: [0, .045, 0], rot: [-PI / 2, 0, 0], parent: s.cuia }); cyl(.006, .006, .2, toon(0xd8d8d8), { pos: [.02, .1, 0], rot: [0, 0, -.25], parent: s.cuia });
  // nuvens rápidas
  s.clouds = []; for (let i = 0; i < 14; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffffff, transparent: true, opacity: .75, depthWrite: false })); c.scale.set(30 + R() * 30, 8 + R() * 6, 1); c.ph = R(); c.y = 30 + R() * 20; c.z = -120 - R() * 60; s.add(c); s.clouds.push(c); }
  s.l = lights(s, { hemi: [0xfff4e0, 0x5a7a3a, .75], dir: [0xfff0d0, 1.1], dpos: [-8, 12, 8], box: 10 });
  s.onShow = (o) => { const stop = o.stopAt ?? null, tt = stop != null ? Math.min(FR.t, stop) : FR.t; MILLS.forEach(m => m.rot.rotation.z = m.ph + tt * m.rate * (o.millK ?? 1));
    s.clouds.forEach(c => c.position.set(((c.ph * 300 + FR.t * 6) % 300) - 150, c.y, c.z));
    if (o.cuia) { s.cuia.visible = true; s.cuia.position.copy(o.cuia); s.cuia.rotation.z = o.cuiaRot ?? 0; } else s.cuia.visible = false;
    if (o.dusk) { scene.background = G.duskBg ||= gradientBg([[0, '#1a1838'], [.5, '#8a4a5a'], [1, '#e8905a']]); s.l.h.intensity = .5; s.l.d.intensity = .6; s.l.d.color.set(0xff9a6a); } else { s.l.h.intensity = .75; s.l.d.intensity = 1.1; s.l.d.color.set(0xfff0d0); } };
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
// fachada do bolicho no vale (para os planos de fora)
{ const s = SETS.vale; const h = group(s, [6.5, 0, -1.5]); h.rotation.y = -.5; const wl = toon(0xffffff, { map: woodTex('#9a7448', 'rgba(40,20,10,.3)', [3, 1]) });
  box(5, 2.8, 3.6, wl, { pos: [0, 1.4, 0], parent: h, ol: true, olt: .01 }); const roof = mesh(new THREE.CylinderGeometry(.01, 3.4, 1.4, 4, 1), toon(0x6a3a28), { pos: [0, 3.5, 0], rot: [0, PI / 4, 0], scale: [1.05, 1, .75], parent: h, ol: true, olt: .01 });
  box(1.0, 2.0, .05, toon(0xffe0a0, { emissive: 0xffc070, emissiveIntensity: .8 }), { pos: [.8, 1.0, 1.81], parent: h, shadow: false }); box(1.0, .7, .05, toon(0xffe0a0, { emissive: 0xffc070, emissiveIntensity: .8 }), { pos: [-1.3, 1.6, 1.81], parent: h, shadow: false });
  const sign = canvasTex(512, 128, (g, w, hh) => { g.fillStyle = '#3a2214'; g.fillRect(0, 0, w, hh); g.font = '900 64px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0d8a0'; g.fillText('BOLICHO', w / 2, hh / 2 + 4); });
  paintedPlane(h, 2.2, .55, sign, [0, 2.45, 1.83], { basic: true, alpha: false }); }
// O VULTO: redemoinho de poeira que fica de pé com forma de gente (gigante, sem rosto), no horizonte do vale
const VULTO = (() => { const n = 3200, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const r = rng(88);
  const seed = Array.from({ length: n }, () => { const k = r(); let y, rad; if (k < .12) { y = .86 + r() * .12; rad = .08; } else if (k < .62) { y = .4 + r() * .46; rad = .13 + (y - .4) * .1; } else if (k < .82) { y = .02 + r() * .4; rad = .07; } else { y = .55 + r() * .28; rad = .3 - (y - .55) * .4; } return [r() * TAU, y, rad * (.6 + r() * .5), r()]; });
  const P = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.0, color: 0x4a3028, transparent: true, opacity: .95, depthWrite: false, map: G.glowTex() })); P.frustumCulled = false; scene.add(P); EXTRA.push(P);
  P.update = (t, rise = 1, Hh = 40) => { for (let i = 0; i < n; i++) { const [a, y, rad, c] = seed[i]; const yy = y * rise, ang = a + t * (2 + c * 2); const R2 = rad * Hh * (1 + (1 - rise) * 2);
    pos[i * 3] = Math.cos(ang) * R2; pos[i * 3 + 1] = yy * Hh; pos[i * 3 + 2] = Math.sin(ang) * R2 * .6; } geo.attributes.position.needsUpdate = true; }; return P; })();

// =====================================================================
// UTILITÁRIOS DE CENA
// =====================================================================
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
// =====================================================================
SH[1] = ({ u, d }) => {
  show('galpao', { wob: .1 }); SEPIA(); const k = ease(u / d); put(CH.profBoy, 'galpao', [0, 0, -.05], 0); pose(CH.profBoy, { ...KNEEL, rsh: [-1.1, 0, -.2], rel: [-.6, 0, 0], spine: [.35, 0, 0] }); face(CH.profBoy, { mouth: 'line' });
  cam('galpao', [lerp(1.3, .7, k), lerp(1.0, .9, k), lerp(4.2, 3.2, k)], [0, .75, .7], { fov: 40 });
  FR.ov.push(() => { const c = proj(cwSet('galpao', [0, .2, .4]).toArray()); spiralFX(c[0], c[1], 60, u * 8, .5, { col: ['#cfd8ff', '#8aa0c8'], w: 3 }); });
};
SH[2] = ({ u, d }) => {
  const c = Math.floor(u / d * 3); show('galpao', { wheelRate: c === 1 ? 1.6 : 0, pinRate: c === 0 ? 5 : 2 }); SEPIA();
  if (c === 0) { put(CH.profBoy, 'galpao', [.75, 0, -1.2], PI * .8); pose(CH.profBoy, { rsh: [-1.6, 0, -.3], rel: [-.6, 0, 0] }); cam('galpao', [1.9, 1.0, .6], [.9, .85, -1.4], { fov: 40 }); }
  else if (c === 1) { put(CH.profBoy, 'galpao', [-3.2, 0, .5], -PI / 2 - .3); pose(CH.profBoy, { rsh: [-1.4, 0, -.3], rel: [-.4, 0, 0] }); cam('galpao', [-1.6, 1.0, 2.2], [-3.6, .8, 0], { fov: 42 }); }
  else { put(CH.profBoy, 'galpao', [0, 0, -.05], 0); pose(CH.profBoy, { ...KNEEL, rsh: [-1.1, 0, -.2], rel: [-.6, 0, 0], spine: [.35, 0, 0] }); cam('galpao', [.7, .8, 2.9], [0, .55, .6], { fov: 38 }); }
  face(CH.profBoy, { mouth: c === 2 ? 'smile' : 'line' }); scene.updateMatrixWorld(true);
  FR.ov.push(() => { const h = proj(worldOf(CH.profBoy.rtip).toArray()); sparkBurst(h[0], h[1], 70, 14, .7, ['#e8f0ff', '#9ab0d8'], 3); });
};
// 3 — Na real: o cérebro de quem nasce cego usa a área da visão para tato e som
SH[3] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.brain] }); s.cereb.visible = false; FR.grade = GR.sci; FR.bloom = .8; FR.dust = false; const k = ease(u / d);
  s.brain.rotation.y = lerp(1.1, 1.3, k); cam('science', [lerp(.6, .2, k), .5, lerp(5.2, 4.4, k)], [0, 0, 0], { fov: 38 });
  FR.ov.push(() => { s.brain.updateMatrixWorld(true); const vc = proj(s.brain.localToWorld(new THREE.Vector3(-.85, .1, 0)).toArray()), pulse = .6 + .4 * Math.sin(u * 7); const on = sm(1.6, 2.2, u);
    ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(vc[0], vc[1], 10, vc[0], vc[1], 230); g.addColorStop(0, `rgba(255,200,80,${.7 * on * pulse})`); g.addColorStop(1, 'rgba(255,200,80,0)'); ov.fillStyle = g; ov.fillRect(vc[0] - 230, vc[1] - 230, 460, 460); ov.restore();
    if (on) txt('ÁREA DA VISÃO', vc[0], vc[1] - 250, { size: 50, color: '#ffc21a', a: on });
    const hx = W * .2, hy = H * .72, ex = W * .8, ey = H * .72; const a2 = sm(3.4, 3.9, u), a3 = sm(4.8, 5.3, u);
    if (a2) { txt('✋ TATO', hx, hy, { size: 64, color: '#ffffff', a: a2 }); arrow(hx + 40, hy - 60, vc[0] - 60, vc[1] + 80, { color: '#ffc21a', w: 8 }); }
    if (a3) { txt('👂 SOM', ex, ey, { size: 64, color: '#ffffff', a: a3 }); arrow(ex - 40, ey - 60, vc[0] + 60, vc[1] + 80, { color: '#ffc21a', w: 8 }); }
    if (u > d - 1.8) txt('O CÉREBRO SE ADAPTA', W / 2, 300, { size: 70, color: '#ffc21a', scale: backOut((u - d + 1.8) / .25) }); });
};
// 4 — o moço na beira da estrada, de rosto para o sol
SH[4] = ({ u, d }) => {
  show('road'); SEPIA(); const k = ease(u / d); put(CH.profYoung, 'road', [2.2, 0, -3], -.3); pose(CH.profYoung, { ...SIT, head: [.25, 0, 0], lsh: [-.3, 0, .3], rsh: [-.3, 0, -.3] }); face(CH.profYoung, { mouth: 'line' });
  cam('road', [lerp(3.6, 3.2, k), 1.0, lerp(1.0, .2, k)], [2.2, 1.1, -3], { fov: 40 }); FR.ov.unshift(() => godRays(.6));
};
// 5 — o homem de capuz estende a mão; no horizonte, uma espiral de poeira
const ROADEYE = makeVortex(1200, 0xc8a070, .5); SETS.road.add(ROADEYE); ROADEYE.position.set(-6, 0, -70); EXTRA.push(ROADEYE);
SH[5] = ({ u, d }) => {
  show('road'); SEPIA(); const k = ease(u / d); ROADEYE.visible = true; ROADEYE.update(FR.t, { R: 5, Hh: 26, speed: 1 });
  put(CH.profYoung, 'road', [2.2, 0, -3], -.3); pose(CH.profYoung, { ...SIT, head: [.1, -.4, 0], lsh: [-.3, 0, .3], rsh: [-.3, 0, -.3] }); face(CH.profYoung, { mouth: u > d * .6 ? 'o' : 'line' });
  const walk = sm(0, d * .45, u); const hp = [lerp(-1.5, 1.1, walk), 0, lerp(-9, -3.4, walk)]; put(CH.hooded, 'road', hp, faceTo(hp, [2.2, 0, -3])); pose(CH.hooded, walk < 1 ? walkPose(u, .7, .35) : { rsh: [-1.4, 0, -.2], rel: [-.2, 0, 0] }); face(CH.hooded, {});
  cam('road', [lerp(4.6, 4.0, k), 1.3, lerp(2.2, 1.6, k)], [lerp(.4, 1.6, k), 1.4, -4.5], { fov: 44 }); FR.ov.unshift(() => focusLines(W / 2, H * .4, .2 * sm(d * .5, d * .7, u), { color: 'rgba(20,10,5,' }));
};
// 6 — Um Olho do Redemoinho (de baixo)
SH[6] = ({ u, d }) => { show('eye', { R: 5, speed: 1.2 }); SEPIA(); FR.grade = { ...GR_SEPIA, sat: .35 }; cam('eye', [.5, .6, 2], [0, 9, -14], { fov: 54, roll: .08 }); FR.shake = .01; zoomPunch(.06 * decay(u, .1, 4)); };
// 7 — lá dentro tudo gira, até o que tu sente (câmera girando em volta; memórias em volta)
SH[7] = ({ u, d }) => {
  show('eyeIn'); FR.grade = { ...GR_SEPIA, sat: .45, expo: 1.05 }; FR.ov.push(() => filmFX(.5)); FR.dust = false;
  put(CH.profYoung, 'eyeIn', [0, .9 + Math.sin(u * 2) * .08, 0], u * .3); pose(CH.profYoung, { lsh: [-.2, 0, 1.3], rsh: [-.2, 0, -1.3], lhip: [-.3, 0, .1], rkn: [.6, 0, 0], head: [-.25, 0, 0], hy: .95 }); face(CH.profYoung, { mouth: 'o' });
  const a = u * .9; cam('eyeIn', [Math.sin(a) * 4.4, 2.0 + Math.sin(u) * .3, Math.cos(a) * 4.4], [0, 1.9, 0], { fov: 52, roll: Math.sin(u * .8) * .15 });
};
// 8 — ele gira a ferida até virar poder; a marca fica onde a ferida mora (espiral cravando na testa)
SH[8] = ({ u, d }) => {
  show('eyeIn', { memA: .5 }); FR.grade = { ...GR_SEPIA, sat: .5, expo: 1.08 }; FR.ov.push(() => filmFX(.4)); FR.dust = false; const hitT = d * .62, after = u > hitT;
  const Hm = after ? CH.profYoungS : CH.profYoung; put(Hm, 'eyeIn', [0, .9, 0], 0); pose(Hm, { lsh: [-.4, 0, 1.0], rsh: [-.4, 0, -1.0], head: [after ? .3 : -.2, 0, 0], hy: .95 }); face(Hm, { mouth: after ? 'line' : 'o' });
  scene.updateMatrixWorld(true); const hd = worldOf(Hm.head); const C0 = SETS.eyeIn.position; const k = ease(u / d);
  cam('eyeIn', [hd.x - C0.x + .2, hd.y - C0.y + .05, hd.z - C0.z + lerp(3.4, 2.3, k)], [hd.x - C0.x, hd.y - C0.y + .05, hd.z - C0.z], { fov: 34 });
  FR.ov.push(() => { const c = proj(hd.clone().add(new THREE.Vector3(0, .2, 0)).toArray()); const sp = sm(.4, hitT, u);
    if (!after) spiralFX(c[0], c[1], lerp(520, 40, sp), -u * 12, sp, { col: ['#e8f0ff', '#8aa0d8'], w: 8, arms: 3 }); else { spiralWave(c[0], c[1], (u - hitT) / .6, 1 - sm(hitT + .3, hitT + .8, u), { R: 500, rings: 3 }); } });
  if (u > hitT && u < hitT + .08) FR.flash = .9; zoomPunch(.12 * decay(u, hitT, 5)); FR.shake = .03 * decay(u, hitT, 4);
};
// 9 — três dias depois, saindo da poeira; cartela VISTA ADIANTE
SH[9] = ({ u, d }) => {
  show('eye', { R: lerp(5, 3.5, u / d), speed: 1 }); SEPIA(); const out = sm(.2, d * .55, u); put(CH.profYoungS, 'eye', [0, 0, lerp(-13, -6.5, out)], 0); pose(CH.profYoungS, out < 1 ? walkPose(u, .7, .4, { spine: [.3, 0, 0] }) : {}); face(CH.profYoungS, { mouth: 'line' });
  cam('eye', [.5, 1.5, -2.6], [0, 1.6, -8], { fov: 40 });
  FR.ov.push(() => { if (u > d * .55) { const k = easeOut(clamp((u - d * .55) / .3)); ov.save(); ov.translate(W / 2, H * .28); ov.scale(k, k); ov.rotate(-.05); ov.fillStyle = '#1a1a2a'; ov.fillRect(-W * .44, -90, W * .88, 180); ov.strokeStyle = '#cfd8ff'; ov.lineWidth = 8; ov.strokeRect(-W * .44, -90, W * .88, 180);
    ov.font = '900 104px RC'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.fillStyle = '#ffffff'; ov.fillText('VISTA ADIANTE', 0, 0); ov.restore(); } });
};
// 10 — a visão: o mundo cinza; só o que gira aparece, com o rastro do futuro
SH[10] = ({ u, d }) => {
  valeShow(); const k = ease(u / d); cam('vale', [lerp(-4, -2, k), 2.2, 9], [2, 3.2, -6], { fov: 52 }); vision(1); FR.ov.push(() => filmFX(.25));
  FR.ov.push(() => { MILLS.forEach(m => { const c = m.rot.getWorldPosition(new THREE.Vector3()); const p = proj(c.toArray()); if (p[2] > 1 || p[0] < -200 || p[0] > W + 200) return;
      const e = proj(c.clone().add(new THREE.Vector3(1.2, 0, 0)).toArray()); const R2 = Math.max(20, Math.hypot(e[0] - p[0], e[1] - p[1])); const a0 = -(m.ph + FR.t * m.rate);
      ov.save(); ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 6; ov.shadowColor = '#ff4a3a'; ov.shadowBlur = 16; ov.globalAlpha = .9; ov.beginPath(); ov.arc(p[0], p[1], R2, a0, a0 - Math.min(5, m.rate * 1.2), true); ov.stroke(); ov.restore(); }); });
  if (u > d * .55) FR.ov.push(() => { txt('O QUE VAI ACONTECER', W / 2, H * .2, { size: 58, color: '#ff6a50', a: sm(d * .55, d * .65, u) }); if (u > d * .78) txt('O QUE ESTÁ ACONTECENDO: NUNCA', W / 2, H * .26, { size: 46, color: '#cfd8ff', a: sm(d * .78, d * .86, u) }); });
};

// =====================================================================
// PLANOS 11–19: PRESENTE (chimarrão, o mapa, os dois caminhos, a Ordem que recruta, precessão)
// =====================================================================
const seated = (pourK = 0, cuiaOut = false) => { profAt(VP, null, { ...SIT, rsh: [lerp(-.6, -1.2, pourK), 0, -.3], rel: [-.8, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'smile' });
  daviAt(VD, null, { ...SIT, lsh: [-.6, 0, .3], rsh: [-.6, 0, -.3] }, { brows: 'neutral', eyes: 'dot' }); kaelAt(VK, null, { ...SIT, ...TIED }, { mouth: 'line' }); };
SH[11] = ({ u, d }) => {
  const pre = PRE(11); barShow(); seated(sm(pre + .5, pre + 1.5, u) * (1 - sm(d - 1.5, d - .8, u))); scene.updateMatrixWorld(true);
  const lh = worldOf(prof().ltip); SETS[ACT].onShow({ cuia: lh.clone().sub(SETS[ACT].position).add(new THREE.Vector3(0, .06, 0)) });
  const k = ease(u / d); VSIDE({ x: lerp(.2, -.1, k), z: lerp(8.4, 7.6, k), lx: -.1 });
  if (u < pre) { FR.flash = 1 - u / pre * .9; }    // corte seco: a cor volta de uma vez
};
// 12 — o mapa no verso do pergaminho: Olhos ligados pela espiral do girassol (137,5°)
SH[12] = ({ u, d }) => {
  barShow(); VSIDE(); FR.ov.push(() => { ov.save(); ov.fillStyle = '#e8d8b0'; ov.fillRect(60, 260, W - 120, H - 640); ov.strokeStyle = '#6a4a2a'; ov.lineWidth = 10; ov.strokeRect(60, 260, W - 120, H - 640);
    const cx = W / 2, cy = 260 + (H - 640) / 2, n = Math.floor(sm(0, d * .8, u) * 40); for (let i = 1; i <= n; i++) { const a = i * 137.5 * PI / 180, r = 28 * Math.sqrt(i); circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 8 === 0 ? 16 : 7, { fill: i % 8 === 0 ? '#8a2a22' : '#6a4a2a' }); }
    ov.strokeStyle = '#8a2a22'; ov.lineWidth = 5; ov.setLineDash([14, 10]); ov.beginPath(); for (let i = 8; i <= n; i += 8) { const a = i * 137.5 * PI / 180, r = 28 * Math.sqrt(i); i === 8 ? ov.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ov.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ov.stroke(); ov.setLineDash([]);
    txt('137,5°', cx, 360, { size: 64, color: '#6a4a2a', stroke: 0 }); if (n >= 32) txt('OLHOS DO REDEMOINHO', cx, H - 470, { size: 48, color: '#8a2a22', stroke: 0 }); ov.restore(); });
};
// 13 — "E tu, guri? Tu não passou por Olho nenhum." (o Profeta "olha" pela venda)
SH[13] = ({ u, d }) => { barShow(); seated(0); scene.updateMatrixWorld(true); VCLOSE(worldOf(prof().head), { dx: -.5, dz: 1.6, fov: 30, lx: -.08 }); zoomPunch(.08 * decay(u, .15, 5)); };
// 14 — "Tu ganhou o giro com a mão… o nosso cobra" (cicatriz → mão do Davi)
SH[14] = ({ u, d }) => {
  barShow(); seated(0); scene.updateMatrixWorld(true); const half = u > d * .5;
  if (!half) { VCLOSE(worldOf(prof().head).add(new THREE.Vector3(0, .16, 0)), { dx: -.3, dz: .9, fov: 26 }); FR.grade = { ...FR.grade, sat: .7, tint: [.9, .95, 1.08] }; }
  else { const h = worldOf(davi().rtip); placeSph(0, h.clone().add(new THREE.Vector3(0, .06, 0)), u * 20, 1, .8); VCLOSE(h, { dx: .25, dy: .1, dz: .9, fov: 30 }); FR.ov.push(() => { const c = proj(h.toArray()); spiralFX(c[0], c[1], 110, -u * 8, .8, { w: 5 }); }); }
};
// 15 — flash: a mesma silhueta de capuz ao lado do Ramiro jovem, na beira de outro Olho
SH[15] = ({ u, d }) => {
  show('eye', { R: 4, speed: .8 }); SEPIA(); FR.grade = { ...GR_SEPIA, sat: .3 }; const k = ease(u / d);
  put(CH.ramiroYoung, 'eye', [-.5, 0, -6], .3); pose(CH.ramiroYoung, { spine: [.2, 0, 0], head: [.2, 0, 0], lsh: [-.3, 0, .3], rsh: [-.3, 0, -.3] }); face(CH.ramiroYoung, { eyes: 'squint', brows: 'sad', mouth: 'line' });
  put(CH.hooded, 'eye', [.6, 0, -6.2], -.4); pose(CH.hooded, { rsh: [-1.2, 0, -.6], rel: [-.3, 0, 0] }); face(CH.hooded, {});
  cam('eye', [lerp(1.2, .6, k), 1.4, lerp(-1.5, -2.4, k)], [0, 1.4, -9], { fov: 42 });
  FR.ov.push(() => { txt('RAMIRO', W * .3, H * .2, { size: 50, color: '#ffe8c0', a: sm(.4, .8, u) }); });
};
// 16 — de volta: o Profeta sorri e se levanta
SH[16] = ({ u, d }) => {
  barShow(); const up = sm(d * .3, d * .8, u); profAt(VP, null, up < 1 ? { ...SIT, hy: lerp(.62, .9, up), lkn: [1.5 * (1 - up), 0, 0], rkn: [1.5 * (1 - up), 0, 0], lhip: [-1.5 * (1 - up), 0, .15], rhip: [-1.5 * (1 - up), 0, -.15] } : {}, { mouth: 'smile' });
  daviAt(VD, null, SIT, { eyes: 'dot' }); kaelAt(VK, null, { ...SIT, ...TIED }); VSIDE({ x: .3, lx: .3 });
};
// 17–19 — Na real: precessão (pião inclinado; o eixo desenha um círculo; até a Terra)
const EARTH = (() => { const g = group(SETS.science, [120, 0, 0]); const tx = canvasTex(512, 256, (q, w, h) => { q.fillStyle = '#2a6ab8'; q.fillRect(0, 0, w, h); const r = rng(3); q.fillStyle = '#5a9a4a'; for (let i = 0; i < 26; i++) { q.beginPath(); q.ellipse(r() * w, h * (.2 + r() * .6), 20 + r() * 60, 10 + r() * 30, r(), 0, TAU); q.fill(); } q.fillStyle = '#f4f8ff'; q.fillRect(0, 0, w, 16); q.fillRect(0, h - 16, w, 16); });
  g.tilt = group(g); g.tilt.rotation.z = .41; g.ball = mesh(new THREE.SphereGeometry(1, 40, 24), toon(0xffffff, { map: tx }), { parent: g.tilt, ol: true, olt: .02 }); mesh(new THREE.CylinderGeometry(.02, .02, 3.2, 8), glowMat(0xffffff, { opacity: .9 }), { parent: g.tilt, shadow: false });
  SETS.science.sub.push(g); return g; })();
function precess(s, u, wob = .35, rate = 1.2) { const a = u * rate; s.topBody.rotation.set(0, 0, 0); s.topBody.rotation.order = 'YXZ'; const tilt = new THREE.Euler(Math.cos(a) * wob, 0, Math.sin(a) * wob); s.topBody.rotation.set(tilt.x, u * 40, tilt.z); s.axis.rotation.set(tilt.x, 0, tilt.z); return a; }
SH[17] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.top] }); FR.grade = GR.sci; precess(s, u); s.poker.visible = false; cam('science', [22.2, 2.6, 3.4], [20, 1.2, 0], { fov: 40 });
  FR.ov.push(() => { const top = proj(wp('science', [20, 2.2, 0])); ov.save(); ov.strokeStyle = '#ffc21a'; ov.lineWidth = 6; ov.setLineDash([12, 10]); ov.beginPath(); ov.ellipse(top[0], top[1], 150, 55, 0, 0, TAU); ov.stroke(); ov.restore();
    if (u > 1.4) txt('PRECESSÃO', W / 2, 330, { size: 96, color: '#ffc21a', scale: backOut((u - 1.4) / .25) }); });
};
SH[18] = ({ u, d }) => {
  const half = d * .5;
  if (u < half) { const s = show('science', { sub: [SETS.science.top] }); FR.grade = GR.sci; precess(s, u); s.poker.visible = false; cam('science', [22.6, 1.5, 3.0], [20, 1.1, 0], { fov: 40 });
    FR.ov.push(() => { const c = proj(wp('science', [20, 1.9, 0])); arrow(c[0] + 180, c[1] - 120, c[0] + 180, c[1] + 160, { color: '#ff6a4a', w: 12 }); txt('GRAVIDADE', c[0] + 180, c[1] - 170, { size: 46, color: '#ff8a6a' });
      const g = proj(wp('science', [20, 2.25, 0])); ov.save(); ov.strokeStyle = '#ffc21a'; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(g[0], g[1], 150, 50, 0, 0, TAU); ov.stroke(); ov.restore(); txt('O EIXO RODA', g[0], g[1] - 90, { size: 46, color: '#ffc21a' }); }); }
  else { const s = show('science', { sub: [EARTH] }); FR.grade = GR.sci; FR.bloom = .8; const v = u - half; EARTH.ball.rotation.y = v * 2; EARTH.rotation.y = -v * .25;
    cam('science', [120, .4, 4.6], [120, 0, 0], { fov: 42 }); FR.ov.push(() => { const t = proj(wp('science', [120, 1.9, 0])); ov.save(); ov.strokeStyle = '#bfe8ff'; ov.lineWidth = 5; ov.setLineDash([12, 10]); ov.beginPath(); ov.ellipse(t[0], t[1] - 20, 170, 46, 0, 0, TAU); ov.stroke(); ov.restore();
      if (v > .6) txt('26.000 ANOS', W / 2, H * .2, { size: 84, color: '#ffc21a', scale: backOut((v - .6) / .25) }); }); }
};
SH[19] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.top] }); FR.grade = GR.sci; precess(s, u, .35); s.poker.visible = false; cam('science', [22.2, 2.6, 3.4], [20, 1.2, 0], { fov: 40 });
  FR.ov.push(() => { const top = proj(wp('science', [20, 2.2, 0])); const k = sm(.6, 1.6, u); ov.save(); ov.strokeStyle = '#ffc21a'; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(top[0], top[1], 150, 55, 0, 0, TAU * (1 - k * .6)); ov.stroke(); ov.restore();
    if (k > .3) arrow(top[0], top[1] + 55, top[0] + 260 * k, top[1] - 120 * k, { color: '#ff4a3a', w: 12, glow: 14 }); if (u > 1.8) txt('ONDE O PIÃO VAI ESTAR', W / 2, 330, { size: 60, color: '#ff6a50' }); });
};

// =====================================================================
// A LUTA (20–33): Davi e Kael à esquerda, Profeta à direita; dourado = Davi, vermelho = Kael, cinza-azulado = Profeta
// =====================================================================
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
// 20 — o Kael arrebenta a corda, gira as pedras na palma e arremessa
SH[20] = ({ u, d }) => {
  barShow(); const rip = sm(.15, .5, u), up = sm(.5, 1.1, u), ant = sm(1.2, 1.9, u), thr = sm(1.95, 2.1, u);
  const kp = [lerp(VK[0], VKF[0], up), 0, lerp(VK[2], VKF[2], up)]; kaelAt(kp, null, up < 1 ? { ...SIT, hy: lerp(.62, .9, up), ...(rip < 1 ? TIED : { lsh: [-.5, 0, .9], rsh: [-.5, 0, -.9] }) } : u < 1.95 ? { ...THROW(-.35 * ant, 0), lsh: [-.6, 0, .3] } : THROW(thr, 0), { eyes: 'squint', mouth: 'line' });
  profAt(VPF, null, { lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'smile' }); daviAt(VDF, null, { lsh: [-.6, 0, .3], rsh: [-.6, 0, -.3] }, { eyes: 'big', mouth: 'o' });
  scene.updateMatrixWorld(true); SETS[ACT].onShow({ cuia: worldOf(prof().ltip).sub(SETS[ACT].position).add(new THREE.Vector3(0, .06, 0)) });
  const h = worldOf(kael().rtip); if (u < 2.1) { const s = KST[0]; s.visible = up >= 1; s.position.copy(h).add(new THREE.Vector3(0, .05, 0)); s.rotation.y = u * 30; } else stoneFly(0, h, worldOf(prof().head).add(new THREE.Vector3(-.05, .05, .3)), (u - 2.1) / .9, .1, .02);
  VSIDE({ x: .15, lx: .15, z: 8.8 }); FR.ov.push(() => { if (rip > 0 && rip < 1) onoma('CRÉC!', W * .25, H * .4, FR.t - u + .4, { size: 110, c1: '#ffffff', c2: '#c9965e' }); if (ant > 0 && u < 2.1) { const c = proj(h.toArray()); spiralFX(c[0], c[1], 70, -u * 14, ant, { col: RED, w: 4 }); } });
};
// 21 — um passo pro lado, e outro, e outro (cuia na mão, sem derramar); congela no quase-acerto
SH[21] = ({ u: u0, d }) => {
  const PASS = [.4, 1.7, 2.9]; const u = hitStop(u0, PASS, .13); barShow();
  const steps = PASS.map((p, i) => sm(p - .3, p, u)); const off = steps[0] * .35 - steps[1] * .7 + steps[2] * .6; const pp = [VPF[0], 0, VPF[2] + off];
  profAt(pp, null, { lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0], spine: [0, 0, Math.sin(u * 3) * .05] }, { mouth: 'smile' });
  const thrT = [1.05, 2.25]; const ki = thrT.filter(t => u >= t - .4).length; const ant = ki ? sm(thrT[ki - 1] - .4, thrT[ki - 1] - .1, u) : 0, thr = ki ? sm(thrT[ki - 1] - .1, thrT[ki - 1] + .05, u) : 1;
  kaelAt(VKF, null, ki && u < thrT[ki - 1] + .3 ? (u < thrT[ki - 1] - .1 ? THROW(-.35 * ant, 0) : THROW(thr, 0)) : { lsh: [-.6, 0, .3], rsh: [-.9, 0, -.3] }, { eyes: 'squint', mouth: u > 3.5 ? 'o' : 'line' });
  daviAt(VDF, null, {}, { eyes: 'big' }); scene.updateMatrixWorld(true); SETS[ACT].onShow({ cuia: worldOf(prof().ltip).sub(SETS[ACT].position).add(new THREE.Vector3(0, .06, 0)) });
  const head = worldOf(prof().head), far = V([4.35, 1.75, 1.0]);
  const flights = [[0, -.5, PASS[0]], [1, thrT[0], PASS[1]], [2, thrT[1], PASS[2]]];
  flights.forEach(([i, t0, tp]) => { if (u < t0) return; const q = (u - t0) / ((tp - t0) * 2.2); const a = i === 0 ? worldOf(kael().rtip) : worldOf(kael().rtip); if (q < 1) stoneFly(i, i === 0 ? V([-1.2, 1.4, 1.0]) : a, far.clone().add(new THREE.Vector3(0, i * .2, 0)), i === 0 ? .45 + q * .55 : q, .1, .03); });
  [[PASS[0] + .55], [PASS[1] + .7], [PASS[2] + .7]].forEach(([t]) => { if (u > t && u < t + 1.2) barShards([4.3, 1.75, 1.0], u - t, 30); });
  if (u > 3.3) { const sip = sm(3.6, 4.2, u) * (1 - sm(5.2, 5.8, u)); pose(prof(), { lsh: [lerp(-1.0, -2.0, sip), 0, .3], lel: [lerp(-1.2, -2.2, sip), 0, 0] }); }
  VSIDE({ x: .2, lx: .2, z: 8.8 }); FR.ov.push(() => { PASS.forEach((p, i) => { if (u0 > p && u0 < p + .5) txt(i === 0 ? 'UM PASSO' : i === 1 ? 'OUTRO' : 'OUTRO', W * .72, H * .2, { size: 54, color: '#cfd8ff', a: 1 - (u0 - p) / .5 }); }); });
};
// 22 — a mão do Kael treme (close) → visão do Profeta: rastros tortos, fáceis de ler
SH[22] = ({ u, d }) => {
  barShow(); const half = u > d * .45; kaelAt(VKF, null, { rsh: [-1.3, 0, -.3], rel: [-.9, 0, 0] }, { eyes: 'squint' }); profAt(VPF, null, { lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'smile' }); daviAt(VDF, null, {}, { eyes: 'dot' });
  scene.updateMatrixWorld(true); const h = worldOf(kael().rtip).add(new THREE.Vector3(tremor(u, .02, 1), .06 + tremor(u, .02, 2), 0)); const s = KST[0]; s.visible = true; s.position.copy(h); s.rotation.y = u * 25;
  if (!half) { VCLOSE(h, { dx: .25, dy: .08, dz: .8, fov: 30 }); FR.shake = .012; }
  else { VSIDE({ x: -.2, lx: -.2 }); vision(sm(d * .45, d * .55, u)); FR.visTint = true;
    FR.ov.push(() => { for (let i = 0; i < 3; i++) { const a = h.clone(), b = worldOf(prof().head).add(new THREE.Vector3(.2 * i - .2, .3 * i - .2, .3)); const B = bez(a, a.clone().lerp(b, .5).add(new THREE.Vector3(0, .4 + i * .2, 0)), b);
      futureTrail((t) => B(t).add(new THREE.Vector3(Math.sin(t * 25 + i) * .12, Math.cos(t * 19 + i) * .12, 0)), 0, .95, 1, '#ff4a3a', 7); } txt('LIVRO ABERTO', W / 2, H * .2, { size: 60, color: '#ff6a50', a: sm(d * .6, d * .7, u) }); }); }
};
// 23 — as boleadeiras: girando acima da cabeça, com a mão (de baixo)
SH[23] = ({ u, d }) => {
  barShow(); const spin = sm(.6, 1.2, u); profAt(VPF, null, spin > 0 ? SPIN_OVER(u * 10) : { rsh: [-.8, 0, -.3], rel: [-1.0, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'line' });
  kaelAt(VKF, null, {}, {}); daviAt(VDF, null, {}, {}); scene.updateMatrixWorld(true); const h = worldOf(prof().rtip);
  if (spin > 0) BOLA.set(h.clone().add(new THREE.Vector3(0, .08, 0)), -u * 14, .2 + .3 * spin); else BOLA.set(worldOf(prof().spine).add(new THREE.Vector3(-.15, -.35, .05)), 0, .08, new THREE.Vector3(0, 0, 1));
  cam(ACT, [VPF[0] - 1.2, .45, VPF[2] + 2.6], [VPF[0], 2.0, VPF[2]], { fov: 46, roll: .06 });
  FR.ov.push(() => { if (spin > 0) { const c = proj(h.toArray()); spiralFX(c[0], c[1] - 40, 220, -u * 12, spin * .8, { col: ['#cfd8ff', '#6a8ac8'], w: 6 }); } if (u > d * .55) txt('BOLEADEIRAS', W / 2, H * .2, { size: 74, color: '#cfd8ff', scale: backOut((u - d * .55) / .25) }); });
};
// 24 — joga onde tu VAI estar: as boleadeiras caem num ponto vazio; o Kael desvia e pisa exatamente ali
SH[24] = ({ u: u0, d }) => {
  const REL = .5, C = 3.2; const u = hitStop(u0, [C], .13); barShow(); const spot = V([VKF[0] - .7, .25, VKF[2] + .2]);
  const step = sm(2.4, C, u); const kp = [lerp(VKF[0], VKF[0] - .7, step), 0, lerp(VKF[2], VKF[2] + .2, step)]; const fall = sm(C + .25, C + .9, u);
  kaelAt(kp, null, u < C ? (u > 2.0 ? { ...THROW(-.3, 0), spine: [0, 0, .25] } : { lsh: [-.6, 0, .3], rsh: [-.9, 0, -.3] }) : fall < 1 ? HURT : { hy: .35, spine: [-.9, 0, .4], lhip: [-1.4, 0, .3], rhip: [-1.3, 0, -.3], lsh: [-.6, 0, .8], rsh: [-.6, 0, -.8] }, u > C ? { eyes: 'closed', mouth: 'o' } : { eyes: 'squint', mouth: u > 1.2 ? 'smile' : 'line' });
  profAt(VPF, null, u < REL ? SPIN_OVER(u * 10) : u < REL + .4 ? STRIKE : { rsh: [-.6, 0, -.3], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'smile' }); daviAt(VDF, null, {}, { eyes: 'big', mouth: 'o' });
  scene.updateMatrixWorld(true); const h = worldOf(prof().rtip); const legs = worldOf(kael().g).add(new THREE.Vector3(0, .3, 0));
  if (u < REL) BOLA.set(h.clone().add(new THREE.Vector3(0, .08, 0)), -u * 14, .5);
  else if (u < 1.6) { const q = (u - REL) / 1.1; const B = bez(h, h.clone().lerp(spot, .5).add(new THREE.Vector3(0, 1.0, 0)), spot); const c = B(q); BOLA.set(c, -u * 16, .5, new THREE.Vector3(.2, 1, .3).normalize()); const pts = []; for (let j = 0; j <= 10; j++) pts.push(B(Math.max(0, q - .2 + .02 * j))); BR.set(pts, 1); }
  else if (u < C) BOLA.set(spot, -u * 2, .45 - (u - 1.6) * .05, new THREE.Vector3(0, 1, 0));   // girando devagar no chão, esperando
  else { const w = sm(C, C + .4, u); BOLA.set(legs.lerp(spot, 0), -u * 30, lerp(.4, .1, w)); }
  if (u0 >= C && u0 < C + .3) { VCLOSE(legs, { dx: .3, dy: .3, dz: 2.6, fov: 40 }); speedBg(1 - sm(C + .2, C + .3, u0), 'blue', 3.6); } else VSIDE({ x: 0, lx: .05, z: 9.0 });
  FR.ov.push(() => { if (u > 1.6 && u < 2.6) txt('ERROU?', W * .3, H * .22, { size: 64, color: '#ffffff', a: sm(1.6, 1.8, u) }); onoma('ZÁS!', W * .32, H * .45, FR.t - u0 + C + .13, { size: 170, rot: -.1, c1: '#e0e8ff', c2: '#4a6a9a', dur: .9 });
    if (u > C + 1.4 && u < C + 3.5) txt('#@$%!', W * .2, H * .32, { size: 60, color: '#ff6a50', a: sm(C + 1.4, C + 1.6, u) }); });
  impact(u0, C, [.8, .85, 1], .04); inkFrame(u0, C + .04, .07); FR.shake = .05 * decay(u0, C + .13, 6);
};
// 25 — o Davi tenta: painéis (mão / pés do Profeta já se mexendo / a esfera no vazio) → por cima do chapéu → ricochete na pá → boleadeira baixa → o Davi cai → "MAIS UM?"
const PANEL5 = [[[40, 150], [1040, 150], [1040, 640], [40, 700]], [[40, 745], [1040, 685], [1040, 1000], [40, 1040]], [[40, 1085], [1040, 1045], [1040, 1780], [40, 1780]]];
SH[25] = ({ u: u0, d }) => {
  const C = 5.6; const u = hitStop(u0, [C], .13); barShow(); const PT = [.8, 1.6, 2.4];
  const fall = sm(C + .05, C + .5, u); const pDodge = [sm(.9, 1.1, u) * (1 - sm(1.5, 1.8, u)), sm(2.7, 2.95, u) * (1 - sm(3.3, 3.6, u)), sm(4.0, 4.2, u) * (1 - sm(4.6, 4.9, u))];
  const pp = [VPF[0], 0, VPF[2] + pDodge[0] * .45 - pDodge[2] * .4];
  profAt(pp, null, u > 4.9 && u < 5.3 ? SPIN_OVER(u * 12) : u > 5.3 && u < 5.8 ? { ...STRIKE, rsh: [-.6, 0, -.1] } : u > 6.4 ? { rsh: [-1.4, 0, -.3], rel: [-.4, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] } : { lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0], spine: [pDodge[2] * .4, 0, pDodge[0] * .3], head: [pDodge[1] * .4, 0, 0] }, { mouth: 'smile' });
  const thrT = [.45, 2.6, 3.8]; const ti = thrT.filter(t => u >= t - .3).length; const ant = ti ? sm(thrT[ti - 1] - .3, thrT[ti - 1], u) : 0;
  daviAt([VDF[0], 0, VDF[2]], null, u > C ? (fall < 1 ? HURT : { ...SIT, hy: .35, lsh: [-.4, 0, .8], rsh: [-.4, 0, -.8] }) : ti && u < thrT[ti - 1] + .3 ? (u < thrT[ti - 1] ? THROW(-.35 * ant, ti % 2 ? 0 : 1) : THROW(1, ti % 2 ? 0 : 1)) : { lsh: [-.8, 0, .4], rsh: [-.8, 0, -.4] }, { eyes: 'squint', mouth: u > C ? 'o' : 'line' });
  kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .35, spine: [-.9, 0, .4], lhip: [-1.4, 0, .3], rhip: [-1.3, 0, -.3], lsh: [-.6, 0, .8], rsh: [-.6, 0, -.8] }, { eyes: 'squint', mouth: 'line' });
  scene.updateMatrixWorld(true); const hR = worldOf(davi().rtip), hL = worldOf(davi().ltip), head = worldOf(prof().head);
  BOLA.set(V([VKF[0] - .7, .3, VKF[2] + .2]), u, .1); // a do Kael (ainda enrolada)
  if (u > thrT[0] && u < 2.3) flySph(0, hR, V([8, 1.5, 1.2]), (u - thrT[0]) / 1.6, .2); else if (u <= thrT[0]) placeSph(0, hR, u * 20, 1, .7);
  if (u > thrT[1] && u < 3.6) flySph(1, hL, head.clone().add(new THREE.Vector3(.4, .55, -.3)).add(V([0, 0, 0]).sub(V([0, 0, 0]))), (u - thrT[1]) / .5 * .6, .3);
  const blade = V([2.4 + .72, 2.82, .9]);
  if (u > thrT[2] && u < 4.2) flySph(0, hR, blade, (u - thrT[2]) / .4, .4); else if (u >= 4.2 && u < 5.0) flySph(0, blade, V([-3, 1.4, 1.6]), (u - 4.2) / .8, .2);
  if (u > 5.3 && u < C) { const q = (u - 5.3) / (C - 5.3); BOLA.set(worldOf(prof().rtip).lerp(worldOf(davi().g).add(new THREE.Vector3(0, .15, 0)), q), -u * 20, .45, new THREE.Vector3(0, 1, 0)); }
  else if (u >= C) BOLA.set(worldOf(davi().g).add(new THREE.Vector3(0, .15, 0)), -u * 10, .12);
  // câmeras
  if (u0 < PT[2]) { FR.noPlacar = true; const T = T0[25];
    FR.panels = [{ poly: PANEL5[0], at: u0 > PT[0] ? T + PT[0] - .02 : null }, ...(u0 > PT[0] ? [{ poly: PANEL5[1], at: u0 > PT[1] ? T + PT[1] - .02 : null }] : []), ...(u0 > PT[1] ? [{ poly: PANEL5[2], at: null }] : [])];
    if (u0 < PT[0]) VCLOSE(hR, { dx: -.3, dy: .1, dz: 1.6, fov: 36 }); else if (u0 < PT[1]) cam(ACT, [VPF[0] - .9, .35, VPF[2] + 1.6], [VPF[0], .25, VPF[2]], { fov: 36 }); else VSIDE({ x: .6, lx: .8, z: 6.0 });
  } else if (u0 >= C && u0 < C + .3) { VCLOSE(worldOf(davi().g).add(new THREE.Vector3(0, .5, 0)), { dx: .4, dy: .3, dz: 2.6, fov: 40 }); speedBg(1 - sm(C + .2, C + .3, u0), 'blue', 3.6); }
  else if (u0 > 6.4) cam(ACT, [VDF[0] - .2, .4, VDF[2] + 1.6], [VPF[0] - .4, 1.8, VPF[2]], { fov: 46, roll: -.05 });
  else VSIDE({ x: .2, lx: .3, y: 1.8, z: 9.0 });
  FR.ov.push(() => { onoma('TING!', W * .8, H * .25, FR.t - u + 4.2, { size: 110, rot: .15, c1: '#ffffff', c2: '#ffd34a', dur: .5 }); onoma('ZÁS!', W * .35, H * .5, FR.t - u0 + C + .13, { size: 160, rot: -.1, c1: '#e0e8ff', c2: '#4a6a9a', dur: .8 });
    if (u0 > 6.6) txt('MAIS UM?', W * .62, H * .24, { size: 64, color: '#cfd8ff', scale: backOut((u0 - 6.6) / .25) }); });
  impact(u0, C, [.8, .85, 1], .04); inkFrame(u0, C + .04, .07); FR.shake = .05 * decay(u0, C + .13, 6);
};
// 26 — o Davi lembra (faixa dos olhos + eco do flashback) → a esfera bamboleando na palma
SH[26] = ({ u, d }) => {
  barShow(); const half = u > d * .5; daviAt([VDF[0], 0, VDF[2]], null, { ...SIT, hy: .35, rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] }, { eyes: half ? 'squint' : 'dot', mouth: 'line' });
  profAt(VPF, null, { rsh: [-1.4, 0, -.3], rel: [-.4, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'smile' }); kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .35, spine: [-.9, 0, .4], lhip: [-1.4, 0, .3], rhip: [-1.3, 0, -.3] });
  scene.updateMatrixWorld(true); const h = worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0));
  if (!half) { VCLOSE(worldOf(davi().head).add(new THREE.Vector3(.2, 0, 0)), { dx: .9, dz: 1.6, fov: 34 }); FR.noPlacar = true;
    FR.ov.push(() => { const ey = proj(worldOf(davi().head).toArray())[1] + 60; eyeStrip(sm(0, .3, u), ey, 330); ov.save(); ov.globalAlpha = .55 * sm(.5, 1.0, u); ov.fillStyle = 'rgba(120,90,50,.9)'; ov.fillRect(0, ey + 190, W, 160);
      ov.font = '900 46px RC'; ov.textAlign = 'center'; ov.fillStyle = '#f0e0c0'; ov.fillText('“O QUE ESTÁ ACONTECENDO, NUNCA.”', W / 2, ey + 280); ov.restore(); }); }
  else { const wob = .35; placeSph(0, h, u * 25, 1, .7); SPH[0].ball.rotation.set(Math.sin(u * 4) * wob, u * 25, Math.cos(u * 4) * wob); VCLOSE(h, { dx: .25, dy: .1, dz: .75, fov: 30 });
    FR.ov.push(() => { const c = proj(h.toArray()); ov.save(); ov.strokeStyle = '#ffc21a'; ov.lineWidth = 5; ov.setLineDash([10, 8]); ov.beginPath(); ov.ellipse(c[0], c[1] - 120, 90, 28, 0, 0, TAU); ov.stroke(); ov.restore(); txt('BAMBOLEIO', c[0], c[1] - 190, { size: 50, color: '#ffc21a' }); }); }
};
// 27–28 — Na real: o pião dormindo (gira tão reto e tão rápido que parece parado)
SH[27] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.top] }); FR.grade = GR.sci; precess(s, u, lerp(.3, .015, sm(0, 2, u))); s.topBody.rotation.y = u * 90; s.poker.visible = false; cam('science', [22.0, 1.5, 3.0], [20, 1.1, 0], { fov: 38 });
  FR.ov.push(() => { if (u > 1.6) txt('PIÃO DORMINDO', W / 2, 330, { size: 92, color: '#ffc21a', scale: backOut((u - 1.6) / .25) }); });
};
SH[28] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.top] }); FR.grade = GR.sci; const k = ease(u / d); precess(s, u, lerp(.35, .01, k), lerp(1.2, .4, k)); s.topBody.rotation.y = u * lerp(20, 120, k); s.poker.visible = false; cam('science', [22.2, 2.6, 3.4], [20, 1.2, 0], { fov: 40 });
  FR.ov.push(() => { const top = proj(wp('science', [20, 2.2, 0])); const r = lerp(150, 6, k); ov.save(); ov.strokeStyle = '#ffc21a'; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(top[0], top[1], r, r * .36 + 2, 0, 0, TAU); ov.stroke(); ov.restore();
    const rpm = Math.round(lerp(400, 4000, k) / 100) * 100; txt(`${rpm.toLocaleString('pt-BR')} RPM`, W / 2, H * .68, { size: 70, color: '#ffffff' }); txt(k > .7 ? 'PARECE PARADO' : 'MAIS RÁPIDO = MENOS BAMBOLEIO', W / 2, 330, { size: k > .7 ? 80 : 52, color: '#ffc21a' }); });
};
// 29 — a mão que tremeu a vida inteira → a pedra segura o tremor (raio-X, chamada da Parte 1)
SH[29] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.xh, SETS.science.xstone, SETS.science.xspiral] }); const half = d * .48, calm = sm(half + .4, half + 1.4, u), amp = 1 - calm;
  s.xh.rotation.set(tremor(u, .06 * amp, 1), tremor(u, .05 * amp, 2), tremor(u, .06 * amp, 3)); s.xh.curl(.3);
  const on = sm(half, half + .4, u); s.xstone.visible = s.xspiral.visible = on > 0; s.xstone.scale.setScalar(on); s.xstone.ball.rotation.y = u * 30; s.xspiral.set(on, u * 15);
  cam('science', [40, 2.1, 1.6], [40, .1, -.05], { fov: 40 }); FR.grade = u < half ? GR_SEPIA : GR.sci; FR.bloom = .65; if (u < half) FR.ov.push(() => filmFX(.7));
  if (u > half + 1.2) FR.ov.push(() => txt('A PEDRA SEGURA O TREMOR', W / 2, 330, { size: 58, color: '#ffc21a', a: sm(half + 1.2, half + 1.5, u) }));
};
// 30 — o Davi girou a esfera até ela dormir (os sulcos ficam imóveis; anel dourado fino) → de pé
SH[30] = ({ u, d }) => {
  barShow(); const sleep = sm(.3, 2.6, u), up = sm(d - 2.4, d - 1.2, u); const close = u < d - 2.6;
  daviAt([VDF[0], 0, VDF[2]], null, up > 0 ? { hy: lerp(.35, .9, up), lhip: [-1.5 * (1 - up), 0, .15], rhip: [-1.5 * (1 - up), 0, -.15], lkn: [1.5 * (1 - up), 0, 0], rkn: [1.5 * (1 - up), 0, 0], rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] } : { ...SIT, hy: .35, rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] }, { eyes: 'squint', brows: 'angry', mouth: 'line' });
  profAt(VPF, null, { rsh: [-1.4, 0, -.3], rel: [-.4, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'line', brows: up > .5 ? 'angry' : 'neutral' }); kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .35, spine: [-.9, 0, .4], lhip: [-1.4, 0, .3], rhip: [-1.3, 0, -.3] });
  scene.updateMatrixWorld(true); const h = worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)); const wob = .35 * (1 - sleep); placeSph(0, h, 0, 1, .7 + sleep * .3);
  SPH[0].ball.rotation.set(Math.sin(u * 4) * wob, sleep > .95 ? 1.0 : u * lerp(25, 140, sleep), Math.cos(u * 4) * wob);
  if (close) VCLOSE(h, { dx: .25, dy: .1, dz: .75, fov: 30 }); else cam(ACT, [VDF[0] - .3, 1.1, VDF[2] + 2.6], [VDF[0] + .3, 1.2, VDF[2]], { fov: 42 });
  FR.ov.push(() => { const c = proj(h.toArray()); if (sleep > .6) { ov.save(); ov.globalCompositeOperation = 'lighter'; ov.strokeStyle = `rgba(255,210,90,${sleep})`; ov.lineWidth = 3; ov.beginPath(); ov.arc(c[0], c[1], close ? 120 : 34, 0, TAU); ov.stroke(); ov.restore(); }
    if (close && u > 2.6) txt('DORMIU', W / 2, H * .22, { size: 80, color: '#ffc21a', scale: backOut((u - 2.6) / .25) }); });
};
// 31 — e o Profeta ficou cego de novo: buraco preto onde está a esfera; o "+10s" apaga
SH[31] = ({ u, d }) => {
  barShow(); daviAt([VDF[0], 0, VDF[2]], null, { rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] }, { eyes: 'squint' }); profAt(VPF, null, { rsh: [-1.4, 0, -.3], rel: [-.4, 0, 0], lsh: [-1.0, 0, .3], lel: [-1.2, 0, 0] }, { mouth: 'o' });
  kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .35, spine: [-.9, 0, .4], lhip: [-1.4, 0, .3], rhip: [-1.3, 0, -.3] });
  scene.updateMatrixWorld(true); const h = worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)); placeSph(0, h, 1.0, 1, .9);
  VSIDE({ x: -.2, lx: -.2 }); vision(1); FR.visTint = true; FR.visBlind = u > .4;
  FR.ov.push(() => { MILLS.slice(-1).forEach(m => {}); holeAt(h, 70, sm(.1, .4, u)); });
};
// 32 — o Kael entende, acena, e treme de propósito: pedras em leque; a visão do Profeta lota; membros fantasma cinza
SH[32] = ({ u, d }) => {
  barShow(); const nod = sm(.8, 1.2, u) * (1 - sm(1.4, 1.8, u)), thr = u > 2.4 && u < 5.0, vis = u > 4.6 && u < d - .2;
  kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, u < 2.2 ? { hy: lerp(.35, .6, sm(0, .8, u)), lhip: [-1.4, 0, .3], rkn: [1.4, 0, 0], head: [nod * .4, 0, 0] } : thr ? THROW((u * 3) % 1, Math.floor(u * 3) % 2) : { hy: .6, lhip: [-1.4, 0, .3], rkn: [1.4, 0, 0] }, { eyes: 'squint', mouth: 'smile' });
  daviAt([VDF[0], 0, VDF[2]], null, { rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0], head: [nod * .4, 0, 0] }, { eyes: 'squint' }); scene.updateMatrixWorld(true); placeSph(0, worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)), 1.0, 1, .9);
  const dodge = vis ? Math.sin(u * 9) : 0; profAt([VPF[0], 0, VPF[2] + dodge * .15], null, { spine: [dodge * .3, 0, Math.cos(u * 7) * .3], lsh: [-1.4 + dodge, 0, .6], rsh: [-1.4 - dodge, 0, -.6] }, { mouth: 'o', brows: 'angry' });
  const kh = worldOf(kael().rtip), tgt = worldOf(prof().spine);
  if (thr) for (let i = 0; i < 6; i++) { const t0 = 2.4 + i * .35, q = (u - t0) / .9; if (q > 0 && q < 1) stoneFly(i, kh, tgt.clone().add(new THREE.Vector3((i % 3 - 1) * .7, (i % 2) * .8 - .2, (i % 3 - 1) * .5)), q, .3 + i * .1, .06); }
  if (vis) { VSIDE({ x: .2, lx: .4 }); vision(1); FR.visTint = true; FR.visBlind = true; FR.ov.push(() => { const r = rng(5); for (let i = 0; i < 16; i++) { const a = kh.clone(), b = tgt.clone().add(new THREE.Vector3((r() - .5) * 2, (r() - .3) * 1.6, (r() - .5) * 1.2)); const B = bez(a, a.clone().lerp(b, .5).add(new THREE.Vector3(0, r() * 1.2, 0)), b);
      futureTrail((t) => B(t).add(new THREE.Vector3(Math.sin(t * 20 + i) * .1, 0, 0)), 0, 1, .9, '#ff4a3a', 5); } const c = proj(worldOf(prof().rtip).toArray()); ghostLimbs(c[0], c[1], 160 * Math.sin(u * 9), 60, .9, '170,190,230'); holeAt(worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)), 60, 1); }); }
  else VSIDE({ x: -.2, lx: -.2 });
  FR.ov.push(() => { if (u > .8 && u < 1.8) txt('👊', W * .32, H * .26, { size: 90, a: sm(.8, 1.0, u) }); });
};
// 33 — a esfera que ninguém via: arremesso dourado, linha reta sem rastro, silêncio, contato; as boleadeiras se enrolam num cata-vento que para
SH[33] = ({ u: u0, d }) => {
  const REL = 1.1, C = 2.0; const u = hitStop(u0, [C], .13); barShow();
  daviAt([VDF[0], 0, VDF[2]], null, u < REL - .1 ? THROW(-.35 * sm(.3, REL - .1, u), 0) : THROW(sm(REL - .1, REL + .05, u), 0), { eyes: 'squint', mouth: 'line' });
  const hurt = u > C; profAt(VPF, null, hurt ? { ...HURT, rsh: [-2.2, 0, -.6] } : SPIN_OVER(u * 12), hurt ? { eyes: 'big', brows: 'up', mouth: 'o' } : { mouth: 'o', brows: 'angry' });
  kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .6, lhip: [-1.4, 0, .3], rkn: [1.4, 0, 0], rsh: [-1.6, 0, -.3] }, { eyes: 'squint', mouth: 'smile' });
  scene.updateMatrixWorld(true); const hR = worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)), ph = worldOf(prof().rtip);
  if (u < REL) placeSph(0, hR, 1.0, 1, .9); else if (u < C + .05) { const q = (u - REL) / (C - REL); const p = hR.clone().lerp(ph, q); placeSph(0, p, 1.0, 1, .95); } else placeSph(0, ph.clone().add(new THREE.Vector3(-(u - C) * .8, -(u - C) * 1.5, 0)), 1.0, 1, .5);
  if (!window.NOSPIN2) { const hR0 = hR.clone(), ph0 = ph.clone(); FR.ov.push(() => {   // GIRO 2.0: vórtice no voo e torção no impacto
    if (u >= REL && u < C + .05) { const [x, y, R] = sphScreen(SPH[0].position); spinBallFX(x, y, Math.min(R, 150), 1); }
    if (u >= C && u < C + .7) { const c = proj(ph0.toArray()); torsionHit(c[0], c[1], (u - C) / .7, 1, { R: 520 }); } }); }
  const hub = FANS[2].rot.getWorldPosition(new THREE.Vector3()); const fly = sm(C + .1, C + 1.0, u);
  if (!hurt) BOLA.set(ph.clone().add(new THREE.Vector3(0, .08, 0)), -u * 14, .5); else BOLA.set(ph.clone().lerp(hub, fly), -u * 20, lerp(.5, .25, fly), new THREE.Vector3(0, 1, 0));
  SETS[ACT].onShow({ fanStop: [null, null, hurt ? T0[33] + C + 1.0 : null] });   // o ventilador enrolado pelas boleadeiras para
  if (u0 < REL) cam(ACT, [VDF[0] - .7, 1.5, VDF[2] + 1.0], [VPF[0], 1.3, VPF[2]], { fov: 42 });
  else if (u0 < C) { const p = SPH[0].position; cam(ACT, [p.x - SETS[ACT].position.x - .5, p.y + .1, p.z - SETS[ACT].position.z + .6], [ph.x - SETS[ACT].position.x, ph.y, ph.z - SETS[ACT].position.z], { fov: 34 }); }
  else if (u0 < C + .35) { VCLOSE(ph, { dx: -.3, dy: .1, dz: 2.4, fov: 40 }); speedBg(1 - sm(C + .25, C + .35, u0), 'gold', 3.0); }
  else cam(ACT, [0, 1.9, 8.6], [1.0, 2.2, 0], { fov: 52 });
  FR.ov.push(() => { if (u0 > C && u0 < C + .5) { const c = proj(ph.toArray()); sakuga(c[0], c[1], 1 - (u0 - C) / .5, 0, '#ffe8a0'); } onoma('TUM!', W * .6, H * .3, FR.t - u0 + C + .13, { size: 190, rot: -.1, dur: .9 }); });
  impact(u0, C, [1, .9, .5], .04); inkFrame(u0, C + .04, .1); zoomPunch(.14 * decay(u0, C + .13, 4)); FR.shake = .06 * decay(u0, C + .13, 5);
  FR.hits = u0 > C ? 1 : 0; FR.hitT = T0[33] + C;
};
// ================= VIRADA DO PROFETA E A SURRA (34–45): o Davi apanha até ficar à beira da morte =================
const FAN_STOP = () => [null, null, T0[33] + 3.0];
const bleed = (p, u, k = 1) => FR.ov.push(() => { const c = proj(p.toArray()); const r = rng(Math.floor(u * 6)); for (let i = 0; i < 3; i++) { const ph = ((u * 1.3 + i / 3) % 1); circle(c[0] + (r() - .5) * 10, c[1] + ph * 90, 5 - ph * 3, { fill: '#9a1a1a', a: (1 - ph) * k }); } });
const groggy = (k) => { if (k <= 0) return; FR.ov.push(() => { const g = ov.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(90,0,0,0)'); g.addColorStop(1, `rgba(90,0,0,${.6 * k})`); ov.fillStyle = g; ov.fillRect(0, 0, W, H);
  const gl = document.getElementById('gl'); ov.save(); ov.globalAlpha = .25 * k; ov.drawImage(gl, 0, 0, gl.width, gl.height, 18 * k + Math.sin(FR.t * 3) * 8, 0, W, H); ov.restore(); }); FR.grade = mixGrade(FR.grade, { sat: .55, tint: [1.08, .92, .9], vig: .85, grain: .04, ca: .02, expo: .95 }, k); };
const LYING = { hy: .3, lhip: [-1.5, 0, .3], rhip: [-1.5, 0, -.3], spine: [-1.1, 0, 0], lsh: [-.4, 0, .9], rsh: [-.4, 0, -.9] };
const KNEE1 = { hy: .55, lhip: [-1.4, 0, .1], rkn: [1.5, 0, 0], lkn: [1.4, 0, 0], spine: [.4, 0, 0], lsh: [-.3, 0, .4], rsh: [-.6, 0, -.4] };
const kaelDown = () => kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .35, spine: [-.9, 0, .4], lhip: [-1.4, 0, .3], rhip: [-1.3, 0, -.3], lsh: [-.6, 0, .8], rsh: [-.6, 0, -.8] }, { eyes: 'squint', mouth: 'line' });
// 34 — o Profeta levanta rindo, com a mão sangrando; as boleadeiras enroladas no ventilador parado
SH[34] = ({ u, d }) => {
  barShow({ fanStop: FAN_STOP() }); const up = sm(.3, 2.0, u); profAt(VPF, null, { ...KNEEL, hy: lerp(.5, .95, up), lkn: [1.6 * (1 - up), 0, 0], rkn: [1.5 * (1 - up), 0, 0], lhip: [-1.4 * (1 - up), 0, .1], spine: [.2 * (1 - up) + Math.sin(u * 14) * .04, 0, 0], rsh: [-.9, 0, -.3], rel: [-.6, 0, 0] }, { mouth: 'smile', brows: 'up' });
  daviAt(VDF, null, { lsh: [-.5, 0, .3], rsh: [-1.0, 0, -.3], spine: [.2, 0, 0] }, { eyes: 'squint', mouth: 'o' }); kaelAt([VKF[0] - .7, 0, VKF[2] + .2], null, { hy: .6, lhip: [-1.4, 0, .3], rkn: [1.4, 0, 0] }, { eyes: 'squint' });
  scene.updateMatrixWorld(true); BOLA.set(FANS[2].rot.getWorldPosition(new THREE.Vector3()), 0, .25); bleed(worldOf(prof().rtip), u);
  cam(ACT, [VPF[0] - 1.0, .5, VPF[2] + 3.0], [VPF[0] - .2, 1.7, VPF[2]], { fov: 46, roll: .05 }); FR.ov.push(() => { if (u > 1.4) txt('HA… HA… HA…', W * .65, H * .22, { size: 54, color: '#cfd8ff', a: sm(1.4, 1.7, u) }); });
};
// 35 — "tu não consegue esconder a ti mesmo": a cicatriz da testa acende; cartela VISTA ADIANTE · TUDO
SH[35] = ({ u, d }) => {
  barShow({ fanStop: FAN_STOP() }); profAt(VPF, null, { rsh: [-.9, 0, -.3], rel: [-.6, 0, 0], lsh: [-.6, 0, .3] }, { mouth: u > d * .5 ? 'smile' : 'line', brows: 'angry' }); daviAt(VDF, null, {}, { eyes: 'squint' }); kaelDown();
  scene.updateMatrixWorld(true); const hd = worldOf(prof().head); VCLOSE(hd, { dx: -.5, dz: lerp(2.8, 2.1, ease(u / d)), fov: 32 }); bleed(worldOf(prof().rtip), u, .6);
  FR.ov.push(() => { const c = proj(hd.clone().add(new THREE.Vector3(0, .2, 0)).toArray()); const k = sm(.4, 1.2, u); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(c[0], c[1], 5, c[0], c[1], 260); g.addColorStop(0, `rgba(170,200,255,${.8 * k})`); g.addColorStop(1, 'rgba(170,200,255,0)'); ov.fillStyle = g; ov.fillRect(c[0] - 260, c[1] - 260, 520, 520); ov.restore();
    spiralFX(c[0], c[1], 140, -u * 6, k, { col: ['#e8f0ff', '#8aa0d8'], w: 6 });
    if (u > d * .55) { const kk = easeOut(clamp((u - d * .55) / .3)); ov.save(); ov.translate(W / 2, H * .2); ov.scale(kk, kk); ov.fillStyle = '#1a1a2a'; ov.fillRect(-W * .44, -80, W * .88, 160); ov.strokeStyle = '#cfd8ff'; ov.lineWidth = 8; ov.strokeRect(-W * .44, -80, W * .88, 160); ov.font = '900 80px RC'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.fillStyle = '#ffffff'; ov.fillText('VISTA ADIANTE · TUDO', 0, 0); ov.restore(); } });
  zoomPunch(.08 * decay(u, d * .55, 5));
};
// 36 — "Tudo gira. Até o chão que tu pisa." visão: chão, paredes e o próprio Davi com rastros
SH[36] = ({ u, d }) => {
  barShow({ fanStop: FAN_STOP() }); profAt(VPF, null, { rsh: [-.9, 0, -.3], rel: [-.6, 0, 0] }, { mouth: 'smile' }); daviAt(VDF, null, { rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] }, { eyes: 'squint' }); kaelDown();
  VSIDE({ x: 0, lx: 0, z: 8.6 }); vision(1); FR.visTint = true; scene.updateMatrixWorld(true);
  FR.ov.push(() => { const k = sm(0, .8, u); for (let i = 0; i < 9; i++) { const z = -1 + i * .6; const a = proj(V([-4, .02, z]).toArray()), b = proj(V([4, .02, z]).toArray()); ov.save(); ov.globalAlpha = .55 * k; ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 3; ov.setLineDash([30, 18]); ov.lineDashOffset = -FR.t * 160; ov.beginPath(); ov.moveTo(a[0], a[1]); ov.lineTo(b[0], b[1]); ov.stroke(); ov.restore(); }
    const p0 = worldOf(davi().spine); futureTrail((t) => p0.clone().add(new THREE.Vector3(-.6 * t, .4 * Math.sin(t * 3), .5 * t)), 0, 1, k, '#ff4a3a', 14); holeAt(worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)), 40, k); });
};
// 37–38 — Na real: a Terra gira; no Sul, quase 1.450 km/h; quem gira junto bamboleia
SH[37] = ({ u, d }) => {
  const s = show('science', { sub: [EARTH] }); FR.grade = GR.sci; FR.bloom = .8; EARTH.ball.rotation.y = u * 1.2; EARTH.rotation.y = 0; cam('science', [120, -.2, 4.4], [120, -.2, 0], { fov: 40 });
  FR.ov.push(() => { EARTH.updateMatrixWorld(true); const p = proj(EARTH.tilt.localToWorld(new THREE.Vector3(.3, -.5, .81)).toArray()); circle(p[0], p[1], 16, { fill: '#ffc21a' }); if (u > .8) { arrow(p[0] + 220, p[1] + 200, p[0] + 30, p[1] + 25, { color: '#ffc21a', w: 9 }); txt('RIO GRANDE DO SUL', W / 2, p[1] + 260, { size: 44, color: '#ffffff' }); }
    if (u > 2.2) txt('≈ 1.450 KM/H', W / 2, H * .2, { size: 96, color: '#ffc21a', scale: backOut((u - 2.2) / .25) }); });
};
SH[38] = ({ u, d }) => {
  const s = show('science', { sub: [EARTH] }); FR.grade = GR.sci; EARTH.ball.rotation.y = u * 1.2 + 7.8; cam('science', [120, .3, 4.4], [120, 0, 0], { fov: 40 });
  FR.ov.push(() => { const c = proj(wp('science', [120, 1.02, .2])); ov.save(); ov.translate(c[0], c[1] - 40); ov.fillStyle = '#ffffff'; ov.beginPath(); ov.arc(0, -46, 14, 0, TAU); ov.fill(); ov.fillRect(-6, -32, 12, 38); ov.restore();
    glowStroke(() => { ov.moveTo(c[0] - 10, c[1] - 60); ov.quadraticCurveTo(c[0] + 120, c[1] - 120, c[0] + 240, c[1] - 40); }, '#ff4a3a', 8, 20, .9); txt('BAMBOLEIA', W / 2, H * .2, { size: 80, color: '#ff6a50', a: sm(.5, .8, u) }); });
};
// 39 — o Kael tenta de novo: o Profeta desvia antes e acerta a cuia nele; o Kael bate no balcão e não levanta
SH[39] = ({ u: u0, d }) => {
  const C = 2.6; const u = hitStop(u0, [C], .13); barShow({ fanStop: FAN_STOP() }); const up = sm(.2, .9, u), fly = sm(C, C + .5, u);
  const kp = [lerp(VKF[0] - .7, VKF[0], up) + lerp(0, -1.8, fly), 0, lerp(VKF[2] + .2, VKF[2], up) + lerp(0, -1.9, fly)];
  kaelAt(kp, null, u < 1.2 ? { hy: lerp(.35, .9, up) } : u < C ? THROW(sm(1.2, 1.5, u), 0) : fly < 1 ? HURT : { ...LYING, spine: [-.7, 0, .3] }, u < C ? { eyes: 'squint', mouth: 'line' } : { eyes: 'closed', mouth: 'o', hurt: 2 });
  const dodge = sm(1.0, 1.25, u) * (1 - sm(1.8, 2.1, u)); profAt([VPF[0], 0, VPF[2] + dodge * .4], null, u > 1.9 && u < 2.3 ? STRIKE : { spine: [0, 0, dodge * .4], rsh: [-.8, 0, -.3] }, { mouth: 'smile' });
  daviAt(VDF, null, {}, { eyes: 'big', mouth: 'o' }); scene.updateMatrixWorld(true);
  if (u > 1.5 && u < 2.3) stoneFly(0, worldOf(kael().rtip), V([4.3, 1.6, 1.6]), (u - 1.5) / .8, .1, .05);
  const ph = worldOf(prof().rtip), kh = worldOf(kael().head); if (u > 2.1 && u < C) SETS.bar.onShow(cuiaAt(ph.clone().lerp(kh, (u - 2.1) / (C - 2.1)).sub(SETS.bar.position), u * 20)); else if (u >= C) SETS.bar.onShow({ fanStop: FAN_STOP(), cuia: new THREE.Vector3(VKF[0] - .9, .05, VKF[2] - .6), cuiaRot: 1.6 });
  if (u > C + .45) barShards([-1.6, 1.2, -1.7], u - C - .45, 40);
  VSIDE({ x: -.3, lx: -.2, z: 8.6 }); FR.ov.push(() => { onoma('TOC!', W * .3, H * .3, FR.t - u0 + C, { size: 150, c1: '#ffffff', c2: '#c9965e', dur: .7 }); onoma('CRASH!', W * .25, H * .45, FR.t - u0 + C + .6, { size: 130, c1: '#ffffff', c2: '#ffb347', dur: .8 }); if (u > C + 1.5) txt('KAEL!', W * .55, H * .24, { size: 70, color: '#ffd34a', a: sm(C + 1.5, C + 1.7, u) }); });
  impact(u0, C, [1, .4, .3], .05); FR.shake = .05 * decay(u0, C + .13, 6) + .04 * decay(u0, C + .6, 6);
};
// 40 — a esfera dorme de novo; mas agora o Profeta olha pro Davi (rastro vermelho no corpo dele)
SH[40] = ({ u, d }) => {
  barShow({ fanStop: FAN_STOP() }); daviAt(VDF, null, { rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] }, { eyes: 'squint', mouth: 'line' }); profAt(VPF, null, { rsh: [-.9, 0, -.3], rel: [-.6, 0, 0] }, { mouth: 'smile' });
  kaelAt([VKF[0] - 1.8, 0, VKF[2] - 1.9], null, { ...LYING, spine: [-.7, 0, .3] }, { eyes: 'closed', hurt: 2 }); scene.updateMatrixWorld(true); const h = worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)); placeSph(0, h, 1.0, 1, .95);
  if (u < d * .4) { VCLOSE(h, { dx: .25, dy: .1, dz: .8, fov: 30 }); FR.ov.push(() => { const c = proj(h.toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; ov.strokeStyle = 'rgba(255,210,90,.9)'; ov.lineWidth = 3; ov.beginPath(); ov.arc(c[0], c[1], 120, 0, TAU); ov.stroke(); ov.restore(); }); }
  else { VSIDE({ x: -.2, lx: -.2, z: 8.6 }); vision(1); FR.visTint = true;
    FR.ov.push(() => { holeAt(h, 40, 1); const sp = worldOf(davi().spine), c = proj(sp.toArray()); ov.save(); ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 10; ov.shadowColor = '#ff4a3a'; ov.shadowBlur = 30; ov.beginPath(); ov.ellipse(c[0], c[1] - 40, 120, 300, 0, 0, TAU); ov.stroke(); ov.restore();
      futureTrail((t) => sp.clone().add(new THREE.Vector3(-.9 * t, .6 * Math.sin(t * 3.2), .3 * t)), 0, 1, 1, '#ff4a3a', 14); txt('O DAVI', c[0], c[1] - 380, { size: 60, color: '#ff6a50' }); }); }
};
// 41 — A SURRA: as boleadeiras chegam antes do Davi; enrola as pernas, arrasta, ombro, costas no balcão; ele se levanta cada vez pior
SH[41] = ({ u: u0, d }) => {
  const H1 = 2.2, YANK = 4.4, H2 = 7.3, H3 = 8.4; const u = hitStop(u0, [H1, H2, H3], .13); barShow({ fanStop: FAN_STOP() });
  const spot = V([VDF[0] - .9, .15, VDF[2] + .1]);
  // posição do Davi: pula pro lado (cai nas boleadeiras) → no chão → arrastado até o Profeta → de pé cambaleando → voa contra o balcão
  const jump = sm(1.6, H1, u), drag = sm(YANK, YANK + .8, u), stand = sm(5.4, 6.6, u), toBar = sm(H3, H3 + .5, u), climb = sm(9.6, 11.4, u);
  let dp = [lerp(VDF[0], spot.x - SETS.bar.position.x, jump), 0, VDF[2]]; dp = [lerp(dp[0], .6, drag), 0, dp[2]]; dp = [lerp(dp[0], .2, toBar), 0, lerp(dp[2], -1.55, toBar)];
  let dpose, dface = { eyes: 'squint', mouth: 'o' };
  if (u < H1) dpose = { spine: [.3 * jump, 0, -.3 * jump], lhip: [-.5 * jump, 0, 0], rkn: [.6 * jump, 0, 0], rsh: [-1.2, 0, -.3], rel: [-.8, 0, 0] };
  else if (u < 5.4) { dpose = u < 3.0 ? HURT : drag > 0 && drag < 1 ? { ...LYING, spine: [-1.3, 0, 0] } : KNEE1; dface = { eyes: 'closed', mouth: 'o' }; }
  else if (u < H2) dpose = { ...KNEE1, hy: lerp(.55, .85, stand), lkn: [1.4 * (1 - stand) + .3, 0, 0], rkn: [1.5 * (1 - stand) + .3, 0, 0], spine: [.35, 0, Math.sin(u * 3) * .08], ...(u > 6.6 ? THROW(sm(6.6, 6.85, u), 0) : {}) };
  else if (u < H3) { dpose = { ...HURT, spine: [-.4, .6, .3] }; dface = { eyes: 'closed', mouth: 'o' }; }
  else if (u < 9.6) { dpose = toBar < 1 ? HURT : { ...LYING, spine: [-.5, 0, .1], lsh: [-.2, 0, .6], rsh: [-.2, 0, -.6] }; dface = { eyes: 'closed', mouth: 'o' }; }
  else dpose = { ...KNEE1, hy: lerp(.4, .82, climb), spine: [.5 - climb * .2, 0, .15], lsh: [-1.6, 0, .3], lel: [-.6, 0, 0], rsh: [-.6, 0, -.6] };
  daviAt(dp, null, dpose, dface);
  // Profeta: gira e solta → espera → puxa a tira → gira de novo → ombro → costas
  const pp = [lerp(VPF[0], 1.2, sm(5.0, 6.0, u)), 0, VPF[2]];
  profAt(pp, faceTo(pp, dp), u < .8 ? SPIN_OVER(u * 12) : u < 1.1 ? STRIKE : (u > YANK - .3 && u < YANK + .5) ? { rsh: [-.8, 0, -.4], rel: [-1.5, 0, 0], spine: [-.3, 0, 0] } : (u > 5.4 && u < H3) ? (u % 1.2 < .9 ? SPIN_OVER(u * 12) : STRIKE) : { rsh: [-.6, 0, -.3], lsh: [-.6, 0, .3] }, { mouth: 'smile' });
  kaelAt([VKF[0] - 1.8, 0, VKF[2] - 1.9], null, { ...LYING, spine: [-.7, 0, .3] }, { eyes: 'closed', hurt: 2 });
  scene.updateMatrixWorld(true); const legs = worldOf(davi().g).add(new THREE.Vector3(0, .25, 0)), ph = worldOf(prof().rtip), sh = worldOf(davi().spine).add(new THREE.Vector3(0, .3, 0));
  if (u < .8) BOLA.set(ph.clone().add(new THREE.Vector3(0, .08, 0)), -u * 14, .5);
  else if (u < 1.6) { const q = (u - .8) / .8; const B = bez(ph, ph.clone().lerp(spot, .5).add(new THREE.Vector3(0, .6, 0)), spot); BOLA.set(B(q), -u * 16, .45, new THREE.Vector3(.2, 1, .3).normalize()); }
  else if (u < H1) BOLA.set(spot, -u * 3, .42);
  else if (u < 5.4) BOLA.set(legs, -u * 20, lerp(.35, .1, sm(H1, H1 + .4, u)));
  else if (u < H2) { if (u % 1.2 < .9) BOLA.set(ph.clone().add(new THREE.Vector3(0, .08, 0)), -u * 14, .5); else BOLA.set(ph.clone().lerp(sh, (u % 1.2 - .9) / .3), -u * 18, .4); }
  else if (u < H3) BOLA.set(ph.clone().lerp(sh, sm(H2 + .3, H3, u)), -u * 18, .4); else BOLA.set(sh.clone().add(new THREE.Vector3(.3, -.2, .1)), -u * 4, .3);
  if (u < 6.8) placeSph(0, worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)), u * 20, 1, .6); else if (u < 7.4) flySph(0, worldOf(davi().rtip), V([4.4, 1.3, -.5]), (u - 6.8) / .6, .1);
  if (u > H3 + .4) barShards([.2, 1.3, -1.8], u - H3 - .4, 50);
  // câmeras: aberto → close nas pernas (H1) → aberto baixo no arrasto → close de lado (H2) → aberto no balcão → close do Davi se levantando
  const C0 = SETS.bar.position;
  if (u0 >= H1 && u0 < H1 + .3) { VCLOSE(legs, { dx: .3, dy: .3, dz: 2.4, fov: 40 }); speedBg(1 - sm(H1 + .2, H1 + .3, u0), 'blue', 3.4); }
  else if (u0 >= H2 && u0 < H2 + .3) { VCLOSE(sh, { dx: .4, dy: .1, dz: 2.6, fov: 40 }); speedBg(1 - sm(H2 + .2, H2 + .3, u0), 'blue', 3.6); }
  else if (u0 >= H3 && u0 < H3 + .35) { VCLOSE(sh, { dx: -.3, dy: .2, dz: 3.0, fov: 44 }); speedBg(1 - sm(H3 + .25, H3 + .35, u0), 'blue', 4.0); }
  else if (u > YANK - .2 && u < YANK + 1.0) cam(ACT, [.2, .7, 6.4], [.1, .6, 1.0], { fov: 46 });
  else if (u > 9.6) { const k = sm(9.6, 11.8, u); VCLOSE(worldOf(davi().head), { dx: .5, dy: -.3, dz: lerp(2.6, 2.0, k), fov: 38, ly: -.2 }); }
  else VSIDE({ x: 0, lx: 0, z: 8.6 });
  groggy(sm(3.0, 4.0, u) * .4 + sm(H3, H3 + .6, u) * .5);
  FR.ov.push(() => { onoma('ZÁS!', W * .3, H * .45, FR.t - u0 + H1 + .13, { size: 160, rot: -.1, c1: '#e0e8ff', c2: '#4a6a9a', dur: .8 }); onoma('PUXA!', W * .5, H * .3, FR.t - u0 + YANK, { size: 120, c1: '#e0e8ff', c2: '#4a6a9a', dur: .6 });
    onoma('PÁ!', W * .55, H * .3, FR.t - u0 + H2 + .13, { size: 170, rot: .1, c1: '#e0e8ff', c2: '#4a6a9a', dur: .8 }); onoma('CRASH!', W * .4, H * .4, FR.t - u0 + H3 + .13, { size: 170, rot: -.1, c1: '#ffffff', c2: '#ffb347', dur: .9 });
    [H1, H2, H3].forEach(h => { if (u0 > h && u0 < h + .5) { const c = proj((h === H1 ? legs : sh).toArray()); sakuga(c[0], c[1], 1 - (u0 - h) / .5, PI, '#cfd8ff'); } });
    if (u > 9.6) { const c = proj(worldOf(davi().head).toArray()); for (let i = 0; i < 3; i++) { const ph2 = ((u * .9 + i / 3) % 1); circle(c[0] + 40, c[1] + 40 + ph2 * 120, 5, { fill: '#9a1a1a', a: 1 - ph2 }); } txt('HAH… HAH…', W * .5, H * .78, { size: 46, color: '#ffd0c0', a: .8 }); } });
  [H1, H2, H3].forEach(h => { impact(u0, h, [.8, .85, 1], .04); inkFrame(u0, h + .04, .07); }); FR.shake = Math.max(.05 * decay(u0, H1 + .13, 6), .06 * decay(u0, H2 + .13, 6), .08 * decay(u0, H3 + .13, 5), u > 9.6 ? .012 : 0);
};
// 42 — a última bola no peito, bem no meio (silêncio antes; câmera lenta; a esfera rola pelo chão)
SH[42] = ({ u: u0, d }) => {
  const C = PRE(42) + 1.6; const u = u0 < C ? u0 : C + (u0 - C) * (u0 < C + 1.2 ? .35 : 1) - (u0 >= C + 1.2 ? 1.2 * .65 : 0); barShow({ fanStop: FAN_STOP() });
  const fall = sm(C + .1, C + 1.8, u); const dp = [lerp(.2, -.4, fall), 0, lerp(-1.1, -.4, fall)];
  daviAt(dp, null, u < C ? { ...KNEE1, hy: .82, spine: [.35, 0, .1], lsh: [-1.4, 0, .3], rsh: [-.5, 0, -.5] } : fall < 1 ? { ...HURT, spine: [-.9, 0, 0] } : LYING, u < C ? { eyes: 'squint', mouth: 'o' } : { eyes: 'closed', mouth: 'o' });
  profAt([1.0, 0, -.6], null, u < C - .6 ? SPIN_OVER(u * 8) : u < C + .4 ? STRIKE : { rsh: [-.6, 0, -.3] }, { mouth: 'line' }); kaelAt([VKF[0] - 1.8, 0, VKF[2] - 1.9], null, { ...LYING, spine: [-.7, 0, .3] }, { eyes: 'closed', hurt: 2 });
  scene.updateMatrixWorld(true); const chest = worldOf(davi().spine).add(new THREE.Vector3(0, .35, 0)), ph = worldOf(prof().rtip);
  if (u < C - .6) BOLA.set(ph.clone().add(new THREE.Vector3(0, .08, 0)), -u * 9, .5); else if (u < C) BOLA.set(ph.clone().lerp(chest, (u - C + .6) / .6), -u * 12, .35); else BOLA.set(chest.clone().add(new THREE.Vector3(.2 * fall, -.3 * fall, 0)), -u * 3, .2);
  if (u < C) placeSph(0, worldOf(davi().rtip).add(new THREE.Vector3(0, .07, 0)), 1, 1, .5); else { const r = sm(C, C + 2.5, u); placeSph(0, V([lerp(dp[0] + .3, 1.6, r), .06, lerp(dp[2] + .2, .9, r)]), u * 8, 1, .3); }
  if (u0 < C) VCLOSE(chest, { dx: -.6, dy: .1, dz: 2.4, fov: 40 }); else if (u0 < C + .35) { VCLOSE(chest, { dx: .2, dy: 0, dz: 1.2, fov: 34 }); speedBg(1 - sm(C + .25, C + .35, u0), 'blue', 2.0); }
  else if (u0 < C + 2.4) cam(ACT, [dp[0] - 1.6, .3, dp[2] + 2.2], [dp[0], .6, dp[2]], { fov: 40 }); else { const p = SPH[0].position; cam(ACT, [p.x - C0x() - .2, .15, p.z - SETS.bar.position.z + 1.0], [p.x - C0x(), .05, p.z - SETS.bar.position.z], { fov: 36 }); }
  if (u0 < C) FR.ov.push(() => { const g = ov.createRadialGradient(W / 2, H / 2, W * .2, W / 2, H / 2, H * .6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.5 * sm(0, C, u0)})`); ov.fillStyle = g; ov.fillRect(0, 0, W, H); });
  FR.ov.push(() => { onoma('TUM.', W * .5, H * .32, FR.t - u0 + C + .13, { size: 200, rot: 0, c1: '#ffffff', c2: '#9a1a1a', dur: 1.2 }); if (u0 > C && u0 < C + .6) { const c = proj(chest.toArray()); sakuga(c[0], c[1], 1 - (u0 - C) / .6, PI, '#ffffff'); } });
  impact(u0, C, [1, 1, 1], .04); inkFrame(u0, C + .04, .1); FR.shake = .07 * decay(u0, C + .13, 4); groggy(.4 + .5 * sm(C, C + 2, u0));
};
const C0x = () => SETS.bar.position.x;
// 43 — o coração vai batendo mais devagar: do chão, o Davi olha o ventilador parado; a cor vai sumindo
SH[43] = ({ u, d }) => {
  barShow({ fanStop: FAN_STOP() }); daviAt([-.4, 0, -.4], null, LYING, { eyes: 'squint', mouth: 'o' }); profAt([1.0, 0, -.6], null, {}, { mouth: 'line' });
  scene.updateMatrixWorld(true); const hd = worldOf(davi().head); const k = sm(0, d, u);
  cam(ACT, [-.4, .25, -.2], [.4, 3.2, .4], { fov: 52, roll: .25 + Math.sin(u * .7) * .05 }); BOLA.set(FANS[1].rot.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -.3, 0)), 0, .01);
  groggy(.7 + .3 * k); FR.grade = { ...FR.grade, sat: lerp(.5, .05, k) };
  const beats = [0, .9, 1.9, 3.1, 4.6, 6.4]; FR.ov.push(() => { beats.forEach(b => { const ph = u - b; if (ph > 0 && ph < .35) { ov.save(); ov.globalAlpha = (1 - ph / .35) * .35; ov.fillStyle = '#5a0000'; ov.fillRect(0, 0, W, H); ov.restore(); } });
    const by = H * .82; ov.save(); ov.strokeStyle = 'rgba(255,90,80,.85)'; ov.lineWidth = 5; ov.beginPath(); for (let x = 0; x <= W; x += 6) { const t = u - (W - x) / W * 1.6; const b = beats.find(bb => t > bb && t < bb + .25); const y = b != null ? by - Math.sin((t - b) / .25 * PI) * 70 : by; x ? ov.lineTo(x, y) : ov.moveTo(x, y); } ov.stroke(); ov.restore(); });
  FR.black = sm(d - 1.2, d, u) * .7;
};
// 44 — "A pedra era só a rodinha, Davi." escuro; só uma espiral dourada fraca no meio
SH[44] = ({ u, d }) => {
  show('science', { sub: [] }); scene.background = G.blackBg ||= gradientBg([[0, '#000000'], [1, '#050302']]); FR.grade = { ...GR.warm, sat: .7 }; FR.dust = false; FR.noAO = true; cam('science', [0, 0, 5], [0, 0, 0]);
  FR.ov.push(() => { ov.fillStyle = '#000'; ov.fillRect(0, 0, W, H); const a = .25 + .2 * Math.sin(u * 2); spiralFX(W / 2, H * .45, 120 + u * 10, u * 1.2, a, { w: 3, arms: 1 }); if (u > d * .45) txt('“A PEDRA ERA SÓ A RODINHA.”', W / 2, H * .62, { size: 44, color: '#d8c8a0', stroke: 0, a: .7 * sm(d * .45, d * .6, u) }); });
};
// 45 — CTA: o Davi tá à beira da morte… segue pra parte 6
SH[45] = ({ u, d }) => {
  show('science', { sub: [] }); scene.background = G.blackBg; FR.dust = false; FR.noAO = true; cam('science', [0, 0, 5], [0, 0, 0]);
  FR.ov.push(() => { ov.fillStyle = '#000'; ov.fillRect(0, 0, W, H); const a = sm(d * .55, d * .7, u); if (a) { ov.save(); ov.translate(W / 2, H * .4); ov.rotate(u * .25); txt('6.', 0, 0, { size: 260, color: '#ffd34a', a, scale: backOut((u - d * .55) / .3), stroke: 14 }); ov.restore(); spiralFX(W / 2, H * .4, 260, u * .8, a * .5, { w: 4, arms: 2 }); } });
  FR.black = sm(d - .6, d - .05, u);
};

// =====================================================================
// PÓS DE CENA
// =====================================================================
const LIVE = ['davi', 'daviBeat', 'kaelFull', 'profeta', 'profYoung', 'profYoungS', 'profBoy', 'ramiroYoung'];
window.POSTFX = ({ u, d, id }) => {
  liveCast(LIVE);
  ['davi', 'daviBeat', 'kaelFull', 'profeta'].forEach(k => { CH[k].tintFix = FR.visTint ? (k === 'profeta' ? 0x3a3a44 : 0x2a2a34) : undefined; });
  if (fightLive(id) || (id >= 34 && id <= 42 && id !== 37 && id !== 38)) { FR.shake = Math.max(FR.shake || 0, .005); if (!FR.noPlacar) { const n = FR.t >= T0[33] + 2.0 ? 1 : 0; FR.ov.push(() => placar(n, FR.t - (T0[33] + 2.0))); } }
  if (FR.bars) FR.ov.push(() => bars(FR.bars));
};
