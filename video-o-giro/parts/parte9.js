// O GIRO: A ONDA · Episódio 1 — "Respirar pra não travar". Reaproveita Roma, a enoteca, os personagens (toon2d) e as ferramentas
// da prévia de estilo (parte90.js); infográficos de ciência em infografico.js.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, show, cam, wp, proj, worldOf,
  clamp, lerp, ease, sm, canvasTex, glowTex, cyl, box, rng, focusLines, onoma, impact, decay, zoomPunch, halftone } = G;
const P = await import('./parte90.js');
const P90 = { ...SH }; for (const k in SH) delete SH[k];
const { T, S, RM, ON, putT, putR, common, shadowUnder, ondaArms, breathSquare, tunnel, STAND, BREATH, GUARD, DUCK, PUNCH, WIND_G, SWING_G, HIT_G, SIT, mixP, seq, breath, walkCarry, walkLite, runLite, S0V, setLight, makeToon } = P;
const IG = await import('./infografico.js');
const TAU = PI * 2, easeOut = (x) => 1 - (1 - x) ** 3;
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s])), POST = (id) => TLS[id]?.post || 0, SPEECH = (id) => TLS[id].dur - POST(id);
const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const sz = RM.shopZ ?? -1.5;

// ---------- personagens novos: o Magrelo (capanga) ----------
T.magrelo = makeToon({ skin: 0xe0a070, shirt: 0x5a3a5a, longSleeve: true, pants: 0x2a2a30, shoes: 0x1a1a1a, hair: 0x2a1a10, brow: 0x1a1008, hairStyle: 'mop', stubble: 0x3a2a20, height: 1.86, seed: 7 });
scene.add(T.magrelo.g); EXTRA.push(T.magrelo.g);
const NPC = ['vecchio1', 'vecchio2', 'signora', 'bimbo', 'garcom', 'turista1', 'turista2', 'amiga1', 'amiga2', 'moto'];

// ---------- poses próprias do episódio ----------
const FROZEN = (u) => ({ ...STAND, hy: -.6, lsh: .25 + Math.sin(u * 40) * .015, rsh: .25 - Math.sin(u * 37) * .015, lel: .8, rel: .8, tilt: Math.sin(u * 31) * .012 });
const TRIP = { hy: -6, lean: 9, lhip: .9, rhip: -.7, lkn: .5, rkn: 1.2, lsh: 1.8, rsh: -1.2, lel: .3, rel: .6, tilt: .25 };
const CATCH = { ...STAND, lsh: -2.3, rsh: -2.3, lel: -.5, rel: -.5 };
const TAP_BAT = (u) => ({ ...STAND, rsh: .7 + Math.abs(Math.sin(u * 4)) * .25, rel: 1.4, lsh: .6, lel: 1.6, lhand: 'fist', rhand: 'fist' });
const INHALE_BIG = { ...STAND, hy: 1.2, lsh: .3, rsh: .3, lel: .5, rel: .5, tilt: -.12, lean: -1.5 };
const DIZZY = (u) => ({ ...STAND, hy: -2, lean: Math.sin(u * 3) * 3, tilt: Math.sin(u * 3.3) * .2, lsh: .3, rsh: .3, lel: .4, rel: .4 });
const SITBAR = { hy: -18, lhip: 1.4, rhip: 1.3, lkn: -1.4, rkn: -1.3, lsh: .5, rsh: .5, lel: .4, rel: .4, tilt: .2 };
const hideAll = () => { Object.values(T).forEach(t => { t.prop = null; t.hold = null; }); };
const roma = (t) => { show('roma'); RM.update(t); RM.city.visible = true; RM.camLocal = camera.position.clone().sub(S0V); FR.grade = { ...GR.warm, vig: .42, expo: 1.1, tint: [1.04, .98, .95] }; FR.bloom = .85;
  setLight({ pos: new THREE.Vector3(...wp('roma', [1, 7, -40])), col: '#ffc890', shade: 'rgba(50,30,70,.45)', rim: 1.8, halo: .5 }); camera.far = 2400; camera.updateProjectionMatrix(); hideAll(); };
// velhinhos e amigas ao fundo do beco (vida) — posições já verificadas
function alleyBG(u) { const tb = [-2.6, sz - 2.4];
  [[T.vecchio1, -.66, PI / 2], [T.vecchio2, .66, -PI / 2]].forEach(([t, dx, ry], i) => { putR(t, [tb[0] + dx, 0, tb[1]], ry); t.setPose({ hy: -21, lhip: 1.45, rhip: 1.35, lkn: -1.5, rkn: -1.45, tilt: Math.sin(u * 1.3 + i) * .04 }); t.hold = { l: [14, 50], r: [17, 51] }; t.setFace({ eyes: 'dot', brows: i ? 'angry' : 'up', mouth: 'line' }); });
  [[T.amiga1, [-2.5, 0, sz - 23.5], 2.2], [T.amiga2, [-1.8, 0, sz - 24.3], -.8]].forEach(([t, p, ry], i) => { putR(t, p, ry); t.setPose({ lsh: .1, rsh: i ? .8 : .1, rel: i ? 1.6 : .2 }); t.setFace({ eyes: 'dot', mouth: Math.sin(u * 7 + i * 2) > 0 ? 'o' : 'smile', mouthSize: .4 }); }); }
// a cena da porta da enoteca (tarde): Enzo com a caixa, Grandão com o taco, Magrelo encostado
const DOOR = { E: [-1.0, 0, sz + 1.7], G: [-2.45, 0, sz + .35], M: [-1.85, 0, sz - 1.05], N: [-3.05, 0, sz - .05] };
function doorScene(u, o = {}) {
  const E = putR(T.enzo, o.E ?? DOOR.E, fT(o.E ?? DOOR.E, DOOR.G)); E.prop = o.crate === false ? null : { kind: 'crate', dy: o.crateShake ? Math.sin(u * 45) * .5 : 0 };
  const Gd = putR(T.grandao, DOOR.G, fT(DOOR.G, DOOR.E)); Gd.prop = { kind: 'taco', hand: 'r', ang: -.4 }; Gd.setPose(o.gPose ?? TAP_BAT(u)); Gd.setFace({ eyes: 'dot', brows: 'angry', mouth: 'line' });
  const M = putR(T.magrelo, DOOR.M, fT(DOOR.M, DOOR.E) + .3); M.setPose(o.mPose ?? { ...STAND, lsh: .2, rsh: -.1, lel: 1.4, rel: .3, tilt: .08 }); M.setFace({ eyes: 'dot', brows: 'oneup', mouth: 'smile' });
  alleyBG(u); return { E, Gd, M }; }

// =====================================================================
// 1) GANCHO — "E se tu travasse de medo na hora H?": close no Enzo travado, visão de túnel, coração na tela, capangas desfocados
// =====================================================================
SH[1] = ({ u, t, d }) => { roma(t); const ep = DOOR.E, gp = DOOR.G, dx = gp[0] - ep[0], dz = gp[2] - ep[2], dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl, px = -uz, pz = ux;
  const A2 = 1.1, B0 = 2.15, C0 = 4.3, FL = 6.5;
  // A1 "Tu já travou de medo": por cima do ombro do Enzo, os capangas enormes; o Grandão bate o taco na palma (câmera baixa avançando)
  if (u < A2) { const k = ease(u / A2); doorScene(u, { crateShake: true, gPose: { ...TAP_BAT(u * 2.2), hy: 0 } }); T.enzo.setPose(FROZEN(u)); T.enzo.setFace({ eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .45 });
    cam('roma', [ep[0] - ux * lerp(1.0, .8, k) + px * .62, lerp(1.05, 1.15, k), ep[2] - uz * lerp(1.0, .8, k) + pz * .62], [gp[0], 1.55, gp[2]], { fov: lerp(46, 40, k), ap: .004 }); FR.maxblur = .012;
    tunnel(.5 + .2 * k); IG.heartbeat(FR, ov, W, H, u, 1.6 + u * .3); FR.shake = .004 + .006 * Math.abs(Math.sin(u * 9)); return; }
  const { E } = doorScene(u, { crateShake: u < B0 + .3 });
  // A2 "na hora H?": close no rosto travado, visão de túnel fechando, coração disparado
  if (u < B0) { const k = ease((u - A2) / (B0 - A2)); E.setPose(FROZEN(u)); E.setFace({ eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .5 });
    cam('roma', [ep[0] + ux * lerp(1.25, .95, k) + px * .3, 1.52, ep[2] + uz * lerp(1.25, .95, k) + pz * .3], [ep[0], 1.55, ep[2]], { fov: 30, ap: .006 }); FR.maxblur = .018;
    tunnel(.75 + .2 * k + .06 * Math.sin(u * 9)); IG.heartbeat(FR, ov, W, H, u, 1.6 + u * .3); FR.shake = .008 * Math.abs(Math.sin(u * 9)); return; }
  // B "O Hamon do JoJo é ficção...": o mundo escurece, ele fecha os olhos e puxa o ar; a Onda sobe pelos braços (câmera orbitando devagar)
  // C "mas essa respiração é real.": o quadrado dourado se desenha, um pulso de luz sai do peito e a câmera recua; clarão branco pra cidade
  const kb = sm(B0, C0, u), kc = sm(C0, FL, u), dark = sm(B0, B0 + .6, u);
  E.setPose(u < C0 ? mixP(FROZEN(u), INHALE_BIG, ease(kb)) : mixP(INHALE_BIG, { ...BREATH, hy: .2 }, ease(sm(C0, C0 + 1.2, u))));
  E.setFace({ eyes: u < C0 + .25 ? 'closed' : 'lid', lid: .35, brows: u < C0 ? 'neutral' : 'angry', mouth: u < C0 ? 'o' : 'line', mouthSize: .25 });
  const ang = lerp(-.55, .35, ease(sm(B0, d, u))), r = lerp(1.75, 1.55, kb) + .8 * ease(kc), ca = Math.cos(ang), sa = Math.sin(ang), fx = ux * ca + px * sa, fz = uz * ca + pz * sa;
  cam('roma', [ep[0] + fx * r, lerp(1.5, 1.65, ease(kc)), ep[2] + fz * r], [ep[0], lerp(1.38, 1.3, ease(kc)), ep[2]], { fov: lerp(36, 40, ease(kc)), ap: .006 }); FR.maxblur = .018;
  FR.grade = { ...FR.grade, expo: lerp(1.1, .7, dark), tint: [lerp(1.04, .9, dark), lerp(.98, .93, dark), lerp(.95, 1.12, dark)], vig: lerp(.42, .75, dark) }; FR.bloom = lerp(.85, 1.25, dark);
  tunnel((1 - kb) * .8); ondaArms(E, sm(B0 + .5, C0, u), t); if (u > C0) breathSquare(E, clamp((u - C0) * 2.4, 0, 4), 1 - sm(FL - .2, FL + .1, u));
  if (u > C0 + .9) FR.ov.push(() => { const a = proj(T.enzo.joint('lsh').toArray()), b = proj(T.enzo.joint('rsh').toArray()), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + 40;
    ov.save(); ov.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const q = clamp((u - C0 - .9 - i * .3) / 1.1); if (q <= 0 || q >= 1) continue;
      ov.lineWidth = 14 * (1 - q) + 2; ov.strokeStyle = `rgba(255,205,90,${.75 * (1 - q)})`; ov.beginPath(); ov.arc(cx, cy, 40 + q * W * .75, 0, TAU); ov.stroke(); } ov.restore(); });
  if (u > FL - .25) FR.ov.push(() => { ov.save(); ov.fillStyle = `rgba(255,248,230,${.85 * sm(FL - .25, FL + .15, u)})`; ov.fillRect(0, 0, W, H); ov.restore(); }); };

// =====================================================================
// 2) "O Enzo entrega vinho em Roma. Hoje, os capangas do Brás vieram cobrar." — Roma do alto → telhados → beco → a porta
// =====================================================================
SH[2] = ({ u, t, d }) => { const aEnd = 6.2;
  if (u < aEnd) { P90[0]({ u: u * 12 / aEnd * .62, t, d: 12 }); RM.camLocal = camera.position.clone().sub(S0V); return; }
  // chegada na porta: os dois capangas esperando, o Grandão batendo o taco na palma
  roma(t); const k = ease(clamp((u - aEnd) / (d - aEnd - .3))), ep = [lerp(.3, DOOR.E[0], k), 0, lerp(sz - 6, DOOR.E[2], k)];
  const { E } = doorScene(u, { E: ep }); E.setPose(k < .99 ? walkCarry(u, .95) : { ...walkCarry(0, 0), hy: -.6 }); E.setFace({ eyes: 'lid', brows: k > .8 ? 'up' : 'neutral', mouth: 'line' });
  cam('roma', [lerp(1.2, .9, k), lerp(2.2, 1.7, k), lerp(sz + 7.5, sz + 5.6, k)], [lerp(.0, -1.6, k), 1.3, lerp(sz - 4, sz + .2, k)], { fov: 40, ap: .0016 }); };

// =====================================================================
// 3) "E ele travou." + piada: tenta correr, tropeça na caixa, as garrafas voam e a Nona pega todas no ar com cara de tédio
// =====================================================================
const BOT = (() => { const arr = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); cyl(.04, .04, .2, toon([0x2a4a2a, 0x4a1a24, 0x1e3a22, 0x3a1420][i]), { parent: g, ol: true, olt: .004 }, 10); cyl(.015, .03, .08, toon(0x2a2a2a), { pos: [0, .14, 0], parent: g }, 8); box(.082, .06, .082, toon(0xefe4c8), { pos: [0, -.01, 0], parent: g }); scene.add(g); EXTRA.push(g); arr.push(g); } return arr; })();
SH[3] = ({ u, t, d }) => { roma(t); const S0 = SPEECH(3), tTrip = S0 + .35, tFly = tTrip + .35, tCatch = tFly + 1.0;
  const run = u > tTrip ? ease(clamp((u - tTrip) / .5)) : 0, ep = [DOOR.E[0] + run * .5, 0, DOOR.E[2] + run * .6];
  const { E, Gd } = doorScene(u, { E: ep, crate: u < tFly, crateShake: u < tTrip });
  E.setPose(u < tTrip ? FROZEN(u) : u < tFly + .6 ? mixP(FROZEN(u), TRIP, sm(tTrip, tTrip + .3, u)) : mixP(TRIP, { ...STAND, hy: -1 }, sm(tFly + .6, tFly + 1.4, u)));
  E.setFace({ eyes: u < tTrip ? 'wide' : 'closed', brows: 'sad', mouth: 'o', mouthSize: u < tTrip ? .4 : .9 });
  // a Nona sai da porta e pega as quatro garrafas no ar
  const N = putR(T.nona, DOOR.N, fT(DOOR.N, ep)); N.setPose(u > tFly ? mixP(STAND, CATCH, sm(tFly, tFly + .5, u)) : STAND); N.setFace({ eyes: 'lid', lid: .6, brows: 'neutral', mouth: 'line' });
  if (u > tCatch - .05) N.prop = { kind: 'catch', t: u }; else N.prop = null;
  BOT.forEach((b, i) => { b.visible = u > tFly && u < tCatch; if (!b.visible) return; const k = (u - tFly) / (tCatch - tFly), s0 = new THREE.Vector3(...wp('roma', [ep[0] - .3, 1.0, ep[2] - .2])), s1 = T.nona.joint(i < 2 ? 'ltip' : 'rtip');
    b.position.lerpVectors(s0, s1, k); b.position.y += Math.sin(k * PI) * (1.0 + i * .15); b.rotation.set(k * 9 + i, 0, k * 7 - i); });
  cam('roma', [1.2, 1.6, sz + 6.0], [-1.6, 1.1, sz + 1.8], { fov: 44, ap: .0014 });
  if (u > tTrip && u < tTrip + .5) FR.ov.push(() => onoma('TRÉC!', W * .55, H * .58, t - u + tTrip, { size: 120, rot: .1, dur: .5 }));
  if (u > tCatch) FR.ov.push(() => onoma('PLIM!', W * .3, H * .3, t - u + tCatch, { size: 110, rot: -.1, c1: '#ffffff', c2: '#9fd0ff', dur: .6 })); };

// =====================================================================
// 5) "Tu não tem medo demais, ragazzo. Tu respira errado." — a Nona encara os capangas; eles se olham e vão embora
// =====================================================================
SH[5] = ({ u, t, d }) => { roma(t); const S0 = SPEECH(5), go = sm(S0 + .1, d, u);
  const ep = [DOOR.E[0] + .5, 0, DOOR.E[2] + .6], E = putR(T.enzo, ep, fT(ep, DOOR.N)); E.setPose({ ...STAND, hy: -1 }); E.setFace({ eyes: 'lid', brows: 'sad', mouth: 'line' });
  const N = putR(T.nona, DOOR.N, fT(DOOR.N, DOOR.G)); N.prop = { kind: 'catch', t: u }; N.setPose(CATCH); N.setFace({ eyes: 'lid', lid: .55, brows: 'oneup', mouth: u < S0 ? (Math.sin(u * 14) > 0 ? 'o' : 'line') : 'smile', mouthSize: .4 });
  const gx1 = sm(0, .3, go), zz = sm(.25, 1, go), gp = [lerp(DOOR.G[0], .25, gx1), 0, DOOR.G[2] + .6 * gx1 - zz * 8], mp = [lerp(DOOR.M[0], .95, gx1), 0, DOOR.M[2] + 1.6 * gx1 - zz * 8];
  const Gd = putR(T.grandao, gp, go > .02 ? PI : fT(gp, DOOR.N)); Gd.prop = { kind: 'taco', hand: 'r', ang: -.4 }; Gd.setPose(go > .02 ? walkLite(u, .9) : TAP_BAT(u)); Gd.setFace({ eyes: 'dot', brows: 'sad', mouth: 'line' });
  const M = putR(T.magrelo, mp, go > .02 ? PI : fT(mp, DOOR.N)); M.setPose(go > .02 ? walkLite(u + .3, .9) : STAND); M.setFace({ eyes: 'dot', brows: 'up', mouth: 'o', mouthSize: .4 });
  alleyBG(u);
  if (u < S0) { const hp = T.nona.joint('head'); cam('roma', [hp.x - S0V.x + 1.0, 1.35, hp.z - S0V.z + 1.5], [hp.x - S0V.x, 1.2, hp.z - S0V.z], { fov: 32, ap: .004 }); }
  else cam('roma', [1.0, 1.8, sz + 6.0], [-1.9, 1.1, sz - .5], { fov: 48, ap: .0014 });
  if (u > S0 + .2 && u < d - .2) FR.ov.push(() => IG.bubble(ov, W * .5, H * .22, 'A gente volta de noite…', sm(S0 + .2, S0 + .5, u))); };

// =====================================================================
// 6) "No anime é quase magia. Na real, é física." — dentro da enoteca: a Nona respira e a chama da vela nem se mexe
// =====================================================================
const IN = (t) => { common(t); hideAll(); camera.far = 900; camera.updateProjectionMatrix(); RM.city.visible = false; };
SH[6] = ({ u, t, d }) => { IN(t); const N = putT(T.nona, P.NO, 1.15); N.hold = { l: [13, 57], r: [17, 57] }; N.setPose(mixP(SIT, { ...SIT, hy: -20.2 }, breath(u * 1.2))); N.setFace({ eyes: 'closed', brows: 'neutral', mouth: 'line' });
  cam(ON, [-3.7, 1.35, .5 - u * .1], [-2.7, 1.05, -1.6], { fov: 38, ap: .002 });
  FR.ov.push(() => IG.airLines(ov, proj(T.nona.joint('head').toArray()), u, breath(u * 1.2))); };

// =====================================================================
// 7–10) NA REAL: infográficos excepcionalmente detalhados (prancha sobre o fundo desfocado)
// =====================================================================
const BOARD = (t) => { IN(t); const E = putT(T.enzo, P.EZ, -.35); E.setPose(STAND); E.setFace({ eyes: 'lid', mouth: 'line' }); cam(ON, [P.EZ[0] + .8, 1.45, P.EZ[2] + 3.8], [P.EZ[0] - .1, 1.15, P.EZ[2]], { fov: 34, ap: .006 }); FR.maxblur = .02; };
SH[7] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.alerta(ov, W, H, u, d)); };
SH[8] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.vago(ov, W, H, u, d)); };
SH[9] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.balanca(ov, W, H, u, d)); };
SH[10] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.quadrado(ov, W, H, u, d)); };

// =====================================================================
// 11) "O Enzo tentou." — puxa ar demais, fica roxo, solta tudo, fica tonto, senta num barril que rola pro porão
// =====================================================================
SH[11] = ({ u, t, d }) => { IN(t); const tIn = .2, tOut = 1.4, tSit = 2.1, tRoll = 2.5;
  const rb = S.rollBarrel; rb.visible = true; rb.userData.nocollide = true; const rx = 1.0 + (u > tRoll ? easeOut(clamp((u - tRoll) / 1.0)) * 1.45 : 0); rb.position.set(rx, .62, .2); rb.rotation.set(0, PI / 2, 0); rb.children[0].rotation.x = u > tRoll ? -(rx - 1) / .55 : 0;
  const ep = u < tSit ? [.2, 0, .9] : [rb.position.x - .1, 0, .2 + .45];
  const E = putT(T.enzo, ep, -.6); E.setPose(u < tOut ? mixP(STAND, INHALE_BIG, sm(tIn, tOut - .2, u)) : u < tSit ? DIZZY(u) : SITBAR);
  E.setFace({ eyes: u < tOut ? 'closed' : 'happy', brows: u < tOut ? 'up' : 'sad', mouth: u < tOut ? 'o' : 'o', mouthSize: u < tOut ? .3 : 1.0 });
  if (u > tRoll) { E.g.position.y = .55 + Math.abs(Math.sin((rx - 1) * 3)) * .05; E.g.rotation.z = 0; }
  if (u > tSit && u < tRoll) E.g.position.y = .55;
  { const fx = Math.max(.55, Math.min(3.0, rx - .35)); cam(ON, [fx + 1.0, 1.4, 4.2], [fx, 1.0, .5], { fov: 42, ap: .0016 }); }
  // bochechas cheias e rosto ficando roxo
  if (u > tIn && u < tOut) FR.ov.push(() => { const hp = proj(T.enzo.joint('head').toArray()); ov.save(); ov.globalAlpha = .35 * sm(tIn, tOut - .3, u); ov.fillStyle = '#8a3aa8'; ov.beginPath(); ov.arc(hp[0], hp[1], 46, 0, TAU); ov.fill(); ov.restore(); });
  if (u > tOut && u < tSit + .4) FR.ov.push(() => IG.dizzyStars(ov, proj(T.enzo.joint('head').toArray()), u));
  if (u > tRoll + .8) FR.ov.push(() => onoma('PLOFT!', W * .58, H * .35, t - u + tRoll + .8, { size: 140, rot: -.08, c1: '#ffffff', c2: '#9fd0ff' })); };

// =====================================================================
// 13) "Rápido demais, ragazzo." — a Nona no alto da escada comendo uva
// =====================================================================
SH[13] = ({ u, t, d }) => { IN(t); const N = putT(T.nona, [-1.2, 0, -.2], .6); N.setPose({ ...STAND, rsh: .1, lsh: -1.2, lel: -1.5 }); N.setFace({ eyes: 'lid', lid: .6, brows: 'oneup', mouth: Math.sin(u * 9) > .3 ? 'o' : 'smile', mouthSize: .35 });
  cam(ON, [-.2, 1.45, 1.6], [-1.2, 1.35, -.2], { fov: 32, ap: .003 });
  FR.ov.push(() => { const tp = proj(T.nona.joint('ltip').toArray()); ov.save(); ov.fillStyle = '#5a2a6a'; for (let i = 0; i < 6; i++) { ov.beginPath(); ov.arc(tp[0] + (i % 2) * 14 - 7, tp[1] - 18 - Math.floor(i / 2) * 13, 9, 0, TAU); ov.fill(); } ov.fillStyle = 'rgba(255,255,255,.3)'; ov.beginPath(); ov.arc(tp[0] - 9, tp[1] - 24, 3, 0, TAU); ov.fill(); ov.restore(); }); };

// =====================================================================
// 14) ISSO EXISTE: bombeiro, soldado e mergulhador com a mesma respiração quadrada
// =====================================================================
SH[14] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.existe(ov, W, H, u, d)); };

// =====================================================================
// 15) "O treino: descer a escada com taças cheias." — 1ª tentativa derrama; 2ª com o quadrado, o vinho fica liso como espelho
// =====================================================================
SH[15] = ({ u, t, d }) => { IN(t); const half = d * .45, k = u < half ? u / half : (u - half) / (d - half), second = u >= half;
  const ep = [lerp(-1.6, 1.4, k), 0, lerp(-.3, .9, k)], E = putT(T.enzo, ep, fT(ep, [3, 0, 1.5]));
  E.prop = { kind: 'tray', spill: second ? .1 : 1.6, t: u, tilt: second ? 0 : Math.sin(u * 13) * .08, dy: second ? 0 : Math.sin(u * 17) * .4 }; E.setPose(walkLite(u, second ? .55 : .9));
  E.setFace({ eyes: second ? 'lid' : 'wide', brows: second ? 'neutral' : 'sad', mouth: second ? 'line' : 'o', mouthSize: .4 });
  cam(ON, [ep[0] + 1.4, 1.5, ep[2] + 2.4], [ep[0], 1.2, ep[2]], { fov: 38, ap: .002 });
  if (second) { breathSquare(E, ((u - half) * 2) % 4 + .01, .9); if (u > d - 1.4) FR.ov.push(() => IG.mirror(ov, W, H, sm(d - 1.4, d - 1.0, u))); }
  else if (Math.sin(u * 13) > .9) FR.ov.push(() => onoma('PLÉC!', W * .7, H * .4, t, { size: 90, rot: .1, dur: .3 })); };

// =====================================================================
// 17) "De noite, eles voltaram." + A LUTA (padrão da Parte 8): pânico → respira → calma → malandragem → golpe final
// =====================================================================
const F = await import('./luta9.js');
SH[17] = (a) => F.luta(a, { G, P, IG, T, S, putT, IN, BOT, SPEECH: SPEECH(17) });

// 23) "Dessa vez, ele não travou."
SH[23] = ({ u, t, d }) => { IN(t); FR.grade = { ...FR.grade, expo: .95, tint: [.95, .97, 1.08] };
  const E = putT(T.enzo, [.6, 0, .6], -.4); E.setPose(mixP(GUARD, BREATH, sm(0, 1.2, u))); E.setFace({ eyes: 'lid', brows: 'neutral', mouth: 'line' });
  cam(ON, [1.4, 1.5, 2.6 - u * .2], [.5, 1.35, .5], { fov: 34, ap: .003 }); breathSquare(E, 4, 1 - sm(.5, 2, u)); ondaArms(E, 1 - sm(.2, 2.5, u), t); };

// 25) "Respirar é só o começo. Agora, a onda." — a Nona sozinha respira e as taças cantam; o chapéu antigo na parede
SH[25] = (a) => { P90[4]({ ...a, u: a.u * 3.2 / a.d }); };

// 26) CTA — "E tu, já travou de medo? Conta aí." — o Enzo pisca para a câmera
SH[26] = ({ u, t, d }) => { IN(t); const E = putT(T.enzo, [0, 0, 1.2], 0); E.setPose({ ...STAND, rsh: -2.2, rel: -1.0, rhand: 'open' }); E.setFace({ eyes: u > 1.2 && u < 1.6 ? 'closed' : 'lid', brows: 'oneup', mouth: 'smile' });
  cam(ON, [0, 1.25, 3.9], [-.05, 1.42, 1.2], { fov: 36, ap: .002 });
  FR.ov.push(() => IG.endCard(ov, W, H, u, d)); };
