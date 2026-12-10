// O GIRO: A ONDA · Episódio 2 — "O ritmo certo" (ressonância). Reaproveita a enoteca e os personagens (parte90.js),
// infográficos (infografico.js), cenários novos (lungo.js: Lungotevere + passarela; ponte de correntes do gancho),
// golpes visíveis (golpe.js) e a luta (luta10.js).
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, show, cam, wp, proj,
  clamp, lerp, ease, sm, cyl, box, onoma, impact, decay, zoomPunch } = G;
const P = await import('./parte90.js');
for (const k in SH) delete SH[k];
const { T, S, RM, ON, putT, common, ondaArms, breathSquare, tunnel, STAND, BREATH, GUARD, SIT, mixP, seq, breath, walkLite, setLight, makeToon } = P;
const IG = await import('./infografico.js');
const { buildLungo, buildPonte } = await import('./lungo.js');
const L = buildLungo(G), PT = buildPonte(G);
const GO = (await import('./golpe.js')).makeGolpe(G);
const TAU = PI * 2, easeOut = (x) => 1 - (1 - x) ** 3;
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s])), POST = (id) => TLS[id]?.post || 0, SPEECH = (id) => TLS[id].dur - POST(id);
const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ---------- personagens novos ----------
T.touro = makeToon({ skin: 0xc8845a, shirt: 0xeae6dc, apron: 0xd8d0c0, pants: 0x3a3a42, shoes: 0x2a2220, hair: 0x2a1a14, brow: 0x1a120c, hairStyle: 'bald', stubble: 0x3a2a20, height: 2.12, seed: 21 });
T.bras = makeToon({ skin: 0x4a3a34, shirt: 0x141418, longSleeve: true, pants: 0x1a1a20, shoes: 0x0a0a0a, hair: 0x0a0a0a, brow: 0x0a0a0a, hairStyle: 'bowl', stubble: 0x2a2020, height: 1.82, seed: 33 });
T.magrelo = T.magrelo || makeToon({ skin: 0xe0a070, shirt: 0x5a3a5a, longSleeve: true, pants: 0x2a2a30, shoes: 0x1a1a1a, hair: 0x2a1a10, brow: 0x1a1008, hairStyle: 'mop', stubble: 0x3a2a20, height: 1.86, seed: 7 });
['touro', 'bras', 'magrelo'].forEach(k => { scene.add(T[k].g); if (!EXTRA.includes(T[k].g)) EXTRA.push(T[k].g); });
// chapéu do Brás (3D, segue a cabeça) + fumaça do charuto
const HAT = group(scene); cyl(.115, .125, .14, toon(0x101014), { pos: [0, .07, 0], parent: HAT }, 18); cyl(.2, .2, .015, toon(0x101014), { parent: HAT }, 24); cyl(.12, .12, .025, toon(0x5a1a1a), { pos: [0, .025, 0], parent: HAT }, 18); EXTRA.push(HAT);

const hideAll = () => { Object.values(T).forEach(t => { t.prop = null; t.hold = null; }); };
const IN = (t) => { common(t); hideAll(); camera.far = 900; camera.updateProjectionMatrix(); RM.city.visible = false; };
const putL = (t, p, ry, onDeck = true) => { t.g.visible = true; const y = (p[1] || 0) + (onDeck && p[0] >= 0 && p[0] <= L.L && Math.abs(p[2]) < L.HW + .1 ? L.deckY(p[0]) : 0); t.g.position.set(...wp('lungo', [p[0], y, p[2]])); t.g.rotation.set(0, ry, 0); return t; };
const LG = (t) => { show('lungo'); hideAll(); camera.far = 1200; camera.updateProjectionMatrix(); L.updateDeck(t);
  FR.grade = { ...GR.warm, vig: .5, expo: 1.02, tint: [.94, .96, 1.08] }; FR.bloom = 1.0; setLight({ pos: new THREE.Vector3(...wp('lungo', [-3, 2.8, 4])), col: '#ffc888', shade: 'rgba(30,30,70,.55)', rim: 2.0, halo: .5 }); };
const SINGFACE = (u) => ({ eyes: 'closed', brows: 'up', mouth: 'o', mouthSize: .7 + .3 * Math.sin(u * 7) });

// =====================================================================
// 1) GANCHO — "Por que soldados quebram o passo ao atravessar uma ponte?": a tropa marcha no passo e a ponte ondula cada vez mais
// =====================================================================
SH[1] = ({ u, t, d }) => { show('ponte'); hideAll(); camera.far = 600; camera.updateProjectionMatrix(); FR.grade = { ...GR.warm, vig: .45, expo: 1.05, tint: [1.04, 1.0, .94] }; FR.bloom = .5;
  const amp = .04 + .6 * sm(.3, d - .4, u) ** 1.5; PT.update(t, amp, u * 1.05);
  const cx = -PT.L / 2 + 3 + 5.5 * 1.1 + u * 1.05;   // centro da tropa
  if (u < 2.4) { const k = ease(u / 2.4); cam('ponte', [cx - lerp(9, 6, k), lerp(3.2, 2.2, k), lerp(16, 12, k)], [cx + 1.5, 1.6, 0], { fov: 46, ap: .0008 }); }
  else { const s = PT.soldiers[7], sx = s.g.position.x, k = ease(sm(2.4, d, u)); cam('ponte', [sx + lerp(2.0, 1.4, k), .5 + PT.deckY(sx) * .6, 1.75], [sx - .3, .35 + PT.deckY(sx), .55], { fov: 44, ap: .004 }); FR.maxblur = .012; }
  FR.shake = .004 + .02 * amp * Math.abs(PT.osc);
  // as pisadas juntas: "TUM… TUM…" marcando o compasso
  const beat = (u * 1.9) % 1; if (beat < .18 && u > .6) FR.ov.push(() => { ov.save(); ov.globalAlpha = (1 - beat / .18) * .55; ov.fillStyle = '#fff'; ov.font = '900 64px RC'; ov.textAlign = 'center'; ov.fillText('TUM', W * (Math.floor(u * 1.9) % 2 ? .72 : .28), H * .2); ov.restore(); }); };

// =====================================================================
// 2) "No dia seguinte, a Nona deu uma taça pro Enzo." — enoteca de dia; ela empurra a taça pela mesa até ele
// =====================================================================
const TACA = S.tacas[0], TACA0 = TACA.position.clone();
const dayGrade = () => { FR.grade = { ...GR.warm, vig: .36, expo: 1.22, tint: [1.04, 1.01, .96] }; FR.bloom = .7; };
const nonaSeat = (u) => { const N = putT(T.nona, P.NO, 1.15); N.hold = { l: [13, 57], r: [17, 57] }; N.setPose(mixP(SIT, { ...SIT, hy: -20.2 }, breath(u * 1.2))); return N; };
SH[2] = ({ u, t, d }) => { IN(t); dayGrade(); const N = nonaSeat(u); N.setFace({ eyes: 'lid', lid: .5, brows: 'oneup', mouth: 'smile' });
  const k = ease(sm(.5, 2.2, u)); TACA.position.set(TACA0.x + lerp(-.45, .25, k), TACA0.y, TACA0.z + lerp(.05, .28, k)); N.hold = { l: [13, 57], r: [lerp(17, 30, k * (1 - sm(2.2, 2.8, u))), 57] };
  const ep = [-1.6, 0, -.55], E = putT(T.enzo, ep, fT(ep, P.NO)); E.setPose(seq(u, [[0, STAND], [2.0, STAND], [2.6, { ...STAND, lsh: .9, lel: .5, lhand: 'open' }]])); E.setFace({ eyes: 'dot', brows: 'up', mouth: u > 2.2 ? 'o' : 'line', mouthSize: .3 });
  cam(ON, [lerp(-1.15, -1.3, u / d), 1.5, 1.7], [-2.3, 1.0, -1.3], { fov: 50, ap: .0015 }); };

// =====================================================================
// 3) "Canta, ragazzo. Mas no tom dela." — o Enzo canta desafinado (nada acontece); a Nona passa o dedo molhado na borda: a taça CANTA
// =====================================================================
const FINGER = group(scene); { const sk = toon(0xeea068); cyl(.011, .012, .07, sk, { pos: [0, .035, 0], parent: FINGER }, 10); mesh(new THREE.SphereGeometry(.0115, 10, 8), sk, { pos: [0, .07, 0], parent: FINGER });  } EXTRA.push(FINGER);
const RIPPLE = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const tx = new THREE.CanvasTexture(c); const m = mesh(new THREE.CircleGeometry(.05, 32), basic(0xffffff, { map: tx, transparent: true, depthWrite: false }), { rot: [-PI / 2, 0, 0], shadow: false }); scene.add(m); EXTRA.push(m); m.userData = { c, tx }; return m; })();
const drawRipple = (t, a) => { const { c, tx } = RIPPLE.userData, g = c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.fillStyle = '#7a1028'; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
  for (let i = 0; i < 4; i++) { const ph = (t * 3 + i / 4) % 1, r = 20 + ph * 100; g.strokeStyle = `rgba(255,200,210,${a * (1 - ph) * .8})`; g.lineWidth = 4; g.beginPath(); for (let j = 0; j <= 48; j++) { const an = j / 48 * TAU, rr = r + Math.sin(an * 4 + t * 40) * 3 * a; j ? g.lineTo(128 + Math.cos(an) * rr, 128 + Math.sin(an) * rr) : g.moveTo(128 + Math.cos(an) * rr, 128 + Math.sin(an) * rr); } g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(100, 96, 40, 14, -.5, 0, TAU); g.fill(); tx.needsUpdate = true; };
SH[3] = ({ u, t, d }) => { IN(t); dayGrade(); TACA.position.set(TACA0.x + .25, TACA0.y, TACA0.z + .28); const S0 = SPEECH(3), sing = S0 - .2, rub = sing + 1.4;
  const N = nonaSeat(u), ep = [-1.6, 0, -.55], E = putT(T.enzo, ep, fT(ep, P.NO));
  N.setFace(u < S0 ? { eyes: 'lid', lid: .5, brows: 'oneup', mouth: Math.sin(u * 14) > 0 ? 'o' : 'line', mouthSize: .35 } : { eyes: 'closed', brows: 'neutral', mouth: 'smile' });
  const gw = new THREE.Vector3(); TACA.getWorldPosition(gw); const rimY = gw.y + .235;
  if (u < sing) { E.setPose(STAND); E.setFace({ eyes: 'dot', brows: 'up', mouth: 'line' }); cam(ON, [-1.3, 1.5, 1.6], [-2.3, 1.05, -1.3], { fov: 48, ap: .002 }); return; }
  if (u < rub) { // o Enzo canta alto e desafinado: notas tortas, a taça nem liga
    E.setPose({ ...STAND, lsh: .7, rsh: .7, lel: .9, rel: .9, lhand: 'open', rhand: 'open', tilt: Math.sin(u * 6) * .04 }); E.setFace(SINGFACE(u)); cam(ON, [-2.75, 1.55, .5], [-1.55, 1.42, -.5], { fov: 38, ap: .004 });
    FR.ov.push(() => { const hp = proj(T.enzo.joint('head').toArray()); ov.save(); for (let i = 0; i < 5; i++) { const q = ((u * 1.3 + i / 5) % 1), x = hp[0] + 60 + q * 260 + Math.sin(q * 14 + i) * 30, y = hp[1] - 40 - q * 260; ov.globalAlpha = 1 - q; ov.fillStyle = i % 2 ? '#e84a3a' : '#3a3a3a'; ov.font = '900 70px RC'; ov.save(); ov.translate(x, y); ov.rotate(Math.sin(u * 9 + i) * .6); ov.fillText(i % 2 ? '♪' : '♫', 0, 0); ov.restore(); } ov.restore(); });
    if (u > sing + .5) FR.ov.push(() => onoma('...', W * .32, H * .62, t - u + sing + .5, { size: 90, rot: 0, c1: '#ffffff', c2: '#9a9a9a', dur: .8 })); return; }
  // close na taça: o dedo molhado da Nona gira na borda; o vinho treme em ondinhas e a taça "canta" (anéis de som)
  const v = u - rub, an = v * 5.5, a = sm(.3, 1.2, v);
  FINGER.visible = true; FINGER.position.set(gw.x + Math.cos(an) * .064, rimY + .074, gw.z + Math.sin(an) * .064); FINGER.rotation.set(PI, 0, 0); FINGER.rotateOnWorldAxis(new THREE.Vector3(-Math.sin(an), 0, Math.cos(an)), -.18);
  RIPPLE.visible = true; RIPPLE.position.set(gw.x, gw.y + .176, gw.z); drawRipple(t, a);
  TACA.children[0].scale.set(1 + a * .006 * Math.sin(t * 90), 1, 1 - a * .006 * Math.sin(t * 90));
  const o = SETS[ON].position; cam(ON, [gw.x - o.x + .32, rimY + .1, gw.z - o.z + .38], [gw.x - o.x, rimY - .05, gw.z - o.z], { fov: 30, ap: .008 }); FR.maxblur = .02;
  FR.ov.push(() => { const c = proj([gw.x, rimY, gw.z]); ov.save(); for (let i = 0; i < 5; i++) { const ph = (u * 1.2 + i / 5) % 1, r = 70 + ph * 420; ov.strokeStyle = `rgba(255,236,170,${a * (1 - ph) * .75})`; ov.lineWidth = 6 * (1 - ph) + 1; ov.beginPath(); ov.ellipse(c[0], c[1], r, r * .55, 0, 0, TAU); ov.stroke(); }
    ov.globalAlpha = a; ov.fillStyle = '#ffe6a0'; ov.font = '900 46px RC'; ov.textAlign = 'center'; ov.fillText('~ 600 Hz ~', c[0], c[1] - 260); ov.restore(); }); };

// =====================================================================
// 4–8) NA REAL: infográficos de ressonância (prancha sobre o fundo desfocado)
// =====================================================================
const BOARD = (t) => { IN(t); dayGrade(); const E = putT(T.enzo, P.EZ, -.35); E.setPose(STAND); E.setFace({ eyes: 'lid', mouth: 'line' }); cam(ON, [P.EZ[0] + .8, 1.45, P.EZ[2] + 3.8], [P.EZ[0] - .1, 1.15, P.EZ[2]], { fov: 34, ap: .006 }); FR.maxblur = .02; };
SH[4] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.freqNatural(ov, W, H, u, d)); };
SH[5] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.balanco(ov, W, H, u, d)); };
SH[6] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.ressonancia(ov, W, H, u, d)); };
SH[7] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.broughton(ov, W, H, u, d)); };
SH[8] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => IG.millennium(ov, W, H, u, d)); };

// =====================================================================
// 9) "O Enzo treinou até sentir o ritmo das coisas." — bate o pé no compasso até as taças da mesa tilintarem; a mão no barril sente o zumbido
// =====================================================================
SH[9] = ({ u, t, d }) => { IN(t); dayGrade(); TACA.position.copy(TACA0); const half = d * .5;
  if (u < half) { const beat = (u * 1.6) % 1, stomp = beat < .15, ep = [-.85, 0, -.55], E = putT(T.enzo, ep, .35);
    E.setPose(stomp ? { ...STAND, lhip: .5, lkn: .9, hy: -1 } : { ...STAND, lhip: .2 * (1 - beat), lkn: .3 * (1 - beat) }); E.setFace({ eyes: 'closed', brows: 'neutral', mouth: 'line' });
    const amp = sm(.5, half, u); S.tacas.forEach((g2, i) => { g2.rotation.z = Math.sin(t * 50 + i) * .04 * amp; g2.rotation.x = Math.cos(t * 43 + i) * .03 * amp; });
    cam(ON, [-.45, 1.25, 1.55], [-1.2, 1.0, -.9], { fov: 42, ap: .002 });
    if (amp > .4 && beat < .3) FR.ov.push(() => onoma('TLIN!', W * (.55 + .1 * Math.sin(u * 5)), H * .42, t - u + Math.floor(u * 1.6) / 1.6, { size: 80, rot: .1, c1: '#ffffff', c2: '#9fd0ff', dur: .3 }));
    FR.ov.push(() => { const fp = proj(T.enzo.joint('lfoot').toArray()); ov.save(); for (let i = 0; i < 3; i++) { const ph = (beat + i / 3) % 1; ov.strokeStyle = `rgba(255,210,90,${(1 - ph) * .7})`; ov.lineWidth = 5; ov.beginPath(); ov.ellipse(fp[0], fp[1], 40 + ph * 260, (40 + ph * 260) * .3, 0, 0, TAU); ov.stroke(); } ov.restore(); });
    return; }
  // a mão espalmada no barril: anéis dourados correm pela madeira (ele "escuta" a vibração)
  const v = u - half, ep = [1.08, 0, .6], E = putT(T.enzo, ep, PI / 2); E.setPose({ ...STAND, lean: 2, rhand: 'open' }); E.hold = { r: [24, 61] }; E.setFace({ eyes: 'closed', brows: 'neutral', mouth: 'smile' });
  S.rollBarrel.visible = true; S.rollBarrel.position.set(1.9, .62, .6); S.rollBarrel.rotation.set(0, PI / 2, 0);
  cam(ON, [1.15, 1.35, 3.0], [1.5, 1.0, .6], { fov: 40, ap: .002 }); ondaArms(E, sm(.5, 1.5, v) * .6, t);
  FR.ov.push(() => { const hp = proj(T.enzo.joint('rtip').toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const ph = (v * .9 + i / 4) % 1; ov.strokeStyle = `rgba(255,200,80,${(1 - ph) * .6})`; ov.lineWidth = 6; ov.beginPath(); ov.arc(hp[0], hp[1], 30 + ph * 300, 0, TAU); ov.stroke(); } ov.restore(); }); };

// =====================================================================
// 10) "De noite, o Brás mandou alguém maior." + A LUTA na passarela (luta10.js)
// =====================================================================
const F = await import('./luta10.js');
SH[10] = (a) => F.luta(a, { G, P, IG, T, L, GO, putL, LG, SPEECH: SPEECH(10), HAMON_T: null });

// =====================================================================
// 11) "Ele não tinha força. Tinha ritmo." — o Enzo respira na passarela que ainda balança de leve; as luzes no rio
// =====================================================================
SH[11] = ({ u, t, d }) => { LG(t); L.deck.amp = .05 * Math.exp(-u * .4); L.deck.ph = t * TAU * 1.4; L.updateDeck(t);
  const ep = [5.2, 0, -.1], E = putL(T.enzo, ep, -PI / 2 + .3); const b = breath(u * 1.1); E.setPose(mixP({ ...STAND, lsh: .15, rsh: .15 }, BREATH, b)); E.setFace({ eyes: u < 1.4 ? 'closed' : 'lid', brows: 'neutral', mouth: b > .6 ? 'o' : 'line', mouthSize: .25 });
  cam('lungo', [lerp(5.95, 5.85, u / d), lerp(.55, .7, u / d), 3.0], [5.2, 1.2, -.1], { fov: 40, ap: .003 }); FR.maxblur = .014; };

// =====================================================================
// 12) (Brás, silhueta) "Interessante… a velha tá ensinando ele." — contraluz no alto do muraglione: chapéu e fumaça do charuto
// =====================================================================
SH[12] = ({ u, t, d }) => { LG(t); L.deck.amp = 0; L.updateDeck(t); FR.grade = { ...GR.warm, vig: .62, expo: .9, tint: [.9, .94, 1.12] };
  setLight({ pos: new THREE.Vector3(...wp('lungo', [-17, 15, -2])), col: '#ffe8b8', shade: 'rgba(6,6,14,.92)', rim: 3.4, halo: .9 });
  const bp = [-14.55, 11, -1.4], B = putL(T.bras, bp, PI / 2 + .25, false); B.setPose({ ...STAND, rsh: .9, rel: 1.9, lsh: .1, lel: .2, rhand: 'fist' }); B.setFace({ eyes: 'dot', brows: 'angry', mouth: u < SPEECH(12) && Math.sin(u * 12) > 0 ? 'o' : 'line', mouthSize: .2 });
  HAT.visible = true; const bg = T.bras.g.position; HAT.position.set(bg.x + .02, bg.y + T.bras.C.height * .985, bg.z);
  cam('lungo', [8, 5.6, 4.5], [-14.5, 12.25, -1.4], { fov: lerp(10, 7.5, ease(u / d)), ap: .0003 });
  FR.ov.push(() => { const hd = proj(T.bras.joint('rtip').toArray()); ov.save(); for (let i = 0; i < 7; i++) { const q = ((u * .35 + i / 7) % 1); ov.fillStyle = `rgba(210,210,220,${.35 * (1 - q)})`; ov.beginPath(); ov.arc(hd[0] + Math.sin(q * 6 + i) * 30 + q * 40, hd[1] - q * 260, 14 + q * 40, 0, TAU); ov.fill(); } ov.fillStyle = '#ff7a2a'; ov.beginPath(); ov.arc(hd[0] + 6, hd[1] - 4, 6, 0, TAU); ov.fill(); ov.restore(); }); };

// =====================================================================
// 13) "E tu, já sentiu uma ponte balançar? Conta aí." — tela final na passarela
// =====================================================================
SH[13] = ({ u, t, d }) => { LG(t); L.deck.amp = .03; L.deck.ph = t * TAU * 1.2; L.updateDeck(t);
  const ep = [2.6, 0, .1], E = putL(T.enzo, ep, 0); E.setPose({ ...STAND, rsh: -2.2, rel: -1.0, rhand: 'open' }); E.setFace({ eyes: u > 1.2 && u < 1.6 ? 'closed' : 'lid', brows: 'oneup', mouth: 'smile' });
  cam('lungo', [2.6, 1.3, 3.3], [2.6, 1.45, .1], { fov: 38, ap: .002 }); FR.ov.push(() => IG.endCard2(ov, W, H, u, d)); };
