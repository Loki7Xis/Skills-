import * as VEH from './veicoli.js';
// A LUTA DO EP. 1 (ACOPLADOS · A Brasa) — Minhocão, chuva forte. O Gancho (caçador humano, rede + bastão de choque)
// contra a Lia, que ainda está com 40 °C do incêndio e NÃO PODE puxar mais calor. Física da ficção (coerente):
//  • ela despeja o calor dela na poça → a água FERVE, vira vapor (cobre a pista, embaça o detector) e ela cai pra 36 °C;
//  • depois puxa o calor da poça debaixo dele → a água CONGELA (ele escorrega) e o calor volta pra ela (38,8 °C);
//  • no fim ela vai embora soltando vapor na chuva (o calor tem que ir pra algum lugar).
// Golpes visíveis: antecipação, rastro, congelamento de 4 quadros, clarão + anel no ponto, close de mangá, reação com peso.
export const BEAT = { arrive: 0, stop: 3.2, net: 6.6, bat1: 10.2, bat2: 12.3, dizzy: 14.6, kneel: 17.4, boil: 18.2, lunge: 22.2, slip: 23.6, ground: 24.3, cost: 26.0, leave: 29.5, radio: 33.0, end: 45.9 };
let K = null;
export function luta({ u: u0, t, d }, ctx) {
  const { G, P, T, MH, UI, GO, putS, BIKE, ride, legIK, U } = ctx, { THREE, PI, FR, GR, W, H, ov, camera, cam, proj, wp, clamp, lerp, ease, sm, onoma, impact, decay, zoomPunch, show, scene, setLight } = { ...G, setLight: P.setLight };
  const { STAND, GUARD, DUCK, mixP, seq, runLite, walkLite } = P;
  const TAU = PI * 2, B = BEAT, fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]), easeOut = (x) => 1 - (1 - x) ** 3;
  if (!K) K = setup(G);
  const u = GO.hitstop(u0, [B.bat2, B.ground]);
  show('minhocao'); Object.values(T).forEach(x => { x.prop = null; x.hold = null; }); camera.far = 500; camera.updateProjectionMatrix();
  FR.grade = { ...GR.warm, vig: .58, expo: 1.0, tint: [1.02, .96, 1.04] }; FR.bloom = 1.15;
  P.setLight({ pos: new THREE.Vector3(...wp('minhocao', [-2.3, 8.6, 0])), col: '#ffa050', shade: 'rgba(20,20,40,.6)', rim: 2.2, halo: .5 });
  const camL = camera.position.clone().sub(G.SETS.minhocao.position); MH.update(t, camL);
  const L = T.lia, Gc = T.gancho; L.C.bag = 0xd02a2a;
  const PD = MH.puddles[0].position, PZ = [PD.x, 0, PD.z];   // a poça: (-3.6, 2)
  let lp, lr, lP, lF = { eyes: 'lid', brows: 'angry', mouth: 'line' }, gp, gr, gP, gF = { eyes: 'dot', brows: 'angry', mouth: 'smile' }, camF, temp = 40, gRoll = 0, gY = 0;
  FR.contact = null; K.reset();
  K.car(); // o carro preto do Gancho com o pisca-alerta
  // ---------- 0) a Lia chega pedalando na chuva, ainda em brasa (vapor saindo dela); o Gancho no meio da pista com o detector apitando ----------
  if (u < B.stop) { const z = lerp(34, 7.5, easeOut(sm(0, B.stop, u))); ride('minhocao', [-1.2, 0, z], PI, 34 - z); lp = null; gp = [-2.4, 0, -.5]; gr = fT(gp, [-1.2, 0, z]); gP = { ...STAND, rsh: 1.25, rel: .9, rhand: 'fist' }; gF = { eyes: 'dot', brows: 'neutral', mouth: 'line' };
    K.detector(Gc, u, 1); camF = () => u < 1.8 ? cam('minhocao', [-5.6, 1.2, z - 6.0], [-1.2, 1.1, z], { fov: 42, ap: .002 }) : cam('minhocao', [-5.4, .55, -4.2], [-1.6, 1.3, 3.2], { fov: 44, ap: .002 }); temp = 39.6; }
  // ---------- 1) ela freia derrapando e desce; ele fala calmo ----------
  else if (u < B.net) { const v = u - B.stop; BIKE.visible = true; BIKE.position.set(...wp('minhocao', [-1.0, 0, 7.2])); BIKE.rotation.set(0, PI / 2 + .4 * sm(0, .5, v), sm(.8, 1.6, v) * 1.25); BIKE.userData.update(26);
    lp = [lerp(-1.3, -.7, sm(.6, 1.6, v)), 0, lerp(7.3, 5.6, sm(.6, 1.6, v))]; lr = fT(lp, [-2.4, 0, -.5]); lP = v < .6 ? { ...STAND, hy: 9, lhip: 1.3, rhip: 1.3, lkn: 1.2, rkn: 1.2, lsh: 1.2, rsh: 1.2, lean: 8 } : v < 1.6 ? walkLite(v, .8) : GUARD; lF = { eyes: 'wide', brows: 'angry', mouth: 'o', mouthSize: .4 };
    gp = [-2.4, 0, -.5]; gr = fT(gp, lp); gP = { ...STAND, rsh: 1.25, rel: .9, rhand: 'fist' }; K.detector(Gc, u, 1); temp = 39.8;
    if (v > .1 && v < .9) FR.ov.push(() => onoma('SKRRRT!', W * .55, H * .62, t - u0 + B.stop + .1, { size: 110, rot: .08, c1: '#ffffff', c2: '#c8c8c8', dur: .6 }));
    if (v > 1.4) FR.ov.push(() => K.bubble(proj(Gc.joint('head').toArray()), 'Sem drama, menina.', sm(1.4, 1.7, v) * (1 - sm(3.0, 3.3, v))));
    camF = () => v < 1.4 ? cam('minhocao', [-3.4, .45, 9.8], [-1.0, .7, 6.8], { fov: 40, ap: .003 }) : cam('minhocao', [-5.9, 1.6, 9.4], [-1.9, 1.3, 2.4], { fov: 50, ap: .0015 }); }
  // ---------- 2) A REDE: ele mira (antecipação), dispara (rastro), ela rola pro lado, a rede cai no asfalto molhado ----------
  else if (u < B.bat1) { const v = u - B.net, fire = .9, roll = sm(fire - .15, fire + .45, v);
    gp = [-2.4, 0, -.5]; lp = [lerp(-.7, .6, roll), 0, lerp(5.6, 4.6, roll)]; gr = fT(gp, lp); lr = fT(lp, gp);
    gP = v < fire ? mixP(STAND, { ...STAND, rsh: 1.55, rel: .05, lsh: 1.4, lel: .5, lean: 2, rhand: 'fist' }, ease(sm(0, .6, v))) : { ...STAND, rsh: 1.4 + .3 * decay(v, fire, 6), rel: .1, lsh: 1.2, lel: .6, lean: -2 * decay(v, fire, 5) };
    lP = v < fire - .15 ? GUARD : v < fire + .45 ? { ...DUCK, hy: -16, lean: 8, tilt: -.5 * Math.sin(roll * PI), lhip: 1.1, rhip: .9, lkn: 1.6, rkn: 1.5 } : mixP({ ...DUCK, hy: -12 }, GUARD, sm(fire + .45, fire + 1.0, v)); lF = { eyes: 'wide', brows: 'angry', mouth: 'o', mouthSize: .5 };
    K.netgun(Gc, true); K.net(v - fire, [-2.4, 1.4, -.5], [-.6, 0, 5.8]); K.detector(Gc, u, 0);
    GO.trail('rede', K.netPos(), t, { on: v > fire && v < fire + .5, w: 30, col: '200,230,255' });
    if (v > fire && v < fire + .4) FR.ov.push(() => onoma('PFUM!', W * .36, H * .34, t - u0 + B.net + fire, { size: 120, rot: -.1, c1: '#ffffff', c2: '#9ab8d8', dur: .4 }));
    camF = () => v < fire ? cam('minhocao', [-.9, 1.55, 1.2], [-2.4, 1.45, -.5], { fov: 32, ap: .004 }) : cam('minhocao', [-6.0, 1.7, 12.5], [-1.0, 1.0, 2.6], { fov: 52, ap: .0012 }); temp = 39.9; }
  // ---------- 3) O BASTÃO DE CHOQUE: dois golpes; no segundo ela defende com a bag térmica — a bag DERRETE onde encosta (ela está quente demais) ----------
  else if (u < B.dizzy) { const v = u - B.bat1, h1 = B.bat1 + .9, h2 = B.bat2;
    gp = [lerp(-2.4, -.9, sm(0, 1.0, v)), 0, lerp(-.5, 3.2, sm(0, 1.0, v))]; lp = [.6, 0, 4.6]; gr = fT(gp, lp); lr = fT(lp, gp);
    const WIND = { ...STAND, rsh: -1.2, rel: 1.6, lsh: .8, lel: 1.4, lean: -3, hy: -2, rhand: 'fist' }, SWING = { ...STAND, rsh: 1.7, rel: .15, lsh: .3, lel: 1.4, lean: 6, hy: -4, lhip: .4, lkn: .4, rhand: 'fist' };
    gP = seq(u, [[B.bat1, STAND], [h1 - .45, WIND], [h1, SWING], [h2 - .5, WIND], [h2, SWING], [h2 + .6, { ...STAND, rsh: .9, rel: .6, rhand: 'fist' }]]);
    const shield = u > h2 - .5; lP = u < h1 - .1 ? GUARD : u < h1 + .3 ? { ...GUARD, lean: -8, hy: -3, tilt: -.15 } : shield ? { ...STAND, lsh: 1.35, rsh: 1.35, lel: .9, rel: .9, lean: -3, hy: -3, lhip: .3, lkn: .4, rkn: .3 } : GUARD;
    if (shield) { L.C.bag = null; K.bagShield(L, u - h2); } lF = { eyes: 'lid', brows: 'angry', mouth: u > h2 ? 'o' : 'line', mouthSize: .5 };
    K.baton(Gc, true, u > h1 - .5); FR.contact = ['lia', 'gancho'];
    GO.trail('bast1', K.batonTip(), t, { on: (u > h1 - .35 && u < h1 + .05) || (u > h2 - .35 && u < h2 + .02), w: 34, col: '140,200,255' });
    if (u > h1 && u < h1 + .35) FR.ov.push(() => onoma('VZZT!', W * .58, H * .3, t - u0 + h1, { size: 100, rot: .1, c1: '#ffffff', c2: '#7ab8ff', dur: .35 }));
    const bagP = K.bagPos(); GO.burst(u, h2, bagP, { s: 1.0, col: '160,210,255' }); impact(u, h2, [.5, .8, 1], .1); FR.shake = .05 * decay(u, h2, 6);
    if (u > h2 && u < h2 + .7) FR.ov.push(() => onoma('TZAK!', W * .5, H * .28, t - u0 + h2, { size: 170, rot: -.1, c1: '#ffffff', c2: '#4aa8ff' }));
    const close = u > h2 && u < h2 + .45; if (close) GO.mangaFrame(1, .03);
    if (u > h2) FR.ov.push(() => { const p = proj(bagP.toArray()); UI.steam(ov, p, 1 - sm(h2 + .5, h2 + 2, u), u, .5); ov.save(); ov.fillStyle = '#ffb030'; for (let i = 0; i < 8; i++) { const q = ((u - h2) * 2 + i / 8) % 1; ov.globalAlpha = 1 - q; ov.beginPath(); ov.arc(p[0] + Math.sin(i * 3) * 60 * q, p[1] + q * 120, 4, 0, TAU); ov.fill(); } ov.restore(); });
    camF = () => close ? (cam('minhocao', [lp[0] + 1.2, 1.35, lp[2] + .2], [lp[0] - .3, 1.25, lp[2] - .6], { fov: 30, ap: .004 }), zoomPunch(.08 * decay(u, h2, 6))) : cam('minhocao', [-5.6, 1.5, 7.8], [-.3, 1.1, 3.9], { fov: 48, ap: .0015 }); temp = 40.0; }
  // ---------- 4) O PROBLEMA: 40 °C, ela cambaleia (não pode puxar mais calor); ele se aproxima devagar, sorrindo ----------
  else if (u < B.kneel) { const v = u - B.dizzy; lp = [lerp(.6, -1.9, sm(.3, 2.6, v)), 0, lerp(4.6, 2.9, sm(.3, 2.6, v))]; lr = fT(lp, PZ); lP = { ...walkLite(v, .5), lean: Math.sin(v * 3) * 4, tilt: Math.sin(v * 2.6) * .12, lsh: .5, rsh: .4, lel: 1.4, rel: 1.2 };
    lF = { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .5, hurt: true }; gp = [lerp(-.9, -.4, sm(0, 2.5, v)), 0, lerp(3.2, 6.6, sm(0, 2.5, v))]; gr = fT(gp, lp); gP = walkLite(v, .45); gF = { eyes: 'dot', brows: 'oneup', mouth: 'smile' }; K.baton(Gc, true, false); temp = 40.2 + .2 * Math.sin(v * 9);
    FR.ov.push(() => { ov.save(); ov.globalAlpha = .25 + .15 * Math.sin(v * 6); ov.fillStyle = '#ff2a1a'; ov.fillRect(0, 0, W, H); ov.restore(); });
    if (v > .8) FR.ov.push(() => K.bubble(proj(Gc.joint('head').toArray()), 'Tá quente, né?', sm(.8, 1.1, v) * (1 - sm(2.4, 2.8, v))));
    camF = () => cam('minhocao', [lp[0] - 1.6, .9, lp[2] + 2.6], [lp[0], 1.3, lp[2]], { fov: 40, ap: .003 }); }
  // ---------- 5) A SACADA: ajoelha na poça e DESPEJA o calor nela: a água ferve, o vapor engole a pista, o detector dele embaça; ela cai pra 36 °C ----------
  else if (u < B.lunge) { const v = u - B.kneel, bk = sm(B.boil - B.kneel, B.boil - B.kneel + 2.6, v);
    lp = [PD.x + 1.35, 0, PD.z + .2]; lr = fT(lp, PZ); lP = { ...STAND, hy: -20, lhip: 1.57, lkn: 1.57, rhip: 0, rkn: 1.57, lsh: 1.0, rsh: 1.1, lel: .3, rel: .25, lean: 7, lhand: 'open', rhand: 'open' }; lF = { eyes: 'closed', brows: 'angry', mouth: 'o', mouthSize: .4 };
    gp = [-.4, 0, 6.6]; gr = fT(gp, lp); gP = v < 2 ? STAND : { ...STAND, lsh: 1.2, lel: 2.0, rsh: .9, rel: .6, rhand: 'fist', lean: -2 }; gF = { eyes: v > 2 ? 'closed' : 'dot', brows: 'sad', mouth: 'o', mouthSize: .5 }; K.baton(Gc, true, false); K.detector(Gc, u, 1, bk);
    K.boil(bk, t); temp = 40.2 - 4.2 * bk;
    FR.ov.push(() => { const pp = proj(wp('minhocao', [PD.x, .05, PD.z])); UI.heatFlow(ov, proj(L.joint('rtip').toArray()), pp, u, sm(.4, 1.2, v) * (1 - sm(3.6, 4.4, v)), 1); UI.steam(ov, pp, bk, u, 2.2); ov.save(); ov.fillStyle = `rgba(220,225,235,${.55 * bk})`; ov.fillRect(0, 0, W, H); ov.restore(); });
    if (v > 1.0 && v < 1.8) FR.ov.push(() => onoma('SHHHHH', W * .5, H * .55, t - u0 + B.kneel + 1.0, { size: 130, rot: 0, c1: '#ffffff', c2: '#a8b8c8', dur: .8 }));
    if (v > 2.6) FR.ov.push(() => K.bubble(proj(Gc.joint('head').toArray()), 'Cof! Cof!', sm(2.6, 2.9, v) * (1 - sm(3.8, 4.2, v))));
    camF = () => v < 1.6 ? cam('minhocao', [PD.x - 1.3, .95, PD.z + 2.6], [PD.x + 1.1, .65, PD.z + .2], { fov: 46, ap: .004 }) : cam('minhocao', [PD.x + 4.5, 1.6, PD.z + 5.0], [PD.x + .6, 1.0, PD.z + 1.2], { fov: 50, ap: .0015 }); }
  // ---------- 6) ELE ATRAVESSA O VAPOR (bastão, rastro) — ela inverte: puxa o calor da poça debaixo dele → GELO → ele escorrega e cai de costas ----------
  else if (u < B.cost) { const v = u - B.lunge, sl = B.slip - B.lunge, gd = B.ground - B.lunge, fz = sm(.5, sl, v);
    lp = [PD.x + 1.35, 0, PD.z + .2]; lr = fT(lp, PZ); lP = v < .5 ? { ...STAND, hy: -20, lhip: 1.57, lkn: 1.57, rhip: 0, rkn: 1.57, lsh: 1.0, rsh: 1.1, lel: .3, rel: .25, lean: 7, lhand: 'open', rhand: 'open' } : mixP({ ...STAND, hy: -20, lhip: 1.57, lkn: 1.57, rhip: 0, rkn: 1.57, lsh: 1.0, rsh: 1.1, lel: .3, rel: .25, lean: 7 }, GUARD, sm(gd, gd + 1.0, v));
    lF = { eyes: 'lid', brows: 'angry', mouth: 'line' };
    const run = sm(0, sl, v); gp = [lerp(-.4, PD.x - .1, run), 0, lerp(6.6, PD.z + .6, run)]; gr = fT(gp, lp);
    if (v < sl) { gP = { ...runLite(v), rsh: 1.4, rel: .2, rhand: 'fist' }; gF = { eyes: 'dot', brows: 'angry', mouth: 'o', mouthSize: .5 }; K.baton(Gc, true, true); }
    else if (v < gd) { const q = sm(sl, gd, v); gP = { ...STAND, lean: -10, hy: 4, lsh: -2.4, rsh: -2.2, lel: -.3, rel: -.2, lhip: 1.3, rhip: .8, lkn: .2, rkn: .5, lhand: 'open', rhand: 'open' }; gY = Math.sin(q * PI) * .45; gRoll = -q * PI / 2 * .95; gF = { eyes: 'wide', brows: 'up', mouth: 'o', mouthSize: 1 }; K.baton(Gc, false); K.batonFly(v - sl, [gp[0], 1.0, gp[2]]); }
    else { gP = { ...STAND, lsh: -.4, rsh: .3, lel: .3, rel: .4, lhip: .15, rhip: .05, lkn: .1, rkn: .2, hy: 0 }; gRoll = -PI / 2 * .95; gF = { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .6, hurt: true }; K.batonFly(v - sl, [gp[0], 1.0, gp[2]]); }
    K.freeze(fz, t); K.boil(1 - fz, t); temp = 36 + 2.8 * fz;
    FR.ov.push(() => { const pp = proj(wp('minhocao', [PD.x, .05, PD.z])); UI.heatFlow(ov, pp, proj(L.joint('rtip').toArray()), u, sm(.4, 1.0, v) * (1 - sm(sl, sl + .6, v)), 1, true); UI.frost(ov, pp, fz, 3); UI.frost(ov, [pp[0] + 120, pp[1] + 20], fz * .8, 5); UI.frost(ov, [pp[0] - 140, pp[1] - 10], fz * .7, 7); });
    GO.trail('bast2', K.batonTip(), t, { on: v > sl - .5 && v < sl, w: 30, col: '140,200,255' });
    GO.burst(u, B.ground, new THREE.Vector3(...wp('minhocao', [gp[0], .15, gp[2]])), { s: 1.3, col: '220,240,255' }); impact(u, B.ground, [.7, .9, 1], .1); FR.shake = .07 * decay(u, B.ground, 5);
    if (u > B.ground && u < B.ground + .7) FR.ov.push(() => onoma('PLAFT!', W * .5, H * .32, t - u0 + B.ground, { size: 190, rot: .08, c1: '#ffffff', c2: '#9ad8ff' }));
    if (u > B.slip && u < B.slip + .5) FR.ov.push(() => onoma('CRIC', W * .3, H * .6, t - u0 + B.slip, { size: 90, rot: 0, c1: '#ffffff', c2: '#c8e8ff', dur: .4 }));
    const close = false; if (u > B.ground && u < B.ground + .45) GO.mangaFrame(1, -.04);
    camF = () => close ? (() => { const hp = Gc.joint('head'), o = G.SETS.minhocao.position, hx = hp.x - o.x, hz = hp.z - o.z; cam('minhocao', [hx + .25, .9, hz + 1.7], [hx, .25, hz], { fov: 36, ap: .003 }); })() : v < sl ? cam('minhocao', [-6.4, .6, PD.z + 6.5], [PD.x + .4, .9, PD.z + 1.8], { fov: 50, ap: .002 }) : cam('minhocao', [PD.x + .2, 1.4, PD.z + 6.2], [PD.x + .7, .6, PD.z + .6], { fov: 48, ap: .0015 }); }
  // ---------- 7) O PREÇO: 38,8 °C de novo e exausta; ela monta na bike e vai embora soltando vapor na chuva; ele no chão, no rádio ----------
  else { const v = u - B.cost, lv = B.leave - B.cost, rd = B.radio - B.cost;
    gp = [PD.x - .1, 0, PD.z + .6]; gr = fT(gp, [0, 0, 20]); K.freeze(1 - sm(8, 20, v) * .3, t); K.batonFly(10, [gp[0], 1, gp[2]]);
    if (v < rd) { gP = { ...STAND, lsh: -.4, rsh: .3, lel: .3, rel: .4, lhip: .15, rhip: .05, lkn: .1, rkn: .2 }; gRoll = -PI / 2 * .95; gF = { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .4, hurt: true }; }
    else { gP = { hy: -46.5, lhip: 1.57, rhip: 2.15, lkn: .05, rkn: 1.25, lsh: 1.2, rsh: .6, lel: 1.9, rel: .5, lean: -2, lhand: 'fist' }; gF = { eyes: 'dot', brows: 'angry', mouth: Math.sin(u * 12) > 0 ? 'o' : 'line', mouthSize: .3 }; }
    if (v < lv) { lp = [lerp(PD.x + 1.35, -.9, sm(.5, lv, v)), 0, lerp(PD.z + .2, 7.0, sm(.5, lv, v))]; lr = fT(lp, [-1.0, 0, 7.2]); lP = { ...walkLite(v, .45), lean: 3, tilt: Math.sin(v * 2) * .05 }; lF = { eyes: 'lid', brows: 'sad', mouth: 'o', mouthSize: .3 };
      BIKE.visible = true; BIKE.position.set(...wp('minhocao', [-1.0, 0, 7.2])); BIKE.rotation.set(0, PI / 2 + .4, 1.25 * (1 - sm(lv - 1, lv, v))); BIKE.userData.update(26); }
    else { const z = lerp(7.2, 40, sm(lv, lv + 6, v) ** 1.3); ride('minhocao', [-1.0, 0, z], 0, z * 1.0); lp = null; lF = { eyes: 'lid', brows: 'sad', mouth: 'line' }; }
    temp = 38.8 - 1.6 * sm(lv, lv + 6, v);
    FR.ov.push(() => { const hp = proj(L.joint('head').toArray()); UI.steam(ov, [hp[0], hp[1] + 120], .8, u, .9); });
    if (v > rd) FR.ov.push(() => K.bubble(proj(Gc.joint('head').toArray()), 'Ela é real. Manda o Instituto.', sm(rd, rd + .3, v) * (1 - sm(rd + 3.4, rd + 3.8, v))));
    camF = () => v < lv ? cam('minhocao', [1.4, 1.5, PD.z + 7.8], [-1.6, 1.0, PD.z + 2.6], { fov: 48, ap: .0015 }) : v < rd + 4 ? cam('minhocao', [gp[0] + .5, .85, gp[2] - 2.6], [gp[0] + .9, .6, gp[2] + 6], { fov: 50, ap: .002 }) : cam('minhocao', [lerp(4, 9, sm(rd + 4, d - B.cost, v)), lerp(2, 14, sm(rd + 4, d - B.cost, v)), lerp(-6, -20, sm(rd + 4, d - B.cost, v))], [-1.5, 0, 6], { fov: 50, ap: .0008 }); }
  // ---------- aplica ----------
  if (lp) { putS('minhocao', L, lp, lr).setPose(lP); } L.setFace(lF);
  const Gx = putS('minhocao', Gc, gp, gr); Gx.setPose(gP); Gx.setFace(gF); Gc.g.position.y += gY;
  camF(); Gc.roll = gRoll ? -gRoll : 0;
  if (gRoll) { const cp = camera.position, gw = Gc.g.position; Gc.g.rotation.y = Math.atan2(cp.x - gw.x, cp.z - gw.z); }   // cai de frente pra câmera
  K.update(); FR.ov.push(() => { UI.thermo(ov, W, H, temp, 1); UI.enemyPlate(ov, W, H, 'Gancho', u < B.ground ? 1 : u < B.cost ? .45 : .3, u > B.stop - .5 ? 1 : 0); });
}

function setup(G) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, wp, scene, EXTRA, FR, ov, W, H, canvasTex } = G, V = G.SETS.minhocao;
  const TAU = PI * 2, add = (o) => { scene.add(o); EXTRA.push(o); return o; };
  // detector de bolso (tela com a onda de 7,8 Hz)
  const det = add(group(null)); box(.07, .12, .02, toon(0x1a1a1e), { parent: det }); const dcv = document.createElement('canvas'); dcv.width = 64; dcv.height = 110; const dtx = new THREE.CanvasTexture(dcv); mesh(new THREE.PlaneGeometry(.06, .1), basic(0xffffff, { map: dtx }), { pos: [0, 0, .011], parent: det, shadow: false });
  // lançador de rede (pistola larga) e a rede (malha de cabos com pesos nas pontas)
  const gun = add(group(null)); box(.32, .1, .12, toon(0x2a2a2e), { parent: gun }); cyl(.06, .06, .2, toon(0x3a3a3e), { pos: [.2, 0, 0], rot: [0, 0, PI / 2], parent: gun }, 12); box(.06, .14, .05, toon(0x1a1a1a), { pos: [-.08, -.1, 0], parent: gun });
  const net = add(group(null)); { const pts = []; const n = 8; for (let i = 0; i <= n; i++) { pts.push(new THREE.Vector3(i / n - .5, 0, -.5), new THREE.Vector3(i / n - .5, 0, .5), new THREE.Vector3(-.5, 0, i / n - .5), new THREE.Vector3(.5, 0, i / n - .5)); }
    net.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xd8e8f0 }))); [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]].forEach(([x, z]) => mesh(new THREE.SphereGeometry(.03, 8, 6), toon(0x6a6a6e), { pos: [x, 0, z], parent: net })); }
  // bastão de choque (cabo de borracha + ponta com arco elétrico azul)
  const bat = add(group(null)); cyl(.022, .022, .26, toon(0x1a1a1a), { pos: [0, .13, 0], parent: bat }, 10); cyl(.017, .017, .34, toon(0x3a3a40), { pos: [0, .43, 0], parent: bat }, 10); const tip = mesh(new THREE.SphereGeometry(.03, 10, 8), basic(0x8ac8ff), { pos: [0, .62, 0], parent: bat, shadow: false });
  const batL = new THREE.PointLight(0x6ab0ff, 0, 3, 2); batL.position.set(0, .62, 0); bat.add(batL);
  // bag térmica como escudo (com a marca que derrete)
  const bag = add(group(null)); box(.38, .42, .3, toon(0xd02a2a), { parent: bag, ol: true, olt: .01 }); const lab = canvasTex(256, 256, (g) => { g.fillStyle = '#d02a2a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2d040'; g.beginPath(); g.roundRect(30, 80, 196, 96, 16); g.fill(); g.fillStyle = '#1a1a1e'; g.font = '900 52px RC'; g.textAlign = 'center'; g.fillText('RANGO', 128, 146); });
  [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(.36, .4), basic(0xffffff, { map: lab }), { pos: [0, 0, s * .152], rot: [0, s > 0 ? 0 : PI, 0], parent: bag, shadow: false }));
  const melt = mesh(new THREE.CircleGeometry(.09, 20), toon(0x3a1a0a), { pos: [0, .02, .154], parent: bag, shadow: false });
  // poça: disco de água fervente (bolhas) e o gelo (disco branco-azulado que cresce) + carro do Gancho
  const P0 = V.children.find(o => o.geometry && o.geometry.type === 'CircleGeometry');
  const ice = add(mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshPhongMaterial({ color: 0xd8f0ff, specular: 0xffffff, shininess: 300, transparent: true, opacity: .85 }), { rot: [-PI / 2, 0, 0], shadow: false })); ice.userData.nocollide = true;
  const bubbles = []; for (let i = 0; i < 40; i++) { const b = add(mesh(new THREE.SphereGeometry(.01 + Math.random() * .018, 8, 6), basic(0xe8f4ff, { transparent: true, opacity: .45 }), { shadow: false })); b.userData.o = [Math.random() * TAU, Math.random() * 1.3, Math.random()]; bubbles.push(b); }
  const car = (() => { const c = G.CAR || null; return c; })();
  const blackCar = add(group(null)); let carMade = false;
  let bubbleTxt = [];
  const K = {
    reset: () => { bubbleTxt = []; },
    car: () => { if (!carMade) { const v = VEH.makeVehicle('sedan', 0x141418, 'GNC0H44', { br: true }); blackCar.add(v); for (const s of [-1, 1]) { const hz = mesh(new THREE.SphereGeometry(.05, 8, 6), basic(0xffa020), { pos: [-2.25, .72, s * .7], parent: blackCar, shadow: false }); hz.userData.blink = true; } carMade = true; }
      blackCar.visible = true; blackCar.position.set(...wp('minhocao', [-4.6, 0, -6.5])); blackCar.rotation.y = PI / 2 * -1 + PI; blackCar.rotation.y = -PI / 2 + .25; },
    detector: (Gc, u, on, fog = 0) => { if (!on) { det.visible = false; return; } det.visible = true; scene.updateMatrixWorld(true); const h = Gc.joint('rtip'); det.position.set(h.x, h.y + .05, h.z); det.rotation.set(0, Gc.g.rotation.y, 0);
      const g = dcv.getContext('2d'); g.fillStyle = fog > .3 ? '#8a8e94' : '#05080e'; g.fillRect(0, 0, 64, 110); g.strokeStyle = '#ff4a4a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 4 + i * 2, y = 55 + Math.sin(i * .8 + u * 30) * 18 * (1 - fog); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#ff6a6a'; g.font = '700 12px RC'; g.fillText(fog > .3 ? 'ERRO' : '7,8 Hz', 8, 100); dtx.needsUpdate = true; },
    netgun: (Gc, on) => { gun.visible = on; if (!on) return; scene.updateMatrixWorld(true); const h = Gc.joint('rtip'), ry = Gc.g.rotation.y; gun.position.set(h.x + Math.sin(ry) * .18, h.y - .04, h.z + Math.cos(ry) * .18); gun.rotation.set(0, ry - PI / 2, 0); },
    _netPos: new THREE.Vector3(),
    net: (v, a, b) => { if (v < 0) { net.visible = false; return; } net.visible = true; const q = Math.min(1, v / .5), A = wp('minhocao', a), Bp = wp('minhocao', b); net.position.set(A[0] + (Bp[0] - A[0]) * q, Math.max(.02, A[1] + (Bp[1] - A[1]) * q + Math.sin(q * PI) * .5), A[2] + (Bp[2] - A[2]) * q); const s = .4 + q * 1.4; net.scale.set(s, 1, s); net.rotation.set(q < 1 ? .4 : 0, q * 2, 0); K._netPos.copy(net.position); },
    netPos: () => K._netPos.clone(),
    baton: (Gc, on, live = false) => { bat.visible = on; if (!on) return; scene.updateMatrixWorld(true); const w = Gc.joint('rwr'), tp = Gc.joint('rtip'); bat.position.copy(tp); const dir = tp.clone().sub(w).normalize(); bat.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); tip.material.color.set(live ? 0xbfe4ff : 0x4a6a8a); batL.intensity = live ? 3 + Math.random() * 2 : 0; },
    batonTip: () => { const p = new THREE.Vector3(); tip.getWorldPosition(p); return p; },
    batonFly: (v, at) => { bat.visible = true; const q = Math.min(1, v / 1.2), A = wp('minhocao', at); bat.position.set(A[0] + 2.4 * q, Math.max(.04, A[1] + Math.sin(q * PI) * .6 - q * .95), A[2] + 1.8 * q); bat.rotation.set(PI / 2, q * 9, 0); batL.intensity = 0; },
    bagShield: (L, v) => { bag.visible = true; scene.updateMatrixWorld(true); const a = L.joint('ltip'), b = L.joint('rtip'); bag.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); bag.rotation.set(0, L.g.rotation.y, 0); melt.visible = v > 0; melt.scale.setScalar(Math.min(1, Math.max(.01, v * 2))); },
    bagPos: () => bag.position.clone(),
    boil: (k, t) => { const c = V.position, p = V.children; const pd = G.SETS.minhocao.children; bubbles.forEach((b, i) => { b.visible = k > .05; if (!b.visible) return; const [a, r, ph] = b.userData.o; const q = (t * 2 + ph) % 1; b.position.set(c.x - 3.6 + Math.cos(a) * r, c.y + .03 + q * .12 * k, c.z + 2 + Math.sin(a) * r * .6); b.scale.setScalar(.5 + q); }); },
    freeze: (k, t) => { ice.visible = k > .01; ice.position.set(...wp('minhocao', [-3.6, .02, 2])); ice.scale.set(Math.max(.01, k) * 1.3, Math.max(.01, k) * .8, 1); },
    bubble: (p, txt, a) => { if (a <= .01) return; ov.save(); ov.globalAlpha = a; ov.font = '800 44px RC'; const w = ov.measureText(txt).width + 60; p = [Math.min(W - w / 2 - 30, Math.max(w / 2 + 30, p[0])), Math.max(260, p[1])]; ov.fillStyle = '#fff'; ov.beginPath(); ov.roundRect(p[0] - w / 2, p[1] - 220, w, 90, 40); ov.fill(); ov.beginPath(); ov.moveTo(p[0] - 10, p[1] - 132); ov.lineTo(p[0] + 10, p[1] - 100); ov.lineTo(p[0] + 24, p[1] - 132); ov.fill(); ov.fillStyle = '#1a1a1a'; ov.textAlign = 'center'; ov.fillText(txt, p[0], p[1] - 160); ov.restore(); },
    update: () => {},
  };
  return K;
}
