// LUNGOTEVERE À NOITE (Ep. 2): o cais (banchina) de travertino ao pé do muraglione, a feira de verão com barracas detalhadas,
// a PASSARELA DE MADEIRA flutuante (sobre pontões) que leva ao barco-restaurante, o Tibre com reflexos, a Ponte Sisto ao fundo.
// Coordenadas locais: o rio corre ao longo de z; o cais fica em x < 0; a passarela vai de x = 0 até x = 12 (largura z ∈ [-.8, .8]).
// A passarela ondula: deck(x) = amp · sen(π·x/12) · sen(fase)  (primeiro modo, pontas presas no cais e no barco).
export function buildLungo(G) {
  const { THREE, PI, scene, mesh, group, toon, basic, box, cyl, canvasTex, glowTex, newSet, lights, gradientBg, rng, EXTRA } = G;
  const TAU = PI * 2, R = rng(1010);
  const S = newSet('lungo', [0, 0, 9000], gradientBg([[0, '#070a1c'], [.55, '#141a3a'], [1, '#2a2440']]));
  S.fog = new THREE.Fog(0x141a30, 30, 170);
  lights(S, { hemi: [0x6a78c8, 0x2a1a14, .42], dir: [0x8aa0ff, .35], dpos: [-6, 12, 8], box: 14 });
  const warm = (x, y, z, i = 10, d = 9) => { const p = new THREE.PointLight(0xffb468, i, d, 1.6); p.position.set(x, y, z); S.add(p); return p; };

  // ---------- texturas ----------
  const travT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#c8b494'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) for (let x = -(y / 128 % 2) * 96; x < w; x += 192) { const c = 170 + R() * 30 | 0; g.fillStyle = `rgb(${c + 14},${c},${c - 26})`; g.fillRect(x + 3, y + 3, 186, 122);
      for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(${R() > .5 ? '90,70,50' : '255,245,225'},${.08 + R() * .1})`; g.fillRect(x + R() * 180, y + R() * 116, 2 + R() * 10, 1 + R() * 2); } }
    g.fillStyle = 'rgba(40,30,20,.12)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(R() * w, R() * h, 30 + R() * 80, 10 + R() * 30, R(), 0, TAU); g.fill(); } });
  travT.wrapS = travT.wrapT = THREE.RepeatWrapping;
  const wallT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#b8a282'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = -(y / 64 % 2) * 64; x < w; x += 128) { const c = 150 + R() * 40 | 0; g.fillStyle = `rgb(${c + 16},${c + 2},${c - 22})`; g.fillRect(x + 2, y + 2, 124, 60); }
    for (let i = 0; i < 26; i++) { const x = R() * w; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(40,30,20,0)'); gr.addColorStop(1, 'rgba(40,30,20,.35)'); g.fillStyle = gr; g.fillRect(x, R() * h * .5, 4 + R() * 14, h); }
    g.fillStyle = 'rgba(30,60,30,.6)'; for (let i = 0; i < 900; i++) { const x = (i % 3 === 0 ? 120 : i % 3 === 1 ? 560 : 860) + (R() - .5) * 220, y = R() * h * (.3 + R() * .7); g.beginPath(); g.ellipse(x, y, 6 + R() * 8, 4 + R() * 6, R() * 3, 0, TAU); g.fill(); } });   // hera
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping;
  const plankT = canvasTex(256, 64, (g, w, h) => { const c = 110 + R() * 20 | 0; g.fillStyle = `rgb(${c + 40},${c + 6},${c - 34})`; g.fillRect(0, 0, w, h); for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(50,25,10,${.15 + R() * .2})`; g.lineWidth = 1 + R() * 2; g.beginPath(); const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R() * 8 - 4, w * .7, y + R() * 8 - 4, w, y); g.stroke(); }
    g.fillStyle = '#2a2a2a'; [[12, 16], [12, 48], [244, 16], [244, 48]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }); });
  const travM = toon(0xffffff, { map: travT }), wallM = toon(0xffffff, { map: wallT }), plankM = toon(0xffffff, { map: plankT }), darkWood = toon(0x4a2e1c), ironM = toon(0x2a2a2e), ropeM = toon(0xc8b080);

  // ---------- água do Tibre (ondinhas + reflexos das luzes) ----------
  const waterT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#0e2a30'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${R() > .8 ? '255,200,120' : '120,170,180'},${.05 + R() * .12})`; g.lineWidth = 1 + R() * 2; const x = R() * w, y = R() * h, l = 10 + R() * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } });
  waterT.wrapS = waterT.wrapT = THREE.RepeatWrapping; waterT.repeat.set(10, 10);
  S.water = mesh(new THREE.PlaneGeometry(220, 260), new THREE.MeshPhongMaterial({ map: waterT, color: 0x8ab0b8, specular: 0xffd0a0, shininess: 90, emissive: 0x06161a }), { pos: [70, -1.3, 20], rot: [-PI / 2, 0, 0], parent: S, shadow: false });
  S.water.userData.nocollide = true;
  const refl = [];   // colunas de reflexo das luzes na água
  const reflT = glowTex ? glowTex('#ffc070') : null;
  [[3, 0, '#ffc070'], [6, 0, '#ffd890'], [9, 0, '#ffc070'], [14, -2, '#ffe0a0'], [18, 3, '#ffb060'], [22, -1, '#ffe0a0'], [40, 70, '#ffe8c0'], [55, 70, '#ffe8c0'], [70, 70, '#ffe8c0']].forEach(([x, z, c], i) => {
    const m = mesh(new THREE.PlaneGeometry(.5, 7), basic(0xffffff, { map: reflT, color: new THREE.Color(c), transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending }), { pos: [x, -1.28, z + 4], rot: [-PI / 2, 0, 0], parent: S, shadow: false }); m.userData.nocollide = true; refl.push(m); });

  // ---------- cais (banchina) de travertino + meio-fio na beira da água ----------
  const quay = mesh(new THREE.BoxGeometry(14, 1.3, 120), travM, { pos: [-7, -.65, 10], parent: S }); travT.repeat.set(3, 26); quay.userData.nocollide = true;
  box(.4, .22, 120, toon(0xd8c8a8), { pos: [-.2, .11, 10], parent: S }).userData.nocollide = true;
  // argolas de amarração e cabeços de ferro na beira
  for (let z = -30; z <= 50; z += 7) { if (Math.abs(z) < 3) continue; const b = group(S, [-.45, 0, z]); cyl(.09, .12, .45, ironM, { pos: [0, .22, 0], parent: b }, 10); cyl(.14, .14, .08, ironM, { pos: [0, .46, 0], parent: b }, 12); b.userData.nocollide = true; }
  // muraglione (muralha de 10 m) com hera, escada e lampiões no alto
  const wall = mesh(new THREE.BoxGeometry(1.5, 11, 120), wallM, { pos: [-14.6, 5.5, 10], parent: S }); wallT.repeat.set(12, 1);
  // a rua do Lungotevere lá em cima (calçada + parapeito de travertino)
  box(40, .3, 120, travM, { pos: [-35.35, 10.85, 10], parent: S, shadow: false }); box(.45, 1.0, 120, toon(0xd8c8a8), { pos: [-14.05, 11.5, 10], parent: S });
  for (let z = -40; z <= 60; z += 9) { const l = group(S, [-13.6, 11, z]); cyl(.05, .07, 3.2, ironM, { pos: [0, 1.6, 0], parent: l }, 8); const gl = mesh(new THREE.SphereGeometry(.22, 12, 10), basic(0xffe8b0), { pos: [0, 3.3, 0], parent: l, shadow: false }); }
  for (let z = -40; z <= 60; z += 6) { const tr = group(S, [-17 - R() * 2, 11, z + R() * 2]); cyl(.25, .32, 4, toon(0x6a5a48), { pos: [0, 2, 0], parent: tr }, 8); for (let k = 0; k < 4; k++) mesh(new THREE.IcosahedronGeometry(1.8 + R(), 0), toon(0x2a4428), { pos: [(R() - .5) * 2, 5 + R() * 1.5, (R() - .5) * 2], parent: tr }); }   // plátanos do Lungotevere
  // rampa de descida (a passarela "nasce" ao lado dela)
  { const rp = group(S, [-12.4, 0, -12]); const steps = 22; for (let i = 0; i < steps; i++) box(2.4, .25, 1.0, travM, { pos: [0, 10.8 - i * .5, i * .95], parent: rp }); box(.15, 1, steps * .95, ironM, { pos: [1.25, 6, steps * .47], rot: [Math.atan2(11, steps * .95), 0, 0], parent: rp }); }

  // ---------- barracas da feira (lona, armação, balcão e mercadoria) ----------
  const stripeT = (c1, c2) => canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(i * 32, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, h - 8, w, 8); });
  const signT = (txt, bg, fg) => canvasTex(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = fg; g.font = '900 64px RC, sans-serif'; g.textAlign = 'center'; g.fillText(txt, w / 2, 86); });
  const FRUIT = [0xf08a20, 0xf2d040, 0xc8302a, 0x6aa040, 0x7a2a5a];
  const stall = (z, kind, c1, c2, title) => { const st = group(S, [-5.2, 0, z]); st.rotation.y = PI / 2;   // frente da barraca virada pro rio (+x)
    const W2 = 3.0, D2 = 2.0; [[-W2 / 2, -D2 / 2], [W2 / 2, -D2 / 2], [-W2 / 2, D2 / 2], [W2 / 2, D2 / 2]].forEach(([x, zz]) => cyl(.04, .04, 2.5, toon(0xd8d8d8), { pos: [x, 1.25, zz], parent: st }, 8));
    const roof = mesh(new THREE.BoxGeometry(W2 + .3, .08, D2 + .4), toon(0xffffff, { map: stripeT(c1, c2) }), { pos: [0, 2.55, 0], rot: [.12, 0, 0], parent: st });
    const val = mesh(new THREE.PlaneGeometry(W2 + .3, .35), toon(0xffffff, { map: stripeT(c1, c2), side: THREE.DoubleSide }), { pos: [0, 2.32, D2 / 2 + .2], parent: st, shadow: false });
    box(W2, .9, .7, toon(0x8a5a34), { pos: [0, .45, D2 / 2 - .4], parent: st, ol: true, olt: .006 }); box(W2 + .1, .05, .8, toon(0xe8dcc0), { pos: [0, .92, D2 / 2 - .4], parent: st });   // balcão com toalha
    const sg = mesh(new THREE.PlaneGeometry(1.6, .4), basic(0xffffff, { map: signT(title, c2, '#fff8e8') }), { pos: [0, 2.05, D2 / 2 + .21], parent: st, shadow: false });
    // cordão de lâmpadas na frente
    for (let i = 0; i < 7; i++) { const x = -W2 / 2 + i * W2 / 6, y = 2.25 - Math.sin(i / 6 * PI) * .12; mesh(new THREE.SphereGeometry(.045, 8, 6), basic(0xffe0a0), { pos: [x, y, D2 / 2 + .25], parent: st, shadow: false }); }
    // mercadoria
    const top = .95, cz = D2 / 2 - .4;
    if (kind === 'fruta') for (let c = 0; c < 4; c++) { const cx = -1.1 + c * .73; box(.6, .16, .45, toon(0xb08050), { pos: [cx, top + .08, cz], parent: st, ol: true, olt: .004 }); const col = FRUIT[c % FRUIT.length];
      for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(.055, 10, 8), toon(col), { pos: [cx - .22 + (i % 4) * .15, top + .2 + Math.floor(i / 4) * .02, cz - .12 + Math.floor(i / 4) * .12], parent: st }); }
    if (kind === 'vinho') for (let i = 0; i < 14; i++) { const g2 = group(st, [-1.3 + i * .2, top, cz + (i % 2) * .12]); cyl(.035, .035, .22, toon([0x2a4a2a, 0x4a1a24, 0x1e3a22][i % 3]), { pos: [0, .11, 0], parent: g2 }, 10); cyl(.013, .025, .08, toon(0x2a2a2a), { pos: [0, .26, 0], parent: g2 }, 8); box(.07, .06, .072, toon(0xefe4c8), { pos: [0, .1, 0], parent: g2 }); }
    if (kind === 'livro') for (let i = 0; i < 22; i++) box(.08 + R() * .05, .22 + R() * .08, .16, toon([0xa83a2a, 0x2a5a8a, 0xe0c060, 0x3a6a3a, 0xe8e0d0][i % 5]), { pos: [-1.35 + i * .125, top + .13, cz], parent: st, ol: true, olt: .003 });
    if (kind === 'lampada') for (let i = 0; i < 6; i++) { const g2 = group(st, [-1.2 + i * .48, top, cz]); cyl(.03, .08, .25, toon(0xc8a050), { pos: [0, .12, 0], parent: g2 }, 10); mesh(new THREE.SphereGeometry(.11, 12, 10), basic([0xffd890, 0xffb070, 0xfff0c0][i % 3]), { pos: [0, .34, 0], parent: g2, shadow: false }); }
    if (kind === 'gelato') { box(2.2, .3, .5, toon(0xd8e8f0, { transparent: true, opacity: .7 }), { pos: [0, top + .2, cz], parent: st }); for (let i = 0; i < 8; i++) box(.24, .1, .3, toon([0xf8e0a0, 0xf0a0b0, 0x8a5a3a, 0xa8e0a0][i % 4]), { pos: [-.95 + i * .27, top + .1, cz], parent: st }); }
    st.userData.solid = true; return st; };
  S.stalls = [stall(-16, 'livro', '#f2ead8', '#2a5a8a', 'LIBRI'), stall(-11.5, 'lampada', '#f2ead8', '#8a3a2a', 'LUCI'), stall(-7, 'vinho', '#f2ead8', '#5a1a24', 'VINI'), stall(6.5, 'fruta', '#f2ead8', '#2e6a4a', 'FRUTTA'), stall(11, 'gelato', '#f8e8f0', '#c8507a', 'GELATO'), stall(15.5, 'livro', '#f2ead8', '#3a3a6a', 'DISCHI')];
  // caixas de frutas perto da passarela (o primeiro soco do Touro atravessa uma)
  S.crate = group(S, [-1.6, 0, 2.2]); box(.62, .32, .42, toon(0xb08050), { pos: [0, .16, 0], parent: S.crate, ol: true, olt: .004 });
  S.oranges = []; for (let i = 0; i < 12; i++) { const o = mesh(new THREE.SphereGeometry(.06, 10, 8), toon(0xf08a20), { pos: [-.22 + (i % 4) * .15, .36, -.12 + Math.floor(i / 4) * .12], parent: S.crate }); o.userData.home = o.position.clone(); S.oranges.push(o); }
  S.crateBox = S.crate.children[0];
  // mesas e cadeiras de bar no cais (vida)
  for (let i = 0; i < 4; i++) { const t = group(S, [-3.4, 0, -3 - i * 2.4]); cyl(.36, .36, .04, toon(0xe8e8e8), { pos: [0, .74, 0], parent: t }, 20); cyl(.03, .03, .74, ironM, { pos: [0, .37, 0], parent: t }, 8); cyl(.2, .2, .03, ironM, { pos: [0, .015, 0], parent: t }, 16);
    mesh(new THREE.SphereGeometry(.05, 10, 8), basic(0xffd080), { pos: [0, .82, 0], parent: t, shadow: false }); t.userData.solid = true; }

  // ---------- A PASSARELA (pontões + tábuas + guarda-corpo de corda) ----------
  const NP = 72, L = 12, HW = .8;
  S.planks = new THREE.InstancedMesh(new THREE.BoxGeometry(.15, .06, HW * 2), plankM, NP); S.planks.castShadow = S.planks.receiveShadow = true; S.add(S.planks); S.planks.userData.nocollide = true;
  S.stringer = [-1, 1].map(s => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(L / 24, .14, .08), darkWood, 24); S.add(m); m.userData.nocollide = true; return { m, s }; });
  S.posts = []; for (let i = 0; i <= 6; i++) [-1, 1].forEach(s => { const p = group(S, [i * 2, 0, s * (HW - .02)]); cyl(.045, .05, 1.05, darkWood, { pos: [0, .52, 0], parent: p }, 8); mesh(new THREE.SphereGeometry(.06, 8, 6), darkWood, { pos: [0, 1.06, 0], parent: p }); p.userData.nocollide = true; S.posts.push({ p, x: i * 2, s }); });
  S.floats = []; [2, 6, 10].forEach(x => { const f = group(S, [x, -.55, 0]); cyl(.42, .42, HW * 2.2, toon(0x5a6a72), { rot: [PI / 2, 0, 0], parent: f }, 18); [-1, 1].forEach(s => cyl(.43, .43, .05, toon(0xc8302a), { pos: [0, 0, s * .7], rot: [PI / 2, 0, 0], parent: f }, 18)); f.userData.nocollide = true; S.floats.push({ f, x }); });
  const ropeGeo = () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), 48, .018, 6);
  S.ropes = []; [-1, 1].forEach(s => [1.0, .55].forEach(h => { const m = mesh(ropeGeo(), ropeM, { parent: S, shadow: false }); m.userData.nocollide = true; S.ropes.push({ m, s, h }); }));
  // luzinhas penduradas ao longo da passarela
  S.bulbs = []; for (let i = 0; i < 13; i++) { const b = mesh(new THREE.SphereGeometry(.05, 8, 6), basic(0xffe0a0), { parent: S, shadow: false }); b.userData.nocollide = true; S.bulbs.push({ b, x: i }); }
  // ---------- barco-restaurante atracado no fim da passarela ----------
  { const bt = group(S, [19, -.6, 0]); const hull = mesh(new THREE.BoxGeometry(14, 1.6, 5.2), toon(0x1e2e3a), { pos: [0, 0, 0], parent: bt, ol: true, olt: .02 }); box(14.2, .14, 5.4, toon(0xe8dcc0), { pos: [0, .82, 0], parent: bt });
    box(6, 2.2, 4.2, toon(0xf2ead8), { pos: [2.5, 2, 0], parent: bt, ol: true, olt: .01 }); for (let i = 0; i < 6; i++) [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(.7, .8), basic(0xffd890), { pos: [-.2 + i * .95, 2.1, s * 2.12], rot: [0, s > 0 ? 0 : PI, 0], parent: bt, shadow: false }));
    box(6.4, .1, 4.6, toon(0x2e6a4a), { pos: [2.5, 3.15, 0], parent: bt }); mesh(new THREE.PlaneGeometry(4, .6), basic(0xffffff, { map: signT('IL BARCONE', '#2e6a4a', '#fff8e8') }), { pos: [2.5, 3.6, 2.2], parent: bt, shadow: false });
    for (let i = 0; i < 3; i++) { const t = group(bt, [-4.5 + i * 1.6, .9, (i % 2 ? 1 : -1) * 1.2]); cyl(.4, .4, .04, toon(0xe8e8e8), { pos: [0, .74, 0], parent: t }, 18); cyl(.03, .03, .74, ironM, { pos: [0, .37, 0], parent: t }, 8); cyl(.03, .03, 2.2, toon(0xe0e0e0), { pos: [0, 1.1, 0], parent: t }, 6); mesh(new THREE.ConeGeometry(1.1, .5, 10, 1, true), toon(0xf2ead8, { side: THREE.DoubleSide }), { pos: [0, 2.2, 0], parent: t }); }
    S.boat = bt; bt.userData.nocollide = true; warm(16, 2.6, 0, 14, 12); }
  // ---------- Ponte Sisto ao fundo (4 arcos + o "occhialone"), margem oposta, cúpula de São Pedro ----------
  { const br = group(S, [40, -1.3, 75]), bm = toon(0xd8c8a8); box(90, 2.2, 9, bm, { pos: [0, 9.2, 0], parent: br, shadow: false });
    [-33, -11, 11, 33].forEach(x => { const sh = new THREE.Shape(); sh.moveTo(-11, 0); sh.lineTo(-11, 8.2); sh.lineTo(11, 8.2); sh.lineTo(11, 0); sh.lineTo(9, 0); sh.absarc(0, 0, 9, 0, PI, false); sh.lineTo(-11, 0); const g2 = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false }); mesh(g2, bm, { pos: [x, 0, -4], parent: br, shadow: false }); });
    [-22, 0, 22].forEach(x => mesh(new THREE.TorusGeometry(1.5, .35, 8, 20), bm, { pos: [x, 6.2, 4.1], parent: br, shadow: false }));
    for (let i = 0; i < 18; i++) mesh(new THREE.SphereGeometry(.25, 8, 6), basic(0xffe8c0), { pos: [-42 + i * 5, 11.2, 4.4], parent: br, shadow: false }); br.userData.nocollide = true; }
  { const fb = group(S, [92, 0, 20]); box(4, 11, 200, wallM, { pos: [0, 4.2, 0], parent: fb, shadow: false });
    const winT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c89a6a'; g.fillRect(0, 0, w, h); for (let y = 20; y < h; y += 60) for (let x = 14; x < w; x += 46) { g.fillStyle = R() > .55 ? '#ffd890' : '#3a2a28'; g.fillRect(x, y, 22, 34); g.fillStyle = '#2e5a3a'; g.fillRect(x - 6, y, 5, 34); g.fillRect(x + 23, y, 5, 34); } });
    for (let i = 0; i < 16; i++) { const hgt = 10 + R() * 8, c = [0xd8a070, 0xc87850, 0xe0b880, 0xb86848][i % 4]; const b = mesh(new THREE.BoxGeometry(6, hgt, 10 + R() * 4), toon(c, { map: winT }), { pos: [8 + R() * 6, 9.7 + hgt / 2, -80 + i * 12], parent: fb, shadow: false }); mesh(new THREE.BoxGeometry(6.4, .5, 12), toon(0xa85a3a), { pos: [8 + R() * 6, 9.9 + hgt, -80 + i * 12], parent: fb, shadow: false }); }
    const dome = group(S, [150, 0, 260]); mesh(new THREE.SphereGeometry(22, 24, 16, 0, TAU, 0, PI / 2), toon(0x9aa8b0), { pos: [0, 40, 0], parent: dome, shadow: false }); cyl(22, 22, 14, toon(0xd8c8a8), { pos: [0, 33, 0], parent: dome, shadow: false }); cyl(4, 4, 8, toon(0xd8c8a8), { pos: [0, 64, 0], parent: dome, shadow: false }); fb.userData.nocollide = dome.userData.nocollide = true; }
  // estrelas e lua
  for (let i = 0; i < 160; i++) { const a = R() * TAU, e = .25 + R() * .9; mesh(new THREE.SphereGeometry(.4 + R() * .5, 6, 4), basic(0xffffff), { pos: [Math.cos(a) * 400 * Math.cos(e), 60 + Math.sin(e) * 260, Math.sin(a) * 400 * Math.cos(e) + 100], parent: S, shadow: false }); }
  mesh(new THREE.CircleGeometry(14, 32), basic(0xfff4d8), { pos: [120, 130, 300], rot: [0, -PI * .8, 0], parent: S, shadow: false });
  // luzes quentes das barracas e da passarela
  [[-4, 2.6, -11.5], [-4, 2.6, -7], [-4, 2.6, 6.5], [-4, 2.6, 11], [3, 2.0, 0], [8.5, 2.0, 0]].forEach(([x, y, z]) => warm(x, y, z, 9, 8));

  // ---------- atualização da passarela por quadro ----------
  S.deck = { amp: 0, ph: 0 };
  S.deckY = (x) => x < 0 || x > L ? 0 : S.deck.amp * Math.sin(PI * x / L) * Math.sin(S.deck.ph);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(1, 1, 1), E = new THREE.Euler();
  S.updateDeck = (t) => {
    for (let i = 0; i < NP; i++) { const x = (i + .5) * L / NP, y = S.deckY(x), dy = S.deck.amp * PI / L * Math.cos(PI * x / L) * Math.sin(S.deck.ph); E.set(0, 0, Math.atan(dy) + Math.sin(i * 12.9898) * .01); Q.setFromEuler(E); M4.compose(V.set(x, y - .03, 0), Q, SC); S.planks.setMatrixAt(i, M4); }
    S.planks.instanceMatrix.needsUpdate = true;
    S.stringer.forEach(({ m, s }) => { for (let i = 0; i < 24; i++) { const x = (i + .5) * L / 24, y = S.deckY(x), dy = S.deck.amp * PI / L * Math.cos(PI * x / L) * Math.sin(S.deck.ph); E.set(0, 0, Math.atan(dy)); Q.setFromEuler(E); M4.compose(V.set(x, y - .1, s * HW), Q, SC); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; });
    S.posts.forEach(({ p, x }) => { p.position.y = S.deckY(x); });
    S.floats.forEach(({ f, x }) => { f.position.y = -.55 + S.deckY(x) * .9; });
    S.ropes.forEach(({ m, s, h }) => { const pts = []; for (let i = 0; i <= 24; i++) { const x = i / 24 * L, y = S.deckY(x) + h - Math.sin((x % 2) / 2 * PI) * .06; pts.push(new THREE.Vector3(x, y, s * (HW - .02))); } m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .018, 6); });
    S.bulbs.forEach(({ b, x }) => { b.position.set(x, S.deckY(x) + 1.9 - Math.sin(((x % 1) + .5) * PI) * .05, 0); });
    refl.forEach((m, i) => { m.scale.y = 1 + .15 * Math.sin(t * 1.7 + i); m.material.opacity = .38 + .1 * Math.sin(t * 2.3 + i * 1.7); });
    S.water.material.map.offset.set(t * .01, t * .025);
    if (S.boat) S.boat.position.y = -.6 + Math.sin(t * .9) * .03;
  };
  // pinos-guia de câmera e tamanho
  S.L = L; S.HW = HW;
  return S;
}

// A PONTE DE CORRENTES (gancho): torres de pedra, correntes em catenária, pendurais, tabuleiro de madeira que ondula,
// e uma tropa de soldados de casaca vermelha marchando NO PASSO.
export function buildPonte(G) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, newSet, lights, gradientBg, rng } = G;
  const TAU = PI * 2, R = rng(1831);
  const S = newSet('ponte', [0, 0, -9000], gradientBg([[0, '#c8c4b8'], [.6, '#e8d8c0'], [1, '#f0e0c8']]));
  S.fog = new THREE.Fog(0xe0d4c0, 25, 120);
  lights(S, { hemi: [0xe8e0d0, 0x5a5040, .7], dir: [0xfff0d8, .9], dpos: [10, 18, 12], box: 24 });
  const stoneM = toon(0xa8a090), woodM = toon(0x6a4a30), ironM = toon(0x2e2e32), L = 44;
  // rio e margens com campos
  mesh(new THREE.PlaneGeometry(200, 30), new THREE.MeshPhongMaterial({ color: 0x5a7a80, specular: 0xffffff, shininess: 60 }), { pos: [0, -6, 0], rot: [-PI / 2, 0, 0], parent: S, shadow: false });
  [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(200, 8, 120), toon(0x7a8a50), { pos: [0, -6, s * 75], parent: S, shadow: false });
    for (let i = 0; i < 40; i++) { const t = group(S, [(R() - .5) * 180, -2, s * (22 + R() * 60)]); cyl(.3, .4, 3, toon(0x5a4a38), { pos: [0, 1.5, 0], parent: t }, 6); mesh(new THREE.IcosahedronGeometry(2 + R() * 1.5, 0), toon([0x4a6a38, 0x5a7a40, 0x3a5a30][i % 3]), { pos: [0, 4.5, 0], parent: t }); } });
  // torres
  [-L / 2, L / 2].forEach(x => { const t = group(S, [x, 0, 0]); box(4, 16, 7, stoneM, { pos: [0, 2, 0], parent: t, ol: true, olt: .04 }); box(4.6, 1, 7.6, toon(0x989080), { pos: [0, 10.4, 0], parent: t }); box(4, 3.4, 2.2, toon(0x6a6458), { pos: [0, 2.2, 0], parent: t }); });
  // tabuleiro (segmentos) + correntes + pendurais: atualizados por quadro
  const dkT = canvasTex(256, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { const c = 95 + R() * 35 | 0; g.fillStyle = `rgb(${c + 34},${c + 4},${c - 30})`; g.fillRect(0, i * 32, w, 30); g.fillStyle = 'rgba(20,10,5,.6)'; g.fillRect(0, i * 32 + 30, w, 2); for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(50,25,10,${.15 + R() * .2})`; g.beginPath(); const y = i * 32 + R() * 30; g.moveTo(0, y); g.lineTo(w, y + R() * 4 - 2); g.stroke(); } g.fillStyle = '#1a1a1a'; [20, w - 20].forEach(x => { g.beginPath(); g.arc(x, i * 32 + 15, 3, 0, 6.3); g.fill(); }); } });
  const deckM = toon(0xffffff, { map: dkT }); const NS = 44; S.seg = []; for (let i = 0; i < NS; i++) { const m = box(L / NS + .02, .35, 4.2, deckM, { parent: S }); m.rotation.y = PI / 2; m.scale.set(4.2 / (L / NS + .02), 1, (L / NS + .02) / 4.2); S.seg.push(m); }
  S.rail = [-1, 1].map(s => { const arr = []; for (let i = 0; i < NS; i++) arr.push(box(L / NS + .02, .9, .08, toon(0x4a3424), { parent: S })); return { arr, s }; });
  S.chains = [-1, 1].map(s => { const arr = []; for (let i = 0; i < NS; i++) arr.push(box(L / NS * 1.6, .2, .2, ironM, { parent: S })); return { arr, s }; });
  S.hang = [-1, 1].map(s => { const arr = []; for (let i = 1; i < NS; i += 2) arr.push({ m: cyl(.04, .04, 1, ironM, { parent: S }, 5), i }); return { arr, s }; });
  // soldados (casaca vermelha, cinto branco cruzado, barretina preta, calça cinza)
  const red = toon(0xb02a26), white = toon(0xf0ece0), black = toon(0x161618), grey = toon(0x6a6a70), skin = toon(0xe8a070);
  S.soldiers = []; for (let i = 0; i < 24; i++) { const g = group(S, [0, 0, 0]); const body = group(g, [0, 0, 0]);
    box(.42, .62, .26, red, { pos: [0, 1.22, 0], parent: body, ol: true, olt: .01 }); box(.44, .06, .28, white, { pos: [0, 1.05, 0], parent: body }); box(.06, .66, .27, white, { pos: [.08, 1.22, 0], rot: [0, 0, .5], parent: body });
    mesh(new THREE.SphereGeometry(.15, 12, 10), skin, { pos: [0, 1.66, 0], parent: body }); cyl(.13, .14, .26, black, { pos: [0, 1.86, 0], parent: body }, 12); box(.18, .03, .1, black, { pos: [0, 1.73, .12], parent: body });
    cyl(.012, .012, 1.2, toon(0x5a3a22), { pos: [.24, 1.6, 0], parent: body }, 5);   // mosquete no ombro
    const legs = [-1, 1].map(s => { const l = group(g, [s * .11, .92, 0]); cyl(.075, .065, .62, grey, { pos: [0, -.31, 0], parent: l, ol: true, olt: .006 }, 10); cyl(.07, .075, .24, white, { pos: [0, -.72, 0], parent: l }, 10); for (let b = 0; b < 4; b++) mesh(new THREE.SphereGeometry(.012, 6, 4), toon(0x2a2a2a), { pos: [.06, -.64 - b * .05, .03], parent: l, shadow: false });
      box(.13, .09, .24, black, { pos: [0, -.88, .04], parent: l }); mesh(new THREE.SphereGeometry(.065, 10, 8), black, { pos: [0, -.88, .15], scale: [1, .7, 1], parent: l }); box(.14, .025, .27, toon(0x2a1a10), { pos: [0, -.93, .04], parent: l }); return l; });
    const arms = [-1, 1].map(s => { const a = group(body, [s * .26, 1.48, 0]); box(.11, .6, .12, red, { pos: [0, -.3, 0], parent: a }); return a; });
    S.soldiers.push({ g, body, legs, arms, row: i % 2, col: Math.floor(i / 2) }); }
  S.L = L; S.amp = 0;
  S.deckY = (x) => Math.abs(x) > L / 2 ? 0 : S.amp * Math.cos(PI * x / L) * S.osc;
  S.osc = 0;
  S.update = (t, amp, march) => { S.amp = amp; S.osc = Math.sin(t * TAU * 1.9);
    for (let i = 0; i < NS; i++) { const x = -L / 2 + (i + .5) * L / NS, y = S.deckY(x); S.seg[i].position.set(x, y, 0); S.rail.forEach(({ arr, s }) => arr[i].position.set(x, y + .6, s * 2.05));
      const cy = 9.6 - Math.cos(PI * x / L) * 8 + y * .35; S.chains.forEach(({ arr, s }) => { arr[i].position.set(x, cy, s * 2.3); arr[i].rotation.z = Math.atan(PI * 8 / L * Math.sin(PI * x / L)); }); }
    S.hang.forEach(({ arr, s }) => arr.forEach(({ m, i }) => { const x = -L / 2 + (i + .5) * L / NS, y = S.deckY(x), cy = 9.6 - Math.cos(PI * x / L) * 8 + y * .35; m.position.set(x, (cy + y) / 2, s * 2.3); m.scale.y = Math.max(.1, cy - y); }));
    S.soldiers.forEach((s) => { const x = -L / 2 + 3 + s.col * 1.1 + march, ph = t * TAU * .95, y = S.deckY(x); s.g.position.set(x, y + .17, (s.row ? .7 : -.7)); s.g.rotation.y = PI / 2;
      s.legs[0].rotation.x = Math.sin(ph) * .45; s.legs[1].rotation.x = -Math.sin(ph) * .45; s.arms[0].rotation.x = -Math.sin(ph) * .35; s.arms[1].rotation.x = Math.sin(ph) * .35; s.body.position.y = Math.abs(Math.cos(ph)) * .04; });
  };
  return S;
}
