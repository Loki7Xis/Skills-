// SÃO PAULO VISTA DO ALTO, À NOITE, COM GAROA: mar de prédios (milhares, instanciados) com janelas acesas, avenidas em grade
// com rios de faróis (brancos indo, vermelhos voltando), um elevado atravessando, torres de antena com luz vermelha piscando
// (o espigão da avenida), helipontos com "H", e a LIBERDADE com o brilho vermelho das lanternas no ponto de chegada (0, 0).
export function buildAereo(G, SP) {
  const { THREE, PI, mesh, group, toon, basic, box, cyl, canvasTex, newSet, lights, gradientBg } = G, TAU = PI * 2;
  const { R, pick } = SP;
  const S = newSet('spaereo', [0, 0, -20000], gradientBg(SP.DAYBG));
  S.fog = new THREE.Fog(0xd8e6f2, 500, 1800);
  lights(S, { hemi: [0xe8f2ff, 0x8a7058, 1.0], dir: [0xfff2dc, 1.3], dpos: [200, 500, 150], box: 600 }); SP.sky(S, 26, 900, 260);
  // textura de janelas (noite)
  const winT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#e8e0d4'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 16) for (let x = 6; x < w; x += 14) { const gr = g.createLinearGradient(x, y, x + 8, y + 9); gr.addColorStop(0, '#bfe0f4'); gr.addColorStop(1, '#5a8ab0'); g.fillStyle = gr; g.fillRect(x, y, 8, 9); } });
  winT.wrapS = winT.wrapT = THREE.RepeatWrapping; winT.repeat.set(1, 3);
  const N = 2600, geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
  const mat = toon(0xffffff, { map: winT });
  const city = new THREE.InstancedMesh(geo, mat, N); city.castShadow = false; S.add(city); city.userData.nocollide = true;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color();
  const blocks = []; let i = 0; const STEP = 34;
  for (let gx = -22; gx <= 22 && i < N; gx++) for (let gz = -22; gz <= 22 && i < N; gz++) { const cx = gx * STEP, cz = gz * STEP; if (Math.abs(gx) <= 1 && Math.abs(gz) <= 2) continue;   // Liberdade: prédios baixos (montados à parte)
    const d = Math.hypot(cx - 180, cz + 260); const tall = d < 260 ? 1 : 0;   // o "espigão" (prédios altos com antenas)
    for (let k = 0; k < 2 && i < N; k++) { const w = 9 + R() * 10, dd = 9 + R() * 10, h = (tall ? 70 + R() * 110 : 14 + R() * 50) * (R() < .1 ? 1.8 : 1);
      M4.compose(V.set(cx + (k ? 8 : -8) + (R() - .5) * 4, 0, cz + (R() - .5) * 10), Q.setFromEuler(new THREE.Euler(0, (R() - .5) * .1, 0)), SC.set(w, h, dd)); city.setMatrixAt(i, M4); city.setColorAt(i, C.set(pick([0xe8d8c0, 0xc8c0b0, 0xd8c8b8, 0xb8b0a8, 0xa8b0b8, 0xe0d0b0])));
      blocks.push([cx, cz, h, w, dd]); i++; } }
  city.count = i;
  // antenas com luz vermelha no espigão
  S.beacons = []; for (let k = 0; k < 14; k++) { const [cx, cz, h] = blocks.filter(b => Math.hypot(b[0] - 180, b[1] + 260) < 260)[k * 7 % 60] || [0, 0, 60]; const a = group(S, [cx, h, cz]); cyl(.6, 1.2, 40, toon(0xd8d8d8), { pos: [0, 20, 0], parent: a }, 6); for (let j = 0; j < 4; j++) box(4 - j, .4, .4, toon(0xd8d8d8), { pos: [0, 10 + j * 8, 0], parent: a }); const b2 = mesh(new THREE.SphereGeometry(1.6, 8, 6), basic(0xff2020), { pos: [0, 41, 0], parent: a, shadow: false }); S.beacons.push(b2); }
  // chão (quarteirões escuros) e avenidas com rios de faróis
  mesh(new THREE.PlaneGeometry(2000, 2000), toon(0x7a7670), { rot: [-PI / 2, 0, 0], parent: S, shadow: false });
  const NL = 1800; S.cars = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 1.4, 1.8), toon(0xffffff), NL); S.cars.frustumCulled = false; S.add(S.cars);
  const LN = []; for (let k = 0; k < NL; k++) { const vert = R() < .5, lane = Math.round((R() - .5) * 40) * STEP + STEP / 2, dir = R() < .5 ? 1 : -1; LN.push([vert, lane + dir * 2.5, dir, R() * 1500, 25 + R() * 20]); S.cars.setColorAt(k, C.set(pick([0xe8e8ec, 0x2a2a34, 0xb82a2a, 0x3a5a8a, 0x9aa0a8, 0xe8c030]))); }
  // o elevado (Minhocão) atravessando e a Liberdade (brilho vermelho + lanternas)
  { const el = box(1400, 3, 14, toon(0x6a6660), { pos: [-80, 7, 120], rot: [0, .35, 0], parent: S, shadow: false }); for (let k = 0; k < 60; k++) { const x = -700 + k * 23; mesh(new THREE.SphereGeometry(1.2, 6, 4), basic(0xffa040), { pos: [x * Math.cos(.35) - 80, 12, 120 - x * Math.sin(.35)], parent: S, shadow: false }); } }
  for (let k = 0; k < 80; k++) { const x = (R() - .5) * 60, z = (R() - .5) * 110; const h = 8 + R() * 14; box(8 + R() * 6, h, 8 + R() * 6, toon(pick([0xd8c8b0, 0xc8b8a0, 0xb8a890]), { map: winT, emissive: 0x2a1a10 }), { pos: [x + (x > 0 ? 10 : -10), h / 2, z], parent: S, shadow: false }); }
  for (let k = 0; k < 60; k++) mesh(new THREE.SphereGeometry(.7, 6, 4), basic(0xff3030), { pos: [(R() - .5) * 8, 5, -55 + k * 1.8], parent: S, shadow: false });
  const glow = new THREE.PointLight(0xff3040, 60, 120, 1.5); glow.position.set(0, 30, 0); S.add(glow);
  S.update = (t) => { for (let k = 0; k < NL; k++) { const [vert, lane, dir, off, sp] = LN[k], p = ((off + dir * t * sp) % 1500 + 1500) % 1500 - 750; M4.compose(V.set(vert ? lane : p, 1.2, vert ? p : lane), Q.identity(), SC.set(1, 1, 1)); S.cars.setMatrixAt(k, M4); } S.cars.instanceMatrix.needsUpdate = true;
    S.beacons.forEach((b, k) => b.visible = Math.sin(t * 3 + k) > 0); };
  return S;
}
