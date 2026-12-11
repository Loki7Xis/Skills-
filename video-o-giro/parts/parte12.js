// ETHER 2050 · PARTE 3 (PRÉVIA) — no estilo do episódio do usuário: floresta de troncos altos com feixes de luz e névoa verde,
// personagens chapados (Gabi de capuz cinza; o arqueiro de capuz vermelho com o rosto na sombra), HUD de jogo (mapa com trilha,
// medidas), ciência em desenho de linha ciano sobre azul-petróleo (raio-X), legendas iguais.
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, show, cam, wp, proj,
  clamp, lerp, ease, sm, cyl, box, canvasTex, newSet, lights, gradientBg, rng, onoma, impact, decay, zoomPunch } = G;
const P = await import('./parte90.js');
for (const k in SH) delete SH[k];
const { T, STAND, GUARD, DUCK, mixP, seq, walkLite, setLight, makeToon } = P;
const TAU = PI * 2, R = rng(2050);
const fT = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ---------------- a floresta (no estilo do episódio: árvores gigantes de tronco grosso e casca chapada, chão verde-amarelado com folhas) ----------------
const S = newSet('floresta', [0, 0, 30000], gradientBg([[0, '#0e2418'], [.5, '#22402a'], [1, '#5a6a3a']]));
S.fog = new THREE.Fog(0x6a7458, 10, 70);
lights(S, { hemi: [0xf0f0d8, 0x3a4a22, 1.0], dir: [0xfff0c8, .9], dpos: [6, 20, 4], box: 22 });
{ // chão: verde-amarelado chapado com folhinhas secas espalhadas; trilha de terra lisa
  const grassT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#8fae34'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['#5a4a22', '#6a5a2a', '#4a3a1a', '#7a6a32', '#3a4a1a'][i % 5]; g.save(); g.translate(R() * w, R() * h); g.rotate(R() * PI); g.beginPath(); g.ellipse(0, 0, 3 + R() * 4, 1.5 + R() * 1.5, 0, 0, TAU); g.fill(); g.restore(); } });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(10, 10);
  mesh(new THREE.PlaneGeometry(140, 140), toon(0xffffff, { map: grassT }), { rot: [-PI / 2, 0, 0], parent: S }).userData.nocollide = true;
  const mudT = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${R() > .5 ? '50,32,18' : '130,96,64'},${.12 + R() * .15})`; g.beginPath(); g.ellipse(R() * w, R() * h, 6 + R() * 20, 3 + R() * 8, R() * 3, 0, TAU); g.fill(); } });
  mesh(new THREE.PlaneGeometry(2.4, 80), toon(0xffffff, { map: mudT }), { pos: [0, .01, -20], rot: [-PI / 2, 0, 0], parent: S, shadow: false }).userData.nocollide = true;
  // manchas de luz no chão (onde o sol atravessa as copas)
  const poolT = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,170,.6)'); gr.addColorStop(1, 'rgba(255,250,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  [[0, 1], [-.4, -8], [1, -15], [-2, -22], [2.5, -4]].forEach(([x, z]) => { const m = mesh(new THREE.PlaneGeometry(5, 3.5), new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { pos: [x, .03, z], rot: [-PI / 2, 0, R()], parent: S, shadow: false }); m.userData.nocollide = true; });
}
// árvores GIGANTES: tronco grosso, casca chapada em tom quente com riscos verticais e buracos de nó; raízes; galhos finos curvos; copas escuras no alto
const barkT = canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#8a7e70'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${R() > .4 ? '60,52,44' : '170,160,145'},${.35 + R() * .3})`; g.lineWidth = 1.5 + R() * 2.5; const x = R() * w; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 64) g.lineTo(x + Math.sin(y * .01 + i) * 4, y); g.stroke(); }
  g.fillStyle = 'rgba(40,34,28,.9)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(R() * w, 150 + R() * 700, 10 + R() * 8, 16 + R() * 10, 0, 0, TAU); g.fill(); }
  const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(.35, 'rgba(0,0,0,0)'); sh.addColorStop(.7, 'rgba(255,240,210,.08)'); sh.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); });
barkT.wrapS = THREE.RepeatWrapping;
const barkM = new THREE.MeshLambertMaterial({ map: barkT });
const TR = [];
for (let i = 0; i < 160 && TR.length < 46; i++) { const x = (R() - .5) * 46, z = -R() * 60 + 8; const r = .8 + R() * 1.0; if (Math.abs(x) < 1.8 + r) continue; if (Math.hypot(x - 3.2, z + 14) < 2.5 + r) continue; if (TR.some(([a, b, rr]) => Math.hypot(a - x, b - z) < r + rr + 1.2)) continue;
  const tr = group(S, [x, 0, z]); mesh(new THREE.CylinderGeometry(r * .92, r * 1.08, 40, 18), barkM, { pos: [0, 20, 0], rot: [0, R() * TAU, 0], parent: tr }); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + R(); mesh(new THREE.ConeGeometry(r * .5, 1.2, 6), barkM, { pos: [Math.cos(a) * r * .9, .4, Math.sin(a) * r * .9], rot: [Math.sin(a) * .9, 0, -Math.cos(a) * .9], parent: tr }); }
  if (R() < .6) { const a = R() * TAU, br = mesh(new THREE.CylinderGeometry(.06, .12, 7, 6), toon(0x4a3e30), { pos: [Math.cos(a) * 3, 14 + R() * 6, Math.sin(a) * 3], rot: [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1], parent: tr }); }
  tr.userData.nocollide = true; TR.push([x, z, r]); }
for (let i = 0; i < 40; i++) mesh(new THREE.SphereGeometry(5 + R() * 5, 10, 8), toon([0x1a3a1e, 0x22442a, 0x163018][i % 3]), { pos: [(R() - .5) * 60, 26 + R() * 8, -R() * 60 + 6], parent: S, shadow: false }).userData.nocollide = true;
// a árvore do arqueiro (tronco gigante com um galho firme a 4,4 m)
const ATREE = group(S, [3.2, 0, -14]); { mesh(new THREE.CylinderGeometry(1.2, 1.35, 40, 20), barkM, { pos: [0, 20, 0], parent: ATREE }); const br = cyl(.24, .34, 3.4, toon(0x6a5a48), { pos: [-1.9, 4.4, 0], rot: [0, 0, PI / 2 - .12], parent: ATREE }, 8); ATREE.userData.nocollide = true; }
// tufos de folhagem rente às raízes + cogumelos laranja na casca (como no episódio)
for (let i = 0; i < 60; i++) { const t = TR[i % TR.length]; const a = R() * TAU; mesh(new THREE.SphereGeometry(.3 + R() * .3, 8, 6), toon([0x3a7a2a, 0x4a8a32][i % 2]), { pos: [t[0] + Math.cos(a) * (t[2] + .3), .15, t[1] + Math.sin(a) * (t[2] + .3)], scale: [1.4, .6, 1.4], parent: S, shadow: false }).userData.nocollide = true; }
for (let i = 0; i < 20; i++) { const t = TR[i % TR.length]; const a = R() * TAU; for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(.12, .08, .04, 10), toon(0xd8902a), { pos: [t[0] + Math.cos(a) * t[2] * .98, 1.4 + k * .18, t[1] + Math.sin(a) * t[2] * .98], rot: [0, -a, 0], parent: S, shadow: false }); }
// feixes de luz (raios entre as copas) + poeira dourada
const rayT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,250,200,.0)'); gr.addColorStop(.2, 'rgba(255,250,200,.5)'); gr.addColorStop(1, 'rgba(255,250,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const RAYS = []; for (let i = 0; i < 10; i++) { const m = mesh(new THREE.PlaneGeometry(2.6 + R() * 2.5, 30), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5, side: THREE.DoubleSide, fog: false }), { pos: [(R() - .5) * 16, 13, -4 - i * 4.5], rot: [0, R() * PI, .3], parent: S, shadow: false }); m.userData.nocollide = true; RAYS.push(m); }
const MOTES = []; for (let i = 0; i < 60; i++) { const m = mesh(new THREE.SphereGeometry(.02, 6, 4), basic(0xf8f0b0, { transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }), { parent: S, shadow: false }); m.userData.o = [(R() - .5) * 10, .6 + R() * 3, -R() * 24 + 2, R() * 10]; MOTES.push(m); }
// pegadas na lama (bota), com passada longa (correndo: ~1,6 m)
const printT = canvasTex(128, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(30,18,8,.85)'; g.beginPath(); g.ellipse(w / 2, 80, 40, 62, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(w / 2, 190, 32, 44, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,90,60,.7)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w / 2 - 28, 40 + i * 18); g.lineTo(w / 2 + 28, 40 + i * 18); g.stroke(); } });
const PRINTS = []; for (let i = 0; i < 12; i++) { const z = -2 - i * 1.6, x = (i % 2 ? .22 : -.22); const m = mesh(new THREE.PlaneGeometry(.13, .26), basic(0xffffff, { map: printT, transparent: true, depthWrite: false }), { pos: [x, .02, z], rot: [-PI / 2, 0, PI], parent: S, shadow: false }); m.userData.nocollide = true; PRINTS.push([x, z]); }
S.update = (t) => { RAYS.forEach((m, i) => m.material.opacity = .4 + .15 * Math.sin(t * .7 + i)); MOTES.forEach(m => { const [x, y, z, ph] = m.userData.o; m.position.set(x + Math.sin(t * .5 + ph) * .4, y + Math.sin(t * .8 + ph) * .3, z); }); };

// ---------------- personagens ----------------
const mk = (k, o) => { T[k] = makeToon(o); scene.add(T[k].g); EXTRA.push(T[k].g); return T[k]; };
mk('gabi', { slim: true, skin: 0xe8b080, shirt: 0x3c4048, longSleeve: true, hood: 0x50545e, pants: 0x1e2026, shoes: 0x2a2a2e, hair: 0x2a1e18, brow: 0x1e140e, hairStyle: 'hood', belt: 0x4a3626, height: 1.74, seed: 71 });
mk('arq', { slim: true, skin: 0xc89070, shirt: 0x6a4428, longSleeve: true, hood: 0xa82a26, faceShadow: true, pants: 0x2a2420, shoes: 0x3a2414, hair: 0x1a1210, brow: 0x1a1210, hairStyle: 'hood', belt: 0x2a1a10, height: 1.74, seed: 73 });
// arco, aljava e flecha (3D, presos às mãos/costas)
const BOW = group(scene); { const arc = mesh(new THREE.TorusGeometry(.62, .02, 6, 30, PI * .9), toon(0x6a4022), { rot: [0, 0, PI / 2 + PI * .05], parent: BOW }); BOW.userData.str = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .61, 0), new THREE.Vector3(-.12, 0, 0), new THREE.Vector3(0, -.61, 0)]), new THREE.LineBasicMaterial({ color: 0xe8e0c8 })); BOW.add(BOW.userData.str); box(.05, .16, .05, toon(0x2a1a10), { parent: BOW }); } EXTRA.push(BOW);
const ARROW = group(scene); { cyl(.008, .008, .78, toon(0xc8a060), { rot: [0, 0, PI / 2], parent: ARROW }, 6); mesh(new THREE.ConeGeometry(.025, .08, 8), toon(0x9aa0a8), { pos: [.42, 0, 0], rot: [0, 0, -PI / 2], parent: ARROW }); [0, 1, 2].forEach(i => box(.1, .002, .04, toon(0xd8d8d8), { pos: [-.34, 0, 0], rot: [i * PI / 3, 0, 0], parent: ARROW })); } EXTRA.push(ARROW);
const QUIVER = group(scene); { cyl(.07, .06, .55, toon(0x5a3a1e), { parent: QUIVER }, 10); for (let i = 0; i < 5; i++) cyl(.005, .005, .3, toon(0xc8a060), { pos: [(i % 3 - 1) * .03, .38, (i % 2) * .03 - .015], parent: QUIVER }, 4); } EXTRA.push(QUIVER);
const hideAll = () => { Object.values(T).forEach(t => { t.prop = null; t.hold = null; }); };
const FOR = (t) => { show('floresta'); hideAll(); camera.far = 200; camera.updateProjectionMatrix(); S.update(t); FR.grade = { ...GR.warm, vig: .5, expo: 1.0, tint: [1.0, 1.02, .96], sat: 1.0, grain: .01, ca: 0 }; FR.bloom = .5;
  setLight(null); };
const putF = (t, p, ry) => { t.g.visible = true; t.g.position.set(...wp('floresta', p)); t.g.rotation.set(0, ry, 0); return t; };
const CROUCH = (u) => { const ph = u * 4.2, a = Math.sin(ph); return { ...STAND, hy: -9, lean: 5, lhip: .7 + a * .3, rhip: .7 - a * .3, lkn: 1.2 + Math.max(0, -a) * .3, rkn: 1.2 + Math.max(0, a) * .3, lsh: .5, rsh: .3, lel: .9, rel: .9 }; };

// ---------------- telas de ciência (linha ciano sobre azul-petróleo) e HUD ----------------
const SCI = (g, u, d, draw) => { const a = sm(0, .3, u) * (1 - sm(d - .25, d, u)); g.save(); g.globalAlpha = a; const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0d3446'); bg.addColorStop(1, '#082430'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(110,200,230,.07)'; g.lineWidth = 1; for (let x = 0; x < W; x += 54) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.shadowColor = 'rgba(120,230,255,.8)'; g.shadowBlur = 14; g.strokeStyle = 'rgba(170,235,255,.9)'; g.fillStyle = 'rgba(170,235,255,.9)'; g.lineWidth = 4; draw(g); g.restore(); };
const label = (g, s, x, y, size = 30, col = '#e8f6ff', al = 'left') => { g.save(); g.shadowBlur = 0; g.fillStyle = col; g.font = `800 ${size}px RC`; g.textAlign = al; g.fillText(s, x, y); g.restore(); };
const skeleton = (g, cx, top, hgt, k) => { const s = hgt / 100, X = (v) => cx + v * s, Y = (v) => top + v * s; g.beginPath(); g.arc(X(0), Y(7), 7 * s, 0, TAU); g.stroke(); // crânio
  [[0, 14, 0, 50]].forEach(([a, b, c, d2]) => { g.beginPath(); g.moveTo(X(a), Y(b)); g.lineTo(X(c), Y(d2)); g.stroke(); });   // coluna
  for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(X(0), Y(22 + i * 3.4), (10 - Math.abs(i - 2) * 1.2) * s, 1.4 * s, 0, 0, TAU); g.stroke(); }   // costelas
  [[-1, 1]].forEach(() => { [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(X(sd * 9), Y(17)); g.lineTo(X(sd * 13), Y(36)); g.lineTo(X(sd * 15), Y(52)); g.stroke(); g.beginPath(); g.moveTo(X(sd * 4), Y(52)); g.lineTo(X(sd * 6), Y(76)); g.lineTo(X(sd * 6.5), Y(97)); g.stroke(); }); });
  g.beginPath(); g.ellipse(X(0), Y(52), 9 * s, 4 * s, 0, 0, TAU); g.stroke();   // bacia
  // os pés (destaque)
  g.save(); g.strokeStyle = `rgba(255,200,80,${.4 + .6 * k})`; g.shadowColor = 'rgba(255,200,80,.9)'; g.lineWidth = 7; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(X(sd * 6.5), Y(97)); g.lineTo(X(sd * 6.5 + 15 * sd * 0 + 15), Y(100)); g.stroke(); }); g.restore(); };
const MAP = (g, u, a) => { if (a <= .01) return; g.save(); g.globalAlpha = a; const x = 250, y = 200, w = W - 500, h = 440; g.fillStyle = 'rgba(10,20,30,.85)'; g.beginPath(); g.roundRect(x - 10, y - 10, w + 20, h + 20, 22); g.fill(); g.strokeStyle = '#7ad8ff'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#3a7a3a'; g.fillRect(x, y, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = ['#2e6a2e', '#4a8a3a', '#3a7a34'][i % 3]; g.beginPath(); g.arc(x + (i * 137) % w, y + (i * 251) % h, 28 + (i % 4) * 6, 0, TAU); g.fill(); }
  g.strokeStyle = '#5ab0e8'; g.lineWidth = 16; g.beginPath(); g.moveTo(x + 60, y); g.bezierCurveTo(x + 140, y + 260, x + 20, y + 480, x + 90, y + h); g.stroke();
  const pts = [[.5, .9], [.55, .78], [.6, .66], [.62, .54], [.7, .44], [.74, .3]], n = Math.floor(sm(.3, 2.6, u) * pts.length); for (let i = 0; i < n; i++) { const [px, py] = pts[i]; g.fillStyle = '#ff3a3a'; g.save(); g.translate(x + px * w, y + py * h); g.rotate(-.5); g.beginPath(); g.ellipse(0, 0, 10, 18, 0, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = '#c8ff8a'; g.beginPath(); g.arc(x + .5 * w, y + .94 * h, 18, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,255,138,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(x + .5 * w, y + .94 * h, 34 + 10 * Math.sin(u * 5), 0, TAU); g.stroke();
  g.fillStyle = '#e8f6ff'; g.font = '800 30px RC'; g.fillText('RASTRO · ARQUEIRO (épico)', x + 20, y + 44); g.restore(); };

// ---------------- os planos ----------------
const TLS = Object.fromEntries(G.TL.shots.map(s => [s.id, s]));
// 1) "Parte 3. O Gabi decidiu seguir o arqueiro." — o Gabi na trilha olhando pra mata; o mapa abre com a trilha vermelha das pegadas
SH[1] = ({ u, t, d }) => { FOR(t); const gp = [0, 0, 1.2], Gb = putF(T.gabi, gp, PI); Gb.setPose({ ...STAND, lsh: .2, rsh: .4, rel: .6 }); Gb.setFace({ eyes: 'dot', brows: 'angry', mouth: 'line' });
  const k = ease(u / d); cam('floresta', [lerp(1.1, .8, k), 1.75, lerp(5.6, 5.0, k)], [-.1, 1.1, -2], { fov: 46, ap: .002 }); FR.maxblur = .012;
  FR.ov.push(() => MAP(ov, u - 1.6, sm(1.6, 2.0, u) * (1 - sm(d - .3, d, u)))); };
// 2) "Na lama, uma pegada de vinte e seis centímetros." — close na pegada; a régua do jogo mede
SH[2] = ({ u, t, d }) => { FOR(t); const [px, pz] = PRINTS[1]; cam('floresta', [px + .25, .55, pz + .55], [px, 0, pz], { fov: 34, ap: .01 }); FR.maxblur = .02;
  const Gb = putF(T.gabi, [px + .55, 0, pz + .45], PI + .6); Gb.setPose({ ...STAND, hy: -24, lhip: 1.4, rhip: .2, lkn: 1.5, rkn: 1.9, lean: 9, lsh: 1.0, rsh: .8, lel: .5, rel: .7 }); Gb.setFace({ eyes: 'dot', brows: 'neutral', mouth: 'line' });
  const k = sm(.8, 2.2, u); FR.ov.push(() => { const a = proj(wp('floresta', [px, .03, pz + .13])), b = proj(wp('floresta', [px, .03, pz - .13])); ov.save(); ov.strokeStyle = '#ffd24a'; ov.lineWidth = 5; ov.setLineDash([12, 8]); ov.beginPath(); ov.moveTo(a[0] + 80, a[1]); ov.lineTo(a[0] + 80 + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); ov.stroke(); ov.setLineDash([]);
    [a, b].forEach(p => { ov.beginPath(); ov.moveTo(p[0] + 60, p[1]); ov.lineTo(p[0] + 100, p[1]); ov.stroke(); }); if (k > .95) { ov.fillStyle = 'rgba(10,20,30,.85)'; ov.beginPath(); ov.roundRect(a[0] + 110, (a[1] + b[1]) / 2 - 40, 210, 80, 16); ov.fill(); ov.fillStyle = '#ffd24a'; ov.font = '900 46px RC'; ov.fillText('26 cm', a[0] + 132, (a[1] + b[1]) / 2 + 16); } ov.restore(); }); };
// 3) "O pé tem uns quinze por cento da altura. O arqueiro tinha um metro e setenta e quatro." — raio-X: pé × altura
SH[3] = ({ u, t, d }) => { FOR(t); cam('floresta', [0, 1.5, 3], [0, 1.4, -3], { fov: 46 }); FR.ov.push(() => SCI(ov, u, d, (g) => { const k = sm(.5, 2.5, u); skeleton(g, W / 2 - 60, 300, 1050, k);
    g.save(); g.strokeStyle = '#ffd24a'; g.shadowColor = 'rgba(255,210,74,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2 + 230, 300); g.lineTo(W / 2 + 230, 300 + 1050 * k); g.stroke(); g.restore();
    label(g, 'ALTURA', W / 2 + 250, 330, 30, '#ffd24a'); if (k > .9) label(g, '1,74 m', W / 2 + 250, 300 + 1050 + 10, 60, '#ffd24a');
    label(g, 'PÉ = 26 cm', W / 2 - 330, 1400, 40, '#ffd24a'); if (u > 2.6) { label(g, 'altura ≈ pé ÷ 0,15', W / 2, 1510, 46, '#e8f6ff', 'center'); label(g, '26 ÷ 0,15 ≈ 174 cm', W / 2, 1570, 40, '#9fe0ff', 'center'); } })); };
// 4) "E uma pegada longe da outra: ele estava correndo." — de cima, a sequência de pegadas; setas da passada (1,6 m × 0,7 m andando)
SH[4] = ({ u, t, d }) => { FOR(t); const k = ease(u / d); cam('floresta', [lerp(1.2, .6, k), lerp(5.5, 6.5, k), lerp(-1, -4, k)], [0, 0, lerp(-6, -10, k)], { fov: 46, ap: .002 });
  FR.ov.push(() => { ov.save(); for (let i = 1; i < 6; i++) { const [x0, z0] = PRINTS[i], [x1, z1] = PRINTS[i + 1]; const a = proj(wp('floresta', [x0, .03, z0])), b = proj(wp('floresta', [x1, .03, z1])); if (u < .6 + i * .35) continue; ov.strokeStyle = '#ffd24a'; ov.lineWidth = 5; ov.beginPath(); ov.moveTo(a[0] + 50, a[1]); ov.lineTo(b[0] + 50, b[1]); ov.stroke(); ov.fillStyle = '#ffd24a'; ov.font = '900 32px RC'; ov.fillText('1,6 m', (a[0] + b[0]) / 2 + 66, (a[1] + b[1]) / 2 + 10); }
    if (u > 3) { ov.fillStyle = 'rgba(10,20,30,.85)'; ov.beginPath(); ov.roundRect(60, 260, 560, 150, 20); ov.fill(); ov.fillStyle = '#e8f6ff'; ov.font = '800 32px RC'; ov.fillText('andando: ~0,7 m por passo', 90, 320); ov.fillStyle = '#ffd24a'; ov.fillText('correndo: 1,5 m ou mais', 90, 370); } ov.restore(); }); };
// 5) "O Gabi andou agachado. O som perde força com a distância." — agachado entre os troncos; anéis de som pequenos a cada passo
SH[5] = ({ u, t, d }) => { FOR(t); const z = lerp(-4, -8.5, u / d), gp = [-.6, 0, z], Gb = putF(T.gabi, gp, PI + .1); Gb.setPose(CROUCH(u)); Gb.setFace({ eyes: 'dot', brows: 'angry', mouth: 'line' });
  cam('floresta', [3.2, .9, z + 1.2], [-.6, .7, z - .4], { fov: 42, ap: .003 }); FR.maxblur = .012;
  FR.ov.push(() => { const fp = proj(T.gabi.joint('lfoot').toArray()); const ph = (u * 2.1) % 1; ov.save(); ov.strokeStyle = `rgba(180,235,255,${.7 * (1 - ph)})`; ov.lineWidth = 3; ov.beginPath(); ov.ellipse(fp[0], fp[1], 20 + ph * 90, (20 + ph * 90) * .3, 0, 0, TAU); ov.stroke(); ov.restore(); }); };
// 6) "O dobro de longe, um quarto do volume." — ondas de som: intensidade 1, 1/4, 1/9 (lei do inverso do quadrado; −6 dB a cada dobro)
SH[6] = ({ u, t, d }) => { FOR(t); cam('floresta', [0, 1.5, 3], [0, 1.4, -3], { fov: 46 }); FR.ov.push(() => SCI(ov, u, d, (g) => { const cx = 200, cy = 820; g.beginPath(); g.arc(cx, cy, 16, 0, TAU); g.fill();
    for (let i = 0; i < 7; i++) { const q = ((u * .8 + i / 7) % 1), r = 40 + q * 820; g.save(); g.globalAlpha *= (1 - q) * .8; g.beginPath(); g.arc(cx, cy, r, -.8, .8); g.stroke(); g.restore(); }
    [[1, 230, '1×', '100%'], [2, 460, '¼', '25% · −6 dB'], [3, 690, '1/9', '11% · −10 dB']].forEach(([n, r, f, txt], i) => { if (u < .6 + i * .9) return; g.save(); g.strokeStyle = '#ffd24a'; g.shadowColor = 'rgba(255,210,74,.8)'; g.setLineDash([10, 8]); g.beginPath(); g.arc(cx, cy, r, -.5, .5); g.stroke(); g.restore();
      const x = cx + r * Math.cos(.5) + 20, y = cy - r * Math.sin(.5) - 20; label(g, `${n}× longe`, x, y, 30); label(g, f, x, y + 56, 54, '#ffd24a'); label(g, txt, x, y + 98, 28, '#9fe0ff'); });
    label(g, 'a energia do som se espalha', W / 2, 340, 40, '#e8f6ff', 'center'); label(g, 'numa área que cresce com o quadrado da distância', W / 2, 390, 30, '#9fe0ff', 'center'); })); };
// 7) "Mas o arqueiro não estava fugindo." — a câmera sobe pelo tronco grosso até o galho: o arqueiro agachado lá em cima
const ARQ = [.6, 4.42, -14];
const ARY = Math.atan2(-.6 - ARQ[0], -9.6 - ARQ[2]), ACAM = (d = 2.6, y = 5.0) => { const a = ARY + .75; return [ARQ[0] + Math.sin(a) * d, y, ARQ[2] + Math.cos(a) * d]; };
const arqOn = (pose) => { const A = putF(T.arq, ARQ, ARY); A.setPose(pose); A.setFace({ eyes: 'dot', brows: 'angry', mouth: 'line' }); return A; };
const bowOn = (draw) => { scene.updateMatrixWorld(true); const l = T.arq.joint('ltip'), r = T.arq.joint('rtip'); BOW.visible = true; BOW.position.copy(l); const dir = l.clone().sub(r); dir.y = 0; dir.normalize(); BOW.rotation.set(0, Math.atan2(-dir.z, dir.x), 0);
  BOW.userData.str.geometry.setFromPoints([new THREE.Vector3(0, .61, 0), new THREE.Vector3(-.12 - .5 * draw, 0, 0), new THREE.Vector3(0, -.61, 0)]);
  ARROW.visible = draw > .05; ARROW.position.copy(l).add(dir.clone().multiplyScalar(-.25 * draw + .05)); ARROW.rotation.set(0, Math.atan2(-dir.z, dir.x), 0);
  const back = T.arq.joint('head'), fx = Math.sin(ARY), fz = Math.cos(ARY); QUIVER.visible = true; QUIVER.position.set(back.x - fx * .2, back.y - .32, back.z - fz * .2); QUIVER.rotation.set(-fz * .35, 0, fx * .35); };
SH[7] = ({ u, t, d }) => { FOR(t); const k = ease(u / d); arqOn({ ...STAND, hy: -12, lhip: .9, rhip: .8, lkn: 1.6, rkn: 1.5, lean: 4, lsh: .6, rsh: .4, lel: 1.0, rel: 1.3 }); bowOn(0);
  const Gb = putF(T.gabi, [-.6, 0, -9.5], PI + .1); Gb.setPose(CROUCH(u + 5)); Gb.setFace({ eyes: 'dot', brows: 'angry', mouth: 'line' });
  { const e = ACAM(3.2, 5.0); cam('floresta', [lerp(e[0], e[0], k), lerp(1.2, e[1], k), e[2]], [ARQ[0], lerp(2.5, 4.95, k), ARQ[2]], { fov: 44, ap: .002 }); } };
// 8) "Ele estava esperando." — ele puxa a corda; close na ponta da flecha; a mira vermelha do jogo trava no Gabi lá embaixo; corta pra "EM BREVE"
SH[8] = ({ u, t, d }) => { FOR(t); const drawK = sm(.2, 1.4, u), A = arqOn(mixP({ ...STAND, hy: -12, lhip: .9, rhip: .8, lkn: 1.6, rkn: 1.5, lean: 4, lsh: .6, rsh: .4, lel: 1.0, rel: 1.3 }, { ...STAND, hy: -12, lhip: .9, rhip: .8, lkn: 1.6, rkn: 1.5, lean: 2, lsh: 1.55, lel: .05, rsh: 1.45, rel: 2.4, rhand: 'fist', lhand: 'fist' }, drawK)); bowOn(drawK);
  const gbP = [-.6, 0, -9.6], Gb = putF(T.gabi, gbP, PI + .1); Gb.setPose(CROUCH(5.2)); Gb.setFace({ eyes: 'dot', brows: 'neutral', mouth: 'line' });
  const end = d - 2.2;
  if (u < 1.6) cam('floresta', ACAM(), [ARQ[0], 5.15, ARQ[2]], { fov: 44, ap: .003 });
  else if (u < end) { const tp = ARROW.position, o = SETS.floresta.position; cam('floresta', [tp.x - o.x - .15, tp.y - o.y + .12, tp.z - o.z + .35], [gbP[0], .8, gbP[2]], { fov: 34, ap: .002 }); FR.maxblur = .02;
    FR.ov.push(() => { const p = proj(wp('floresta', [gbP[0], 1.0, gbP[2]])), lk = sm(1.6, 2.6, u); ov.save(); ov.strokeStyle = '#ff3a3a'; ov.lineWidth = 5; const r = lerp(220, 70, lk); ov.beginPath(); ov.arc(p[0], p[1], r, 0, TAU); ov.stroke(); [0, 1, 2, 3].forEach(i => { const a = i * PI / 2; ov.beginPath(); ov.moveTo(p[0] + Math.cos(a) * (r - 20), p[1] + Math.sin(a) * (r - 20)); ov.lineTo(p[0] + Math.cos(a) * (r + 24), p[1] + Math.sin(a) * (r + 24)); ov.stroke(); });
      if (lk > .95) { ov.fillStyle = '#ff3a3a'; ov.font = '900 40px RC'; ov.textAlign = 'center'; ov.fillText('ALVO TRAVADO', p[0], p[1] - r - 30); } ov.restore(); }); }
  else { cam('floresta', ACAM(), [ARQ[0], 5.15, ARQ[2]], { fov: 44 }); FR.ov.push(() => { const a = sm(end, end + .3, u); ov.save(); ov.globalAlpha = a; ov.fillStyle = '#05080a'; ov.fillRect(0, 0, W, H); ov.fillStyle = '#ffd24a'; ov.font = '900 110px RC'; ov.textAlign = 'center'; ov.fillText('PARTE 3', W / 2, H * .44); ov.fillStyle = '#e8f6ff'; ov.font = '800 48px RC'; ov.fillText('EM BREVE', W / 2, H * .44 + 80); ov.restore(); }); } };
