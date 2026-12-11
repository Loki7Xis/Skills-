// LIBERDADE À NOITE, COM GAROA: Rua Galvão Bueno (rua ao longo de z; calçadas em |x| ∈ [4, 7]; fachadas em x = ±7).
// Postes vermelhos com três luminárias em forma de sino (suzuran), lanternas vermelhas penduradas, o portal vermelho,
// fachadas com letreiros em japonês e português, fiação, motos e carros estacionados (placa Mercosul), e a
// PASTELARIA DA DONA MITSUKO por dentro (frente aberta em x = -7, z ∈ [-2.5, 2.5], fundo até x = -12).
export function buildLiberdade(G, SP, V) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, glowTex, newSet, lights, gradientBg } = G, TAU = PI * 2;
  const { facade, sign, wire, pole, makeMoto, R, pick } = SP;
  const S = newSet('liberdade', [0, 0, 12000], gradientBg([[0, '#0a0c1e'], [.6, '#1a1830'], [1, '#3a2030']]));
  S.fog = new THREE.Fog(0x2a1c26, 18, 75);
  lights(S, { hemi: [0x7080c8, 0x3a1a14, .42], dir: [0x9aa8ff, .3], dpos: [-4, 14, 10], box: 16 });
  const warm = (x, y, z, i = 10, d = 10, c = 0xffb070) => { const p = new THREE.PointLight(c, i, d, 1.7); p.position.set(x, y, z); S.add(p); return p; };
  // ---------- asfalto molhado (reflexos), faixas, bueiros; calçadas de concreto com ladrilho ----------
  const asphT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#26262c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},${R() * .07})`; g.fillRect(R() * w, R() * h, 2, 2); }
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(80,90,120,.18)'; g.beginPath(); g.ellipse(R() * w, R() * h, 20 + R() * 70, 8 + R() * 20, R(), 0, TAU); g.fill(); } });
  asphT.wrapS = asphT.wrapT = THREE.RepeatWrapping; asphT.repeat.set(2, 20);
  const road = mesh(new THREE.PlaneGeometry(8, 130), new THREE.MeshPhongMaterial({ map: asphT, color: 0xa0a0a8, specular: 0xffc890, shininess: 70 }), { pos: [0, 0, -10], rot: [-PI / 2, 0, 0], parent: S });
  for (let z = -70; z < 50; z += 4) box(.12, .01, 2, basic(0xe8d870), { pos: [0, .01, z], parent: S, shadow: false });
  const walkT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9a948a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${R() * .08})`; g.fillRect(R() * w, R() * h, 3, 3); } });
  walkT.wrapS = walkT.wrapT = THREE.RepeatWrapping; walkT.repeat.set(2, 40);
  [-1, 1].forEach(s => { const sw = mesh(new THREE.BoxGeometry(3, .16, 130), new THREE.MeshPhongMaterial({ map: walkT, specular: 0x886644, shininess: 30 }), { pos: [s * 5.5, .08, -10], parent: S }); sw.userData.nocollide = true; box(.18, .18, 130, toon(0xb8b2a8), { pos: [s * 4.05, .09, -10], parent: S }).userData.nocollide = true; });
  // poças (reflexos das lanternas)
  S.puddles = []; for (let i = 0; i < 9; i++) { const p = mesh(new THREE.CircleGeometry(.6 + R() * .9, 24), new THREE.MeshPhongMaterial({ color: 0x1a1a24, specular: 0xffd0a0, shininess: 200, transparent: true, opacity: .8 }), { pos: [(R() - .5) * 6, .012, -40 + i * 9 + R() * 4], rot: [-PI / 2, 0, 0], parent: S, shadow: false }); p.scale.set(1.4, .7, 1); p.userData.nocollide = true; S.puddles.push(p); }
  // ---------- fachadas (dois lados), térreo com lojas e letreiros ----------
  const SHOPS = [[['ラーメン', 'LÁMEN · 拉麺'], '#c8102e'], [['書店', 'LIVRARIA SAKURA'], '#2a3a6a'], [['薬局', 'FARMÁCIA'], '#2a7a4a'], [['居酒屋', 'IZAKAYA TORI'], '#3a1a1a'], [['和菓子', 'DOCES JAPONESES'], '#e8a0b0'], [['カラオケ', 'KARAOKÊ 24H'], '#6a2a8a'], [['寿司', 'SUSHI · TEMAKI'], '#1a1a1a'], [['雑貨', 'PRESENTES 1,99'], '#e8c030'], [['美容室', 'SALÃO MIKA'], '#c84a7a']];
  let si = 0;
  [-1, 1].forEach(s => { for (let z = -70; z < 45; ) { const w = 7 + R() * 6, h = 9 + R() * 14, cx = s * (7 + .5), cz = z + w / 2;
      if (s < 0 && cz > -6 && cz < 6) { z += w; continue; }   // vão da pastelaria (montada abaixo)
      const bld = group(S, [cx, 0, cz]); const ft = facade({ rows: Math.round(h / 2.9), cols: Math.max(3, Math.round(w / 2.4)) }); ft.wrapS = THREE.RepeatWrapping;
      mesh(new THREE.BoxGeometry(1, h, w), [toon(0x8a8478), toon(0x8a8478), toon(0x6a645a), toon(0x6a645a), toon(0xffffff, { map: ft }), toon(0xffffff, { map: ft })], { pos: [0, h / 2, 0], rot: [0, s > 0 ? PI / 2 * 0 : 0, 0], parent: bld });
      const fr = mesh(new THREE.PlaneGeometry(w, h - 3.6), toon(0xffffff, { map: ft }), { pos: [-s * .51, h / 2 + 1.8, 0], rot: [0, -s * PI / 2, 0], parent: bld, shadow: false });
      // térreo: vitrine iluminada, porta de enrolar meio aberta, letreiro, toldo
      const [txt, bg] = SHOPS[si++ % SHOPS.length]; const lojaT = canvasTex(512, 256, (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#fff0d0'); gr.addColorStop(1, '#e8b878'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
        for (let k = 0; k < 18; k++) { g.fillStyle = pick(['#c8302a', '#2a5a9a', '#e8c030', '#3a8a4a', '#f0f0f0', '#7a3a8a']); g.fillRect(20 + (k % 9) * 52, 40 + Math.floor(k / 9) * 70, 40, 52); } g.fillStyle = 'rgba(60,50,40,.9)'; g.fillRect(0, 0, W2, 18); g.strokeStyle = '#555'; g.lineWidth = 3; for (let y = 4; y < 18; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(W2, y); g.stroke(); } });
      mesh(new THREE.PlaneGeometry(w - .6, 2.6), basic(0xffffff, { map: lojaT }), { pos: [-s * .52, 1.4, 0], rot: [0, -s * PI / 2, 0], parent: bld, shadow: false });
      mesh(new THREE.PlaneGeometry(Math.min(w - 1, 5), 1.1), basic(0xffffff, { map: sign(txt, { bg }) }), { pos: [-s * .56, 3.3, 0], rot: [0, -s * PI / 2, 0], parent: bld, shadow: false });
      if (R() < .6) { const tl = mesh(new THREE.BoxGeometry(1.1, .06, w - .4), toon(pick([0xc8302a, 0x2a5a3a, 0x3a3a5a])), { pos: [-s * 1.0, 2.75, 0], rot: [0, 0, s * .25], parent: bld }); tl.userData.nocollide = true; }
      // letreiro vertical (bandeira) em japonês
      if (R() < .55) { const vt = canvasTex(96, 384, (g, W2, H2) => { g.fillStyle = pick(['#c8102e', '#f2f2ee', '#1a1a2a', '#e8c030']); g.fillRect(0, 0, W2, H2); g.fillStyle = g.fillStyle === '#f2f2ee' ? '#c8102e' : '#fff8e8'; g.font = '900 64px IPAGothic'; g.textAlign = 'center'; const k2 = pick(['食堂', '中華', '日本茶', '雑貨店', '甘味', '酒場']); [...k2].forEach((ch, j) => g.fillText(ch, W2 / 2, 80 + j * 90)); });
        const v = mesh(new THREE.PlaneGeometry(.5, 2.0), basic(0xffffff, { map: vt, side: THREE.DoubleSide }), { pos: [-s * 1.3, 5.2, -w / 2 + 1], rot: [0, 0, 0], parent: bld, shadow: false }); v.userData.nocollide = true; warm(cx - s * 1.5, 5.2, cz - w / 2 + 1, 2.5, 4, 0xffd0a0); }
      bld.userData.solid = true; z += w; } });
  // ---------- postes vermelhos com 3 luminárias de sino (suzuran) + lanternas penduradas atravessando a rua ----------
  const red = toon(0xc0141e), cap = toon(0x9a0e16);
  S.lamps = []; for (let z = -66; z <= 40; z += 11) [-1, 1].forEach(s => { const lp = group(S, [s * 4.35, 0, z + (s > 0 ? 5.5 : 0)]);
    cyl(.09, .12, 4.6, red, { pos: [0, 2.3, 0], parent: lp, ol: true, olt: .01 }, 12); cyl(.16, .18, .3, red, { pos: [0, .15, 0], parent: lp }, 12);
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .3, arm = group(lp, [0, 4.6, 0]); const ax = Math.cos(a) * .38, az = Math.sin(a) * .38; box(.04, .04, .4, red, { pos: [ax / 2, .08, az / 2], rot: [0, -a + PI / 2, 0], parent: arm });
      const bell = group(arm, [ax, -.05, az]); mesh(new THREE.CylinderGeometry(.05, .17, .26, 16, 1, true), toon(0xc0141e, { side: THREE.DoubleSide }), { parent: bell }); mesh(new THREE.SphereGeometry(.13, 14, 10), basic(0xfff2d0), { pos: [0, -.12, 0], parent: bell, shadow: false }); }
    mesh(new THREE.ConeGeometry(.12, .3, 12), cap, { pos: [0, 4.95, 0], parent: lp }); lp.userData.nocollide = false; S.lamps.push(lp); });
  for (let z = -60; z <= 36; z += 22) warm(0, 4.4, z, 14, 13, 0xffc890);
  // lanternas de papel vermelhas penduradas em cabos que cruzam a rua
  for (let z = -56; z <= 36; z += 7) { wire(S, [-6.5, 6.6, z], [6.5, 6.6, z], .55, .008, 0x222222);
    for (let i = 0; i < 7; i++) { const x = -5.4 + i * 1.8, y = 6.6 - Math.sin((x + 6.5) / 13 * PI) * .55 - .45; const ln = group(S, [x, y, z]); const lb = mesh(new THREE.SphereGeometry(.22, 14, 10), basic(0xd02030), { parent: ln, shadow: false }); lb.scale.y = 1.25;
      [-.24, .24].forEach(dy => cyl(.12, .12, .05, toon(0x1a1a1a), { pos: [0, dy, 0], parent: ln }, 10)); mesh(new THREE.SphereGeometry(.12, 10, 8), basic(0xffd890, { transparent: true, opacity: .6 }), { parent: ln, shadow: false }); ln.userData.nocollide = true; } }
  // fiação dos postes (o emaranhado paulistano)
  const poles = []; for (let z = -62; z <= 40; z += 16) [-1, 1].forEach(s => poles.push(pole(S, [s * 4.6, 0, z + (s > 0 ? 8 : 0)]).userData.top));
  for (let i = 0; i < poles.length - 2; i++) for (let k = 0; k < 4; k++) { const a = poles[i], b = poles[i + 2]; wire(S, [a[0] + (k - 1.5) * .35, a[1] - (k % 2) * .8, a[2]], [b[0] + (k - 1.5) * .35, b[1] - (k % 2) * .8, b[2]], .4 + k * .12, .01); }
  // ---------- o portal vermelho no fim da rua ----------
  { const tg = group(S, [0, 0, -64]); [-1, 1].forEach(s => cyl(.32, .36, 7.4, red, { pos: [s * 4.2, 3.7, 0], parent: tg, ol: true, olt: .02 }, 18)); box(11.4, .45, .6, red, { pos: [0, 7.0, 0], parent: tg, ol: true, olt: .02 });
    const top = mesh(new THREE.BoxGeometry(12.6, .5, .9), toon(0x1a1a1a), { pos: [0, 7.6, 0], parent: tg }); box(9.6, .35, .4, red, { pos: [0, 6.0, 0], parent: tg }); box(.9, 1.1, .2, toon(0x1a1a1a), { pos: [0, 6.6, .3], parent: tg });
    mesh(new THREE.PlaneGeometry(.7, .9), basic(0xffffff, { map: sign(['自由'], { bg: '#1a1a1a', fg: '#f2d040', w: 128, h: 160, border: '#f2d040' }) }), { pos: [0, 6.6, .41], parent: tg, shadow: false }); tg.userData.nocollide = true; }
  // ---------- veículos estacionados (paralelos ao meio-fio, mão certa, longe da pastelaria e das esquinas) + motos ----------
  const VEH = [];
  [['compacto', 0xe8e8ec, 'FGT3B27', 1, -30], ['sedan', 0x2a2a34, 'QKR8A41', 1, -20], ['compacto', 0xb82a2a, 'BRA2E19', -1, -36], ['sedan', 0x9aa0a8, 'EMT7C55', 1, 14], ['compacto', 0x3a5a8a, 'RTU4D08', -1, 22]].forEach(([t, c, pl, s, z]) => {
    const v = V.makeVehicle(t, c, pl, { br: true }); v.position.set(s * (4.05 - .3 - V.VEH_SPEC[t].W / 2), 0, z); v.rotation.y = s > 0 ? PI / 2 : -PI / 2; S.add(v); VEH.push(v); });
  S.motos = [[3.2, 10.5], [3.25, 12.2]].map(([x, z], i) => { const m = makeMoto([0x2a5ab8, 0xe8e8e8][i], i ? 'RANGO' : 'ENTREGAS'); m.position.set(x, 0, z); m.rotation.y = -PI / 2 + .25; m.rotation.z = .12; S.add(m); return m; });
  // a moto do motoboy que filma (parada no farol do outro lado da rua, de frente pra pastelaria)
  S.motoFilm = makeMoto(0xd02a2a, 'ENTREGAS'); S.motoFilm.position.set(2.0, 0, 5.6); S.motoFilm.rotation.y = PI / 2; S.add(S.motoFilm);
  // semáforo
  { const sm = group(S, [4.3, 0, 7.5]); cyl(.07, .08, 3.4, toon(0x2a2a2a), { pos: [0, 1.7, 0], parent: sm }, 8); box(.32, .9, .3, toon(0x1a1a1a), { pos: [0, 3.5, 0], parent: sm }); [[3.78, 0x3a0a0a], [3.5, 0x3a2a0a], [3.22, 0x0a3a0a]].forEach(([y, c], i) => mesh(new THREE.CircleGeometry(.1, 14), basic(i === 0 ? 0xff2a1a : c), { pos: [-.16, y, 0], rot: [0, -PI / 2, 0], parent: sm, shadow: false })); }

  // =====================================================================
  // A PASTELARIA DA DONA MITSUKO (por dentro): azulejo branco, balcão de inox com estufa de pastéis, o TACHO DE ÓLEO
  // no fogão industrial, coifa, cardápio, moenda de caldo de cana, geladeira de refrigerante, banquinhos, porta de enrolar aberta.
  // =====================================================================
  const P = group(S, [-7, 0, 0]); S.past = P;
  const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#eef0ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8bcb8'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } g.fillStyle = 'rgba(160,120,60,.1)'; for (let i = 0; i < 30; i++) g.fillRect(R() * w, R() * h, 20, 3); });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(4, 3);
  const floorT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#c8382a' : '#e8e0d0'; g.fillRect(i * 32, j * 32, 32, 32); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  mesh(new THREE.PlaneGeometry(5.2, 5.2), toon(0xffffff, { map: floorT }), { pos: [-2.6, .02, 0], rot: [-PI / 2, 0, 0], parent: P }).userData.nocollide = true;
  mesh(new THREE.PlaneGeometry(5.2, 3.6), toon(0xffffff, { map: tileT }), { pos: [-5.2, 1.8, 0], rot: [0, PI / 2, 0], parent: P });
  [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(5.2, 3.6), toon(0xffffff, { map: tileT }), { pos: [-2.6, 1.8, s * 2.6], rot: [0, s > 0 ? PI : 0, 0], parent: P }));
  mesh(new THREE.PlaneGeometry(5.2, 5.2), toon(0xe8e4dc), { pos: [-2.6, 3.6, 0], rot: [PI / 2, 0, 0], parent: P });
  [-1, 1].forEach(s => box(.5, 3.6, .3, toon(0x9a948a), { pos: [0, 1.8, s * 2.75], parent: P }));
  // porta de enrolar recolhida + letreiro grande
  box(.4, .5, 5.6, toon(0x8a8e92), { pos: [.15, 3.75, 0], parent: P }); for (let k = 0; k < 4; k++) box(.42, .02, 5.6, toon(0x6a6e72), { pos: [.15, 3.55 + k * .12, 0], parent: P });
  mesh(new THREE.PlaneGeometry(5.4, 1.3), basic(0xffffff, { map: sign(['PASTELARIA MITSUKO', 'パステル · CALDO DE CANA'], { bg: '#e8c030', fg: '#a8101a', w: 1024, h: 256, border: '#a8101a' }) }), { pos: [.37, 4.65, 0], rot: [0, PI / 2, 0], parent: P, shadow: false });
  warm(-7 + .8, 4.6, 0, 4, 5, 0xffe090);
  // balcão de inox em L com estufa de pastéis (vidro, pastéis dourados, guardanapos, molhos)
  const inox = new THREE.MeshPhongMaterial({ color: 0xc8ccd0, specular: 0xffffff, shininess: 120 });
  const counter = group(P, [-1.3, 0, -.6]); mesh(new THREE.BoxGeometry(.7, 1.0, 3.2), inox, { pos: [0, .5, 0], parent: counter }); box(.8, .05, 3.3, toon(0x9aa0a6), { pos: [0, 1.02, 0], parent: counter });
  const est = group(counter, [0, 1.05, -.6]); mesh(new THREE.BoxGeometry(.6, .45, 1.4), new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: .25, shininess: 150, specular: 0xffffff, depthWrite: false }), { pos: [0, .23, 0], parent: est });
  for (let i = 0; i < 10; i++) { const ps = mesh(new THREE.CylinderGeometry(.11, .11, .04, 3, 1, false, 0, PI), toon(0xe0a040), { pos: [-.12 + (i % 2) * .22, .1 + Math.floor(i / 5) * .14, -.5 + (i % 5) * .25], rot: [PI / 2, 0, PI / 2], parent: est }); ps.scale.set(1.3, 1, 1); }
  [[.1, .1, 0xc8302a], [.15, .1, 0xe8c030]].forEach(([dx, , c], i) => { cyl(.035, .035, .18, toon(c), { pos: [-.15, 1.14, .9 + i * .1], parent: counter }, 10); });
  box(.18, .12, .1, toon(0xf4f4f4), { pos: [-.2, 1.1, 1.2], parent: counter });
  counter.userData.solid = true;
  // fogão industrial + TACHO DE ÓLEO + coifa inox (o fogo nasce aqui)
  const stove = group(P, [-4.4, 0, -.2]); box(.9, .85, 1.4, toon(0x2a2a2e), { pos: [0, .42, 0], parent: stove }); box(.92, .04, 1.42, toon(0x4a4a4e), { pos: [0, .86, 0], parent: stove });
  S.tacho = group(stove, [0, .88, .2]); mesh(new THREE.CylinderGeometry(.36, .28, .2, 24, 1, true), toon(0x5a5a60, { side: THREE.DoubleSide }), { pos: [0, .1, 0], parent: S.tacho }); mesh(new THREE.CircleGeometry(.33, 24), new THREE.MeshPhongMaterial({ color: 0xc89030, specular: 0xffe0a0, shininess: 100 }), { pos: [0, .16, 0], rot: [-PI / 2, 0, 0], parent: S.tacho, shadow: false });
  [-1, 1].forEach(s => box(.12, .03, .03, toon(0x2a2a2a), { pos: [s * .42, .18, 0], parent: S.tacho }));
  box(.3, .2, .3, toon(0x3a3a3e), { pos: [0, .95, -.45], parent: stove });
  const hood = group(P, [-4.5, 2.6, -.5]); mesh(new THREE.CylinderGeometry(.35, 1.0, .6, 4, 1, true), new THREE.MeshPhongMaterial({ color: 0xb8bcc0, specular: 0xffffff, shininess: 90, side: THREE.DoubleSide }), { rot: [0, PI / 4, 0], parent: hood }); box(.5, .9, .5, inox, { pos: [0, .75, 0], parent: hood });
  stove.userData.solid = true;
  // cardápio na parede do fundo
  const menuT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#1a1a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d040'; g.font = '900 44px RC'; g.textAlign = 'center'; g.fillText('CARDÁPIO', w / 2, 52); g.textAlign = 'left'; g.font = '700 30px RC';
    [['PASTEL CARNE', '9,00'], ['PASTEL QUEIJO', '9,00'], ['PASTEL PIZZA', '10,00'], ['PASTEL FRANGO', '10,00'], ['ESPECIAL MITSUKO', '14,00'], ['CALDO DE CANA', '8,00']].forEach(([a, b], i) => { g.fillStyle = '#f4f0e8'; g.fillText(a, 30, 110 + i * 44); g.fillStyle = '#ff7a4a'; g.textAlign = 'right'; g.fillText('R$ ' + b, w - 30, 110 + i * 44); g.textAlign = 'left'; }); });
  mesh(new THREE.PlaneGeometry(2.0, 1.5), basic(0xffffff, { map: menuT }), { pos: [-5.18, 2.5, -1.2], rot: [0, PI / 2, 0], parent: P, shadow: false });
  // moenda de caldo de cana (verde), canas encostadas
  const mo = group(P, [-.8, 0, 1.9]); box(.55, .9, .5, toon(0x2a7a3a), { pos: [0, .45, 0], parent: mo, ol: true, olt: .006 }); cyl(.12, .12, .5, toon(0x9aa0a6), { pos: [0, 1.0, 0], rot: [PI / 2, 0, 0], parent: mo }, 14); box(.3, .1, .2, toon(0x9aa0a6), { pos: [.25, .8, 0], parent: mo });
  for (let i = 0; i < 6; i++) { const c = cyl(.025, .03, 2.2, toon(0x9aa840), { pos: [-.35 + i * .05, 1.1, -.3 + (i % 2) * .05], rot: [0, 0, .12 + i * .02], parent: mo }, 6); } mo.userData.solid = true;
  // geladeira de refrigerante com porta de vidro (latas coloridas, luz fria)
  const fr = group(P, [-4.85, 0, -1.9]); box(.7, 2.0, .7, toon(0xd8282a), { pos: [0, 1.0, 0], parent: fr }); const glassF = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#d8f0ff'; g.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { g.fillStyle = pick(['#c8202a', '#2a8a3a', '#e8a020', '#1a4aa8', '#f0f0f0', '#3a1a10']); g.fillRect(10 + c * 28, 20 + r * 46, 22, 34); } g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, 20, h); });
  mesh(new THREE.PlaneGeometry(.6, 1.7), basic(0xffffff, { map: glassF }), { pos: [.36, 1.05, 0], rot: [0, PI / 2, 0], parent: fr, shadow: false }); fr.userData.solid = true;
  // banquinhos vermelhos na calçada em frente
  S.stools = [[.9, -1.2], [.9, -.3], [.9, .6]].map(([x, z]) => { const st = group(P, [x, 0, z]); cyl(.18, .18, .05, toon(0xc82a2a), { pos: [0, .62, 0], parent: st }, 16); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = cyl(.015, .015, .62, toon(0x9aa0a6), { pos: [a * .1, .31, b * .1], parent: st }, 5); }); st.userData.nocollide = true; return st; });
  warm(-9.2, 3.2, 0, 5, 7, 0xfff0d0); warm(-9.2, 3.2, 1.6, 2.5, 5, 0xfff0d0);
  // ---------- garoa: estrias de chuva instanciadas ao redor da câmera ----------
  const NR = 1400; S.rain = new THREE.InstancedMesh(new THREE.BoxGeometry(.006, .32, .006), basic(0xc8d8ff, { transparent: true, opacity: .35 }), NR); S.rain.frustumCulled = false; S.add(S.rain); S.rain.userData.nocollide = true;
  const RP = []; for (let i = 0; i < NR; i++) RP.push([R() * 30 - 15, R() * 14, R() * 30 - 15, .7 + R() * .6]);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .12)), SC = new THREE.Vector3(1, 1, 1), VV = new THREE.Vector3();
  S.update = (t, camLocal) => { for (let i = 0; i < NR; i++) { const [x, y, z, sp] = RP[i]; const yy = ((y - t * 9 * sp) % 14 + 14) % 14; M4.compose(VV.set(camLocal.x + x, yy, camLocal.z + z), Q, SC); S.rain.setMatrixAt(i, M4); } S.rain.instanceMatrix.needsUpdate = true;
    S.puddles.forEach((p, i) => { p.material.opacity = .72 + .1 * Math.sin(t * 3 + i); }); };
  S.walkX = 5.5;   // calçada do lado do semáforo
  return S;
}
