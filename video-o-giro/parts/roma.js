import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeVehicleGeo, makeVehicle, VEH_SPEC } from './veicoli.js';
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
  { const v = group(S, [3.05, 0, -6]); v.rotation.y = .15; const m1 = toon(0x6ab0a0), m2 = toon(0x1a1a1a);
    mesh(new THREE.CapsuleGeometry(.28, .7, 6, 12), m1, { pos: [0, .55, 0], rot: [PI / 2, 0, 0], scale: [1, 1, .9], parent: v, ol: true, olt: .015 });
    [-.55, .55].forEach(z => mesh(new THREE.TorusGeometry(.2, .07, 8, 18), m2, { pos: [0, .22, z], rot: [0, PI / 2, 0], parent: v }));
    box(.36, .1, .55, toon(0x3a2418), { pos: [0, .86, .15], parent: v }); cyl(.03, .03, .8, m2, { pos: [0, 1.0, -.55], rot: [.3, 0, 0], parent: v }, 6); cyl(.025, .025, .6, m2, { pos: [0, 1.38, -.66], rot: [0, 0, PI / 2], parent: v }, 6);
    mesh(new THREE.SphereGeometry(.08, 10, 8), basic(0xfff2c0), { pos: [0, 1.15, -.72], parent: v, shadow: false }); }
  // carros estacionados NO BECO (modelos completos com placa): lado esquerdo, em paralelo, encostados no meio-fio (0,3 m),
  // longe da porta da enoteca e das mesas, entre o vaso de planta e a lixeira
  S.parked = [['compacto', 0xe8c050, 'FR 482 KL', -10.2], ['compacto', 0x6ab0a0, 'RM 917 CA', -14.6]].map(([t, c, pl, z]) => { const v = makeVehicle(t, c, pl); v.position.set(-(3.15 - .3 - VEH_SPEC[t].W / 2), 0, z); v.rotation.y = PI / 2; S.add(v); return v; });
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
  S.pigeons = []; for (let i = 0; i < 5; i++) { const pg = group(S, [.3 + (i % 3) * .45 + R() * .15, 0, -16.5 + Math.floor(i / 3) * .6]); pg.rotation.y = R() * 6;
    mesh(new THREE.SphereGeometry(.09, 10, 8), toon(0x8a8a98), { pos: [0, .12, 0], scale: [1, .85, 1.4], parent: pg }); mesh(new THREE.SphereGeometry(.05, 8, 6), toon(0x6a6a80), { pos: [0, .2, .1], parent: pg }); mesh(new THREE.SphereGeometry(.035, 6, 5), toon(0x4a8a6a), { pos: [0, .16, .07], parent: pg }); box(.02, .02, .05, toon(0xd8a040), { pos: [0, .2, .16], parent: pg }); pg.userData.home = pg.position.clone(); S.pigeons.push(pg); }
  // fios elétricos entre os prédios
  for (let c = 0; c < 5; c++) { const z = 5 - c * 9, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(-4 + t * 8, 8.6 + c * .3 - Math.sin(t * PI) * .7, z + t * 2)); } S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x141010 }))); }
  // vasos de planta e plantas no chão
  for (let i = 0; i < 5; i++) { const sd = i % 2 ? 1 : -1, z = 4 - i * 5.5; cyl(.25, .2, .45, toon(0xb85a32), { pos: [sd * 3.3, .22, z], parent: S, ol: true, olt: .01 }, 12); mesh(new THREE.SphereGeometry(.38, 12, 8), toon(0x3f7a34), { pos: [sd * 3.3, .7, z], scale: [1, 1.2, 1], parent: S }); }
  buildCity(G, S, R);
  lights(S, { hemi: [0xffd8b8, 0x6a4a5a, .6], dir: [0xffb070, .9], dpos: [-3, 9, -30], box: 14, target: [0, 0, -6] });
  S.dust = makeParticles({ n: 220, size: .035, color: 0xffd8a0, box: [8, 6, 24], vel: [.04, .06, 0], wob: .2, opacity: .45, add: true, seed: 17 }); S.add(S.dust);
  S.update = (t) => { if (S.life) S.life(t); S.dust.update(t, [0, 3, -6]); S.bulbs.forEach((b, i) => b.material.opacity = .5 + .15 * Math.sin(t * 3 + i)); S.water.scale.y = 1 + Math.sin(t * 30) * .03; S.pigeons.forEach((p, i) => { p.children[1].position.y = .2 + Math.max(0, Math.sin(t * 5 + i * 2)) * .03; p.rotation.y += 0; }); };
  return S;
}

// =====================================================================
// A CIDADE DE ROMA EM VOLTA DO BECO (vista do alto na abertura): quarteirões fechados com pátio interno em grade irregular,
// ruas contínuas (nenhuma termina no vazio), telhados de telha em quatro águas, chaminés, terraços com plantas, antenas,
// o rio Tibre com muralhas, plátanos e pontes em arco, e os marcos: basílica com cúpula e colunata, Panteão, Coliseu,
// praça alongada com obelisco e fontes, monumento branco, colina com pinheiros-mansos. Janelas acesas ao entardecer.
// =====================================================================
function buildCity(G, S, R) {
  const { THREE, PI, canvasTex, mesh, group, toon, basic, box, cyl } = G;
  const TAU = PI * 2, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color();
  const city = group(S); S.city = city;
  // fachada genérica (tons neutros; a cor vem por instância) + mapa das janelas acesas
  const fac = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '120,90,70'},${.05 + R() * .08})`; g.beginPath(); g.ellipse(R() * w, R() * h, 20 + R() * 60, 15 + R() * 40, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,250,240,.9)'; g.fillRect(0, 8, w, 10); for (let f = 0; f < 5; f++) for (let i = 0; i < 4; i++) { const x = 18 + i * 60, y = 40 + f * 92; g.fillStyle = '#efe6d6'; g.fillRect(x - 5, y - 5, 42, 66); g.fillStyle = '#2a2430'; g.fillRect(x, y, 32, 56); g.fillStyle = '#3e6a4a'; g.fillRect(x - 12, y, 10, 56); g.fillRect(x + 34, y, 10, 56); g.fillStyle = '#efe6d6'; g.fillRect(x - 8, y + 58, 48, 6); }
    g.fillStyle = 'rgba(70,40,30,.35)'; g.fillRect(0, h - 40, w, 40); g.fillStyle = '#3a2418'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30 + i * 80, h); g.lineTo(30 + i * 80, h - 30); g.arc(50 + i * 80, h - 30, 20, PI, TAU); g.lineTo(70 + i * 80, h); g.fill(); } });
  const facE = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let f = 0; f < 5; f++) for (let i = 0; i < 4; i++) if (R() > .58) { g.fillStyle = R() > .5 ? '#ffcf7a' : '#ffb85a'; g.fillRect(18 + i * 60, 40 + f * 92, 32, 56); } });
  const PAL = [0xd9a35a, 0xc7663e, 0xe09a7a, 0xe6c27a, 0xb8583a, 0xd88a5a, 0xe8b46a, 0xd47a52, 0xf0c890, 0xc89060];
  const bodyMat = new THREE.MeshToonMaterial({ map: fac, emissiveMap: facE, emissive: 0xffffff, emissiveIntensity: .85, gradientMap: toon(0).gradientMap });
  const roofMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toon(0).gradientMap });
  const B = [], YARD = [];   // prédios [x, z, w, d, h] e pátios
  // ---- grade de quarteirões (células de 34 m, ruas de 8 m), sem invadir o beco, a praça da igreja nem o rio ----
  const riverX = (z) => 105 + 22 * Math.sin(z / 110) + 10 * Math.sin(z / 47);
  const inRiver = (x, z, pad = 0) => Math.abs(x - riverX(z)) < 30 + pad;
  const busy = []; const reserve = (x0, z0, x1, z1) => busy.push([x0, z0, x1, z1]);
  reserve(-12, -70, 12, 24);                        // beco + igreja + rua de entrada
  reserve(162, -66, 218, 2); reserve(134, 12, 186, 138);   // Panteão / praça alongada
  reserve(286, -248, 394, -152); reserve(242, -108, 328, -72); // Coliseu / monumento branco
  reserve(-232, -420, -68, -236);                   // basílica e colunata
  const free = (x0, z0, x1, z1) => !busy.some(([a, b, c, d]) => x0 < c && x1 > a && z0 < d && z1 > b);
  for (let gx = -13; gx <= 13; gx++) for (let gz = -13; gz <= 6; gz++) {
    const X0 = gx >= 0 ? 16 + gx * 34 : -16 + (gx + 1) * 34 - 26, Z0 = 20 + gz * 34, X1 = X0 + 26, Z1 = Z0 + 26, mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2;
    if (!free(X0, Z0, X1, Z1)) continue; if (inRiver(mx, mz, 10)) continue; if (Math.hypot(mx, mz + 100) > 520) continue;
    // quarteirão: prédios ao longo das 4 bordas, pátio no meio
    const hBase = mx < -180 ? 9 : 13; const side = (ax, az, len, dirx, dirz, nrm) => { let t = 0; while (t < len - 2) { const L = Math.min(len - t, 7 + R() * 6), dep = 8 + R() * 3, H = hBase + R() * 9;
        const px = ax + dirx * (t + L / 2) + nrm[0] * dep / 2, pz = az + dirz * (t + L / 2) + nrm[1] * dep / 2; B.push([px, pz, dirx ? L : dep, dirx ? dep : L, H]); t += L; } };
    side(X0, Z0, 26, 1, 0, [0, 1]); side(X0, Z1, 26, 1, 0, [0, -1]); side(X0, Z0 + 8, 10, 0, 1, [1, 0]); side(X1, Z0 + 8, 10, 0, 1, [-1, 0]); YARD.push([mx, mz]);
  }
  // ---- prédios (corpo + telhado em quatro águas + chaminés), tudo instanciado ----
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bodyMat, B.length); bodies.castShadow = false; bodies.receiveShadow = false;
  const rg = new THREE.ConeGeometry(.7072, 1, 4, 1); rg.rotateY(PI / 4); rg.translate(0, .5, 0);
  const roofs = new THREE.InstancedMesh(rg, roofMat, B.length); roofs.castShadow = false;
  const chim = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 1.4, .6), toon(0xb8a080), B.length * 2); chim.castShadow = false;
  const terr = new THREE.InstancedMesh(new THREE.SphereGeometry(.6, 6, 5), toon(0x4a7a3a), B.length); terr.castShadow = false; let nc = 0, nt = 0;
  B.forEach(([x, z, w, d, h], i) => { M4.compose(V.set(x, h / 2, z), Q.identity(), SC.set(w, h, d)); bodies.setMatrixAt(i, M4); C.setHex(PAL[Math.floor(R() * PAL.length)]); bodies.setColorAt(i, C);
    const flat = R() < .18; M4.compose(V.set(x, h, z), Q.identity(), SC.set(w * 1.06, flat ? .3 : 2.2 + R() * 1.4, d * 1.06)); roofs.setMatrixAt(i, M4); C.setHSL(.03 + R() * .03, .55, .36 + R() * .1); roofs.setColorAt(i, C);
    for (let k = 0; k < 2; k++) { M4.compose(V.set(x + (R() - .5) * w * .6, h + 1.4, z + (R() - .5) * d * .6), Q.identity(), SC.set(1, 1, 1)); chim.setMatrixAt(nc++, M4); }
    if (flat) for (let k = 0; k < 3; k++) { M4.compose(V.set(x + (R() - .5) * w * .7, h + .6, z + (R() - .5) * d * .7), Q.identity(), SC.setScalar(.8 + R())); terr.setMatrixAt(nt++, M4); } });
  chim.count = nc; terr.count = nt; city.add(bodies, roofs, chim, terr);
  { const yt = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toon(0x4f7f3a), YARD.length * 2); yt.castShadow = false; let n = 0; YARD.forEach(([x, z]) => { for (let k = 0; k < 2; k++) { M4.compose(V.set(x + (k - .5) * 4, 5, z + (R() - .5) * 3), Q.identity(), SC.set(3.2, 2.6, 3.2)); yt.setMatrixAt(n++, M4); } }); city.add(yt); }
  // ---- chão: ruas de pedra por toda parte (nenhum vazio) ----
  const stT = canvasTex(512, 512, (g, w) => { g.fillStyle = '#8a7868'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { const c = 110 + R() * 30 | 0; g.fillStyle = `rgb(${c + 8},${c + 2},${c - 4})`; g.fillRect(R() * w, R() * w, 6 + R() * 6, 6 + R() * 6); } });
  stT.wrapS = stT.wrapT = THREE.RepeatWrapping; stT.repeat.set(140, 140);
  mesh(new THREE.PlaneGeometry(1400, 1400), toon(0xffffff, { map: stT }), { rot: [-PI / 2, 0, 0], pos: [0, -.02, -100], parent: city, shadow: false });
  // ---- o Tibre: água, muralhas, plátanos e pontes ----
  { const pts = []; for (let z = -620; z <= 420; z += 10) pts.push(z); const n = pts.length;
    const wg = new THREE.BufferGeometry(), pos = [], idx = []; pts.forEach((z, i) => { const x = riverX(z); pos.push(x - 22, .2, z, x + 22, .2, z); if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
    wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.setIndex(idx); wg.computeVertexNormals();
    S.river = new THREE.Mesh(wg, new THREE.MeshPhongMaterial({ color: 0x3f7a80, specular: 0xffe0b0, shininess: 120, emissive: 0x12302e })); city.add(S.river);
    const wall = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon(0xd8c8a0), n * 2), tree = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toon(0x4a7a34), n * 2), trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.25, .3, 1, 6), toon(0x6a5a44), n * 2); let k = 0, kt = 0;
    pts.forEach((z, i) => { if (i === n - 1) return; const x = riverX(z), x2 = riverX(z + 10), a = Math.atan2(x2 - x, 10); [-1, 1].forEach(sd => { M4.compose(V.set(x + sd * 23, 1.5, z + 5), Q.setFromAxisAngle(V.clone().set(0, 1, 0), a), SC.set(2, 7, 10.4)); wall.setMatrixAt(k++, M4);
        if (i % 2 === 0) { M4.compose(V.set(x + sd * 28, 8, z + 5), Q.identity(), SC.set(3.4, 3, 3.4)); tree.setMatrixAt(kt, M4); M4.compose(V.set(x + sd * 28, 3, z + 5), Q.identity(), SC.set(1, 6, 1)); trunk.setMatrixAt(kt++, M4); } }); });
    wall.count = k; tree.count = kt; trunk.count = kt; [wall, tree, trunk].forEach(m => { m.castShadow = false; city.add(m); });
    // pontes em arco (travertino), com balaustrada e postes
    [-260, -60, 120, 300].forEach(z => { const x = riverX(z), br = group(city, [x, 0, z]); box(60, 1.4, 9, toon(0xe0d0b0), { pos: [0, 7.2, 0], parent: br, shadow: false }); [-1, 1].forEach(sd => box(60, 1.1, .5, toon(0xe8dcc0), { pos: [0, 8.4, sd * 4.3], parent: br, shadow: false }));
      for (let a = 0; a < 3; a++) { const ax = -16 + a * 16; mesh(new THREE.TorusGeometry(6, 1.3, 6, 16, PI), toon(0xd8c8a0), { pos: [ax, 1, 0], scale: [1, 1, 3.4], parent: br, shadow: false }); box(3, 8, 9, toon(0xd8c8a0), { pos: [ax + 8, 3.5, 0], parent: br, shadow: false }); }
      for (let l = 0; l < 6; l++) [-1, 1].forEach(sd => { cyl(.12, .12, 3.4, toon(0x1a1a1a), { pos: [-25 + l * 10, 9.6, sd * 4.3], parent: br, shadow: false }, 5); mesh(new THREE.SphereGeometry(.35, 8, 6), basic(0xffe0a0), { pos: [-25 + l * 10, 11.4, sd * 4.3], parent: br, shadow: false }); }); }); }
  // ---- basílica com cúpula grande, lanterna e colunata elíptica com obelisco ----
  { const bz = group(city, [-150, 0, -330]); box(70, 34, 120, toon(0xe8dcc0), { pos: [0, 17, -30], parent: bz, shadow: false }); box(80, 40, 12, toon(0xeee2c8), { pos: [0, 20, 32], parent: bz, shadow: false });
    for (let i = 0; i < 12; i++) cyl(1.4, 1.6, 30, toon(0xf4ead8), { pos: [-33 + i * 6, 15, 39], parent: bz, shadow: false }, 10);
    cyl(22, 23, 18, toon(0xe8dcc0), { pos: [0, 43, -40], parent: bz, shadow: false }, 32); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; cyl(1, 1, 16, toon(0xf4ead8), { pos: [Math.cos(a) * 23, 43, -40 + Math.sin(a) * 23], parent: bz, shadow: false }, 8); }
    mesh(new THREE.SphereGeometry(21, 32, 16, 0, TAU, 0, PI / 2), toon(0x8aa4ac), { pos: [0, 52, -40], scale: [1, 1.25, 1], parent: bz, ol: true, olt: .3, shadow: false }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(new THREE.TorusGeometry(21.2, .35, 4, 20, PI / 2), toon(0xe8dcc0), { pos: [0, 52, -40], rot: [0, a, PI / 2], scale: [1, 1.25, 1], parent: bz, shadow: false }); }
    cyl(4, 4.5, 8, toon(0xe8dcc0), { pos: [0, 82, -40], parent: bz, shadow: false }, 16); mesh(new THREE.SphereGeometry(3, 12, 8), toon(0xc8a040), { pos: [0, 88, -40], parent: bz, shadow: false }); cyl(.3, .3, 5, toon(0xc8a040), { pos: [0, 93, -40], parent: bz, shadow: false }, 6);
    const col = new THREE.InstancedMesh(new THREE.CylinderGeometry(.8, .9, 14, 8), toon(0xf4ead8), 140); col.castShadow = false; let c = 0;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 70; i++) { const a = PI * .15 + i / 69 * PI * 1.7, rx = 70 + r * 5, rz = 52 + r * 5; M4.compose(V.set(Math.cos(a + PI / 2) * rx, 7, 120 + Math.sin(a + PI / 2) * rz), Q.identity(), SC.set(1, 1, 1)); col.setMatrixAt(c++, M4); }
    bz.add(col); cyl(1.4, 2, 26, toon(0xe0d4b8), { pos: [0, 13, 120], parent: bz, shadow: false }, 4); }
  // ---- Panteão: tambor, cúpula baixa com óculo, pórtico de colunas com frontão; praça com fonte ----
  { const pn = group(city, [190, 0, -40]); cyl(22, 22, 22, toon(0xc8b090), { pos: [0, 11, 0], parent: pn, shadow: false }, 32); mesh(new THREE.SphereGeometry(22, 32, 12, 0, TAU, 0, PI / 2), toon(0x9a9890), { pos: [0, 22, 0], scale: [1, .55, 1], parent: pn, shadow: false });
    cyl(4, 4, .5, toon(0x2a2a2a), { pos: [0, 34.2, 0], parent: pn, shadow: false }, 16); for (let i = 0; i < 8; i++) cyl(1, 1.1, 14, toon(0xe0d0b0), { pos: [-14 + i * 4, 7, 30], parent: pn, shadow: false }, 10);
    box(34, 3, 12, toon(0xd8c8a0), { pos: [0, 15.5, 28], parent: pn, shadow: false }); mesh(new THREE.CylinderGeometry(9, 9, 34, 3, 1), toon(0xd8c8a0), { pos: [0, 19, 28], rot: [0, 0, PI / 2], scale: [1, 1, .6], parent: pn, shadow: false });
    cyl(5, 5.5, 1, toon(0xe0d4c0), { pos: [0, .5, 60], parent: pn, shadow: false }, 20); cyl(.8, 1.2, 12, toon(0xe0d4c0), { pos: [0, 6, 60], parent: pn, shadow: false }, 4); }
  // ---- praça alongada (como Navona) com obelisco central e duas fontes ----
  { const pz = group(city, [160, 0, 75]); box(46, .1, 120, toon(0xd8ccb4), { pos: [0, .06, 0], parent: pz, shadow: false });
    [-40, 0, 40].forEach((z, i) => { cyl(7, 7.5, 1.2, toon(0xe8dcc8), { pos: [0, .6, z], parent: pz, shadow: false }, 24); mesh(new THREE.CircleGeometry(6.6, 24), new THREE.MeshPhongMaterial({ color: 0x6a9aa8, shininess: 90 }), { pos: [0, 1.25, z], rot: [-PI / 2, 0, 0], parent: pz, shadow: false });
      if (i === 1) { box(5, 6, 5, toon(0xd8c8b0), { pos: [0, 4, z], parent: pz, shadow: false }); cyl(.9, 1.5, 22, toon(0xd0b8a0), { pos: [0, 18, z], parent: pz, shadow: false }, 4); } else cyl(1, 1.4, 4, toon(0xe8dcc8), { pos: [0, 3, z], parent: pz, shadow: false }, 8); });
    [-1, 1].forEach(sd => { for (let i = 0; i < 8; i++) box(12, 18 + (i % 3) * 3, 14, toon([0xe0a870, 0xd8885a, 0xf0c890][i % 3]), { pos: [sd * 30, 9 + (i % 3) * 1.5, -52 + i * 15], parent: pz, shadow: false }); }); }
  // ---- Coliseu: anel elíptico de 4 andares com arcos, um lado mais baixo (arruinado) ----
  { const cT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#d8c09a'; g.fillRect(0, 0, w, h); for (let f = 0; f < 4; f++) for (let i = 0; i < 40; i++) { const x = i * 25.6 + 5, y = f * 64 + 10; g.fillStyle = f === 3 ? 'rgba(120,90,60,.4)' : '#4a3a2a'; if (f === 3) g.fillRect(x + 6, y + 18, 8, 14); else { g.beginPath(); g.moveTo(x, y + 50); g.lineTo(x, y + 18); g.arc(x + 8, y + 18, 8, PI, TAU); g.lineTo(x + 16, y + 50); g.fill(); } }
      g.fillStyle = 'rgba(255,240,210,.35)'; for (let f = 1; f < 4; f++) g.fillRect(0, f * 64 - 3, w, 5); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(90,60,40,${R() * .12})`; g.fillRect(R() * w, R() * h, 6, 4); } });
    cT.wrapS = THREE.RepeatWrapping; cT.repeat.set(4, 1);
    const co = group(city, [340, 0, -200]); mesh(new THREE.CylinderGeometry(50, 50, 48, 64, 1, true), toon(0xffffff, { map: cT, side: THREE.DoubleSide }), { pos: [0, 24, 0], scale: [1, 1, .8], parent: co, shadow: false });
    mesh(new THREE.CylinderGeometry(50.2, 50.2, 18, 64, 1, true, PI * .9, PI * .8), toon(0xc8a880, { side: THREE.DoubleSide }), { pos: [0, 9, 0], scale: [1, 1, .8], parent: co, shadow: false });
    mesh(new THREE.CylinderGeometry(38, 38, 30, 48, 1, true), toon(0xb89a74, { side: THREE.DoubleSide }), { pos: [0, 15, 0], scale: [1, 1, .78], parent: co, shadow: false });
    mesh(new THREE.CircleGeometry(30, 32), toon(0xa08a6a), { pos: [0, .3, 0], rot: [-PI / 2, 0, 0], scale: [1, .78, 1], parent: co, shadow: false }); }
  // ---- monumento branco com colunata e quadrigas ----
  { const vt = group(city, [285, 0, -90]); for (let k = 0; k < 3; k++) box(80 - k * 14, 10, 30 - k * 6, toon(0xf4f0e8), { pos: [0, 5 + k * 10, -k * 4], parent: vt, shadow: false });
    for (let i = 0; i < 16; i++) cyl(.9, 1, 12, toon(0xffffff), { pos: [-30 + i * 4, 31, -8], parent: vt, shadow: false }, 8); box(68, 3, 8, toon(0xf4f0e8), { pos: [0, 38.5, -8], parent: vt, shadow: false });
    [-1, 1].forEach(sd => box(6, 5, 4, toon(0x6a8a6a), { pos: [sd * 31, 42.5, -8], parent: vt, shadow: false })); }
  // ---- colina (Gianicolo) a oeste com pinheiros-mansos e ciprestes; colinas no horizonte ----
  { const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, PI / 2), toon(0x5a7a40)); hill.scale.set(160, 45, 420); hill.position.set(-330, -8, -120); hill.castShadow = false; city.add(hill);
    [[-600, 0, -500, 260, 60], [500, 0, -560, 300, 50], [620, 0, 120, 220, 40], [-560, 0, 320, 240, 45]].forEach(([x, y, z, r, h]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, PI / 2), toon(0x6a7a58)); m.scale.set(r, h, r); m.position.set(x, -6, z); city.add(m); });
    const N = 260, can = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), toon(0x3e6a30), N), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.35, .5, 1, 6), toon(0x6a4a34), N), cyp = new THREE.InstancedMesh(new THREE.ConeGeometry(1.4, 12, 8), toon(0x2a4a24), 80);
    for (let i = 0; i < N; i++) { const x = -250 - R() * 140, z = -380 + R() * 560, y = Math.max(0, 45 * Math.sqrt(Math.max(0, 1 - ((x + 330) / 160) ** 2 - ((z + 120) / 420) ** 2))) - 8; const hgt = 9 + R() * 5;
      M4.compose(V.set(x, y + hgt, z), Q.identity(), SC.set(5 + R() * 2, 1.6, 5 + R() * 2)); can.setMatrixAt(i, M4); M4.compose(V.set(x, y + hgt / 2, z), Q.setFromAxisAngle(V.clone().set(0, 0, 1), (R() - .5) * .2), SC.set(1, hgt, 1)); tr.setMatrixAt(i, M4); }
    for (let i = 0; i < 80; i++) { const x = -40 + (R() - .5) * 500, z = -380 + R() * 500; if (!free(x - 2, z - 2, x + 2, z + 2) || inRiver(x, z, 4)) { M4.compose(V.set(0, -50, 0), Q.identity(), SC.setScalar(.01)); } else M4.compose(V.set(x, 6, z), Q.identity(), SC.set(1, 1, 1)); cyp.setMatrixAt(i, M4); }
    [can, tr, cyp].forEach(m => { m.castShadow = false; city.add(m); }); }
  // ---- luzes da cidade: postes nas ruas (pontos quentes que o bloom acende) ----
  { const N = 900, lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(.45, 6, 4), basic(0xffd890), N); let n = 0;
    for (let i = 0; i < N * 3 && n < N; i++) { const x = -420 + R() * 820, z = -560 + R() * 760; const gx = ((x - 16) % 34 + 34) % 34, gz = ((z - 20) % 34 + 34) % 34; if (!(gx > 26 || gz > 26)) continue; if (inRiver(x, z, -6)) continue; M4.compose(V.set(x, 5, z), Q.identity(), SC.set(1, 1, 1)); lamp.setMatrixAt(n++, M4); }
    lamp.count = n; lamp.castShadow = false; city.add(lamp); }
  // ruas que continuam o beco: rua transversal na entrada e a praça da igreja ligam o beco à cidade
  box(300, .04, 12, toon(0x6a625a), { pos: [0, .01, 14], parent: city, shadow: false });
  box(26, .05, 12, toon(0xd8ccb4), { pos: [0, .02, -54], parent: city, shadow: false });
  S.cityBounds = B.length;
  buildLife(G, S, R, B, busy, riverX, inRiver, city);
}

// =====================================================================
// VIDA NA CIDADE: carros (Fiat pequenos, sedãs, táxis brancos) e ônibus laranja rodando nas ruas e nas margens do Tibre,
// com faróis acesos; carros estacionados; pedestres andando nas calçadas, praças e pontes; barcos no rio;
// revoada de estorninhos sobre os telhados. Nada atravessa prédio: as faixas de rua são testadas contra cada prédio e marco.
// =====================================================================
function buildLife(G, S, R, B, busy, riverX, inRiver, city) {
  const { THREE, PI, basic, toon } = G; const TAU = PI * 2;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const vc = (geo, hex) => { const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
  const part = (geo, hex, x, y, z, rx = 0, rz = 0) => { geo.rotateX(rx); geo.rotateZ(rz); geo.translate(x, y, z); return vc(geo.toNonIndexed ? geo.toNonIndexed() : geo, hex); };
  // carro pequeno (comprimento ~3.6 m) com cabine, vidros, rodas, para-choques; corpo branco = recebe a cor por instância
  const carGeo = (len, hgt, cab) => mergeGeometries([
    part(new THREE.BoxGeometry(len, hgt * .45, 1.7), 0xffffff, 0, .55, 0), part(new THREE.BoxGeometry(len * cab, hgt * .4, 1.55), 0xffffff, -len * .05, .55 + hgt * .42, 0),
    part(new THREE.BoxGeometry(len * cab * .96, hgt * .3, 1.6), 0x1e2a36, -len * .05, .55 + hgt * .43, 0), part(new THREE.BoxGeometry(len + .1, .14, 1.74), 0x2a2a2a, 0, .36, 0),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => part(new THREE.CylinderGeometry(.33, .33, .24, 10), 0x141414, a * len * .32, .33, b * .8, PI / 2)),
  ].map(g => g.index ? g.toNonIndexed() : g));
  const lightG = new THREE.SphereGeometry(.16, 6, 4);
  // faixas de rua válidas: linhas da grade + margens do Tibre, cortadas onde houver prédio, marco ou rio
  const blocked = (x, z) => busy.some(([a, b, c, d]) => x > a - 2 && x < c + 2 && z > b - 2 && z < d + 2) || inRiver(x, z, 2) || B.some(([bx, bz, w, d]) => Math.abs(x - bx) < w / 2 + 1.2 && Math.abs(z - bz) < d / 2 + 1.2) || Math.hypot(x, z + 100) > 520;
  const runs = []; const addLine = (f, a0, a1, step = 4, kind = 'grade') => { let cur = null; for (let a = a0; a <= a1; a += step) { const [x, z] = f(a); if (blocked(x, z)) { if (cur && cur.pts.length > 10) runs.push(cur); cur = null; } else { (cur ||= { pts: [], kind, along: [] }).pts.push([x, z]); cur.along.push(a); } } if (cur && cur.pts.length > 10) runs.push(cur); };
  for (let k = -12; k <= 12; k++) { const xc = k === 0 ? null : (k > 0 ? 12 + (k - 1) * 34 : -12 - (-k - 1) * 34); if (xc !== null) addLine(a => [xc, a], -560, 420, 4, 'x'); }
  for (let m = -17; m <= 12; m++) { const zc = 16 + m * 34; addLine(a => [a, zc], -480, 480, 4, 'z'); }
  [-1, 1].forEach(sd => addLine(a => [riverX(a) + sd * 33, a], -600, 400, 3, 'rio'));
  runs.forEach((r, ri) => { let L = 0; r.cum = [0]; for (let i = 1; i < r.pts.length; i++) { L += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); r.cum.push(L); } r.len = L; r.dir = ri % 2 ? 1 : -1; });   // mão única, alternando
  const along = (r, s) => { s = ((s % r.len) + r.len) % r.len; let i = Math.min(r.cum.length - 1, Math.max(1, Math.floor(s / (r.len / (r.cum.length - 1))) + 1)); while (i > 1 && r.cum[i - 1] > s) i--; while (i < r.cum.length - 1 && r.cum[i] < s) i++; const k = (s - r.cum[i - 1]) / (r.cum[i] - r.cum[i - 1] || 1), a = r.pts[i - 1], b = r.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  // perto de cruzamento? (linhas da grade a cada 34 m) — ninguém estaciona a menos de 9 m da esquina
  const nearCross = (r, s) => { if (r.kind === 'rio') return false; const [x, z] = along(r, s); const v = r.kind === 'x' ? z : x, m = (((v - (r.kind === 'x' ? 16 : 12)) % 34) + 34) % 34; return m < 9 || m > 34 - 9 || (r.kind === 'z' && (Math.abs(x) % 34 < 9)); };
  const TYPES = [['compacto', .5, [0xc83a2a, 0xf0e8d8, 0x2a4a7a, 0x6ab0a0, 0xe8c050, 0x3a3a3a, 0xa0a8b0, 0x8a2a3a]], ['sedan', .25, [0x2a2a2a, 0xa0a8b0, 0x3a4a6a, 0xf0f0ec, 0x5a2a2a]], ['taxi', .13, [0xf4f4f0]], ['utilitario', .12, [0xf0f0ec, 0x3a5a8a, 0x9a9a9a]]];
  const IM = {}; [...TYPES.map(t => t[0]), 'onibus'].forEach(t => { IM[t] = { geo: makeVehicleGeo(t), list: [] }; });
  const pick = () => { let r0 = R(); for (const t of TYPES) { if ((r0 -= t[1]) < 0) return t; } return TYPES[0]; };
  const cars = []; S.lifeRuns = runs.length;
  // ESTACIONADOS: em paralelo, encostados no meio-fio do lado direito da via (0,3 m), alinhados no sentido do trânsito,
  // um atrás do outro com 0,8–1,6 m de folga, vagas vazias aqui e ali, nunca perto de esquina
  runs.forEach(r => { let s = 6; while (s < r.len - 6) { const T0 = pick(), L = VEH_SPEC[T0[0]].L, W = VEH_SPEC[T0[0]].W; if (R() < .22 || nearCross(r, s + L / 2)) { s += 4; continue; }
      const off = r.kind === 'rio' ? 2.4 : (2.7 - .3 - W / 2); cars.push({ t: T0[0], col: T0[2][Math.floor(R() * T0[2].length)], r, s: s + L / 2, v: 0, lane: off * r.dir, len: L }); s += L + .8 + R() * .8; } });
  // EM MOVIMENTO: na faixa de rolamento (mão única), espaçados ≥ 14 m, mesma velocidade na via (ninguém atravessa ninguém)
  runs.forEach(r => { const n = Math.floor(r.len / 38), v = (r.kind === 'rio' ? 12 : 8) + R() * 2; for (let i = 0; i < n; i++) { const bus = r.kind !== 'x' && R() < .08, T0 = bus ? ['onibus', 0, [0xe8782a]] : pick();
      cars.push({ t: T0[0], col: T0[2][Math.floor(R() * T0[2].length)], r, s: i * r.len / n + R() * 4, v: v * r.dir, lane: (r.kind === 'rio' ? -1.2 : -.8) * r.dir, len: VEH_SPEC[T0[0]].L }); } });
  const lowGeo = (t) => { const S2 = VEH_SPEC[t], L = S2.L, W = S2.W, H = S2.H; const a = new THREE.BoxGeometry(L, H * .55, W); a.translate(0, H * .3 + .1, 0); const b = new THREE.BoxGeometry(L * .55, H * .4, W * .92); b.translate(-L * .05, H * .72, 0);
    const c2 = (g, hex) => { const cc = new THREE.Color(hex), n = g.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = cc.r; arr[i * 3 + 1] = cc.g; arr[i * 3 + 2] = cc.b; } g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); g.deleteAttribute('uv'); return g.toNonIndexed(); };
    return mergeGeometries([c2(a, 0xffffff), c2(b, 0x8a9aaa)]); };
  Object.entries(IM).forEach(([t, o]) => { const lst = cars.filter(c => c.t === t); if (!lst.length) return;
    const lm = new THREE.InstancedMesh(lowGeo(t), new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toon(0).gradientMap }), lst.length); lm.castShadow = false; city.add(lm); lst.forEach((c, i) => { c.lm = lm; C.setHex(c.col); lm.setColorAt(i, C); });
    const im = new THREE.InstancedMesh(o.geo.body, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toon(0).gradientMap }), lst.length), dm = new THREE.InstancedMesh(o.geo.detail, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toon(0).gradientMap }), lst.length);
    im.castShadow = dm.castShadow = false; city.add(im, dm); lst.forEach((c, i) => { c.im = im; c.dm = dm; c.i = i; C.setHex(c.col); im.setColorAt(i, C); }); });
  S.carCount = cars.length;
  const hl = new THREE.InstancedMesh(lightG, basic(0xfff2c0), cars.length * 2), tl = new THREE.InstancedMesh(lightG, basic(0xff3020), cars.length * 2); hl.frustumCulled = tl.frustumCulled = false; hl.castShadow = tl.castShadow = false; city.add(hl, tl);
  // pedestres: corpo (cápsula) + cabeça, cores variadas, andando nas calçadas (afastados da pista) e nas praças/pontes
  const NP = 1600, pb = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.24, .9, 3, 6), toon(0xffffff), NP), ph = new THREE.InstancedMesh(new THREE.SphereGeometry(.17, 8, 6), toon(0xf0a868), NP); pb.castShadow = ph.castShadow = false; city.add(pb, ph);
  const peds = []; const SHIRT = [0xc83a3a, 0x3a6aa8, 0xe8c050, 0xf4f0e8, 0x2a2a2a, 0x6a9a5a, 0xd88a5a, 0x8a5aa8, 0x4ab0c0];
  for (let i = 0; i < NP; i++) { const r = runs[Math.floor(R() * runs.length)]; C.setHex(SHIRT[Math.floor(R() * SHIRT.length)]); pb.setColorAt(i, C); C.setHSL(.06, .5, .45 + R() * .25); ph.setColorAt(i, C);
    peds.push({ r, s: R() * r.len, v: (1.1 + R() * .6) * (R() < .5 ? 1 : -1), side: (R() < .5 ? 1 : -1) * (r.kind === 'rio' ? 5.2 : 3.35 + R() * .3), ph: R() * 6 }); }
  // gente nas praças (Navona e Panteão) passeando em volta das fontes
  const plaza = []; for (let i = 0; i < 420; i++) plaza.push({ c: i % 2 ? [160, 75] : [190, 25], rx: 6 + R() * 16, rz: i % 2 ? 10 + R() * 45 : 6 + R() * 14, a: R() * TAU, v: (.04 + R() * .05) * (R() < .5 ? 1 : -1) });
  const qb = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.24, .9, 3, 6), toon(0xffffff), plaza.length), qh = new THREE.InstancedMesh(new THREE.SphereGeometry(.17, 8, 6), toon(0xf0a868), plaza.length); qb.castShadow = qh.castShadow = false; city.add(qb, qh);
  plaza.forEach((p, i) => { C.setHex(SHIRT[i % SHIRT.length]); qb.setColorAt(i, C); });
  // barcos no Tibre
  const boats = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 12), toon(0xf4f0e8)); hull.position.y = .8; const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 4), toon(0x2a5a7a)); cab.position.set(0, 2, -1);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.2, 6, 4), basic(0xfff2c0)); l.position.set(0, 2.9, 2); g.add(hull, cab, l); city.add(g); boats.push({ g, z: -500 + i * 230, v: (i % 2 ? 1 : -1) * 3 }); }
  // revoada de estorninhos (murmuração) sobre os telhados
  const NB = 1800, bg = new THREE.BufferGeometry(), bp = new Float32Array(NB * 3), bseed = new Float32Array(NB * 3); for (let i = 0; i < NB * 3; i++) bseed[i] = R();
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); const birds = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0x1a1418, size: .9, sizeAttenuation: true, transparent: true, opacity: .85, depthWrite: false })); birds.frustumCulled = false; city.add(birds);
  const setCar = (c, t, upd = true) => { const s = c.s + c.v * t, [x, z, a] = along(c.r, s), ang = a + (c.v < 0 ? PI : 0), off = c.lane; const nx = Math.cos(a), nz = -Math.sin(a);
    M4.compose(V.set(x + nx * off, 0, z + nz * off), Q.setFromAxisAngle(UP, ang - PI / 2), SC.set(1, 1, 1)); const far = S.camLocal ? (Math.hypot(x + nx * off - S.camLocal.x, z + nz * off - S.camLocal.z) > 90) : false; c.lm.setMatrixAt(c.i, far ? M4 : ZERO); c.im.setMatrixAt(c.i, far ? ZERO : M4); c.dm.setMatrixAt(c.i, far ? ZERO : M4); return [x + nx * off, z + nz * off, ang]; };
  S.life = (t) => { let h = 0;
    cars.forEach(c => { const [x, z, ang] = setCar(c, t); const fx = Math.sin(ang), fz = Math.cos(ang), sx = Math.cos(ang), sz = -Math.sin(ang), L = c.len / 2;
      [-1, 1].forEach(sd => { M4.compose(V.set(x + fx * L + sx * sd * .6, .65, z + fz * L + sz * sd * .6), Q.identity(), SC.setScalar(c.v ? 1 : .01)); hl.setMatrixAt(h, M4); M4.compose(V.set(x - fx * L + sx * sd * .6, .65, z - fz * L + sz * sd * .6), Q.identity(), SC.setScalar(c.v ? .8 : .01)); tl.setMatrixAt(h++, M4); }); });
    cars.forEach(c => { c.im.instanceMatrix.needsUpdate = true; c.dm.instanceMatrix.needsUpdate = true; c.lm.instanceMatrix.needsUpdate = true; }); hl.instanceMatrix.needsUpdate = tl.instanceMatrix.needsUpdate = true;
    peds.forEach((p, i) => { const s = p.s + p.v * t, [x, z, a] = along(p.r, s), nx = Math.cos(a), nz = -Math.sin(a), bob = Math.abs(Math.sin(t * 6 + p.ph)) * .06;
      M4.compose(V.set(x + nx * p.side, .7 + bob, z + nz * p.side), Q.identity(), SC.set(1, 1, 1)); pb.setMatrixAt(i, M4); M4.compose(V.set(x + nx * p.side, 1.55 + bob, z + nz * p.side), Q.identity(), SC.set(1, 1, 1)); ph.setMatrixAt(i, M4); });
    pb.instanceMatrix.needsUpdate = ph.instanceMatrix.needsUpdate = true;
    plaza.forEach((p, i) => { const a = p.a + p.v * t, x = p.c[0] + Math.cos(a) * p.rx, z = p.c[1] + Math.sin(a) * p.rz, bob = Math.abs(Math.sin(t * 6 + i)) * .06; M4.compose(V.set(x, .7 + bob, z), Q.identity(), SC.set(1, 1, 1)); qb.setMatrixAt(i, M4); M4.compose(V.set(x, 1.55 + bob, z), Q.identity(), SC.set(1, 1, 1)); qh.setMatrixAt(i, M4); });
    qb.instanceMatrix.needsUpdate = qh.instanceMatrix.needsUpdate = true;
    boats.forEach(b => { let z = b.z + b.v * t; z = ((z + 600) % 1000 + 1000) % 1000 - 600; b.g.position.set(riverX(z) + (b.v > 0 ? 6 : -6), 0, z); b.g.rotation.y = b.v > 0 ? 0 : PI; });
    // murmuração: nuvem que se dobra e muda de forma (soma de senos), a ~70–110 m de altura sobre Trastevere
    const cx = 40 + 60 * Math.sin(t * .15), cz = -120 + 40 * Math.cos(t * .11), cy = 85 + 10 * Math.sin(t * .3);
    for (let i = 0; i < NB; i++) { const u = bseed[i * 3], v = bseed[i * 3 + 1], w = bseed[i * 3 + 2], a = u * TAU + t * .4, b = v * PI;
      const rr = 18 + 14 * Math.sin(a * 2 + t * .9 + w * 3) + 6 * Math.sin(b * 3 - t);
      bp[i * 3] = cx + Math.cos(a) * Math.sin(b) * rr * 1.8 + Math.sin(t * .7 + w * 6) * 6; bp[i * 3 + 1] = cy + Math.cos(b) * rr * .5 + Math.sin(a * 3 + t) * 4; bp[i * 3 + 2] = cz + Math.sin(a) * Math.sin(b) * rr + Math.cos(t * .5 + u * 5) * 6; }
    bg.attributes.position.needsUpdate = true; };
}
