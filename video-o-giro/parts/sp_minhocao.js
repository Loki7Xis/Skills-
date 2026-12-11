// MINHOCÃO (Elevado) COM CHUVA FORTE, À NOITE: tabuleiro de concreto a 6 m de altura ao longo de z, duas pistas por sentido
// (x ∈ [-7, 7]), canteiro central com mureta New Jersey, guarda-corpo lateral pichado, postes de luz de sódio, juntas de
// dilatação, poças grandes que refletem, prédios colados dos dois lados (janelas acesas, varais, pichação), a rua lá
// embaixo com ônibus e faróis; chuva instanciada + respingos nas poças. Os personagens ficam em y = 0 do set (o tabuleiro).
export function buildMinhocao(G, SP, V) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, newSet, lights, gradientBg } = G, TAU = PI * 2;
  const { facade, pixo, R, pick } = SP;
  const S = newSet('minhocao', [0, 0, 15000], gradientBg([[0, '#0c0e1a'], [.5, '#1a1c2a'], [1, '#3a2a28']]));
  S.fog = new THREE.Fog(0x22222c, 14, 90);
  lights(S, { hemi: [0x5a6688, 0x2a1a10, .4], dir: [0x8090c0, .25], dpos: [6, 16, 10], box: 18 });
  const sodium = (x, y, z, i = 18, d = 16) => { const p = new THREE.PointLight(0xffa040, i, d, 1.6); p.position.set(x, y, z); S.add(p); return p; };
  // ---------- tabuleiro: asfalto molhado (muito reflexo), faixas, juntas; o set começa no nível do tabuleiro (y = 0) ----------
  const asphT = canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#1e1f24'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},${R() * .06})`; g.fillRect(R() * w, R() * h, 2, 2); }
    g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 128, w, 6);   // juntas de dilatação
    for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1 + R() * 2; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * 40; y += R() * 30; g.lineTo(x, y); } g.stroke(); } });
  asphT.wrapS = asphT.wrapT = THREE.RepeatWrapping; asphT.repeat.set(2, 12);
  S.deckMat = new THREE.MeshPhongMaterial({ map: asphT, color: 0x9a9aa4, specular: 0xffb070, shininess: 140 });
  mesh(new THREE.PlaneGeometry(14, 240), S.deckMat, { pos: [0, 0, 0], rot: [-PI / 2, 0, 0], parent: S }).userData.nocollide = true;
  box(15, 1.2, 240, toon(0x8a8680), { pos: [0, -.62, 0], parent: S }).userData.nocollide = true;   // laje
  for (let z = -118; z < 118; z += 6) [-3.5, 3.5].forEach(x => box(.12, .01, 3, basic(0xe8e8e0), { pos: [x, .01, z], parent: S, shadow: false }));
  [-6.8, 6.8].forEach(x => box(.12, .01, 240, basic(0xe8d870), { pos: [x, .01, 0], parent: S, shadow: false }));
  // canteiro central (mureta New Jersey) e guarda-corpo lateral de concreto, os dois pichados
  const njT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#a8a49c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) pixo(g, 20 + i * 110, 30 + (i % 2) * 10, 44, 3 + (i % 3), pick(['#111', '#2a1a1a', '#1a1a3a'])); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h - 20, w, 20); });
  njT.wrapS = THREE.RepeatWrapping; njT.repeat.set(12, 1);
  { const sh = new THREE.Shape(); sh.moveTo(-.3, 0); sh.lineTo(-.28, .08); sh.lineTo(-.1, .3); sh.lineTo(-.08, .82); sh.lineTo(.08, .82); sh.lineTo(.1, .3); sh.lineTo(.28, .08); sh.lineTo(.3, 0); sh.closePath(); const g2 = new THREE.ExtrudeGeometry(sh, { depth: 240, bevelEnabled: false }); g2.translate(0, 0, -120); mesh(g2, toon(0xffffff, { map: njT }), { parent: S }); }
  [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(.3, 1.1, 240), [toon(0x9a968e), toon(0x9a968e), toon(0x8a867e), toon(0x8a867e), toon(0xffffff, { map: njT }), toon(0xffffff, { map: njT })], { pos: [s * 7.15, .55, 0], parent: S }); box(.36, .08, 240, toon(0xb8b4ac), { pos: [s * 7.15, 1.12, 0], parent: S }); });
  // postes de sódio (braço duplo no canteiro central)
  S.poles = []; for (let z = -110; z <= 110; z += 22) { const p = group(S, [0, 0, z]); cyl(.12, .16, 9, toon(0x6a6a6e), { pos: [0, 4.5, 0], parent: p }, 10); [-1, 1].forEach(s => { box(2.4, .1, .1, toon(0x6a6a6e), { pos: [s * 1.2, 9, 0], parent: p }); const hd = box(.7, .16, .32, toon(0x3a3a3e), { pos: [s * 2.3, 8.95, 0], parent: p }); mesh(new THREE.PlaneGeometry(.6, .26), basic(0xffb050), { pos: [s * 2.3, 8.86, 0], rot: [PI / 2, 0, 0], parent: p, shadow: false }); });
    sodium(-2.3, 8.6, z, 16, 18); sodium(2.3, 8.6, z, 16, 18); S.poles.push(p); }
  // poças grandes (reflexo laranja das luzes) — onde a Lia congela/ferve a água
  S.puddles = []; [[-3.6, 2], [3.2, -6], [-5, -14], [2.4, 10], [-2.2, -22], [4.5, 18]].forEach(([x, z], i) => { const p = mesh(new THREE.CircleGeometry(1.2 + R() * .8, 32), new THREE.MeshPhongMaterial({ color: 0x14161e, specular: 0xffc080, shininess: 260, transparent: true, opacity: .85 }), { pos: [x, .015, z], rot: [-PI / 2, 0, 0], parent: S, shadow: false }); p.scale.set(1.3, .8, 1); p.userData.nocollide = true; S.puddles.push(p); });
  // ---------- prédios colados dos dois lados (de y = -6, a rua lá embaixo, até 30–55 m) ----------
  [-1, 1].forEach(s => { for (let z = -120; z < 120; ) { const w = 8 + R() * 10, h = 24 + R() * 34, cx = s * (12 + R() * 3), cz = z + w / 2; const ft = facade({ rows: Math.round(h / 3), cols: Math.max(4, Math.round(w / 2.4)), lit: .55 });
      const b = mesh(new THREE.BoxGeometry(6, h, w), [toon(0x8a8478), toon(0x8a8478), toon(0x5a5650), toon(0x5a5650), toon(0x7a7468), toon(0x7a7468)], { pos: [cx, h / 2 - 6, cz], parent: S, shadow: false });
      mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: ft, emissive: 0x2a1a0a, emissiveIntensity: .35 }), { pos: [cx - s * 3.01, h / 2 - 6, cz], rot: [0, -s * PI / 2, 0], parent: S, shadow: false });
      b.userData.nocollide = true; z += w + .2; } });
  // a rua lá embaixo: ônibus e carros com faróis passando (vistos pelos vãos)
  const lowRoad = mesh(new THREE.PlaneGeometry(24, 240), new THREE.MeshPhongMaterial({ color: 0x18181c, specular: 0xffa050, shininess: 80 }), { pos: [0, -6, 0], rot: [-PI / 2, 0, 0], parent: S, shadow: false }); lowRoad.userData.nocollide = true;
  for (let z = -110; z <= 110; z += 14) [-1, 1].forEach(s => box(1.6, 6, 1.4, toon(0x8a8680), { pos: [s * 4.5, -3, z], parent: S, shadow: false }).userData.nocollide = true);   // pilares
  S.traffic = []; [['onibus', 0x2a8a5a], ['compacto', 0xe8e8ec], ['sedan', 0x2a2a34], ['onibus', 0x3a5aa8], ['compacto', 0xb82a2a]].forEach(([t, c], i) => { const v = V.makeVehicle(t, c, 'SPX' + (1000 + i * 137), { br: true }); v.position.set(i % 2 ? -9 : 9, -6, 0); v.rotation.y = i % 2 ? -PI / 2 : PI / 2; S.add(v); v.userData.nocollide = true;
    const hl = new THREE.PointLight(0xfff0c8, 3, 10, 2); hl.position.set(0, .7, 2.5); v.add(hl); S.traffic.push({ v, sp: 7 + i * 1.3, dir: i % 2 ? -1 : 1, off: i * 47 }); });
  // ---------- chuva forte (estrias) + respingos nas poças ----------
  const NR = 2600; S.rain = new THREE.InstancedMesh(new THREE.BoxGeometry(.007, .45, .007), basic(0xc8d4ff, { transparent: true, opacity: .4 }), NR); S.rain.frustumCulled = false; S.add(S.rain); S.rain.userData.nocollide = true;
  const RP = []; for (let i = 0; i < NR; i++) RP.push([R() * 36 - 18, R() * 16, R() * 36 - 18, .8 + R() * .5]);
  const NS = 160; S.splash = new THREE.InstancedMesh(new THREE.RingGeometry(.02, .05, 12), basic(0xd8e0ff, { transparent: true, opacity: .5, side: THREE.DoubleSide }), NS); S.splash.frustumCulled = false; S.add(S.splash); S.splash.userData.nocollide = true;
  const SPL = []; for (let i = 0; i < NS; i++) SPL.push([R() * 16 - 8, R() * 30 - 15, R()]);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .18)), Qf = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0)), SC = new THREE.Vector3(1, 1, 1), VV = new THREE.Vector3();
  S.update = (t, camLocal) => { for (let i = 0; i < NR; i++) { const [x, y, z, sp] = RP[i]; const yy = ((y - t * 13 * sp) % 16 + 16) % 16 - 1; M4.compose(VV.set(camLocal.x + x, yy, camLocal.z + z), Q, SC); S.rain.setMatrixAt(i, M4); } S.rain.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NS; i++) { const [x, z, ph] = SPL[i]; const q = (t * 2.2 + ph) % 1; const s2 = .5 + q * 4; M4.compose(VV.set(x, .02, camLocal.z + z), Qf, SC.set(s2, s2, s2)); S.splash.setMatrixAt(i, M4); } S.splash.instanceMatrix.needsUpdate = true; SC.set(1, 1, 1);
    S.traffic.forEach(({ v, sp, dir, off }) => { v.position.z = ((dir * t * sp + off) % 240 + 240) % 240 - 120; });
    S.puddles.forEach((p, i) => p.material.opacity = .8 + .08 * Math.sin(t * 4 + i)); };
  return S;
}

// SALA DE VARREDURA DO INSTITUTO VALÉRIA: escura, parede de telas (3×3) com vídeos e análises, mesas com teclados,
// a operadora na cadeira, o logotipo (círculo cortado por uma onda) no vidro jateado, luz fria azulada.
export function buildInstituto(G) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, newSet, lights, gradientBg } = G;
  const S = newSet('instituto', [0, 0, 18000], gradientBg([[0, '#04060c'], [1, '#0a1018']]));
  lights(S, { hemi: [0x4a6a9a, 0x0a0a10, .35], dir: [0x8ab0ff, .25], dpos: [2, 6, 4], box: 6 });
  const floorT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#14161c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1e222a'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 4);
  mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshPhongMaterial({ map: floorT, specular: 0x3a5a8a, shininess: 60 }), { rot: [-PI / 2, 0, 0], parent: S }).userData.nocollide = true;
  box(12, 4, .2, toon(0x101218), { pos: [0, 2, -3.2], parent: S }); [-1, 1].forEach(s => box(.2, 4, 8, toon(0x0e1016), { pos: [s * 5, 2, 0], parent: S }));
  // parede de telas: cada tela tem um canvas que o plano desenha (vídeo do FLUXO, análise, mapa, ficha)
  S.screens = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const fr = box(2.05, 1.22, .08, toon(0x1a1a1e), { pos: [-2.15 + c * 2.15, 3.0 - r * 1.28, -3.05], parent: S }); const m = mesh(new THREE.PlaneGeometry(1.95, 1.14), basic(0xffffff, { map: tx }), { pos: [-2.15 + c * 2.15, 3.0 - r * 1.28, -3.0], parent: S, shadow: false }); S.screens.push({ cv, tx, m }); }
  // mesas em U, teclados, monitores pequenos, cadeira, copo de café
  const desk = group(S, [0, 0, -.9]); box(5, .06, 1.0, toon(0x2a2e36), { pos: [0, .76, 0], parent: desk }); box(5, .74, .06, toon(0x1a1c22), { pos: [0, .37, .45], parent: desk });
  for (let i = 0; i < 3; i++) { box(.5, .03, .18, toon(0x2a2a2e), { pos: [-1.6 + i * 1.6, .8, .15], parent: desk }); const mn = group(desk, [-1.6 + i * 1.6, .8, -.3]); box(.7, .44, .04, toon(0x0a0a0c), { pos: [0, .35, 0], parent: mn }); mesh(new THREE.PlaneGeometry(.64, .38), basic([0x1a4a8a, 0x0a2a3a, 0x3a1a1a][i]), { pos: [0, .35, .025], parent: mn, shadow: false }); cyl(.02, .02, .14, toon(0x2a2a2e), { pos: [0, .07, 0], parent: mn }, 6); }
  cyl(.04, .035, .1, toon(0xf2f2f2), { pos: [1.1, .85, .2], parent: desk }, 10); desk.userData.solid = true;
  const ch = group(S, [.1, 0, .05]); box(.5, .08, .5, toon(0x1a1a1e), { pos: [0, .48, 0], parent: ch }); box(.5, .6, .08, toon(0x1a1a1e), { pos: [0, .82, .24], parent: ch }); cyl(.03, .03, .44, toon(0x6a6a6e), { pos: [0, .24, 0], parent: ch }, 6); ch.userData.seat = true; S.chair = ch;
  // logotipo no vidro jateado da lateral
  const logoT = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(200,230,255,.75)'; g.lineWidth = 22; g.beginPath(); g.arc(w / 2, h / 2, 170, 0, PI * 2); g.stroke(); g.beginPath(); for (let i = 0; i <= 60; i++) { const x = w / 2 - 200 + i * 400 / 60, y = h / 2 + Math.sin(i / 60 * PI * 3) * 60; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = 'rgba(200,230,255,.75)'; g.font = '700 40px RC'; g.textAlign = 'center'; g.fillText('INSTITUTO VALÉRIA', w / 2, h - 40); });
  mesh(new THREE.PlaneGeometry(2.2, 2.2), basic(0xffffff, { map: logoT, transparent: true }), { pos: [-4.88, 2.2, -.5], rot: [0, PI / 2, 0], parent: S, shadow: false });
  const cool = new THREE.PointLight(0x6aa0ff, 6, 8, 1.6); cool.position.set(0, 2.6, 0); S.add(cool);
  return S;
}

// QUARTO DA LIA (kitnet na Bela Vista): cama de solteiro com cobertor, janela com a cidade e a chuva, bike encostada,
// mesinha com notebook e marmitas, varal de roupa, pôster, luminária, carregador de celular.
export function buildQuarto(G, SP) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, newSet, lights, gradientBg } = G;
  const { facade, makeBike, R, pick } = SP;
  const S = newSet('quarto', [0, 0, 21000], gradientBg([[0, '#0a0c16'], [1, '#141a28']]));
  lights(S, { hemi: [0x5a6a9a, 0x2a1a14, .35], dir: [0x9ab0ff, .2], dpos: [3, 5, 3], box: 5 });
  const wallT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c8b89a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(80,60,40,${Math.random() * .08})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20, 40, 0, 0, 6.3); g.fill(); } }); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(2, 1);
  mesh(new THREE.PlaneGeometry(6, 6), toon(0x7a5a3a), { rot: [-PI / 2, 0, 0], parent: S }).userData.nocollide = true;
  box(6, 3, .1, toon(0xffffff, { map: wallT }), { pos: [0, 1.5, -2.5], parent: S }); box(.1, 3, 5, toon(0xffffff, { map: wallT }), { pos: [-3, 1.5, 0], parent: S });
  // janela com a cidade lá fora + chuva no vidro
  const cityT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#0e1220'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = i * 22 - 10, hh = 80 + Math.random() * 260; g.fillStyle = '#1a1e2a'; g.fillRect(x, h - hh, 24, hh); for (let y = h - hh + 8; y < h; y += 14) for (let xx = x + 3; xx < x + 22; xx += 7) if (Math.random() < .4) { g.fillStyle = pick(['#ffd890', '#fff0c0', '#c8e0ff']); g.fillRect(xx, y, 3, 5); } }
    g.fillStyle = '#ff2a2a'; [[60, 90], [300, 60]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, 6.3); g.fill(); }); g.strokeStyle = 'rgba(200,220,255,.3)'; for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = Math.random() * h; g.lineWidth = 1 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 10 + Math.random() * 30); g.stroke(); } });
  mesh(new THREE.PlaneGeometry(1.6, 1.2), basic(0xffffff, { map: cityT }), { pos: [1.2, 1.7, -2.44], parent: S, shadow: false }); box(1.72, .08, .14, toon(0x8a8a8e), { pos: [1.2, 1.1, -2.4], parent: S }); box(1.72, .06, .12, toon(0x8a8a8e), { pos: [1.2, 2.32, -2.4], parent: S }); box(.05, 1.2, .1, toon(0x8a8a8e), { pos: [1.2, 1.7, -2.4], parent: S });
  // cama com cobertor estampado e travesseiro
  const bed = group(S, [-1.9, 0, -.8]); box(1.0, .35, 2.0, toon(0x6a4a2a), { pos: [0, .18, 0], parent: bed }); box(.95, .18, 1.95, toon(0xf0ece4), { pos: [0, .44, 0], parent: bed });
  const blT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a5a8a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c040'; g.lineWidth = 6; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 36); g.lineTo(w, i * 36 + 20); g.stroke(); } });
  S.blanket = box(1.02, .1, 1.3, toon(0xffffff, { map: blT }), { pos: [0, .57, .3], parent: bed }); box(.6, .12, .32, toon(0xf8f4ee), { pos: [0, .58, -.75], parent: bed }); bed.userData.seat = true; S.bed = bed;
  // mesinha com notebook, marmitas empilhadas, luminária; bike encostada; pôster; varal
  const tb = group(S, [1.6, 0, -1.9]); box(1.0, .05, .55, toon(0x8a6a4a), { pos: [0, .74, 0], parent: tb }); [[-.45, -.22], [.45, -.22], [-.45, .22], [.45, .22]].forEach(([x, z]) => box(.04, .74, .04, toon(0x5a4a3a), { pos: [x, .37, z], parent: tb }));
  box(.34, .02, .24, toon(0x2a2a2e), { pos: [-.2, .77, 0], parent: tb }); const lap = box(.34, .22, .01, toon(0x2a2a2e), { pos: [-.2, .88, -.12], rot: [-.25, 0, 0], parent: tb }); mesh(new THREE.PlaneGeometry(.3, .18), basic(0x3a6aa8), { pos: [-.2, .88, -.112], rot: [-.25, 0, 0], parent: tb, shadow: false });
  for (let i = 0; i < 3; i++) box(.18, .06, .14, toon(0xc0c4c8), { pos: [.3, .8 + i * .065, 0], parent: tb }); const lm = group(tb, [.42, .77, -.15]); cyl(.06, .08, .03, toon(0x1a1a1a), { parent: lm }, 12); cyl(.01, .01, .35, toon(0x1a1a1a), { pos: [0, .18, 0], parent: lm }, 6); mesh(new THREE.ConeGeometry(.09, .12, 14, 1, true), toon(0xe8c030, { side: THREE.DoubleSide }), { pos: [0, .36, .03], rot: [.5, 0, 0], parent: lm });
  tb.userData.solid = true;
  const bk = makeBike(0x2a8ac8); bk.position.set(2.5, 0, .6); bk.rotation.y = PI / 2 + .1; S.add(bk); bk.userData.nocollide = true;
  const posterT = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8402a'; g.font = '900 54px RC'; g.textAlign = 'center'; g.fillText('BAILE', w / 2, 90); g.fillStyle = '#f2d040'; g.fillText('DA LAJE', w / 2, 150); g.fillStyle = '#fff'; g.font = '700 24px RC'; g.fillText('SÁB · 22H', w / 2, 330); });
  mesh(new THREE.PlaneGeometry(.6, .85), basic(0xffffff, { map: posterT }), { pos: [-2.93, 1.9, -.4], rot: [0, PI / 2, 0], parent: S, shadow: false });
  const lamp = new THREE.PointLight(0xffd090, 5, 5, 1.6); lamp.position.set(2.0, 1.2, -1.8); S.add(lamp); const tvb = new THREE.PointLight(0x6a9aff, 2, 4, 2); tvb.position.set(1.2, 1.6, -2); S.add(tvb);
  return S;
}
