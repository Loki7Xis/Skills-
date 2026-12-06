// Biblioteca do estilo: toon shading, contorno creme (rim), personagens articulados, efeitos.
import * as THREE from 'three';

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
const gradTex = (() => {
  const t = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
export function toon(color, o = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...o }); }
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export const glowMat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });

const olCache = {};
export const RIM = 0xe8c98c;
export function outlineMat(color = RIM, t = 0.02) {
  const k = color + '_' + t;
  if (!olCache[k]) olCache[k] = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, t: { value: t } },
    vertexShader: `uniform float t; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0);
      vec3 n = normalize(normalMatrix*normal); mv.xyz += n*t; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.0); }`,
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
  if (o.ol) { const l = new THREE.Mesh(geo, outlineMat(o.olc ?? RIM, o.olt ?? 0.02)); l.castShadow = false; l.receiveShadow = false; m.add(l); }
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

// ---------- personagem ----------
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
export function makeHuman(o = {}) {
  const C = { skin: 0xe9a877, shirt: 0xdedede, pants: 0x3a4a6b, shoes: 0x4a3226, hair: 0x3b2a1e, sleeve: null, ...o };
  const OL = { ol: true, olc: C.olc ?? RIM, olt: C.olt ?? 0.012 };
  const g = new THREE.Group(); const H = { g, C };
  const hips = group(g, [0, .95, 0]); H.hips = hips;
  const spine = group(hips); H.spine = spine;
  mesh(cap(.24, .42), C.shirt, { pos: [0, .36, 0], scale: [1, 1, .78], parent: spine, ...OL });
  if (C.skirt) mesh(new THREE.CylinderGeometry(.25, .36, .55, 20), C.skirt, { pos: [0, -.12, 0], scale: [1, 1, .8], parent: spine, ...OL });
  if (C.apron) mesh(new THREE.BoxGeometry(.38, .62, .05), C.apron, { pos: [0, .22, .195], parent: spine });
  if (C.belt) mesh(new THREE.CylinderGeometry(.245, .245, .07, 20), C.belt, { pos: [0, .05, 0], scale: [1, 1, .8], parent: spine });
  if (C.loupe) { mesh(new THREE.TorusGeometry(.05, .012, 8, 20), 0xd9b25a, { pos: [.06, .42, .2], parent: spine });
    mesh(new THREE.CircleGeometry(.045, 20), basic(0xbfe6ff), { pos: [.06, .42, .205], parent: spine }); }
  // cabeça
  const neck = group(spine, [0, .74, 0]); H.neck = neck;
  const head = group(neck, [0, .3, 0]); H.head = head;
  mesh(new THREE.SphereGeometry(.3, 32, 24), C.skin, { parent: head, ...OL });
  [-1, 1].forEach(s => mesh(new THREE.SphereGeometry(.06, 12, 10), C.skin, { pos: [s * .295, -.01, 0], scale: [.6, 1, 1], parent: head }));
  const F = H.face = {};
  F.eyes = [-1, 1].map(s => {
    const e = group(head, [s * .105, .03, .283]);
    const white = mesh(new THREE.SphereGeometry(.068, 16, 12), basic(0xe6e6e0), { scale: [1, 1, .35], parent: e, shadow: false });
    const pup = mesh(new THREE.SphereGeometry(.04, 14, 10), basic(0x1b1410), { pos: [0, 0, .018], scale: [1, 1, .4], parent: e, shadow: false });
    const lid = mesh(new THREE.BoxGeometry(.09, .016, .02), basic(0x1b1410), { pos: [0, -.005, .02], parent: e, shadow: false });
    return { e, white, pup, lid, s };
  });
  F.brows = [-1, 1].map(s => mesh(new THREE.BoxGeometry(C.longBrows ? .17 : .12, C.longBrows ? .035 : .026, .025),
    basic(C.brow ?? 0x2a1c12), { pos: [s * .11, .135, .262], parent: head, shadow: false }));
  F.mouth = {
    line: mesh(new THREE.BoxGeometry(.1, .018, .02), basic(0x5a2a1e), { pos: [0, -.12, .278], parent: head, shadow: false }),
    o: mesh(new THREE.TorusGeometry(.034, .013, 8, 18), basic(0x5a2a1e), { pos: [0, -.12, .274], parent: head, shadow: false }),
    oFill: mesh(new THREE.CircleGeometry(.03, 16), basic(0x3a1510), { pos: [0, -.12, .272], parent: head, shadow: false }),
    smile: mesh(new THREE.TorusGeometry(.065, .013, 6, 20, Math.PI), basic(0x5a2a1e), { pos: [0, -.085, .27], rot: [0, 0, Math.PI], parent: head, shadow: false }),
    sad: mesh(new THREE.TorusGeometry(.055, .013, 6, 20, Math.PI), basic(0x5a2a1e), { pos: [0, -.15, .272], parent: head, shadow: false }),
  };
  // cabelo / barba
  if (C.hairStyle !== 'bald') {
    mesh(new THREE.SphereGeometry(.315, 28, 16, 0, Math.PI * 2, 0, Math.PI * .42), C.hair, { pos: [0, .015, -.01], rot: [-.25, 0, 0], parent: head, ...OL });
    if (C.hairStyle === 'curly') { const r = rng(11);
      for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, b = r() * .9;
        mesh(new THREE.SphereGeometry(.07 + r() * .03, 10, 8), C.hair, { pos: [Math.cos(a) * .26 * Math.sin(b + .3), .2 + Math.cos(b) * .1, Math.sin(a) * .24 * Math.sin(b + .3) - .05], parent: head }); } }
    if (C.longHair) mesh(new THREE.SphereGeometry(.31, 20, 12, 0, Math.PI * 2, Math.PI * .4, Math.PI * .3), C.hair, { pos: [0, 0, -.03], rot: [-.5, 0, 0], parent: head });
  }
  if (C.beard) mesh(new THREE.SphereGeometry(.303, 28, 14, Math.PI * .15, Math.PI * .7, Math.PI * .7, Math.PI * .2), C.beard, { pos: [0, -.005, .004], parent: head });
  if (C.scarf) mesh(new THREE.CylinderGeometry(.306, .3, .2, 24, 1, true), toon(C.scarf, { side: THREE.DoubleSide }), { pos: [0, -.1, 0], parent: head, ...OL });
  if (C.hood) mesh(new THREE.SphereGeometry(.335, 24, 16, 0, Math.PI * 2, 0, Math.PI * .5), toon(C.hood, { side: THREE.DoubleSide }), { pos: [0, .01, -.04], rot: [-.35, 0, 0], parent: head, ...OL });
  // braços
  const arm = (s) => {
    const sh = group(spine, [s * .3, .6, 0]);
    mesh(cap(.075, .3), C.sleeve ?? C.shirt, { pos: [0, -.2, 0], parent: sh, ...OL });
    const el = group(sh, [0, -.42, 0]);
    mesh(cap(.066, .27), C.longSleeve ? (C.sleeve ?? C.shirt) : C.skin, { pos: [0, -.18, 0], parent: el, ...OL });
    const wr = group(el, [0, -.37, 0]);
    const hand = mesh(new THREE.SphereGeometry(.085, 16, 12), C.skin, { pos: [0, -.06, 0], scale: [.85, 1.1, .7], parent: wr, ...OL });
    const tip = group(wr, [0, -.17, .02]);
    return { sh, el, wr, hand, tip };
  };
  const L = arm(1), R = arm(-1);
  Object.assign(H, { lsh: L.sh, lel: L.el, lwr: L.wr, ltip: L.tip, rsh: R.sh, rel: R.el, rwr: R.wr, rtip: R.tip });
  const leg = (s) => {
    const hp = group(hips, [s * .13, 0, 0]);
    mesh(cap(.092, .3), C.pants, { pos: [0, -.22, 0], parent: hp, ...OL });
    const kn = group(hp, [0, -.46, 0]);
    mesh(cap(.082, .28), C.pants, { pos: [0, -.2, 0], parent: kn, ...OL });
    mesh(new THREE.BoxGeometry(.15, .09, .27), C.shoes, { pos: [0, -.44, .05], parent: kn, ...OL });
    return { hp, kn };
  };
  const LL = leg(1), RL = leg(-1);
  Object.assign(H, { lhip: LL.hp, lkn: LL.kn, rhip: RL.hp, rkn: RL.kn });
  if (C.scale) g.scale.set(...(Array.isArray(C.scale) ? C.scale : [C.scale, C.scale, C.scale]));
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
    E.white.visible = eyes === 'big'; E.pup.visible = eyes !== 'closed'; E.lid.visible = eyes === 'closed';
    E.pup.scale.set(eyes === 'big' ? .75 : 1, eyes === 'squint' ? .35 : (eyes === 'big' ? .75 : 1), .4);
    E.pup.position.x = (f.look ?? 0) * .02; E.pup.position.y = (f.lookY ?? 0) * .02;
  });
  const b = f.brows ?? 'neutral';
  F.brows.forEach((m, i) => { const s = i ? 1 : -1; let rz = 0, y = .135;
    if (b === 'angry') rz = -s * .45; if (b === 'sad') rz = s * .35; if (b === 'up') y = .165;
    if (b === 'oneup' && s > 0) { y = .175; rz = .2; }
    if (H.C.longBrows) rz += s * .35;
    m.rotation.z = rz; m.position.y = y; });
  const mo = f.mouth ?? 'line';
  for (const k in F.mouth) F.mouth[k].visible = false;
  if (mo === 'o') { F.mouth.o.visible = F.mouth.oFill.visible = true; const s = f.mouthSize ?? 1; F.mouth.o.scale.setScalar(s); F.mouth.oFill.scale.setScalar(s); }
  else F.mouth[mo].visible = true;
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
