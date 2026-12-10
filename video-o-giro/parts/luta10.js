// A LUTA DO EP. 2 — Lungotevere à noite, na beira da passarela flutuante. O Touro é forte demais pra soco;
// o Enzo sente o ritmo da passarela e pula NO COMPASSO dela (ressonância) até o Touro perder o equilíbrio;
// no pico, a respiração quadrada + a Onda: o pé desce no instante certo e o Touro voa pro Tibre.
// Padrão de golpes visíveis: antecipação longa, rastro, congelamento de 4 quadros, clarão + anel no ponto, close de mangá.
// Física: a passarela tem frequência natural ~1,4 Hz; cada pulo no compasso soma amplitude (como empurrar um balanço).
export const BEAT = { est: 0, crack: 3.0, wind1: 5.0, hit1: 6.4, hit2: 8.6, back: 10.6, retreat: 11.2, rope: 13.8, rhythm: 16.4, miss: 21.6, crouch: 27.4, key: 29.4, splash: 31.25, flee: 32.2, calm: 36.0 };
export const HAMON_AT = BEAT.key;   // o ÚNICO momento do som do Hamon no episódio
const FD = 1.4;                       // frequência natural da passarela (Hz)
let K = null;
export function luta({ u: u0, t, d }, ctx) {
  const { G, P, T, L, GO, putL, LG } = ctx, { THREE, PI, FR, W, H, ov, camera, cam, proj, clamp, lerp, ease, sm, onoma, impact, decay, zoomPunch, wp, mesh, toon, basic, box, scene, EXTRA } = G;
  const { STAND, GUARD, DUCK, PUNCH, BREATH, mixP, seq, breathSquare, ondaArms, walkLite, runLite } = P;
  const TAU = PI * 2, B = BEAT, fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]), easeOut = (x) => 1 - (1 - x) ** 3;
  if (!K) K = setup(G, L);
  const HITS = [B.hit1, B.hit2, B.key];
  const u = GO.hitstop(u0, HITS);   // congela 4 quadros em cada contato e recupera rápido
  LG(t);
  // ---------- passarela: pulsos dos passos do Touro → ressonância com os pulos do Enzo → pico no golpe → amortece ----------
  const stepPulse = (u > B.retreat && u < B.rope) ? .05 * Math.abs(Math.sin((u - B.retreat) * PI * 1.6)) : 0;
  const grow = u < B.rhythm ? 0 : u < B.key ? .03 + .30 * (1 - Math.exp(-(u - B.rhythm) * .28)) / (1 - Math.exp(-(B.key - B.rhythm) * .28)) : .55 * Math.exp(-(u - B.key) * .35);
  L.deck.amp = Math.max(stepPulse, grow); L.deck.ph = u < B.rhythm ? (u - B.retreat) * PI * 1.6 : (u - B.rhythm) * TAU * FD + PI / 2; L.updateDeck(t);
  const deckPh = Math.sin(L.deck.ph);   // +1 = pico (a passarela no alto)
  const E = T.enzo, To = T.touro, Gd = T.grandao, M = T.magrelo; Gd.prop = { kind: 'taco', hand: 'r', ang: -.3 };
  let ep, tp, gp, mp, eP, tP, gP, mP, eF = { eyes: 'lid', brows: 'angry', mouth: 'line' }, tF = { eyes: 'dot', brows: 'angry', mouth: 'line' }, gF = { eyes: 'dot', brows: 'oneup', mouth: 'smile' }, mF = { eyes: 'dot', brows: 'oneup', mouth: 'smile' }, camF, tY = 0, eY = 0;
  FR.contact = null; K.smash(u - B.hit1);
  // poses do Touro e do Enzo
  const CRACK = (v) => ({ ...STAND, lsh: .9, rsh: .9, lel: 1.55, rel: 1.55, lhand: 'fist', rhand: 'fist', tilt: Math.sin(v * 8) * .03 });
  const WIND_T = { ...STAND, rsh: -1.1, rel: 1.9, lsh: .9, lel: 1.5, lean: -4, lhip: .35, rhip: -.3, lkn: .35, rkn: .45, rhand: 'fist', lhand: 'fist', hy: -3 };
  const PUNCH_T = { ...STAND, rsh: 1.6, rel: .05, lsh: .2, lel: 1.7, lean: 8, lhip: .6, rhip: -.5, lkn: .45, rkn: .2, rhand: 'fist', lhand: 'fist', hy: -5 };
  const SMUG = { ...STAND, lsh: .25, rsh: .25, lel: .3, rel: .3 };
  const BACK_A = { ...STAND, rsh: -.4, rel: 1.2, lean: -3, rhand: 'fist', hy: -2 }, BACK_B = { ...STAND, rsh: 1.7, rel: .1, lean: 4, rhand: 'fist', hy: -3, lhip: .3, lkn: .3 };
  const STUMBLE = (v, k) => ({ ...STAND, lean: Math.sin(v * TAU * FD) * 7 * k, tilt: Math.sin(v * TAU * FD + .6) * .22 * k, lsh: 1.8 + Math.sin(v * 9) * .9 * k, rsh: 1.6 - Math.sin(v * 9) * .9 * k, lel: .3, rel: .3, hy: -3 * k, lhip: .3 * k, rhip: -.2 * k, lkn: .4 * k, rkn: .5 * k, lhand: 'open', rhand: 'open' });
  const FLY = { lean: -10, hy: 2, lsh: -2.6, rsh: -2.3, lel: -.2, rel: -.3, lhip: 1.0, rhip: .6, lkn: .9, rkn: 1.1, tilt: -.5, lhand: 'open', rhand: 'open' };
  const SWIM = (v) => ({ ...STAND, lsh: 1.6 + Math.sin(v * 5) * .5, rsh: 1.6 - Math.sin(v * 5) * .5, lel: .5, rel: .5, hy: 0 });
  const SHAKE = (v) => ({ ...STAND, rsh: .6 + Math.sin(v * 34) * .35, rel: 1.3, rhand: 'open', lsh: .5, lel: 1.4, hy: -1.5 });
  const LEANB = { ...STAND, lean: -8, hy: -2.5, lsh: -.5, rsh: -.7, lel: .3, rel: .3, lhip: .2, lkn: .3, rkn: .5 };
  const BOUNCE = (k) => ({ ...STAND, hy: -6 * k, lhip: .45 * k, rhip: .45 * k, lkn: .95 * k, rkn: .95 * k, lsh: -.35 * k, rsh: -.35 * k, lel: .5, rel: .5 });
  const CROUCH = { ...STAND, hy: -13, lhip: 1.0, rhip: .95, lkn: 1.8, rkn: 1.75, lean: 3, lsh: -.8, rsh: -.8, lel: .3, rel: .3 };
  const AIR = { ...STAND, hy: 2, lhip: .9, rhip: .7, lkn: 1.5, rkn: 1.2, lsh: -1.2, rsh: -1.1, lel: .4, rel: .4 };
  const LAND = { ...STAND, hy: -9, lhip: .8, rhip: .5, lkn: 1.4, rkn: 1.0, lean: 2, lsh: .9, rsh: -.6, lel: 1.2, rel: .4, rhand: 'fist', lhand: 'fist' };
  const ROPE = { ...STAND, rsh: 1.15, rel: .35, rhand: 'open', lsh: .2, lel: .3 };

  // posições fixas
  const T0 = [-6.2, 0, -2.8], T1 = [-2.75, 0, -.25], CR = K.cratePos;   // o Touro chega da feira até a entrada da passarela
  const E0 = [-1.55, 0, .25];
  gp = [-3.1, 0, -1.7]; mp = [-3.9, 0, -.9]; gP = { ...STAND, rsh: .4, rel: .8 }; mP = { ...STAND, lsh: .2, rsh: -.1, lel: 1.4, rel: .3 };

  // ---------- 0) chegada: a feira à noite; o Touro abre caminho até a passarela ----------
  if (u < B.crack) { const k = ease(sm(.2, B.crack - .2, u)); tp = [lerp(T0[0], T1[0], k), 0, lerp(T0[2], T1[2], k)]; tP = k < .98 ? walkLite(u, .6) : SMUG; ep = E0; eP = STAND; eF = { eyes: 'dot', brows: 'up', mouth: 'o', mouthSize: .3 };
    gp = [lerp(-7.4, -3.1, k), 0, lerp(-3.6, -1.7, k)]; mp = [lerp(-8.0, -3.9, k), 0, lerp(-2.4, -.9, k)]; gP = k < .98 ? walkLite(u + .3, .7) : gP; mP = k < .98 ? walkLite(u + .6, .7) : mP;
    camF = () => cam('lungo', [lerp(3.5, 1.6, ease(u / B.crack)), lerp(4.2, 3.0, ease(u / B.crack)), 8.6], [-2.8, .9, -.6], { fov: 46, ap: .0012 }); }
  // ---------- 1) intimidação: estala os dedos ("CREC"); o Enzo respira (quadrado) ----------
  else if (u < B.wind1) { const v = u - B.crack; tp = T1; tP = CRACK(v); ep = E0; eP = mixP(STAND, BREATH, .5 - .5 * Math.cos(v * 2.4)); eF = { eyes: v > .9 ? 'lid' : 'dot', brows: 'neutral', mouth: 'line' }; tF = { eyes: 'dot', brows: 'angry', mouth: 'smile' };
    const two = v < 1.0; camF = () => two ? cam('lungo', [T1[0] + .9, 1.75, T1[2] + 1.3], [T1[0] + .1, 1.55, T1[2]], { fov: 30, ap: .004 }) : cam('lungo', [E0[0] - .7, 1.5, E0[2] + 1.05], [E0[0], 1.48, E0[2]], { fov: 30, ap: .004 });
    if (v < 1.0 && (v % .45) < .2) FR.ov.push(() => onoma('CREC', W * .7, H * .35, t - u + B.crack + Math.floor(v / .45) * .45, { size: 80, rot: .15, c1: '#ffffff', c2: '#c8c8c8', dur: .25 }));
    if (v > 1.0) breathSquare(E, clamp((v - 1.0) * 3, 0, 4), 1); }
  // ---------- 2) PRIMEIRO SOCO: preparo longo → o Enzo abaixa → o punho passa por cima e ESTOURA a caixa de laranjas ----------
  else if (u < B.hit2 - 1.0) { const v = u - B.wind1, hv = B.hit1 - B.wind1;   // hv = 1.4
    const lunge = sm(hv - .35, hv, v); tp = [T1[0] + lunge * .55, 0, T1[2]]; tP = v < hv - .3 ? mixP(SMUG, WIND_T, ease(sm(0, .7, v))) : v < hv + .45 ? mixP(WIND_T, PUNCH_T, ease(sm(hv - .3, hv, v))) : mixP(PUNCH_T, SMUG, sm(hv + .45, hv + 1.1, v));
    ep = [E0[0] + sm(hv - .3, hv - .05, v) * .05, 0, E0[2]]; eP = v < hv - .35 ? GUARD : v < hv + .6 ? mixP(GUARD, { ...DUCK, hy: -14, lean: 6 }, ease(sm(hv - .35, hv - .12, v))) : mixP({ ...DUCK, hy: -14, lean: 6 }, GUARD, sm(hv + .6, hv + 1.2, v)); eF = { eyes: v > hv - .3 && v < hv + .3 ? 'wide' : 'lid', brows: 'angry', mouth: 'o', mouthSize: .4 };
    tF = { eyes: 'dot', brows: 'angry', mouth: v > hv - .3 ? 'o' : 'line', mouthSize: .7 };
    if (v > hv - .4 && v < hv + .5) FR.contact = ['enzo', 'touro'];
    const close = v > hv && v < hv + .42;
    camF = () => close ? (cam('lungo', [CR[0] + .3, 1.45, CR[2] + 1.15], [CR[0] - .15, 1.25, CR[2]], { fov: 28, ap: .004 }), zoomPunch(.08 * decay(v, hv, 6))) : cam('lungo', [-1.95, 1.35, 4.1], [-1.95, 1.1, 0], { fov: 44, ap: .0014 });
    GO.trail('punho1', To.joint('rtip'), t, { on: v > hv - .32 && v < hv + .05, w: 40 });
    if (close) { GO.mangaFrame(1, -.03); GO.speed(0, .8, 3); }
    GO.burst(u, B.hit1, new THREE.Vector3(...wp('lungo', [CR[0] - .25, 1.22, CR[2]])), { s: 1.2 }); impact(u, B.hit1, [1, .6, .2], .1); FR.shake = .06 * decay(u, B.hit1, 5);
    if (u > B.hit1 && u < B.hit1 + .7) FR.ov.push(() => onoma('CRACK!', W * .62, H * .3, t - u0 + B.hit1, { size: 200, rot: -.1, c1: '#fff27a', c2: '#ff8a1e' })); }
  // ---------- 3) o Enzo acerta a barriga: "TOC". Congela… e o Touro nem se mexe. A mão dói. ----------
  else if (u < B.back) { const v = u - (B.hit2 - 1.0), hv = 1.0;
    tp = [T1[0] + .55, 0, T1[2]]; tP = SMUG; tF = { eyes: 'dot', brows: v > hv + .2 ? 'oneup' : 'angry', mouth: v > hv + .2 ? 'smile' : 'line' };
    const step = sm(hv - .45, hv - .05, v); ep = [lerp(E0[0], -1.72, step), 0, lerp(E0[2], .05, step)]; eP = v < hv - .45 ? GUARD : v < hv + .35 ? mixP(GUARD, PUNCH, ease(sm(hv - .45, hv, v))) : SHAKE(v); eF = v < hv + .35 ? { eyes: 'lid', brows: 'angry', mouth: 'line' } : { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .8 };
    if (v > hv - .5) FR.contact = ['enzo', 'touro'];
    const close = v > hv && v < hv + .4;
    camF = () => close ? (cam('lungo', [-1.95, 1.3, 1.25], [-2.05, 1.12, -.1], { fov: 30, ap: .004 }), zoomPunch(.06 * decay(v, hv, 6))) : cam('lungo', [-1.9, 1.35, 4.0], [-2.0, 1.1, 0], { fov: 44, ap: .0014 });
    GO.trail('punhoE', E.joint('rtip'), t, { on: v > hv - .3 && v < hv + .03, w: 30, col: '255,220,140' });
    if (close) GO.mangaFrame(1, .03);
    GO.burst(u, B.hit2, E.joint('rtip').clone(), { s: .7, col: '230,230,230' }); FR.shake = .025 * decay(u, B.hit2, 7);
    if (u > B.hit2 && u < B.hit2 + .6) FR.ov.push(() => onoma('TOC', W * .45, H * .36, t - u0 + B.hit2, { size: 130, rot: .05, c1: '#ffffff', c2: '#9a9a9a', dur: .5 }));
    if (v > hv + .45) FR.ov.push(() => { const hp = proj(E.joint('rtip').toArray()); ov.save(); ov.strokeStyle = '#ff6a4a'; ov.lineWidth = 6; for (let i = 0; i < 3; i++) { ov.beginPath(); ov.arc(hp[0], hp[1], 30 + i * 18, -2.2 + i * .2, -1.1 + i * .2); ov.stroke(); } ov.fillStyle = '#fff'; ov.font = '900 54px RC'; ov.textAlign = 'center'; ov.fillText('AI AI AI', hp[0], hp[1] - 110); ov.restore(); }); }
  // ---------- 4) o tapa de costas (rastro) → o Enzo se joga pra trás e recua pela passarela; o Touro vem atrás, a madeira pulsa a cada passo ----------
  else if (u < B.rope) { const v = u - B.back;
    const back = sm(.6, 3.0, v); ep = [lerp(-1.72, 4.8, ease(back)), 0, lerp(.05, -.05, back)]; tp = [lerp(T1[0] + .55, 1.9, ease(sm(1.0, 3.2, v))), 0, lerp(T1[2], 0, sm(1.0, 3.2, v))];
    tP = v < .6 ? mixP(BACK_A, BACK_B, ease(sm(0, .35, v))) : walkLite(v, .55); eP = v < .6 ? LEANB : v < 3.0 ? walkLite(-v, 1.0) : GUARD; eF = { eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .5 };
    if (v < .6) FR.contact = ['enzo', 'touro'];
    GO.trail('costas', To.joint('rtip'), t, { on: v < .4, w: 36 });
    if (v > .1 && v < .45) FR.ov.push(() => onoma('FUUN!', W * .5, H * .3, t - u0 + B.back + .1, { size: 100, rot: -.12, c1: '#ffffff', c2: '#c8c8c8', dur: .35 }));
    if (stepPulse > .02 && Math.sin((u - B.retreat) * PI * 1.6) > .95) FR.ov.push(() => onoma('TÓM', W * .3, H * .62, t, { size: 70, rot: 0, c1: '#ffffff', c2: '#b08a5a', dur: .2 }));
    camF = () => cam('lungo', [-4.6, 1.7, 2.9], [lerp(-1.5, 2.2, sm(.6, 3.0, v)), 1.05, -.1], { fov: 50, ap: .0014 }); }
  // ---------- 5) a dica: a mão na corda sente o balanço; anéis dourados nos pés; ele entende ----------
  else if (u < B.rhythm) { const v = u - B.rope; ep = [4.8, 0, .55]; tp = [1.9, 0, 0]; tP = mixP(walkLite(v, .3), SMUG, .7); tF = { eyes: 'dot', brows: 'angry', mouth: 'smile' };
    eP = ROPE; eF = { eyes: v < 1.4 ? 'wide' : 'lid', brows: v < 1.4 ? 'up' : 'oneup', mouth: v < 1.4 ? 'o' : 'smile', mouthSize: .3 };
    L.deck.amp = Math.max(L.deck.amp, .04); L.deck.ph = v * TAU * FD; L.updateDeck(t);
    camF = () => v < 1.5 ? cam('lungo', [5.6, 1.4, 1.9], [4.8, 1.25, .5], { fov: 34, ap: .004 }) : cam('lungo', [4.6, .35, 2.2], [4.8, .2, .3], { fov: 40, ap: .006 });
    FR.ov.push(() => { const fp = proj(E.joint('lfoot').toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const ph = (v * FD + i / 4) % 1; ov.strokeStyle = `rgba(255,205,90,${(1 - ph) * .75})`; ov.lineWidth = 6; ov.beginPath(); ov.ellipse(fp[0], fp[1], 50 + ph * 380, (50 + ph * 380) * .28, 0, 0, TAU); ov.stroke(); }
      ov.globalCompositeOperation = 'source-over'; ov.fillStyle = '#ffe6a0'; ov.font = '900 50px RC'; ov.textAlign = 'center'; ov.globalAlpha = sm(.6, 1.0, v); ov.fillText('~1,4 Hz', fp[0], fp[1] - 420); ov.restore(); }); }
  // ---------- 6) O RITMO: pula no compasso da passarela; a amplitude cresce; o Touro se desequilibra e erra um soco ----------
  else if (u < B.crouch) { const v = u - B.rhythm, cyc = (v * FD) % 1, k = .5 - .5 * Math.cos(cyc * TAU);
    ep = [4.8, 0, -.05]; eP = BOUNCE(k); eF = { eyes: 'lid', brows: 'oneup', mouth: 'smile' }; eY = Math.max(0, Math.sin(cyc * TAU - PI / 2) * .12);
    const wob = sm(1.5, 6, v); tp = [1.9, 0, 0]; tP = (u > B.miss - .5 && u < B.miss + .5) ? (u < B.miss ? WIND_T : PUNCH_T) : STUMBLE(v, .3 + .7 * wob); tF = { eyes: wob > .5 ? 'wide' : 'dot', brows: wob > .5 ? 'sad' : 'angry', mouth: 'o', mouthSize: .3 + .5 * wob };
    gp = [-1.1, 0, -1.4]; mp = [-1.4, 0, -.8]; gP = { ...STAND, rsh: .4, rel: .8, lsh: .6 * wob, lel: 1.2 * wob }; mP = { ...STAND, lsh: 1.2 * wob, lel: 1.8 * wob, rsh: 1.2 * wob, rel: 1.8 * wob }; gF = { eyes: 'dot', brows: 'sad', mouth: 'o', mouthSize: .4 }; mF = { eyes: 'dot', brows: 'sad', mouth: 'o', mouthSize: .5 };
    GO.trail('erra', To.joint('rtip'), t, { on: u > B.miss - .2 && u < B.miss + .1, w: 36 });
    if (u > B.miss && u < B.miss + .4) FR.ov.push(() => onoma('FUUN!', W * .42, H * .3, t - u0 + B.miss, { size: 100, rot: .12, c1: '#ffffff', c2: '#c8c8c8', dur: .35 }));
    const ct = Math.floor(v * FD) % 2; FR.ov.push(() => { const hp = proj(E.joint('head').toArray()); ov.save(); ov.fillStyle = '#ffe6a0'; ov.font = '900 64px RC'; ov.textAlign = 'center'; ov.globalAlpha = 1 - cyc; ov.fillText(ct ? 'dois…' : 'um…', hp[0], hp[1] - 150); ov.restore(); });
    K.meter(L.deck.amp / .55);
    camF = () => v < 5.5 ? cam('lungo', [7.6, 1.65, 3.1], [3.3, 1.0, -.2], { fov: 50, ap: .0014 }) : cam('lungo', [-.9, 1.0, 2.4], [3.2, 1.1, -.1], { fov: 50, ap: .0014 }); }
  // ---------- 7) O MOMENTO: agacha, respira (quadrado), a Onda acende; o pé desce NO PICO → a onda dourada corre pelas tábuas ----------
  else if (u < B.splash) { const v = u - B.crouch, kv = B.key - B.crouch;   // kv = 2.0
    ep = [4.8, 0, -.05]; tp = [1.9, 0, 0];
    const air = v > kv - .55 && v < kv;
    eP = v < kv - .55 ? CROUCH : air ? AIR : mixP(LAND, GUARD, sm(kv + .6, kv + 1.6, v)); eY = air ? Math.sin(sm(kv - .55, kv, v) * PI) * .55 : 0; eF = { eyes: v < kv - .7 ? 'closed' : 'lid', lid: .3, brows: 'angry', mouth: v > kv - .05 && v < kv + .4 ? 'o' : 'line', mouthSize: .6 };
    if (v < kv - .2) breathSquare(E, clamp(v * 2.6, 0, 4), 1); ondaArms(E, sm(kv - 1.0, kv - .2, v) * (1 - sm(kv + 1.0, kv + 1.8, v)), t);
    // o Touro: desequilibrado → lançado no pico, por cima do guarda-corpo (lado de trás), pro rio
    const fl = sm(kv, kv + (B.splash - B.key), v); tP = v < kv ? STUMBLE(v + 10, 1) : FLY; tF = v < kv ? { eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .9 } : { eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: 1.0 };
    if (v >= kv) { tp = [lerp(1.9, 2.4, fl), 0, lerp(0, -3.4, easeOut(fl))]; tY = Math.sin(fl * PI) * 2.2 - fl * fl * 1.3; }
    if (v > kv) K.wave(v - kv);
    const close = u > B.key && u < B.key + .55;
    camF = () => { if (v < kv - .6) cam('lungo', [3.9, 1.1, 1.55], [4.8, .95, -.05], { fov: 36, ap: .004 });
      else if (v < kv) cam('lungo', [7.6, 1.2, 3.1], [3.3, 1.2, -.2], { fov: 50, ap: .0014 });
      else if (close) { const hp = To.joint('head'); camera.position.set(hp.x + .4, hp.y + .1, hp.z + 1.5); camera.lookAt(hp.x, hp.y, hp.z); camera.fov = 30; camera.updateProjectionMatrix(); zoomPunch(.1 * decay(u, B.key, 5)); }
      else cam('lungo', [3.0, 2.2, 6.4], [2.4, .6, -1.8], { fov: 50, ap: .0014 }); };
    if (close) { GO.mangaFrame(1, -.04); GO.speed(-PI / 2, 1, 7); }
    GO.burst(u, B.key, new THREE.Vector3(...wp('lungo', [4.8, L.deckY(4.8) + .05, -.05])), { s: 1.4, col: '255,215,110' }); impact(u, B.key, [1, .82, .3], .12); FR.shake = .08 * decay(u, B.key, 4);
    if (u > B.key && u < B.key + 1.0) FR.ov.push(() => onoma('BWOOOM!', W * .5, H * .24, t - u0 + B.key, { size: 210, rot: -.08, c1: '#fff27a', c2: '#ff8a1e', dur: 1.0 }));
    K.meter(Math.min(1, L.deck.amp / .55)); }
  // ---------- 8) SPLASH no Tibre; o Grandão e o Magrelo se olham e fogem pela rampa; o Touro boia, bufando ----------
  else { const v = u - B.splash; ep = [4.8, 0, -.05]; eP = v < 3 ? mixP(GUARD, STAND, sm(0, 2, v)) : mixP({ ...STAND, lsh: .15, rsh: .15 }, BREATH, .5 - .5 * Math.cos(v * 1.6)); eF = { eyes: 'lid', brows: 'neutral', mouth: v > 3 ? 'smile' : 'line' };
    tp = [2.4, 0, -3.4]; tY = -1.3 - .95 + Math.sin(v * 2.2) * .05 + .25 * sm(0, 1.2, v) * (1 - sm(1.2, 2.5, v)); tP = SWIM(v); tF = { eyes: v < 1.5 ? 'closed' : 'dot', brows: 'angry', mouth: 'o', mouthSize: .6 };
    K.splash(v, new THREE.Vector3(...wp('lungo', [2.4, -1.28, -3.4])));
    const run = sm(B.flee - B.splash + .9, B.flee - B.splash + 3.6, v);
    gp = [lerp(-1.1, -9.5, run), 0, lerp(-1.4, -6, run)]; mp = [lerp(-1.4, -9.8, run), 0, lerp(-.8, -5.2, run)]; gP = run > 0 ? runLite(v) : { ...STAND, rsh: .4, rel: .8 }; mP = run > 0 ? runLite(v + .4) : STAND;
    gF = mF = { eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .6 };
    if (v < .9) FR.ov.push(() => onoma('SPLASH!', W * .5, H * .4, t - u0 + B.splash, { size: 200, rot: .06, c1: '#ffffff', c2: '#5ab0e0', dur: .9 }));
    if (v > .9 && v < 1.7) FR.ov.push(() => { [[gp, 'gd'], [mp, 'mg']].forEach(([p, k]) => { const hp = proj((k === 'gd' ? Gd : M).joint('head').toArray()); ov.save(); ov.fillStyle = '#9fd0ff'; ov.beginPath(); ov.ellipse(hp[0] + 40, hp[1] - 20, 9, 16, 0, 0, TAU); ov.fill(); ov.restore(); }); });
    if (v > 4.0) K.orange(v - 4.0, To);
    camF = () => v < .9 ? cam('lungo', [3.0, 2.2, 6.4], [2.4, -.6, -2.6], { fov: 50, ap: .0014 }) : v < 3.8 ? cam('lungo', [-.2, 1.6, 3.8], [-2.8, 1.1, -1.2], { fov: 46, ap: .0014 }) : cam('lungo', [lerp(7.5, 8.8, sm(3.8, d - B.splash, v)), 1.6, 5.8], [3.2, .4, -1.4], { fov: 48, ap: .0012 }); }
  // ---------- aplica ----------
  const Ex = putL(E, ep, fT(ep, tp)); Ex.setPose(eP); Ex.setFace(eF); E.g.position.y += eY;
  const Tx = putL(To, tp, fT(tp, ep)); Tx.setPose(tP); Tx.setFace(tF); To.g.position.y += tY;
  const Gx = putL(Gd, gp, fT(gp, ep)); Gx.setPose(gP); Gx.setFace(gF); const Mx = putL(M, mp, fT(mp, ep)); Mx.setPose(mP); Mx.setFace(mF);
  if (u > B.flee + 3.4) { Gd.g.visible = false; M.g.visible = false; }
  camF(); K.update(u);
}

function setup(G, L) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, wp, scene, EXTRA, FR, ov, W, H, proj } = G, R = Math.random;
  // pilha de caixas vazias + a caixa de laranjas por cima (altura do punho), atrás do Enzo
  const cratePos = [-1.05, 0, -.3];
  const stack = group(scene, wp('lungo', cratePos)); [0, .34].forEach(y => box(.62, .32, .42, toon(0x9a7048), { pos: [0, y + .16, 0], parent: stack, ol: true, olt: .004 }));
  const top = group(stack, [0, .68, 0]); box(.62, .32, .42, toon(0xb08050), { pos: [0, .16, 0], parent: top, ol: true, olt: .004 });
  const oranges = []; for (let i = 0; i < 12; i++) { const o = mesh(new THREE.SphereGeometry(.06, 10, 8), toon(0xf08a20), { parent: stack }); o.userData.h = new THREE.Vector3(-.22 + (i % 4) * .15, 1.06, -.12 + Math.floor(i / 4) * .12); o.userData.v = new THREE.Vector3((R() - .2) * 3.2, 1.6 + R() * 2.4, (R() - .5) * 2.4); oranges.push(o); }
  const splinters = []; for (let i = 0; i < 16; i++) { const s = box(.18 + R() * .2, .03, .05, toon(0xb08050), { parent: stack }); s.userData.v = new THREE.Vector3((R() - .1) * 3, 1 + R() * 2.5, (R() - .5) * 2.5); s.userData.r = new THREE.Vector3(R() * 12, R() * 12, R() * 12); splinters.push(s); }
  stack.visible = false; EXTRA.push(stack);
  // spray da água + anéis
  const drops = []; for (let i = 0; i < 70; i++) { const m = mesh(new THREE.SphereGeometry(.035 + R() * .04, 6, 5), basic(0xd8f0ff, { transparent: true, opacity: .85 }), { shadow: false }); scene.add(m); EXTRA.push(m); const a = R() * PI * 2, sp = 1 + R() * 3.4; m.userData.v = new THREE.Vector3(Math.cos(a) * sp * .5, 3 + R() * 4.5, Math.sin(a) * sp * .5); drops.push(m); }
  const rings = [0, 1, 2].map(() => { const m = mesh(new THREE.RingGeometry(.9, 1, 40), basic(0xe8f8ff, { transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }), { rot: [-PI / 2, 0, 0], shadow: false }); scene.add(m); EXTRA.push(m); return m; });
  const orange = mesh(new THREE.SphereGeometry(.07, 10, 8), toon(0xf08a20), {}); scene.add(orange); EXTRA.push(orange);
  // medidor de amplitude (canto da tela)
  let meterV = -1;
  return {
    cratePos,
    smash: (v) => { stack.visible = true; const t0 = 0; top.visible = v < 0; oranges.forEach(o => { if (v < 0) { o.position.copy(o.userData.h); return; } const tt = Math.min(v, 1.6); o.position.set(o.userData.h.x + o.userData.v.x * tt, Math.max(.06, o.userData.h.y + o.userData.v.y * tt - 4.9 * tt * tt), o.userData.h.z + o.userData.v.z * tt); });
      splinters.forEach(s => { s.visible = v >= 0 && v < 1.4; if (!s.visible) return; const tt = v; s.position.set(s.userData.v.x * tt, Math.max(.02, .84 + s.userData.v.y * tt - 4.9 * tt * tt), s.userData.v.z * tt); s.rotation.set(s.userData.r.x * tt, s.userData.r.y * tt, s.userData.r.z * tt); }); },
    wave: (v) => { if (v > 1.2) return; FR.ov.push(() => { ov.save(); ov.globalCompositeOperation = 'lighter'; const xs = 4.8 - (4.8 - 1.9) * Math.min(1, v / .35);
        for (let i = 0; i <= 24; i++) { const x = 4.8 - (4.8 - xs) * i / 24, p = proj(wp('lungo', [x, L.deckY(x) + .03, 0])), a = (1 - v / 1.2) * (.4 + .6 * i / 24); ov.fillStyle = `rgba(255,${190 + i * 2},80,${a})`; ov.beginPath(); ov.ellipse(p[0], p[1], 46, 16, 0, 0, PI * 2); ov.fill(); }
        ov.restore(); }); },
    splash: (v, at) => { drops.forEach(m => { m.visible = v < 1.6; if (!m.visible) return; const tt = v; m.position.set(at.x + m.userData.v.x * tt, Math.max(at.y, at.y + m.userData.v.y * tt - 4.9 * tt * tt), at.z + m.userData.v.z * tt); m.material.opacity = .85 * (1 - v / 1.6); });
      rings.forEach((m, i) => { const q = v - i * .35; m.visible = q > 0 && q < 3; if (!m.visible) return; m.position.set(at.x, at.y + .01, at.z); m.scale.setScalar(.4 + q * 1.4); m.material.opacity = .7 * (1 - q / 3); }); },
    orange: (v, To) => { orange.visible = true; const h = To.joint('head'); orange.position.set(h.x, Math.max(h.y + .12, -1.3 + .06), h.z); },
    meter: (a) => { meterV = a; },
    update: (u) => { if (meterV >= 0) { const a = meterV; FR.ov.push(() => { ov.save(); const x = W - 150, y = H * .2, h = 520; ov.fillStyle = 'rgba(10,10,20,.55)'; ov.beginPath(); ov.roundRect(x - 20, y - 70, 110, h + 110, 18); ov.fill();
        ov.fillStyle = '#fff'; ov.font = '900 26px RC'; ov.textAlign = 'center'; ov.fillText('BALANÇO', x + 35, y - 30); const n = 14; for (let i = 0; i < n; i++) { const on = i / n < a; ov.fillStyle = on ? (i > n * .75 ? '#ff6a3a' : i > n * .45 ? '#ffd24a' : '#7ad06a') : 'rgba(255,255,255,.15)'; ov.fillRect(x, y + h - (i + 1) * (h / n) + 4, 70, h / n - 8); }
        ov.fillStyle = '#ffd24a'; ov.font = '900 30px RC'; ov.fillText(`${Math.round(a * 55)} cm`, x + 35, y + h + 30); ov.restore(); }); } meterV = -1; },
  };
}
