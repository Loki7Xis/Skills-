// ROMA (Trastevere) — beco ao entardecer: fachadas em ocre/terracota/salmão com persianas verdes, varandas com gerânios, hera,
// varal, cordão de lâmpadas cruzando o beco, calçamento de sampietrini, "nasone" (bebedouro de ferro), lambreta, mesas na calçada,
// a fachada da ENOTECA DA IDA com luz quente saindo da porta, e uma cúpula no fim do beco contra o céu laranja-rosado.
export function buildRoma(G) {
  const { THREE, PI, newSet, gradientBg, canvasTex, glowTex, mesh, group, toon, basic, box, cyl, lights, makeParticles, rng } = G;
  const TAU = PI * 2, R = rng(731);
  const S = newSet('roma', [7000, 0, 0], gradientBg([[0, '#1e2350'], [.35, '#5a4a7a'], [.62, '#e08a6a'], [.8, '#f6b87a'], [1, '#ffd9a0']]));
  S.fog = new THREE.Fog(0xb07a78, 30, 120);

  // ---------- texturas ----------
  const cobT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#3a3634'; g.fillRect(0, 0, w, w);
    // sampietrini em leque (arcos)
    for (let row = 0; row < 26; row++) for (let i = 0; i < 26; i++) { const s = 40, x = i * s + (row % 2) * s / 2 + (R() - .5) * 4, y = row * s + Math.sin(i * .6) * 6;
      const c = 70 + R() * 40 | 0; g.fillStyle = `rgb(${c + 6},${c},${c - 4})`; g.beginPath(); g.roundRect(x + 2, y + 2, s - 5, s - 5, 8); g.fill();
      g.fillStyle = 'rgba(255,235,210,.12)'; g.beginPath(); g.roundRect(x + 4, y + 3, s - 12, 6, 3); g.fill(); } });
  cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.repeat.set(3, 9);
  // fachada romana: reboco manchado, janelas com persianas verdes, molduras, cornija, porta em arco no térreo
  const facade = (base, wins, floors, seed, shop = null) => canvasTex(1024, 1536, (g, w, h) => { const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,240,210' : '90,50,30'},${.04 + r() * .07})`; g.beginPath(); g.ellipse(r() * w, r() * h, 40 + r() * 160, 30 + r() * 120, r() * 3, 0, TAU); g.fill(); }
    const gr = g.createLinearGradient(0, h * .6, 0, h); gr.addColorStop(0, 'rgba(60,30,20,0)'); gr.addColorStop(1, 'rgba(60,30,20,.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);   // umidade embaixo
    g.fillStyle = 'rgba(255,245,225,.55)'; g.fillRect(0, 40, w, 26); g.fillStyle = 'rgba(70,40,30,.25)'; g.fillRect(0, 66, w, 8);          // cornija
    const fh = (h - 420) / floors;
    for (let f = 0; f < floors; f++) for (let i = 0; i < wins; i++) { const cx = (i + .5) * w / wins, y = 110 + f * fh, ww = 120, wh = fh * .62;
      g.fillStyle = 'rgba(255,245,225,.6)'; g.fillRect(cx - ww / 2 - 14, y - 14, ww + 28, wh + 28);
      const lit = r() > .55; g.fillStyle = lit ? '#ffcf7a' : '#2a2430'; g.fillRect(cx - ww / 2, y, ww, wh);
      if (lit) { g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(cx - ww / 2 + 8, y + 8, ww - 16, wh * .3); }
      g.strokeStyle = '#e8e0d0'; g.lineWidth = 6; g.strokeRect(cx - ww / 2, y, ww, wh); g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y + wh); g.stroke();
      // persianas verdes abertas (ripas)
      [-1, 1].forEach(sd => { const sx = cx + sd * (ww / 2 + 32); const open = r() > .3; if (!open) return; g.fillStyle = '#3e6a4a'; g.fillRect(sx - 30, y - 4, 60, wh + 8); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < wh; k += 12) g.fillRect(sx - 30, y + k, 60, 4); });
      if (r() > .55) { g.fillStyle = '#3e6a4a'; for (let k = 0; k < wh; k += 12) { g.fillRect(cx - ww / 2, y + k, ww, 7); } }        // fechada
      g.fillStyle = 'rgba(255,245,225,.65)'; g.fillRect(cx - ww / 2 - 22, y + wh + 10, ww + 44, 16); }                                  // peitoril
    // térreo: arco e portas
    const gy = h - 360; g.fillStyle = 'rgba(255,245,225,.35)'; g.fillRect(0, gy - 20, w, 14);
    if (shop) { g.fillStyle = '#2a160e'; g.beginPath(); g.moveTo(w * .22, h); g.lineTo(w * .22, gy + 120); g.arc(w * .5, gy + 120, w * .28, PI, TAU); g.lineTo(w * .78, h); g.fill();
      const lg = g.createRadialGradient(w * .5, h - 120, 20, w * .5, h - 120, w * .3); lg.addColorStop(0, '#ffe2a0'); lg.addColorStop(1, '#c8742a'); g.fillStyle = lg; g.beginPath(); g.moveTo(w * .25, h); g.lineTo(w * .25, gy + 130); g.arc(w * .5, gy + 130, w * .25, PI, TAU); g.lineTo(w * .75, h); g.fill();
      g.fillStyle = 'rgba(60,30,10,.75)'; for (let k = 0; k < 5; k++) g.fillRect(w * .28 + k * w * .1, h - 200, 10, 200);   // prateleiras/garrafas na contraluz
      for (let k = 0; k < 18; k++) { g.fillStyle = ['#3a1a14', '#1e3a22', '#4a1a24'][k % 3]; g.fillRect(w * .3 + (k % 9) * w * .045, h - 190 + Math.floor(k / 9) * 70, 16, 50); }
      g.fillStyle = '#1e3a2a'; g.fillRect(w * .18, gy - 110, w * .64, 80); g.fillStyle = '#f4d68a'; g.font = '900 54px serif'; g.textAlign = 'center'; g.fillText(shop, w * .5, gy - 52); }
    else { g.fillStyle = '#4a2a1c'; g.beginPath(); g.moveTo(w * .35, h); g.lineTo(w * .35, gy + 130); g.arc(w * .5, gy + 130, w * .15, PI, TAU); g.lineTo(w * .65, h); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(w * .35 + k * w * .075, gy + 60); g.lineTo(w * .35 + k * w * .075, h); g.stroke(); } }
    // hera subindo pela quina
    if (r() > .4) { const x0 = r() > .5 ? 30 : w - 160; for (let i = 0; i < 260; i++) { g.fillStyle = ['#2e5a2a', '#3f7a34', '#24461f'][i % 3]; g.beginPath(); g.ellipse(x0 + r() * 130, h - r() * h * .7 * Math.sqrt(r()), 10 + r() * 12, 7 + r() * 8, r() * 3, 0, TAU); g.fill(); } }
    // cano de descida pintado + braçadeiras
    { const px = r() > .5 ? w - 60 : 50; g.fillStyle = '#6a5a4a'; g.fillRect(px, 70, 22, h - 70); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(px + 4, 70, 5, h - 70); for (let y = 200; y < h; y += 220) { g.fillStyle = '#3a3028'; g.fillRect(px - 6, y, 34, 12); } }
    // placa de rua em mármore (como as de Roma)
    if (r() > .35) { const px = 120 + r() * (w - 420), py = h - 520; g.fillStyle = '#efe8dc'; g.fillRect(px, py, 300, 90); g.strokeStyle = '#b8ab98'; g.lineWidth = 6; g.strokeRect(px + 6, py + 6, 288, 78);
      g.fillStyle = '#3a3028'; g.font = '700 26px serif'; g.textAlign = 'center'; g.fillText(['VICOLO DELLA LUNA', 'VIA DEL MORO', 'VICOLO DEL CEDRO', 'PIAZZA DI SAN COSIMATO'][Math.floor(r() * 4)], px + 150, py + 52); g.font = '400 16px serif'; g.fillText('RIONE XIII · TRASTEVERE', px + 150, py + 74); }
    // número da casa, campainhas e caixa de correio junto à porta
    { const dx = shop ? w * .84 : w * .7, dy = h - 300; g.fillStyle = '#e8e0d0'; g.fillRect(dx, dy, 56, 40); g.fillStyle = '#2a2220'; g.font = '900 30px serif'; g.textAlign = 'center'; g.fillText(String(10 + Math.floor(r() * 80)), dx + 28, dy + 31);
      g.fillStyle = '#c8b07a'; g.fillRect(dx, dy + 60, 56, 110); g.fillStyle = '#5a4a30'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(dx + 14, dy + 74 + k * 16, 4, 0, TAU); g.fill(); g.fillStyle = '#f4ead8'; g.fillRect(dx + 24, dy + 69 + k * 16, 26, 9); g.fillStyle = '#5a4a30'; } }
    // cartazes colados e rasgados + pichação pequena
    for (let k = 0; k < 2; k++) if (r() > .4) { const px = 40 + r() * (w - 280), py = h - 300 + r() * 120, pw = 120 + r() * 80, ph2 = 160 + r() * 60;
      g.save(); g.translate(px, py); g.rotate((r() - .5) * .08); g.fillStyle = ['#f0e6cc', '#e8c8b0', '#d8e0e8'][k % 3]; g.fillRect(0, 0, pw, ph2); g.fillStyle = ['#c83a2a', '#2a4a8a', '#2a2a2a'][Math.floor(r() * 3)]; g.fillRect(10, 12, pw - 20, 40); g.fillStyle = 'rgba(40,30,20,.6)'; for (let l = 0; l < 5; l++) g.fillRect(12, 64 + l * 16, (pw - 24) * (.5 + r() * .5), 6);
      g.fillStyle = base; g.beginPath(); g.moveTo(pw * .6, ph2); g.lineTo(pw, ph2 * .7); g.lineTo(pw, ph2); g.fill(); g.restore(); }
    if (r() > .5) { g.save(); g.strokeStyle = ['#2a2a6a', '#8a1a3a', '#1a5a3a'][Math.floor(r() * 3)]; g.lineWidth = 7; g.lineCap = 'round'; const gx = 60 + r() * (w - 300), gy2 = h - 140; g.beginPath(); g.moveTo(gx, gy2); for (let k = 0; k < 9; k++) g.quadraticCurveTo(gx + k * 22 + 10, gy2 - 40 + (k % 2) * 50, gx + (k + 1) * 22, gy2 - (k % 3) * 10); g.stroke(); g.restore(); }
    // edícula com Nossa Senhora (as "madonnelle" das esquinas de Roma) em algumas casas
    if (r() > .7) { const mx = w * .5, my = 420; g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(mx - 70, my + 150); g.lineTo(mx - 70, my); g.arc(mx, my, 70, PI, TAU); g.lineTo(mx + 70, my + 150); g.fill(); g.fillStyle = '#5a7ab0'; g.beginPath(); g.ellipse(mx, my + 40, 40, 70, 0, 0, TAU); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(mx, my - 10, 18, 0, TAU); g.fill(); g.strokeStyle = '#e8c050'; g.lineWidth = 5; g.beginPath(); g.arc(mx, my - 12, 26, 0, TAU); g.stroke(); g.fillStyle = '#ffd070'; g.fillRect(mx - 6, my + 120, 12, 24); }
    // musgo e manchas na base
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${r() > .5 ? '60,80,40' : '50,40,30'},${.1 + r() * .15})`; g.beginPath(); g.ellipse(r() * w, h - r() * 60, 10 + r() * 30, 4 + r() * 10, 0, 0, TAU); g.fill(); }
    // rachaduras finas
    g.strokeStyle = 'rgba(60,30,20,.25)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 40; y += 20 + r() * 20; g.lineTo(x, y); } g.stroke(); } });

  // ---------- chão e prédios ----------
  mesh(new THREE.PlaneGeometry(9, 60), toon(0xffffff, { map: cobT }), { rot: [-PI / 2, 0, 0], pos: [0, 0, -18], parent: S, shadow: false });
  // calçadinhas de travertino junto às paredes
  [-1, 1].forEach(sd => box(.9, .12, 60, toon(0xd8ccb4), { pos: [sd * 3.6, .06, -18], parent: S }));
  const cols = ['#d9a35a', '#c7663e', '#e09a7a', '#e6c27a', '#b8583a', '#d88a5a', '#e8b46a'];
  S.bld = [];
  [-1, 1].forEach(sd => { let z = 8; let k = sd > 0 ? 3 : 0;
    while (z > -50) { const d = 5 + R() * 3, hgt = 9 + R() * 5, shop = sd < 0 && k === 1 ? 'ENOTECA DA IDA' : null;
      const tex = facade(cols[k % cols.length], 3, 3, 40 + k * 7 + (sd > 0 ? 100 : 0), shop);
      const b = box(4, hgt, d, toon(0xc8a070), { pos: [sd * (4.05 + 2), hgt / 2, z - d / 2], parent: S });
      b.material = [toon(0xc8a070), toon(0xc8a070), toon(0xa87050), toon(0xa87050), toon(0xc8a070), toon(0xc8a070)];
      b.material[sd < 0 ? 0 : 1] = toon(0xffffff, { map: tex });   // a face que dá para o beco recebe a fachada
      // telhado de telhas
      mesh(new THREE.BoxGeometry(4.6, .35, d + .3), toon(0xa0462a), { pos: [sd * 6.05, hgt + .1, z - d / 2], rot: [0, 0, -sd * .12], parent: S, ol: true, olt: .02 });
      // varandas com gerânios
      if (R() > .35) { const y = 3.6 + Math.floor(R() * 2) * 3, zz = z - d / 2 + (R() - .5) * 1.5, bx = sd * 3.95;
        box(.45, .08, 1.5, toon(0x8a8478), { pos: [bx, y, zz], parent: S, ol: true, olt: .01 });
        for (let i = 0; i < 7; i++) cyl(.012, .012, .5, toon(0x1e1e22), { pos: [bx - sd * .2, y + .27, zz - .7 + i * .23], parent: S }, 5);
        box(.04, .04, 1.5, toon(0x1e1e22), { pos: [bx - sd * .2, y + .52, zz], parent: S });
        for (let i = 0; i < 3; i++) { const pz = zz - .5 + i * .5; box(.2, .16, .3, toon(0xb85a32), { pos: [bx, y + .12, pz], parent: S }); for (let f = 0; f < 6; f++) mesh(new THREE.SphereGeometry(.06 + R() * .04, 8, 6), toon(f % 2 ? 0xd8283a : 0x3f7a34), { pos: [bx + (R() - .5) * .2, y + .26 + R() * .14, pz + (R() - .5) * .24], parent: S }); } }
      // luminária de parede
      if (k % 2 === 0) { const lp = group(S, [sd * 3.95, 3.1, z - d * .3]); box(.1, .05, .05, toon(0x1a1a1a), { pos: [-sd * .1, 0, 0], parent: lp }); cyl(.08, .11, .2, toon(0x1a1a1a), { pos: [-sd * .22, -.12, 0], parent: lp }, 8);
        mesh(new THREE.SphereGeometry(.07, 10, 8), basic(0xffd890), { pos: [-sd * .22, -.15, 0], parent: lp, shadow: false });
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb860, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(1.3); gl.position.set(-sd * .22, -.15, 0); lp.add(gl);
        if (k < 4) { const pl = new THREE.PointLight(0xffb070, 6, 7, 1.8); pl.position.set(-sd * .4, -.2, 0); lp.add(pl); } }
      if (shop) S.shopZ = z - d / 2;
      S.bld.push(b); z -= d + .05; k++; } });
  // cúpula no fim do beco (contra o céu)
  { const dm = group(S, [1.5, 0, -58]); cyl(5, 5.4, 6, toon(0xd8c8a8), { pos: [0, 12, 0], parent: dm }, 32);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; cyl(.25, .25, 5, toon(0xe8dcc0), { pos: [Math.cos(a) * 5.15, 12, Math.sin(a) * 5.15], parent: dm }, 8); }
    mesh(new THREE.SphereGeometry(5, 32, 16, 0, TAU, 0, PI / 2), toon(0x8aa0a8), { pos: [0, 15, 0], parent: dm, ol: true, olt: .05 });
    cyl(1, 1.2, 2.2, toon(0xe8dcc0), { pos: [0, 21, 0], parent: dm }, 16); mesh(new THREE.SphereGeometry(.6, 12, 8), toon(0xc8a040), { pos: [0, 22.4, 0], parent: dm }); cyl(.06, .06, 1.2, toon(0xc8a040), { pos: [0, 23.4, 0], parent: dm }, 6);
    box(18, 9, 4, toon(0xc08a62), { pos: [0, 4.5, 2], parent: dm });
    for (let i = 0; i < 6; i++) { box(.6, 7, .3, toon(0xe0c8a0), { pos: [-7.5 + i * 3, 4.5, 4.1], parent: dm }); if (i < 5) { box(1.4, 2.4, .1, toon(0x3a2418), { pos: [-6 + i * 3, 2.2, 4.06], parent: dm }); mesh(new THREE.CircleGeometry(.7, 16, 0, PI), toon(0x3a2418), { pos: [-6 + i * 3, 3.4, 4.07], parent: dm }); } }
    box(18.6, .6, 4.4, toon(0xe0c8a0), { pos: [0, 9.1, 2], parent: dm }); }
  // cordão de lâmpadas cruzando o beco (catenária) + varal
  S.bulbs = [];
  for (let c = 0; c < 4; c++) { const z = 2 - c * 7, y0 = 5.2;
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = -3.9 + t * 7.8, y = y0 - Math.sin(t * PI) * .9; pts.push(new THREE.Vector3(x, y, z + Math.sin(t * PI) * .4)); }
    S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1a1414 })));
    for (let i = 2; i < 24; i += 2) { const p = pts[i]; mesh(new THREE.SphereGeometry(.05, 8, 6), basic(0xffe0a0), { pos: [p.x, p.y - .06, p.z], parent: S, shadow: false });
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc070, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(.55); sp.position.set(p.x, p.y - .06, p.z); S.add(sp); S.bulbs.push(sp); } }
  { const z = -10, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(-3.9 + t * 7.8, 7.4 - Math.sin(t * PI) * .5, z)); }
    S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xe8e0d0 })));
    [0xf4f0e8, 0xd84a3a, 0x7aa0d0, 0xf0d070, 0xf4f0e8].forEach((c, i) => { const p = pts[3 + i * 2]; mesh(new THREE.PlaneGeometry(.5, .7), toon(c, { side: THREE.DoubleSide }), { pos: [p.x, p.y - .36, p.z], parent: S }); }); }
  // nasone (bebedouro de ferro) com fiozinho de água
  { const n = group(S, [2.9, 0, -2.5]); cyl(.18, .22, 1.0, toon(0x2a2e2a), { pos: [0, .5, 0], parent: n, ol: true, olt: .01 }, 14); cyl(.04, .04, .2, toon(0x2a2e2a), { pos: [-.2, .85, 0], rot: [0, 0, PI / 2], parent: n }, 6);
    S.water = mesh(new THREE.CylinderGeometry(.012, .012, .8, 6), basic(0xbfe8ff, { transparent: true, opacity: .7 }), { pos: [-.29, .42, 0], parent: n, shadow: false }); }
  // lambreta estacionada (genérica)
  { const v = group(S, [2.3, 0, -6]); v.rotation.y = .3; const m1 = toon(0x6ab0a0), m2 = toon(0x1a1a1a);
    mesh(new THREE.CapsuleGeometry(.28, .7, 6, 12), m1, { pos: [0, .55, 0], rot: [PI / 2, 0, 0], scale: [1, 1, .9], parent: v, ol: true, olt: .015 });
    [-.55, .55].forEach(z => mesh(new THREE.TorusGeometry(.2, .07, 8, 18), m2, { pos: [0, .22, z], rot: [0, PI / 2, 0], parent: v }));
    box(.36, .1, .55, toon(0x3a2418), { pos: [0, .86, .15], parent: v }); cyl(.03, .03, .8, m2, { pos: [0, 1.0, -.55], rot: [.3, 0, 0], parent: v }, 6); cyl(.025, .025, .6, m2, { pos: [0, 1.38, -.66], rot: [0, 0, PI / 2], parent: v }, 6);
    mesh(new THREE.SphereGeometry(.08, 10, 8), basic(0xfff2c0), { pos: [0, 1.15, -.72], parent: v, shadow: false }); }
  // mesas na calçada em frente à enoteca (toalha xadrez)
  const checkT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4ece0'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(200,40,40,.85)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, w); g.fillRect(0, i * 32, w, 16); } });
  S.checkT = checkT;
  const sz = S.shopZ ?? -6;
  [[-2.4, sz + 2.2], [-2.6, sz - 2.4]].forEach(([x, z]) => { const t = group(S, [x, 0, z]); cyl(.45, .45, .03, toon(0xffffff, { map: checkT }), { pos: [0, .76, 0], parent: t }, 20); cyl(.48, .5, .18, toon(0xffffff, { map: checkT }), { pos: [0, .66, 0], parent: t }, 20);
    cyl(.04, .04, .75, toon(0x1a1a1a), { pos: [0, .37, 0], parent: t }, 6); cyl(.06, .03, .2, toon(0x3a1420), { pos: [.1, .87, 0], parent: t }, 8);
    [[.65, 0], [-.65, 0]].forEach(([cx]) => { const ch = group(t, [cx, 0, 0]); box(.42, .04, .42, toon(0xc8a060), { pos: [0, .46, 0], parent: ch }); box(.42, .5, .04, toon(0xc8a060), { pos: [Math.sign(cx) * .2, .7, 0], rot: [0, PI / 2, 0], parent: ch }); [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([a, b]) => cyl(.02, .02, .46, toon(0x1a1a1a), { pos: [a, .23, b], parent: ch }, 5)); }); });
  // toldo listrado sobre a enoteca + porta de madeira com aldrava de latão + lousa de cavalete
  { const z0 = S.shopZ ?? -6, awT = canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2ead8' : '#2e6a4a'; g.fillRect(i * 32, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, h - 18, w, 18); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f2ead8' : '#2e6a4a'; g.beginPath(); g.moveTo(i * 16, h - 18); g.lineTo(i * 16 + 16, h - 18); g.lineTo(i * 16 + 8, h); g.fill(); } });
    mesh(new THREE.PlaneGeometry(3.2, 1.3), toon(0xffffff, { map: awT, side: THREE.DoubleSide }), { pos: [-3.45, 3.25, z0], rot: [0, PI / 2, -.5], parent: S });
    [-1.5, 1.5].forEach(dz => cyl(.02, .02, .8, toon(0x1a1a1a), { pos: [-3.2, 3.0, z0 + dz], rot: [0, 0, -1.0], parent: S }, 5));
    const abT = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#1e221e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a30'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.fillStyle = '#f2ecd8'; g.textAlign = 'center'; g.font = '700 30px serif'; g.fillText('OGGI', w / 2, 52); g.font = '400 22px serif'; ['Vino rosso 5€', 'Aperitivo 8€', 'Supplì 2€', 'Bruschette 4€'].forEach((t, i) => g.fillText(t, w / 2, 100 + i * 38)); g.strokeStyle = '#f2ecd8'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 270); g.quadraticCurveTo(w / 2, 300, w - 40, 270); g.stroke(); g.fillStyle = '#d84a3a'; g.beginPath(); g.arc(w / 2 - 30, 320, 12, 0, TAU); g.arc(w / 2 - 12, 320, 12, 0, TAU); g.fill(); g.beginPath(); g.moveTo(w / 2 - 42, 324); g.lineTo(w / 2 - 21, 345); g.lineTo(w / 2, 324); g.fill(); });
    const ab = group(S, [-2.0, 0, z0 + 2.7]); ab.rotation.y = 1.0; [-1, 1].forEach(sd => { mesh(new THREE.PlaneGeometry(.56, .8), toon(0xffffff, { map: abT, side: THREE.DoubleSide }), { pos: [0, .5, sd * .12], rot: [sd * -.15, 0, 0], parent: ab }); }); }
  // bicicleta encostada (quadro, rodas com raios, selim, cesta)
  { const b = group(S, [3.55, 0, -9.5]); b.rotation.y = PI / 2; const fm = toon(0x2a4a7a), blk = toon(0x1a1a1a);
    [-.5, .5].forEach(x => { mesh(new THREE.TorusGeometry(.32, .025, 6, 24), blk, { pos: [x, .34, 0], parent: b }); for (let i = 0; i < 8; i++) cyl(.004, .004, .62, toon(0xc0c0c0), { pos: [x, .34, 0], rot: [0, 0, i / 8 * PI], parent: b }, 3); });
    [[0, .55, 0, 1.0, 0, .9], [-.25, .5, 0, .55, 0, -.6], [.25, .5, 0, .55, 0, .6]].forEach(([x, y, z, l, rx, rz]) => cyl(.022, .022, l, fm, { pos: [x, y, z], rot: [rx, 0, rz], parent: b }, 6));
    cyl(.022, .022, .5, fm, { pos: [-.05, .52, 0], rot: [0, 0, PI / 2], parent: b }, 6); box(.18, .05, .08, toon(0x3a2418), { pos: [-.2, .8, 0], parent: b }); cyl(.015, .015, .4, blk, { pos: [.42, .85, 0], rot: [PI / 2, 0, 0], parent: b }, 5);
    box(.22, .16, .3, toon(0xb08a50), { pos: [.55, .78, 0], parent: b }); }
  // lixeiras verdes, tampa de bueiro SPQR, pombos, poça
  [[3.3, -14], [-3.3, -20]].forEach(([x, z]) => { const lb = group(S, [x, 0, z]); box(.6, .9, .5, toon(0x3a6a3a), { pos: [0, .45, 0], parent: lb, ol: true, olt: .01 }); box(.64, .08, .54, toon(0x2a5a2a), { pos: [0, .92, 0], parent: lb }); box(.4, .04, .02, toon(0xe8e8e8), { pos: [0, .7, .26], parent: lb }); });
  { const mT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#2a2826'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, TAU); g.fill(); g.strokeStyle = '#4a4642'; g.lineWidth = 8; for (let r2 = 40; r2 < 120; r2 += 22) { g.beginPath(); g.arc(w / 2, w / 2, r2, 0, TAU); g.stroke(); } g.fillStyle = '#8a8478'; g.font = '900 52px serif'; g.textAlign = 'center'; g.fillText('S·P·Q·R', w / 2, w / 2 + 18); });
    mesh(new THREE.CircleGeometry(.35, 24), toon(0xffffff, { map: mT, transparent: true }), { pos: [.4, .012, -4.5], rot: [-PI / 2, 0, 0], parent: S, shadow: false });
    mesh(new THREE.CircleGeometry(.9, 24), new THREE.MeshPhongMaterial({ color: 0x2a3040, shininess: 120, transparent: true, opacity: .55 }), { pos: [-.8, .011, -12], rot: [-PI / 2, 0, 0], scale: [1.6, 1, 1], parent: S, shadow: false }); }
  S.pigeons = []; for (let i = 0; i < 5; i++) { const pg = group(S, [-1 + (i % 3) * .5 + R() * .2, 0, -15 + Math.floor(i / 3) * .6]); pg.rotation.y = R() * 6;
    mesh(new THREE.SphereGeometry(.09, 10, 8), toon(0x8a8a98), { pos: [0, .12, 0], scale: [1, .85, 1.4], parent: pg }); mesh(new THREE.SphereGeometry(.05, 8, 6), toon(0x6a6a80), { pos: [0, .2, .1], parent: pg }); mesh(new THREE.SphereGeometry(.035, 6, 5), toon(0x4a8a6a), { pos: [0, .16, .07], parent: pg }); box(.02, .02, .05, toon(0xd8a040), { pos: [0, .2, .16], parent: pg }); S.pigeons.push(pg); }
  // fios elétricos entre os prédios
  for (let c = 0; c < 5; c++) { const z = 5 - c * 9, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(-4 + t * 8, 8.6 + c * .3 - Math.sin(t * PI) * .7, z + t * 2)); } S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x141010 }))); }
  // vasos de planta e plantas no chão
  for (let i = 0; i < 5; i++) { const sd = i % 2 ? 1 : -1, z = 4 - i * 5.5; cyl(.25, .2, .45, toon(0xb85a32), { pos: [sd * 3.3, .22, z], parent: S, ol: true, olt: .01 }, 12); mesh(new THREE.SphereGeometry(.38, 12, 8), toon(0x3f7a34), { pos: [sd * 3.3, .7, z], scale: [1, 1.2, 1], parent: S }); }
  lights(S, { hemi: [0xffd8b8, 0x6a4a5a, .6], dir: [0xffb070, .9], dpos: [-3, 9, -30], box: 14, target: [0, 0, -6] });
  S.dust = makeParticles({ n: 220, size: .035, color: 0xffd8a0, box: [8, 6, 24], vel: [.04, .06, 0], wob: .2, opacity: .45, add: true, seed: 17 }); S.add(S.dust);
  S.update = (t) => { S.dust.update(t, [0, 3, -6]); S.bulbs.forEach((b, i) => b.material.opacity = .5 + .15 * Math.sin(t * 3 + i)); S.water.scale.y = 1 + Math.sin(t * 30) * .03; S.pigeons.forEach((p, i) => { p.children[1].position.y = .2 + Math.max(0, Math.sin(t * 5 + i * 2)) * .03; p.rotation.y += 0; }); };
  return S;
}
