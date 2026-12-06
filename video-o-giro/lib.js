// Biblioteca do estilo: toon shading, contorno creme (rim), personagens articulados, efeitos.
import * as THREE from 'three';
const PI = Math.PI;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const tremor = (t, amp = 1, seed = 0) =>
  amp * (Math.sin(t * 43 + seed) * .5 + Math.sin(t * 71.3 + seed * 2.1) * .3 + Math.sin(t * 23.7 + seed * 3.7) * .45);
export function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------- materiais ----------
// sombreamento macio (quase chapado), como nos originais: rampa curta e linear
const gradTex = (() => {
  const t = new THREE.DataTexture(new Uint8Array([180, 180, 180, 255, 214, 214, 214, 255, 240, 240, 240, 255, 255, 255, 255, 255]), 4, 1);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
export function toon(color, o = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...o }); }
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export const glowMat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
// textura de tecido (trama fina) para roupas
export const fabricTex = (() => { let t; return () => t ||= canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); const r = rng(77);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = 225 + r() * 30 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); }
  g.globalAlpha = .08; g.strokeStyle = '#000'; for (let i = 0; i < w; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
}, [3, 3]); })();
export const cloth = (color, o = {}) => toon(color, { map: fabricTex(), ...o });

// contorno de duas cores: creme no lado da luz, marrom fino no lado da sombra
const olCache = {};
export const RIM = 0xf6dfae, DARK = 0x5a3f32;
export const RIMDIR = { value: new THREE.Vector3(-.5, .7, .5).normalize() };
export function outlineMat(color = RIM, t = 0.02, dark = DARK) {
  const k = color + '_' + t + '_' + dark;
  if (!olCache[k]) olCache[k] = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, d: { value: new THREE.Color(dark) }, t: { value: t }, L: RIMDIR },
    vertexShader: `uniform float t; varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix)*normal);
      vec4 mv = modelViewMatrix*vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*t; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; uniform vec3 d; uniform vec3 L; varying vec3 vN;
      void main(){ float k = smoothstep(-.12, .35, dot(normalize(vN), L)); gl_FragColor = vec4(mix(d, c, k), 1.0); }`,
    side: THREE.BackSide,
  });
  return olCache[k];
}


export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, typeof mat === 'number' ? toon(mat) : mat);
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale !== undefined) Array.isArray(o.scale) ? m.scale.set(...o.scale) : m.scale.setScalar(o.scale);
  m.castShadow = o.shadow !== false; m.receiveShadow = true;
  if (o.ol) { const l = new THREE.Mesh(geo, outlineMat(o.olc ?? RIM, o.olt ?? 0.02, o.old ?? DARK)); l.castShadow = false; l.receiveShadow = false; m.add(l); }
  if (o.parent) o.parent.add(m);
  return m;
}
export const group = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };

// ---------- texturas de canvas ----------
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.canvas = c; return t;
}
export const glowTex = (() => { let t; return () => t ||= canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w); }); })();
export const discTex = (() => { let t; return () => t ||= canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 40, 64, 64, 62);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.8, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); }); })();
export function gradientBg(stops, w = 64, h = 512, radial = false) {
  return canvasTex(w, h, (g) => {
    const gr = radial ? g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, h * .7) : g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
export function woodTex(base = '#9b6a3e', line = 'rgba(70,40,20,.35)', rep = [2, 2]) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(7);
    for (let i = 0; i < 60; i++) { g.strokeStyle = line; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * h;
      g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 6); g.stroke(); }
  }, rep);
}
export function tileTex(base, line, n = 6, rep = [4, 4]) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(3); const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(0,0,0,${r() * .08})`; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = line; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, rep);
}
export function textTex(text, { w = 512, h = 160, bg = '#f4e6c8', fg = '#3a2214', font = '900 96px RC', border = '#3a2214' } = {}) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}

// ---------- engrenagem ----------
export function gearGeo(teeth = 12, ro = 1, ri = .82, depth = .2, hole = .3) {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 4; i++) {
    const a = i / (teeth * 4) * Math.PI * 2, r = (i % 4 < 2) ? ro : ri;
    i === 0 ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const hp = new THREE.Path(); hp.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(hp);
  for (let k = 0; k < 4; k++) { const p = new THREE.Path(); const a = k * Math.PI / 2 + .4;
    p.absarc(Math.cos(a) * (ri + hole) / 2, Math.sin(a) * (ri + hole) / 2, (ri - hole) * .28, 0, Math.PI * 2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: depth * .15, bevelThickness: depth * .15, bevelSegments: 2 });
  g.center(); return g;
}

// ---------- personagem (redesenhado a partir dos originais) ----------
// cabeça grande e redonda, pescoço curto com gola, tronco achatado, mangas mais largas que o braço,
// mãos-luva com dedos, pernas finas; sobrancelha grossa arredondada, nariz mínimo, orelha meia-lua.
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const onHead = (x, y, r = .3) => Math.sqrt(Math.max(0, r * r - x * x - y * y));
function hand(parent, sk, OL) {
  const h = group(parent, [0, 0, 0]);
  mesh(new THREE.SphereGeometry(.062, 16, 12), sk, { pos: [0, -.05, 0], scale: [.55, 1, 1], parent: h, ...OL });
  [-.033, -.011, .011, .033].forEach((z, i) => mesh(cap(.0165, .05 - Math.abs(i - 1.5) * .008), sk, { pos: [0, -.118 + Math.abs(i - 1.5) * .004, z], rot: [z * 2.2, 0, 0], parent: h, ...OL }));
  mesh(cap(.018, .045), sk, { pos: [0, -.05, .062], rot: [.9, 0, 0], parent: h, ...OL });
  return h;
}
export function makeHuman(o = {}) {
  const C = { skin: 0xf4b483, shirt: 0xdedede, pants: 0x3a4a6b, shoes: 0x4a3226, hair: 0x4a2c1a, sleeve: null, brow: 0x3a2416, ...o };
  const OL = { ol: true, olc: C.olc ?? RIM, olt: C.olt ?? 0.011 };
  const sk = toon(C.skin, { emissive: C.skin, emissiveIntensity: .2 }), shirt = cloth(C.shirt, { emissive: C.shirt, emissiveIntensity: .08 }), sleeveM = cloth(C.sleeve ?? C.shirt, { emissive: C.sleeve ?? C.shirt, emissiveIntensity: .08 }), pantsM = cloth(C.pants);
  const g = new THREE.Group(); const H = { g, C };
  const hips = group(g, [0, .95, 0]); H.hips = hips;
  const spine = group(hips); H.spine = spine;
  // tronco
  mesh(cap(.245, .28), shirt, { pos: [0, .3, 0], scale: [1.02, 1, .6], parent: spine, ...OL });
  mesh(new THREE.CylinderGeometry(.252, .252, .05, 24), cloth(shade(C.shirt, .88)), { pos: [0, .0, 0], scale: [1.02, 1, .6], parent: spine });
  if (C.skirt) mesh(new THREE.CylinderGeometry(.24, .34, .55, 24), cloth(C.skirt), { pos: [0, -.14, 0], scale: [1, 1, .72], parent: spine, ...OL });
  if (C.apron) mesh(new THREE.BoxGeometry(.36, .55, .03), cloth(C.apron), { pos: [0, .2, .15], parent: spine, ...OL, olt: .006 });
  if (C.belt) mesh(new THREE.CylinderGeometry(.252, .252, .06, 24), toon(C.belt), { pos: [0, .06, 0], scale: [1.02, 1, .61], parent: spine });
  if (C.loupe) { mesh(new THREE.TorusGeometry(.045, .011, 8, 20), toon(0xd9b25a), { pos: [.07, .36, .152], parent: spine });
    mesh(new THREE.CircleGeometry(.04, 20), basic(0xcfeeff), { pos: [.07, .36, .156], parent: spine, shadow: false });
    mesh(new THREE.CylinderGeometry(.004, .004, .3, 4), basic(0x3a2a1c), { pos: [.04, .5, .14], rot: [0, 0, .25], parent: spine, shadow: false }); }
  // pescoço + gola
  mesh(new THREE.CylinderGeometry(.058, .064, .16, 14), sk, { pos: [0, .69, 0], parent: spine });
  mesh(new THREE.TorusGeometry(.082, .024, 8, 22), cloth(C.collar ?? shade(C.shirt, 1.06)), { pos: [0, .655, 0], rot: [PI / 2, 0, 0], scale: [1.15, 1, 1], parent: spine, ...OL, olt: .006 });
  // cabeça
  const neck = group(spine, [0, .72, 0]); H.neck = neck;
  const head = group(neck, [0, .31, 0]); H.head = head;
  mesh(new THREE.SphereGeometry(.3, 40, 30), sk, { parent: head, ...OL });
  [-1, 1].forEach(s => mesh(new THREE.SphereGeometry(.06, 14, 10), sk, { pos: [s * .292, -.02, -.01], scale: [.42, .85, .7], parent: head, ...OL, olt: .006 }));
  mesh(new THREE.TorusGeometry(.019, .0065, 6, 12, PI), basic(shade(C.skin, .68)), { pos: [0, -.04, onHead(0, -.04) + .002], rot: [.13, 0, PI], parent: head, shadow: false });
  const F = H.face = {};
  F.eyes = [-1, 1].map(s => {
    const x = s * .102, y = .025, e = group(head, [x, y, onHead(x, y)]); e.rotation.set(-y * 3.3, x * 3.4, 0);
    const white = mesh(new THREE.SphereGeometry(.07, 18, 12), basic(0xf6f3ec), { scale: [1, 1.02, .3], parent: e, shadow: false });
    const ring = mesh(new THREE.TorusGeometry(.07, .0065, 6, 28), basic(0x7a6a60), { pos: [0, 0, .016], parent: e, shadow: false });
    const pup = mesh(new THREE.SphereGeometry(.033, 14, 10), basic(0x1d1612), { pos: [0, 0, .02], scale: [.82, 1.12, .35], parent: e, shadow: false });
    const lid = mesh(new THREE.TorusGeometry(.035, .007, 6, 14, PI), basic(0x2a1c14), { pos: [0, -.01, .012], parent: e, shadow: false });
    return { e, white, ring, pup, lid, s };
  });
  F.brows = [-1, 1].map(s => { const x = s * .108, y = .135;
    const b = group(head, [x, y, onHead(x, y) + .004]); b.rotation.set(-.47, x * 3.4, 0);
    mesh(cap(C.longBrows ? .026 : .021, C.longBrows ? .13 : .075), basic(C.brow), { rot: [0, 0, PI / 2], scale: [1, 1, .4], parent: b, shadow: false });
    return b; });
  const my = -.118, mz = onHead(0, my) + .003, MC = 0x5a2620;
  F.mouth = {
    line: mesh(cap(.0085, .055), basic(MC), { pos: [0, my, mz], rot: [.4, 0, PI / 2], scale: [1, 1, .4], parent: head, shadow: false }),
    o: (() => { const m = group(head, [0, my - .01, mz - .002]); m.rotation.x = .42;
      mesh(new THREE.CircleGeometry(.04, 24), basic(0x4a1822), { scale: [.85, 1.15, 1], parent: m, shadow: false });
      mesh(new THREE.CircleGeometry(.022, 18), basic(0xe57c8c), { pos: [0, -.022, .001], scale: [1.1, .7, 1], parent: m, shadow: false });
      mesh(new THREE.TorusGeometry(.04, .006, 6, 24), basic(0x3a1418), { scale: [.85, 1.15, 1], pos: [0, 0, .001], parent: m, shadow: false }); return m; })(),
    smile: mesh(new THREE.TorusGeometry(.055, .009, 6, 20, PI), basic(MC), { pos: [0, my + .035, mz - .004], rot: [.4, 0, PI], parent: head, shadow: false }),
    sad: mesh(new THREE.TorusGeometry(.045, .009, 6, 20, PI), basic(MC), { pos: [0, my - .03, mz - .006], rot: [.45, 0, 0], parent: head, shadow: false }),
  };
  // cabelo
  if (C.hairStyle !== 'bald') {
    const hm = toon(C.hair); const tilt = -.32;
    mesh(new THREE.SphereGeometry(.314, 32, 16, 0, PI * 2, 0, PI * .4), hm, { rot: [tilt, 0, 0], parent: head, ...OL });
    if (C.hairStyle === 'curly') { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)); const r = rng(11);
      for (let k = 0; k < 20; k++) { const a = k / 20 * PI * 2, th = PI * .37; const d = new THREE.Vector3(Math.sin(th) * Math.cos(a), Math.cos(th), Math.sin(th) * Math.sin(a)).applyQuaternion(q);
        const m = mesh(new THREE.SphereGeometry(.07 + r() * .015, 12, 8), hm, { pos: d.multiplyScalar(.305).toArray(), parent: head, ...OL, olt: .007 }); m.scale.set(1, .78, .7); m.lookAt(0, 0, 0); }
      for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; mesh(new THREE.SphereGeometry(.08, 12, 8), hm, { pos: [Math.cos(a) * .15, .27, Math.sin(a) * .15 - .03], scale: [1, .6, 1], parent: head }); } }
    if (C.longHair) mesh(new THREE.SphereGeometry(.31, 20, 12, 0, PI * 2, PI * .4, PI * .3), hm, { pos: [0, 0, -.03], rot: [-.5, 0, 0], parent: head });
  }
  if (C.sideHair) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(.055, 10, 8), toon(C.sideHair), { pos: [s * .27, .06 - k * .06, -.08 - k * .03], parent: head, ...OL, olt: .006 }); });
  if (C.beard) mesh(new THREE.SphereGeometry(.302, 28, 14, PI * .15, PI * .7, PI * .7, PI * .2), toon(C.beard), { pos: [0, -.005, .003], parent: head });
  if (C.scarf) mesh(new THREE.CylinderGeometry(.307, .3, .2, 28, 1, true), cloth(C.scarf, { side: THREE.DoubleSide }), { pos: [0, -.1, 0], parent: head, ...OL });
  if (C.hood) mesh(new THREE.SphereGeometry(.335, 28, 16, 0, PI * 2, 0, PI * .5), cloth(C.hood, { side: THREE.DoubleSide }), { pos: [0, .01, -.04], rot: [-.35, 0, 0], parent: head, ...OL });
  // braços
  const arm = (s) => {
    const sh = group(spine, [s * .29, .55, 0]);
    if (C.longSleeve) mesh(cap(.078, .3), sleeveM, { pos: [0, -.2, 0], parent: sh, ...OL });
    else { mesh(cap(.058, .3), sk, { pos: [0, -.21, 0], parent: sh, ...OL }); mesh(cap(.086, .12), sleeveM, { pos: [0, -.08, 0], parent: sh, ...OL }); }
    const el = group(sh, [0, -.42, 0]);
    mesh(cap(C.longSleeve ? .07 : .054, .27), C.longSleeve ? sleeveM : sk, { pos: [0, -.18, 0], parent: el, ...OL });
    const wr = group(el, [0, -.36, 0]); hand(wr, sk, OL);
    const tip = group(wr, [0, -.16, .02]);
    return { sh, el, wr, tip };
  };
  const L = arm(1), R = arm(-1);
  Object.assign(H, { lsh: L.sh, lel: L.el, lwr: L.wr, ltip: L.tip, rsh: R.sh, rel: R.el, rwr: R.wr, rtip: R.tip });
  const leg = (s) => {
    const hp = group(hips, [s * .125, 0, 0]);
    mesh(cap(.074, .32), pantsM, { pos: [0, -.22, 0], parent: hp, ...OL });
    const kn = group(hp, [0, -.46, 0]);
    mesh(cap(.066, .29), C.shorts ? sk : pantsM, { pos: [0, -.2, 0], parent: kn, ...OL });
    mesh(cap(.062, .12), toon(C.shoes), { pos: [0, -.445, .05], rot: [PI / 2, 0, 0], scale: [1.15, 1, .8], parent: kn, ...OL });
    return { hp, kn };
  };
  const LL = leg(1), RL = leg(-1);
  Object.assign(H, { lhip: LL.hp, lkn: LL.kn, rhip: RL.hp, rkn: RL.kn });
  if (C.scale) g.scale.set(...(Array.isArray(C.scale) ? C.scale : [C.scale, C.scale, C.scale]));
  g.traverse(m => { if (m.isMesh) m.receiveShadow = false; });
  face(H, {});
  return H;
}


const R3 = (o, v) => o.rotation.set(v?.[0] || 0, v?.[1] || 0, v?.[2] || 0);
export function pose(H, p = {}) {
  R3(H.spine, p.spine); R3(H.neck, p.head); R3(H.lsh, p.lsh ?? [0, 0, .08]); R3(H.rsh, p.rsh ?? [0, 0, -.08]);
  R3(H.lel, p.lel ?? [-.1, 0, 0]); R3(H.rel, p.rel ?? [-.1, 0, 0]); R3(H.lwr, p.lwr); R3(H.rwr, p.rwr);
  R3(H.lhip, p.lhip); R3(H.rhip, p.rhip); R3(H.lkn, p.lkn); R3(H.rkn, p.rkn);
  H.hips.position.y = p.hy ?? .95; H.hips.position.z = p.hz ?? 0;
}
export function face(H, f = {}) {
  const F = H.face, eyes = f.eyes ?? H.C.eyes ?? 'dot';
  F.eyes.forEach(E => {
    const big = eyes === 'big';
    E.white.visible = E.ring.visible = big; E.pup.visible = eyes !== 'closed'; E.lid.visible = eyes === 'closed';
    E.pup.scale.set(big ? .62 : .82, eyes === 'squint' ? .32 : (big ? .7 : 1.12), .35);
    E.pup.position.x = (f.look ?? 0) * (big ? .025 : .012); E.pup.position.y = (f.lookY ?? 0) * (big ? .025 : .012);
  });
  const b = f.brows ?? 'neutral';
  F.brows.forEach((m, i) => { const s = i ? 1 : -1; let rz = 0, dy = 0;
    if (b === 'angry') rz = -s * .4; if (b === 'sad') rz = s * .32; if (b === 'up') dy = .028;
    if (b === 'oneup' && s > 0) { dy = .04; rz = .18; }
    if (H.C.longBrows) rz += s * .35;
    m.rotation.z = rz; m.position.y = .135 + dy; });
  const mo = f.mouth ?? 'line';
  for (const k in F.mouth) F.mouth[k].visible = false;
  F.mouth[mo].visible = true;
  if (mo === 'o') F.mouth.o.scale.setScalar(f.mouthSize ?? 1);
}

export function walkPose(t, sp = 1, amp = .5, extra = {}) {
  const ph = t * sp * 6.2, s = Math.sin(ph);
  return { lhip: [-s * amp, 0, 0], rhip: [s * amp, 0, 0], lkn: [Math.max(0, -Math.cos(ph)) * amp * 1.3, 0, 0], rkn: [Math.max(0, Math.cos(ph)) * amp * 1.3, 0, 0],
    lsh: [s * amp * .8, 0, .08], rsh: [-s * amp * .8, 0, -.08], lel: [-.3, 0, 0], rel: [-.3, 0, 0], hy: .95 - Math.abs(Math.sin(ph)) * .02 + .02, ...extra };
}
export const SIT_CROSS = { hy: .32, lhip: [-1.45, 0, .75], rhip: [-1.45, 0, -.75], lkn: [2.35, 0, -.2], rkn: [2.35, 0, .2] };

// ---------- pedra e espiral dourada (assinatura do poder) ----------
export function makeStone(r = .06) {
  const tex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#a19d94'; g.fillRect(0, 0, w, h); const q = rng(5);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${q() > .5 ? '60,55,50' : '230,225,215'},${.25 + q() * .3})`; g.beginPath(); g.arc(q() * w, q() * h, 2 + q() * 5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(70,62,55,.55)'; g.fillRect(0, h * .45, w, h * .1); });
  const g = new THREE.Group();
  g.ball = mesh(new THREE.SphereGeometry(r, 24, 16), toon(0xffffff, { map: tex }), { parent: g, ol: true, olt: r * .14 });
  return g;
}
export function makeSpiral(R = .25, turns = 2.6, tube = .006) {
  class C extends THREE.Curve { getPoint(s, t = new THREE.Vector3()) {
    const a = s * turns * Math.PI * 2, r = R * Math.exp((s - 1) * 1.7); return t.set(r * Math.cos(a), (s - .5) * R * .3, r * Math.sin(a)); } }
  const mat = glowMat(0xffc84a, { opacity: 1 }), g = new THREE.Group();
  for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.TubeGeometry(new C(), 160, tube, 6, false), mat); m.rotation.y = i * Math.PI; g.add(m); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb830, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(R * 1.4); g.add(glow);
  g.set = (op, rot) => { mat.opacity = op; glow.material.opacity = op * .7; g.rotation.y = -rot; g.visible = op > .01; };
  return g;
}

// ---------- partículas determinísticas ----------
export function makeParticles({ n = 200, size = .05, color = 0xffffff, tex = null, box = [10, 10, 10], vel = [0, -1, 0], wob = 0, opacity = 1, add = false, seed = 1 }) {
  const r = rng(seed), base = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { base[i * 3] = r() * box[0]; base[i * 3 + 1] = r() * box[1]; base[i * 3 + 2] = r() * box[2]; ph[i] = r() * 6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({ size, color, map: tex ?? discTex(), transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const P = new THREE.Points(geo, mat); P.frustumCulled = false;
  P.update = (t, c = [0, 0, 0]) => { const a = geo.attributes.position.array;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      let v = base[i * 3 + k] + vel[k] * t + (k !== 1 ? Math.sin(t * 1.3 + ph[i] + k) * wob : 0);
      v = ((v % box[k]) + box[k]) % box[k]; a[i * 3 + k] = c[k] + v - box[k] / 2; }
    geo.attributes.position.needsUpdate = true; };
  return P;
}
