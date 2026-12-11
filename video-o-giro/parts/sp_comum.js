// SÃO PAULO · peças comuns (ACOPLADOS): fachadas, letreiros (com japonês de verdade na Liberdade), pichação,
// fios de poste, postes, e os veículos detalhados da série: a BIKE da Lia e a MOTO de entrega (CG com baú).
export function spCommon(G) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, rng } = G, TAU = PI * 2;
  const R = rng(1101);
  const pick = (a) => a[Math.floor(R() * a.length)];
  // ---------- texto de pichação (letras retas e pontudas, estilo "pixo" paulistano) ----------
  const pixo = (g, x, y, h, n, col = '#111') => { g.save(); g.strokeStyle = col; g.lineWidth = Math.max(2, h * .09); g.lineCap = 'square';
    for (let i = 0; i < n; i++) { const cx = x + i * h * .62; g.beginPath(); const k = Math.floor(R() * 5);
      if (k === 0) { g.moveTo(cx, y + h); g.lineTo(cx, y); g.lineTo(cx + h * .45, y); g.lineTo(cx + h * .45, y + h * .5); g.lineTo(cx, y + h * .5); }
      else if (k === 1) { g.moveTo(cx, y + h); g.lineTo(cx + h * .22, y); g.lineTo(cx + h * .45, y + h); g.moveTo(cx + h * .1, y + h * .6); g.lineTo(cx + h * .35, y + h * .6); }
      else if (k === 2) { g.moveTo(cx + h * .45, y); g.lineTo(cx, y); g.lineTo(cx, y + h); g.lineTo(cx + h * .45, y + h); }
      else if (k === 3) { g.moveTo(cx, y + h); g.lineTo(cx, y); g.lineTo(cx + h * .45, y + h); g.lineTo(cx + h * .45, y); }
      else { g.moveTo(cx, y); g.lineTo(cx + h * .45, y); g.moveTo(cx + h * .22, y); g.lineTo(cx + h * .22, y + h * 1.15); }
      g.stroke(); } g.restore(); };
  // ---------- fachada de prédio paulistano: janelas (acesas/apagadas, persianas, ar-condicionado, grades), reboco manchado, pichação no topo ----------
  const facade = (o = {}) => { const W = 512, Hh = 1024, base = o.base ?? pick(['#c8b8a0', '#d8c8a8', '#b8a890', '#c0b4a4', '#a89880', '#d0c0b0', '#9a9488', '#c8a888']), lit = o.lit ?? .45, cols = o.cols ?? 5, rows = o.rows ?? 9, pix = o.pix ?? true;
    return canvasTex(W, Hh, (g) => { g.fillStyle = base; g.fillRect(0, 0, W, Hh);
      for (let i = 0; i < 60; i++) { const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, 'rgba(40,30,20,0)'); gr.addColorStop(1, 'rgba(40,30,20,.25)'); g.fillStyle = gr; g.fillRect(R() * W, R() * Hh * .6, 2 + R() * 8, Hh); }
      const cw = W / cols, rh = Hh / rows;
      for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * .18, y = r * rh + rh * .2, w = cw * .64, h = rh * .58, on = R() < lit;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y - 4, w + 8, h + 10);
        if (o.day !== false) { const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, pick(['#bfe0f4', '#a8d0ec', '#d4ecf8'])); gr.addColorStop(1, pick(['#5a8ab0', '#6a98bc', '#4a7aa0'])); g.fillStyle = gr; } else if (on) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, pick(['#ffe0a0', '#fff0c8', '#ffd890', '#d8f0ff'])); gr.addColorStop(1, pick(['#e8a858', '#f0c070', '#b8d8f0'])); g.fillStyle = gr; } else g.fillStyle = pick(['#1e2228', '#2a2e34', '#262a30']);
        g.fillRect(x, y, w, h); if (o.day !== false) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x + w * .15, y + h); g.lineTo(x + w * .45, y); g.lineTo(x + w * .6, y); g.lineTo(x + w * .3, y + h); g.fill(); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + w / 2 - 1, y, 2, h);
        if (R() < .35) { g.fillStyle = pick(['#a87850', '#e8e0d0', '#7a5a3a']); g.fillRect(x, y, w, h * (.3 + R() * .5)); }   // persiana
        if (R() < .25) { g.fillStyle = '#e8e8e4'; g.fillRect(x + w * .2, y + h + 4, w * .6, rh * .14); g.fillStyle = '#9a9a9a'; for (let k = 0; k < 4; k++) g.fillRect(x + w * .25 + k * w * .13, y + h + 6, 2, rh * .1); }   // ar-condicionado
        if (R() < .3) { g.strokeStyle = 'rgba(30,30,30,.8)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + k * w / 5, y); g.lineTo(x + k * w / 5, y + h); g.stroke(); } }   // grade
        if (R() < .12) { g.strokeStyle = '#e8e8e8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 6, y + h + 2); g.lineTo(x + w + 6, y + h + 2); g.stroke(); for (let k = 0; k < 4; k++) { g.fillStyle = pick(['#c83a3a', '#3a6ac8', '#f0f0f0', '#e8c030', '#3a9a5a']); g.fillRect(x + k * w / 4, y + h + 2, w / 6, rh * .16); } }   // varal
      }
      if (pix) { const n = 3 + Math.floor(R() * 4); for (let i = 0; i < n; i++) pixo(g, 10 + R() * 120, 20 + i * 46, 34, 4 + Math.floor(R() * 4), pick(['#111', '#1a1a1a', '#2a1a1a'])); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, 12); }); };
  // ---------- letreiro (fundo, texto em português e/ou japonês) ----------
  const sign = (lines, { bg = '#c8102e', fg = '#fff8e8', w = 512, h = 160, border = '#f2d040', jp = false } = {}) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = fg; g.textAlign = 'center'; lines.forEach((ln, i) => { const isJ = /[぀-ヿ一-龯]/.test(ln); g.font = `900 ${Math.floor(h / (lines.length + .6))}px ${isJ ? 'IPAGothic' : 'RC, sans-serif'}`; g.fillText(ln, w / 2, h * (i + 1) / (lines.length + .35)); }); });
  // ---------- fios de poste (catenária) entre dois pontos ----------
  const wire = (parent, a, b, sag = .6, r = .012, c = 0x111111) => { const pts = []; for (let i = 0; i <= 16; i++) { const q = i / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * PI) * sag, a[2] + (b[2] - a[2]) * q)); }
    const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 4), toon(c), { parent, shadow: false }); m.userData.nocollide = true; return m; };
  // poste de concreto com transformador e cruzetas
  const pole = (parent, p) => { const g = group(parent, p); cyl(.11, .16, 9, toon(0xb8b4ac), { pos: [0, 4.5, 0], parent: g }, 8); box(1.6, .1, .1, toon(0x8a8a86), { pos: [0, 8.4, 0], parent: g }); box(1.2, .1, .1, toon(0x8a8a86), { pos: [0, 7.6, 0], parent: g });
    if (R() < .5) { cyl(.25, .25, .7, toon(0x7a8288), { pos: [.3, 6.8, 0], parent: g }, 12); }
    for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(.03, .04, .12, 6), toon(0xe8e8e8), { pos: [-.6 + k * .6, 8.5, 0], parent: g });
    g.userData.top = [p[0], p[1] + 8.4, p[2]]; return g; };

  // =====================================================================
  // BIKE da Lia: quadro de alumínio (tubo superior, inferior, de selim, gancheiras), garfo, rodas com raios, pneus,
  // pedivela e corrente, pedais, selim, guidão com manoplas, para-lamas, farol e lanterna. Frente = +x. Rodas em ±.52.
  // =====================================================================
  const makeBike = (color = 0x2a8ac8) => { const b = group(null), fm = toon(color), dark = toon(0x1a1a1c), metal = toon(0xb8bcc2), tire = toon(0x141414);
    const tube = (a, c, r = .022, m = fm) => { const A = new THREE.Vector3(...a), C = new THREE.Vector3(...c), L = A.distanceTo(C); const t = mesh(new THREE.CylinderGeometry(r, r, L, 10), m, { parent: b }); t.position.copy(A).add(C).multiplyScalar(.5); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), C.clone().sub(A).normalize()); return t; };
    const BB = [0, .3, 0], SEAT = [-.16, .78, 0], HEAD = [.42, .8, 0], RA = [-.52, .34, 0], FA = [.52, .34, 0];
    tube(BB, SEAT, .022); tube(SEAT, HEAD, .02); tube(BB, [.43, .72, 0], .026); [-1, 1].forEach(s => { tube([BB[0], BB[1], s * .04], [RA[0], RA[1], s * .06], .012); tube([SEAT[0] + .01, SEAT[1] - .05, s * .03], [RA[0], RA[1], s * .06], .011); tube([HEAD[0], HEAD[1] - .12, s * .03], [FA[0], FA[1], s * .06], .014, metal); });
    tube(HEAD, [HEAD[0] - .04, HEAD[1] + .26, 0], .018, dark); [-1, 1].forEach(s => tube([HEAD[0] - .04, HEAD[1] + .26, 0], [HEAD[0] - .14, HEAD[1] + .27, s * .28], .012, dark));
    [-1, 1].forEach(s => { const gp = cyl(.019, .019, .1, toon(0x2a2a2a), { pos: [HEAD[0] - .14, HEAD[1] + .27, s * .26], rot: [PI / 2, 0, 0], parent: b }, 8); });
    tube(SEAT, [SEAT[0] - .02, SEAT[1] + .1, 0], .014, metal); { const s = mesh(new THREE.BoxGeometry(.26, .05, .13), dark, { pos: [SEAT[0] - .03, SEAT[1] + .13, 0], parent: b }); s.scale.set(1, 1, .9); }
    // rodas: pneu (toro), aro, cubo, 24 raios
    const wheel = (c) => { const w = group(b, c); mesh(new THREE.TorusGeometry(.33, .028, 8, 40), tire, { parent: w }); mesh(new THREE.TorusGeometry(.3, .01, 6, 40), metal, { parent: w, shadow: false }); cyl(.025, .025, .1, metal, { rot: [PI / 2, 0, 0], parent: w }, 10);
      for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; const sp = mesh(new THREE.CylinderGeometry(.002, .002, .3, 3), metal, { parent: w, shadow: false }); sp.position.set(Math.cos(a) * .15, Math.sin(a) * .15, (k % 2 ? .02 : -.02)); sp.rotation.z = a - PI / 2; }
      return w; };
    b.userData.wheels = [wheel(RA), wheel(FA)];
    // pedivela, coroa, corrente, pedais
    const crank = group(b, BB); mesh(new THREE.TorusGeometry(.09, .008, 6, 28), metal, { pos: [0, 0, .06], parent: crank }); cyl(.08, .08, .006, metal, { pos: [0, 0, .06], rot: [PI / 2, 0, 0], parent: crank }, 24);
    [-1, 1].forEach(s => { const arm = box(.03, .17, .015, metal, { pos: [0, s * .085, s * .08], parent: crank }); box(.1, .02, .07, dark, { pos: [0, s * .17, s * .1], parent: crank }); }); b.userData.crank = crank;
    [[BB, RA]].forEach(() => { [.09, -.09].forEach(dy => tube([BB[0], BB[1] + dy, .06], [RA[0], RA[1] + dy * .45, .06], .005, toon(0x3a3a3e))); });
    // para-lamas, farol (aceso) e lanterna vermelha, refletor
    [RA, FA].forEach((c, i) => { const f = mesh(new THREE.TorusGeometry(.36, .02, 4, 20, PI * .55), dark, { pos: c, rot: [0, 0, i ? .3 : PI * .4], parent: b }); f.scale.z = 2; });
    mesh(new THREE.SphereGeometry(.035, 10, 8), basic(0xfff6d8), { pos: [HEAD[0] + .06, HEAD[1] + .02, 0], parent: b, shadow: false }); mesh(new THREE.SphereGeometry(.025, 8, 6), basic(0xff2a2a), { pos: [SEAT[0] - .12, SEAT[1] + .02, 0], parent: b, shadow: false });
    b.userData.grip = [HEAD[0] - .14, HEAD[1] + .27]; b.userData.seat = [SEAT[0] - .03, SEAT[1] + .16]; b.userData.bb = BB;
    b.userData.update = (dist) => { const a = -dist / .36; b.userData.wheels.forEach(w => w.rotation.z = a); crank.rotation.z = a * .45; };
    return b; };

  // =====================================================================
  // MOTO de entrega (estilo 160 cc): pneus, rodas de liga, disco de freio, garfo, tanque, banco, carenagem lateral,
  // motor, escapamento cromado, farol, piscas, retrovisores, guidão, e o BAÚ com adesivo. Frente = +x.
  // =====================================================================
  const makeMoto = (color = 0xc82a2a, bauTxt = 'ENTREGAS') => { const m = group(null), cm = toon(color), dark = toon(0x18181a), chrome = toon(0xd8dce0), tire = toon(0x121212);
    const wheel = (x) => { const w = group(m, [x, .3, 0]); mesh(new THREE.TorusGeometry(.26, .05, 10, 36), tire, { parent: w }); cyl(.21, .21, .06, toon(0x2a2a2e), { rot: [PI / 2, 0, 0], parent: w }, 24);
      for (let k = 0; k < 5; k++) { const sp = box(.03, .2, .04, chrome, { parent: w }); sp.rotation.z = k / 5 * TAU; sp.position.set(Math.sin(k / 5 * TAU) * -.1, Math.cos(k / 5 * TAU) * .1, 0); }
      cyl(.12, .12, .01, chrome, { pos: [0, 0, .045], rot: [PI / 2, 0, 0], parent: w }, 20); return w; };
    m.userData.wheels = [wheel(-.65), wheel(.68)];
    [-1, 1].forEach(s => { const f = cyl(.025, .025, .75, chrome, { parent: m }, 10); f.position.set(.58, .62, s * .09); f.rotation.z = .42; });
    box(.85, .08, .1, dark, { pos: [0, .42, 0], rot: [0, 0, .05], parent: m });   // quadro
    const tank = mesh(new THREE.SphereGeometry(.22, 16, 12), cm, { pos: [.18, .82, 0], parent: m, ol: true, olt: .01 }); tank.scale.set(1.4, .75, .9);
    mesh(new THREE.BoxGeometry(.06, .02, .2), toon(0xf2f2f2), { pos: [.25, .9, 0], parent: m });
    const seat = box(.62, .09, .26, dark, { pos: [-.3, .86, 0], parent: m }); box(.5, .03, .27, toon(0x2a2a2e), { pos: [-.3, .91, 0], parent: m });
    [-1, 1].forEach(s => { const sc = box(.4, .2, .02, cm, { pos: [-.25, .7, s * .14], parent: m }); });
    box(.38, .32, .26, toon(0x3a3a3e), { pos: [.05, .5, 0], parent: m }); for (let k = 0; k < 5; k++) box(.3, .015, .28, toon(0x5a5a5e), { pos: [.08, .38 + k * .06, 0], parent: m });   // motor com aletas
    { const ex = cyl(.045, .05, .9, chrome, { parent: m }, 12); ex.position.set(-.35, .38, .17); ex.rotation.z = PI / 2 - .12; cyl(.055, .045, .15, toon(0x2a2a2a), { pos: [-.82, .43, .17], rot: [0, 0, PI / 2 - .12], parent: m }, 12); }
    // frente: farol, carenagem, painel, guidão, retrovisores, piscas
    { const hd = group(m, [.72, 1.05, 0]); const fl = cyl(.1, .11, .12, cm, { rot: [0, 0, PI / 2], parent: hd }, 16); mesh(new THREE.CircleGeometry(.085, 20), basic(0xfff8e0), { pos: [.065, 0, 0], rot: [0, PI / 2, 0], parent: hd, shadow: false });
      cyl(.012, .012, .66, dark, { pos: [-.12, .16, 0], rot: [PI / 2, 0, 0], parent: hd }, 8); [-1, 1].forEach(s => { cyl(.02, .02, .1, toon(0x2a2a2a), { pos: [-.12, .16, s * .3], rot: [PI / 2, 0, 0], parent: hd }, 8); cyl(.006, .006, .25, dark, { pos: [-.14, .3, s * .22], parent: hd }, 5); const mr = cyl(.05, .05, .01, chrome, { pos: [-.14, .43, s * .23], rot: [0, 0, PI / 2], parent: hd }, 12);
        mesh(new THREE.SphereGeometry(.025, 8, 6), basic(0xffa020), { pos: [.02, -.05, s * .14], parent: hd, shadow: false }); }); m.userData.grip = [.6, 1.21]; }
    mesh(new THREE.SphereGeometry(.03, 8, 6), basic(0xff2020), { pos: [-.78, .82, 0], parent: m, shadow: false });
    // baú de entrega com adesivo
    const bau = group(m, [-.66, 1.18, 0]); box(.46, .44, .44, toon(0xd02a2a), { parent: bau, ol: true, olt: .01 }); box(.48, .04, .46, toon(0x1a1a1a), { pos: [0, .22, 0], parent: bau });
    const st = canvasTex(256, 256, (g) => { g.fillStyle = '#d02a2a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2d040'; g.beginPath(); g.roundRect(20, 70, 216, 116, 20); g.fill(); g.fillStyle = '#1a1a1a'; g.font = '900 40px RC, sans-serif'; g.textAlign = 'center'; g.fillText(bauTxt, 128, 142); g.font = '700 22px RC, sans-serif'; g.fillText('(11) 9 4821-0773', 128, 172); });
    [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(.4, .4), basic(0xffffff, { map: st }), { pos: [0, 0, s * .223], rot: [0, s > 0 ? 0 : PI, 0], parent: bau, shadow: false }));
    m.userData.seat = [-.25, .95]; m.userData.update = (dist) => m.userData.wheels.forEach(w => w.rotation.z = -dist / .31);
    return m; };

  const cloudTex = (() => { let t = null; return () => t ||= canvasTex(512, 256, (g, w, h) => { const blob = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }; g.fillStyle = 'rgba(190,205,225,1)'; [[120, 170, 70], [210, 140, 95], [320, 150, 80], [400, 175, 60]].forEach(([x, y, r]) => blob(x, y + 10, r)); g.fillStyle = '#ffffff'; [[120, 160, 70], [210, 128, 95], [320, 140, 80], [400, 165, 60], [270, 175, 60]].forEach(([x, y, r]) => blob(x, y, r)); g.fillStyle = 'rgba(190,205,225,1)'; g.fillRect(40, 200, 430, 60); g.clearRect(0, 205, w, 60); }); })();
  const sky = (S, n = 14, R0 = 160, y0 = 45) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .3, s = 30 + R() * 30; const m = mesh(new THREE.PlaneGeometry(s, s * .5), new THREE.MeshBasicMaterial({ map: cloudTex(), transparent: true, depthWrite: false, fog: false }), { pos: [Math.cos(a) * R0, y0 + R() * 40, Math.sin(a) * R0], parent: S, shadow: false }); m.lookAt(0, m.position.y, 0); m.userData.nocollide = true; } };
  const DAYBG = [[0, '#4a9ad8'], [.55, '#8cc4ec'], [1, '#d8ecf6']];
  return { facade, sign, pixo, wire, pole, makeBike, makeMoto, R, pick, sky, DAYBG };
}
