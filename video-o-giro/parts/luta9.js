// A LUTA DO EP. 1 (padrão da Parte 8): pânico → no chão ele respira → calma: enxerga o Magrelo, barril rolando, taco nas taças →
// malandragem: garrafas amarradas no cinto do Grandão viram pêndulo → golpe final usando o embalo dele, contra a pilha de barris.
// A luta demonstra a ciência: em pânico a visão fecha (túnel) e ele não vê o lado; respirando, a visão abre e ele vê tudo.
let K = null;
export function luta({ u, t, d }, ctx) {
  const { G, P, IG, T, S, putT, IN, SPEECH } = ctx, { THREE, PI, FR, W, H, ov, camera, cam, proj, clamp, lerp, ease, sm, onoma, impact, decay, zoomPunch, focusLines, scene, mesh, toon, basic, cyl, box, EXTRA } = G;
  const { STAND, GUARD, DUCK, PUNCH, WIND_G, SWING_G, HIT_G, mixP, seq, breathSquare, ondaArms, tunnel } = P;
  const TAU = PI * 2, easeOut = (x) => 1 - (1 - x) ** 3, ON = 'cantina';
  if (!K) K = setup(G, S, ctx);
  const B = { door: 2.2, c1: 9.0, br: 12.4, c2: 22.0, c3: 30.0, fin: 37.2 };   // batidas
  IN(t); FR.grade = { ...FR.grade, expo: .92, tint: [.92, .96, 1.1], vig: .62 }; S.rollBarrel.visible = true; S.rollBarrel.userData.nocollide = u >= B.br && u < B.c2; if (u < B.c1) { S.rollBarrel.position.set(-2.6, .62, 2.4); S.rollBarrel.rotation.set(0, PI / 2, 0); } else if (u < B.br) { S.rollBarrel.position.set(1.65, .62, -.15); S.rollBarrel.rotation.set(0, PI / 2, 0); } else if (u >= B.c2) { S.rollBarrel.position.set(-1.9, .62, 2.9); S.rollBarrel.rotation.set(0, PI / 2 + .15, 0); }
  const E = T.enzo, Gd = T.grandao, M = T.magrelo; Gd.prop = { kind: 'taco', hand: 'r', ang: -.3 };
  const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  let ep, gp, mp, eP, gP, mP, eF = { eyes: 'lid', brows: 'angry', mouth: 'line' }, gF = { eyes: 'dot', brows: 'angry', mouth: 'line' }, mF = { eyes: 'dot', brows: 'angry', mouth: 'line' }, camF;
  FR.contact = null;
  const frame2 = (a, b, o = {}) => { const mid = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], dx = b[0] - a[0], dz = b[2] - a[2], sep = Math.hypot(dx, dz) || 1; let nx = -dz / sep, nz = dx / sep; if (nz < 0) { nx = -nx; nz = -nz; }
    const sw = o.swing ?? 0, ca = Math.cos(sw), sa = Math.sin(sw), rx = nx * ca - nz * sa, rz = nx * sa + nz * ca, dist = Math.max(o.min ?? 3.4, sep * 2.0 + 1.9);
    cam(ON, [mid[0] + rx * dist, o.h ?? 1.25, mid[2] + rz * dist], [mid[0], o.ly ?? 1.2, mid[2]], { fov: o.fov ?? 46, ap: .0014 }); camera.position.x += Math.sin(t * 11) * (o.shake ?? .02); camera.position.y += Math.sin(t * 7) * (o.shake ?? .02) * .6; };
  // ---------- 0) a porta estoura; o Grandão entra girando o taco; o Magrelo some na sombra dos barris ----------
  if (u < B.door) { const k = sm(.3, B.door, u);
    ep = [.5, 0, .9]; eP = { ...STAND, hy: -.5 }; eF = { eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .4 };
    gp = [lerp(4.4, 2.6, k), 0, lerp(-1.2, -.6, k)]; gP = { ...P.walkLite(u, .8), rsh: -1.6 + Math.sin(u * 9) * .8, rel: -.6 }; mp = (() => { const x = lerp(4.75, 3.0, sm(.9, B.door, u)); return [x, 0, lerp(-1.6, -1.65, clamp((4.75 - x) / 1.7))]; })(); mP = P.walkLite(u + .4, .8);
    K.door.rotation.y = -sm(.1, .35, u) * 1.6; camF = () => cam(ON, [-1.4, 1.5, 3.4], [1.8, 1.3, -.3], { fov: 44, ap: .0018 });
    if (u > .15 && u < .9) FR.ov.push(() => onoma('BLAM!', W * .62, H * .3, t - u + .15, { size: 170, rot: -.12, c1: '#ffffff', c2: '#ff8a3a' })); FR.shake = .05 * decay(u, .15, 6); }
  // ---------- 1) COMBO EM PÂNICO: visão de túnel; escapa de dois golpes por sorte, o terceiro pega no ombro ----------
  else if (u < B.c1) { const v = u - B.door;
    ep = [lerp(.5, -.1, sm(0, 4.5, v)), 0, lerp(.9, 1.3, sm(0, 4.5, v))]; gp = [lerp(2.6, 1.0, sm(0, 4.5, v)), 0, lerp(-.6, .75, sm(0, 4.5, v))]; mp = [3.0, 0, -1.65]; mP = { ...STAND, lsh: .3, rsh: .2, tilt: .1 }; mF = { eyes: 'dot', brows: 'oneup', mouth: 'smile' };
    gP = seq(v, [[0, WIND_G], [.7, SWING_G], [1.3, WIND_G], [2.3, SWING_G], [3.0, WIND_G], [4.3, SWING_G], [5.5, SWING_G]]);
    eP = seq(v, [[0, { ...STAND, hy: -1, lsh: .6, rsh: .6, lel: 1.2, rel: 1.2 }], [.6, { ...STAND, lean: -6, hy: -2, lsh: 1.5, rsh: 1.3, lel: .4, rel: .4, tilt: -.3 }], [1.6, { ...STAND, hy: -1 }], [2.2, { ...DUCK, lean: -3, tilt: .4 }], [3.2, { ...STAND, hy: -1, lsh: .7, rsh: .7, lel: 1.3, rel: 1.3 }], [4.35, P.HIT_G], [5.2, { hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .55, rsh: .9, lel: .5, rel: .25, lean: -2, tilt: .06 }]]);
    eF = { eyes: v > 4.3 && v < 5 ? 'closed' : 'wide', brows: 'sad', mouth: 'o', mouthSize: v > 4.3 ? 1 : .6 };
    tunnel(.85 - .05 * Math.sin(v * 9)); IG.heartbeat(FR, ov, W, H, v, 2.4);
    if (v > 4.3) FR.contact = ['enzo', 'grandao'];
    camF = () => { cam(ON, [3.3, 2.15, 5.3], [.45, .9, .75], { fov: 52, ap: .0014 }); camera.position.x += Math.sin(t * 11) * .03; camera.position.y += Math.sin(t * 7) * .018; };
    impact(v, 4.35, [1, .4, .3], .1); FR.shake = Math.max(.012, .06 * decay(v, 4.35, 5)); zoomPunch(.1 * decay(v, 4.35, 4));
    if (v > 4.35 && v < 5.3) FR.ov.push(() => onoma('TUM!', W * .4, H * .28, t - u + B.door + 4.35, { size: 190, rot: .1, c1: '#ffffff', c2: '#e83a3a' }));
    [.75, 2.35].forEach(tw => { if (v > tw && v < tw + .35) FR.ov.push(() => onoma('FUUN!', W * .6, H * .36, t - u + B.door + tw, { size: 90, rot: -.15, c1: '#ffffff', c2: '#c8c8c8', dur: .35 })); }); }
  // ---------- 2) NO CHÃO ELE RESPIRA: o quadrado dourado nos olhos, o som volta, a visão abre ----------
  else if (u < B.br) { const v = u - B.c1, k = sm(.3, 3.0, v);
    ep = [-.1, 0, 1.3]; gp = [1.0, 0, .75]; mp = [3.0, 0, -1.65]; gP = { ...STAND, rsh: .4, rel: .8, lean: -1 }; gF = { eyes: 'dot', brows: 'oneup', mouth: 'smile' }; mP = STAND;
    eP = mixP({ hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .55, rsh: .9, lel: .5, rel: .25, lean: -2, tilt: .06 }, { hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .8, rsh: .85, lel: .35, rel: .3, lean: 0, tilt: -.03 }, k);
    eF = { eyes: v < 1.6 ? 'closed' : 'lid', lid: .3, brows: v < 1.6 ? 'sad' : 'angry', mouth: v < 1.6 ? 'o' : 'line', mouthSize: .35 };
    tunnel(.85 * (1 - k)); camF = () => { const hp = T.enzo.joint('head'); cam(ON, [hp.x - 5200 + .5, hp.y + .05, hp.z + 1.25], [hp.x - 5200, hp.y - .02, hp.z], { fov: 32, ap: .006 }); FR.maxblur = .016; };
    breathSquare(E, clamp(v * 1.5, 0, 4), 1); ondaArms(E, sm(2.2, 3.2, v), t); }
  // ---------- 3) COMBO CALMO: vê o Magrelo pelo lado, desvia na diagonal, rola sobre o barril e chuta o barril nele; passa por baixo do taco ----------
  else if (u < B.c2) { const v = u - B.br, kick = 4.4;
    const E0 = [-.1, 0, 1.3], E1 = [.6, 0, .7], E2 = [2.3, 0, .2];
    ep = v < 1.5 ? E0 : v < 2.9 ? [lerp(E0[0], E1[0], sm(1.5, 2.0, v)), 0, lerp(E0[2], E1[2], sm(1.5, 2.0, v))] : [lerp(E1[0], E2[0], sm(2.9, 3.8, v)), 0, lerp(E1[2], E2[2], sm(2.9, 3.8, v))];
    // Magrelo vem pela esquerda (das sombras dos barris), ataca, persegue e leva o barril
    const M0 = [-3.0, 0, .7], M1 = [-.95, 0, 1.05], M2 = [.6, 0, .75], M3 = [-.6, 0, 1.85];
    mp = v < .8 ? M0 : v < 1.7 ? [lerp(M0[0], M1[0], sm(.8, 1.6, v)), 0, lerp(M0[2], M1[2], sm(.8, 1.6, v))] : v < kick + .5 ? [lerp(M1[0], M2[0], sm(2.6, 3.9, v)), 0, lerp(M1[2], M2[2], sm(2.6, 3.9, v))] : [lerp(M2[0], M3[0], easeOut(sm(kick + .5, kick + 1.3, v))), 0, lerp(M2[2], M3[2], sm(kick + .5, kick + 1.3, v))];
    const rk = sm(kick, kick + 1.3, v), rbx = lerp(1.65, -1.9, rk); S.rollBarrel.position.set(rbx, .62, lerp(-.15, 2.9, rk)); S.rollBarrel.rotation.set(0, PI / 2 + rk * .15, 0); S.rollBarrel.children[0].rotation.x = rk * 5;
    mP = v < .8 ? STAND : v < kick + .5 ? seq(v, [[.8, P.walkLite(v, 1.1)], [1.5, WIND_G], [1.85, SWING_G], [2.6, P.walkLite(v, 1.1)], [3.9, { ...GUARD, lean: 2 }]]) : seq(v, [[kick + .5, HIT_G], [kick + 1.3, { hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .6, rsh: .5, lel: .6, rel: .5, tilt: .3, lean: -2 }]]);
    mF = { eyes: v > kick + .5 ? 'closed' : 'dot', brows: v > kick + .5 ? 'sad' : 'angry', mouth: 'o', mouthSize: .7, hurt: v > kick + .5 };
    // Grandão espera perto da porta, depois ataca pelas costas; o Enzo abaixa e o taco estoura as garrafas do balcão
    const G0 = [2.7, 0, -1.25], G1 = [2.4, 0, -.55]; gp = v < 6 ? G0 : [lerp(G0[0], G1[0], sm(6, 7, v)), 0, lerp(G0[2], G1[2], sm(6, 7, v))];
    gP = v < 6 ? { ...STAND, rsh: .4, rel: .8, tilt: Math.sin(v * 2) * .05 } : seq(v, [[6.0, P.walkLite(v, 1)], [7.0, WIND_G], [7.7, SWING_G], [8.8, { ...SWING_G, lean: 8 }]]); gF = { eyes: 'dot', brows: 'angry', mouth: v > 6 ? 'o' : 'smile', mouthSize: .6 };
    eP = seq(v, [[0, { hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .8, rsh: .85, lel: .35, rel: .3, lean: 0, tilt: -.03 }], [.6, GUARD], [1.6, GUARD], [1.85, { ...DUCK, lean: 7, tilt: .3 }], [2.3, GUARD], [3.0, { hy: -14, lean: 10, lhip: .9, rhip: -.4, lkn: 1.4, rkn: .9, lsh: 1.6, rsh: 1.6, lel: .3, rel: .3, tilt: .5 }], [3.9, GUARD], [kick, { ...GUARD, lhip: -1.1, lkn: .1, lean: -4, hy: -2 }], [kick + .5, GUARD], [7.4, GUARD], [7.65, { ...DUCK, hy: -14, lean: 9 }], [8.4, DUCK], [9.2, GUARD]]);
    if (v > 2.9 && v < 3.8) E.g.position.y = .6 * Math.sin(sm(2.9, 3.8, v) * PI);
    eF = { eyes: 'lid', lid: .3, brows: 'angry', mouth: v > kick && v < kick + .4 ? 'o' : 'line', mouthSize: .6 };
    if (v > 1.6 && v < 2.3) FR.contact = ['enzo', 'magrelo']; if (v > 7.4 && v < 8.6) FR.contact = ['enzo', 'grandao'];
    if (v > .7 && v < 1.6) FR.ov.push(() => { const [x, y] = proj(T.magrelo.joint('head').toArray()); focusLines(x, y, .35, { color: 'rgba(255,220,140,' }); });
    const other = v < 6 ? mp : gp, mid = [(ep[0] + other[0]) / 2, 0, (ep[2] + other[2]) / 2], ax = Math.atan2(other[2] - ep[2], other[0] - ep[0]), ang = ax + PI / 2;
    camF = () => frame2(ep, other, { min: 3.6, shake: .02 });
    ondaArms(E, 1, t);
    impact(v, kick + .5, [1, .85, .3], .1); FR.shake = .05 * decay(v, kick + .5, 5);
    if (v > kick + .5 && v < kick + 1.3) FR.ov.push(() => onoma('BUMM!', W * .4, H * .32, t - u + B.br + kick + .5, { size: 170, rot: -.1 }));
    if (v > 7.95) { K.shatter(v - 7.95); if (v < 8.7) FR.ov.push(() => onoma('CRASH!', W * .6, H * .22, t - u + B.br + 7.95, { size: 160, rot: .08, c1: '#ffffff', c2: '#9fd0ff' })); } }
  // ---------- 4) MALANDRAGEM: amarra duas garrafas vazias no cinto do Grandão; ele gira e as garrafas batem nele ----------
  else if (u < B.c3) { const v = u - B.c2;
    mp = [-.6, 0, 1.85]; mP = { hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .6, rsh: .5, lel: .6, rel: .5, tilt: .3, lean: -2 }; mF = { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .5, hurt: true };
    const orbit = sm(.4, 2.0, v), oa = lerp(PI * .5, PI * 1.6, orbit); gp = [1.9, 0, -.1]; ep = v < 2.4 ? [gp[0] + Math.cos(oa) * .75, 0, gp[2] + Math.sin(oa) * .75] : [lerp(gp[0] + Math.cos(oa) * .75, .4, sm(2.4, 3.0, v)), 0, lerp(gp[2] + Math.sin(oa) * .75, .6, sm(2.4, 3.0, v))];
    eP = v < 2.4 ? { ...DUCK, lsh: 1.4, rsh: 1.2, lel: .9, rel: .9, hy: -12 } : seq(v, [[2.4, P.walkLite(v, 1.2)], [3.2, GUARD], [5.5, { ...GUARD, lean: -2, tilt: -.15 }]]); eF = { eyes: 'lid', lid: .3, brows: 'oneup', mouth: 'smile' };
    const spin = v > 2.6 ? (v - 2.6) * 5 : 0; gP = v < 2.6 ? { ...STAND, rsh: .4, rel: .8, tilt: Math.sin(v * 3) * .1 } : { ...SWING_G, lean: Math.sin(v * 7) * 6, lhip: .4 + Math.sin(v * 9) * .4, rhip: -.4 - Math.sin(v * 9) * .4, tilt: Math.sin(v * 5) * .25 };
    gF = { eyes: v > 5 ? 'closed' : 'wide', brows: v > 5 ? 'sad' : 'angry', mouth: 'o', mouthSize: .8, hurt: v > 5.5 };
    if (v < 2.4) FR.contact = ['enzo', 'grandao'];
    K.pendulum(v, T.grandao, spin, v > 2.0);
    if (v < 2.4) FR.ov.push(() => { const [x, y] = proj(T.grandao.joint('head').toArray()); ov.save(); ov.fillStyle = '#fff'; ov.font = '900 46px RC'; ov.textAlign = 'center'; ov.fillText('?', x + 60, y - 70); ov.restore(); });
    [3.4, 4.1, 4.9, 5.6].forEach((tw, i) => { if (v > tw && v < tw + .4) FR.ov.push(() => onoma('CLONC!', W * (.35 + (i % 2) * .3), H * (.42 + (i % 2) * .05), t - u + B.c2 + tw, { size: 110, rot: i % 2 ? .12 : -.12, dur: .4 })); });
    camF = () => { cam(ON, [.95, 1.35, 5.0], [1.2, 1.05, .1], { fov: 54, ap: .0014 }); camera.position.x += Math.sin(t * 9) * .015; };
    ondaArms(E, .7, t); }
  // ---------- 5) GOLPE FINAL: o Grandão avança, o Enzo espera o último instante, abaixa e usa o embalo dele ----------
  else { const v = u - B.c3, hit = 2.2;
    mp = [-.6, 0, 1.85]; mP = { hy: -43, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: .6, rsh: .5, lel: .6, rel: .5, tilt: .3, lean: -2 }; mF = { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .5, hurt: true };
    const st = sm(hit + 1.6, hit + 2.8, v); ep = [lerp(.4, -.4, st), 0, lerp(.6, .9, st)]; const charge = sm(.4, hit, v), fly = sm(hit, hit + .9, v);
    gp = v < hit ? [lerp(1.9, .85, charge), 0, lerp(-.1, .45, charge)] : [lerp(.85, -3.05, easeOut(fly)), Math.sin(fly * PI) * .9, lerp(.45, -.6, fly)];
    gP = v < hit ? seq(v, [[0, WIND_G], [.6, { ...WIND_G, lean: 6 }], [hit, { ...SWING_G, lean: 10 }]]) : seq(v, [[hit, { lean: -12, hy: 4, lsh: -2.8, rsh: -2.6, lel: -.2, rel: -.2, lhip: -1.2, rhip: -.9, lkn: .4, rkn: .6, tilt: -.6 }], [hit + 1.0, { hy: -43, lhip: 2.15, rhip: 1.57, lkn: 1.25, rkn: .05, lsh: .5, rsh: .3, lel: .5, rel: .6, lean: -3, tilt: -.15 }]]);
    gF = { eyes: v > hit ? 'closed' : 'wide', brows: v > hit ? 'sad' : 'angry', mouth: 'o', mouthSize: 1, hurt: v > hit };
    eP = seq(v, [[0, GUARD], [hit - .25, GUARD], [hit - .05, { ...DUCK, hy: -16, lean: 6 }], [hit + .3, { hy: -10, lean: -9, lsh: -2.2, rsh: -2.0, lel: -.6, rel: -.6, lhip: -.6, rhip: .5, lkn: .6, rkn: .3, tilt: -.25 }], [hit + 1.3, GUARD], [hit + 1.6, GUARD], [hit + 2.8, P.walkLite(v, .8)], [hit + 3.0, { ...GUARD, hy: -2 }]]);
    eF = { eyes: 'lid', lid: .3, brows: 'angry', mouth: v > hit - .1 && v < hit + .6 ? 'o' : 'line', mouthSize: .8 };
    if (v > hit - .3 && v < hit + .4) FR.contact = ['enzo', 'grandao'];
    // câmera lenta perto do impacto (tempo da cena desacelera visualmente pelo zoom e pelo quadro de mangá)
    camF = () => { const slow = sm(hit - .6, hit, v) * (1 - sm(hit + .4, hit + 1.2, v)); if (v > hit + 1) { const k = ease(sm(hit + 1, hit + 2.4, v)); cam(ON, [lerp(1.0, .5, k), lerp(1.3, 1.4, k), lerp(4.6, 5.2, k)], [-1.55, .85, .5], { fov: 56, ap: .0014 }); return; } cam(ON, [lerp(.9, .6, slow), lerp(1.3, 1.0, slow), lerp(4.6, 3.6, slow)], [lerp(1.0, .6, slow), 1.1, lerp(.3, .5, slow)], { fov: lerp(46, 40, slow), ap: .0014 }); };
    impact(v, hit, [1, .82, .3], .12); FR.shake = .07 * decay(v, hit + .85, 5); zoomPunch(.12 * decay(v, hit, 4));
    if (v > hit && v < hit + .9) FR.ov.push(() => { focusLines(W / 2, H * .45, .6 * decay(v, hit, 1.6) + .1, { color: 'rgba(255,225,140,', inner: .2 }); onoma('BRAAM!', W * .5, H * .25, t - u + B.c3 + hit, { size: 230, rot: -.1, c1: '#fff27a', c2: '#ff8a1e', dur: 1.0 }); });
    if (v > hit + .85) { K.hoop(T.grandao, v - hit - .85); if (v > hit + .85 && v < hit + 1.5) FR.ov.push(() => onoma('BOING', W * .3, H * .5, t - u + B.c3 + hit + .85, { size: 90, rot: .2, dur: .5, c1: '#ffffff', c2: '#c8a050' })); }
    ondaArms(E, 1 - sm(hit + 1.5, 6, v), t); }
  // ---------- aplica ----------
  const Ex = putT(E, ep, fT(ep, gp)); Ex.setPose(eP); Ex.setFace(eF); if (ep && E.g.position.y < .001) E.g.position.y = 0;
  const Gx = putT(Gd, gp, fT(gp, ep)); Gx.setPose(gP); Gx.setFace(gF); Gd.g.position.y = (gp[1] || 0);
  const Mx = putT(M, mp, fT(mp, ep)); Mx.setPose(mP); Mx.setFace(mF);
  if ((mP.hy ?? 0) <= -40) M.g.rotation.y = -PI / 2 + .55;
  if ((gP.hy ?? 0) <= -40) Gd.g.rotation.y = PI / 2 - .35;   // caído sentado: de lado pra câmera, pernas esticadas no chão (de frente elas somem no escorço)
  if (u < B.c2 && u >= B.br) { /* posição do Enzo no salto sobre o barril já ajustada acima */ }
  if (u < 1.2) { const s = sm(0, .2, u); M.g.visible = true; }
  if (u > B.br + 5.2) FR.ov.push(() => IG.dizzyStars(ov, proj(T.magrelo.joint('head').toArray()), u));
  if (u > B.c3 + 3.2) FR.ov.push(() => IG.dizzyStars(ov, proj(T.grandao.joint('head').toArray()), u + 1));
  camF(); K.update(u);
}

// objetos da luta: porta da rua (parede da direita), cacos de vidro, garrafas-pêndulo, aro de barril
function setup(G, S, ctx) {
  const { THREE, PI, scene, mesh, toon, basic, cyl, box, EXTRA, canvasTex } = G, R = Math.random;
  const door = new THREE.Group(); door.position.set(5200 + 4.97, 0, -1.7);
  const dT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#62402a' : '#523420'; g.fillRect(i * 64, 0, 62, h); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 8; g.strokeRect(20, 30, w - 40, h * .4); g.strokeRect(20, h * .5, w - 40, h * .45); g.fillStyle = '#c8a040'; g.beginPath(); g.arc(w - 40, h * .5, 12, 0, PI * 2); g.fill(); });
  const leaf = mesh(new THREE.BoxGeometry(.06, 2.2, 1.0), toon(0xffffff, { map: dT }), { pos: [0, 1.1, .5], parent: door }); scene.add(door);
  const outT = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1430'); gr.addColorStop(1, '#2a3050'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd890'; for (let i = 0; i < 6; i++) g.fillRect(30 + (i % 3) * 70, 80 + Math.floor(i / 3) * 120, 22, 30); g.fillStyle = 'rgba(255,200,120,.5)'; g.beginPath(); g.arc(w * .7, h * .62, 30, 0, PI * 2); g.fill(); });
  const opening = mesh(new THREE.PlaneGeometry(1.0, 2.2), basic(0xffffff, { map: outT }), { pos: [5200 + 4.99, 1.1, -1.2], rot: [0, -PI / 2, 0], shadow: false }); scene.add(opening);
  box(.12, 2.4, .12, toon(0x3a2416), { pos: [5200 + 4.94, 1.2, -.68], parent: scene }); box(.12, 2.4, .12, toon(0x3a2416), { pos: [5200 + 4.94, 1.2, -1.72], parent: scene }); box(.12, .14, 1.16, toon(0x3a2416), { pos: [5200 + 4.94, 2.36, -1.2], parent: scene });
  // três garrafas na ponta do balcão (o taco estoura) + cacos
  const cb = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(5200 + 3.45, 1.09, .15 + i * .16); cyl(.04, .04, .22, toon([0x2a4a2a, 0x4a1a24, 0x1e3a22][i]), { parent: g, pos: [0, .11, 0], ol: true, olt: .004 }, 10); cyl(.015, .03, .09, toon(0x2a2a2a), { pos: [0, .26, 0], parent: g }, 8); scene.add(g); EXTRA.push(g); return g; });
  const shards = []; for (let i = 0; i < 40; i++) { const m = mesh(new THREE.TetrahedronGeometry(.02 + R() * .03), new THREE.MeshPhongMaterial({ color: 0xe8f2ff, transparent: true, opacity: .7, shininess: 150 }), { shadow: false }); scene.add(m); EXTRA.push(m); shards.push({ m, v: [(R() - .5) * 3, R() * 2, (R() - .5) * 3], s: i % 3 }); }
  // duas garrafas vazias penduradas por barbante no cinto do Grandão
  const pend = [0, 1].map(i => { const g = new THREE.Group(); cyl(.045, .045, .22, toon(0x2a4a2a, { transparent: true, opacity: .9 }), { parent: g, pos: [0, -.11, 0], ol: true, olt: .004 }, 10); cyl(.016, .03, .09, toon(0x2a4a2a), { pos: [0, .03, 0], parent: g }, 8); scene.add(g); EXTRA.push(g); return g; });
  const strings = [0, 1].map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xe8dcc0 })); l.frustumCulled = false; scene.add(l); EXTRA.push(l); return l; });
  const hoopM = mesh(new THREE.TorusGeometry(.42, .03, 6, 24), toon(0x2a2a2e), { shadow: false }); scene.add(hoopM); EXTRA.push(hoopM);
  return {
    door,
    shatter: (v) => { cb.forEach(b => b.visible = v < 0); shards.forEach((s, i) => { s.m.visible = v >= 0 && v < 1.4; if (!s.m.visible) return; const p = cb[s.s].position.clone(); p.y += .15; s.m.position.set(p.x + s.v[0] * v, p.y + s.v[1] * v - 4.9 * v * v, p.z + s.v[2] * v); s.m.rotation.set(v * 9 + i, v * 7, 0); if (s.m.position.y < .02) s.m.position.y = .02; }); },
    pendulum: (v, Gd, spin, on) => { pend.forEach((b, i) => { b.visible = on; strings[i].visible = on; if (!on) return; const hip = Gd.joint('lsh').clone(); hip.y = Gd.g.position.y + Gd.C.height * .5; const a = spin * 1.0 + i * PI + Math.sin(v * 6) * .4, r = .35 + .15 * Math.min(1, spin / 3);
        const p = new THREE.Vector3(hip.x + Math.cos(a) * r, hip.y - .5 + Math.abs(Math.sin(a)) * .2 * Math.min(1, spin / 3), hip.z + Math.sin(a) * r); b.position.copy(p); b.rotation.set(Math.sin(a) * .6, 0, Math.cos(a) * .6);
        strings[i].geometry.setFromPoints([hip, p]); }); },
    hoop: (Gd, v) => { hoopM.visible = true; const h = Gd.joint('head'); hoopM.position.set(h.x, Math.max(h.y - .45, h.y - .45 + Math.max(0, .6 - v * 2)), h.z); hoopM.rotation.set(PI / 2 + Math.sin(v * 12) * .2 * Math.exp(-v * 2), 0, 0); },
    update: (u) => { if (u < 30) hoopM.visible = false; if (u < 22.35) cb.forEach(b => b.visible = true); },
  };
}
