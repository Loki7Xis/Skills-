// O GIRO · Parte 4 — "Seis Segundos". Carregado por main.js com ?p=4.
// Novidades: cavalo Spirit (parts/horse.js), esferas de bronze do sino, forja, cabana com centenas de relógios animados,
// rebobinada em fita (poder do Ramiro), vidro e engrenagens estourando, chuva e relâmpago, Olho do Redemoinho, luta em 4 atos.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, HANDS, SH, ANIME, scene, camera, ov,
  mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral, makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor,
  canvasTex, glowTex, gradientBg, woodTex, rng, makeHuman, pose, face, makeHand2D, palmPoint, paintedPlane,
  mixGrade, newSet, show, wp, put, cam, proj, worldOf, stone, spiral, placeStone, SKIN, sciBg, skyDay, skyGold, skyNight, lights, plane, box, cyl, tree, flame,
  bigHand, txt, label3d, line, arrow, circle, T0, v3, davi, monk, sitMonk,
  FPS, frameNo, focusLines, speedStreaks, halftone, onoma, impact, decay, zoomPunch, bokehDots } = G;
import { GOLD, RED, glowStroke, spiralFX, sparkBurst, spiralWave, trailFX, auraFX, godRays, dizzyEyes, bez, TAU, C, closeHand, rot2cam, throwPose, bodyScrollTex } from './comum.js';
import { ribbonPair, filmFX, GR_SEPIA, whipSmear, rewindFX, rainFX, lightning, sakuga, countFX, liveCast, bars, makeVortex, hitStop, ghostLimbs, speedBg, inkFrame, eyeStrip, rewCounter } from './fx.js';
import { makeHorse, horsePose, horseBillboard } from './horse.js';
import { gearGeo } from '../lib.js';
import { pegboardTex, blueprintTex, windowViewTex } from '../props2d.js';

// =====================================================================
// PERSONAGENS
// =====================================================================
CH.ramiro = makeHuman({ skin: 0xe2b48a, shirt: 0x6a2a2e, sleeve: 0x6a2a2e, longSleeve: true, apron: 0x5a3a24, belt: 0x3a2418, pants: 0x2a2730, shoes: 0x2a1c14,
  hairStyle: 'bald', hair: 0x8a8580, beard: 0x8a847e, brow: 0x5a5450, loupe: true, age: true, placket: true, scale: [1.02, 1.04, 1.02] });
CH.kaelFull = makeHuman({ hood: 0x1d1a26, scarf: 0x9a1e22, shirt: 0x26222e, sleeve: 0x26222e, longSleeve: true, vest: 0x15131b, belt: 0x6a1c1c, strap: true,
  pants: 0x18161e, shoes: 0x1a1414, skin: 0xc9956e, hair: 0x9a948e, beard: 0x5a544e, brow: 0x4a443e });
CH.apprentice = makeHuman({ skin: 0xe8b88e, shirt: 0xd9c9a8, pants: 0x4a4036, apron: 0x6a4428, hair: 0x5a3a1e, hairStyle: 'curly', scale: [.86, .86, .86] });
scene.add(CH.ramiro.g, CH.kaelFull.g, CH.apprentice.g);
const ramiro = () => CH.ramiro, kael = () => CH.kaelFull;
const spirit = makeHorse(); scene.add(spirit.g); EXTRA.push(spirit.g);
const ramiroHand = makeHand2D(0xe2b48a, 0xe9dfc8); scene.add(ramiroHand); EXTRA.push(ramiroHand); HANDS.push(ramiroHand);
function putHorse(set, p, heading, gait, t, k = 1, sc = 1.12) { spirit.g.visible = true; spirit.g.position.set(...wp(set, p)); spirit.g.rotation.set(0, 0, 0); spirit.g.scale.setScalar(sc); spirit.heading = heading; spirit.gait = gait; horsePose(spirit, t, gait, k); horseBillboard(spirit, camera, heading); }
// Davi montado: sentado na sela (posição do mundo)
let RIDE_SIDE = 1, RIDE_FAR = 1;
function rideDavi(o = {}, f = {}) { scene.updateMatrixWorld(true); const s = spirit.saddle.getWorldPosition(new THREE.Vector3()); const D = davi();
  D.g.visible = true; const toCam = new THREE.Vector3(camera.position.x - s.x, 0, camera.position.z - s.z).normalize(); D.g.position.set(s.x + toCam.x * .08, s.y - .62, s.z + toCam.z * .08);
  // o cavaleiro sempre de três-quartos para a câmera, virado para o lado em que o cavalo corre na tela
  const camAng = Math.atan2(toCam.x, toCam.z); D.g.rotation.set(0, camAng + RIDE_SIDE * spirit.root.scale.x * .85, 0); D.base ||= D.g.scale.clone(); D.g.scale.copy(D.base);
  pose(D, { hy: .62, lhip: [-.62, 0, .18], rhip: [-.62, 0, -.18], lkn: [.85, 0, 0], rkn: [.85, 0, 0], lsh: [-.9, 0, .2], lel: [-.9, 0, 0], rsh: [-.9, 0, -.2], rel: [-.9, 0, 0], spine: [.15, 0, 0], ...o }); face(D, { brows: 'angry', ...f });
  // a perna do lado de lá fica escondida atrás do cavalo
  const far = (spirit.root.scale.x > 0) === (RIDE_FAR > 0) ? D.rhip : D.lhip, near = far === D.rhip ? D.lhip : D.rhip; far.visible = false; near.visible = true; D.hiddenLeg = far; }

// =====================================================================
// ESFERAS DE BRONZE DO SINO (sulcos em espiral gravados pelo Davi)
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
const cwSet = (set, p) => v3(wp(set, p));

// =====================================================================
// FORJA (o sino vira bronze líquido)
// =====================================================================
{ const s = newSet('forge', [1500, 0, 0], gradientBg([[0, '#1a0f0a'], [1, '#3a2014']]));
  const stoneT = canvasTex(512, 512, (g, w) => { g.fillStyle = '#6a5a4e'; g.fillRect(0, 0, w, w); const r = rng(8); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() > .5 ? '40,30,25' : '140,120,100'},${.3 + r() * .3})`; g.beginPath(); g.ellipse(r() * w, r() * w, 20 + r() * 40, 14 + r() * 30, r() * 3, 0, TAU); g.fill(); } }, [6, 6]);
  plane(20, 20, toon(0xffffff, { map: stoneT }), { parent: s });
  const brick = canvasTex(512, 512, (g, w) => { g.fillStyle = '#3a2418'; g.fillRect(0, 0, w, w); const q = rng(3); for (let y = 0, row = 0; y < w; y += 32, row++) for (let x = (row % 2) * -32; x < w; x += 64) { const c = new THREE.Color(0x8a4a2e).multiplyScalar(.8 + q() * .35); g.fillStyle = `#${c.getHexString()}`; g.fillRect(x + 3, y + 3, 58, 26); } }, [4, 2]);
  box(10, 4, .3, toon(0xffffff, { map: brick }), { pos: [0, 2, -3], parent: s });
  // fornalha
  box(2.2, 2.0, 1.4, toon(0xffffff, { map: brick }), { pos: [-1.6, 1.0, -2.2], parent: s, ol: true, olt: .02 });
  s.mouth = mesh(new THREE.PlaneGeometry(.9, .6), basic(0xffa040), { pos: [-1.6, .8, -1.49], parent: s, shadow: false });
  cyl(.35, .5, 2.2, toon(0xffffff, { map: brick }), { pos: [-1.6, 3.0, -2.4], parent: s });
  s.fireL = new THREE.PointLight(0xff8a30, 18, 9, 1.3); s.fireL.position.set(-1.6, .9, -1.2); s.add(s.fireL);
  // cadinho com bronze líquido, bigorna, mesa, pedaços do sino
  s.crucible = group(s, [.0, .82, -.6]); cyl(.28, .22, .4, toon(0x3a3430), { parent: s.crucible, ol: true, olt: .01 }, 24);
  s.molten = cyl(.25, .25, .02, basic(0xffb040), { pos: [0, .19, 0], parent: s.crucible, shadow: false }, 24);
  cyl(.04, .04, 1.4, toon(0x2a2420), { pos: [.75, .2, 0], rot: [0, 0, PI / 2.6], parent: s.crucible });
  box(1.4, .8, .8, toon(0x5a3a22), { pos: [0, .4, -.6], parent: s, ol: true, olt: .01 });
  const anvil = group(s, [1.6, 0, -.2]); cyl(.25, .32, .6, toon(0x3a3430), { pos: [0, .3, 0], parent: anvil }); box(.8, .22, .32, toon(0x4a4440), { pos: [0, .7, 0], parent: anvil, ol: true, olt: .01 });
  s.bellBits = []; const bp = [[0, 0], [.12, -.02], [.18, -.12], [.22, -.5], [.32, -.78], [.34, -.82], [0, -.82]].map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < 3; i++) { const m = mesh(new THREE.LatheGeometry(bp, 24, i * TAU / 3, TAU / 3.4), toon(0xc28a36, { side: THREE.DoubleSide }), { pos: [1.0 + i * .25, .82, -.5 + (i % 2) * .15], rot: [PI / 2 + .3 * i, 0, i], scale: .5, parent: s, ol: true, olc: 0xfff0b0, olt: .006 }); s.bellBits.push(m); }
  // molde com duas cavidades esféricas
  s.mold = group(s, [-.45, .82, -.55]); box(.5, .12, .3, toon(0x5a5048), { parent: s.mold, ol: true, olt: .008 });
  s.moldFill = [-.11, .11].map(x => mesh(new THREE.SphereGeometry(.06, 16, 10, 0, TAU, 0, PI / 2), basic(0xffb040), { pos: [x, .06, 0], parent: s.mold, shadow: false }));
  s.sparks = makeParticles({ n: 120, size: .05, color: 0xffc060, box: [2, 3, 2], vel: [0, 1.5, 0], wob: .4, opacity: 1, add: true, seed: 33 }); s.add(s.sparks);
  s.smoke = makeParticles({ n: 40, size: .9, color: 0x5a4a40, tex: glowTex(), box: [3, 4, 2], vel: [.05, .4, 0], wob: .2, opacity: .12, seed: 34 }); s.add(s.smoke);
  // janela com o amanhecer
  paintedPlane(s, 1.4, 1.0, canvasTex(256, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a8ac8'); gr.addColorStop(.6, '#f4b878'); gr.addColorStop(1, '#f6d6a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a20'; g.fillRect(w / 2 - 4, 0, 8, h); g.fillRect(0, h / 2 - 4, w, 8); }), [1.8, 2.3, -2.84], { basic: true, alpha: false });
  lights(s, { hemi: [0xffd0a0, 0x2a1810, .35], dir: [0xffd8a8, .5], dpos: [3, 4, 3], box: 5 });
  s.onShow = () => { s.fireL.intensity = 16 + Math.sin(FR.t * 13) * 3 + Math.sin(FR.t * 7.3) * 2; s.mouth.material.color.setHSL(.07, 1, .55 + Math.sin(FR.t * 9) * .05);
    s.sparks.update(FR.t, [-.3, 1.4, -.8]); s.smoke.update(FR.t, [-1.6, 3.5, -2.2]); };
}

// =====================================================================
// CABANA: exterior (clareira) e interior (centenas de relógios)
// =====================================================================
{ const s = newSet('cabin', [1700, 0, 0], skyGold);
  const R = rng(71);
  // ---------- texturas ----------
  const grass = canvasTex(512, 512, (g, w) => { g.fillStyle = '#6f8f4a'; g.fillRect(0, 0, w, w); const r = rng(4); for (let i = 0; i < 1400; i++) { g.strokeStyle = ['#5a7a3a', '#8aaa52', '#4a6a30', '#9ab85a'][i % 4]; g.lineWidth = 2; const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y - 8 - r() * 10); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#f6e05a', '#ffffff', '#f08ab0'][i % 3]; g.beginPath(); g.arc(r() * w, r() * w, 2.5, 0, TAU); g.fill(); } }, [14, 14]);
  const logT = canvasTex(512, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a6a40'); gr.addColorStop(.5, '#7a4e2c'); gr.addColorStop(1, '#4a2c16'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(2);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${r() > .5 ? '50,28,12' : '170,120,80'},.45)`; g.lineWidth = 1 + r() * 2.5; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 10, w * .7, y + (r() - .5) * 10, w, y); g.stroke(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(40,20,8,.55)'; g.beginPath(); g.ellipse(r() * w, h * (.3 + r() * .4), 8, 5, 0, 0, TAU); g.fill(); } }, [2, 1]);
  const ringT = canvasTex(128, 128, (g, w) => { g.fillStyle = '#c9965e'; g.fillRect(0, 0, w, w); for (let i = 8; i > 0; i--) { g.strokeStyle = `rgba(110,65,30,${.3 + (i % 2) * .25})`; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, w / 2, i * 7, 0, TAU); g.stroke(); } g.strokeStyle = 'rgba(70,40,15,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w * .9, w * .3); g.stroke(); });
  const stoneT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#5a554e'; g.fillRect(0, 0, w, h); const r = rng(6); for (let y = 0, row = 0; y < h; y += 42, row++) for (let x = -(row % 2) * 30; x < w; x += 60 + r() * 20) { const c = new THREE.Color(0x8a8478).multiplyScalar(.75 + r() * .45); g.fillStyle = `#${c.getHexString()}`; g.beginPath(); g.roundRect(x + 3, y + 3, 54 + r() * 14, 36, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, y + 6, 30, 5); } }, [3, 1]);
  const shingleT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a201c'; g.fillRect(0, 0, w, h); const r = rng(8); for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = -(row % 2) * 24; x < w; x += 48) { const c = new THREE.Color(0x5a3e30).multiplyScalar(.7 + r() * .5); g.fillStyle = `#${c.getHexString()}`; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 46, y); g.lineTo(x + 46, y + 28); g.quadraticCurveTo(x + 24, y + 36, x + 2, y + 28); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,230,200,.1)'; g.fillRect(x + 4, y + 2, 40, 4); if (r() < .15) { g.fillStyle = 'rgba(90,120,60,.5)'; g.beginPath(); g.arc(x + 10 + r() * 30, y + 20, 8, 0, TAU); g.fill(); } } }, [3, 2]);
  const plank = woodTex('#6a4a30', 'rgba(40,20,10,.35)', [2, 2]);
  plane(90, 90, toon(0xffffff, { map: grass }), { parent: s });
  // ---------- cabana de troncos ----------
  const cab = group(s, [0, 0, -4]); s.cab = cab; const LW = 6.2, LD = 5.2, r0 = .15, rows = 9;
  box(LW + .6, .45, LD + .6, toon(0xffffff, { map: stoneT }), { pos: [0, .22, 0], parent: cab, ol: true, olt: .015 });
  const logMat = toon(0xffffff, { map: logT }), endMat = toon(0xffffff, { map: ringT });
  const holes = [[-1.25, -.35, 0, 2.15], [.75, 1.95, 1.15, 2.05], [-2.6, -1.8, 1.15, 2.05]];   // porta e janelas da frente (x0, x1, y0, y1)
  const logX = (x0, x1, y, z) => { const L = x1 - x0; if (L < .1) return; const m = mesh(new THREE.CylinderGeometry(r0, r0, L, 14), [logMat, endMat, endMat], { pos: [(x0 + x1) / 2, y, z], rot: [0, 0, PI / 2], parent: cab, ol: true, olt: .006 }); return m; };
  const logZ = (z0, z1, y, x) => mesh(new THREE.CylinderGeometry(r0, r0, z1 - z0, 14), [logMat, endMat, endMat], { pos: [x, y, (z0 + z1) / 2], rot: [PI / 2, 0, 0], parent: cab, ol: true, olt: .006 });
  for (let i = 0; i < rows; i++) { const y = .6 + i * r0 * 1.85, ox = (i % 2) * r0;
    // frente com aberturas
    let segs = [[-LW / 2 - .3, LW / 2 + .3]]; holes.forEach(([a, b, y0, y1]) => { if (y > y0 && y < y1) segs = segs.flatMap(([p, q]) => (b <= p || a >= q) ? [[p, q]] : [[p, a], [b, q]]); });
    segs.forEach(([p, q]) => logX(p, q, y + ox * .0, LD / 2)); logX(-LW / 2 - .3, LW / 2 + .3, y, -LD / 2);
    logZ(-LD / 2 - .3, LD / 2 + .3, y + r0 * .9, -LW / 2); logZ(-LD / 2 - .3, LD / 2 + .3, y + r0 * .9, LW / 2); }
  const wallTop = .6 + rows * r0 * 1.85;
  // empenas (tábuas) nas laterais
  const gable = new THREE.Shape(); gable.moveTo(-LD / 2 - .2, 0); gable.lineTo(LD / 2 + .2, 0); gable.lineTo(0, 1.9); gable.closePath();
  [-LW / 2, LW / 2].forEach(x => mesh(new THREE.ExtrudeGeometry(gable, { depth: .08, bevelEnabled: false }), toon(0xffffff, { map: plank }), { pos: [x - .04, wallTop, 0], rot: [0, PI / 2, 0], parent: cab, ol: true, olt: .008 }));
  // telhado de telhas com beiral e cumeeira
  const slope = Math.atan2(1.9, LD / 2 + .2), rl = Math.hypot(1.9, LD / 2 + .2) + .5;
  [-1, 1].forEach(sd => { const rp = group(cab, [0, wallTop + .95, sd * (LD / 4 + .1)]); rp.rotation.x = sd * slope;
    box(LW + 1.2, .1, rl, toon(0xffffff, { map: shingleT }), { pos: [0, 0, 0], parent: rp, ol: true, olt: .012 }); box(LW + 1.25, .18, .12, toon(0x3a2416), { pos: [0, -.05, sd * rl / 2], parent: rp }); });
  cyl(.12, .12, LW + 1.3, toon(0x3a2416), { pos: [0, wallTop + 1.95, 0], rot: [0, 0, PI / 2], parent: cab });
  // chaminé de pedra
  box(.9, wallTop + 3.0, .9, toon(0xffffff, { map: stoneT }), { pos: [LW / 2 + .5, (wallTop + 3.0) / 2, -.8], parent: cab, ol: true, olt: .015 }); box(1.1, .16, 1.1, toon(0x4a4440), { pos: [LW / 2 + .5, wallTop + 3.05, -.8], parent: cab });
  s.smoke = makeParticles({ n: 60, size: 1.2, color: 0xcfc4b8, tex: glowTex(), box: [1.5, 7, 1.5], vel: [.3, .8, 0], wob: .3, opacity: .25, seed: 41 }); s.add(s.smoke);
  // porta de tábuas, dobradiças, maçaneta; relógio grande sobre a porta
  const door = group(cab, [-.8, 0, LD / 2 + .02]); box(.9, 1.9, .08, toon(0xffffff, { map: plank }), { pos: [0, 1.05, 0], parent: door, ol: true, olt: .006 });
  [.5, 1.55].forEach(y => box(.6, .07, .02, toon(0x1a1a1a), { pos: [-.12, y, .05], parent: door })); mesh(new THREE.SphereGeometry(.04, 10, 8), toon(0xc9a24a), { pos: [.3, 1.0, .07], parent: door });
  box(1.1, .12, .2, toon(0x3a2416), { pos: [-.8, 2.12, LD / 2 + .05], parent: cab }); [-1.3, -.3].forEach(x => box(.1, 2.1, .18, toon(0x3a2416), { pos: [x, 1.05, LD / 2 + .05], parent: cab }));
  s.bigClock = group(cab, [-.8, 2.7, LD / 2 + .18]); cyl(.42, .42, .1, toon(0x5a3a22), { rot: [PI / 2, 0, 0], parent: s.bigClock, ol: true, olt: .008 }, 32);
  mesh(new THREE.CircleGeometry(.36, 32), basic(0xffffff, { map: canvasTex(256, 256, (g, w) => { const c = w / 2; g.fillStyle = '#f2e8d0'; g.beginPath(); g.arc(c, c, c - 4, 0, TAU); g.fill(); g.fillStyle = '#2a1c14'; g.font = '700 30px RC'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - PI / 2; g.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], c + Math.cos(a) * (c - 30), c + Math.sin(a) * (c - 30)); } }) }), { pos: [0, 0, .055], parent: s.bigClock, shadow: false });
  s.bcM = group(s.bigClock, [0, 0, .06]); box(.03, .28, .01, basic(0x1a120c), { pos: [0, .13, 0], parent: s.bcM, shadow: false }); s.bcH = group(s.bigClock, [0, 0, .065]); box(.04, .18, .01, basic(0x1a120c), { pos: [0, .08, 0], parent: s.bcH, shadow: false });
  // janelas com moldura, vidro aceso, venezianas e floreiras
  s.wins = [[1.35, 1.6], [-2.2, 1.6]].map(([x, y]) => { const w = group(cab, [x, y, LD / 2 + .04]); const glass = box(1.0, .8, .03, basic(0xffc070), { parent: w, shadow: false });
    [[0, .45, 1.2, .1], [0, -.45, 1.2, .12], [-.55, 0, .1, 1.0], [.55, 0, .1, 1.0], [0, 0, .05, .8], [0, 0, 1.0, .05]].forEach(([px, py, bw, bh]) => box(bw, bh, .08, toon(0x3a2416), { pos: [px, py, .04], parent: w }));
    [-1, 1].forEach(sd => { const sh = box(.5, .9, .04, toon(0x3a6a6a), { pos: [sd * .82, 0, .05], parent: w, ol: true, olt: .005 }); for (let k = 0; k < 5; k++) box(.44, .03, .02, toon(0x2a4a4a), { pos: [sd * .82, -.35 + k * .17, .08], parent: w }); });
    box(1.1, .2, .26, toon(0x6a4026), { pos: [0, -.58, .14], parent: w, ol: true, olt: .005 }); for (let k = 0; k < 9; k++) mesh(new THREE.SphereGeometry(.06, 8, 6), basic([0xf05a7a, 0xf6e05a, 0xffffff, 0xb08af0][k % 4]), { pos: [-.45 + k * .11, -.42, .16], parent: w, shadow: false });
    for (let k = 0; k < 7; k++) mesh(new THREE.SphereGeometry(.08, 8, 6), toon(0x4a7a3a), { pos: [-.4 + k * .13, -.48, .12], parent: w, shadow: false }); w.glass = glass; return w; });
  // varanda: deck, degraus, postes, corrimão com balaústres, telhadinho
  const porch = group(cab, [0, 0, LD / 2]); box(LW + .4, .16, 1.8, toon(0xffffff, { map: plank }), { pos: [0, .45, .9], parent: porch, ol: true, olt: .008 });
  [0, 1].forEach(k => box(1.2, .14, .35, toon(0x5a3a22), { pos: [-.8, .15 + k * .15, 1.95 - k * .3], parent: porch }));
  [-LW / 2, -1.6, .0, LW / 2].forEach(x => cyl(.08, .09, 2.2, toon(0x5a3a22), { pos: [x, 1.5, 1.7], parent: porch, ol: true, olt: .006 }));
  [[-LW / 2, -1.6], [0, LW / 2]].forEach(([a, b]) => { box(b - a, .08, .1, toon(0x5a3a22), { pos: [(a + b) / 2, 1.3, 1.7], parent: porch }); for (let x = a + .18; x < b - .1; x += .2) box(.04, .7, .04, toon(0x6a4428), { pos: [x, .9, 1.7], parent: porch }); });
  const pr = group(porch, [0, 2.65, 1.0]); pr.rotation.x = .28; box(LW + .8, .08, 2.2, toon(0xffffff, { map: shingleT }), { parent: pr, ol: true, olt: .01 });
  // lampião, cadeira de balanço, barril, caixote, placa, sinos de engrenagem
  s.lantern = group(porch, [-1.55, 2.2, 1.55]); cyl(.004, .004, .3, basic(0x2a1a10), { pos: [0, .15, 0], parent: s.lantern, shadow: false }); box(.18, .26, .18, toon(0x2a2a2a), { pos: [0, -.12, 0], parent: s.lantern }); s.lanternL = box(.13, .2, .13, basic(0xffc060), { pos: [0, -.12, 0], parent: s.lantern, shadow: false });
  s.lanternG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffa040, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); s.lanternG.scale.setScalar(1.2); s.lanternG.position.set(0, -.12, 0); s.lantern.add(s.lanternG);
  s.lanternP = new THREE.PointLight(0xffa050, 3, 6, 1.5); s.lanternP.position.set(0, -.2, 0); s.lantern.add(s.lanternP);
  const chair = group(porch, [1.3, .53, .9]); chair.rotation.y = -.5; box(.5, .05, .5, toon(0x6a4026), { pos: [0, .4, 0], parent: chair }); box(.5, .6, .05, toon(0x6a4026), { pos: [0, .75, -.25], parent: chair, ol: true, olt: .004 });
  [-.22, .22].forEach(x => { mesh(new THREE.TorusGeometry(.35, .025, 6, 20, PI * .6), toon(0x4a2c18), { pos: [x, .05, 0], rot: [0, PI / 2, -PI * .8], parent: chair }); box(.04, .4, .04, toon(0x4a2c18), { pos: [x, .2, .2], parent: chair }); box(.04, .4, .04, toon(0x4a2c18), { pos: [x, .2, -.2], parent: chair }); });
  const barrel = group(porch, [2.6, .53, 1.2]); cyl(.28, .3, .7, toon(0x7a4a28), { pos: [0, .35, 0], parent: barrel, ol: true, olt: .006 }, 18); [.1, .6].forEach(y => mesh(new THREE.TorusGeometry(.29, .015, 6, 24), toon(0x2a2a2a), { pos: [0, y, 0], rot: [PI / 2, 0, 0], parent: barrel }));
  const crate = group(porch, [2.0, .53, .6]); box(.5, .4, .4, toon(0xffffff, { map: plank }), { pos: [0, .2, 0], parent: crate, ol: true, olt: .005 }); for (let i = 0; i < 4; i++) mesh(gearGeo(9, .06 + i * .01, .05, .01, .015), toon(0xd9b25a), { pos: [-.15 + i * .1, .42, 0], rot: [-PI / 2 + .3, 0, i], parent: crate, shadow: false });
  const sign = group(porch, [.6, 2.25, 1.75]); [-.35, .35].forEach(x => cyl(.004, .004, .25, basic(0x2a1a10), { pos: [x, .12, 0], parent: sign, shadow: false }));
  box(1.0, .32, .05, toon(0x5a3a22), { pos: [0, -.1, 0], parent: sign, ol: true, olt: .005 }); paintedPlane(sign, .96, .28, canvasTex(512, 150, (g, w, h) => { g.fillStyle = '#6a4428'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c878'; g.font = '900 54px RC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RELOJOARIA TOLEDO', w / 2, h / 2 + 4); }), [0, -.1, .03], { basic: false, alpha: false });
  s.chime = group(porch, [-2.4, 2.3, 1.6]); for (let i = 0; i < 4; i++) { const b = group(s.chime, [(i - 1.5) * .09, 0, 0]); cyl(.003, .003, .25 + i * .05, basic(0x2a1a10), { pos: [0, -.12 - i * .025, 0], parent: b, shadow: false }); mesh(gearGeo(8, .045, .036, .008, .01), toon(0xd9b25a), { pos: [0, -.28 - i * .05, 0], parent: b }); b.ph = i; }
  // lenha, toco com machado, cerca, caminho de pedras
  for (let i = 0; i < 14; i++) logZ(-1.2 + 0, -.2, .15 + Math.floor(i / 5) * .26, LW / 2 + 1.1 + (i % 5) * .27 - .55).position.y = .14 + Math.floor(i / 5) * .26;
  const stump = group(s, [4.2, 0, 1.4]); cyl(.32, .38, .45, [logMat, endMat, endMat], { pos: [0, .22, 0], parent: stump, ol: true, olt: .006 }, 16);
  const axe = group(stump, [0, .45, 0]); axe.rotation.set(.0, .4, -.5); cyl(.025, .025, .7, toon(0x8a5a32), { pos: [0, .3, 0], parent: axe }); box(.22, .12, .02, toon(0x9aa0a8), { pos: [.08, .02, 0], parent: axe, ol: true, olt: .004 });
  for (let z = 6, k = 0; z < 18; z += 2.4, k++) [-2.8, 1.2].forEach(x => { cyl(.06, .07, 1.1, toon(0x7a5030), { pos: [x, .55, z], parent: s }, 6); [.4, .85].forEach(y => box(.05, .07, 2.4, toon(0x8a6038), { pos: [x, y, z + 1.2], rot: [0, 0, (k % 2 - .5) * .05], parent: s })); });
  for (let i = 0; i < 14; i++) cyl(.28 + R() * .1, .3 + R() * .1, .05, toon(0x9c958a), { pos: [-.8 + Math.sin(i * .7) * .25, .025, 1.4 + i * .9], parent: s, ol: true, olt: .006 }, 9);
  // vegetação: arbustos, flores, pedras, pinheiros e árvores
  for (let i = 0; i < 18; i++) { const b = group(s, [(R() > .5 ? 1 : -1) * (3.6 + R() * 6), 0, -6 + R() * 12]); for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(.3 + R() * .25, 10, 8), toon([0x4a7a3a, 0x5a8a42, 0x3a6a30][k % 3]), { pos: [(R() - .5) * .6, .25 + R() * .2, (R() - .5) * .5], parent: b, ol: true, olc: 0xe0f0b0, olt: .01 });
    for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(.05, 6, 4), basic([0xf6e05a, 0xf08ab0, 0xffffff][k % 3]), { pos: [(R() - .5) * .7, .5 + R() * .2, (R() - .5) * .6], parent: b, shadow: false }); }
  for (let i = 0; i < 20; i++) mesh(new THREE.DodecahedronGeometry(.18 + R() * .35), toon(0x8a857c), { pos: [(R() - .5) * 26, .08, -10 + R() * 26], scale: [1, .55, 1], parent: s, ol: true, olt: .01 });
  for (let i = 0; i < 26; i++) { const a = R() * TAU, rr = 10 + R() * 18; const x = Math.cos(a) * rr, z = Math.sin(a) * rr - 8; if (i % 2) tree(s, [x, 0, z], 1.2 + R() * .9); else { const pn = group(s, [x, 0, z]); const hh = 3 + R() * 3; cyl(.12, .16, hh * .4, toon(0x4a2c18), { pos: [0, hh * .2, 0], parent: pn }); for (let k = 0; k < 4; k++) mesh(new THREE.ConeGeometry(hh * (.32 - k * .06), hh * .4, 9), toon([0x2f5a34, 0x3a6a3a][k % 2]), { pos: [0, hh * (.38 + k * .17), 0], parent: pn, ol: true, olc: 0xd0f0b0, olt: .02 }); } }
  [[-40, -70, 26, 30], [20, -80, 30, 36], [60, -60, 22, 24], [-10, -110, 50, 46]].forEach(([x, z, rr, hh]) => { mesh(new THREE.ConeGeometry(rr, hh, 18), toon(0x6a7a9a), { pos: [x, hh / 2 - 3, z - 20], parent: s }); mesh(new THREE.ConeGeometry(rr * .32, hh * .3, 18), toon(0xf4f6f8), { pos: [x, hh * .86 - 3, z - 20], parent: s }); });
  s.rain = makeParticles({ n: 900, size: .1, color: 0xdfe8f0, tex: canvasTex(16, 64, (g) => { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(7, 0, 2, 64); }), box: [14, 10, 14], vel: [-1, -16, 0], opacity: .5, seed: 52 }); s.add(s.rain);
  s.l = lights(s, { hemi: [0xffe0c0, 0x4a5a3a, .6], dir: [0xffc88a, .8], dpos: [-12, 8, 8], box: 14 });
  s.onShow = (o) => { const st = !!o.storm; scene.background = st ? (G.stormBg ||= gradientBg([[0, '#1a2030'], [1, '#4a5060']])) : skyGold; s.l.h.intensity = st ? .7 : 1.3; s.l.d.intensity = st ? .5 : 1.4; s.l.d.color.set(st ? 0x9fb0d0 : 0xffc88a);
    s.rain.visible = st; if (st) s.rain.update(FR.t, [0, 4, 0]); s.smoke.update(FR.t, [LW / 2 + .5, 8, -4.8]);
    s.lanternP.intensity = 3 + Math.sin(FR.t * 9) * .4; s.lanternG.material.opacity = .55 + Math.sin(FR.t * 7) * .08; s.lantern.rotation.z = Math.sin(FR.t * 1.4) * (st ? .15 : .04);
    s.chime.children.forEach(b => b.rotation.z = Math.sin(FR.t * (st ? 4 : 2) + b.ph) * (st ? .3 : .1));
    const stop = o.clockStop ?? null; const ct = stop ?? FR.t; s.bcM.rotation.z = -ct * .6; s.bcH.rotation.z = -ct * .05; };
}
// INTERIOR
const CLOCKS = [];
{ const s = newSet('cabinIn', [1800, 0, 0], gradientBg([[0, '#1a120c'], [1, '#2a1c12']]));
  plane(12, 12, toon(0xffffff, { map: woodTex('#5a3a24', 'rgba(30,15,8,.4)', [5, 5]) }), { parent: s });
  const wall = toon(0xffffff, { map: woodTex('#6a4a30', 'rgba(40,20,10,.3)', [3, 1]) });
  box(8, 3.2, .2, wall, { pos: [0, 1.6, -3], parent: s }); [-4, 4].forEach(x => box(.2, 3.2, 7, wall, { pos: [x, 1.6, .5], parent: s })); box(8, .2, 7, toon(0x3a2418), { pos: [0, 3.2, .5], parent: s });
  [-2.4, 0, 2.4].forEach(x => box(.18, .18, 7, toon(0x3a2418), { pos: [x, 3.05, .5], parent: s }));
  // relógios nas paredes (mostrador pintado + ponteiros reais)
  const faces = [0, 1, 2, 3].map(st => canvasTex(256, 256, (g, w) => { const c = w / 2; g.fillStyle = ['#f4ead2', '#e8e0c8', '#f6f0e0', '#e0d0a8'][st]; g.beginPath(); g.arc(c, c, c - 6, 0, TAU); g.fill();
    g.strokeStyle = ['#5a3a22', '#2a2a2a', '#8a6a2a', '#3a2a4a'][st]; g.lineWidth = 12; g.stroke(); g.fillStyle = '#2a1c14'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillRect(c + Math.cos(a) * (c - 30) - 4, c + Math.sin(a) * (c - 30) - 4, i % 3 ? 6 : 12, i % 3 ? 6 : 12); } }));
  const rr = rng(9); const handM = basic(0x1a120c);
  const addClock = (p, rotY, rad) => { const c = group(s, p); c.rotation.y = rotY; cyl(rad, rad, .05, toon([0x5a3a22, 0x3a2a1a, 0x8a6a2a][CLOCKS.length % 3]), { rot: [PI / 2, 0, 0], parent: c, ol: true, olt: .005 }, 24);
    mesh(new THREE.CircleGeometry(rad * .9, 24), basic(0xffffff, { map: faces[CLOCKS.length % 4] }), { pos: [0, 0, .027], parent: c, shadow: false });
    const hh = group(c, [0, 0, .03]), mh = group(c, [0, 0, .034]); box(rad * .08, rad * .55, .006, handM, { pos: [0, rad * .25, 0], parent: hh, shadow: false }); box(rad * .05, rad * .8, .006, handM, { pos: [0, rad * .38, 0], parent: mh, shadow: false });
    c.hh = hh; c.mh = mh; c.ph = rr() * TAU; c.rate = .6 + rr() * .8; CLOCKS.push(c); return c; };
  for (let i = 0; i < 70; i++) addClock([-3.6 + (i % 14) * .55 + (rr() - .5) * .1, .9 + Math.floor(i / 14) * .45 + (rr() - .5) * .1, -2.88], 0, .13 + rr() * .08);
  for (let i = 0; i < 40; i++) addClock([-3.88, .9 + Math.floor(i / 10) * .5 + (rr() - .5) * .1, -2.2 + (i % 10) * .55], PI / 2, .13 + rr() * .07);
  for (let i = 0; i < 40; i++) addClock([3.88, .9 + Math.floor(i / 10) * .5 + (rr() - .5) * .1, -2.2 + (i % 10) * .55], -PI / 2, .13 + rr() * .07);
  // relógio de pêndulo grande
  const gf = group(s, [-1.2, 0, -2.7]); box(.7, 2.4, .4, toon(0x4a2a18), { pos: [0, 1.2, 0], parent: gf, ol: true, olt: .01 }); s.pend = group(gf, [0, 1.6, .22]); cyl(.01, .01, .9, toon(0xd9b25a), { pos: [0, -.45, 0], parent: s.pend }); cyl(.12, .12, .03, toon(0xd9b25a), { pos: [0, -.9, 0], rot: [PI / 2, 0, 0], parent: s.pend });
  addClock([-1.2, 2.05, -2.48], 0, .26);
  // bancada, lâmpadas, baú, cordas
  box(2.0, .08, .8, toon(0x6a4026), { pos: [1.4, .95, -2.4], parent: s, ol: true, olt: .01 }); [[.5, -2.1], [2.3, -2.1], [.5, -2.7], [2.3, -2.7]].forEach(([x, z]) => box(.08, .95, .08, toon(0x3a2416), { pos: [x, .47, z], parent: s }));
  for (let i = 0; i < 8; i++) { const gm = mesh(gearGeo(10, .06 + (i % 3) * .02, .05, .01, .015), toon(0xd9b25a), { pos: [.7 + i * .2, 1.0, -2.3 + (i % 2) * .1], rot: [-PI / 2, 0, i], parent: s, shadow: false }); }
  s.lamps = [[-2, 2.3, -1.0], [2, 2.3, .5], [0, 2.4, 1.6]].map(p => { const L = flame(s, p); L.l.intensity = 4; return L; });
  s.chest = group(s, [3.0, 0, 1.6]); box(.9, .5, .55, toon(0x6a3a1e), { pos: [0, .25, 0], parent: s.chest, ol: true, olt: .01 }); s.lid = group(s.chest, [0, .5, -.27]); box(.92, .1, .57, toon(0x7a4422), { pos: [0, .05, .28], parent: s.lid, ol: true, olt: .01 });
  [-.3, .3].forEach(x => box(.06, .52, .57, toon(0xc9a24a), { pos: [x, .26, 0], parent: s.chest }));
  s.scroll = paintedPlane(s.chest, .5, .62, bodyScrollTex, [0, .46, 0], { basic: false }); s.scroll.rotation.x = -PI / 2; s.scroll.visible = false;
  lights(s, { hemi: [0xffd0a0, 0x2a1a10, .55], dir: [0xffd8b0, .55], dpos: [2, 5, 4], box: 6 });
  // vidro e engrenagens para estourar
  s.shards = []; const qq = rng(19); for (let i = 0; i < 70; i++) { const m = mesh(i % 3 ? new THREE.TetrahedronGeometry(.03 + qq() * .04) : gearGeo(8, .04 + qq() * .03, .032, .008, .01), i % 3 ? toon(0xcfeeff, { transparent: true, opacity: .75 }) : toon(0xd9b25a), { parent: s, shadow: false });
    m.v = [(qq() - .5) * 5, qq() * 4 + 1, (qq() - .5) * 5]; m.w = [qq() * 12, qq() * 12, qq() * 12]; m.visible = false; s.shards.push(m); }
  s.rate = 1;   // velocidade dos ponteiros (negativo = rebobinando, 0 = parados)
  s.onShow = (o) => { const rate = o.clockRate ?? 1, tt = o.clockT ?? FR.t; CLOCKS.forEach(c => { const tick = Math.floor(tt * c.rate * 2) / 2; const a = rate === 0 ? c.ph : c.ph + (rate > 0 ? tick : tt * c.rate) * rate;
      c.mh.rotation.z = -a * .7; c.hh.rotation.z = -a * .06; });
    s.pend.rotation.z = rate === 0 ? 0 : Math.sin(tt * PI * rate) * .3; s.lamps.forEach((L, i) => { L.l.intensity = 4 + Math.sin(FR.t * 9 + i) * .6; L.f.scale.y = 1 + Math.sin(FR.t * 15 + i) * .12; });
    s.shards.forEach(m => m.visible = false); s.lid.rotation.x = -(o.lid ?? 0) * 1.6; s.scroll.visible = !!o.scroll; };
}
// detalhes do interior: troncos nas paredes, tapete, prateleiras, painel de ferramentas, vitrine de relógios, lamparina, janelas, planta técnica
{ const s = SETS.cabinIn, R = rng(303);
  const logT = canvasTex(512, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8a5e38'); gr.addColorStop(.5, '#6a4426'); gr.addColorStop(1, '#3a2412'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(5);
    for (let i = 0; i < 22; i++) { g.strokeStyle = `rgba(${r() > .5 ? '40,22,10' : '160,110,70'},.4)`; g.lineWidth = 1 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .7, y - 6, w, y); g.stroke(); } }, [3, 1]);
  const logM = toon(0xffffff, { map: logT });
  for (let i = 0; i < 10; i++) { const y = .16 + i * .3; mesh(new THREE.CylinderGeometry(.15, .15, 8, 12), logM, { pos: [0, y, -2.92], rot: [0, 0, PI / 2], parent: s, shadow: false });
    [-3.92, 3.92].forEach(x => mesh(new THREE.CylinderGeometry(.15, .15, 7, 12), logM, { pos: [x, y, .5], rot: [PI / 2, 0, 0], parent: s, shadow: false })); }
  // tapete
  const rug = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#7a2420'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); g.strokeStyle = '#2a3a6a'; g.lineWidth = 16; g.strokeRect(44, 44, w - 88, h - 88);
    g.fillStyle = '#d9a441'; for (let i = 0; i < 6; i++) { g.save(); g.translate(w / 2, h / 2); g.rotate(i / 6 * TAU); g.beginPath(); g.ellipse(50, 0, 50, 16, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#2a3a6a'; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, TAU); g.fill();
    for (let x = 0; x < w; x += 12) { g.fillStyle = '#e8d8b0'; g.fillRect(x, 0, 4, 10); g.fillRect(x, h - 10, 4, 10); } });
  mesh(new THREE.PlaneGeometry(3.4, 2.6), toon(0xffffff, { map: rug }), { pos: [0, .012, .6], rot: [-PI / 2, 0, 0], parent: s, shadow: false });
  // prateleiras com potes, livros e engrenagens (parede esquerda, baixa)
  [[-3.75, .7, -1.6], [-3.75, 1.05, -1.6]].forEach(([x, y, z]) => { box(.3, .04, 1.6, toon(0x5a3a22), { pos: [x, y, z], parent: s, ol: true, olt: .004 });
    for (let k = 0; k < 7; k++) { const t = R(); if (t < .4) cyl(.05, .05, .12 + R() * .06, toon(t < .2 ? 0x6fa0b8 : 0xc9a24a, { transparent: true, opacity: .85 }), { pos: [x, y + .09, z - .7 + k * .22], parent: s }, 10);
      else if (t < .75) box(.18, .2 + R() * .08, .05, toon([0x8a2a2a, 0x2a4a6a, 0x3a5a2a, 0x6a4a2a][k % 4]), { pos: [x, y + .12, z - .7 + k * .22], parent: s }); else mesh(gearGeo(9, .07, .055, .01, .015), toon(0xd9b25a), { pos: [x + .05, y + .1, z - .7 + k * .22], rot: [0, PI / 2, 0], parent: s }); } });
  // painel de ferramentas e planta técnica sobre a bancada
  paintedPlane(s, 1.6, 1.0, pegboardTex(), [1.4, 1.75, -2.75], { basic: false, alpha: false });
  const bp = paintedPlane(s, .7, .5, blueprintTex(), [1.2, 1.0, -2.35], { basic: false, alpha: false }); bp.rotation.set(-PI / 2, 0, .15);
  const lamp = group(s, [2.1, .99, -2.5]); cyl(.08, .1, .03, toon(0x2a2a2a), { parent: lamp }); cyl(.012, .012, .45, toon(0x2a2a2a), { pos: [0, .22, 0], rot: [0, 0, .3], parent: lamp }); s.benchL = mesh(new THREE.ConeGeometry(.1, .12, 16, 1, true), toon(0x3a6a6a, { side: THREE.DoubleSide }), { pos: [-.12, .44, 0], rot: [0, 0, 2.5], parent: lamp });
  const bl = new THREE.PointLight(0xffd8a0, 2.2, 3, 1.5); bl.position.set(-.16, .38, 0); lamp.add(bl);
  // vitrine de relógios de bolso (parede direita)
  const vit = group(s, [3.6, 0, -2.2]); box(.5, 1.2, .9, toon(0x4a2a18), { pos: [0, .6, 0], parent: vit, ol: true, olt: .008 }); box(.46, .9, .86, toon(0xcfeeff, { transparent: true, opacity: .25 }), { pos: [-.02, 1.6, 0], parent: vit, shadow: false });
  box(.5, .05, .9, toon(0x4a2a18), { pos: [0, 2.07, 0], parent: vit }); for (let k = 0; k < 9; k++) cyl(.045, .045, .015, toon(0xd9a441, { emissive: 0x3a2008, emissiveIntensity: .3 }), { pos: [-.05, 1.3 + Math.floor(k / 3) * .25, -.3 + (k % 3) * .3], rot: [0, 0, PI / 2], parent: vit }, 16);
  // lamparina pendurada no teto
  s.oil = group(s, [-.2, 2.6, .4]); cyl(.004, .004, .5, basic(0x2a1a10), { pos: [0, .25, 0], parent: s.oil, shadow: false }); mesh(new THREE.SphereGeometry(.1, 14, 10), toon(0xffe0a0, { transparent: true, opacity: .8, emissive: 0xffb050, emissiveIntensity: .8 }), { parent: s.oil });
  cyl(.12, .06, .06, toon(0x3a2a1a), { pos: [0, .1, 0], parent: s.oil }); const ol = new THREE.PointLight(0xffc070, 3.5, 7, 1.4); s.oil.add(ol); s.oilL = ol;
  const og = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffa040, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); og.scale.setScalar(1.4); s.oil.add(og);
  // banquinho, caixote, vassoura, cortinas da janela, teias de aranha nos cantos
  const st = group(s, [.6, 0, -1.6]); cyl(.18, .18, .05, toon(0x6a4026), { pos: [0, .5, 0], parent: st }); [0, 2.1, 4.2].forEach(a => cyl(.02, .025, .5, toon(0x4a2c18), { pos: [Math.cos(a) * .12, .25, Math.sin(a) * .12], parent: st }));
  const cr = group(s, [-3.2, 0, 1.8]); box(.6, .45, .5, toon(0x7a5232), { pos: [0, .22, 0], parent: cr, ol: true, olt: .005 }); box(.55, .4, .45, toon(0x7a5232), { pos: [0, .67, .02], rot: [0, .2, 0], parent: cr, ol: true, olt: .005 });
  paintedPlane(s, 1.1, .9, windowViewTex(), [-3.8, 1.8, 1.9], { rotY: PI / 2, basic: true, alpha: false }); [[-3.78, 1.8, 1.25], [-3.78, 1.8, 2.55]].forEach(p => box(.04, 1.1, .35, toon(0x8a2a22), { pos: p, parent: s }));
  [[-3.85, 3.0, -2.85], [3.85, 3.0, -2.85]].forEach(([x, y, z]) => { for (let k = 0; k < 6; k++) { const a = k / 6 * PI / 2; cyl(.002, .002, .5, basic(0xd8d8d8, { transparent: true, opacity: .5 }), { pos: [x - Math.sign(x) * Math.cos(a) * .2, y - Math.sin(a) * .2, z + .02], rot: [0, 0, a + (x > 0 ? PI / 2 : 0)], parent: s, shadow: false }); } });
  // poeira dourada no ar
  s.motes = makeParticles({ n: 120, size: .03, color: 0xffe0a0, box: [7, 3, 6], vel: [.03, .02, 0], wob: .2, opacity: .7, add: true, seed: 61 }); s.add(s.motes);
  const prev = s.onShow; s.onShow = (o) => { prev(o); s.motes.update(FR.t, [0, 1.5, .5]); s.oil.rotation.z = Math.sin(FR.t * 1.1) * .04; s.oilL.intensity = 3.5 + Math.sin(FR.t * 8) * .3; };
}
// LUTA v2: relógio de pêndulo de parede (o pêndulo é cortado quando o Davi bate na parede, plano 23) e rachadura no chão (plano 24)
const CUT_T = () => T0[23] + 4.6, CRACK_T = () => T0[24] + 7.6;
{ const s = SETS.cabinIn; const g = group(s, [-2.65, 0, -2.76]);
  box(.56, 1.7, .2, toon(0x5a3018), { pos: [0, 1.75, 0], parent: g, ol: true, olt: .008 }); box(.44, 1.0, .02, toon(0xcfeeff, { transparent: true, opacity: .18 }), { pos: [0, 1.45, .11], parent: g, shadow: false });
  cyl(.2, .2, .04, toon(0xd9b25a), { pos: [0, 2.3, .1], rot: [PI / 2, 0, 0], parent: g, ol: true, olt: .006 }, 24); mesh(new THREE.CircleGeometry(.17, 24), basic(0xf6efdc), { pos: [0, 2.3, .125], parent: g, shadow: false });
  s.wpend = group(g, [0, 2.05, .13]); cyl(.01, .01, .8, toon(0xd9b25a), { pos: [0, -.4, 0], parent: s.wpend }); cyl(.11, .11, .025, toon(0xe0b860, { emissive: 0x3a2008, emissiveIntensity: .3 }), { pos: [0, -.8, 0], rot: [PI / 2, 0, 0], parent: s.wpend, ol: true, olt: .005 }, 24);
  const crackT = canvasTex(512, 512, (q, w) => { const r = rng(41); q.lineCap = 'round'; q.lineJoin = 'round';
    const br = (x, y, a, L, wd, d) => { if (d > 3 || L < 12) return; let px = x, py = y; q.beginPath(); q.moveTo(px, py); for (let i = 0; i < 6; i++) { a += (r() - .5) * .7; px += Math.cos(a) * L / 6; py += Math.sin(a) * L / 6; q.lineTo(px, py); if (r() < .35) br(px, py, a + (r() - .5) * 1.6, L * .45, wd * .6, d + 1); }
      q.strokeStyle = 'rgba(18,8,4,.95)'; q.lineWidth = wd; q.stroke(); q.strokeStyle = 'rgba(190,140,90,.5)'; q.lineWidth = wd * .3; q.stroke(); };
    q.fillStyle = 'rgba(20,10,4,.6)'; q.beginPath(); q.arc(w / 2, w / 2, 30, 0, TAU); q.fill(); for (let i = 0; i < 9; i++) br(w / 2, w / 2, i / 9 * TAU + r() * .4, 120 + r() * 110, 9, 0); });
  s.crack = mesh(new THREE.PlaneGeometry(2.4, 2.4), basic(0xffffff, { map: crackT, transparent: true, depthWrite: false }), { pos: [-.85, .016, .95], rot: [-PI / 2, 0, 0], parent: s, shadow: false });
  const prev = s.onShow; s.onShow = (o) => { prev(o); const f = FR.t - CUT_T(), P = s.wpend;
    if (f < 0) { P.position.set(0, 2.05, .13); P.rotation.set(0, 0, o.clockRate === 0 ? 0 : Math.sin(FR.t * PI * (o.clockRate ?? 1)) * .22); }
    else { const land = .62, k = Math.min(f, land); P.position.set(0, Math.max(.06, 2.05 - 4.9 * k * k), .13 + Math.min(1, f / land) * .45); P.rotation.set(-PI / 2 * Math.min(1, f / land), 0, f < land ? Math.sin(f * 20) * .3 : 0); }
    const c = FR.t - CRACK_T(); s.crack.visible = c >= 0; if (c >= 0) s.crack.scale.setScalar(.25 + .75 * easeOut(clamp(c / .3))); };
}
// poças na frente da cabana (só com tempestade): refletem o dourado do Davi e o vermelho do Ramiro
{ const s = SETS.cabin; s.puddles = []; const pm = basic(0x1c2438, { transparent: true, opacity: .78, depthWrite: false });
  [[-1.3, 4.0, 1.0, .5], [1.3, 4.0, 1.0, .5], [0, 4.7, .7, .35], [-.3, 2.9, .6, .3], [2.4, 3.2, .5, .25]].forEach(([x, z, rx, rz]) => { const m = mesh(new THREE.CircleGeometry(1, 32), pm, { pos: [x, .02, z], rot: [-PI / 2, 0, 0], parent: s, shadow: false }); m.scale.set(rx, rz, 1); s.puddles.push(m); });
  s.pglow = [[-1.3, 4.0, 0xffb030], [1.3, 4.0, 0xff3020]].map(([x, z, c]) => { const m = mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshBasicMaterial({ map: glowTex(), color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), { pos: [x, .03, z], rot: [-PI / 2, 0, 0], parent: s, shadow: false }); return m; });
  const prev = s.onShow; s.onShow = (o) => { prev(o); const st = !!o.storm; s.puddles.forEach(m => m.visible = st); s.pglow.forEach((m, i) => { m.visible = st; m.material.opacity = (o.puddle ?? 0) * (.55 + .15 * Math.sin(FR.t * 5 + i * 2)); }); };
}
// contador de rebobinadas (cada Tic do Ramiro na luta)
const TICS = [[22, .08], [24, .9], [24, 3.3], [32, .08], [33, .1], [33, 1.75], [33, 3.3], [33, 3.7], [33, 4.1], [33, 8.6]];
function drawCounter() { const ts = TICS.map(([id, u]) => T0[id] + u), n = ts.filter(x => FR.t >= x).length; if (n) rewCounter(n, FR.t - ts[n - 1]); }
function burstShards(center, t, n = 70) { const s = SETS.cabinIn; s.shards.slice(0, n).forEach((m, i) => { if (t < 0 || t > 1.6) return; m.visible = true;
  m.position.set(center[0] + m.v[0] * t * .6, Math.max(.03, center[1] + m.v[1] * t - 4.9 * t * t), center[2] + m.v[2] * t * .6); m.rotation.set(m.w[0] * t, m.w[1] * t, m.w[2] * t); }); }

// =====================================================================
// OLHO DO REDEMOINHO (paisagem seca ao entardecer + vórtice gigante)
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

// =====================================================================
// LABORATÓRIO: bola de golfe, galope em fotos, redemoinho de poeira
// =====================================================================
const L2 = SETS.lab2;
{ const dimT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 16) for (let x = (y / 16 % 2) * 8; x < w; x += 16) { const gr = g.createRadialGradient(x - 2, y - 2, 1, x, y, 7); gr.addColorStop(0, '#c8c8c0'); gr.addColorStop(1, '#f4f4f0'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); } });
  L2.golf = group(L2, [140, 0, 0]); L2.ballS = mesh(new THREE.SphereGeometry(.42, 32, 20), toon(0xf4f4f0), { pos: [0, .7, 0], parent: L2.golf, ol: true, olt: .015 });
  L2.ballD = mesh(new THREE.SphereGeometry(.42, 32, 20), toon(0xffffff, { map: dimT }), { pos: [0, -.7, 0], parent: L2.golf, ol: true, olt: .015 });
  L2.dust = makeVortex(700, 0xc9a06a, .1); L2.dust.position.set(160, -1.2, 0); L2.add(L2.dust);
  L2.desert = cyl(3, 3, .05, toon(0xc9a06a), { pos: [160, -1.25, 0], parent: L2 }, 48);
  L2.sub.push(L2.golf, L2.dust, L2.desert);
}

// =====================================================================
// AMBIENTE DE CENA / PÓS
// =====================================================================
const LIVE = ['davi', 'monk', 'ramiro', 'kaelFull', 'apprentice'];
const FIGHT = [21, 22, 23, 24, 25, 31, 32, 33, 34];
window.POSTFX = ({ u, d, id }) => {
  if (davi().hiddenLeg && !spirit.g.visible) { davi().hiddenLeg.visible = true; davi().hiddenLeg = null; }
  liveCast(LIVE);
  if (spirit.g.visible) horseBillboard(spirit, camera, spirit.heading ?? 0);
  if (FR.rays && FR.grade !== GR.night) FR.ov.unshift(() => godRays(.5));
  if (FIGHT.includes(id)) FR.shake = Math.max(FR.shake || 0, .006);
  if (FR.rew) FR.ov.push(() => rewindFX(FR.rew));
  // tempestade: neblina na profundidade e relâmpago iluminando o cenário 3D (não só a tela)
  if (SETS.cabin.visible && FR.rain) { scene.fog = G.stormFog ||= new THREE.Fog(0x2c3448, 10, 46); const L = SETS.cabin.l; L.h.intensity += (FR.flash || 0) * 4; L.d.intensity += (FR.flash || 0) * 3; }
  // interior: feixes de luz da janela e halo da lamparina (volume)
  if (SETS.cabinIn.visible && !FR.panels && FR.grade !== GR_SEPIA) FR.ov.unshift(() => { godRays(.32); const c = proj(cwSet('cabinIn', [-.2, 2.6, .4]).toArray()); if (c[2] < 1) { ov.save(); ov.globalCompositeOperation = 'lighter';
    const g = ov.createRadialGradient(c[0], c[1], 10, c[0], c[1], 520); g.addColorStop(0, 'rgba(255,190,110,.22)'); g.addColorStop(1, 'rgba(255,190,110,0)'); ov.fillStyle = g; ov.fillRect(c[0] - 520, c[1] - 520, 1040, 1040);
    const g2 = ov.createLinearGradient(c[0], c[1], c[0], c[1] + 1100); g2.addColorStop(0, 'rgba(255,200,120,.12)'); g2.addColorStop(1, 'rgba(255,200,120,0)'); ov.fillStyle = g2; ov.beginPath(); ov.moveTo(c[0] - 30, c[1]); ov.lineTo(c[0] + 30, c[1]); ov.lineTo(c[0] + 420, c[1] + 1100); ov.lineTo(c[0] - 420, c[1] + 1100); ov.closePath(); ov.fill(); ov.restore(); } });
  if (FR.rain) FR.ov.push(() => rainFX(FR.rain, .18, FR.rainStill || 0, FR.rainT ?? FR.t));
  if (FIGHT.includes(id) && !FR.noCounter) FR.ov.push(drawCounter);
  if (FR.bars) FR.ov.push(() => bars(FR.bars));
};
// tingimento do cavalo junto com o resto

// ---- os planos ----
// relógio de bolso 3D do Ramiro
const WATCH = (() => { const g = new THREE.Group(); const gold = toon(0xd9a441, { emissive: 0x3a2008, emissiveIntensity: .2 });
  cyl(.11, .11, .03, gold, { rot: [PI / 2, 0, 0], parent: g, ol: true, olc: 0xfff0c0, olt: .006 }, 32);
  g.face = mesh(new THREE.CircleGeometry(.095, 32), basic(0xffffff, { map: canvasTex(256, 256, (q, w) => { const c = w / 2; q.fillStyle = '#f6efdc'; q.beginPath(); q.arc(c, c, c - 4, 0, TAU); q.fill(); q.fillStyle = '#2a1c14'; q.font = '700 30px RC'; q.textAlign = 'center'; q.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - PI / 2; q.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], c + Math.cos(a) * (c - 34), c + Math.sin(a) * (c - 34)); }
    q.strokeStyle = 'rgba(140,40,30,.8)'; q.lineWidth = 4; q.beginPath(); for (let i = 0; i < 120; i++) { const t = i / 120, a = t * 14, r = 4 + t * 50; q.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } q.stroke(); }) }), { pos: [0, 0, .016], parent: g, shadow: false });
  g.hh = group(g, [0, 0, .019]); g.mh = group(g, [0, 0, .021]); box(.008, .05, .002, basic(0x1a120c), { pos: [0, .022, 0], parent: g.hh, shadow: false }); box(.005, .075, .002, basic(0x1a120c), { pos: [0, .034, 0], parent: g.mh, shadow: false });
  g.crown = group(g, [0, .125, 0]); cyl(.016, .016, .025, gold, { parent: g.crown }, 12); mesh(new THREE.TorusGeometry(.018, .004, 6, 16), gold, { pos: [0, .022, 0], parent: g.crown });
  for (let i = 0; i < 8; i++) mesh(new THREE.TorusGeometry(.012, .003, 6, 12), gold, { pos: [.01 * i, .16 + i * .02, 0], rot: [0, i % 2 ? PI / 2 : 0, 0], parent: g });
  scene.add(g); EXTRA.push(g); g.set = (p, a, scale = 1, crownA = 0) => { g.visible = true; g.position.copy(p); g.scale.setScalar(scale); g.mh.rotation.z = -a; g.hh.rotation.z = -a / 12; g.crown.rotation.y = crownA; g.lookAt(camera.position); }; return g; })();
const sil = (H2, col = 0x14141c) => { H2.tintFix = col; };

// 1 — gancho: "E se tu pudesse voltar 6 segundos… e ninguém conseguisse te encostar?"
SH[1] = ({ u, d }) => {
  show('cabinIn', { clockRate: u > 1.6 && u < 2.6 ? -6 : 1 }); FR.grade = { ...GR.warm, vig: .7 }; FR.bloom = .9;
  ramiroHand.visible = true; ramiroHand.scale.setScalar(1); ramiroHand.position.set(...wp('cabinIn', [0, 1.1, 1.2])); ramiroHand.rotation.set(-.35, .3, 0);
  cam('cabinIn', [1.0 - u * .05, 3.1, 4.3 - u * .12], [0, 1.12, 1.0], { fov: 32, ap: .003 }); scene.updateMatrixWorld(true);
  const p = palmPoint(ramiroHand, camera, .22); const rw = u > 1.6 && u < 2.6; const a = rw ? 40 - (u - 1.6) * 60 : u * 2 + 40; WATCH.set(p, a, 4.2, rw ? -u * 30 : 0);
  if (rw) FR.rew = sm(1.6, 1.75, u) * (1 - sm(2.45, 2.6, u));
  FR.ov.push(() => { const c = proj(p.toArray()); if (u > 3.5) { ov.save(); ov.globalAlpha = sm(3.5, 3.7, u); ov.strokeStyle = '#ffffff'; ov.lineWidth = 8; ov.beginPath(); ov.arc(c[0], c[1], 260, 0, TAU); ov.stroke(); line([[c[0] - 180, c[1] - 180], [c[0] + 180, c[1] + 180]], { color: '#ff4a3a', w: 12 }); ov.restore(); }
    onoma('TIC', W * .75, H * .3, FR.t - u + 1.55, { size: 110, rot: .1, dur: .4, c1: '#ffffff', c2: '#cfd8ff' }); });
};
// 2 — recap: o Kael fugiu com o pergaminho
SH[2] = ({ u, d }) => {
  const WT = [.6, 3.45, -4.45], camP = [.2, .9, 1.4]; const dir = WT.map((v, i) => v - camP[i]); dir[1] += .85; const n = Math.hypot(...dir);
  show('court', { night: true, moonAt: camP.map((v, i) => v + dir[i] / n * 34 + (i === 1 ? .6 : 0)) }); FR.grade = GR.night; FR.bloom = 1.0; FR.dust = false;
  const K = CH.kael; put(K, 'court', WT, 0); pose(K, { lsh: [-2.4, 0, .4], lel: [-.4, 0, 0], rsh: [-.8, 0, -.3], rel: [-1.2, 0, 0] }); face(K, { eyes: 'dot', brows: 'angry' });
  scene.updateMatrixWorld(true); const sc = C.bodyScroll; sc.visible = true; sc.scale.setScalar(.9); sc.position.copy(C.worldToLocal(worldOf(K.ltip).add(new THREE.Vector3(0, .16, .2)))); rot2cam(sc);
  const k = ease(u / d); cam('court', [camP[0], camP[1] + k * .2, camP[2] + k * .4], [WT[0], 4.3, WT[2]], { fov: 34, ap: .0008 });
  FR.ov.push(() => filmFX(.5));
};
// 3 — na manhã seguinte, o monge derreteu o sino do mosteiro
SH[3] = ({ u, d }) => {
  const s = show('forge'); FR.grade = { ...GR.warm, tint: [1.1, .98, .85] }; FR.bloom = 1.1; FR.dust = false;
  put(monk(), 'forge', [.55, 0, -.05], -.9); pose(monk(), { rsh: [-1.3, 0, -.4], rel: [-.6, 0, 0], lsh: [-1.1, 0, .3], lel: [-.6, 0, 0], spine: [.2, 0, 0] }); face(monk(), { eyes: 'squint', brows: 'neutral' });
  const pour = sm(1.0, 2.2, u); s.crucible.rotation.z = pour * .9; s.moldFill.forEach(m => m.scale.setScalar(Math.max(.01, sm(1.6, 2.8, u))));
  const k = ease(u / d); cam('forge', [lerp(2.6, 2.2, k), 1.8, lerp(3.4, 3.0, k)], [-.2, .9, -.6], { fov: 42, ap: .002 });
  FR.ov.push(() => { if (pour > .3) { const a = proj(cwSet('forge', [.25, 1.12, -.6]).toArray()), b = proj(cwSet('forge', [-.4, .9, -.55]).toArray()); glowStroke(() => { ov.moveTo(a[0], a[1]); ov.quadraticCurveTo(a[0] - 40, (a[1] + b[1]) / 2, b[0], b[1]); }, ['#fff6c0', '#ffb030', '#ff6a10'], 16, 30, pour); sparkBurst(b[0], b[1], 80, 20, pour, ['#fff6c0', '#ffb030', '#ff6a10'], 5); }
    ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(W * .3, H * .6, 20, W * .3, H * .6, 700); g.addColorStop(0, 'rgba(255,140,40,.25)'); g.addColorStop(1, 'rgba(255,140,40,0)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); ov.restore(); });
};
// 4 — "o mesmo sino que marcou o ritmo do Davi por um ano" (lembrança da Parte 1)
SH[4] = ({ u, d }) => {
  const s = show('court'); FR.grade = GR_SEPIA; FR.dust = true;
  put(davi(), 'court', [1.0, .12, .6], -.52); pose(davi(), { ...SIT_CROSS, rsh: [-2.3, 0, -.2], rel: [-.6, 0, 0], lsh: [-.4, 0, .3], lel: [-1.2, 0, 0], head: [.25, 0, 0] }); face(davi(), { eyes: 'squint', brows: 'angry' });
  scene.updateMatrixWorld(true); placeStone(worldOf(davi().rtip).add(new THREE.Vector3(0, .06, 0)), u * 30, .8);
  put(monk(), 'court', [3.3, 0, -2.0], -.9); const hit = (u % 1); pose(monk(), { rsh: [-1.3 + Math.max(0, .6 - hit * 3), 0, -.3], rel: [-.5, 0, 0], lsh: [-.3, 0, .1] }); s.bell.rotation.z = Math.exp(-hit * 4) * Math.sin(hit * 12) * .12;
  cam('court', [-.6, 1.55, 3.4], [1.6, 1.0, .2], { fov: 40 });
  FR.ov.push(() => { const [x, y] = proj(wp('court', [4, 2.4, -2.8])); for (let i = 0; i < 3; i++) { const ph = hit + i * .18; if (ph < 1) circle(x, y, 40 + ph * 260, { stroke: '#ffe6a0', w: 6, a: (1 - ph) * .7 }); } filmFX(1); txt('PARTE 1', W / 2, 260, { size: 50, color: '#f3e2c0' }); });
};
// 5 — duas esferas de bronze; o Davi, relojoeiro, grava os sulcos em espiral
SH[5] = ({ u, d }) => {
  if (u < 1.9) { show('forge'); FR.grade = { ...GR.warm, tint: [1.1, .98, .85] }; FR.bloom = 1.2; FR.dust = false; const cool = sm(.2, 1.8, u);
    [-.11, .11].forEach((x, i) => placeSph(i, cwSet('forge', [1.6 + x * 1.6, .9, -.2]), 0, 1, .9 - cool * .5));
    SPH.forEach(sp => sp.ball.material.emissive.setRGB(lerp(1, .23, cool), lerp(.4, .12, cool), lerp(.1, .03, cool)));
    cam('forge', [2.0, 1.25, .5], [1.6, .9, -.2], { fov: 36, ap: .004 });
    FR.ov.push(() => { const c = proj(cwSet('forge', [1.6, .95, -.2]).toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; ov.globalAlpha = .4 * (1 - cool); ov.fillStyle = '#ffd0a0'; for (let i = 0; i < 8; i++) { ov.beginPath(); ov.ellipse(c[0] + Math.sin(FR.t * 2 + i) * 60, c[1] - 80 - ((FR.t * 120 + i * 60) % 300), 30, 60, 0, 0, TAU); ov.fill(); } ov.restore(); });
  } else { show('forge'); FR.grade = { ...GR.warm, tint: [1.08, 1, .9] }; FR.bloom = .9; FR.dust = false; SPH.forEach(sp => sp.ball.material.emissive.setRGB(.23, .12, .03));
    const P = (() => { bigHand.visible = true; bigHand.scale.setScalar(1); bigHand.position.set(...wp('forge', [0, 1.1, 1.2])); bigHand.rotation.set(-.35, .3, 0); cam('forge', [1.0, 3.1, 4.3], [0, 1.12, 1.0], { fov: 32, ap: .002 }); scene.updateMatrixWorld(true); return palmPoint(bigHand, camera, .25); })();
    placeSph(0, P, (u - 1.9) * 2, 4.5, .35);
    FR.ov.push(() => { const c = proj(P.toArray()); const k = sm(2.0, 4.6, u); glowStroke(() => { const N = Math.floor(200 * k); for (let i = 0; i <= N; i++) { const t = i / 200, a = t * 4 * TAU, r = 230 * t; ov[i ? 'lineTo' : 'moveTo'](c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * .9); } }, GOLD, 5, 16, .9);
      const t = k, a = t * 4 * TAU, r = 230 * t; const tip = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * .9]; ov.save(); ov.translate(tip[0], tip[1]); ov.rotate(-.8); ov.fillStyle = '#8a8a90'; ov.fillRect(-8, -220, 16, 200); ov.fillStyle = '#5a3a22'; ov.fillRect(-14, -330, 28, 120); ov.restore(); sparkBurst(tip[0], tip[1], 30, 8, 1, GOLD, 3); });
  }
};
// 6 e 7 — Na real: covinhas da bola de golfe
SH[6] = ({ u, d }) => {
  show('lab2', { sub: [L2.golf] }); FR.grade = GR.sci; FR.bloom = .6; FR.dust = false; L2.ballS.rotation.y = u * 2; L2.ballD.rotation.y = u * 2; cam('lab2', [140, 0, 4.4], [140, 0, 0], { fov: 40 });
  FR.ov.push(() => { const a = proj(wp('lab2', [140, .7, 0])), b = proj(wp('lab2', [140, -.7, 0])); txt('LISA', a[0] - 230, a[1], { size: 48, color: '#ffffff' }); txt('COM COVINHAS', b[0] - 230, b[1] - 140, { size: 44, color: '#ffc21a', a: sm(2.4, 2.7, u) }); if (u > 3.4) txt('GOLFE', W / 2, 260, { size: 70, color: '#ffc21a', scale: backOut((u - 3.4) / .25) }); });
};
SH[7] = ({ u, d }) => {
  show('lab2', { sub: [L2.golf] }); FR.grade = GR.sci; FR.dust = false; L2.ballS.rotation.y = u * 2; L2.ballD.rotation.y = u * 2; cam('lab2', [140, 0, 4.4], [140, 0, 0], { fov: 40 });
  FR.ov.push(() => { const a = proj(wp('lab2', [140, .7, 0])), b = proj(wp('lab2', [140, -.7, 0])); const R = 170;
    const flow = (c, wake, col) => { for (let i = -3; i <= 3; i++) { const y0 = c[1] + i * 42; const pts = []; for (let x = -480; x <= 520; x += 12) { const dx = x, dy = y0 - c[1]; const r2 = Math.hypot(dx, dy); let y = y0; if (r2 < R * 1.6 && dx < 0) y += Math.sign(dy || 1) * (R * 1.6 - r2) * .35; if (dx > 0) y += Math.sin((x + FR.t * 400) * .05) * wake * Math.exp(-Math.abs(dy) / 120) * Math.min(1, dx / 100); pts.push([c[0] + x, y]); } line(pts, { color: col, w: 4, a: .8 }); }
      ov.save(); ov.globalAlpha = .25; ov.fillStyle = col; ov.beginPath(); ov.ellipse(c[0] + R + 160, c[1], 200, wake * 2.6, 0, 0, TAU); ov.fill(); ov.restore(); };
    flow(a, 48, '#8fd0ff'); flow(b, 14, '#ffd34a'); txt('ESTEIRA GRANDE = FREIA', W / 2, a[1] - 230, { size: 40, color: '#8fd0ff' }); txt('ESTEIRA PEQUENA = VOA', W / 2, b[1] + 230, { size: 40, color: '#ffd34a', a: sm(1.6, 1.9, u) });
    if (u > 3.0) txt('QUASE 2X', W * .78, H * .5, { size: 76, color: '#ffc21a', scale: backOut((u - 3.0) / .25) }); });
};
// 8 — "E o monge trouxe um cavalo: 'O nome dele é Spirit.'" (sai da névoa da manhã)
SH[8] = ({ u, d }) => {
  show('court', { fx: 'sparkles', fxAt: [-.5, 1.6, -1.6] }); FR.grade = { ...GR.gold, expo: 1.08 }; FR.bloom = 1.0;
  const walk = sm(0, 1.6, u), rear = sm(2.3, 2.5, u) * (1 - sm(2.9, 3.3, u));
  putHorse('court', [lerp(-3.5, -.6, walk), 0, lerp(-3.2, -1.2, walk)], .9, rear > 0 ? 'rear' : (walk < 1 ? 'walk' : 'stand'), u, rear > 0 ? rear : 1);
  put(monk(), 'court', [.9, 0, .9], -1.8); pose(monk(), { lsh: [-.6, 0, .3], rsh: [-1.2, 0, -.4], rel: [-.3, 0, 0] }); face(monk(), { eyes: 'squint', mouth: u > 1.2 ? 'smile' : 'line' });
  put(davi(), 'court', [2.0, 0, -.3], -2.0); pose(davi(), { lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3] }); face(davi(), { eyes: u > 2.3 ? 'big' : 'dot', brows: 'up', mouth: u > 2.3 ? 'o' : 'line' });
  const k = ease(u / d); cam('court', [lerp(-1.8, -1.4, k), 1.8, lerp(6.4, 6.0, k)], [-1.0, 1.2, -1.6], { fov: 44 });
  FR.ov.push(() => { ov.save(); ov.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = ((i * 300 + FR.t * 40) % (W + 400)) - 200; const g = ov.createRadialGradient(x, H * .65, 10, x, H * .65, 420); g.addColorStop(0, 'rgba(255,240,220,.2)'); g.addColorStop(1, 'rgba(255,240,220,0)'); ov.fillStyle = g; ov.fillRect(x - 420, H * .65 - 420, 840, 840); } ov.restore();
    if (u > 2.3 && u < 2.9) onoma('IIIRRR!', W * .35, H * .3, FR.t - u + 2.35, { size: 110, rot: -.1, dur: .6, c1: '#ffffff', c2: '#ffcf7a' }); });
};
// 9 — cinco quilômetros de serra atrás do rastro do Kael (montagem a galope)
SH[9] = ({ u, d }) => {
  const cuts = [0, 1.15, 2.3], c = cuts.filter(x => u >= x).length - 1, lu = u - cuts[c];
  if (c === 0) { show('road'); FR.grade = GR.warm; const z = -u * 12; putHorse('road', [0, 0, z], PI, 'gallop', u); rideDavi({ spine: [.45, 0, 0], lsh: [-1.2, 0, .3], rsh: [-1.2, 0, -.3] });
    cam('road', [2.2, 1.7, z + 2.0], [0, 1.5, z - .5], { fov: 48 }); FR.ov.unshift(() => speedStreaks(0, .5)); }
  if (c === 1) { show('road'); FR.grade = GR.warm; const z = -20 - lu * 12; putHorse('road', [0, 0, z], PI, 'gallop', u); rideDavi({ spine: [.45, 0, 0] });
    cam('road', [lerp(-6, 6, lu / 1.15), 14, z + 10], [0, 0, z - 2], { fov: 44 }); }
  if (c === 2) { show('road', { }); FR.grade = mixGrade(GR.warm, GR.gold, .6); const z = -40 - lu * 12; putHorse('road', [0, 0, z], PI, 'gallop', u); rideDavi({ spine: [.45, 0, 0] });
    cam('road', [-.8, .5, z - 5], [0, 1.4, z], { fov: 40 }); FR.rays = true; }
  if (lu < .08 && c > 0) FR.flash = .5 * (1 - lu / .08);
  FR.ov.push(() => { const km = (u / d * 5).toFixed(1).replace('.', ','); txt(`${km} KM`, W / 2, 260, { size: 70, color: '#ffc21a' }); });
};
// 10 e 11 — Na real: galope tira as quatro patas do chão; provado com fotos em 1878
function drawHorseSil(x, y, ph, s = 1, col = '#2a1c10') { ov.save(); ov.translate(x, y); ov.scale(s, s); ov.fillStyle = col; ov.strokeStyle = col; ov.lineCap = 'round';
  ov.beginPath(); ov.ellipse(0, 0, 60, 24, 0, 0, TAU); ov.fill(); ov.lineWidth = 16; ov.beginPath(); ov.moveTo(44, -10); ov.lineTo(70, -40); ov.stroke(); ov.beginPath(); ov.ellipse(82, -44, 18, 9, .5, 0, TAU); ov.fill();
  ov.lineWidth = 6; ov.beginPath(); ov.moveTo(-58, -6); ov.quadraticCurveTo(-80, 6, -76, 30); ov.stroke();
  const legs = [[-40, 0], [-30, .45], [38, .2], [46, .65]]; ov.lineWidth = 8; const air = Math.cos(ph * TAU) > .55;
  legs.forEach(([lx, o]) => { const a = Math.sin((ph + o) * TAU), b = Math.max(0, -Math.cos((ph + o) * TAU)); const kx = lx + a * 22, ky = 34, fx = kx + (lx > 0 ? -b * 20 : b * 20) * (air ? 1.4 : 1), fy = 64 - b * 18 - (air ? 14 : 0);
    ov.beginPath(); ov.moveTo(lx, 10); ov.lineTo(kx, ky); ov.lineTo(fx, fy); ov.stroke(); }); ov.restore(); return air; }
SH[10] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR_SEPIA; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { ov.save(); ov.fillStyle = '#e8dcc0'; ov.fillRect(0, 0, W, H); ov.restore(); const ph = u < 2.5 ? (u * 1.6) % 1 : .0; const air = drawHorseSil(W / 2, H * .5, ph, 4);
    ov.save(); ov.strokeStyle = '#5a4a30'; ov.lineWidth = 4; ov.beginPath(); ov.moveTo(60, H * .5 + 270); ov.lineTo(W - 60, H * .5 + 270); ov.stroke(); ov.restore();
    if (u > 2.5) { txt('4 PATAS NO AR', W / 2, 300, { size: 70, color: '#8a1a10', stroke: 0, scale: backOut((u - 2.5) / .25) }); circle(W / 2, H * .5 + 200, 330, { stroke: '#8a1a10', w: 8 }); } filmFX(.9); });
};
SH[11] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR_SEPIA; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { ov.save(); ov.fillStyle = '#e8dcc0'; ov.fillRect(0, 0, W, H); ov.restore(); const n = Math.min(12, Math.floor(u * 6)); const cw2 = 300, ch2 = 210;
    for (let i = 0; i < 12; i++) { const x = 90 + (i % 3) * (cw2 + 15), y = 380 + Math.floor(i / 3) * (ch2 + 18); ov.save(); ov.fillStyle = i < n ? '#d8ccb0' : '#cbbf9f'; ov.fillRect(x, y, cw2, ch2); ov.strokeStyle = '#3a2a18'; ov.lineWidth = 3; ov.strokeRect(x, y, cw2, ch2); ov.restore();
      if (i < n) { const air = drawHorseSil(x + cw2 / 2, y + ch2 / 2 - 10, i / 12, 1.2); if (air) { ov.save(); ov.strokeStyle = '#8a1a10'; ov.lineWidth = 6; ov.strokeRect(x - 4, y - 4, cw2 + 8, ch2 + 8); ov.restore(); } } }
    if (u > 1.9) txt('1878', W / 2, 260, { size: 110, color: '#3a2a18', stroke: 0, scale: backOut((u - 1.9) / .25) }); filmFX(.9); });
};
// 12 — no caminho, o Davi treinava: jogava as esferas e elas voltavam pra mão
SH[12] = ({ u, d }) => {
  show('road'); FR.grade = GR.gold; FR.rays = true; const z = -14 - u * 9; putHorse('road', [0, 0, z], PI, 'gallop', u);
  const thr = 1.84, back = 3.74; rideDavi({ spine: [.35, 0, 0], rsh: u > thr - .3 && u < thr + .2 ? [-2.6 + sm(thr - .1, thr + .1, u) * 2.2, 0, -.3] : [-1.1, 0, -.3], rel: [-.3, 0, 0], lsh: [-1.2, 0, .3] }, { mouth: u > back ? 'smile' : 'line' });
  scene.updateMatrixWorld(true); const hand = worldOf(davi().rtip).add(new THREE.Vector3(0, .05, 0));
  if (u < thr) placeSph(0, hand, u * 10, 1, .4);
  else if (u < back) { const q = (u - thr) / (back - thr); const c = hand.clone().add(new THREE.Vector3(Math.sin(q * TAU) * 3.2, Math.sin(q * PI) * 1.4, -Math.sin(q * PI) * 6 + 0)); placeSph(0, c, u * 40, 1.2, .8);
    const pts = []; for (let j = 0; j <= 16; j++) { const qq = Math.max(0, q - .25 + .25 * j / 16); pts.push(hand.clone().add(new THREE.Vector3(Math.sin(qq * TAU) * 3.2, Math.sin(qq * PI) * 1.4, -Math.sin(qq * PI) * 6))); } SPR[0].set(pts, 1); }
  else placeSph(0, hand, u * 10, 1, .4);
  cam('road', [1.9, 3.0, z + 6.0], [0, 1.3, z], { fov: 44 }); FR.ov.unshift(() => speedStreaks(0, .35));
  FR.ov.push(() => onoma('PLIM!', W * .6, H * .3, FR.t - u + back, { size: 110, rot: .1, c1: '#ffffff', c2: '#ffe27a' }));
};
// 13 — o rastro acabou numa cabana cheia de relógios
SH[13] = ({ u, d }) => {
  show('cabin'); FR.grade = { ...GR.gold, tint: [1.1, .95, .85] }; const k = ease(u / d);
  putHorse('cabin', [lerp(-4, -1.6, k), 0, lerp(6, 3.6, k)], PI * .9, k < 1 ? 'walk' : 'stand', u); rideDavi({}, { brows: 'neutral', eyes: 'dot' });
  cam('cabin', [lerp(-8.5, -7.6, k), 2.6, lerp(14.5, 13.2, k)], [-.6, 2.0, -3], { fov: 44 });
  FR.ov.push(() => { for (let i = 0; i < 6; i++) { const ph = ((u * 2 + i / 6) % 1); txt(i % 2 ? 'TAC' : 'TIC', W * (.2 + (i * .13) % .6), H * (.3 + (i * .07) % .3) - ph * 60, { size: 40, color: '#ffffff', a: (1 - ph) * .5 }); } });
};
// 14 — lá dentro, alguém já esperava
SH[14] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .75 }; FR.bloom = .9; FR.dust = true;
  put(ramiro(), 'cabinIn', [1.4, 0, -1.8], PI); pose(ramiro(), { rsh: [-1.0, 0, -.2], rel: [-1.0, 0, 0], lsh: [-1.0, 0, .2], lel: [-1.0, 0, 0], head: [.3, 0, 0] });
  const k = ease(u / d); cam('cabinIn', [lerp(-.8, -.2, k), 1.6, lerp(2.6, 1.6, k)], [1.2, 1.3, -2.0], { fov: 40 });
  FR.ov.unshift(() => focusLines(W * .62, H * .45, .25, { color: 'rgba(10,5,0,' }));
};
// 15 — "Tu demorou, guri. Eu sabia que o pergaminho ia te trazer até mim."
SH[15] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .75 }; FR.bloom = .9; const turn = sm(.1, .5, u);
  put(ramiro(), 'cabinIn', [1.4, 0, -1.8], lerp(PI, .25, turn)); pose(ramiro(), { rsh: [-1.4 * sm(1.0, 1.5, u), 0, -.3], rel: [-1.2 * sm(1.0, 1.5, u), 0, 0], lsh: [-.3, 0, .2] }); face(ramiro(), { eyes: 'squint', brows: 'angry', mouth: u > .6 && u < 3.1 && Math.sin(u * 18) > 0 ? 'o' : 'smile', mouthSize: .6 });
  const k = ease(u / d); cam('cabinIn', [1.1, 1.7, lerp(1.4, 1.0, k)], [1.4, 1.55, -1.8], { fov: 34, ap: .002 });
  FR.ov.push(() => { if (u > 1.3) { scene.updateMatrixWorld(true); const h = proj(worldOf(ramiro().rtip).toArray()); spiralFX(h[0], h[1], 50, -u * 3, sm(1.3, 1.6, u) * .9, { col: RED, w: 3, sparks: false }); } });
  zoomPunch(.1 * decay(u, .7, 4));
};
// 16 — cartela: Ramiro Toledo
SH[16] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, sat: .6, vig: .8 }; put(ramiro(), 'cabinIn', [1.4, 0, -1.8], .25); pose(ramiro(), { rsh: [-1.4, 0, -.3], rel: [-1.2, 0, 0], lsh: [-.3, 0, .2] }); face(ramiro(), { eyes: 'squint', brows: 'angry', mouth: 'smile', mouthSize: .6 });
  cam('cabinIn', [1.0, 1.65, 1.2], [1.4, 1.5, -1.8], { fov: 36 });
  FR.ov.push(() => { const k = easeOut(clamp(u / .3)); ov.save(); ov.translate(W * (1 - k * .55), H * .64); ov.rotate(-.08); ov.fillStyle = '#9a1e22'; ov.fillRect(-60, -110, W * .9, 220); ov.fillStyle = '#ffd34a'; ov.fillRect(-60, 110, W * .9, 12);
    ov.font = '900 110px RC'; ov.fillStyle = '#ffffff'; ov.textBaseline = 'middle'; ov.fillText('RAMIRO TOLEDO', -20, -30); ov.font = '800 54px RC'; ov.fillStyle = '#ffd34a'; ov.fillText('O RELOJOEIRO REVERSO', -10, 60); ov.restore(); });
};
// 17 — chegou 6 segundos atrasado pra salvar o aprendiz de um incêndio (flashback)
SH[17] = ({ u, d }) => {
  const s = show('workshop'); FR.grade = GR_SEPIA; FR.bloom = 1.2; FR.dust = false; s.gears.forEach((g, i) => g.rotation.z = u * (i % 2 ? -.5 : .5));
  put(CH.apprentice, 'workshop', [-.9, 0, .2], .6); pose(CH.apprentice, { lsh: [-2.4, 0, .4], rsh: [-2.4, 0, -.4] }); face(CH.apprentice, { eyes: 'big', mouth: 'o', brows: 'up' });
  put(ramiro(), 'workshop', [lerp(1.3, -.1, sm(1.0, 3.2, u)), 0, lerp(1.7, 1.0, sm(1.0, 3.2, u))], -2.2); pose(ramiro(), walkPose(u, 1.6, .7, { rsh: [-1.8, 0, -.3] })); face(ramiro(), { eyes: 'big', mouth: 'o', brows: 'sad' });
  cam('workshop', [.9, 1.6, 2.4], [-.6, 1.1, .6], { fov: 60 });
  FR.ov.push(() => { const r = rng(frameNo(FR.t)); for (let i = 0; i < 40; i++) { const x = W * (.15 + r() * .7), h = 120 + r() * 340, y = H * .75; const gr = ov.createLinearGradient(x, y, x, y - h); gr.addColorStop(0, 'rgba(255,150,40,.85)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); ov.fillStyle = gr; ov.beginPath(); ov.moveTo(x - 30, y); ov.quadraticCurveTo(x + (r() - .5) * 60, y - h * .6, x, y - h); ov.quadraticCurveTo(x + 30, y - h * .5, x + 30, y); ov.fill(); }
    const sec = Math.min(6, Math.floor(sm(1.0, 3.6, u) * 6)); txt(`+${sec}s`, W * .75, 330, { size: 110, color: '#ffe0b0', stroke: 0 }); filmFX(1); });
};
// 18 — pra voltar esses segundos, ele entrou num Olho do Redemoinho
SH[18] = ({ u, d }) => {
  show('eye', { R: 5, speed: 1 }); FR.grade = { ...GR.warm, sat: .9, tint: [1.1, .9, .85] }; FR.bloom = .9; FR.dust = false;
  put(ramiro(), 'eye', [0, 0, lerp(-4, -9, sm(.2, d, u))], PI); pose(ramiro(), walkPose(u, .9, .5, { spine: [.3, 0, 0], rsh: [-1.2, 0, -.6] }));
  cam('eye', [1.2, 1.4, 2.4], [0, 3.5, -12], { fov: 46 }); FR.ov.unshift(() => speedStreaks(-.25, .3));
};
// 19 — Na real: redemoinho de poeira
SH[19] = ({ u, d }) => {
  show('lab2', { sub: [L2.dust, L2.desert] }); FR.grade = { ...GR.sci, tint: [1.08, 1, .9] }; FR.dust = false; L2.dust.update(FR.t, { R: .9 * sm(1.6, 3.6, u) + .05, Hh: 3.4, speed: 1.2, tight: .2 }); L2.dust.visible = u > 1.5;
  cam('lab2', [160, .8, 5.6], [160, .3, 0], { fov: 40 });
  FR.ov.push(() => { const g0 = proj(wp('lab2', [160, -1.2, 0])); const heat = sm(1.9, 2.3, u), rise = sm(2.9, 3.2, u);
    ov.save(); ov.globalAlpha = .6; ov.fillStyle = '#ffd34a'; ov.beginPath(); ov.arc(W * .82, 330, 90, 0, TAU); ov.fill(); ov.restore();
    if (heat) { for (let i = -3; i <= 3; i++) { const x = g0[0] + i * 90, ph = (FR.t * 1.2 + i * .2) % 1; ov.save(); ov.globalAlpha = heat * (1 - ph); ov.strokeStyle = '#ff8a4a'; ov.lineWidth = 5; ov.beginPath(); for (let y = 0; y < 120; y += 6) ov.lineTo(x + Math.sin(y * .1 + FR.t * 6) * 10, g0[1] - y - ph * 60); ov.stroke(); ov.restore(); } txt('CHÃO QUENTE', g0[0], g0[1] + 90, { size: 44, color: '#ff8a4a', a: heat }); }
    if (rise) { arrow(g0[0], g0[1] - 160, g0[0], g0[1] - 520, { color: '#8fd0ff', w: 10, a: rise }); txt('AR SOBE GIRANDO', g0[0] + 40, g0[1] - 560, { size: 44, color: '#8fd0ff', a: rise }); } });
};
// 20 — três dias perdido; saiu com a espiral na mão e um poder: Seis Segundos
SH[20] = ({ u, d }) => {
  const s = show('eye', { R: lerp(5, 3, sm(2.0, 4.0, u)), speed: 1 }); FR.grade = { ...GR.warm, sat: .9, tint: [1.1, .9, .85] }; FR.bloom = 1.0; FR.dust = false;
  const out = sm(1.6, 3.4, u); put(ramiro(), 'eye', [0, 0, lerp(-13, -6, out)], 0); pose(ramiro(), out < 1 ? walkPose(u, .8, .4, { spine: [.35, 0, 0] }) : { rsh: [-1.4, 0, -.3], rel: [-1.2, 0, 0] }); face(ramiro(), { eyes: 'squint', brows: 'angry', mouth: 'line' });
  cam('eye', [.6, 1.5, lerp(-2, -3, out)], [0, 1.5, -8], { fov: 40 });
  scene.updateMatrixWorld(true); const h = worldOf(ramiro().rtip).add(new THREE.Vector3(0, .1, 0)); if (out >= 1) WATCH.set(h, u * 30, 1.6);
  FR.ov.push(() => { if (u > 2.4) { const hp = proj(h.toArray()); spiralFX(hp[0], hp[1], 90, -u * 6, sm(2.4, 2.8, u), { col: RED, w: 4 }); }
    if (u > 4.6) { const k = easeOut(clamp((u - 4.6) / .3)); ov.save(); ov.translate(W / 2, H * .3); ov.scale(k, k); ov.rotate(-.06); ov.fillStyle = '#1a1a2a'; ov.fillRect(-W * .45, -90, W * .9, 180); ov.strokeStyle = '#ffd34a'; ov.lineWidth = 8; ov.strokeRect(-W * .45, -90, W * .9, 180);
      ov.font = '900 100px RC'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.fillStyle = '#ffffff'; ov.fillText('SEIS SEGUNDOS', 0, 0); ov.restore(); } });
  if (u > 4.6 && u < 5.0) FR.rew = .6;
};
// ================= A LUTA (legível: os dois lado a lado na tela, batidas claras, pausa depois de cada impacto) =================
const D0 = [-1.15, 0, .7], R0 = [1.15, 0, .7];          // Davi à esquerda, Ramiro à direita (eixo x)
const CI = (p) => cwSet('cabinIn', p);
const faceTo4 = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const ramiroAt = (p, ry = -PI / 2, o = {}, f = {}) => { put(ramiro(), 'cabinIn', p, ry); pose(ramiro(), { lsh: [-.5, 0, .3], rsh: [-.5, 0, -.3], ...o }); face(ramiro(), { eyes: 'squint', brows: 'angry', ...f }); };
const daviAt = (p, ry = PI / 2, o = {}, f = {}) => { put(davi(), 'cabinIn', p, ry); pose(davi(), { lsh: [-.8, 0, .4], rsh: [-.8, 0, -.4], hy: .9, lkn: [.3, 0, 0], rkn: [.3, 0, 0], ...o }); face(davi(), { brows: 'angry', ...f }); };
const STRIKE = { rsh: [-1.6, 0, -.1], rel: [0, 0, 0], spine: [.25, -.3, 0], lsh: [-.6, 0, .5], lhip: [-.4, 0, 0], rkn: [.4, 0, 0] };
const WIND = { rsh: [-1.0, 0, -.6], rel: [-1.6, 0, 0], spine: [-.1, .4, 0], lsh: [-1.2, 0, .3], lel: [-.4, 0, 0] };
const HURT = { spine: [-.5, 0, .2], head: [-.4, 0, 0], lsh: [-1.8, 0, 1.0], rsh: [-1.8, 0, -1.0], hy: .85 };
const THROW = (k, side = 0) => ({ rsh: [side !== 1 ? lerp(-2.6, -1.5, k) : -.6, 0, -.3], rel: [side !== 1 ? lerp(-1.2, 0, k) : -.8, 0, 0], lsh: [side !== 0 ? lerp(-2.6, -1.5, k) : -.6, 0, .3], lel: [side !== 0 ? lerp(-1.2, 0, k) : -.8, 0, 0], spine: [k * .3, (side === 0 ? -.3 : .3) * k, 0], lhip: [-.3 * k, 0, 0], rkn: [.3 * k, 0, 0] });
// câmera lateral (vê os dois inteiros); close de reação; câmera de herói (de baixo)
const SIDE = (o = {}) => cam('cabinIn', [o.x ?? 0, o.y ?? 1.35, o.z ?? 5.4], [o.lx ?? 0, o.ly ?? 1.15, .7], { fov: o.fov ?? 54, roll: o.roll ?? 0, ap: .0015 });
const CLOSE = (p, o = {}) => { const C0 = SETS.cabinIn.position; cam('cabinIn', [p.x - C0.x + (o.dx ?? .9), p.y + (o.dy ?? .1), p.z - C0.z + (o.dz ?? 1.6)], [p.x - C0.x, p.y, p.z - C0.z], { fov: o.fov ?? 34, ap: .003, roll: o.roll ?? 0 }); };
// esfera em voo reto com leve curva; devolve a posição
function flySph(i, a, b, q, bend = .4, k = 1, spin = 40) { const B = bez(a, a.clone().lerp(b, .5).add(new THREE.Vector3(0, bend, .5 * bend)), b); const qq = clamp(q); const p = B(qq); placeSph(i, p, q * spin, 1, .85);
  const pts = []; for (let j = 0; j <= 14; j++) pts.push(B(Math.max(0, qq - .25 + .25 * j / 14))); SPR[i].set(pts, k); return p; }
const CEYE = makeVortex(1400, 0xbfa080, .5); SETS.cabin.add(CEYE); CEYE.position.set(-16, 0, -48); EXTRA.push(CEYE);
const REWBAR = (u, a, b) => { if (u > a && u < b) FR.rew = sm(a, a + .12, u) * (1 - sm(b - .12, b, u)); };
const TIC = (u, t0) => FR.ov.push(() => onoma('TIC', W * .74, H * .28, FR.t - u + t0, { size: 120, rot: .1, dur: .5, c1: '#ffffff', c2: '#cfd8ff' }));
const hold = (u, t0, len = .35) => u > t0 && u < t0 + len;   // pausa curta depois do impacto (o tempo quase para)
const slowAt = (u, t0, len = .35) => hold(u, t0, len) ? t0 + (u - t0) * .15 : (u > t0 + len ? u - len * .85 : u);

// 21 — o Davi atacou primeiro
SH[21] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .72 }; FR.bloom = 1.0; const rel = .6, ant = sm(.05, .45, u), thr = sm(rel - .12, rel + .05, u);
  daviAt(D0, PI / 2, u < rel - .12 ? THROW(-.35 * ant, 2) : THROW(thr, 2), { eyes: 'squint' }); ramiroAt(R0, -PI / 2, { rsh: [-1.0, 0, -.2], rel: [-1.2, 0, 0] }, { mouth: 'smile' });
  scene.updateMatrixWorld(true); const hR = worldOf(davi().rtip), hL = worldOf(davi().ltip), tgt = worldOf(ramiro().spine).add(new THREE.Vector3(0, .3, 0));
  if (u < rel) { placeSph(0, hR, u * 20, 1, .6 + ant * .3); placeSph(1, hL, u * 20, 1, .6 + ant * .3); } else { const q = (u - rel) / 1.2; flySph(0, hR, tgt, q, .5); flySph(1, hL, tgt, q, -.3); }
  SIDE(); FR.bars = 1;
  FR.ov.push(() => { if (u < rel) [hR, hL].forEach(h => { const c = proj(h.toArray()); spiralFX(c[0], c[1], 70, -u * 12, ant, { w: 4 }); }); });
  FR.ov.unshift(() => speedStreaks(0, .35 * sm(rel, rel + .1, u)));
};
// 22 — "Tic." congela, ×1, e tudo volta 6 segundos; o Ramiro reaparece colado à direita do Davi
SH[22] = ({ u, d }) => {
  const fz = .35, rw1 = 1.25; show('cabinIn', { clockRate: u > fz && u < rw1 ? -8 : u < fz ? 0 : 1 }); FR.grade = { ...GR.warm, vig: .72, sat: u < fz ? .45 : .96 }; FR.bloom = 1.0; FR.bars = 1;
  const back = sm(fz, rw1, u), after = u > rw1, q0 = (2.54 - .6 + .5) / 1.2 * 0 + .73;
  daviAt(D0, PI / 2, after ? { lsh: [-1.2, 0, .5], rsh: [-1.2, 0, -.5] } : THROW(1 - back, 2), after ? { eyes: 'big', mouth: 'o', brows: 'up' } : { eyes: 'squint' });
  const RN = [D0[0] + 1.4, 0, D0[2]]; const dash = sm(rw1 + .1, rw1 + .4, u); const rp = [lerp(R0[0], RN[0], dash), 0, R0[2]];
  ramiroAt(rp, -PI / 2, dash > 0 && dash < 1 ? { spine: [.4, 0, 0] } : { rsh: [-1.0, 0, -.2], rel: [-1.2, 0, 0] }, { mouth: 'smile' });
  scene.updateMatrixWorld(true); const hR = worldOf(davi().rtip), hL = worldOf(davi().ltip), tgt = CI([R0[0], 1.5, R0[2]]);
  if (!after) { const q = lerp(q0, 0, back); flySph(0, hR, tgt, q, .5, .8); flySph(1, hL, tgt, q, -.3, .8); } else { placeSph(0, hR, 0, 1, .5); placeSph(1, hL, 0, 1, .5); }
  REWBAR(u, fz, rw1); TIC(u, .08); SIDE(); FR.ov.push(() => { if (dash > 0 && dash < 1) speedStreaks(0, .6, { color: 'rgba(255,120,100,' }); });
  if (u > .08 && u < .14) FR.flash = .25;
};
// 23 — painéis de mangá (arremesso, olhos fechados, a esfera passa) → ricochete na parede → palma do Ramiro → o Davi voa e corta o pêndulo → levanta
const RP23 = [D0[0] + 1.4, 0, D0[2]];
const PANEL = [[[40, 150], [1040, 150], [1040, 640], [40, 700]], [[40, 745], [1040, 685], [1040, 960], [40, 1000]], [[40, 1045], [1040, 1005], [1040, 1780], [40, 1780]]];
SH[23] = ({ u: u0, d }) => {
  const C = 3.45, LAND = 4.6; const u = hitStop(u0, [C], .13);
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .72 }; FR.bloom = 1.0;
  const thr = .45, WALL = 2.4, BACK = 3.0; const wallP = [CI([3.72, 1.55, .55]), CI([3.72, 1.25, .9])];
  // Davi
  let dp = D0, dpose, dface = { eyes: 'squint' };
  const fly = sm(3.6, LAND, u), up = sm(5.4, 6.6, u);
  if (u < C) dpose = u < thr ? THROW(-.35 * sm(.1, .4, u), 2) : u < BACK - .2 ? THROW(sm(thr - .1, thr + .05, u), 2) : { lsh: [-1.3, 0, .5], rsh: [-1.3, 0, -.5], lel: [-.8, 0, 0], rel: [-.8, 0, 0] };
  else { dp = [lerp(D0[0], -2.6, fly), Math.sin(fly * PI) * .45, lerp(D0[2], -2.25, fly)]; dpose = fly < 1 ? HURT : u < 5.0 ? { hy: .35, spine: [.7, 0, 0], lkn: [1.2, 0, 0], rkn: [1.2, 0, 0], lhip: [-1.4, 0, 0], rhip: [-1.4, 0, 0] } : { hy: lerp(.35, .9, up), spine: [lerp(.7, .05, up), 0, 0], lkn: [1.2 * (1 - up), 0, 0], rkn: [1.2 * (1 - up), 0, 0], rsh: [lerp(-.4, -1.2, up), 0, -.3], rel: [-1.2 * up, 0, 0], lsh: [lerp(-.4, -1.2, up), 0, .3] };
    dface = fly < 1 ? { eyes: 'closed', mouth: 'o' } : { eyes: 'squint', brows: 'angry', mouth: 'line' }; }
  if (u > BACK - .3 && u < C) dface = { eyes: 'big', mouth: 'o' };
  daviAt(dp, PI / 2 + (u > C ? fly * .3 : 0), dpose, dface);
  // Ramiro: inclina sem olhar (duas vezes), antecipação vermelha, passo e palma
  const lean1 = sm(.95, 1.25, u) * (1 - sm(1.8, 2.1, u)), lean2 = sm(2.45, 2.65, u) * (1 - sm(2.9, 3.05, u)), ant = sm(3.05, 3.35, u), step = sm(3.25, C, u);
  const rp = [lerp(RP23[0], D0[0] + .95, step), 0, RP23[2]];
  ramiroAt(rp, -PI / 2, u >= C - .1 && u < C + .6 ? STRIKE : ant > 0 ? { ...WIND, rsh: [lerp(-.5, -1.0, ant), 0, -.6] } : { spine: [0, 0, lean1 * .6 - lean2 * .6], head: [0, .5 * (lean1 + lean2), (lean1 - lean2) * .3], rsh: [-.5, 0, -.3] }, { eyes: u < C - .3 ? 'closed' : 'squint', mouth: 'smile' });
  scene.updateMatrixWorld(true); const hR = worldOf(davi().rtip), hL = worldOf(davi().ltip);
  // esferas: palma → (passa pelo Ramiro) → parede → volta pelas costas dele → mãos do Davi
  if (u < thr) { placeSph(0, hR, u * 30, 1, .7); placeSph(1, hL, u * 30, 1, .7); }
  else if (u < WALL) { const q = Math.pow((u - thr) / (WALL - thr), 1.6); flySph(0, hR, wallP[0], q, .15); flySph(1, hL, wallP[1], q, -.15); }
  else if (u < BACK) { const q = (u - WALL) / (BACK - WALL); flySph(0, wallP[0], hR, q, .3); flySph(1, wallP[1], hL, q, -.25); }
  else if (u < C) { placeSph(0, hR, u * 20, 1, .6); placeSph(1, hL, u * 20, 1, .6); }
  else if (u > 5.6) { placeSph(0, hR, u * 20, 1, .5 * up); placeSph(1, hL, u * 20, 1, .5 * up); }
  if (u > WALL) burstShards([3.72, 1.45, .7], (u - WALL) * .8, 30);
  if (u > LAND - .05) burstShards([-2.6, 1.5, -2.5], (u - LAND + .05) * .8, 45);
  // câmeras: painéis (u < 2.3) → aberto mais alto (ricochete) → close no contato → aberto pela esquerda (queda)
  const PT = [.6, 1.1, 2.3];
  if (u0 < PT[2]) { FR.noCounter = true; const T = T0[23];
    FR.panels = [{ poly: PANEL[0], at: u0 > PT[0] ? T + PT[0] - .02 : null }, ...(u0 > PT[0] ? [{ poly: PANEL[1], at: u0 > PT[1] ? T + PT[1] - .02 : null }] : []), ...(u0 > PT[1] ? [{ poly: PANEL[2], at: null }] : [])];
    if (u0 < PT[0]) cam('cabinIn', [D0[0] + .2, 1.35, 3.6], [D0[0] + .45, 1.25, .7], { fov: 40, ap: .002 });
    else if (u0 < PT[1]) { CLOSE(worldOf(ramiro().head), { dx: -.9, dy: 0, dz: 1.6, fov: 24 }); }
    else SIDE({ x: .4, lx: .4, z: 5.0, fov: 50 });
    FR.ov.push(() => { if (u0 > PT[1] && u0 < PT[2]) txt('JÁ SABIA', W * .7, H * .2 + 900 * 0, { size: 54, color: '#ff6a50', a: sm(1.3, 1.45, u0) }); });
  } else if (u < C) { SIDE({ y: 1.8, z: 6.0, fov: 56 }); FR.bars = 1;
    FR.ov.push(() => { if (u > 2.45 && u < 2.95) txt('JÁ SABIA', W * .72, H * .24, { size: 54, color: '#ff6a50' }); if (u > 3.05) { const c = proj(worldOf(ramiro().rtip).toArray()); spiralFX(c[0], c[1], 80, -u * 14, ant, { col: RED, w: 4 }); } });
  } else if (u0 < C + .32) { CLOSE(worldOf(davi().spine).add(new THREE.Vector3(.4, .2, 0)), { dx: .3, dy: .1, dz: 3.4, fov: 46 }); FR.bars = 1; speedBg(1 - sm(C + .22, C + .32, u0), 'red', 4.1); }
  else { SIDE({ x: -1.2, lx: -1.5, ly: 1.3, z: 5.6, fov: 54 }); FR.bars = 1; }
  FR.ov.push(() => { onoma('TING!', W * .82, H * .42, FR.t - u + WALL, { size: 110, rot: .15, c1: '#ffffff', c2: '#ffd34a', dur: .5 });
    if (u0 >= C && u0 < C + .5) { const c = proj(worldOf(davi().spine).toArray()); sakuga(c[0], c[1], 1 - (u0 - C) / .5, PI, '#ff8a70'); }
    onoma('PLAFT!', W * .55, H * .3, FR.t - u0 + C, { size: 170, rot: -.12, c1: '#ffd0c0', c2: '#ff3a2a', dur: .9 }); onoma('CRASH!', W * .3, H * .42, FR.t - u0 + LAND + .1, { size: 130, rot: .1, c1: '#ffffff', c2: '#ffb347', dur: .8 }); });
  impact(u0, C, [1, .4, .3], .04); inkFrame(u0, C + .04, .07, W * .45, H * .45); FR.shake = .07 * decay(u0, C + .13, 6) + .06 * decay(u0, LAND, 6);
};
// 24 — três trocas: começo → Tic → resultado (cortes entre elas no tempo da música)
SH[24] = ({ u: u0, d }) => {
  const C1 = 1.8, C2 = 2.7, C3 = 7.15, CR = 7.6; const u = hitStop(u0, [C1, C2, C3], .12);
  const b = u < 2.1 ? 0 : u < 4.6 ? 1 : 2;
  const rw = b === 0 ? [.9, 1.45] : b === 1 ? [3.3, 3.85] : null; const rewinding = rw && u > rw[0] && u < rw[1];
  show('cabinIn', { clockRate: rewinding ? -8 : 1 }); FR.grade = { ...GR.warm, vig: .74 }; FR.bloom = 1.0; FR.bars = 1;
  const dP = [-.7, 0, .7], rP = [.7, 0, .7];
  if (b === 0) { // soco rápido erra → Tic → volta → acerta onde ele desviou
    const back = sm(rw[0], rw[1], u); const first = u < rw[0];
    const ant1 = sm(.1, .35, u) * (1 - back), sw1 = sm(.35, .5, u) * (1 - back), dodge1 = sm(.38, .6, u) * (1 - back);
    const ant2 = sm(1.45, 1.62, u), sw2 = sm(1.62, C1, u), dodge2 = sm(1.5, 1.7, u), dodge = first || rewinding ? dodge1 : dodge2, hurt = u > C1;
    daviAt([dP[0], 0, dP[2] + dodge * .45], PI / 2, hurt ? HURT : { spine: [0, 0, -dodge * .5], lsh: [-1.0, 0, .5], rsh: [-1.0, 0, -.5] }, hurt ? { eyes: 'closed', mouth: 'o' } : { eyes: 'big' });
    const ak = first || rewinding ? ant1 : ant2, sk = first || rewinding ? sw1 : sw2;
    ramiroAt(rP, -PI / 2, sk > 0 ? { ...STRIKE, rsh: [lerp(-.6, -1.6, sk), 0, lerp(-.1, hurt || !first ? .25 : -.1, sk)] } : ak > 0 ? WIND : {}, { mouth: hurt ? 'smile' : 'line' });
    SIDE(); REWBAR(u, ...rw); TIC(u, rw[0]);
    FR.ov.push(() => { const c = proj(worldOf(ramiro().rtip).toArray()); if ((sw1 > 0 && sw1 < 1 && first) || (sw2 > 0 && sw2 < 1)) ghostLimbs(c[0], c[1], 260, 0, 1);
      if (first && u > .55) txt('ERROU', W * .72, H * .22, { size: 60, color: '#ffffff', a: sm(.55, .65, u) });
      if (hurt && u0 < C1 + .5) { const h = proj(worldOf(davi().head).toArray()); sakuga(h[0], h[1], 1 - (u0 - C1) / .5, PI, '#ff8a70'); } onoma('PÁ!', W * .4, H * .3, FR.t - u0 + C1, { size: 150, rot: -.1, c1: '#ffd0c0', c2: '#ff3a2a', dur: .7 }); });
    impact(u0, C1, [1, .4, .3], .1);
  } else if (b === 1) { // a esfera acerta → Tic → volta → o Ramiro só inclina
    const back = sm(rw[0], rw[1], u); const first = u < rw[0], second = u > rw[1];
    const thr1 = sm(2.1, 2.35, u), q1 = clamp((u - 2.35) / (C2 - 2.35)) * (1 - back), hit1 = u >= C2 && !second && back < .5;
    const thr2 = sm(3.75, 3.95, u), q2 = clamp((u - 3.95) / .5), lean = sm(4.0, 4.2, u) * (1 - sm(4.4, 4.6, u));
    daviAt(dP, PI / 2, second ? (u < 3.95 ? THROW(-.35 * thr2, 0) : THROW(sm(3.9, 4.0, u), 0)) : (u < 2.35 ? THROW(-.35 * thr1, 0) : THROW(1 - back, 0)), { eyes: 'squint', mouth: hit1 ? 'smile' : 'line' });
    ramiroAt(rP, -PI / 2, hit1 ? HURT : second ? { spine: [0, 0, lean * .6], head: [0, .5 * lean, 0] } : {}, hit1 ? { eyes: 'closed', mouth: 'o' } : { mouth: 'smile' });
    scene.updateMatrixWorld(true); const h = worldOf(davi().rtip); const tgt = CI([rP[0], 1.45, rP[2]]);
    if (!second) { if (u < 2.35 && !rewinding) placeSph(0, h, u * 20, 1, .7); else flySph(0, h, tgt, q1, .25); }
    else if (u < 3.95) placeSph(0, h, u * 20, 1, .7); else if (u < 4.6) flySph(0, h, CI([3.8, 1.6, .9]), q2 * 1.6, .2);
    if (u > 4.45) burstShards([3.8, 1.6, .8], (u - 4.45) * .8, 25);
    SIDE(); REWBAR(u, ...rw); TIC(u, rw[0]);
    FR.ov.push(() => { if (hit1 && u0 < C2 + .5) { const c = proj(tgt.toArray()); sakuga(c[0], c[1], 1 - (u0 - C2) / .5, 0, '#ffe8a0'); txt('ACERTOU', W * .7, H * .22, { size: 60, color: '#ffd34a' }); }
      onoma('TUM!', W * .62, H * .32, FR.t - u0 + C2, { size: 140, rot: .1, dur: .5 }); });
    impact(u0, C2, [1, .85, .35], .08);
  } else { // anda calmo, PEGA A ESFERA NO AR, devolve: o Davi cai e o chão racha
    const v = u - 4.6, catchT = 1.1, thrB = 2.3, c3 = C3 - 4.6, fall = sm(c3 + .05, CR - 4.6, v), rise = sm(4.4, 5.2, v) * (1 - sm(5.5, 5.9, v));
    const walk = sm(0, catchT, v) * .55 + sm(1.2, 1.9, v) * .45; const rp = [lerp(rP[0], .2, walk), 0, rP[2]];
    const lying = { hy: lerp(.3, .45, rise), lhip: [-1.5, 0, .3], rhip: [-1.5, 0, -.3], spine: [lerp(-1.1, -.6, rise), 0, 0], lsh: [lerp(-.4, -1.2, rise), 0, .9], rsh: [lerp(-.4, -1.2, rise), 0, -.9] };
    daviAt([dP[0] - fall * .25, 0, dP[2]], PI / 2, v > c3 ? (fall < 1 ? HURT : lying) : v < .6 ? THROW(-.35 * sm(.35, .6, v), 1) : THROW(sm(.55, .65, v), 1), v > c3 ? { eyes: fall < 1 ? 'closed' : 'squint', mouth: 'o', brows: 'sad' } : { eyes: v > catchT ? 'big' : 'squint', mouth: v > catchT ? 'o' : 'line' });
    const holding = v > catchT - .05 && v < thrB;
    ramiroAt(rp, -PI / 2, v > thrB - .3 && v < thrB + .5 ? (v < thrB ? WIND : STRIKE) : holding ? { rsh: [-1.6, 0, -.2], rel: [-.2, 0, 0] } : v < 1.9 ? walkPose(v, .8, .3, { rsh: [-.5, 0, -.3] }) : { rsh: [-1.4, 0, -.3], rel: [-1.3, 0, 0] }, { mouth: 'smile' });
    scene.updateMatrixWorld(true); const hl = worldOf(davi().ltip), rh = worldOf(ramiro().rtip), body = worldOf(davi().spine).add(new THREE.Vector3(0, .2, 0));
    if (v < .6) placeSph(1, hl, v * 20, 1, .7); else if (v < catchT) flySph(1, hl, rh, (v - .6) / (catchT - .6), .2); else if (v < thrB) placeSph(1, rh, (v - catchT) * 25, 1, .7); else if (v < c3) flySph(1, rh, body, (v - thrB) / (c3 - thrB), .1); else placeSph(1, CI([-1.5, .06, 1.4]), 0, 1, .2);
    if (v > 3.05 && v < 3.9) cam('cabinIn', [-.2, 1.1, 2.9], [-.85, .1, .95], { fov: 44, ap: .002 }); else if (v > c3 && v < c3 + .3) { CLOSE(worldOf(davi().spine).add(new THREE.Vector3(.4, .2, 0)), { dx: .3, dy: .1, dz: 3.4, fov: 46 }); speedBg(1 - sm(c3 + .2, c3 + .3, v), 'red', 4.1); } else SIDE({ x: -.2 });
    FR.ov.push(() => { if (holding) { const c = proj(rh.toArray()); spiralFX(c[0], c[1], 90, v * 14, 1, { col: RED, w: 5 }); if (v < catchT + .9) txt('PEGOU NO AR', W / 2, H * .22, { size: 58, color: '#ff6a50', scale: backOut((v - catchT) / .2) }); }
      if (v > c3 && u0 < C3 + .5) { const c = proj(worldOf(davi().spine).toArray()); sakuga(c[0], c[1], 1 - (u0 - C3) / .5, PI, '#ff8a70'); }
      onoma('PLAFT!', W * .45, H * .3, FR.t - u0 + C3, { size: 150, rot: -.12, c1: '#ffd0c0', c2: '#ff3a2a', dur: .8 }); onoma('CRAC!', W * .4, H * .55, FR.t - u0 + CR, { size: 130, rot: .08, c1: '#ffffff', c2: '#c9965e', dur: .8 });
      if (u0 > CR && u0 < CR + .9) { const c = proj(CI([-.85, .05, .95]).toArray()); ov.save(); ov.globalAlpha = .5 * (1 - (u0 - CR) / .9); ov.fillStyle = '#c9a070'; for (let i = 0; i < 9; i++) { ov.beginPath(); ov.arc(c[0] + Math.cos(i) * (u0 - CR) * 300, c[1] - (u0 - CR) * 120 * (1 + i % 3), 30 + (u0 - CR) * 80, 0, TAU); ov.fill(); } ov.restore(); } });
    impact(u0, C3, [1, .4, .3], .04); inkFrame(u0, C3 + .04, .07); FR.shake = .05 * decay(u0, C3 + .12, 6) + .05 * decay(u0, CR, 7);
  }
  if (rewinding) FR.ov.push(() => { ov.save(); ov.globalAlpha = .9; ov.font = '900 46px RC'; ov.fillStyle = '#ffffff'; ov.textAlign = 'center'; ov.fillText('O TEMPO VOLTA…', W / 2, H * .8); ov.restore(); });
};
// 25 — ele parecia invencível (contra-plongée)
SH[25] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .8, sat: .85 }; daviAt([-.95, 0, .7], PI / 2, { hy: .3, lhip: [-1.5, 0, .3], rhip: [-1.5, 0, -.3], spine: [-.8, 0, 0], lsh: [-.6, 0, .9], rsh: [-.6, 0, -.9] }, { eyes: 'squint', brows: 'sad', mouth: 'o' });
  ramiroAt([.2, 0, .7], -PI / 2, { rsh: [-1.6, 0, -.2], rel: [-1.4, 0, 0], head: [-.2, 0, 0] }, { mouth: 'smile', eyes: 'squint' });
  cam('cabinIn', [-.7, .35, 1.3], [.1, 1.9, .7], { fov: 46, roll: -.06 }); FR.ov.unshift(() => focusLines(W / 2, H * .3, .25, { color: 'rgba(0,0,0,' }));
};
// 26 — o Davi sentiu uma coisa estranha: já tinha visto aquele soco (imagem dupla)
SH[26] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .8 }; daviAt(D0, PI / 2, { hy: .55, lkn: [1.2, 0, 0], rkn: [1.2, 0, 0], spine: [.3, 0, 0] }, { eyes: u > 2.4 ? 'big' : 'dot', brows: 'up', mouth: 'line' });
  ramiroAt([.1, 0, .7], -PI / 2, u > 2.4 ? { ...STRIKE, rsh: [-1.6 * sm(2.4, 3.0, u), 0, -.1] } : {}, { mouth: 'smile' });
  const k = ease(u / d); scene.updateMatrixWorld(true); CLOSE(worldOf(davi().head), { dx: lerp(1.6, 1.3, k), dy: -.05, dz: lerp(1.2, .9, k), fov: 40 });
  FR.ov.push(() => { if (u > 1.8) { const gl = document.getElementById('gl'); ov.save(); ov.globalAlpha = .35 * sm(1.8, 2.2, u); ov.globalCompositeOperation = 'lighter'; ov.drawImage(gl, 0, 0, gl.width, gl.height, 26 + Math.sin(FR.t * 9) * 8, -10, W, H); ov.restore(); txt('?', W * .7, H * .25, { size: 120, color: '#ffffff', scale: backOut((u - 2.0) / .25) }); } });
  zoomPunch(.08 * decay(u, 3.26, 4));
};
// 27 e 28 — Na real: déjà vu
SH[27] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.brain] }); s.cereb.visible = false; FR.grade = GR.sci; FR.bloom = .7; FR.dust = false; const k = ease(u / d); cam('science', [lerp(.4, 0, k), .4, lerp(5.6, 4.6, k)], [0, 0, 0], { fov: 38 });
  FR.ov.push(() => { const a = sm(2.1, 2.4, u); if (a) txt('DÉJÀ VU', W / 2, 300, { size: 96, color: '#ffc21a', scale: backOut((u - 2.1) / .25) }); });
};
SH[28] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { const film = (y, label, col, off) => { ov.save(); ov.translate(0, y); ov.fillStyle = '#1a1a22'; ov.fillRect(0, -90, W, 180); for (let x = -40 + ((FR.t * 120 + off) % 60); x < W; x += 60) { ov.fillStyle = '#e8e8f0'; ov.fillRect(x, -80, 24, 16); ov.fillRect(x, 64, 24, 16); }
      for (let i = 0; i < 5; i++) { ov.fillStyle = col; ov.globalAlpha = .8; ov.fillRect(30 + i * 210 - ((FR.t * 120 + off) % 210), -50, 170, 100); } ov.restore(); txt(label, W / 2, y - 130, { size: 50, color: col }); };
    const m = sm(.9, 1.8, u); film(H * .4 - (1 - m) * 0, 'AGORA', '#8fd0ff', 0); film(H * .4 + 360 * (1 - m), 'LEMBRANÇA', '#ffd34a', 40);
    if (m > .9) txt('O CÉREBRO MISTURA', W / 2, H * .62, { size: 56, color: '#ffffff' }); if (u > 2.5) txt('E A GENTE IGNORA', W / 2, H * .7, { size: 56, color: '#ff8a6a', scale: backOut((u - 2.5) / .25) }); });
};
// 29 — o Davi aprendeu a confiar no que sente, mesmo quando a cabeça duvida
SH[29] = ({ u, d }) => {
  show('court'); FR.grade = mixGrade(GR.cold, GR.gold, sm(1.2, 2.6, u)); const trem = 1 - sm(1.2, 2.6, u); const P = closeHand(u, trem); const pal = P();
  if (u > 2.4) placeSph(0, pal, u * 20, 3.2, .6);
  FR.ov.push(() => { const [x, y] = proj(pal.toArray()); if (u > 2.4) spiralFX(x, y, 180, -u * 7, sm(2.4, 2.8, u), { w: 6 }); if (u < 1.2) filmFX(.6); });
  if (u > 1.15 && u < 1.25) FR.flash = .7;
};
// 30 — aquele déjà vu era memória de verdade; quem volta junto lembra
SH[30] = ({ u, d }) => {
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .72 }; FR.bloom = 1.0; const upk = sm(0, .8, u);
  daviAt(D0, PI / 2, { hy: lerp(.55, .9, upk), lkn: [1.2 * (1 - upk), 0, 0], rkn: [1.2 * (1 - upk), 0, 0], lsh: [-.8, 0, .4], rsh: [-.8, 0, -.4] }, { eyes: 'squint', brows: 'angry', mouth: u > 1.6 ? 'smile' : 'line' });
  ramiroAt([.4, 0, .7], -PI / 2, { rsh: [-1.0, 0, -.2], rel: [-1.2, 0, 0] }, { eyes: u > 2.6 ? 'big' : 'squint', brows: u > 2.6 ? 'up' : 'angry', mouth: u > 2.6 ? 'o' : 'smile' });
  SIDE({ x: -.4, z: lerp(5.0, 4.4, ease(u / d)), fov: 48 });
  FR.ov.push(() => { if (u > 1.6) { const e = proj(worldOf(davi().head).toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(e[0], e[1], 4, e[0], e[1], 120); g.addColorStop(0, 'rgba(255,210,90,.6)'); g.addColorStop(1, 'rgba(255,210,90,0)'); ov.fillStyle = g; ov.fillRect(e[0] - 120, e[1] - 120, 240, 240); ov.restore(); } });
  zoomPunch(.1 * decay(u, 2.48, 4));
};
// 31 — então ele deixou o Ramiro acertar, de propósito: cinco golpes, um por vez, e o Davi decora cada um (1…5)
SH[31] = ({ u: u0, d }) => {
  const moves = [.9, 2.1, 3.3, 4.5, 5.7], CT = moves.map(m => m + .3), fall = 6.45; const u = hitStop(u0, CT, .1);
  show('cabinIn'); FR.grade = { ...GR.warm, vig: .74, sat: .85 }; FR.bloom = 1.0; FR.bars = 1;
  const mi = moves.filter(m => u >= m).length, m = moves[mi - 1] ?? -9, ph = u - m; const ant = mi > 0 && ph < .3, att = mi > 0 && ph >= .3 && ph < .7, hurt = mi > 0 && ph >= .3 && ph < .6;
  const dp = [D0[0] + .3 - Math.min(mi, 5) * .1, 0, D0[2]], sit = sm(fall, fall + .25, u);
  daviAt(dp, PI / 2, sit > 0 ? { hy: lerp(.9, .3, sit), lhip: [-1.5 * sit, 0, .3], rhip: [-1.5 * sit, 0, -.3], spine: [-.6 * sit, 0, 0], lsh: [-.3, 0, .4], rsh: [-.3, 0, -.4] } : hurt ? HURT : { lsh: [-.2, 0, .25], rsh: [-.2, 0, -.25] }, { eyes: 'squint', brows: 'angry', mouth: 'line' });
  const kinds = [STRIKE, { lsh: [-1.6, 0, .1], lel: [0, 0, 0], spine: [.25, .3, 0], rhip: [-.4, 0, 0], lkn: [.4, 0, 0] }, { rhip: [-1.4, 0, -.2], rkn: [.2, 0, 0], spine: [-.2, 0, 0], lsh: [-.8, 0, .6] }, STRIKE, { lsh: [-2.4, 0, .2], lel: [-.6, 0, 0], spine: [.4, 0, 0] }];
  const wind = [WIND, { lsh: [-.6, 0, .9], lel: [-1.8, 0, 0], spine: [-.15, -.4, 0] }, { rhip: [.3, 0, 0], rkn: [1.2, 0, 0], spine: [.2, 0, 0], lsh: [-.8, 0, .6] }, WIND, { lsh: [-.2, 0, .6], lel: [-1.2, 0, 0], spine: [-.2, 0, 0] }];
  const rp = [dp[0] + 1.0, 0, D0[2]]; ramiroAt(rp, -PI / 2, ant ? wind[mi - 1] : att ? kinds[mi - 1] : { rsh: [-.8, 0, -.3], rel: [-.8, 0, 0] }, { mouth: 'smile' });
  const eyes = u0 > 6.75; FR.noCounter = eyes;
  if (eyes) { scene.updateMatrixWorld(true); CLOSE(worldOf(davi().head).add(new THREE.Vector3(.2, 0, 0)), { dx: .9, dy: 0, dz: 1.6, fov: 34 }); FR.bars = 0; }
  else SIDE({ x: (dp[0] + rp[0]) / 2, lx: (dp[0] + rp[0]) / 2, z: 4.0, fov: 50 });
  FR.ov.push(() => { if (!eyes) { CT.forEach((c, i) => { if (u0 > c) { const k = 1 - sm(c + .9, c + 1.2, u0); countFX(i + 1, W * .5, H * .2, k * backOut((u0 - c) / .2)); } });
      if (mi > 0 && ph > .18 && ph < .32) { const c = proj(worldOf(ramiro().rtip).toArray()); ghostLimbs(c[0], c[1], 240, 0, 1); }
      if (hurt && u0 - CT[mi - 1] < .35) { const c = proj(worldOf(davi().spine).toArray()); sakuga(c[0], c[1], 1 - (u0 - CT[mi - 1]) / .35, PI, '#ff8a70'); }
      const e = proj(worldOf(davi().head).toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(e[0], e[1], 4, e[0], e[1], 90); g.addColorStop(0, 'rgba(255,210,90,.55)'); g.addColorStop(1, 'rgba(255,210,90,0)'); ov.fillStyle = g; ov.fillRect(e[0] - 90, e[1] - 90, 180, 180); ov.restore(); }
    else { const k = sm(6.75, 6.95, u0), ey = proj(worldOf(davi().head).toArray())[1] + 20; eyeStrip(k, ey, 330); for (let i = 0; i < 5; i++) { const a = sm(6.85 + i * .1, 7.0 + i * .1, u0); countFX(i + 1, W * (.18 + i * .16), ey + 110 + Math.sin(FR.t * 3 + i) * 10, a * .55); } } });
  CT.forEach(c => impact(u0, c, [1, .4, .3], .05)); FR.shake = Math.max(...CT.map(c => .045 * decay(u0, c + .1, 7)));
};
// 32 — "Tic." seis segundos de volta, e agora o Davi sabia tudo: o golpe aparece como fantasma ANTES, e ele já desvia
SH[32] = ({ u: u0, d }) => {
  const u = hitStop(u0, [4.95], .12);
  const rw0 = .1, rw1 = .9; show('cabinIn', { clockRate: u > rw0 && u < rw1 ? -8 : 1 }); FR.grade = { ...GR.warm, vig: .72 }; FR.bloom = 1.0; REWBAR(u, rw0, rw1); TIC(u, .08);
  const strikes = [1.6, 2.9, 4.2]; const si = strikes.filter(s2 => u >= s2 - .3).length; const dodge = si > 0 ? Math.sin(clamp((u - strikes[si - 1] + .3) / .6) * PI) : 0;
  const counter = sm(4.7, 4.9, u);
  daviAt([D0[0] + .2, 0, D0[2] + dodge * (si % 2 ? .4 : -.4)], PI / 2, u > 4.45 ? (u < 4.7 ? THROW(-.35 * sm(4.45, 4.7, u), 0) : THROW(counter, 0)) : { spine: [-.2 * dodge, 0, (si % 2 ? .4 : -.4) * dodge], lsh: [-.9, 0, .5], rsh: [-.9, 0, -.5] }, { eyes: 'squint', brows: 'angry', mouth: 'smile' });
  const att = si > 0 && u - strikes[si - 1] < .35 && u - strikes[si - 1] > -.05;
  ramiroAt([D0[0] + 1.25, 0, D0[2]], -PI / 2, u > 4.9 ? HURT : att ? STRIKE : {}, { eyes: u > 2.4 ? 'big' : 'squint', brows: u > 2.4 ? 'up' : 'angry', mouth: u > 2.4 ? 'o' : 'smile' });
  scene.updateMatrixWorld(true); if (u > 4.7) { const h = worldOf(davi().rtip), tgt = worldOf(ramiro().spine).add(new THREE.Vector3(0, .3, 0)); flySph(0, h, tgt, (u - 4.7) / .25, .05); }
  SIDE({ x: -.5, lx: -.5, z: 4.2, fov: 48 });
  FR.ov.push(() => { strikes.forEach(s2 => { if (u > s2 - .9 && u < s2 - .3) { const c = proj(worldOf(ramiro().rtip).toArray()); glowStroke(() => { ov.moveTo(c[0], c[1]); ov.lineTo(c[0] - 220, c[1] + 30); }, RED, 12, 22, .65); txt('JÁ VI', c[0] - 120, c[1] - 90, { size: 52, color: '#ffd34a' }); } });
    if (u0 > 4.95 && u0 < 5.4) { const c = proj(worldOf(ramiro().spine).toArray()); sakuga(c[0], c[1], 1 - (u0 - 4.95) / .45, 0, '#ffe8a0'); }
    onoma('TUM!', W * .62, H * .3, FR.t - u0 + 4.95, { size: 160, rot: .1, dur: .7 }); });
  impact(u0, 4.95, [1, .85, .35], .04); inkFrame(u0, 4.99, .07); FR.shake = .05 * decay(u0, 5.07, 6);
};
// 33 — o Ramiro voltou o tempo de novo e de novo; cada volta ensinava mais pro Davi; a luta sai pela porta, na chuva
SH[33] = ({ u: u0, d }) => {
  const HITS = [1.25, 2.85], CI2 = 4.6 + 1.5; const u = hitStop(u0, [...HITS, CI2], .12);
  const outside = u > 7.0; const loops = [[.1, .6], [1.75, 2.2], [3.3, 3.6], [3.7, 4.0], [4.1, 4.4], [8.6, 9.4]];
  const rl = loops.find(([a, b]) => u > a && u < b);
  if (!outside) { show('cabinIn', { clockRate: rl ? -10 : 1 }); FR.grade = { ...GR.warm, vig: .74 }; } else { show('cabin', { storm: true, puddle: 1 }); FR.grade = { ...GR.night, tint: [.9, .96, 1.1], vig: .7 }; FR.rain = .9; FR.dust = false; }
  FR.bloom = 1.0; FR.bars = 1; if (rl) { REWBAR(u, rl[0], rl[1]); TIC(u, rl[0]); }
  if (!outside) {
    let dp = [D0[0] + .2, 0, D0[2]], rp = [D0[0] + 1.6, 0, D0[2]];
    if (u < 3.3) { // duas voltas: em cada uma o Davi já desvia e acerta
      const k = u < 1.75 ? u : u - 1.6; const thrK = sm(.75, 1.0, k); const hitNow = HITS.some(h => u > h && u < h + .5);
      daviAt([dp[0], 0, dp[2] + sm(.6, .8, k) * .3], PI / 2, k < .75 ? THROW(-.35 * sm(.5, .75, k), u < 1.75 ? 0 : 1) : THROW(thrK, u < 1.75 ? 0 : 1), { eyes: 'squint', mouth: 'smile' }); ramiroAt(rp, -PI / 2, hitNow ? HURT : k < .9 ? STRIKE : {}, { eyes: 'big', brows: 'up', mouth: hitNow ? 'o' : 'line' });
      scene.updateMatrixWorld(true); const h = u < 1.75 ? worldOf(davi().rtip) : worldOf(davi().ltip), tgt = worldOf(ramiro().spine).add(new THREE.Vector3(0, .3, 0)); if (k > 1.0) flySph(u < 1.75 ? 0 : 1, h, tgt, (k - 1.0) / .25, .05); else placeSph(u < 1.75 ? 0 : 1, h, k * 20, 1, .7);
      SIDE({ x: -.4, lx: -.4, z: 4.2, fov: 48 });
      FR.ov.push(() => { HITS.forEach(hh => { if (u0 > hh && u0 < hh + .45) { const c = proj(tgt.toArray()); sakuga(c[0], c[1], 1 - (u0 - hh) / .45, 0, '#ffe8a0'); } onoma('TUM!', W * .62, H * .32, FR.t - u0 + hh, { size: 130, rot: .1, dur: .45 }); }); txt(`VOLTA ${u < 1.75 ? 1 : 2}`, W * .2, H * .2, { size: 50, color: '#cfd8ff' }); });
      HITS.forEach(hh => impact(u0, hh, [1, .85, .35], .05));
    } else if (u < 4.6) { // pânico: gira a coroa de novo e de novo (×7, ×8, ×9); close pelo lado dele (ele fica à direita do quadro)
      daviAt(dp, PI / 2, { lsh: [-.6, 0, .4], rsh: [-.6, 0, -.4] }, { eyes: 'squint', mouth: 'smile' }); ramiroAt(rp, -PI / 2, { rsh: [-1.5, 0, -.2], rel: [-1.4, 0, 0], spine: [.15, 0, 0] }, { eyes: 'big', brows: 'up', mouth: 'o' });
      scene.updateMatrixWorld(true); const wh = worldOf(ramiro().rtip).add(new THREE.Vector3(0, .1, 0)); WATCH.set(wh, -u * 30, 1.6, -u * 60); const hp = worldOf(ramiro().head), C0 = SETS.cabinIn.position;
      cam('cabinIn', [hp.x - C0.x - .7, hp.y - .25, hp.z - C0.z + 2.6], [hp.x - C0.x - .25, hp.y - .3, hp.z - C0.z], { fov: 40, ap: .003 }); FR.shake = .012;
      FR.ov.push(() => { const c = proj(hp.toArray()); for (let i = 0; i < 3; i++) circle(c[0] + 60 + i * 20, c[1] - 30 + ((FR.t * 200 + i * 40) % 80), 8, { fill: '#bfe8ff', a: .8 }); txt('DE NOVO?!', W * .4, H * .22, { size: 60, color: '#ff6a50' }); });
    } else { // investida: a primeira ele desvia; a segunda RICOCHETEIA NO TETO e acerta pelas costas; ele atravessa a porta
      const v = u - 4.6, t1 = .5, t2 = 1.0, top = 1.25, hitB = 1.5, crash = 1.6; const ceil = CI([1.0, 3.08, .7]);
      const fly = sm(hitB + .05, crash + .5, v), lean = sm(.6, .75, v) * (1 - sm(.95, 1.1, v));
      daviAt([dp[0] + sm(0, .4, v) * .5, 0, dp[2]], PI / 2, v < t1 ? THROW(-.35 * sm(.25, t1, v), 0) : v < t2 ? (v < t2 - .2 ? THROW(1, 0) : THROW(-.35 * sm(t2 - .2, t2, v), 1)) : v < t2 + .3 ? THROW(sm(t2, t2 + .1, v), 1) : { lsh: [-.8, 0, .4], rsh: [-.8, 0, -.4] }, { eyes: 'squint', mouth: 'line' });
      ramiroAt([lerp(rp[0], 3.9, fly), Math.sin(fly * PI) * .4, rp[2] + fly * .6], -PI / 2, v > hitB ? HURT : { spine: [0, 0, lean * .6], head: [0, .4 * lean, 0] }, v > hitB ? { eyes: 'closed', mouth: 'o' } : { eyes: 'big', mouth: 'o' });
      scene.updateMatrixWorld(true); const back = worldOf(ramiro().spine).add(new THREE.Vector3(.1, .35, 0));
      if (v < t1) placeSph(0, worldOf(davi().rtip), v * 20, 1, .8); else if (v < t1 + .5) flySph(0, worldOf(davi().rtip), CI([3.8, 1.5, .5]), (v - t1) / .45, .1);
      if (v < t2) placeSph(1, worldOf(davi().ltip), v * 20, 1, .8); else if (v < top) flySph(1, worldOf(davi().ltip), ceil, (v - t2) / (top - t2), .1); else if (v < hitB + .1) flySph(1, ceil, back, (v - top) / (hitB - top), -.1);
      if (v > t1 + .45) burstShards([3.8, 1.5, .55], (v - t1 - .45) * .8, 20); if (v > crash) burstShards([3.9, 1.4, 1.2], (v - crash) * .8, 70);
      if (v >= hitB && u0 < CI2 + .3) { CLOSE(worldOf(ramiro().spine).add(new THREE.Vector3(0, .2, 0)), { dx: .3, dy: .1, dz: 3.6, fov: 46 }); speedBg(1 - sm(CI2 + .2, CI2 + .3, u0), 'gold', 4.3); } else SIDE({ x: .4, lx: .6, ly: 1.5, z: 5.0, fov: 54 });
      FR.ov.push(() => { onoma('TING!', W * .6, H * .16, FR.t - u0 + 4.6 + top, { size: 110, rot: .15, c1: '#ffffff', c2: '#ffd34a', dur: .45 });
        if (u0 > CI2 && u0 < CI2 + .6) { const c = proj(back.toArray()); sakuga(c[0], c[1], 1 - (u0 - CI2) / .6, 0, '#ffe8a0'); }
        onoma('KRASH!', W * .62, H * .35, FR.t - u0 + 4.6 + crash + .12, { size: 170, rot: -.1, c1: '#ffffff', c2: '#ffb347', dur: .9 }); if (v > 2.1) whipSmear(sm(2.1, 2.4, v), 1); });
      impact(u0, CI2, [1, .85, .35], .04); inkFrame(u0, CI2 + .04, .07); FR.shake = .07 * decay(u0, CI2 + .12, 4);
    }
  } else { // na chuva: ×10 — as gotas PARAM NO AR e voltam a cair; o Davi sai pela porta de novo, calmo; frente a frente nas poças
    const v = u - 7.0; const DP = [-1.6, 0, 3.4], RP = [1.6, 0, 3.4];
    const still = sm(1.65, 1.8, v) * (1 - sm(2.2, 2.4, v)); if (still > 0) { FR.rainStill = still; FR.rainT = T0[33] + 8.62; }
    const reEnter = (v > 1.6 && v < 3.2) ? sm(1.6, 2.6, v) : 1; const dp = [lerp(-.8, DP[0], v < 1.6 ? sm(0, 1.4, v) : reEnter), 0, lerp(2.0, DP[2], v < 1.6 ? sm(0, 1.4, v) : reEnter)];
    put(davi(), 'cabin', dp, faceTo4(dp, RP)); pose(davi(), v < 1.4 || (v > 1.6 && v < 2.6) ? walkPose(v, .8, .4) : { lsh: [-1.0, 0, .3], rsh: [-1.0, 0, -.3], lel: [-1.2, 0, 0], rel: [-1.2, 0, 0], hy: .9 }); face(davi(), { brows: 'angry', mouth: 'line', eyes: 'squint' });
    put(ramiro(), 'cabin', [lerp(.6, RP[0], sm(0, 1.0, v)), 0, lerp(2.4, RP[2], sm(0, 1.0, v))], faceTo4(RP, DP)); pose(ramiro(), v < 1.0 ? walkPose(v, 1.2, .5) : { rsh: [-1.5, 0, -.2], rel: [-1.4, 0, 0], spine: [.2, 0, 0], hy: .88 }); face(ramiro(), { eyes: 'big', brows: 'angry', mouth: 'o' });
    scene.updateMatrixWorld(true); WATCH.set(worldOf(ramiro().rtip).add(new THREE.Vector3(0, .1, 0)), -v * 20, 1.6, -v * 40);
    if (v > 4.2) { const p = [worldOf(davi().rtip), worldOf(davi().ltip)]; p.forEach((pp, i) => placeSph(i, pp.add(new THREE.Vector3(0, .06, 0)), v * 30, 1, .9)); }
    if (v < 4.2) cam('cabin', [0, 2.6, 11.0], [0, 1.3, 2.8], { fov: 50 }); else { const k = (v - 4.2) / 2.92; cam('cabin', [lerp(0, -.3, k), lerp(.8, .65, k), lerp(10.4, 9.6, k)], [0, 1.25, 3.4], { fov: 52 }); }
    FR.ov.push(() => { [8.3, 9.9, 12.0].forEach((l, i) => lightning(T0[33] + l, W * (.3 + i * .2))); if (v > 1.7 && v < 3.0) txt('NÃO ADIANTA', W / 2, H * .22, { size: 58, color: '#ffd34a', a: sm(1.9, 2.1, v) * (1 - sm(2.8, 3.0, v)) }); });
    [8.3, 9.9, 12.0].forEach(l => { if (u > l && u < l + .1) FR.flash = .35; });
  }
};
// 34 — o golpe final, em sequência de cinema: preparação de herói → arremesso → a esfera girando em close → a coroa vai pra frente → a segunda esfera → QUADRO DE IMPACTO → silêncio
SH[34] = ({ u: u0, d }) => {
  const u = hitStop(u0, [7.1], .13);
  show('cabin', { storm: true, puddle: 1 }); FR.grade = { ...GR.night, tint: [.9, .96, 1.1], vig: .76 }; FR.rain = .8; FR.dust = false; FR.bloom = 1.15; FR.bars = 1;
  const DP = [-1.6, 0, 3.4], RP = [1.6, 0, 3.4]; const rel = 2.6, crownT = 4.5, hitT = 7.1;
  put(davi(), 'cabin', DP, faceTo4(DP, RP)); put(ramiro(), 'cabin', RP, faceTo4(RP, DP));
  const wind = sm(.4, rel - .2, u), thr = sm(rel - .15, rel + .15, u);
  pose(davi(), u < rel + .4 ? { rsh: [lerp(-.8, -2.8, wind) + thr * 2.0, 0, -.3], rel: [lerp(-1.0, -1.4, wind) * (1 - thr), 0, 0], lsh: [-1.4, 0, .4], lel: [-.4, 0, 0], spine: [-.15 * wind + thr * .45, .4 * wind - thr * .8, 0], lhip: [-.4 * thr, 0, 0], rkn: [.5 * wind, 0, 0], hy: .85 } :
    u < hitT - .9 ? { lsh: [-2.6 + sm(hitT - 1.6, hitT - 1.1, u) * 2.0, 0, .3], lel: [-1.2, 0, 0], rsh: [-1.2, 0, -.3], spine: [.3, .3, 0], hy: .86 } : { lsh: [-.9, 0, .3], rsh: [-.9, 0, -.3], spine: [.2, 0, 0] });
  face(davi(), { brows: 'angry', eyes: 'squint', mouth: u > hitT ? 'line' : 'line' });
  const down = sm(hitT + 1.6, hitT + 2.6, u);
  pose(ramiro(), u < hitT ? { rsh: [-1.4, 0, -.3], rel: [-1.2, 0, 0], lsh: [-1.2, 0, .3], lel: [-1.3, 0, 0] } : { ...HURT, hy: lerp(.85, .5, down), lkn: [1.2 * down, 0, 0], rkn: [1.2 * down, 0, 0] }, u < hitT ? { eyes: 'squint', mouth: 'o' } : { eyes: 'big', brows: 'up', mouth: 'o' });
  scene.updateMatrixWorld(true); const wpos = worldOf(ramiro().rtip).add(new THREE.Vector3(0, .12, 0)); const hR = worldOf(davi().rtip), hL = worldOf(davi().ltip);
  const fwd = u > crownT ? (u - crownT) * 30 : 0;
  if (u < hitT) WATCH.set(wpos, u < crownT ? -u * 20 : fwd, 1.8, u > crownT ? fwd * 3 : 0); else { const t = (u - hitT) * .3; WATCH.set(wpos.clone().add(new THREE.Vector3(t * 2.0, t * 2.4 - t * t * 4, t * 1.0)), fwd, 1.8, 0); }
  // esfera 1: da mão direita até a coroa (voo lento entre rel e crownT); esfera 2: da mão esquerda até a mão do Ramiro (entre crownT+1 e hitT)
  const A = bez(hR.clone(), cCab([0, 2.6, 4.6]), wpos.clone().add(new THREE.Vector3(0, .22, 0))), q1 = clamp((u - rel) / (crownT - rel));
  const B = bez(hL.clone(), cCab([0, .8, 5.0]), wpos.clone()), q2 = clamp((u - (hitT - 1.5)) / 1.5);
  if (u < rel) placeSph(0, hR.clone().add(new THREE.Vector3(0, .06, 0)), u * 40, 1, .9); else if (u < hitT) placeSph(0, A(q1), u * 60, 1, .95); else placeSph(0, A(1).add(new THREE.Vector3(0, -(u - hitT) * 2, 0)), u * 10, 1, .5);
  if (u < hitT - 1.5) placeSph(1, hL.clone().add(new THREE.Vector3(0, .06, 0)), u * 40, 1, .9); else if (u < hitT + .05) placeSph(1, B(q2), u * 70, 1, .95); else placeSph(1, B(1).add(new THREE.Vector3(-(u - hitT) * .6, -(u - hitT) * 1.5, 0)), u * 10, 1, .5);
  const trail = (P, q, i) => { const pts = []; for (let j = 0; j <= 14; j++) pts.push(P(Math.max(0, q - .3 + .3 * j / 14))); SPR[i].set(pts, 1); };
  if (u > rel && u < crownT + .4) trail(A, q1, 0); if (u > hitT - 1.5 && u < hitT + .2) trail(B, q2, 1);
  // câmeras: (1) herói de baixo; (2) por trás do ombro no arremesso; (3) close acompanhando a esfera girando; (4) close do relógio; (5) close da segunda esfera; (6) impacto; (7) depois
  const C0 = SETS.cabin.position;
  if (u < rel) { const k = u / rel; cam('cabin', [DP[0] + .9, .35, DP[2] + 1.5 - k * .2], [DP[0], 1.75, DP[2]], { fov: 40, roll: .08 }); FR.ov.push(() => { auraFX(davi(), sm(.2, .8, u)); const h = proj(hR.toArray()); spiralFX(h[0], h[1], 90, -u * 10, sm(.3, .8, u), { w: 5 }); }); }
  else if (u < rel + .5) { cam('cabin', [DP[0] - .8, 1.9, DP[2] + .9], [RP[0], 1.4, RP[2]], { fov: 42 }); FR.ov.unshift(() => speedStreaks(0, .7)); }
  else if (u < crownT - .5) { const p = A(q1); const back = A(Math.max(0, q1 - .06)); camera.position.set(back.x - .05, back.y + .12, back.z + .55); camera.up.set(0, 1, 0); camera.lookAt(p); camera.fov = 30; camera.updateProjectionMatrix(); FR.focus = camera.position.distanceTo(p); FR.aperture = .006;
    FR.ov.push(() => { const c = proj(p.toArray()); spiralFX(c[0], c[1], 220, -u * 14, 1, { w: 7, arms: 3 }); const r = rng(frameNo(FR.t)); for (let i = 0; i < 26; i++) { const a = r() * TAU, rr = 120 + r() * 260; line([[c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr], [c[0] + Math.cos(a) * (rr + 40), c[1] + Math.sin(a) * (rr + 40)]], { color: '#cfe0ff', w: 3, a: .7 }); }
      txt('GIRO', W * .5, H * .2, { size: 90, color: '#ffd34a', a: sm(rel + .6, rel + .9, u) * (1 - sm(crownT - .8, crownT - .5, u)) }); }); }
  else if (u < hitT - 1.5) { CLOSE(wpos, { dx: .55, dy: .08, dz: .75, fov: 30 }); FR.ov.push(() => { const c = proj(wpos.toArray()); if (u > crownT) { spiralFX(c[0], c[1], 160, fwd * .2, .95, { w: 6 }); spiralFX(c[0], c[1], 120, -fwd * .2, .8 * (1 - sm(crownT, hitT - 1.8, u)), { col: RED, w: 5, sparks: false }); txt('▶▶  PRA FRENTE', W / 2, H * .22, { size: 60, color: '#ffd34a', a: sm(crownT, crownT + .2, u) }); } }); impact(u, crownT, [1, .9, .5], .06); }
  else if (u < hitT) { const p = B(q2); const back = B(Math.max(0, q2 - .07)); camera.position.set(back.x, back.y + .1, back.z + .5); camera.up.set(0, 1, 0); camera.lookAt(p); camera.fov = 30; camera.updateProjectionMatrix(); FR.focus = camera.position.distanceTo(p); FR.aperture = .006;
    FR.ov.push(() => { const c = proj(p.toArray()); spiralFX(c[0], c[1], 200, u * 16, 1, { w: 7, arms: 3 }); }); }
  else if (u < hitT + .5) { CLOSE(wpos, { dx: .7, dy: .05, dz: 1.1, fov: 32, roll: .1 }); speedBg(1 - sm(hitT + .28, hitT + .42, u0), 'gold', 2.0); FR.ov.push(() => { const c = proj(wpos.toArray()); sakuga(c[0], c[1], 1 - (u - hitT) / .5, 0, '#fff7c0'); spiralWave(c[0], c[1], (u - hitT) / .5, 1, { R: 700, sy: .8, rings: 4 }); }); }
  else { const k = (u - hitT - .5) / (d - hitT - .5); cam('cabin', [lerp(0, .4, k), lerp(1.4, 1.8, k), lerp(9.6, 10.6, k)], [0, 1.0, 3.4], { fov: 50, ap: .002 }); FR.rain = .5; }
  FR.ov.push(() => onoma('TÁ!', W * .58, H * .3, FR.t - u0 + hitT + .13, { size: 190, rot: -.1, dur: .9 }));
  impact(u0, hitT, [1, .9, .5], .14); if (u0 >= hitT && u0 < hitT + .14) FR.ov.push(() => { focusLines(W / 2, H * .45, 1, { color: 'rgba(12,8,8,', inner: .22, n: 110 }); halftone(.5, '12,8,8'); }); zoomPunch(.16 * decay(u0, hitT + .13, 4)); FR.shake = .06 * decay(u0, hitT + .13, 5);
};
function cCab(p) { return cwSet('cabin', p); }
// 35 — todos os relógios da cabana pararam ao mesmo tempo
SH[35] = ({ u, d }) => {
  const stop = 1.56; show('cabinIn', { clockRate: u < stop ? 1 : 0, clockT: Math.min(u, stop) + T0[35] }); FR.grade = { ...GR.warm, sat: lerp(.95, .55, sm(stop, stop + .4, u)), vig: .78 }; FR.bloom = .8;
  const k = ease(u / d); cam('cabinIn', [lerp(-2.6, 2.6, k), 1.6, .4], [lerp(-2.6, 2.6, k) * .6, 1.6, -2.9], { fov: 42 });
  FR.ov.push(() => { if (u > stop && u < stop + .5) { ov.save(); ov.globalAlpha = 1 - (u - stop) / .5; ov.strokeStyle = '#ffffff'; ov.lineWidth = 6; for (let i = 0; i < 3; i++) { ov.beginPath(); ov.arc(W / 2, H / 2, 200 + (u - stop) * 900 + i * 60, 0, TAU); ov.stroke(); } ov.restore(); } if (u < stop) rainFX(.15); });
  if (u > stop && u < stop + .05) FR.flash = .2;
};
// 36 — no baú, o pergaminho; amarrado num canto, o Kael
SH[36] = ({ u, d }) => {
  show('cabinIn', { clockRate: 0, clockT: T0[35] + 1.56, lid: sm(.15, .7, u), scroll: true }); FR.grade = { ...GR.warm, sat: .7, vig: .78 }; FR.bloom = .8;
  daviAt([2.4, 0, 2.2], .9, { spine: [.5, 0, 0], rsh: [-1.4, 0, -.2], rel: [-.6, 0, 0], lsh: [-1.2, 0, .3], hy: .8 }, { eyes: 'dot', brows: 'up' });
  put(kael(), 'cabinIn', [3.35, 0, -.4], -1.2); pose(kael(), { ...SIT_CROSS, lsh: [-.2, 0, -.3], rsh: [-.2, 0, .3], head: [.35, 0, .2] }); face(kael(), { eyes: 'squint', brows: 'sad', mouth: 'line' });
  const pan = sm(1.4, 2.4, u); cam('cabinIn', [lerp(.6, 1.2, pan), lerp(1.8, 1.3, pan), lerp(4.6, 2.2, pan)], [lerp(3.0, 3.3, pan), lerp(.6, .9, pan), lerp(1.6, -.4, pan)], { fov: 42 });
  FR.ov.push(() => { if (pan > .5) { scene.updateMatrixWorld(true); const c = proj(worldOf(kael().spine).toArray()); ov.save(); ov.strokeStyle = '#a0804a'; ov.lineWidth = 9; for (let i = 0; i < 4; i++) { ov.beginPath(); ov.ellipse(c[0], c[1] - 30 + i * 34, 120, 26, .08, 0, TAU); ov.stroke(); } ov.restore(); } });
};
// 37 — "Tu acha que ele era forte? Ele só voltava 6 segundos. O mestre dele para o tempo inteiro." (Olho do Redemoinho no horizonte)
SH[37] = ({ u, d }) => {
  if (u < 3.2) { show('cabinIn', { clockRate: 0, clockT: T0[35] + 1.56, lid: 1, scroll: true }); FR.grade = { ...GR.warm, sat: .7, vig: .8 };
    put(kael(), 'cabinIn', [3.35, 0, -.4], -1.2); pose(kael(), { ...SIT_CROSS, lsh: [-.2, 0, -.3], rsh: [-.2, 0, .3], head: [.1, 0, 0] }); face(kael(), { eyes: 'squint', brows: 'angry', mouth: Math.sin(u * 16) > 0 && u > .1 && u < 2.9 ? 'o' : 'smile', mouthSize: .6 });
    const k = ease(u / 3.2); cam('cabinIn', [lerp(1.5, 1.7, k), 1.2, lerp(1.6, 1.2, k)], [3.35, .9, -.4], { fov: 34, ap: .003 }); }
  else { show('cabin', { storm: true }); FR.grade = { ...GR.night, tint: [.95, .95, 1.08] }; FR.rain = .4; FR.dust = false; CEYE.visible = true; CEYE.update(FR.t, { R: 7, Hh: 30, speed: .8 });
    put(davi(), 'cabin', [-.8, 0, 3.2], PI + .3); pose(davi(), { lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3] }); put(kael(), 'cabin', [.2, 0, 3.4], PI - .2); pose(kael(), { lsh: [-.6, 0, .3], rsh: [-.3, 0, -.3], spine: [.2, 0, 0] });
    putHorse('cabin', [-2.6, 0, 3.8], PI * .8, 'stand', u); const k = ease((u - 3.2) / (d - 3.2)); cam('cabin', [lerp(-.2, 0, k), 1.3, lerp(7.6, 8.4, k)], [-6, 4.5, -30], { fov: 42 }); FR.bars = 1;
    FR.ov.push(() => { const e = proj(cCab([-16, 10, -48]).toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(e[0], e[1], 10, e[0], e[1], 300); g.addColorStop(0, 'rgba(255,190,110,.35)'); g.addColorStop(1, 'rgba(255,190,110,0)'); ov.fillStyle = g; ov.fillRect(e[0] - 300, e[1] - 300, 600, 600); ov.restore(); spiralFX(e[0], e[1], 220, -u * 2, .5, { col: RED, w: 3, sparks: false }); }); }
};
// 38 — CTA: parte 5
SH[38] = ({ u, d }) => {
  show('paint', { sub: 'mtnNight' }); const k = ease(u / d); FR.grade = GR.night; FR.bloom = .7; FR.dust = false; FR.noAO = true;
  cam('paint', [0, lerp(7.2, 6.6, k), lerp(4, 10, k)], [0, lerp(10.2, 9.8, k), -22], { fov: 40, ap: .00005 });
  FR.ov.push(() => { const a = sm(.75, 1.05, u); if (a) { txt('5.', W / 2, 330, { size: 240, color: '#ffe6a0', a, scale: backOut((u - .75) / .3), stroke: 14 }); spiralFX(W / 2, 330, 230, u * 2, a * .5, { w: 4, arms: 2 }); }
    ov.save(); ov.globalAlpha = sm(1.2, 1.8, u); ov.fillStyle = '#0a0a14'; const x = W * .72, y = H * .62; ov.beginPath(); ov.ellipse(x, y, 70, 28, 0, 0, TAU); ov.fill(); ov.lineWidth = 16; ov.strokeStyle = '#0a0a14'; ov.lineCap = 'round'; ov.beginPath(); ov.moveTo(x + 50, y - 10); ov.lineTo(x + 80, y - 60); ov.stroke(); ov.beginPath(); ov.ellipse(x + 92, y - 66, 20, 10, .5, 0, TAU); ov.fill();
    [[-50, 0], [-35, 0], [40, 0], [55, 0]].forEach(([lx]) => { ov.lineWidth = 9; ov.beginPath(); ov.moveTo(x + lx, y + 10); ov.lineTo(x + lx, y + 70); ov.stroke(); }); ov.lineWidth = 6; ov.beginPath(); ov.moveTo(x - 66, y - 6); ov.quadraticCurveTo(x - 92, y + 10, x - 86, y + 44); ov.stroke();
    ov.beginPath(); ov.ellipse(x + 2, y - 50, 14, 30, 0, 0, TAU); ov.fill(); ov.beginPath(); ov.arc(x + 2, y - 90, 14, 0, TAU); ov.fill(); ov.restore(); });
  FR.black = sm(d - .7, d - .05, u);
};
