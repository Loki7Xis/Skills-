// O GIRO · Parte 2 — planos e camada de anime. Carregado por main.js com ?p=2.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, BBP, HANDS, SH, ANIME, scene, camera, ov,
  mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral, makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor,
  canvasTex, glowTex, gradientBg, woodTex, rng,
  makeHuman, pose, face, makeHand2D, palmPoint, paintedPlane,
  mixGrade, newSet, show, wp, put, cam, L3, proj, worldOf, stone, spiral, placeStone, SKIN,
  skyNight, sciBg, lights, plane, box, cyl, tree, flame,
  bigHand, grabHand, txt, label3d, line, arrow, circle, T0, wordT, v3, davi, monk, sitMonk, monkTip,
  FPS, frameNo, focusLines, speedStreaks, halftone, onoma, impact, decay, zoomPunch } = G;
import { chefHand, parchment, logSpiral, bodyScrollTex, kaelScrollTex, shellTex, drawSunflower, sunflowerTex, spoonTex, ivyTex, herbTex, drawWater, waterTex, PAINTED, kStones, kSpirals, groundStone, GOLD, RED, glowStroke, spiralFX, sparkBurst, spiralWave, trailFX, auraFX, godRays, birds, dizzyEyes, bez, trailOf, cw, hideStone, TAU, C, wt, closeHand, rot2cam, throwPose } from './comum.js';

// ---- os planos ----
// mão de close (mesmo enquadramento da Parte 1)
// laço da pedra que volta (planos 5 e 6): elipse em volta do pátio, começa e termina na mão
const LOOP = (() => { const c = [-1.0, 1.5, .3], rx = 3.4, rz = 2.3, h0 = [2.15, 1.5, 1.95]; const a0 = Math.atan2((h0[2] - c[2]) / rz, (h0[0] - c[0]) / rx), s = Math.hypot((h0[0] - c[0]) / rx, (h0[2] - c[2]) / rz);
  return (t) => cw([c[0] + rx * s * Math.cos(a0 - t * TAU), 1.5 + Math.sin(t * PI) * .7, c[2] + rz * s * Math.sin(a0 - t * TAU)]); })();
const LOOP_T = 4.5;   // segundos de voo
const loopTrail = (q) => { const pts = []; for (let i = 0; i <= 26; i++) { const t = q - .22 + .22 * i / 26; if (t < 0) continue; pts.push(proj(LOOP(t).toArray())); } return pts; };

// 1 — gancho: a pedra cruza o pátio em curva e volta para a palma
SH[1] = ({ u, d }) => {
  const s = show('court'); FR.grade = GR.gold; FR.bloom = .6;
  const land = 3.32;
  if (u < 2.7) { put(davi(), 'court', [2.3, 0, 2.15], -2.3); pose(davi(), { rsh: [-1.5, 0, -.1], rel: [-.3, 0, 0], lsh: [-.5, 0, .3] }); face(davi(), { eyes: 'dot', brows: 'up', mouth: 'line', look: -.6 });
    const q = clamp(u / 2.7) * .78 + .1; const p = LOOP(q); placeStone(p, u * 40, .8, 1.3);
    const k = ease(u / 2.7); cam('court', [lerp(.8, .2, k), lerp(4.4, 3.6, k), lerp(7.4, 6.6, k)], [-.8, 1.1, -.4], { fov: 44 });
    FR.ov.push(() => trailFX(loopTrail(q), 1));
  } else { const P = closeHand(u, 0); const pal = P(); const q = clamp((u - 2.7) / (land - 2.7));
    const from = pal.clone().add(new THREE.Vector3(-1.4, 1.2, -.6)); const p = u < land ? from.clone().lerp(pal, easeIn(q)) : pal; if (u < land) p.y += Math.sin(q * PI) * .3;
    placeStone(p, u * 30, u >= land ? sm(land, land + .2, u) : .4, 2.6, 1.5);
    FR.ov.push(() => { if (u < land) { const pts = []; for (let i = 0; i <= 16; i++) { const t = Math.max(0, q - .5 + .5 * i / 16); const pp = from.clone().lerp(pal, easeIn(t)); pp.y += Math.sin(t * PI) * .3; pts.push(proj(pp.toArray())); } trailFX(pts, 1, GOLD, 26); }
      const [x, y] = proj(pal.toArray()); if (u >= land) { spiralWave(x, y, (u - land) / .7, 1, { R: 420, sy: .6 }); spiralFX(x, y, 150, -u * 6, sm(land, land + .2, u) * .9, { w: 6 }); }
      onoma('PLIM!', W * .7, H * .3, FR.t - u + land, { size: 120, rot: .12, c1: '#ffffff', c2: '#ffe27a' }); });
    impact(u, land, [1, .9, .45], .06); zoomPunch(.1 * decay(u, land, 5)); FR.shake = .02 * decay(u, land, 6);
  }
};
// 2 — "era só a rodinha: agora ele ia girar sem ela" (mão vazia tremendo, pedra ao lado)
SH[2] = ({ u, d }) => {
  show('court'); const P = closeHand(u, 1, { pos: [1.05 - u * .02, 3.1, 4.3 - u * .05] }); const pal = P();
  groundStone.visible = true; groundStone.position.copy(pal).add(new THREE.Vector3(.75, -.35, .15)); groundStone.scale.setScalar(2.6); groundStone.ball.rotation.set(.3, 0, 0);
  const warm = sm(3.8, 4.6, u); FR.grade = mixGrade(GR.cold, GR.gold, warm);
  const g = sm(4.5, 4.95, u);
  FR.ov.push(() => { const [x, y] = proj(pal.toArray()); spiralFX(x, y, 170, -u * 5, g * .85, { w: 6 }); if (g > 0) spiralWave(x, y, (u - 4.88) / .8, .9, { R: 380, sy: .6 }); });
  FR.ov.unshift(() => focusLines(W / 2, H * .55, .25 + .4 * decay(u, 4.88, 3) * (u > 4.88 ? 1 : 0), { color: 'rgba(255,236,170,' }));
  zoomPunch(.1 * decay(u, 4.88, 5));
};
// 3 — "o Giro não nasceu pra brigar. Nasceu pra curar." (monge à luz da tocha, pergaminho)
SH[3] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.bloom = .85; FR.dust = false;
  sitMonk([-1.2, 0, -.6], .9, { rsh: [-1.0, 0, -.2], rel: [-.8, 0, 0], lsh: [-1.0, 0, .2], lel: [-.8, 0, 0] }); face(monk(), { eyes: 'squint', mouth: u > 3.1 ? 'smile' : 'line', brows: 'neutral' });
  put(davi(), 'court', [.9, 0, -.1], -1.6); pose(davi(), { ...SIT_CROSS, lsh: [-.4, 0, .3], rsh: [-.4, 0, -.3], head: [.1, 0, 0] }); face(davi(), { eyes: 'dot', brows: u > 2.4 && u < 3.1 ? 'sad' : 'up' });
  const sc = C.bodyScroll; sc.visible = true; sc.position.set(-.3, .7, .45); sc.scale.setScalar(.7);
  const k = ease(u / d); cam('court', [lerp(1.5, 1.2, k), lerp(1.5, 1.4, k), lerp(3.3, 2.9, k)], [-.75, .95, -.3], { fov: 38 });
  rot2cam(sc);
  const glow = sm(3.5, 3.8, u);
  FR.ov.push(() => { const [x, y] = proj(sc.getWorldPosition(new THREE.Vector3()).toArray()); spiralFX(x - 40, y - 30, 120, u * 2, glow * .8, { w: 4, arms: 2 });
    if (glow) { ov.save(); ov.globalCompositeOperation = 'lighter'; const g = ov.createRadialGradient(x, y, 10, x, y, 360); g.addColorStop(0, `rgba(255,190,80,${.35 * glow})`); g.addColorStop(1, 'rgba(255,190,80,0)'); ov.fillStyle = g; ov.fillRect(x - 360, y - 360, 720, 720); ov.restore(); } });
  zoomPunch(.13 * decay(u, 3.6, 4)); if (u > 3.6) FR.ov.unshift(() => focusLines(W * .45, H * .45, .45 * decay(u, 3.6, 2.5), { color: 'rgba(255,225,140,' }));
};
// 4 — tigela d'água: o giro passa pro que toca (ondas em espiral tremendo com a mão)
SH[4] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; FR.bloom = .7;
  const trem = 1, spiralK = sm(2.1, 2.5, u) * (.6 + .4 * sm(4.4, 4.8, u));
  drawWater(FR.t, trem * (1 + sm(5.0, 5.4, u)), spiralK);
  const bc = worldOf(C.bowl); const center = bc.clone().add(new THREE.Vector3(0, .14, 0));
  placeStone(center, u * 30, .4 + spiralK * .6, 1.1, .9);
  bigHand.visible = true; bigHand.scale.setScalar(.2); bigHand.position.copy(bc).add(new THREE.Vector3(.36, .13, .16)); bigHand.rotation.set(-.35 + tremor(u, .07, 1), .3, tremor(u, .08, 3));
  sitMonk([-1.2, 0, -.6], .9, { rsh: [-1.3, 0, -.4], rel: [-.6, 0, 0] });
  const k = ease(u / d); cam('court', [lerp(.35, .2, k), lerp(1.35, 1.15, k), lerp(1.35, 1.15, k)], [-.25, .5, .3], { fov: 36, ap: .003 });
  FR.ov.push(() => { const [x, y] = proj(center.toArray()), [hx, hy] = proj(bigHand.position.toArray());
    if (u > 2.9) spiralWave(x, y, (u - 2.96) / 1.1, .8, { R: 360, sy: .45 });
    const link = sm(5.0, 5.4, u); if (link) { const ph = FR.t * 4; glowStroke(() => { for (let i = 0; i <= 40; i++) { const t = i / 40; ov[i ? 'lineTo' : 'moveTo'](lerp(hx, x, t), lerp(hy, y, t) + Math.sin(t * 18 + ph * 3) * 14); } }, GOLD, 5, 18, link * .9);
      label3d('MESMO RITMO', [x, 0, 0].length ? bigHand.position.clone().lerp(center, .5).add(new THREE.Vector3(0, .12, 0)).toArray() : [0, 0, 0], { size: 46, color: '#ffd34a', a: link }); } });
};
// 5 — "Lição dois: dar o giro certo pra pedra voltar." (arremesso, curva larga)
SH[5] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; const rel = 1.0;
  put(davi(), 'court', [2.4, 0, 2.2], -2.3); pose(davi(), throwPose(u, rel)); face(davi(), { brows: 'angry', mouth: 'line' });
  sitMonk([-1.2, 0, -.6], .9, { rsh: [-.4, 0, -.2], rel: [-1.0, 0, 0] });
  if (u < rel) placeStone(worldOf(davi().rtip).add(new THREE.Vector3(0, .05, 0)), u * 20, .5);
  else { const q = (u - rel) / LOOP_T; placeStone(LOOP(q), u * 45, 1, 1.2); FR.ov.push(() => trailFX(loopTrail(q), 1)); }
  const k = ease(u / d); cam('court', [lerp(5.4, 5.8, k), lerp(3.8, 4.8, k), lerp(6.4, 7.2, k)], [-.8, 1.0, -.3], { fov: 46 });
  zoomPunch(.06 * decay(u, rel, 6));
};
// 6 — a pedra faz a volta e cai de novo na mão
SH[6] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; const t0 = T0[6] - T0[5] - 1.0;   // tempo de voo já passado
  const catchT = 2.34;
  if (u < 1.95) { put(davi(), 'court', [2.4, 0, 2.2], -2.3); pose(davi(), { rsh: [-1.4, 0, -.1], rel: [-.6, 0, 0], lsh: [-.4, 0, .3] }); face(davi(), { eyes: 'big', brows: 'up', mouth: 'o', look: .4 });
    const q = (t0 + u) / LOOP_T; placeStone(LOOP(Math.min(q, .985)), (t0 + u) * 45, 1, 1.2); FR.ov.push(() => trailFX(loopTrail(Math.min(q, .985)), 1));
    const k = ease(u / 1.95); cam('court', [lerp(6.4, 6.0, k), lerp(3.0, 2.7, k), lerp(1.4, 1.0, k)], [-.6, 1.3, .3], { fov: 44 });
  } else { const P = closeHand(u, 0); const pal = P(); const q = clamp((u - 1.95) / (catchT - 1.95));
    const from = pal.clone().add(new THREE.Vector3(1.3, .9, -.9)); const p = u < catchT ? from.clone().lerp(pal, easeIn(q)) : pal;
    placeStone(p, u * 30, u >= catchT ? 1 : .5, 2.6, 1.5);
    FR.ov.push(() => { const [x, y] = proj(pal.toArray()); if (u < catchT) { const pts = []; for (let i = 0; i <= 14; i++) { const t = Math.max(0, q - .5 + .5 * i / 14); pts.push(proj(from.clone().lerp(pal, easeIn(t)).toArray())); } trailFX(pts, 1, GOLD, 24); }
      else { spiralWave(x, y, (u - catchT) / .6, 1, { R: 380, sy: .6 }); sparkBurst(x, y, 160, 26, decay(u, catchT, 3), GOLD, 4); }
      onoma('PLIM!', W * .3, H * .32, FR.t - u + catchT, { size: 120, rot: -.1, c1: '#ffffff', c2: '#ffe27a' }); });
    impact(u, catchT, [1, .9, .45], .06); zoomPunch(.08 * decay(u, catchT, 5));
  }
};
// 7 — "Na real, é o truque do bumerangue."
SH[7] = ({ u, d }) => {
  show('lab2', { sub: [SETS.lab2.boom] }); FR.grade = GR.sci; FR.bloom = .6; FR.dust = false;
  const b = SETS.lab2.boom; const a = u * 1.4; b.position.set(Math.cos(a) * .6, Math.sin(u * 2) * .1, Math.sin(a) * .3); b.rotation.set(-1.2, 0, u * 14); b.scale.setScalar(.75);
  cam('lab2', [Math.sin(u * .4) * .8, 2.2, 5.6], [0, 0, 0], { fov: 40 });
  FR.ov.push(() => { if (u > 1.1) label3d('BUMERANGUE', wp('lab2', [0, -1.0, 0]), { size: 66, color: '#ffc21a', scale: backOut((u - 1.1) / .2) });
    const [x, y] = proj(b.getWorldPosition(new THREE.Vector3()).toArray()); for (let i = 0; i < 3; i++) { ov.save(); ov.globalAlpha = .35 - i * .1; ov.strokeStyle = '#ffd34a'; ov.lineWidth = 6; ov.beginPath(); ov.arc(x, y, 230 + i * 26, -u * 14 - i * .4, -u * 14 - i * .4 + 1.6); ov.stroke(); ov.restore(); } });
};
// 8 — infográfico: braço rápido x braço lento; o giro inclina a trajetória até fechar o círculo
function drawBoom2D(x, y, ang, s = 1) { ov.save(); ov.translate(x, y); ov.rotate(ang); ov.scale(s, s);
  ov.fillStyle = '#c98a4a'; ov.strokeStyle = '#4a2a12'; ov.lineWidth = 6; ov.lineJoin = 'round';
  ov.beginPath(); ov.moveTo(-110, -60); ov.quadraticCurveTo(-55, -20, 0, -6); ov.quadraticCurveTo(55, -20, 110, -60); ov.quadraticCurveTo(124, -46, 110, -34); ov.quadraticCurveTo(55, 2, 0, 30); ov.quadraticCurveTo(-55, 2, -110, -34); ov.quadraticCurveTo(-124, -46, -110, -60); ov.fill(); ov.stroke();
  ov.fillStyle = '#e8463a'; [-80, 80].forEach(px => { ov.beginPath(); ov.arc(px, -34 + Math.abs(px) * .0, 8, 0, TAU); ov.fill(); }); ov.restore(); }
SH[8] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => {
    const cx = W / 2, cy = H * .46, R = 330; const prog = sm(3.6, 6.1, u); const pa = -PI / 2 + prog * TAU;
    // trajetória já percorrida
    ov.save(); ov.setLineDash([22, 18]); ov.strokeStyle = 'rgba(255,255,255,.35)'; ov.lineWidth = 5; ov.beginPath(); ov.arc(cx, cy, R, 0, TAU); ov.stroke(); ov.restore();
    if (prog > 0) glowStroke(() => ov.arc(cx, cy, R, -PI / 2, pa), GOLD, 9, 20, 1);
    const bx = cx + Math.cos(pa) * R, by = cy + Math.sin(pa) * R; const spin = u * 9;
    drawBoom2D(bx, by, spin, .95);
    // braço que avança (rápido) x braço que recua (lento)
    const fa = sm(1.5, 1.8, u), sa = sm(2.4, 2.7, u); const tang = pa + PI / 2;
    if (fa) { arrow(bx - 70, by - 150, bx + 150 * fa, by - 150, { color: '#ffd34a', w: 12, glow: 14 }); txt('RÁPIDO', bx + 40, by - 210, { size: 54, color: '#ffd34a', a: fa }); }
    if (sa) { arrow(bx - 40, by + 140, bx + 40 * sa, by + 140, { color: '#8fd0ff', w: 8 }); txt('LENTO', bx, by + 200, { size: 50, color: '#8fd0ff', a: sa }); }
    const em = sm(2.6, 3.0, u); if (em) { arrow(bx, by, bx + Math.cos(pa + PI) * 120 * em, by + Math.sin(pa + PI) * 120 * em, { color: '#ff8a4a', w: 10, glow: 12 }); txt('EMPURRA MAIS', W / 2, 300, { size: 58, color: '#ff8a4a', a: em }); }
    if (u > 6.0) { txt('FECHA O CÍRCULO', W / 2, H * .46, { size: 74, color: '#ffc21a', scale: backOut((u - 6.0) / .25) }); sparkBurst(cx, cy - R, 90, 30, 1, GOLD, 8); }
  });
};
// 9 — "Lição três: uma concha e um girassol. 'O giro perfeito segue essa espiral.'"
SH[9] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold;
  sitMonk([-1.2, 0, -.6], .9, { rsh: [-1.6, 0, -.5], rel: [-.4, 0, 0], lsh: [-1.6, 0, .5], lel: [-.4, 0, 0] }); face(monk(), { eyes: 'squint', mouth: u > 2.8 ? 'o' : 'line', mouthSize: .7 });
  const sh = C.shell, sf = C.sunflower; const a1 = backOut((u - 1.1) / .3), a2 = backOut((u - 1.9) / .3);
  sh.visible = u > 1.1; sh.scale.setScalar(Math.max(.01, a1)); sh.position.set(-.82, .95, -.15);
  sf.visible = u > 1.9; sf.scale.setScalar(Math.max(.01, a2)); sf.position.set(-.35, 1.1, -.35);
  const k = ease(u / d); cam('court', [lerp(.75, .5, k), 1.3, lerp(2.1, 1.8, k)], [-.68, .98, -.3], { fov: 38, ap: .003 });
  rot2cam(sh); rot2cam(sf);
  const sp = sm(4.2, 4.9, u);
  FR.ov.push(() => { if (!sp) return; const [x, y] = proj(sh.getWorldPosition(new THREE.Vector3()).toArray());
    glowStroke(() => { const N = Math.floor(160 * sp); for (let i = 0; i <= N; i++) { const s = i / 160, ang = -s * 3.1 * TAU + 1.2, rr = 300 * Math.exp((s - 1) * 2.4); ov[i ? 'lineTo' : 'moveTo'](x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); } }, GOLD, 8, 26, 1);
    sparkBurst(x, y, 220, 18, sp, GOLD, 3); });
};
// 10 e 11 — girassol se formando semente a semente (ângulo de ouro)
const GA = PI * (3 - Math.sqrt(5));
function sunflowerOV(cx, cy, R, n, { petals = 1, hi = -1, parast = 0 } = {}) {
  if (petals > 0) { ov.save(); ov.globalAlpha = petals; for (let k = 0; k < 2; k++) for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + k * .09 + FR.t * .05; ov.save(); ov.translate(cx, cy); ov.rotate(a); ov.fillStyle = k ? '#ffc21a' : '#e88a10'; ov.beginPath(); ov.ellipse(R * 1.32, 0, R * .5 * petals, R * .13, 0, 0, TAU); ov.fill(); ov.restore(); } ov.restore(); }
  ov.fillStyle = '#3a2210'; ov.beginPath(); ov.arc(cx, cy, R, 0, TAU); ov.fill();
  for (let i = 0; i < n; i++) { const r = R * .95 * Math.sqrt(i / 420), a = i * GA; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; const age = n - i;
    ov.fillStyle = i === hi || i === hi + 1 ? '#ffd34a' : (i % 2 ? '#2a170a' : '#7a5028'); const sc = Math.min(1, age / 6); ov.beginPath(); ov.ellipse(x, y, R * .03 * sc + 1, R * .022 * sc + 1, a, 0, TAU); ov.fill(); }
  if (parast > 0) for (let k = 0; k < 8; k++) glowStroke(() => { for (let j = 0; j < 22; j++) { const i = k + j * 21; if (i >= n) break; const r = R * .95 * Math.sqrt(i / 420), a = i * GA; ov[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } }, GOLD, 3, 10, parast * .8);
}
SH[10] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => { const n = Math.floor(easeOut(u / (d - .3)) * 420); sunflowerOV(W / 2, H * .45, 300, n, { petals: sm(.0, .6, u), parast: sm(2.2, 2.8, u) });
    if (u > .6) txt('ESPIRAL ÁUREA', W / 2, 260, { size: 64, color: '#ffc21a', scale: backOut((u - .6) / .25) }); });
};
SH[11] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => {
    const zoom = 1 + sm(0, 1.0, u) * 1.6 * (1 - sm(3.8, 4.3, u)); const cx = W / 2, cy = H * .45;
    if (u < 4.0) { ov.save(); ov.translate(cx, cy); ov.scale(zoom, zoom); ov.translate(-cx, -cy); const n = Math.min(420, 12 + Math.floor(u * 6)); sunflowerOV(cx, cy, 300, n, { petals: 0 });
      const i = n - 2; const p = (k) => { const r = 300 * .95 * Math.sqrt(k / 420), a = k * GA; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, a]; }; const [x1, y1, a1] = p(i), [x2, y2, a2] = p(i + 1);
      line([[cx, cy], [x1, y1]], { color: '#fff', w: 3 / zoom }); line([[cx, cy], [x2, y2]], { color: '#ffd34a', w: 3 / zoom });
      ov.strokeStyle = '#ffd34a'; ov.lineWidth = 4 / zoom; ov.beginPath(); ov.arc(cx, cy, 40, a1, a1 + GA); ov.stroke(); ov.restore();
      txt('137,5°', W / 2, 300, { size: 110, color: '#ffc21a', scale: backOut((u - 1.1) / .3), a: sm(1.1, 1.3, u) }); }
    else { const k = sm(4.0, 4.4, u); const draw = (x, ang, ok) => { ov.save(); ov.globalAlpha = k; ov.fillStyle = '#3a2210'; ov.beginPath(); ov.arc(x, cy, 200, 0, TAU); ov.fill();
        for (let i = 0; i < 260; i++) { const r = 190 * Math.sqrt(i / 260), a = i * ang; ov.fillStyle = ok ? (i % 2 ? '#2a170a' : '#7a5028') : '#7a5028'; ov.beginPath(); ov.arc(x + Math.cos(a) * r, cy + Math.sin(a) * r, 6, 0, TAU); ov.fill(); } ov.restore();
        txt(ok ? '137,5°' : '120°', x, cy + 270, { size: 64, color: ok ? '#ffc21a' : '#ff6a5a', a: k }); txt(ok ? 'SEM BURACO' : 'BURACOS', x, cy - 270, { size: 50, color: ok ? '#ffc21a' : '#ff6a5a', a: k }); };
      draw(W * .27, TAU / 3, false); draw(W * .73, GA, true); }
  });
};
// 12 — "Mas número nenhum dá superpoder. Girar bem é treino." (o Davi cai sentado)
SH[12] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; const fall = 1.25;
  put(davi(), 'court', [1.2, 0, 1.4], -2.6 + (u < fall ? u * 2.5 : fall * 2.5));
  if (u < fall) { pose(davi(), { rsh: [-2.6, 0, -.6], rel: [-.2, 0, 0], lsh: [-2.6, 0, .6], lel: [-.2, 0, 0], spine: [-.1, 0, 0], lhip: [-.3, 0, 0], rkn: [.4, 0, 0] }); face(davi(), { eyes: 'squint', brows: 'angry', mouth: 'smile' }); }
  else { const q = sm(fall, fall + .2, u); pose(davi(), { hy: lerp(.95, .3, q), lhip: [-1.5 * q, 0, .4], rhip: [-1.5 * q, 0, -.4], lkn: [.5 * q, 0, 0], rkn: [.5 * q, 0, 0], lsh: [-.9, 0, .9], rsh: [-.9, 0, -.9], spine: [-.3 * q, 0, 0] }); face(davi(), { eyes: 'big', brows: 'up', mouth: 'o' }); }
  sitMonk([-1.2, 0, -.6], .9, { rsh: [-.4, 0, -.2], rel: [-1.0, 0, 0] }); face(monk(), { eyes: 'closed', mouth: 'line', brows: 'neutral' });
  cam('court', [-.4, 1.7, 5.0], [.7, .8, .9], { fov: 42 });
  FR.ov.push(() => { if (u < fall) { const [x, y] = proj(worldOf(davi().hips).toArray()); spiralFX(x, y - 60, 200, u * 8, .6 * (1 - sm(.9, fall, u)), { w: 4, arms: 2 }); }
    else { const [x, y] = proj(wp('court', [1.2, .05, 1.4])); for (let i = 0; i < 12; i++) { const a = PI + i / 11 * PI, k = (u - fall) * 1.6; circle(x + Math.cos(a) * (40 + k * 260), y + Math.sin(a) * 40 * k - 10, 24 + k * 30, { fill: 'rgba(220,200,160,.5)', a: Math.max(0, 1 - k) }); } }
    onoma('PLOFT!', W * .58, H * .38, FR.t - u + fall, { size: 140, rot: -.1, c1: '#ffffff', c2: '#ffcf7a' }); });
  FR.shake = .05 * decay(u, fall, 6); if (u > 1.9) { zoomPunch(.04); }
};
// 13 — cadeia cinética: pé → quadril → ombro → braço, que nem chicote
SH[13] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; const D = davi();
  const tw = sm(1.4, 4.6, u), whip = sm(4.75, 4.95, u);
  put(D, 'court', [.8, 0, 1.6], PI / 2 - tw * .25); pose(D, { lhip: [-.35, 0, .1], rhip: [.25, 0, -.1], lkn: [.35, 0, 0], spine: [0, -tw * .6, 0], rsh: [lerp(-.3, -1.6, tw) + whip * 1.8, 0, -.2], rel: [lerp(-.2, -1.4, tw) + whip * 1.3, 0, 0], lsh: [-.8, 0, .4], lel: [-1.0, 0, 0], head: [0, -.2, 0] });
  face(D, { brows: 'angry', eyes: 'dot', mouth: whip > .5 ? 'o' : 'line' });
  cam('court', [.85, 1.2, 5.6], [.8, 1.0, 1.6], { fov: 40 });
  FR.ov.push(() => { const P = (o) => proj(worldOf(o).toArray());
    const foot = P(D.lkn); foot[1] += 60; const hip = P(D.hips), sh = P(D.rsh), hand = P(D.rtip);
    const steps = [[foot, hip, 1.46, 1.78], [hip, sh, 1.78, 2.98], [sh, hand, 2.98, 4.08]];
    if (u > 1.4) { circle(foot[0], foot[1], 40 + Math.sin(u * 12) * 6, { stroke: '#ffd34a', w: 8, glow: 18 }); txt('PÉ', foot[0] + 90, foot[1], { size: 50, color: '#ffd34a' }); }
    steps.forEach(([a, b, t0, t1], i) => { const k = sm(t0, t0 + .35, u); if (!k) return; const e = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      glowStroke(() => { ov.moveTo(a[0], a[1]); ov.quadraticCurveTo(a[0] - 90, (a[1] + e[1]) / 2, e[0], e[1]); }, GOLD, 10, 20, 1); if (k > .9) { arrow(e[0], e[1] + 30, e[0], e[1], { color: '#ffd34a', w: 10 }); txt(['QUADRIL', 'OMBRO', 'BRAÇO'][i], e[0] - 110, e[1], { size: 46, color: '#ffd34a', align: 'right' }); } });
    if (whip > 0) { spiralFX(hand[0], hand[1], 160, -u * 12, whip, { w: 6 }); for (let i = 0; i < 6; i++) line([[hand[0] - 40 - i * 30, hand[1] + 120 - i * 10], [hand[0] + 160, hand[1] - 60 + i * 18]], { color: '#fff7c0', w: 4, a: (1 - (u - 4.8) * 2) * .8 }); }
    onoma('TCHÁ!', W * .68, H * .3, FR.t - u + 4.82, { size: 130, rot: .15 }); });
  impact(u, 4.82, [1, .85, .3], .06); FR.shake = .03 * decay(u, 4.82, 6); zoomPunch(.08 * decay(u, 4.82, 5));
};
// 14 — "Bah, o guri girou tão rápido que ficou tonto." (no toco, olhos em espiral)
SH[14] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; const stop = 1.85; const D = davi();
  const sp = u < stop ? 6 + u * 14 : 0; const ang = u < stop ? u * u * 7 + u * 6 : stop * stop * 7 + stop * 6 + Math.sin((u - stop) * 8) * .3 * decay(u, stop, 2);
  put(D, 'court', [1.6, .42, 1.5], ang); D.g.rotation.z = u > stop ? Math.sin((u - stop) * 5) * .12 : 0;
  pose(D, u < stop ? { rsh: [-1.6, 0, -1.2], lsh: [-1.6, 0, 1.2], rel: [-.2, 0, 0], lel: [-.2, 0, 0] } : { rsh: [-.6, 0, -.8], lsh: [-.6, 0, .8], head: [Math.sin(u * 5) * .2, 0, Math.sin(u * 4) * .2] });
  face(D, u < stop ? { eyes: 'squint', mouth: 'smile', brows: 'up' } : { eyes: 'closed', mouth: 'o', brows: 'sad' });
  cam('court', [1.75, 1.6, 5.2], [1.6, 1.2, 1.5], { fov: 38 });
  FR.ov.push(() => { const [x, y] = proj(worldOf(D.hips).toArray());
    if (u < stop) { for (let i = 0; i < 5; i++) { ov.save(); ov.globalAlpha = .6; ov.strokeStyle = '#fff'; ov.lineWidth = 6; ov.beginPath(); ov.ellipse(x, y - 120 + i * 50, 240, 60, 0, -u * sp - i, -u * sp - i + 2); ov.stroke(); ov.restore(); } }
    else dizzyEyes(D, sm(stop, stop + .15, u));
    onoma('VUUUM!', W * .5, H * .25, FR.t - u + .2, { size: 140, rot: -.08, dur: 1.6 }); });
  if (u < stop) FR.ov.unshift(() => focusLines(W / 2, H * .55, .45, { color: 'rgba(255,255,255,' }));
};
// 15 — ouvido interno: o líquido segue girando depois que tu para
SH[15] = ({ u, d }) => {
  show('lab2', { sub: [] }); FR.grade = GR.sci; FR.dust = false; cam('lab2', [0, 0, 6], [0, 0, 0]);
  const headStop = 2.1, headRot = u < headStop ? u * 4 : headStop * 4; const fluid = u * 4 - Math.max(0, u - headStop) * .3 * (u - headStop);
  FR.ov.push(() => {
    // cabeça de perfil (pequena) girando
    const hx = W * .5, hy = 470; ov.save(); ov.translate(hx, hy); ov.rotate(u < headStop ? Math.sin(headRot) * .25 : 0); ov.fillStyle = '#f2c294'; ov.beginPath(); ov.arc(0, 0, 110, 0, TAU); ov.fill(); ov.fillStyle = '#3a2416'; ov.beginPath(); ov.arc(0, -20, 112, PI * 1.05, PI * 1.95); ov.fill();
    ov.fillStyle = '#e8b080'; ov.beginPath(); ov.ellipse(-14, 10, 22, 32, 0, 0, TAU); ov.fill(); ov.restore();
    if (u < headStop) for (let i = 0; i < 2; i++) { const a0 = u * 6 + i * PI; glowStroke(() => ov.arc(hx, hy, 170, a0, a0 + 1.6), ['#fff', '#fff', '#aaa'], 6, 8, .8); }
    else txt('PAROU', hx + 240, hy, { size: 54, color: '#ffffff', scale: backOut((u - headStop) / .2) });
    // canais semicirculares ampliados
    const cx = W / 2, cy = H * .58; line([[hx - 10, hy + 20], [cx - 60, cy - 260]], { color: 'rgba(255,255,255,.5)', w: 4, dash: [14, 12] });
    const loops = [[0, -150, 150, 0], [-140, 40, 140, 1.2], [140, 40, 140, -1.2]];
    loops.forEach(([dx, dy, r, rot], i) => { ov.save(); ov.translate(cx + dx, cy + dy); ov.rotate(rot); ov.strokeStyle = '#f0b8c8'; ov.lineWidth = 46; ov.beginPath(); ov.ellipse(0, 0, r, r * .62, 0, 0, TAU); ov.stroke();
      ov.strokeStyle = '#3a8ad8'; ov.lineWidth = 26; ov.beginPath(); ov.ellipse(0, 0, r, r * .62, 0, 0, TAU); ov.stroke();
      for (let k = 0; k < 10; k++) { const a = fluid * (1 + i * .1) + k / 10 * TAU; ov.fillStyle = '#bfe8ff'; ov.beginPath(); ov.arc(Math.cos(a) * r, Math.sin(a) * r * .62, 8, 0, TAU); ov.fill(); } ov.restore(); });
    ov.fillStyle = '#f0b8c8'; ov.beginPath(); ov.ellipse(cx, cy + 180, 90, 70, 0, 0, TAU); ov.fill();
    txt('LÍQUIDO GIRANDO', cx, cy + 330, { size: 56, color: '#8fd0ff', a: sm(.6, .9, u) });
    if (u > 3.6) { const [ex, ey] = [W * .82, H * .85]; ov.save(); ov.translate(ex, ey); ov.rotate(u * 3); ov.fillStyle = '#3a8ad8'; ov.beginPath(); ov.arc(0, 0, 70, 0, TAU); ov.fill(); ov.fillStyle = '#5ab04a'; ov.beginPath(); ov.ellipse(-15, -10, 34, 22, .4, 0, TAU); ov.fill(); ov.beginPath(); ov.ellipse(25, 25, 20, 14, -.3, 0, TAU); ov.fill(); ov.restore(); txt('MUNDO "GIRANDO"', ex - 40, ey - 110, { size: 40, color: '#ffc21a' }); }
  });
};
// 16 — "E ele caiu no poço." (TCHIBUM)
SH[16] = ({ u, d }) => {
  show('court'); FR.grade = GR.gold; const D = davi(); const fall = .55;
  const q = clamp((u - fall) / .3);
  if (u < fall) { put(D, 'court', [lerp(-3.7, -4.5, u / fall), 0, lerp(2.7, 2.3, u / fall)], -2.0 + Math.sin(u * 9) * .5); D.g.rotation.z = Math.sin(u * 7) * .25;
    pose(D, walkPose(u, 1.2, .5, { lsh: [-1.8, 0, .9], rsh: [-1.8, 0, -.9] })); face(D, { eyes: 'closed', mouth: 'o', brows: 'sad' }); }
  else { put(D, 'court', [lerp(-4.5, -5.0, q), lerp(.9, -1.6, q) + Math.sin(q * PI) * .5, lerp(2.3, 2.2, q)], -2.0); D.g.rotation.z = -q * 2.6; pose(D, { lsh: [-2.8, 0, .4], rsh: [-2.8, 0, -.4] }); face(D, { eyes: 'big', mouth: 'o' }); D.g.visible = q < .95; }
  cam('court', [-3.0, 1.9, 4.9], [-4.9, .7, 2.2], { fov: 42 });
  const sp = fall + .25;
  FR.ov.push(() => { if (u > sp) { const [x, y] = proj(wp('court', [-5.0, .65, 2.2])); const k = (u - sp) * 1.4; const r = rng(3);
      for (let i = 0; i < 36; i++) { const a = -PI / 2 + (r() - .5) * 2.2, v = 300 + r() * 600; const px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 1400 * k * k; circle(px, py, 8 + r() * 12, { fill: '#bfe6ff', stroke: '#ffffff', w: 3, a: Math.max(0, 1 - k * 1.2) }); }
      ov.save(); ov.globalAlpha = Math.max(0, 1 - k); ov.fillStyle = 'rgba(200,235,255,.8)'; ov.beginPath(); ov.ellipse(x, y - 60 * Math.min(1, k * 3), 130, 180 * Math.min(1, k * 3), 0, 0, TAU); ov.fill(); ov.restore(); }
    onoma('TCHIBUM!', W * .5, H * .26, FR.t - u + sp, { size: 140, rot: -.12, c1: '#ffffff', c2: '#7cc8ff', dur: .7 }); });
  FR.shake = .06 * decay(u, sp, 6); impact(u, sp, [.5, .8, 1], .06);
};
// 17 — seis meses de pedra, poço e sino (montagem das estações; a mão treme menos)
SH[17] = ({ u, d }) => {
  const cuts = [0, 1.55, 2.1, 2.75], c = cuts.filter(x => u >= x).length - 1, lu = u - cuts[c]; const D = davi();
  if (c < 3) { const s = show('court', { fx: ['leaves', 'snow', 'petals'][c], fxAt: [0, 2.5, .8] }); if (c === 1) scene.background = G.winterBg ||= gradientBg([[0, '#9fb4c8'], [1, '#e8eef2']]);
    FR.grade = c === 1 ? mixGrade(GR.gold, GR.cold, .5) : GR.gold;
    if (c === 0) { put(D, 'court', [1.6, .42, 1.5], -.6); pose(D, { ...SIT_CROSS, rsh: [-2.3, 0, -.2], rel: [-.6, 0, 0], lsh: [-.4, 0, .3], lel: [-1.2, 0, 0] }); face(D, { eyes: 'squint', brows: 'angry' });
      placeStone(worldOf(D.rtip).add(new THREE.Vector3(0, .06, 0)), u * 30, .8); cam('court', [.2, 1.5, 3.6], [1.5, 1.1, 1.5], { fov: 40 }); }
    if (c === 1) { put(D, 'court', [-4.2, 0, 2.6], -2.2); const pull = Math.sin(lu * 9); pose(D, { rsh: [-1.8 + pull * .5, 0, -.2], rel: [-.6, 0, 0], lsh: [-1.8 - pull * .5, 0, .2], lel: [-.6, 0, 0], spine: [.2, 0, 0] }); face(D, { brows: 'angry', mouth: 'line' });
      cam('court', [-2.6, 1.6, 4.6], [-4.7, 1.0, 2.3], { fov: 40 }); }
    if (c === 2) { put(D, 'court', [3.0, 0, -1.2], -.9); pose(D, { rsh: [-1.3, 0, -.3], rel: [-.5, 0, 0], lsh: [-.3, 0, .1] }); face(D, { eyes: 'squint', mouth: 'smile' });
      const hit = (lu * 2) % 1; s.bell.rotation.z = Math.exp(-hit * 4) * Math.sin(hit * 12) * .12; cam('court', [1.6, 1.7, 1.6], [3.8, 1.8, -2.4], { fov: 40 });
      FR.ov.push(() => { const [x, y] = proj(wp('court', [4, 2.4, -2.8])); for (let i = 0; i < 3; i++) { const ph = hit + i * .18; if (ph < 1) circle(x, y, 40 + ph * 240, { stroke: '#ffe6a0', w: 6, a: (1 - ph) * .7 }); } }); }
    if (lu < .08 && c > 0) FR.flash = .7 * (1 - lu / .08);
    FR.ov.push(() => txt(['MÊS 1', 'MÊS 3', 'MÊS 5'][c], W / 2, 300, { size: 92, color: '#ffc21a', scale: backOut(lu / .2) }));
  } else { show('court'); const trem = lerp(.6, .15, sm(0, d - cuts[3], lu)); closeHand(u, trem); FR.grade = GR.gold;
    FR.ov.push(() => { txt('TREMOR', W / 2, 300, { size: 64, color: '#ff8a6a' }); const bw = 520 * trem / .9; ov.fillStyle = 'rgba(255,255,255,.18)'; ov.fillRect(W / 2 - 260, 350, 520, 28); ov.fillStyle = '#ff6a4a'; ov.fillRect(W / 2 - 260, 350, bw, 28);
      if (u > 4.4) txt('NÃO POR MÁGICA', W / 2, 440, { size: 54, color: '#ffffff', scale: backOut((u - 4.4) / .2) }); });
    if (lu < .08) FR.flash = .6 * (1 - lu / .08);
  }
};
// 18 — neuroplasticidade: caminhos novos em volta da parte machucada
SH[18] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.brain] }); FR.grade = GR.sci; FR.bloom = .7; FR.dust = false; s.cereb.visible = false;
  const k = ease(u / d); cam('science', [lerp(.3, 0, k), lerp(.2, .1, k), lerp(4.2, 3.4, k)], [0, .05, 0], { fov: 38 });
  FR.ov.push(() => { const [lx, ly] = proj(wp('science', [.15, .2, .5])); const A = proj(wp('science', [-.85, .15, .4])), B = proj(wp('science', [.95, .3, .4]));
    const pulse = .5 + .5 * Math.sin(u * 8); circle(lx, ly, 70 + pulse * 8, { fill: 'rgba(255,60,50,.55)', stroke: '#ff4a3a', w: 6, glow: 20 }); txt('LESÃO', lx, ly, { size: 40, color: '#fff' });
    glowStroke(() => { ov.moveTo(A[0], A[1]); ov.lineTo(lx - 60, ly); }, RED, 4, 10, .5);
    const paths = [-1, 1, -1.8, 1.8].map(o => (t) => { const mx = lx, my = ly + o * 150; const x = (1 - t) ** 2 * A[0] + 2 * t * (1 - t) * mx + t * t * B[0], y = (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * my + t * t * B[1]; return [x, y]; });
    paths.forEach((P, i) => { const grow = sm(.7 + i * .4, 1.6 + i * .4, u); if (!grow) return; const rep = sm(3.2, 3.6, u), firm = sm(4.4, 4.9, u);
      glowStroke(() => { for (let j = 0; j <= 40 * grow; j++) { const [x, y] = P(j / 40); ov[j ? 'lineTo' : 'moveTo'](x, y); } }, GOLD, 4 + rep * 3 + firm * 4, 18, 1);
      if (rep) for (let m = 0; m < 3; m++) { const t = ((u * .9 + m / 3 + i * .1) % 1); const [x, y] = P(t); circle(x, y, 10 + firm * 6, { fill: '#fff7c0', glow: 20 }); } });
    circle(A[0], A[1], 16, { fill: '#ffd34a' }); circle(B[0], B[1], 16, { fill: '#ffd34a' });
    if (u > 3.3) txt('QUANTO MAIS REPETE…', W / 2, 300, { size: 54, color: '#ffc21a', a: sm(3.3, 3.5, u) }); });
};
// 19 — "Isso existe": colher eletrônica que se mexe contra o tremor
const spoonHandleTex = canvasTex(500, 560, (g) => g.drawImage(spoonTex.image, 0, 440, 500, 560, 0, 0, 500, 560));
const spoonHeadTex = canvasTex(500, 440, (g) => g.drawImage(spoonTex.image, 0, 0, 500, 440, 0, 0, 500, 440));
{ const L2 = SETS.lab2; L2.spoon.visible = false; L2.sub = L2.sub.filter(x => x !== L2.spoon);
  L2.sp2 = group(L2, [40, 0, 0]); L2.spHandle = paintedPlane(L2.sp2, 1.5, 1.68, spoonHandleTex, [0, -.66, 0], { basic: false }); L2.spHead = paintedPlane(L2.sp2, 1.5, 1.32, spoonHeadTex, [0, .84, .01], { basic: false });
  L2.sub.push(L2.sp2); }
SH[19] = ({ u, d }) => {
  const L2 = show('lab2', { sub: [SETS.lab2.sp2] }); FR.grade = GR.sci; FR.dust = false; FR.bloom = .5;
  const tr = (k) => tremor(u, 1, k); const on = sm(1.0, 1.4, u);
  L2.spHandle.position.set(-.66 * 0 + tr(1) * .09, -.66 + tr(2) * .06, 0); L2.spHandle.rotation.z = tr(3) * .06;
  L2.spHead.position.set(tr(1) * .09 * (1 - on), .84 + tr(2) * .06 * (1 - on), .01); L2.spHead.rotation.z = tr(3) * .06 * (1 - on);
  cam('lab2', [40.2, .2, 3.6], [40, .1, 0], { fov: 40 });
  FR.ov.push(() => { const hp = proj(wp('lab2', [40, -.9, 0])), np = proj(wp('lab2', [40, 1.1, 0]));
    const zz = []; for (let i = 0; i <= 30; i++) zz.push([hp[0] + 250 + Math.sin(i * 1.7 + u * 30) * 30, hp[1] - 140 + i * 10]); line(zz, { color: '#ff4a3a', w: 7, glow: 10 }); txt('TREMOR', hp[0] + 250, hp[1] - 190, { size: 50, color: '#ff6a5a' });
    if (on) { const a0 = u * 6; glowStroke(() => ov.arc(np[0], np[1] + 150, 150, a0, a0 + 1.8), GOLD, 6, 14, on); glowStroke(() => ov.arc(np[0], np[1] + 150, 150, a0 + PI, a0 + PI + 1.8), GOLD, 6, 14, on);
      txt('MOTOR COMPENSA', np[0] + 290, np[1] + 150, { size: 46, color: '#ffd34a', a: on }); }
    if (u > 1.9) txt('COLHER ESTABILIZADORA', W / 2, 260, { size: 56, color: '#ffc21a', scale: backOut((u - 1.9) / .25) }); });
};
// 20 — noite: um dos ladrões voltou e trouxe o chefe (portão)
SH[20] = ({ u, d }) => {
  show('court', { night: true, gateOpen: sm(.1, .8, u) }); FR.grade = GR.night; FR.bloom = .8; FR.dust = false;
  const g = C.gate.position; const walk = sm(.6, 2.6, u);
  put(CH.th3, 'court', [g.x + .55, 0, lerp(-4.6, -3.2, walk)], .3); pose(CH.th3, walk > 0 && walk < 1 ? walkPose(u, 1, .4) : {}); face(CH.th3, { brows: 'angry', eyes: 'dot', mouth: 'smile' });
  put(CH.chefe, 'court', [g.x - .35, 0, lerp(-4.9, -3.0, sm(1.6, 3.0, u))], .2); pose(CH.chefe, u > 1.6 ? walkPose(u, .8, .35, { lsh: [-.3, 0, .3], rsh: [-.3, 0, -.3] }) : {}); face(CH.chefe, { brows: 'angry', eyes: 'dot', mouth: 'line' });
  const k = ease(u / d); cam('court', [lerp(-2.9, -3.1, k), .8, lerp(2.4, 2.0, k)], [-5.4, 1.5, -3.9], { fov: 40 });
  FR.ov.unshift(() => { const gr = ov.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, H * .8); gr.addColorStop(0, 'rgba(160,20,30,0)'); gr.addColorStop(1, 'rgba(160,20,30,.42)'); ov.fillStyle = gr; ov.fillRect(0, 0, W, H); focusLines(W / 2, H * .42, .2, { color: 'rgba(10,0,10,' }); });
  impact(u, 2.72, [1, .3, .2], .07); zoomPunch(.1 * decay(u, 2.72, 4));
};
// 21 — o chefe deu um soco; sem pedra, o Davi girou o corpo inteiro e desviou (câmera lenta)
SH[21] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.bloom = .9; FR.dust = false; const D = davi(), CB = CH.chefe;
  const punch = sm(.9, 3.6, u), dodge = sm(2.3, 3.9, u);
  put(CB, 'court', [-.7, 0, .4], PI / 2); pose(CB, { rsh: [lerp(-.6, -1.6, punch), 0, lerp(-.3, 0, punch)], rel: [lerp(-1.6, -.05, punch), 0, 0], lsh: [-.6, 0, .3], lel: [-1.2, 0, 0], spine: [punch * .25, 0, 0], lhip: [-.3 * punch, 0, 0] }); face(CB, { brows: 'angry', mouth: 'o', mouthSize: .8 });
  put(D, 'court', [.75, 0, .4 + dodge * .35], -PI / 2 + dodge * 1.2); pose(D, { spine: [-dodge * .35, -dodge * .5, dodge * .2], lsh: [-1.0, 0, .9], rsh: [-.8, 0, -.9], lhip: [-.2, 0, 0], rkn: [.3 * dodge, 0, 0], head: [-.1, 0, 0] }); face(D, { brows: 'angry', eyes: 'dot' });
  groundStone.visible = true; groundStone.position.copy(cw([1.5, .055, 1.1])); groundStone.scale.setScalar(1);
  const k = ease(u / d); cam('court', [lerp(.15, .05, k), 1.5, lerp(6.6, 5.9, k)], [.05, 1.15, .45], { fov: 42 });
  FR.ov.push(() => { const gs = proj(groundStone.position.toArray()); const a = sm(1.6, 1.9, u) * (1 - sm(2.5, 2.8, u));
    if (a) { circle(gs[0], gs[1], 46, { stroke: '#ffffff', w: 5, a }); line([[gs[0] - 50, gs[1] - 50], [gs[0] + 50, gs[1] + 50]], { color: '#ff4a3a', w: 8, a }); txt('SEM PEDRA', gs[0], gs[1] - 90, { size: 44, color: '#fff', a }); }
    if (dodge > 0) { auraFX(D, dodge); const [x, y] = proj(worldOf(D.hips).toArray()); spiralFX(x, y - 80, 230, -u * 7, dodge, { w: 6, sy: .55 });
      const f = proj(worldOf(CB.rtip).toArray()); trailFX([[f[0] - 260, f[1] + 10], [f[0] - 160, f[1] + 4], [f[0] - 60, f[1]], f], .6, ['#ffffff', '#ffccaa', '#ff6a3a'], 10); } });
  FR.ov.unshift(() => halftone(.25, '40,20,60'));
};
// 22 — encostou a mão girando no braço do chefe: o giro passa pro que toca
SH[22] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = mixGrade(GR.night, GR.gold, .45); FR.bloom = 1.0; FR.dust = false;
  const touch = .2, hitT = 3.4;
  chefHand.visible = true; chefHand.scale.setScalar(.5); chefHand.position.set(...wp('court', [-.05 + tremor(u, .01, 4), 1.2, 1.15])); chefHand.rotation.set(0, 0, -1.96);
  bigHand.visible = true; bigHand.scale.setScalar(.42); const reach = easeOut(clamp(u / touch)); bigHand.position.set(...wp('court', [lerp(.4, -.3, reach), lerp(.5, 1.0, reach), 1.3])); bigHand.rotation.set(0, 0, .35);
  cam('court', [0, 1.2, 3.3], [0, 1.08, 1.15], { fov: 36, ap: .002 });
  FR.ov.push(() => { const c = proj(wp('court', [-.3, 1.14, 1.3])), far = proj(wp('court', [-1.2, 1.2, 1.15]));
    for (let i = 0; i < 4; i++) { const ph = ((u * 1.3 + i / 4) % 1); const x = lerp(c[0], far[0], ph), y = lerp(c[1], far[1], ph); ov.save(); ov.translate(x, y); ov.scale(.45 + ph * .2, 1);
      glowStroke(() => ov.ellipse(0, 0, 120, 170, 0, 0, TAU), GOLD, 7, 22, (1 - ph) * sm(touch, touch + .2, u)); ov.restore(); }
    spiralFX(c[0], c[1], 200, -u * 9, sm(touch, touch + .3, u), { w: 7 });
    if (u > hitT) spiralWave(c[0], c[1], (u - hitT) / .6, 1, { R: 700, sy: .7, rings: 4 });
    if (u > touch) onoma('VRRRM!', W * .35, H * .27, FR.t - u + touch + .1, { size: 120, rot: -.12, dur: 1.2 }); });
  impact(u, touch, [1, .85, .3], .07); impact(u, hitT, [1, .85, .3], .07); zoomPunch(.1 * decay(u, touch, 5) + .14 * decay(u, hitT, 4)); FR.shake = .02 + .04 * decay(u, hitT, 5);
  FR.ov.unshift(() => focusLines(W / 2, H * .5, .35 + .4 * decay(u, hitT, 2) * (u > hitT ? 1 : 0), { color: 'rgba(255,225,140,' }));
};
// 23 — o chefe rodou que nem pião até a parede
SH[23] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.bloom = .8; FR.dust = false; const hitT = 1.92; const CB = CH.chefe;
  const q = clamp(u / hitT); const x = lerp(-.7, -6.3, easeIn(q * .7 + q * .3));
  put(CB, 'court', u < hitT ? [x, 0, .4 + Math.sin(q * 6) * .2] : [-6.25, 0, .4], u < hitT ? u * u * 14 + u * 10 : PI / 2);
  CB.g.rotation.z = u < hitT ? Math.sin(u * 10) * .15 : 0;
  pose(CB, u < hitT ? { rsh: [-1.6, 0, -1.3], lsh: [-1.6, 0, 1.3], spine: [0, 0, Math.sin(u * 9) * .2] } : { hy: .32, ...SIT_CROSS, lsh: [-.2, 0, .6], rsh: [-.2, 0, -.6], head: [.4, 0, .3] });
  face(CB, u < hitT ? { eyes: 'big', mouth: 'o', brows: 'up' } : { eyes: 'closed', mouth: 'o', brows: 'sad' });
  put(davi(), 'court', [1.0, 0, .9], -1.9); pose(davi(), { rsh: [-1.2, 0, -.4], rel: [-.3, 0, 0], lsh: [-.4, 0, .3] }); face(davi(), { brows: 'angry' });
  cam('court', [.8, 3.0, 5.8], [-3.0, 1.0, .2], { fov: 44 });
  FR.ov.push(() => { const p = proj(worldOf(CB.hips).toArray());
    if (u < hitT) { for (let i = 0; i < 4; i++) { ov.save(); ov.globalAlpha = .7; ov.strokeStyle = i % 2 ? '#ffd34a' : '#fff'; ov.lineWidth = 7; ov.beginPath(); ov.ellipse(p[0], p[1] - 60 + i * 45, 170, 40, 0, u * 20 + i, u * 20 + i + 2.2); ov.stroke(); ov.restore(); } trailFX([[p[0] + 340, p[1] + 60], [p[0] + 200, p[1] + 40], [p[0] + 80, p[1] + 20], p], .8); }
    else { dizzyEyes(CB, 1); const r = rng(9); for (let i = 0; i < 14; i++) { const a = r() * TAU, k = (u - hitT) * 2; circle(p[0] + Math.cos(a) * (60 + k * 200), p[1] + Math.sin(a) * (40 + k * 100), 20 + k * 20, { fill: 'rgba(200,190,170,.45)', a: Math.max(0, 1 - k) }); } }
    onoma('PÓF!', W * .3, H * .36, FR.t - u + hitT, { size: 170, rot: -.15, c1: '#ffffff', c2: '#ff9a4a' }); });
  impact(u, hitT, [1, .45, .2]); FR.shake = .08 * decay(u, hitT, 6); if (u >= hitT) FR.ov.unshift(() => halftone(decay(u, hitT, 3) * .8));
};
// 24 — o ladrão fugiu; a pedra fez a curva, acertou a nuca dele e voltou
SH[24] = ({ u, d }) => {
  show('court', { night: true, gateOpen: 1 }); FR.grade = GR.night; FR.bloom = .85; FR.dust = false; const D = davi(), TH = CH.th3;
  const rel = 1.2, hitT = 2.82, back = 3.6;
  const run = clamp(u / hitT); const thP = [lerp(-2.4, -4.9, run), 0, lerp(-.5, -3.2, run)];
  put(TH, 'court', u < hitT ? thP : [-4.9 + (u - hitT) * .4, 0, -3.2 + (u - hitT) * .3], u < hitT ? -2.4 : -2.4);
  if (u < hitT) { pose(TH, walkPose(u, 2.0, .8)); face(TH, { eyes: 'big', mouth: 'o', brows: 'up', look: 1 }); } else { const f = sm(hitT, hitT + .35, u); TH.g.rotation.x = 0; TH.g.rotation.z = f * 1.45; pose(TH, { lsh: [-2.6, 0, .5], rsh: [-2.6, 0, -.5] }); face(TH, { eyes: 'closed', mouth: 'o' }); }
  put(D, 'court', [1.4, 0, 1.6], -2.4); const pick = sm(.1, .5, u) * (1 - sm(.5, .8, u));
  pose(D, { ...throwPose(u, rel), spine: [pick * .8, 0, 0], rkn: [pick * 1.2, 0, 0], lkn: [pick * 1.2, 0, 0], hy: .95 - pick * .3 }); face(D, { brows: 'angry' });
  const A = worldOf(D.rtip).add(new THREE.Vector3(0, .05, 0)); const nape = worldOf(TH.head);
  const out = bez(cw([1.2, 1.7, 1.4]), cw([-1.5, 2.6, -4.5]), u < hitT ? nape : worldOf(TH.head)); const ret = bez(nape, cw([-4.0, 2.4, 2.4]), cw([1.25, 1.55, 1.45]));
  let P, q, trail;
  if (u < .5) { groundStone.visible = true; groundStone.position.copy(cw([1.25, .055, 1.25])); }
  if (u >= .5 && u < rel) placeStone(A, u * 20, .4);
  else if (u >= rel && u < hitT) { q = (u - rel) / (hitT - rel); P = out; placeStone(P(q), u * 45, 1); }
  else if (u >= hitT && u < back) { q = (u - hitT) / (back - hitT); P = ret; placeStone(P(q), u * 45, 1); }
  else if (u >= back) placeStone(A, u * 30, .9);
  const k = ease(u / d); cam('court', [lerp(3.4, 3.0, k), lerp(4.2, 3.6, k), lerp(5.4, 4.8, k)], [-1.6, .9, -1.2], { fov: 46 });
  FR.ov.push(() => { if (P) trailFX(trailOf(P, q, .35), 1);
    if (u > hitT && u < hitT + .35) { const [x, y] = proj(nape.toArray()); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; line([[x + Math.cos(a) * 30, y + Math.sin(a) * 30], [x + Math.cos(a) * 90, y + Math.sin(a) * 90]], { color: '#ffe08a', w: 6, a: 1 - (u - hitT) / .35 }); } }
    onoma('TÓC!', W * .3, H * .3, FR.t - u + hitT, { size: 150, rot: .1 }); onoma('PLIM!', W * .7, H * .5, FR.t - u + back, { size: 110, rot: -.1, c1: '#ffffff', c2: '#ffe27a' }); });
  if (u > rel && u < hitT) FR.ov.unshift(() => { const [x, y] = proj(stone.position.toArray()); focusLines(x, y, .45, { color: 'rgba(255,240,200,', inner: .2 }); });
  impact(u, hitT, [1, .8, .35]); FR.shake = .06 * decay(u, hitT, 6); impact(u, back, [1, .9, .45], .05);
};
// 25 — mas o monge ficou pálido; o chefe tinha largado um pergaminho
SH[25] = ({ u, d }) => {
  show('court', { night: true }); FR.dust = false;
  if (u < 1.55) { FR.grade = mixGrade(GR.night, GR.cold, sm(.3, .9, u)); put(monk(), 'court', [-.4, 0, -1.6], .5); pose(monk(), { lsh: [-.3, 0, .2], rsh: [-.3, 0, -.2] }); face(monk(), { eyes: 'big', brows: 'sad', mouth: 'line' });
    monk().tintFix = new THREE.Color(0xb0bbe8).lerp(new THREE.Color(0xd8e4f0), sm(.3, .9, u)).getHex();
    const k = ease(u / 1.55); cam('court', [lerp(.4, .2, k), 1.6, lerp(.6, .1, k)], [-.4, 1.65, -1.6], { fov: 36 }); zoomPunch(.08 * decay(u, .8, 4)); }
  else { monk().tintFix = undefined; FR.grade = GR.night; const q = clamp((u - 1.55) / 1.1); const sc = C.kaelScroll; sc.visible = true;
    sc.position.copy(new THREE.Vector3(-5.5, lerp(1.0, .02, easeIn(q)), .9)); sc.rotation.set(lerp(-.4, -PI / 2, easeIn(q)), 0, lerp(.6, .2, q)); sc.scale.setScalar(lerp(.5, 1, easeOut(q)));
    put(CH.chefe, 'court', [-6.25, 0, .4], PI / 2); pose(CH.chefe, { hy: .32, ...SIT_CROSS, lsh: [-.2, 0, .6], rsh: [lerp(-1.0, -.2, q), 0, -.6], head: [.4, 0, .3] }); face(CH.chefe, { eyes: 'closed', mouth: 'o' });
    cam('court', [-4.4, 1.3, 2.2], [-5.5, .2, .9], { fov: 40 }); if (u > 2.6) FR.ov.push(() => focusLines(W / 2, H * .6, .3 * decay(u, 2.65, 2), { color: 'rgba(255,225,140,' })); }
};
// 26 — uma espiral dourada e um nome: Kael
SH[26] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = mixGrade(GR.night, GR.gold, .3); FR.bloom = 1.0; FR.dust = false; const sc = C.kaelScroll; sc.visible = true; sc.scale.setScalar(1);
  sc.position.set(-5.5, .02, .9); sc.rotation.set(-PI / 2, 0, .2);
  const k = ease(u / d); cam('court', [-5.5 + .05, lerp(1.3, .95, k), .9 + .3], [-5.5, 0, .9], { fov: 40 });
  const name = 2.14;
  FR.ov.push(() => { const [x, y] = proj(wp('court', [-5.5, .02, .82])); spiralFX(x, y - 40, 300, u * 1.5, sm(.2, .7, u) * .7, { w: 5, arms: 1, turns: 3.2 });
    if (u > name) { const red = decay(u, name, 2.5); ov.save(); ov.fillStyle = `rgba(180,10,20,${.35 * red})`; ov.fillRect(0, 0, W, H); ov.restore(); } });
  impact(u, name, [1, .25, .2], .08); zoomPunch(.16 * decay(u, name, 4)); FR.shake = .03 * decay(u, name, 6);
  if (u > name) FR.ov.unshift(() => focusLines(W / 2, H * .5, .6 * decay(u, name, 2) + .15, { color: 'rgba(40,0,0,' }));
};
// 27 — "Kael foi meu primeiro aluno. Aprendeu o Giro que cura… e inventou o Giro que machuca."
SH[27] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = { ...GR.night, expo: .82, vig: .8 }; FR.bloom = .9; FR.dust = false;
  put(monk(), 'court', [-.4, 0, -1.6], 1.45); pose(monk(), { lsh: [-.3, 0, .2], rsh: [-.3, 0, -.2], head: [.15, 0, 0] }); face(monk(), { eyes: 'squint', brows: 'sad', mouth: u > 4.4 ? 'sad' : 'line' });
  monk().tintFix = 0x8a7a9a;
  const k = ease(u / d); cam('court', [lerp(-.15, -.2, k), 1.7, lerp(1.5, 1.2, k)], [-.4, 1.55, -1.6], { fov: 34 });
  FR.ov.push(() => { const cur = sm(2.6, 3.0, u), hurt = sm(4.3, 4.7, u);
    spiralFX(W * .27, H * .3, 150, u * 3, cur, { w: 6, arms: 3 }); if (cur) txt('CURA', W * .27, H * .3 + 210, { size: 56, color: '#ffd34a', a: cur });
    spiralFX(W * .73, H * .3, 150, -u * 5, hurt, { w: 6, arms: 3, col: RED }); if (hurt) txt('MACHUCA', W * .73, H * .3 + 210, { size: 56, color: '#ff5a4a', a: hurt });
    ov.save(); const g = ov.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); ov.restore(); });
  impact(u, 4.46, [1, .25, .2], .06); FR.shake = .02 * decay(u, 4.46, 6);
};
// 28 — no alto do muro, alguém assistia; três pedras girando em volta da mão
SH[28] = ({ u, d }) => {
  const camP = [1.0, .9, 1.6], tgt = [1.5, 4.3, -4.45]; const dir = tgt.map((v, i) => v - camP[i]); const n = Math.hypot(...dir);
  show('court', { night: true, moonAt: camP.map((v, i) => v + dir[i] / n * 34 + (i === 1 ? .6 : 0)) }); FR.grade = GR.night; FR.bloom = 1.1; FR.dust = false;
  monk().tintFix = undefined; const K = CH.kael; put(K, 'court', [1.5, 3.45, -4.45], 0); pose(K, { rsh: [-1.4, 0, -.5], rel: [-1.0, 0, 0], lsh: [-.2, 0, .2] }); face(K, { eyes: 'dot', brows: 'angry' });
  const k = ease(u / d); cam('court', [camP[0], camP[1] + k * .2, camP[2] + k * .4], tgt, { fov: 36, ap: .0008 });
  const on = sm(1.8, 2.3, u); scene.updateMatrixWorld(true); const hand = worldOf(K.rtip).add(new THREE.Vector3(0, .12, 0));
  kStones.forEach((s, i) => { const a = u * 5 + i * TAU / 3; s.visible = on > 0; s.scale.setScalar(on); s.position.copy(hand).add(new THREE.Vector3(Math.cos(a) * .32, Math.sin(a * 2) * .06 + .05, Math.sin(a) * .32)); s.ball.rotation.y = u * 30;
    kSpirals[i].position.copy(s.position); kSpirals[i].scale.setScalar(.9); kSpirals[i].set(on * .9, u * 12); });
  FR.ov.push(() => { if (!on) return; const c = proj(hand.toArray()); kStones.forEach((s, i) => { const pts = []; for (let j = 0; j <= 14; j++) { const a = (u - .35 + .35 * j / 14) * 5 + i * TAU / 3; pts.push(proj(hand.clone().add(new THREE.Vector3(Math.cos(a) * .32, Math.sin(a * 2) * .06 + .05, Math.sin(a) * .32)).toArray())); } trailFX(pts, on, RED, 12); });
    spiralFX(c[0], c[1], 120, -u * 6, on * .6, { col: RED, w: 4 }); });
  FR.ov.unshift(() => { focusLines(W / 2, H * .3, .3, { color: 'rgba(0,0,10,' }); });
};
// 29 — CTA: parte 3
SH[29] = ({ u, d }) => {
  show('paint', { sub: 'mtnNight' }); const k = ease(u / d); FR.grade = GR.night; FR.bloom = .7; FR.dust = false; FR.noAO = true;
  cam('paint', [0, lerp(7.2, 6.6, k), lerp(4, 10, k)], [0, lerp(10.2, 9.8, k), -22], { fov: 40, ap: .00005 });
  FR.ov.push(() => { const a = sm(.9, 1.2, u); if (a) { txt('3.', W / 2, 330, { size: 240, color: '#ffe6a0', a, scale: backOut((u - .9) / .3), stroke: 14 }); spiralFX(W / 2, 330, 260, u * 2, a * .5, { w: 4, arms: 2 }); spiralFX(W / 2, 330, 200, -u * 3, a * .35, { w: 3, arms: 1, col: RED, sparks: false }); } });
  FR.black = sm(d - .7, d - .05, u);
};
// tintFix do monge só nos planos que pedem
{ const orig = { ...SH }; for (const k in orig) { const f = orig[k]; SH[k] = (a) => { if (![25, 27].includes(+k)) monk().tintFix = undefined; return f(a); }; } }
