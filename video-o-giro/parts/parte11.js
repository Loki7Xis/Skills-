// ACOPLADOS · A Brasa · Episódio 1 — "O calor tem que ir pra algum lugar". São Paulo à noite, com garoa.
// Personagens no estilo toon2d (aprovado), cenários de SP (sp_*.js), FLUXO/varredura/termômetro/poder (acoplados_ui.js),
// golpes visíveis (golpe.js) e a luta no Minhocão (luta11.js).
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, EXTRA, SH, scene, camera, renderer, ov, mesh, group, toon, basic, show, cam, wp, proj,
  clamp, lerp, ease, sm, cyl, box, canvasTex, onoma, impact, decay, zoomPunch } = G;
const P = await import('./parte90.js');
for (const k in SH) delete SH[k];
const { T, RM, STAND, BREATH, GUARD, DUCK, mixP, seq, breath, walkLite, runLite, setLight, makeToon } = P;
const V = await import('./veicoli.js');
const SPc = (await import('./sp_comum.js')).spCommon(G);
const LB = (await import('./sp_liberdade.js')).buildLiberdade(G, SPc, V);
const { buildMinhocao, buildInstituto, buildQuarto } = await import('./sp_minhocao.js');
const MH = buildMinhocao(G, SPc, V), IV = buildInstituto(G), QT = buildQuarto(G, SPc);
const AE = (await import('./sp_aereo.js')).buildAereo(G, SPc);
const UI = await import('./acoplados_ui.js');
const GO = (await import('./golpe.js')).makeGolpe(G);
const TAU = PI * 2, easeOut = (x) => 1 - (1 - x) ** 3;
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s])), POST = (id) => TLS[id]?.post || 0, SPEECH = (id) => TLS[id].dur - POST(id);
const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ---------------- personagens (criados pra série) ----------------
const mk = (k, o) => { T[k] = makeToon({ slim: true, ...o }); scene.add(T[k].g); EXTRA.push(T[k].g); return T[k]; };
// Lia: 19 anos, pele marrom, box braids presas em rabo alto com miçangas douradas, moletom vinho com capuz, calça preta, tênis branco, bag térmica vermelha "RANGO"
mk('lia', { skin: 0x8a5634, shirt: 0x7a1e30, longSleeve: true, hood: true, logo: null, pants: 0x1c1c22, shoes: 0xf2f2f0, laces: 0xd02a2a, hair: 0x18100c, brow: 0x140c08, hairStyle: 'braids', blush: true, bag: 0xd02a2a, height: 1.66, seed: 41 });
// Dona Mitsuko: 70 anos, coque grisalho, óculos, blusa azul-marinho, avental branco
mk('mitsuko', { skin: 0xf0c49a, shirt: 0x24304a, longSleeve: true, apron: 0xf2ece0, pants: 0x2a2a30, shoes: 0x3a2a24, hair: 0xc8c6c2, brow: 0x9a9894, hairStyle: 'bun', glasses: true, height: 1.5, seed: 43 });
// Kenji: neto de 8 anos, camiseta amarela, bermuda jeans
mk('kenji', { skin: 0xf0b884, shirt: 0xe8c030, pants: 0x3a5a8a, shoes: 0xd02a2a, hair: 0x14100c, brow: 0x14100c, hairStyle: 'bowl', blush: true, height: 1.24, seed: 47 });
// Seu Rui, o motoboy que filma: capacete aberto branco com faixa azul, jaqueta corta-vento grafite, camiseta laranja
mk('rui', { skin: 0xa87048, shirt: 0xe88a20, jacket: 0x2e323c, pants: 0x34466e, jeans: true, shoes: 0x2a2a2a, hair: 0x1a1210, brow: 0x1a1210, hairStyle: 'helmet', helmet: 0xf2f2f4, helmet2: 0x2a6ad0, stubble: 0x2a1a10, height: 1.76, seed: 53 });
// Gancho, o caçador: cabelo penteado pra trás, barba por fazer, jaqueta de couro marrom gasta, camiseta preta, calça escura, botas
mk('gancho', { skin: 0xd4a074, shirt: 0x1a1a1e, jacket: 0x5a3622, pants: 0x26262c, shoes: 0x2a1c14, hair: 0x3a2a20, brow: 0x2a1c14, hairStyle: 'slick', stubble: 0x4a3424, height: 1.88, seed: 59 });
// a operadora do Instituto: jaleco branco por cima de blusa cinza, rabo de cavalo, óculos
mk('oper', { skin: 0xe8b890, shirt: 0x8a8e96, jacket: 0xf2f4f6, pants: 0x2a2e36, shoes: 0x1a1a1a, hair: 0x2a1a12, brow: 0x1a120c, hairStyle: 'ponytail', glasses: true, height: 1.68, seed: 61 });

// ---------------- objetos de cena ----------------
const BIKE = SPc.makeBike(0x2a8ac8); scene.add(BIKE); EXTRA.push(BIKE); BIKE.userData.nocollide = true;
const MARM = group(scene); { box(.22, .07, .16, new THREE.MeshPhongMaterial({ color: 0x9a9ea4, specular: 0x555555, shininess: 60 }), { pos: [0, .035, 0], parent: MARM }); MARM.userData.lid = box(.23, .012, .17, new THREE.MeshPhongMaterial({ color: 0xa8acb0, specular: 0x666666, shininess: 70 }), { pos: [0, .076, 0], parent: MARM }); for (let i = 0; i < 2; i++) box(.24, .008, .012, toon(0x8a8e92), { pos: [0, .05, -.06 + i * .12], parent: MARM }); } EXTRA.push(MARM);
const PHONE = group(scene); { box(.075, .155, .009, toon(0x111114), { parent: PHONE }); PHONE.userData.scr = mesh(new THREE.PlaneGeometry(.068, .145), basic(0xffffff), { pos: [0, 0, .0055], parent: PHONE, shadow: false }); mesh(new THREE.CircleGeometry(.005, 10), basic(0xff2020), { pos: [.025, .065, -.0055], rot: [0, PI, 0], parent: PHONE, shadow: false }); } EXTRA.push(PHONE);
const VAN = V.makeVehicle('utilitario', 0xf2f2f4, 'IVA4C17', { br: true }); scene.add(VAN); EXTRA.push(VAN);
{ const lt = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#2a5a8a'; g.lineWidth = 12; g.beginPath(); g.arc(90, 128, 60, 0, TAU); g.stroke(); g.beginPath(); for (let i = 0; i <= 40; i++) { const x = 20 + i * 140 / 40, y = 128 + Math.sin(i / 40 * PI * 3) * 22; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#2a5a8a'; g.font = '800 40px RC'; g.fillText('INSTITUTO', 170, 118); g.fillText('VALÉRIA', 170, 162); });
  [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(1.6, .8), basic(0xffffff, { map: lt, transparent: true }), { pos: [-.3, 1.15, s * .92], rot: [0, s > 0 ? 0 : PI, 0], parent: VAN, shadow: false })); }
// FOGO 3D: chamas (planos cruzados com textura animada aditiva) + brilho + fumaça
const FIRE = group(scene); EXTRA.push(FIRE);
const flameCv = document.createElement('canvas'); flameCv.width = 256; flameCv.height = 512; const flameTx = new THREE.CanvasTexture(flameCv);
const flameMat = new THREE.MeshBasicMaterial({ map: flameTx, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .02 });
for (let i = 0; i < 4; i++) { const m = mesh(new THREE.PlaneGeometry(.9, 1.8), flameMat, { pos: [0, .9, 0], rot: [0, i * PI / 4, 0], parent: FIRE, shadow: false }); m.userData.nocollide = true; }
const fireLight = new THREE.PointLight(0xff8a2a, 0, 8, 1.4); fireLight.position.set(0, 1, 0); FIRE.add(fireLight);
const drawFlame = (t, k) => { const g = flameCv.getContext('2d'), w = 256, h = 512; g.clearRect(0, 0, w, h); if (k <= 0) { flameTx.needsUpdate = true; return; }
  // chamas em camadas (estilo cartum): laranja por fora, amarelo, miolo quase branco; bordas ondulando com línguas que sobem
  const layer = (sc, col, seed) => { g.fillStyle = col; g.beginPath(); const base = h - 20, top = h - 20 - (h - 60) * k * sc, n = 7; g.moveTo(w / 2 - 100 * sc, base);
    for (let i = 0; i <= n; i++) { const q = i / n, x = w / 2 - 100 * sc + q * 200 * sc, tip = top + (1 - Math.sin(q * Math.PI)) * (base - top) * .55 + Math.sin(t * 9 + i * 1.7 + seed) * 28 * sc + ((i % 2) ? 40 * sc : 0);
      g.quadraticCurveTo(x - 14 * sc + Math.sin(t * 7 + i + seed) * 10, (tip + base) / 2, x, tip); }
    g.lineTo(w / 2 + 100 * sc, base); g.quadraticCurveTo(w / 2, base + 16, w / 2 - 100 * sc, base); g.fill(); };
  layer(1.0, 'rgba(232,74,26,.95)', 0); layer(.72, 'rgba(255,160,30,.97)', 2); layer(.45, 'rgba(255,236,140,1)', 4);
  for (let i = 0; i < 8; i++) { const q = (t * 1.3 + i / 8) % 1; g.fillStyle = `rgba(255,${180 - q * 80},40,${1 - q})`; g.beginPath(); g.arc(w / 2 + Math.sin(i * 3 + t * 4) * 60, h - 60 - q * h * .8 * k, 6 * (1 - q) + 2, 0, TAU); g.fill(); }
  flameTx.needsUpdate = true; };
const glowM = mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: G.glowTex(), color: 0xff7a2a, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }), { pos: [0, .7, 0], parent: FIRE, shadow: false });
// ---------------- ajudas ----------------
const hideAll = () => { Object.values(T).forEach(t => { t.prop = null; t.hold = null; }); };
const camLocal = (set) => camera.position.clone().sub(SETS[set].position);
const LBset = (t) => { show('liberdade'); hideAll(); camera.far = 400; camera.updateProjectionMatrix(); FR.grade = { ...GR.warm, vig: .5, expo: 1.05, tint: [1.02, .95, 1.02] }; FR.bloom = 1.1;
  setLight({ pos: new THREE.Vector3(...wp('liberdade', [0, 4.4, 2])), col: '#ffc890', shade: 'rgba(40,20,50,.5)', rim: 2.0, halo: .5 }); };
const putS = (set, t, p, ry) => { t.g.visible = true; t.g.position.set(...wp(set, p)); t.g.rotation.set(0, ry, 0); return t; };
const U = (t, m) => m / t.C.height * 100;   // metros → unidades do toon
// IK de perna no plano de perfil (joelho humano: lkn positivo). hip e foot em unidades (y pra baixo +).
const legIK = (dx, dy) => { const L1 = 25.5, L2 = 23.5, d = Math.min(L1 + L2 - .01, Math.hypot(dx, dy)), phi = Math.atan2(dx, dy), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); const a1 = phi + al, kx = Math.sin(a1) * L1, ky = Math.cos(a1) * L1, a2 = Math.atan2(dx - kx, dy - ky); return [a1, a1 - a2]; };
// a Lia pedalando: a bike em p (set), rumo ry; pedais giram com a distância; corpo inclinado, mãos no guidão
const ride = (set, p, ry, dist, o = {}) => { BIKE.visible = true; BIKE.position.set(...wp(set, p)); BIKE.rotation.set(0, ry - PI / 2, o.lean ?? 0); BIKE.userData.update(dist);
  const L = T.lia, h = L.C.height, seat = BIKE.userData.seat, gr = BIKE.userData.grip; const fwd = [Math.sin(ry), Math.cos(ry)];
  putS(set, L, [p[0] + fwd[0] * seat[0], p[1], p[2] + fwd[1] * seat[0]], ry); const hy = U(L, seat[1]) - 50 - 1.5;
  const ca = -dist / .36 * .45; const pedal = (s) => { const a = ca + (s === 'l' ? 0 : PI); return [U(L, BIKE.userData.bb[0] - seat[0] + Math.sin(-a) * .17 * 0 + Math.cos(a + PI / 2) * .17), U(L, seat[1] - (BIKE.userData.bb[1] + Math.sin(a + PI / 2) * .17))]; };
  const pose = { ...STAND, hy, lean: o.stand ? 6 : 9 }; ['l', 'r'].forEach(s => { const [fx, fy] = pedal(s); const [a1, kn] = legIK(fx, fy - 0); pose[s + 'hip'] = a1; pose[s + 'kn'] = kn; });
  L.setPose(pose); L.hold = o.noHands ? null : { l: [U(L, gr[0] - seat[0]) - 1, U(L, gr[1])], r: [U(L, gr[0] - seat[0]), U(L, gr[1])] }; return L; };

// =====================================================================
// 1) GANCHO — "E se tudo que você tocasse esfriasse… e o calor viesse pra você?" — a mão na marmita fervendo vira gelo; o rosto em brasa
// =====================================================================
const PC = [-7, 0, 0];   // pastelaria (origem no set)
const faceCam = () => { const p = camera.position; glowM.lookAt(p); FIRE.children.forEach((m, i) => { if (m.geometry && m.geometry.type === 'PlaneGeometry' && m !== glowM) { m.rotation.set(0, Math.atan2(p.x - FIRE.position.x, p.z - FIRE.position.z) + (i - 1.5) * .25, 0); } }); };
SH[1] = ({ u, t, d }) => { LBset(t); LB.update(t, camLocal('liberdade')); const ep = [-7 - .72, 0, -.25], mp = [-7 - 2.0, 0, -.9];
  const L = putS('liberdade', T.lia, ep, -PI / 2 + .2), Mi = putS('liberdade', T.mitsuko, mp, PI / 2 - .3); Mi.setPose({ ...STAND, rsh: .5, rel: .6 }); Mi.setFace({ eyes: 'lid', brows: 'neutral', mouth: 'smile' });
  const touch = sm(.4, .9, u), fz = sm(1.2, 3.0, u), hot = sm(2.6, 4.2, u);
  MARM.visible = true; MARM.position.set(...wp('liberdade', [-7 - 1.05, 1.06, -.28])); MARM.userData.lid.material.color.setRGB(lerp(.66, .9, fz), lerp(.67, .95, fz), lerp(.69, 1, fz));
  L.setPose({ ...STAND, lean: 2 }); if (touch > .5) L.hold = { r: [20, 69] }; L.setFace(u < 3.6 ? { eyes: fz > .3 ? 'wide' : 'lid', brows: 'up', mouth: fz > .3 ? 'o' : 'line', mouthSize: .4 } : { eyes: 'closed', brows: 'sad', mouth: 'o', mouthSize: .5, hurt: true });
  if (u < 3.4) { const k = ease(u / 3.4); cam('liberdade', [-7 - .9, lerp(1.36, 1.28, k), lerp(.85, .7, k)], [-7 - 1.02, 1.12, -.25], { fov: 36, ap: .005 }); FR.maxblur = .02; FR.bloom = .7;
    FR.ov.push(() => { const p = proj(wp('liberdade', [-7 - 1.05, 1.13, -.28])); UI.steam(ov, p, 1 - fz, u, .8); UI.frost(ov, p, fz, 2); UI.heatFlow(ov, p, proj(T.lia.joint('rtip').toArray()), u, fz * (1 - sm(2.8, 3.4, u)), 1); }); }
  else { cam('liberdade', [-7 - 2.0, 1.55, .55], [-7 - 1.0, 1.48, -.2], { fov: 30, ap: .006 }); FR.maxblur = .02; FR.bloom = .8;
    FR.ov.push(() => { const hp = proj(T.lia.joint('head').toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const gr = ov.createRadialGradient(hp[0], hp[1], 20, hp[0], hp[1], 330); gr.addColorStop(0, `rgba(255,90,30,${.35 * hot})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ov.fillStyle = gr; ov.fillRect(0, 0, W, H); ov.restore();
      ov.save(); ov.fillStyle = 'rgba(200,230,255,.8)'; for (let i = 0; i < 4; i++) { const q = ((u * .6 + i / 4) % 1); ov.beginPath(); ov.ellipse(hp[0] - 80 + i * 50, hp[1] - 40 + q * 120, 6, 10, 0, 0, TAU); ov.fill(); } ov.restore(); UI.thermo(ov, W, H, 37 + 2.4 * hot, hot); }); } };

// =====================================================================
// 2) "A Lia entrega comida de bike em São Paulo." — a cidade de cima (título SÃO PAULO) descendo até a Liberdade; a Lia pedalando entre as lanternas
// =====================================================================
const TITLE = (txt, sub, a) => FR.ov.push(() => { ov.save(); ov.globalAlpha = a; ov.fillStyle = 'rgba(255,255,255,.95)'; ov.font = '900 150px RC'; ov.textAlign = 'center'; ov.shadowColor = 'rgba(0,0,0,.6)'; ov.shadowBlur = 30; ov.fillText(txt, W / 2, H * .3); ov.shadowBlur = 0; ov.font = '700 40px RC'; ov.fillStyle = '#ff8a4a'; ov.fillText(sub, W / 2, H * .3 + 62); ov.fillRect(W / 2 - 120, H * .3 + 84, 240, 5); ov.restore(); });
SH[2] = ({ u, t, d }) => { const aEnd = 3.4;
  if (u < aEnd) { show('spaereo'); hideAll(); camera.far = 3000; camera.updateProjectionMatrix(); AE.update(t); FR.grade = { ...GR.warm, vig: .45, expo: 1.0, tint: [1.0, .96, 1.04] }; FR.bloom = 1.2;
    const k = ease(u / aEnd); cam('spaereo', [lerp(-380, -60, k), lerp(520, 70, k), lerp(520, 140, k)], [lerp(0, 0, k), lerp(0, 8, k), lerp(-60, -10, k)], { fov: 50, ap: 0 }); TITLE('SÃO PAULO', 'ZONA CENTRAL · 15:41', sm(.3, 1.0, u) * (1 - sm(aEnd - .5, aEnd, u))); return; }
  LBset(t); LB.update(t, camLocal('liberdade')); const v = u - aEnd, z = lerp(-34, -16, v / (d - aEnd)); ride('liberdade', [1.6, 0, z], PI, (z + 34) * 1.0);
  T.lia.setFace({ eyes: 'lid', brows: 'neutral', mouth: 'line' }); cam('liberdade', [-1.2, 1.25, z - 1.6], [1.6, 1.05, z + .4], { fov: 44, ap: .002 }); };

// =====================================================================
// 3) "Desde a Noite do Zumbido, ela move calor." — a TV da pastelaria no noticiário; no farol, ela despeja o calor da pedalada na poça: a água fumega
// =====================================================================
const tvCv = document.createElement('canvas'); tvCv.width = 512; tvCv.height = 288; const tvTx = new THREE.CanvasTexture(tvCv); tvTx.colorSpace = THREE.SRGBColorSpace;
const TV = group(LB.past); box(.95, .58, .08, toon(0x111114), { parent: TV }); mesh(new THREE.PlaneGeometry(.88, .5), basic(0xffffff, { map: tvTx }), { pos: [0, 0, .045], parent: TV, shadow: false }); TV.position.set(-5.05, 2.7, .9); TV.rotation.y = PI / 2;
const drawTV = (u) => { const g = tvCv.getContext('2d'), w = 512, h = 288; g.fillStyle = '#0a1a3a'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a3a6a'); gr.addColorStop(1, '#0a1428'); g.fillStyle = gr; g.fillRect(0, 0, w, h - 70);
  g.strokeStyle = '#7ad8ff'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 120; i++) { const x = 20 + i * 3.9, y = 110 + Math.sin(i * .5 + u * 8) * (i > 40 && i < 80 ? 50 : 8); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#fff'; g.font = '700 18px RC'; g.fillText('7,8 Hz · 14/03 · 03:12', 24, 40);
  g.fillStyle = '#c8102e'; g.fillRect(0, h - 70, w, 70); g.fillStyle = '#fff'; g.font = '900 26px RC'; g.fillText('ANOMALIA GEOMAGNÉTICA', 14, h - 38); g.font = '700 18px RC'; g.fillText('"Não há risco à população", diz agência', 14, h - 12); g.fillStyle = '#f2d040'; g.fillRect(w - 80, 8, 70, 26); g.fillStyle = '#111'; g.font = '900 18px RC'; g.fillText('AO VIVO', w - 76, 28); tvTx.needsUpdate = true; };
SH[3] = ({ u, t, d }) => { LBset(t); LB.update(t, camLocal('liberdade')); drawTV(u); const sp = 1.7;
  if (u < sp) { cam('liberdade', [-7 - 3.6, 2.55, .2], [-7 - 5.05, 2.7, .9], { fov: 30, ap: .004 }); FR.maxblur = .02; return; }
  const v = u - sp, z = 3.6, puddle = LB.puddles[5].position; ride('liberdade', [1.8, 0, z], PI, 18, { noHands: v > .4 });
  if (v > .4) T.lia.setPose({ ...T.lia.pose, rsh: .9, rel: .2, rhand: 'open', lsh: .4, lel: 1.2, lean: 4 });
  T.lia.setFace({ eyes: v > .8 ? 'closed' : 'lid', brows: 'neutral', mouth: v > .8 ? 'smile' : 'line' });
  cam('liberdade', [3.6, 1.0, z - 2.2], [1.6, .9, z + .2], { fov: 42, ap: .003 });
  const pp = [puddle.x, .03, puddle.z]; const k = sm(.6, 1.6, v);
  FR.ov.push(() => { const hp = proj(T.lia.joint('rtip').toArray()), q = proj(wp('liberdade', [1.25, .05, z + .3])); UI.handGlow(ov, hp, k * .9); UI.heatFlow(ov, hp, q, u, k, 1); UI.steam(ov, q, k, u, .9); UI.thermo(ov, W, H, 38.2 - 1.2 * k, sm(.2, .6, v)); }); };

// =====================================================================
// 4–6) CIÊNCIA REAL: 1ª lei, bomba de calor (geladeira em corte + Peltier), a Lia (ficção) com o termômetro
// =====================================================================
const BOARD = (t) => { LBset(t); LB.update(t, camLocal('liberdade')); const L = putS('liberdade', T.lia, [3.4, 0, 0], -PI / 2); L.setPose(STAND); L.setFace({ eyes: 'lid', mouth: 'line' }); cam('liberdade', [1.4, 1.5, 3], [3.4, 1.2, 0], { fov: 38, ap: .008 }); FR.maxblur = .022; };
SH[4] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => UI.primeiraLei(ov, W, H, u, d)); };
SH[5] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => UI.bombaCalor(ov, W, H, u, d)); };
SH[6] = ({ u, t, d }) => { BOARD(t); FR.ov.push(() => UI.corpoLia(ov, W, H, u, d)); };

// =====================================================================
// 7) "Naquela noite, a pastelaria da Dona Mitsuko pegou fogo." + o resgate (sem fala): o óleo pega fogo; o Kenji preso atrás do balcão;
//    a Lia larga a bike, entra, abre as mãos: as chamas encolhem e o calor corre pra ela (40 °C); ela tira o menino. O Rui filma do farol.
// =====================================================================
const TACHO = () => { const p = new THREE.Vector3(); LB.tacho.getWorldPosition(p); return p; };
const fireScene = (u, k, o = {}) => { FIRE.visible = k > .01; const tp = TACHO(); FIRE.position.set(tp.x, tp.y + .15, tp.z); FIRE.scale.setScalar(.3 + .75 * k); drawFlame(u, k); faceCam(); fireLight.intensity = 7 * k * (.85 + .15 * Math.sin(u * 23)); fireLight.distance = 7;
  const Mi = putS('liberdade', T.mitsuko, o.mi ?? [-7 - 3.3, 0, 1.9], o.miR ?? PI / 2 + .4), Ke = putS('liberdade', T.kenji, o.ke ?? [-7 - 3.6, 0, -.6], o.keR ?? PI / 2);
  Mi.setPose(o.miP ?? { ...STAND, lsh: 1.4, rsh: 1.6, lel: 1.3, rel: 1.3, lhand: 'open', rhand: 'open', lean: -3 }); Mi.setFace({ eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .7 });
  Ke.setPose(o.keP ?? { ...DUCK, hy: -9 }); Ke.setFace({ eyes: 'wide', brows: 'sad', mouth: 'o', mouthSize: .6 });
  const R2 = putS('liberdade', T.rui, [2.0 - .25, 0, 5.6], -PI / 2 + .1); R2.setPose({ ...STAND, hy: 8, lhip: 1.45, rhip: 1.4, lkn: 1.3, rkn: 1.25, rsh: 1.5, rel: .9, rhand: 'fist', lsh: .7, lel: 1.0 }); R2.setFace({ eyes: 'wide', brows: 'up', mouth: 'o', mouthSize: .5 });
  scene.updateMatrixWorld(true); const hp = T.rui.joint('rtip'); PHONE.visible = true; PHONE.position.set(hp.x - .02, hp.y + .06, hp.z); PHONE.rotation.set(0, -PI / 2, 0); PHONE.userData.scr.material.color.set(0x88b8ff); };
SH[7] = ({ u, t, d }) => { LBset(t); LB.update(t, camLocal('liberdade')); const S0 = SPEECH(7), ign = .6, arrive = S0 + .2, enter = arrive + 1.4, pull = enter + .7, done = pull + 2.4;
  const k = u < ign ? 0 : u < pull ? sm(ign, ign + 1.2, u) : 1 - sm(pull, done, u);
  // a Lia: chega de bike, larga, corre pra dentro, abre as mãos pro fogo, depois pega o Kenji
  let lp, lr, lPose, lFace = { eyes: 'wide', brows: 'angry', mouth: 'o', mouthSize: .4 };
  if (u < arrive + .4) { const z = lerp(-10, -1.2, sm(0, arrive + .3, u)); ride('liberdade', [-3.2, 0, z], 0, (z + 10)); lp = null; }
  else { BIKE.visible = true; BIKE.position.set(...wp('liberdade', [-3.5, 0, -1.0])); BIKE.rotation.set(0, -PI / 2 + .3, 1.35); BIKE.position.y += .1;
    const ek = sm(arrive + .4, enter, u), WP = [[-3.6, -.8], [-6.6, 1.36], [-8.4, 1.36], [-9.15, 1.36], [-9.35, .1]], seg = Math.min(3, Math.floor(ek * 4)), f = ek * 4 - seg; lp = [lerp(WP[seg][0], WP[seg + 1][0], f), 0, lerp(WP[seg][1], WP[seg + 1][1], f)]; lr = ek < .99 ? fT(lp, [WP[seg + 1][0], 0, WP[seg + 1][1]]) : fT(lp, [-7 - 4.4, 0, -.2]);
    lPose = u < enter ? runLite(u) : u < done ? { ...STAND, lsh: 1.45, rsh: 1.5, lel: .15, rel: .1, lhand: 'open', rhand: 'open', lean: 3, hy: -2, lhip: .3, lkn: .35, rkn: .2 } : seq(u - done, [[0, { ...STAND, lsh: 1.0, rsh: 1.1, lel: 1.2, rel: 1.2 }], [.8, runLite(u)]]);
    if (u > done) { const rk = sm(done, done + 1.6, u), WP = [[-9.35, .1], [-9.15, 1.36], [-8.4, 1.36], [-6.6, 1.36], [-6.1, .3]], seg = Math.min(3, Math.floor(rk * 4)), f = rk * 4 - seg; lp = [lerp(WP[seg][0], WP[seg + 1][0], f), 0, lerp(WP[seg][1], WP[seg + 1][1], f)]; lr = fT(lp, [WP[seg + 1][0], 0, WP[seg + 1][1]]); }
    putS('liberdade', T.lia, lp, lr).setPose(lPose); T.lia.setFace(lFace); }
  const keP = u > done ? null : undefined; fireScene(u, k, u > done ? { ke: [lp[0] - .45, 0, lp[2] - .05], keR: lr, keP: runLite(u + .3), miP: { ...STAND, lsh: .6, rsh: .6, lel: 1.5, rel: 1.5 } } : {});
  // câmeras: estabelece a fachada com o fogo; close nas mãos (o calor correndo pra ela); o termômetro subindo
  if (u < arrive + .4) cam('liberdade', [1.0, 1.6, 1.6], [-7 - 3.0, 1.4, -.3], { fov: 46, ap: .0012 });
  else if (u < pull) cam('liberdade', [-7 + 1.1, 1.6, 2.6], [-7 - 3.0, 1.3, .2], { fov: 46, ap: .0012 });
  else if (u < done) { const hp = T.lia.joint('rtip'), o = SETS.liberdade.position; cam('liberdade', [hp.x - o.x + 1.0, 1.55, hp.z - o.z + 1.3], [-7 - 3.6, 1.2, .5], { fov: 40, ap: .003 }); }
  else cam('liberdade', [1.8, 1.6, 3.6], [-7 - .5, 1.2, -.3], { fov: 46, ap: .0012 });
  if (u > ign && u < ign + .8) FR.ov.push(() => onoma('FUUUSH!', W * .38, H * .3, t - u + ign, { size: 150, rot: -.08, c1: '#fff27a', c2: '#ff5a1e', dur: .8 }));
  if (u > pull - .1) FR.ov.push(() => { const tp = proj(TACHO().toArray()), hl = proj(T.lia.joint('ltip').toArray()), hr = proj(T.lia.joint('rtip').toArray()); const kk = sm(pull - .1, pull + .5, u) * (1 - sm(done, done + .6, u));
    UI.heatFlow(ov, tp, hl, u, kk, 1); UI.heatFlow(ov, [tp[0] + 20, tp[1] - 30], hr, u + .3, kk, 1); UI.handGlow(ov, hl, kk); UI.handGlow(ov, hr, kk); UI.steam(ov, tp, 1 - k, u, 1.2); });
  const temp = 37 + 3.1 * sm(pull, done, u); if (u > pull - .2) FR.ov.push(() => UI.thermo(ov, W, H, temp, sm(pull - .2, pull + .3, u)));
  FR.shake = .01 * k; };

// =====================================================================
// 9) "O fogo apagou sozinho. E alguém filmou." — pelo celular do Rui: o vídeo no FLUXO, as visualizações disparando, os comentários
// =====================================================================
SH[9] = ({ u, t, d }) => { LBset(t); LB.update(t, camLocal('liberdade')); fireScene(10 + u, 0, { ke: [-7 + .2, 0, .6], keR: -PI / 2 + .3, keP: STAND, mi: [-7 + .4, 0, -.4], miR: -PI / 2, miP: { ...STAND, lsh: 1.3, rsh: 1.3, lel: 1.6, rel: 1.6 } });
  const L = putS('liberdade', T.lia, [-7 + .9, 0, .2], -PI / 2 + .6); L.setPose({ ...STAND, lsh: .2, rsh: .2, lean: 3, hy: -1 }); L.setFace({ eyes: 'lid', brows: 'sad', mouth: 'o', mouthSize: .3 }); T.mitsuko.setFace({ eyes: 'happy', brows: 'up', mouth: 'smile' }); T.kenji.setFace({ eyes: 'dot', brows: 'up', mouth: 'o' });
  T.rui.g.visible = false; PHONE.visible = false;
  // câmera = o celular dele, na mão, apontando pra pastelaria (tremidinha, zoom digital)
  cam('liberdade', [1.9 + Math.sin(t * 2.1) * .02, 1.55 + Math.sin(t * 1.7) * .015, 5.5], [-7 + .5, 1.2, 0], { fov: lerp(30, 22, sm(.5, 3, u)), ap: .0008 }); FR.grade = { ...FR.grade, sat: 1.1 };
  FR.ov.push(() => UI.fluxo(ov, W, H, u, { views0: 120, views1: 2100000, t0: .8, t1: d - .4, user: '@ruiboy.entregas', caption: 'MINA APAGA INCÊNDIO COM A MÃO 😳🔥\nna liberdade agora #sp #fogo #real', liked: u > 2.2, likePulse: u > 2.2,
    comments: ['montagem kkkk', 'é a Lia da bike??', 'isso é IA certeza', 'eu tava lá, é real', 'manda o endereço'], c0: 1.2, cdt: .75 })); };

// =====================================================================
// 10) "Em uma hora, dois milhões de pessoas viram." — a sala de varredura do Instituto; depois a van chega na Liberdade e o detector apita
// =====================================================================
const RT = new THREE.WebGLRenderTarget(512, 300); const rtCam = new THREE.PerspectiveCamera(30, 512 / 300, .05, 400);
const renderFootage = (t) => { // o "vídeo viral" de verdade: renderiza a cena da pastelaria pela câmera do celular
  const vis = {}; for (const k in SETS) { vis[k] = SETS[k].visible; SETS[k].visible = k === 'liberdade'; } const bg = scene.background; scene.background = SETS.liberdade.bg;
  fireScene(10, .15); putS('liberdade', T.lia, [-7 - 2.3, 0, .1], -PI / 2 + .2).setPose({ ...STAND, lsh: 1.45, rsh: 1.5, lel: .15, rel: .1, lhand: 'open', rhand: 'open', lean: 3 }); T.lia.setFace({ eyes: 'lid', brows: 'angry', mouth: 'line' });
  rtCam.position.set(...wp('liberdade', [1.9, 1.55, 5.5])); rtCam.lookAt(...wp('liberdade', [-7 - 1.5, 1.2, 0])); rtCam.updateMatrixWorld(); scene.updateMatrixWorld(true);
  ['lia', 'mitsuko', 'kenji', 'rui'].forEach(k => T[k].draw(rtCam, null, [1, .6], null));
  renderer.setRenderTarget(RT); renderer.render(scene, rtCam); renderer.setRenderTarget(null);
  for (const k in SETS) SETS[k].visible = vis[k]; scene.background = bg; ['lia', 'mitsuko', 'kenji', 'rui'].forEach(k => T[k].g.visible = false); FIRE.visible = false; PHONE.visible = false; };
const footImg = document.createElement('canvas'); footImg.width = 512; footImg.height = 300;
SH[10] = ({ u, t, d }) => { const vanAt = d - 2.4;
  if (u < vanAt) { renderFootage(t); { const px = new Uint8Array(512 * 300 * 4); renderer.readRenderTargetPixels(RT, 0, 0, 512, 300, px); const g = footImg.getContext('2d'), id = g.createImageData(512, 300); for (let y = 0; y < 300; y++) id.data.set(px.subarray((299 - y) * 2048, (300 - y) * 2048), y * 2048); g.putImageData(id, 0, 0); }
    show('instituto'); hideAll(); camera.far = 100; camera.updateProjectionMatrix(); FR.grade = { ...GR.warm, vig: .55, expo: 1.0, tint: [.9, .98, 1.12] }; FR.bloom = 1.0; setLight({ pos: new THREE.Vector3(...wp('instituto', [0, 2.2, -2.8])), col: '#9ad0ff', shade: 'rgba(10,10,30,.7)', rim: 2.2, halo: .4 });
    const kinds = ['video', 'vectors', 'thermal', 'feed', 'conf', 'map', 'face', 'file', 'feed']; IV.screens.forEach((s, i) => { const kk = i === 7 && u < 3.5 ? 'feed' : kinds[i]; UI.scanScreen(s.cv, kk, u - (i === 4 ? .4 : 0), footImg); s.tx.needsUpdate = true; });
    const O = putS('instituto', T.oper, [.1, 0, .05], PI); O.setPose({ ...STAND, hy: -21, lhip: 1.45, rhip: 1.4, lkn: 1.4, rkn: 1.35, lsh: .9, rsh: .9, lel: .6, rel: .6 }); O.setFace({ eyes: 'dot', brows: u > 2.5 ? 'up' : 'neutral', mouth: u > 2.5 ? 'o' : 'line', mouthSize: .3 });
    const k = ease(u / vanAt); cam('instituto', [lerp(1.6, .5, k), lerp(1.4, 1.7, k), lerp(3.4, 2.2, k)], [lerp(.2, -.2, k), 1.9, -3], { fov: 46, ap: .003 }); FR.maxblur = .012;
    FR.ov.push(() => { ov.save(); ov.fillStyle = 'rgba(122,216,255,.9)'; ov.font = '700 34px RC'; ov.textAlign = 'left'; ov.fillText('VARREDURA AUTOMÁTICA · FLUXO', 50, 120); ov.font = '900 46px RC'; ov.fillStyle = '#ff5a5a'; if (u > 2.5) ov.fillText('⚠ ANOMALIA TÉRMICA · 94%', 50, 180); ov.restore(); });
    return; }
  // a van branca do Instituto chega na Liberdade; o detector no painel apita "7,8 Hz"
  LBset(t); LB.update(t, camLocal('liberdade')); const v = u - vanAt, z = lerp(-26, -6, easeOut(sm(0, 1.6, v)));
  VAN.visible = true; VAN.position.set(...wp('liberdade', [1.5, 0, z])); VAN.rotation.set(0, PI / 2 * -1 + PI, 0); VAN.rotation.y = -PI / 2;
  cam('liberdade', [-2.2, .8, z + 8], [1.5, 1.2, z], { fov: 40, ap: .002 });
  FR.ov.push(() => { const s = sm(.9, 1.2, v); ov.save(); ov.globalAlpha = s; ov.fillStyle = 'rgba(8,12,18,.88)'; ov.beginPath(); ov.roundRect(W * .2, H * .62, W * .6, 220, 26); ov.fill(); ov.strokeStyle = '#ff3a3a'; ov.lineWidth = 5; ov.stroke();
    ov.fillStyle = '#ff5a5a'; ov.font = '900 64px RC'; ov.textAlign = 'center'; ov.fillText('7,8 Hz', W / 2, H * .62 + 100); ov.fillStyle = '#9ab8d8'; ov.font = '700 30px RC'; ov.fillText('SINAL CONFIRMADO · 40 m', W / 2, H * .62 + 160);
    ov.strokeStyle = '#ff5a5a'; ov.lineWidth = 4; ov.beginPath(); for (let i = 0; i <= 80; i++) { const x = W * .25 + i * W * .5 / 80, y = H * .62 + 190 + Math.sin(i * .9 + v * 20) * 12; i ? ov.lineTo(x, y) : ov.moveTo(x, y); } ov.stroke(); ov.restore(); }); };

// =====================================================================
// 11) "Ela não pediu pra ser caçada." + A LUTA NO MINHOCÃO (luta11.js)
// =====================================================================
const FL = await import('./luta11.js');
// ESTILO DA REFERÊNCIA (dia, cor chapada, sem grão/vinheta/aberração, pouco bloom e pouco desfoque) aplicado em todos os planos
const DAYLIGHT = (set, pos) => setLight({ pos: new THREE.Vector3(...wp(set, pos)), col: '#fff6e6', shade: 'rgba(70,80,120,.26)', rim: 1.0, halo: 0, rimA: .55 });
SH[11] = (a) => FL.luta(a, { G, P, T, MH, UI, GO, putS, BIKE, ride, legIK, U, SPEECH: SPEECH(11) });

// =====================================================================
// 12) "Ela fugiu. Mas o vídeo continua rodando." — em casa, tremendo de frio no cobertor, o celular com 5 milhões; depois a ficha no Instituto
// =====================================================================
SH[12] = ({ u, t, d }) => { const cut = d - 2.0;
  if (u < cut) { show('quarto'); hideAll(); camera.far = 60; camera.updateProjectionMatrix(); FR.grade = { ...GR.warm, vig: .55, expo: .98, tint: [.94, .97, 1.08] }; FR.bloom = .9; setLight({ pos: new THREE.Vector3(...wp('quarto', [2.0, 1.2, -1.8])), col: '#ffd090', shade: 'rgba(20,20,40,.6)', rim: 1.6, halo: .4 });
    const L = putS('quarto', T.lia, [-1.9, 0, -.55], PI / 2 - .2); L.setPose({ ...STAND, hy: -18, lhip: 1.45, rhip: 1.4, lkn: 1.35, rkn: 1.3, lsh: .9 + Math.sin(t * 30) * .02, rsh: 1.0, lel: 1.4, rel: 1.3, tilt: Math.sin(t * 27) * .02 });
    L.setFace({ eyes: 'lid', brows: 'sad', mouth: 'line' }); QT.blanket.position.set(0, .7, .1); QT.blanket.rotation.set(-.3, 0, 0);
    scene.updateMatrixWorld(true); const hp = T.lia.joint('rtip'); PHONE.visible = true; PHONE.position.set(hp.x + .06, hp.y + .08, hp.z + .02); PHONE.rotation.set(-.2, PI / 2 - .2, 0); PHONE.userData.scr.material.color.set(0xa8d0ff);
    cam('quarto', [-.6, 1.25, .8], [-1.85, 1.05, -.55], { fov: 38, ap: .006 }); FR.maxblur = .02;
    FR.ov.push(() => { const hp2 = proj(T.lia.joint('head').toArray()); ov.save(); ov.globalCompositeOperation = 'lighter'; const gr = ov.createRadialGradient(hp2[0] + 60, hp2[1] + 40, 10, hp2[0], hp2[1], 260); gr.addColorStop(0, 'rgba(120,170,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ov.fillStyle = gr; ov.fillRect(0, 0, W, H); ov.restore();
      ov.save(); ov.fillStyle = 'rgba(10,10,14,.92)'; ov.beginPath(); ov.roundRect(W * .56, H * .5, 380, 200, 26); ov.fill(); ov.fillStyle = '#fff'; ov.font = '900 30px RC'; ov.fillText('@ruiboy.entregas', W * .56 + 30, H * .5 + 60); ov.fillStyle = '#ff7a1a'; ov.font = '900 54px RC'; ov.fillText('▶ ' + (4.6 + .5 * sm(0, cut, u)).toFixed(1).replace('.', ',') + ' mi', W * .56 + 30, H * .5 + 130); ov.fillStyle = '#9ab'; ov.font = '700 24px RC'; ov.fillText('visualizações · há 2 h', W * .56 + 30, H * .5 + 170); ov.restore();
      UI.thermo(ov, W, H, 35.3 + .3 * sm(0, cut, u), 1); }); return; }
  show('instituto'); hideAll(); camera.far = 100; camera.updateProjectionMatrix(); FR.grade = { ...GR.warm, vig: .6, expo: 1.0, tint: [.9, .98, 1.12] };
  IV.screens.forEach((s, i) => { UI.scanScreen(s.cv, i === 4 ? 'file' : 'feed', u, null); s.tx.needsUpdate = true; }); cam('instituto', [0, 2.0, -1.2], [0, 1.72, -3], { fov: 40, ap: .002 }); };

// =====================================================================
// 13) "E tu, usaria esse poder sabendo do preço? Conta aí." — a Lia pedalando sob as lanternas; tela final
// =====================================================================
SH[13] = ({ u, t, d }) => { LBset(t); LB.update(t, camLocal('liberdade')); const z = lerp(-8, -4, u / d); ride('liberdade', [1.6, 0, z], PI, z * 1.0);
  T.lia.setFace({ eyes: 'lid', brows: 'oneup', mouth: 'smile' }); cam('liberdade', [-1.0, 1.4, z - 3.0], [1.6, 1.3, z], { fov: 40, ap: .002 }); FR.ov.push(() => UI.endCardBrasa(ov, W, H, u, d)); };

for (const k of Object.keys(SH)) { const f = SH[k]; SH[k] = (a) => { f(a); const out = SETS.liberdade.visible || SETS.minhocao.visible || SETS.spaereo.visible;
  if (out) { DAYLIGHT(SETS.minhocao.visible ? 'minhocao' : SETS.liberdade.visible ? 'liberdade' : 'spaereo', [-30, 60, 25]); }
  FR.grade = { ...FR.grade, grain: 0, ca: 0, vig: Math.min(.16, FR.grade.vig ?? .16), sat: 1.12, expo: out ? 1.0 : (FR.grade.expo ?? 1), tint: out ? [1.0, 1.0, 1.0] : (FR.grade.tint ?? [1, 1, 1]) };
  FR.bloom = Math.min(FR.bloom ?? .3, .3); FR.aperture = Math.min(FR.aperture ?? 0, .0015); FR.maxblur = Math.min(FR.maxblur ?? .01, .008); }; }
