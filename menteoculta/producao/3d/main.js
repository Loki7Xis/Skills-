// @menteoculta — Ep 1 "O Motoboy" — prévia de 20 s, tudo em código (Three.js)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920;
await document.fonts.load('800 64px RC'); await document.fonts.load('700 60px RC');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;
document.body.prepend(renderer.domElement);

// ---------------------------------------------------------------- utilidades
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));               // 0..1 dentro de [a,b]
const ease = x => x * x * (3 - 2 * x);
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeIn = x => x * x * x;
const lerp = (a, b, x) => a + (b - a) * x;
const D = Math.PI / 180;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, ...o });
const mesh = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
const rbox = (w, h, d, r, mat) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
const box = (w, h, d, mat) => mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt, rb, h, mat, s = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat);
const sph = (r, mat, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.max(8, s / 2)), mat);
const cap = (r, l, mat) => mesh(new THREE.CapsuleGeometry(r, l, 6, 16), mat);
function ctex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.userData.canvas = c; return t;
}
function gradTex(stops, w = 4, h = 512) {
  return ctex(w, h, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
const glowTex = ctex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(size, size, 1); return s;
}
function dust(n, box3, color = 0xfff1d0, size = .025) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(n * 3); const base = [];
  for (let i = 0; i < n; i++) base.push([lerp(box3[0], box3[1], rnd()), lerp(box3[2], box3[3], rnd()), lerp(box3[4], box3[5], rnd()), rnd() * 6.28]);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.userData.update = t => { base.forEach((b, i) => { p[i * 3] = b[0] + Math.sin(t * .3 + b[3]) * .08; p[i * 3 + 1] = b[1] + Math.sin(t * .2 + b[3] * 2) * .06 + t * .01; p[i * 3 + 2] = b[2] + Math.cos(t * .25 + b[3]) * .08; }); g.attributes.position.needsUpdate = true; };
  return pts;
}
function lightBeam(w, h, color, op) {
  const m = new THREE.MeshBasicMaterial({ map: gradTex([[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]), color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

// ---------------------------------------------------------------- personagens
const DARK = new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: .5 });
function textPlate(text, w, h, color = '#1a1a1a') {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ transparent: true, roughness: .8, map: ctex(512, 128, (g) => {
    g.font = '800 64px RC'; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 64);
  }) }));
}
function person(o) {
  const P = { root: new THREE.Group() };
  const skin = std(o.skin), top = std(o.top), pants = std(o.pants), shoe = std(o.shoes ?? 0x222222), hairM = std(o.hair ?? 0x1c1410, { roughness: .9 });
  const hips = new THREE.Group(); hips.position.y = .82; P.root.add(hips); P.hips = hips;
  P.legs = [-1, 1].map(s => {
    const hip = new THREE.Group(); hip.position.set(s * .11, 0, 0); hips.add(hip);
    const th = cap(.085, .28, pants); th.position.y = -.2; hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -.4; hip.add(knee);
    const sh = cap(.07, .26, o.shorts ? skin : pants); sh.position.y = -.18; knee.add(sh);
    if (o.socks) { const so = cyl(.075, .075, .1, std(0xffffff)); so.position.y = -.34; knee.add(so); }
    const sho = rbox(.16, .11, .28, .04, shoe); sho.position.set(0, -.41, .05); knee.add(sho);
    return { hip, knee };
  });
  const pel = cyl(.2, .19, .16, pants); pel.scale.z = .78; pel.position.y = .02; hips.add(pel);
  const chest = new THREE.Group(); hips.add(chest); P.chest = chest;
  const body = cap(.215, .3, top); body.scale.set(1.08, 1, .78); body.position.y = .33; chest.add(body);
  if (o.jacketOpen) { const shirt = box(.16, .42, .02, std(o.jacketOpen)); shirt.position.set(0, .33, .16); chest.add(shirt); }
  if (o.text) { const tp = textPlate(o.text, .36, .09, o.textColor ?? '#161616'); tp.position.set(0, .4, .171); chest.add(tp); }
  if (o.backText) { const tp = textPlate(o.backText, .42, .1, o.textColor ?? '#161616'); tp.position.set(0, .42, -.171); tp.rotation.y = Math.PI; chest.add(tp); }
  if (o.badge) { const b = box(.07, .09, .01, std(0xf2f2f2)); b.position.set(.1, .28, .17); chest.add(b); }
  const neck = cyl(.07, .07, .1, skin); neck.position.y = .63; chest.add(neck);
  const head = new THREE.Group(); head.position.y = .66; chest.add(head); P.head = head;
  const hm = sph(.27, skin, 40); hm.scale.set(1, 1.02, .96); hm.position.y = .25; head.add(hm);
  [-1, 1].forEach(s => { const e = sph(.055, skin, 12); e.position.set(s * .265, .24, 0); e.scale.z = .7; head.add(e); });
  P.eyes = [-1, 1].map(s => { const e = sph(.03, DARK, 12); e.position.set(s * .085, .28, .245); e.scale.z = .45; head.add(e); return e; });
  P.brows = [-1, 1].map(s => { const b = rbox(.085, .02, .02, .008, DARK); b.position.set(s * .088, .355, .238); head.add(b); b.userData.s = s; return b; });
  P.mouth = sph(.045, std(0x5a1e1e), 16); P.mouth.position.set(0, .155, .245); head.add(P.mouth);
  if (o.hairStyle === 'curly') {
    const hg = new THREE.Group(); head.add(hg);
    for (let i = 0; i < 70; i++) {
      const ph = rnd() * 1.25, th = rnd() * 6.28; const fr = Math.sin(th) > 0 && ph > .95; if (fr) continue; // não cobrir o rosto
      const r = .275; const b = sph(.07 + rnd() * .025, hairM, 10);
      b.position.set(r * Math.sin(ph) * Math.cos(th), .25 + r * Math.cos(ph) * 1.02, r * Math.sin(ph) * Math.sin(th) * .96 - .01); hg.add(b);
    }
  } else if (o.hairStyle === 'short') {
    const hc = mesh(new THREE.SphereGeometry(.285, 32, 16, 0, Math.PI * 2, 0, 1.15), hairM); hc.position.y = .26; hc.rotation.x = -.35; hc.scale.z = .98; head.add(hc);
  }
  if (o.helmet) {
    const hl = mesh(new THREE.SphereGeometry(.32, 32, 16, 0, Math.PI * 2, 0, 1.75), std(o.helmet, { roughness: .35 })); hl.position.y = .26; hl.rotation.x = -.55; head.add(hl);
  }
  P.arms = [-1, 1].map(s => {
    const sh = new THREE.Group(); sh.position.set(s * .27, .55, 0); chest.add(sh);
    const up = cap(.068, .2, o.longSleeve ? top : skin); up.position.y = -.15; sh.add(up);
    if (!o.longSleeve) { const sl = cyl(.088, .095, .16, top); sl.position.y = -.05; sh.add(sl); }
    const el = new THREE.Group(); el.position.y = -.3; sh.add(el);
    const fo = cap(.06, .2, o.longSleeve ? top : skin); fo.position.y = -.13; el.add(fo);
    const hand = sph(.072, skin, 16); hand.position.y = -.3; el.add(hand);
    sh.rotation.z = s * 6 * D;
    return { sh, el, hand };
  });
  if (o.backpack) { const bp = rbox(.42, .46, .3, .06, std(0xf2c21b)); bp.position.set(0, .38, -.3); chest.add(bp); P.backpack = bp; }
  P.expr = (brow = 0, mouthOpen = 0, eye = 1) => {
    P.brows.forEach(b => { b.position.y = .355 + brow * .035; b.rotation.z = -b.userData.s * brow * .25; });
    P.mouth.scale.set(lerp(1, .8, mouthOpen), lerp(.22, 1.15, mouthOpen), .35);
    P.eyes.forEach(e => { e.scale.set(eye, eye, .45); });
  };
  P.expr(0, 0, 1);
  P.root.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return P;
}
function sitPose(P) { P.legs.forEach(l => { l.hip.rotation.x = -88 * D; l.knee.rotation.x = 88 * D; }); }

// ---------------------------------------------------------------- objetos
function alarmClock() {
  const g = new THREE.Group();
  const face = ctex(256, 256, (c) => { c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 6;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); c.lineTo(128 + Math.cos(a) * 115, 128 + Math.sin(a) * 115); c.stroke(); }
    c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.stroke(); c.beginPath(); c.moveTo(128, 128); c.lineTo(180, 140); c.stroke(); });
  const b = cyl(.13, .13, .08, std(0xd23b2f, { roughness: .4 }), 32); b.rotation.x = Math.PI / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.CircleGeometry(.11, 32), new THREE.MeshStandardMaterial({ map: face, roughness: .5 })); f.position.z = .041; g.add(f);
  [-1, 1].forEach(s => { const bell = sph(.055, std(0xc9c9c9, { metalness: .6, roughness: .3 })); bell.position.set(s * .09, .13, 0); bell.scale.y = .7; g.add(bell);
    const leg = cyl(.012, .012, .07, DARK); leg.position.set(s * .08, -.15, 0); g.add(leg); });
  return g;
}
function car(color, kind = 'car') {
  const g = new THREE.Group();
  const paint = std(color, { roughness: .35, metalness: .15 }), glass = std(0x1d2a33, { roughness: .15, metalness: .3 }), tire = std(0x1a1a1a);
  if (kind === 'bus') {
    const b = rbox(2.5, 2.9, 11, .25, paint); b.position.y = 1.85; g.add(b);
    const win = box(2.52, .9, 9.5, glass); win.position.set(0, 2.35, .3); g.add(win);
    const rearW = box(2.2, 1.0, .05, glass); rearW.position.set(0, 2.3, -5.51); g.add(rearW);
    [-3.5, 3.5].forEach(z => [-1, 1].forEach(s => { const w = cyl(.5, .5, .35, tire); w.rotation.z = Math.PI / 2; w.position.set(s * 1.15, .5, z); g.add(w); }));
    [-1, 1].forEach(s => { const tl = box(.3, .2, .05, new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 2 })); tl.position.set(s * .95, 1.0, -5.52); g.add(tl); });
    return g;
  }
  const b = rbox(1.8, .62, 4.1, .2, paint); b.position.y = .58; g.add(b);
  const c = rbox(1.56, .55, 2.0, .2, paint); c.position.set(0, 1.08, -.25); g.add(c);
  const w1 = box(1.5, .4, 1.6, glass); w1.position.set(0, 1.1, -.22); w1.scale.x = 1.05; g.add(w1);
  [-1.35, 1.35].forEach(z => [-1, 1].forEach(s => { const w = cyl(.34, .34, .25, tire); w.rotation.z = Math.PI / 2; w.position.set(s * .86, .34, z); g.add(w); }));
  [-1, 1].forEach(s => { const tl = box(.35, .14, .05, new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 2.5 })); tl.position.set(s * .65, .7, -2.06); g.add(tl); });
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function moto() {
  const g = new THREE.Group(); const red = std(0xc92a24, { roughness: .35 }), blk = std(0x1c1c1c), chrome = std(0xbbbbbb, { metalness: .7, roughness: .3 });
  [-.68, .68].forEach(z => { const w = mesh(new THREE.TorusGeometry(.3, .09, 12, 28), blk); w.rotation.y = Math.PI / 2; w.position.set(0, .34, z); g.add(w); const hub = cyl(.08, .08, .12, chrome); hub.rotation.z = Math.PI / 2; hub.position.set(0, .34, z); g.add(hub); });
  const tank = rbox(.34, .26, .5, .1, red); tank.position.set(0, .78, .18); g.add(tank);
  const seat = rbox(.3, .1, .62, .05, blk); seat.position.set(0, .8, -.3); g.add(seat);
  const frame = rbox(.22, .3, 1.0, .08, blk); frame.position.set(0, .55, 0); g.add(frame);
  const fork = cyl(.03, .03, .7, chrome); fork.position.set(0, .66, .62); fork.rotation.x = -.35; g.add(fork);
  const bar = cyl(.025, .025, .75, blk); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.02, .5); g.add(bar);
  const lamp = cyl(.09, .09, .08, new THREE.MeshStandardMaterial({ color: 0xffffee, emissive: 0xfff3c0, emissiveIntensity: 1.5 })); lamp.rotation.x = Math.PI / 2; lamp.position.set(0, .9, .72); g.add(lamp);
  
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function phone() { const g = rbox(.09, .18, .015, .012, std(0x15171c, { roughness: .2 })); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.075, .15), new THREE.MeshStandardMaterial({ color: 0x5fa8ff, emissive: 0x3a7bd5, emissiveIntensity: .8 })); sc.position.z = .009; g.add(sc); return g; }
function tree(s = 1) { const g = new THREE.Group(); const tr = cyl(.12 * s, .16 * s, 2.4 * s, std(0x6b4a2f)); tr.position.y = 1.2 * s; g.add(tr);
  [[0, 3, 0, 1.3], [.7, 2.7, .2, .9], [-.6, 2.8, -.2, 1], [0, 3.6, .1, .9]].forEach(([x, y, z, r]) => { const f = sph(r * s, std(0x4f8a3b, { roughness: .9 }), 16); f.position.set(x * s, y * s, z * s); g.add(f); }); return g; }
function building(w, h, d, base, winCol = '#cfe3f0') {
  const t = ctex(256, 512, (c, W2, H2) => { c.fillStyle = base; c.fillRect(0, 0, W2, H2); c.fillStyle = winCol;
    for (let y = 14; y < H2; y += 34) for (let x = 12; x < W2; x += 30) { c.globalAlpha = .55 + Math.random() * .45; c.fillRect(x, y, 18, 22); } c.globalAlpha = 1; }, [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12))]);
  return box(w, h, d, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }));
}

// ---------------------------------------------------------------- pós-processamento
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
composer.addPass(renderPass);
const bokeh = new BokehPass(renderPass.scene, renderPass.camera, { focus: 5, aperture: .0025, maxblur: .007 });
composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .55, .82);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: .55 }, warm: { value: .5 }, flash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time,vig,warm,flash; varying vec2 vUv;
    float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec4 c=texture2D(tDiffuse,vUv);
      c.rgb=mix(c.rgb,c.rgb*vec3(1.05,1.0,.92),warm);
      c.rgb=mix(c.rgb, vec3(.08,.06,.1), .0);
      vec2 d=vUv-.5; d.x*=.62; float v=1.-dot(d,d)*vig*2.6; c.rgb*=clamp(v,0.,1.);
      c.rgb+= (r(vUv*vec2(1080.,1920.)+time*91.)-.5)*.045;
      c.rgb+=flash;
      gl_FragColor=vec4(c.rgb,1.);}`
});
composer.addPass(grade);

// ---------------------------------------------------------------- CENA 1/3: quarto na Zona Leste
function makeRoom() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0xe9dcc6); S.fog = new THREE.Fog(0xe9dcc6, 9, 18);
  const cam = new THREE.PerspectiveCamera(42, W / H, .1, 60);
  const floorT = ctex(512, 512, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#b5845a', '#ad7c52', '#bb8b60', '#a97750'][i % 4]; c.fillRect(0, i * 64, 512, 64); c.fillStyle = 'rgba(60,35,15,.35)'; c.fillRect(0, i * 64, 512, 3); c.fillRect((i * 173) % 512, i * 64, 3, 64); } }, [3, 3]);
  const floor = mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: floorT, roughness: .7 })); floor.rotation.x = -Math.PI / 2; S.add(floor);
  const wallT = ctex(256, 256, (c) => { c.fillStyle = '#e6dccb'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,100,80,${Math.random() * .05})`; c.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); } }, [3, 2]);
  const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: .95 });
  const back = mesh(new THREE.PlaneGeometry(10, 5), wallM); back.position.set(0, 2.5, -2); S.add(back);
  const left = mesh(new THREE.PlaneGeometry(8, 5), wallM); left.rotation.y = Math.PI / 2; left.position.set(-2.6, 2.5, 1); S.add(left);
  // janela com vista de casas de bloco e caixa d'água
  const view = ctex(512, 640, (c) => { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#8fc3ea'); g.addColorStop(.6, '#f7dfb3'); g.addColorStop(1, '#f2c98f'); c.fillStyle = g; c.fillRect(0, 0, 512, 640);
    const cols = ['#b8644a', '#c97b5a', '#d9cbb5', '#a95a42', '#e3d6bf', '#9c5038'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const x = i * 95 - 20 + row * 30, h = 170 + ((i * 37 + row * 53) % 120), y = 640 - h + row * 70 - 70; c.fillStyle = cols[(i + row) % 6]; c.fillRect(x, y, 100, h);
      c.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 6; k++) c.fillRect(x, y + k * 22, 100, 2);
      c.fillStyle = '#3b6fa0'; c.fillRect(x + 30, y - 28, 34, 28); c.fillStyle = '#2b2b2b'; c.fillRect(x + 20, y + 40, 22, 26); }
    c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 220); c.quadraticCurveTo(256, 260, 512, 200); c.stroke(); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.85), new THREE.MeshBasicMaterial({ map: view })); win.position.set(.55, 2.05, -1.99); S.add(win);
  const frameM = std(0xf4f1ea);
  [[.55, 2.99, 1.66, .09], [.55, 1.11, 1.66, .09], [-.24, 2.05, .09, 1.95], [1.34, 2.05, .09, 1.95], [.55, 2.05, .05, 1.85]].forEach(([x, y, w2, h2]) => { const f = box(w2, h2, .08, frameM); f.position.set(x, y, -1.95); S.add(f); });
  const curt = box(.4, 2.1, .04, std(0xf3ead8)); curt.position.set(1.5, 1.95, -1.9); S.add(curt);
  // pôster com skyline
  const post = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.2), new THREE.MeshStandardMaterial({ map: ctex(300, 400, (c) => { c.fillStyle = '#26364d'; c.fillRect(0, 0, 300, 400); c.fillStyle = '#f0a04b'; c.fillRect(0, 250, 300, 150);
    c.fillStyle = '#111a28'; for (let i = 0; i < 9; i++) c.fillRect(i * 34, 150 + (i * 47) % 90, 28, 260); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(150, 90); c.lineTo(90, 270); c.moveTo(150, 90); c.lineTo(210, 270); c.moveTo(150, 90); c.lineTo(150, 270); c.stroke(); }) }));
  post.position.set(-1.5, 2.2, -1.98); S.add(post);
  // cama (encostada na parede do fundo)
  const wood = std(0x9a6b43);
  const bedF = box(2.0, .32, 1.0, wood); bedF.position.set(-.45, .16, -1.48); S.add(bedF);
  const matt = rbox(1.95, .2, .95, .06, std(0xf2f0ea)); matt.position.set(-.45, .42, -1.48); S.add(matt);
  const blT = ctex(256, 256, (c) => { c.fillStyle = '#b8302b'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#e9d6b9'; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 6, 0, 7, 256); c.fillStyle = '#7a1b1b'; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 18, 0, 4, 256); });
  const blank = rbox(1.2, .1, .98, .04, new THREE.MeshStandardMaterial({ map: blT, roughness: .95 })); blank.position.set(-.85, .55, -1.47); S.add(blank);
  const pil = rbox(.5, .14, .7, .07, std(0xffffff)); pil.position.set(-1.2, .62, -1.5); S.add(pil);
  // criado-mudo + relógio
  const ns = rbox(.5, .62, .45, .03, std(0xb07c4f)); ns.position.set(.95, .31, -1.65); S.add(ns);
  const lamp = cyl(.04, .12, .35, std(0xf0e2c0)); lamp.position.set(1.08, .8, -1.75); S.add(lamp);
  const clock = alarmClock(); S.add(clock);
  const bag = rbox(.45, .5, .32, .07, std(0xf2c21b)); bag.position.set(-1.55, .25, -.55); bag.rotation.y = .4; S.add(bag);
  const rug = mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshStandardMaterial({ map: ctex(256, 160, (c) => { c.fillStyle = '#6f7f99'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#cfd6e2'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 20 + 4, 256, 5); }), roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, .005, -.2); S.add(rug);
  // Davi sentado na beirada, de frente
  const davi = person({ skin: 0xb5764b, top: 0xf6f6f3, pants: 0x2d4f9e, shorts: true, socks: true, shoes: 0x1e1e1e, hairStyle: 'curly', text: '@menteoculta' });
  sitPose(davi); davi.root.position.set(.05, -.27, -1.12); S.add(davi.root);
  // luz
  S.add(new THREE.HemisphereLight(0xfff3e0, 0x7a5a44, 1.1));
  const sun = new THREE.DirectionalLight(0xffd9a0, 3.0); sun.position.set(2.2, 4.5, -4.5); sun.target.position.set(-.2, 0, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 15 }); sun.shadow.bias = -.0005; sun.shadow.radius = 4; S.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xfff0e0, 1.6); fill.position.set(1.5, 2.5, 5); S.add(fill); const fill2 = new THREE.PointLight(0xffe2c0, 5, 8); fill2.position.set(-1, 2, 1.5); S.add(fill2);
  const beam = lightBeam(1.4, 3.6, 0xffe3b0, .22); beam.position.set(.9, 2.2, -1.75); beam.rotation.set(-.2, 0, .4); beam.material.opacity = .14; S.add(beam);
  const d = dust(140, [-1.5, 1.8, .3, 2.8, -1.6, 1.2]); S.add(d);
  return { S, cam, davi, clock, dust: d };
}
const room = makeRoom();

function updRoomA(t, T) { // 0..3.5  o relógio cai em câmera lenta
  const { cam, davi, clock } = room;
  const f = seg(t, .3, 3.5);
  clock.position.set(lerp(.9, 1.0, f), lerp(.81, .5, f * f * .6 + f * .4), lerp(-1.6, -1.3, f));
  clock.rotation.set(f * .7, -.3, -f * 1.4);
  const look = ease(seg(t, .4, 1.4));
  davi.head.rotation.set(lerp(0, .08, look), lerp(0, .75, look), 0);
  davi.chest.rotation.y = .18 * look;
  davi.expr(look, look * .9, 1 + look * .4);
  davi.arms[1].sh.rotation.set(lerp(-.1, -.6, look), 0, lerp(.12, .55, look)); davi.arms[1].el.rotation.x = -look * .7;
  davi.arms[0].sh.rotation.set(-.35, 0, -.25); davi.arms[0].el.rotation.x = -.6;
  const k = ease(seg(t, 0, 3.5));
  cam.position.set(lerp(.5, .45, k), lerp(1.3, 1.15, k), lerp(3.5, 2.7, k)); cam.lookAt(lerp(.45, .45, k), lerp(1.05, .95, k), -1.3);
  return { focus: cam.position.distanceTo(new THREE.Vector3(.2, 1, -1.1)), aperture: .0018 };
}
function updRoomB(t, T) { // 6.5..9  a mão chega atrasada
  const { cam, davi, clock } = room;
  const fall = seg(t, 0, 1.0);
  if (t < 1.0) { clock.position.set(lerp(1.0, 1.08, fall), lerp(.5, .14, fall * fall), lerp(-1.3, -1.05, fall)); clock.rotation.set(.7 + fall * .9, -.3, -1.4 - fall); }
  else { const b = seg(t, 1.0, 1.5); clock.position.set(1.1, .14 + Math.sin(b * Math.PI) * .07 * (1 - b), -1.0); clock.rotation.set(Math.PI / 2 - .1, -.3, -2.4 - b * .4); }
  const reach = ease(seg(t, .1, 2.1));
  davi.chest.rotation.set(lerp(0, .3, reach), lerp(.18, .35, reach), lerp(0, -.35, reach));
  davi.arms[1].sh.rotation.set(lerp(-.6, -.25, reach), 0, lerp(.55, .8, reach)); davi.arms[1].el.rotation.x = lerp(-.7, -.05, reach);
  davi.head.rotation.set(lerp(.08, .4, reach), .5, 0);
  const sad = seg(t, 1.9, 2.3);
  davi.expr(lerp(1.0, -.6, sad), lerp(.9, .2, sad), 1.4 - sad * .4);
  const k = ease(seg(t, 0, 2.5));
  cam.position.set(lerp(2.6, 2.4, k), lerp(1.15, 1.05, k), lerp(1.9, 1.6, k)); cam.lookAt(.6, .7, -1.1);
  return { focus: cam.position.distanceTo(new THREE.Vector3(.9, .3, -1.0)), aperture: .003 };
}

// ---------------------------------------------------------------- CENA 2: ciência — olho de mosca + neurônios
function makeSci() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#1b0f3d'], [.5, '#2c1766'], [1, '#120a2a']]);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100); cam.position.set(0, 0, 9);
  S.add(new THREE.AmbientLight(0x8877ff, .6)); const kl = new THREE.PointLight(0xff9d6b, 40, 30); kl.position.set(3, 3, 6); S.add(kl);
  const rim = new THREE.PointLight(0x9a6bff, 60, 30); rim.position.set(-4, 2, -3); S.add(rim);
  const neurons = new THREE.Group(); S.add(neurons); const pulses = [];
  const nm = new THREE.MeshStandardMaterial({ color: 0xc9a0ff, emissive: 0x9b5cff, emissiveIntensity: 1.2, roughness: .4 });
  const lm = new THREE.MeshStandardMaterial({ color: 0xb894ff, emissive: 0x7a3dff, emissiveIntensity: .9, transparent: true, opacity: .85 });
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Vector3((rnd() - .5) * 9, (rnd() - .5) * 15, -2 - rnd() * 6);
    const soma = sph(.18 + rnd() * .12, nm, 16); soma.position.copy(p); neurons.add(soma); const gl = glow(0xb57cff, 1.6, .6); gl.position.copy(p); neurons.add(gl);
    for (let k = 0; k < 5; k++) {
      const pts = [p.clone()]; let q = p.clone(); const dir = new THREE.Vector3(rnd() - .5, rnd() - .5, (rnd() - .5) * .4).normalize();
      for (let s = 0; s < 4; s++) { q = q.clone().add(dir.clone().multiplyScalar(.6 + rnd() * .6)).add(new THREE.Vector3((rnd() - .5) * .5, (rnd() - .5) * .5, 0)); pts.push(q); }
      const curve = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, .025, 6), lm); neurons.add(tube);
      const pu = glow(0xffe0ff, .35, 1); neurons.add(pu); pulses.push({ pu, curve, off: rnd() });
    }
  }
  // mosca simpática
  const fly = new THREE.Group(); S.add(fly);
  const bodyM = std(0x2b2a30, { roughness: .55 });
  const th = sph(.85, bodyM, 32); th.scale.set(1, .9, 1.1); fly.add(th);
  const ab = sph(.75, bodyM, 32); ab.position.set(0, -.2, -1.2); ab.scale.set(.9, .8, 1.3); fly.add(ab);
  const hd = sph(.7, bodyM, 32); hd.position.set(0, .15, .9); fly.add(hd);
  const eyeT = ctex(512, 512, (c) => { c.fillStyle = '#b3261e'; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const cx2 = x * 22 + (y % 2) * 11, cy2 = y * 19; c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(cx2 + Math.cos(a * 1.047) * 10, cy2 + Math.sin(a * 1.047) * 10); c.closePath();
      c.fillStyle = `hsl(${10 + Math.random() * 20},85%,${48 + Math.random() * 14}%)`; c.fill(); c.strokeStyle = '#5a0f0b'; c.lineWidth = 2; c.stroke(); } });
  const eyeM = new THREE.MeshStandardMaterial({ map: eyeT, roughness: .25, emissive: 0x551008, emissiveIntensity: .5 });
  const eyes = [-1, 1].map(s => { const e = sph(.55, eyeM, 40); e.position.set(s * .52, .35, 1.15); fly.add(e); return e; });
  const wingM = new THREE.MeshStandardMaterial({ color: 0xe8e2ff, transparent: true, opacity: .35, roughness: .1, side: THREE.DoubleSide, emissive: 0x6a50ff, emissiveIntensity: .3 });
  const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(1, 32), wingM); w.scale.set(.55, 1.5, 1); const piv = new THREE.Group(); piv.position.set(s * .5, .6, -.3); w.position.set(s * .5, 0, -.9); w.rotation.set(-1.3, s * .4, 0); piv.add(w); fly.add(piv); return piv; });
  [-1, 1].forEach(s => [0, 1, 2].forEach(k => { const lg = cap(.05, .9, bodyM); lg.position.set(s * .7, -.8, .5 - k * .55); lg.rotation.z = s * .6; fly.add(lg); }));
  fly.position.set(0, -.5, 0); fly.rotation.set(.15, 0, 0);
  const d = dust(200, [-5, 5, -8, 8, -6, 3], 0xc4a6ff, .06); S.add(d);
  return { S, cam, pulses, fly, wings, eyes, dust: d };
}
const sci = makeSci();
function updSci(t) { // 3.5..6.5
  const { cam, pulses, fly, wings } = sci;
  pulses.forEach(p => { const u = (p.off + t * .45) % 1; p.pu.position.copy(p.curve.getPoint(u)); });
  wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 6) * .25; });
  fly.rotation.y = Math.sin(t * .7) * .25; fly.position.y = -.5 + Math.sin(t * 1.3) * .08;
  const k = ease(seg(t, 0, 3));
  cam.position.set(lerp(-1.5, .5, k), lerp(.8, .3, k), lerp(13, 9.5, k)); cam.lookAt(0, -.2, 0);
  return { focus: cam.position.distanceTo(fly.position), aperture: .0035 };
}

// ---------------------------------------------------------------- CENA 4: Marginal Tietê
function makeMarg() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#7fa9d1'], [.45, '#f0c98f'], [1, '#e8a96b']]); S.fog = new THREE.Fog(0xe9c08e, 25, 140);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 300);
  const roadT = ctex(512, 1024, (c) => { c.fillStyle = '#55575b'; c.fillRect(0, 0, 512, 1024); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${Math.random() > .5 ? 255 : 0},${Math.random() > .5 ? 255 : 0},255,.03)`; c.fillRect(Math.random() * 512, Math.random() * 1024, 2, 2); }
    c.fillStyle = '#efefe6'; [128, 256, 384].forEach(x => { for (let y = 0; y < 1024; y += 128) c.fillRect(x - 4, y, 8, 70); }); c.fillStyle = '#f2c21b'; c.fillRect(8, 0, 8, 1024); c.fillRect(496, 0, 8, 1024); }, [1, 30]);
  const road = mesh(new THREE.PlaneGeometry(16, 600), new THREE.MeshStandardMaterial({ map: roadT, roughness: .9 })); road.rotation.x = -Math.PI / 2; road.position.z = -250; S.add(road);
  const conc = std(0xc9c2b6);
  [-8.3, 8.3].forEach(x => { const b = box(.5, .9, 600, conc); b.position.set(x, .45, -250); S.add(b); });
  const river = mesh(new THREE.PlaneGeometry(40, 600), new THREE.MeshStandardMaterial({ color: 0x5f7f6a, roughness: .25, metalness: .2 })); river.rotation.x = -Math.PI / 2; river.position.set(30, -1.2, -250); S.add(river);
  const bank = mesh(new THREE.PlaneGeometry(14, 600), std(0x7c8a55)); bank.rotation.x = -Math.PI / 2; bank.position.set(-16, -.05, -250); S.add(bank);
  for (let i = 0; i < 26; i++) { const h = 15 + rnd() * 45; const b = building(8 + rnd() * 8, h, 8 + rnd() * 6, ['#d9d2c5', '#b9b2a8', '#e5dccb', '#9fa7ae', '#c7b59b'][i % 5]); b.position.set(i % 2 ? -32 - rnd() * 25 : 52 + rnd() * 30, h / 2, -20 - i * 18); S.add(b); }
  for (let i = 0; i < 14; i++) { const tr = tree(1.4); tr.position.set(-13 - rnd() * 4, 0, -i * 22 + 5); S.add(tr); }
  const cars = []; const cols = [0xd8d8d8, 0x2b2f38, 0xb8312f, 0xeeeeee, 0x3e5f8a, 0x8d8f91, 0x23252b, 0xe3c565];
  const lanes = [-6, -2, 2, 6];
  lanes.forEach((x, li) => { for (let k = 0; k < 7; k++) { const kind = (li === 0 && k === 2) ? 'bus' : 'car'; const c = car(cols[(li * 3 + k) % cols.length], kind); c.rotation.y = Math.PI; const cg = new THREE.Group(); cg.add(c); cg.position.set(x, 0, 10 - k * 13 - li * 4); S.add(cg); cars.push({ c: cg, x, z0: cg.position.z, v: 3 + li * .4 }); continue; cars.push({ c, x, z0: c.position.z, v: 3 + li * .4 }); } });
  const bikeO = moto(); bikeO.rotation.y = Math.PI; const bike = new THREE.Group(); bike.add(bikeO); S.add(bike);
  const davi = person({ skin: 0xa8673f, top: 0xe8742a, pants: 0x2c3646, shoes: 0x1e1e1e, hairStyle: 'curly', longSleeve: true, helmet: 0x1d1f24, backText: '@menteoculta', textColor: '#ffffff' });
  davi.hips.position.set(0, .82, 0); sitPose(davi); davi.legs.forEach(l => { l.hip.rotation.x = -70 * D; l.knee.rotation.x = 95 * D; l.hip.rotation.z = 0; });
  davi.arms.forEach(a => { a.sh.rotation.set(-62 * D, 0, 0); a.el.rotation.x = -25 * D; });
  davi.chest.rotation.x = .28; davi.root.position.set(0, .05, -.38); bikeO.add(davi.root);
  // seta tracejada (trajetória prevista do carro)
  const arrow = new THREE.Group(); S.add(arrow); const am = new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0 });
  for (let i = 0; i < 9; i++) { const d2 = rbox(.35, .05, .8, .05, am); d2.castShadow = false; arrow.add(d2); }
  const head = mesh(new THREE.ConeGeometry(.45, .9, 3), am, false); head.rotation.x = -Math.PI / 2; arrow.add(head);
  S.add(new THREE.HemisphereLight(0xffe7c4, 0x6e604f, 1.2));
  const sun = new THREE.DirectionalLight(0xffc68a, 3.2); sun.position.set(-30, 25, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 }); sun.shadow.bias = -.0006; S.add(sun, sun.target);
  return { S, cam, cars, bike, davi, arrow, sun, chg: cars.find(o => o.x === -2 && o.z0 < -5 && o.z0 > -25) };
}
const marg = makeMarg();
function updMarg(t) { // 9..12.5 (3.5 s)
  const { cam, cars, bike, arrow, sun, chg } = marg;
  const bz = -2 - t * 9; // moto mais rápida que o trânsito
  const dodge = ease(seg(t, 1.5, 2.4)) - ease(seg(t, 2.6, 3.3));
  bike.position.set(dodge * .55, 0, bz); bike.rotation.z = -(ease(seg(t, 1.4, 1.9)) - ease(seg(t, 2.3, 2.9))) * .28; bike.rotation.y = -dodge * .08;
  cars.forEach(o => { o.c.position.z = o.z0 - t * o.v; o.c.position.x = o.x; o.c.rotation.y = 0; });
  // carro da esquerda (faixa x=-2) muda pra direita, pro corredor
  const cz = bz - 9 + t * 0.0; chg.c.position.z = Math.min(chg.z0 - t * chg.v, -6 - t * 3) ;
  chg.c.position.z = bz - 7.5 + t * 3.2;
  const lc = ease(seg(t, 1.6, 3.4)); chg.c.position.x = lerp(-2, -0.4, lc); chg.c.rotation.y = -Math.sin(lc * Math.PI) * .12;
  // seta aparece ANTES da mudança
  const ap = seg(t, .5, 1.0) * (1 - seg(t, 2.6, 3.0));
  arrow.children.forEach((m, i) => { const u = i / 9; const x = lerp(-2, -0.2, ease(u)), z = chg.c.position.z - 2.4 - u * 8; m.position.set(x, .06, z); m.rotation.y = -(.18) * Math.sin(u * Math.PI); m.material.opacity = ap * .95; });
  arrow.children[9].position.set(-0.2, .06, chg.c.position.z - 11);
  sun.position.set(bike.position.x - 30, 25, bz + 20); sun.target.position.set(bike.position.x, 0, bz);
  const k = ease(seg(t, 0, 3.5));
  cam.position.set(lerp(.6, .2, k), lerp(3.4, 3.0, k), bz + lerp(6.8, 6.0, k)); cam.lookAt(bike.position.x - .4, .6, bz - 9);
  return { focus: 5.8, aperture: .0012 };
}

// ---------------------------------------------------------------- CENA 5: Avenida Paulista / MASP
function makePaul() {
  const S = new THREE.Scene(); S.background = gradTex([[0, '#5fa3e0'], [.6, '#bfdcf3'], [1, '#e8f1f7']]); S.fog = new THREE.Fog(0xd3e5f2, 30, 130);
  const cam = new THREE.PerspectiveCamera(42, W / H, .1, 300);
  const sideT = ctex(256, 256, (c) => { c.fillStyle = '#b9b6b0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(90,90,90,.35)'; c.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [20, 40]);
  const ground = mesh(new THREE.PlaneGeometry(80, 160), new THREE.MeshStandardMaterial({ map: sideT, roughness: .9 })); ground.rotation.x = -Math.PI / 2; ground.position.z = -40; S.add(ground);
  const asp = mesh(new THREE.PlaneGeometry(14, 160), std(0x4b4d52)); asp.rotation.x = -Math.PI / 2; asp.position.set(14, .01, -40); S.add(asp);
  // MASP: vão livre, caixa de concreto suspensa por dois pórticos vermelhos
  const red = std(0xc6262a, { roughness: .5 }), concrete = std(0x8d9196, { roughness: .8 }), glassD = std(0x2f3b45, { roughness: .2, metalness: .3 });
  const masp = new THREE.Group(); masp.position.set(-1, 0, -52); masp.scale.setScalar(.62); S.add(masp);
  [-14, 14].forEach(x => { [-6.5, 6.5].forEach(z => { const p = box(2.2, 12.5, 2.2, red); p.position.set(x, 6.25, z); masp.add(p); }); const tb = box(2.2, 2.4, 15.2, red); tb.position.set(x, 13.7, 0); masp.add(tb); });
  [-6.2, 6.2].forEach(z => { const tb = box(30.4, 2.4, 2.2, red); tb.position.set(0, 13.7, z); masp.add(tb); });
  const boxM = box(27, 6, 12, concrete); boxM.position.set(0, 9.6, 0); masp.add(boxM);
  const gl = box(26.2, 4.2, 12.2, glassD); gl.position.set(0, 9.6, 0); masp.add(gl);
  for (let i = 0; i < 16; i++) { const h = 30 + rnd() * 50; const b = building(10 + rnd() * 8, h, 10, ['#d8d3ca', '#c2ccd4', '#e8e2d6', '#a9b4bd'][i % 4]); b.position.set(i % 2 ? -30 - rnd() * 10 : 30 + rnd() * 10, h / 2, -20 - i * 8); S.add(b); }
  [[8, -6], [8, -16], [8, -26], [-12, -10]].forEach(([x, z]) => { const tr = tree(1.3); tr.position.set(x, 0, z); S.add(tr); });
  const davi = person({ skin: 0xa8673f, top: 0xe8742a, jacketOpen: 0xf6f6f3, pants: 0x2c3646, shoes: 0x1e1e1e, hairStyle: 'curly', longSleeve: true, text: '@menteoculta' });
  davi.root.position.set(-1.9, 0, -.7); davi.root.rotation.y = 40 * D; S.add(davi.root);
  const thief = person({ skin: 0xd9a27a, top: 0x6f7378, pants: 0x2a2c30, shoes: 0xdedede, hairStyle: 'short', hair: 0x3a2a1c, longSleeve: true });
  thief.root.rotation.order = 'YXZ'; S.add(thief.root);
  const woman = person({ skin: 0xe2b28c, top: 0x2c8c7c, pants: 0x3b3f63, shoes: 0x7a2b2b, hairStyle: 'short', hair: 0x6b3c1f, longSleeve: true });
  woman.root.position.set(3.2, 0, -7); woman.root.rotation.y = -20 * D; S.add(woman.root);
  const bag = rbox(.45, .5, .32, .07, std(0xf2c21b)); S.add(bag);
  const ph = phone(); S.add(ph);
  S.add(new THREE.HemisphereLight(0xeaf4ff, 0x8a8478, 1.3));
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.0); sun.position.set(12, 20, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 80 }); sun.shadow.bias = -.0006; S.add(sun);
  return { S, cam, davi, thief, woman, bag, ph };
}
const paul = makePaul();
function runPose(P, t, amp = 1) { const s = Math.sin(t * 11); P.legs[0].hip.rotation.x = s * .8 * amp; P.legs[1].hip.rotation.x = -s * .8 * amp; P.legs[0].knee.rotation.x = Math.max(0, -s) * 1.2 * amp + .2; P.legs[1].knee.rotation.x = Math.max(0, s) * 1.2 * amp + .2;
  P.arms[0].sh.rotation.x = -s * .9 * amp; P.arms[1].sh.rotation.x = s * .9 * amp; P.arms.forEach(a => a.el.rotation.x = -1.2 * amp); P.hips.position.y = .82 + Math.abs(Math.cos(t * 11)) * .05; }
function updPaul(t) { // 12.5..16.5 (4 s) — câmera lenta a partir do tropeço
  const { cam, davi, thief, woman, bag, ph } = paul;
  // tempo "deformado": rápido até 1.1 s, depois câmera lenta
  const tw = t < 1.1 ? t : 1.1 + (t - 1.1) * .28;
  // ladrão corre da direita pra esquerda (em direção a x negativo, na frente do Davi)
  const trip0 = seg(tw, 1.05, 1.75); const tx = 4.8 - Math.min(tw, 1.05) * 4.3 - trip0 * .9, tz = .9;
  thief.root.position.set(tx, 0, tz); thief.root.rotation.y = -90 * D;
  const trip = seg(tw, 1.05, 1.75);
  if (trip <= 0) { runPose(thief, tw); thief.root.rotation.x = 0; }
  else { runPose(thief, 1.05, 1 - trip * .6); thief.root.rotation.x = trip * 1.25; thief.root.position.y = Math.sin(trip * Math.PI) * .15 - trip * .05; thief.expr(1, 1, 1.3);
    thief.arms.forEach(a => { a.sh.rotation.x = -2.6 * trip; }); }
  if (trip <= 0) thief.expr(-.4, .2, 1);
  // Davi solta a mochila no caminho
  const drop = seg(t, .35, .75);
  davi.arms[0].sh.rotation.set(lerp(-.5, -.2, drop), 0, lerp(-.5, -.15, drop)); davi.arms[0].el.rotation.x = lerp(-1.3, -.3, drop);
  if (t < .35) bag.position.set(-2.05, .9, -.5);
  else { bag.position.set(lerp(-2.05, .1, drop), lerp(.9, .25, easeIn(drop)), lerp(-.5, .9, drop)); }
  bag.rotation.set(0, drop * .6, drop * .5);
  // celular voa em arco e cai na mão do Davi
  const fly = seg(tw, 1.1, 1.95);
  if (fly <= 0) { ph.position.set(tx - .32, 1.05 + Math.sin(tw * 11) * .1, tz + .25); ph.rotation.set(0, 0, 0); }
  else { ph.position.set(lerp(tx - .32, -1.65, fly), 1.05 + Math.sin(fly * Math.PI) * 1.1 + lerp(0, .85, fly), lerp(tz + .25, -.35, fly)); ph.rotation.set(fly * 9, fly * 6, fly * 4); }
  const catchA = ease(seg(tw, 1.35, 1.95));
  davi.arms[1].sh.rotation.set(lerp(0, -2.3, catchA), 0, lerp(.12, -.2, catchA)); davi.arms[1].el.rotation.x = lerp(-.1, -.35, catchA);
  davi.head.rotation.set(lerp(0, -.35, catchA), lerp(-.4, -.25, catchA), 0);
  davi.expr(lerp(.3, .2, catchA), lerp(0, .15, catchA), 1); davi.mouth.scale.x = 1.4; // sorrisinho
  woman.arms[1].sh.rotation.set(-1.4 * ease(seg(t, .8, 1.4)), 0, .2); woman.expr(1, .9, 1.2);
  const k = ease(seg(t, 0, 4));
  cam.position.set(lerp(-.4, -.8, k), lerp(1.2, 1.1, k), lerp(6.6, 5.6, k)); cam.lookAt(lerp(-.7, -.9, k), lerp(1.75, 1.6, k), -.2);
  grade.uniforms.flash.value = 0;
  return { focus: cam.position.distanceTo(new THREE.Vector3(-.3, 1, .5)), aperture: .0016 };
}

// ---------------------------------------------------------------- CENA 6: sala do NUPOA
function makeNupoa() {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x0b120f); S.fog = new THREE.Fog(0x0b120f, 6, 16);
  const cam = new THREE.PerspectiveCamera(44, W / H, .1, 50);
  const conc = std(0x3b4440, { roughness: 1 });
  const fl = mesh(new THREE.PlaneGeometry(12, 12), std(0x262d2a)); fl.rotation.x = -Math.PI / 2; S.add(fl);
  const wall = mesh(new THREE.PlaneGeometry(12, 6), conc); wall.position.set(0, 3, -2.2); S.add(wall);
  const sideW = mesh(new THREE.PlaneGeometry(12, 6), conc); sideW.rotation.y = Math.PI / 2; sideW.position.set(-2.6, 3, 1); S.add(sideW);
  // monitores: canvas animado (câmera de radar vista de cima)
  const mc = document.createElement('canvas'); mc.width = 768; mc.height = 576; const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), new THREE.MeshBasicMaterial({ map: mt })); screen.position.set(.3, 2.3, -2.12); S.add(screen);
  const bez = std(0x151816, { roughness: .6 });
  for (let r = 0; r <= 3; r++) { const b = box(3.4, .07, .08, bez); b.position.set(.3, 1.05 + r * 2.5 / 3, -2.1); S.add(b); }
  for (let c = 0; c <= 3; c++) { const b = box(.07, 2.57, .08, bez); b.position.set(-1.35 + c * 1.1, 2.3, -2.1); S.add(b); }
  const desk = box(4, .08, 1.0, std(0x2c302e)); desk.position.set(.3, .95, -1.5); S.add(desk);
  const deskB = box(4, .9, .1, std(0x202422)); deskB.position.set(.3, .48, -1.05); S.add(deskB);
  // mural com fotos e barbante
  const board = mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: ctex(320, 240, (c) => { c.fillStyle = '#8a6a43'; c.fillRect(0, 0, 320, 240);
    [[30, 30], [180, 40], [90, 140], [220, 150]].forEach(([x, y]) => { c.fillStyle = '#eee'; c.fillRect(x, y, 70, 70); c.fillStyle = '#555'; c.fillRect(x + 8, y + 8, 54, 54); c.fillStyle = '#c33'; c.beginPath(); c.arc(x + 35, y + 4, 5, 0, 7); c.fill(); });
    c.strokeStyle = '#d22'; c.lineWidth = 3; c.beginPath(); c.moveTo(65, 34); c.lineTo(215, 44); c.lineTo(125, 144); c.lineTo(255, 154); c.stroke(); }) }));
  board.rotation.y = Math.PI / 2; board.position.set(-2.58, 2.2, -.6); S.add(board);
  // agente (de costas)
  const ag = person({ skin: 0xc98f66, top: 0x4b5a3a, pants: 0x252a2e, shoes: 0x151515, hairStyle: 'short', hair: 0x2a1d14, longSleeve: true, badge: true });
  ag.root.position.set(.45, 0, .2); ag.root.rotation.y = Math.PI + .25; S.add(ag.root);
  const cup = cyl(.06, .05, .16, std(0xe8e1d4)); ag.arms[0].hand.add(cup); cup.position.set(0, -.02, .05);
  ag.arms[0].sh.rotation.set(-.9, 0, 0); ag.arms[0].el.rotation.x = -1.3;
  // luz fria
  S.add(new THREE.HemisphereLight(0x9fd8b8, 0x101512, .35));
  const tube = box(1.6, .06, .12, new THREE.MeshStandardMaterial({ color: 0xd8ffe8, emissive: 0xc8ffe0, emissiveIntensity: 2.5 })); tube.position.set(.2, 4.2, -.4); S.add(tube);
  const tl = new THREE.PointLight(0xbfffd8, 14, 9); tl.position.set(.2, 3.9, -.2); tl.castShadow = true; S.add(tl);
  const scrL = new THREE.PointLight(0x7dffb0, 14, 7); scrL.position.set(.3, 2.2, -1.3); S.add(scrL); const rimL = new THREE.PointLight(0xffe6c8, 6, 6); rimL.position.set(2.2, 2.6, 1.5); S.add(rimL);
  return { S, cam, mc, mt, ag };
}
const nup = makeNupoa();
function drawMonitors(t) {
  const c = nup.mc.getContext('2d'); const w = 256, h = 192;
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    const x0 = q * w, y0 = r * h; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    c.fillStyle = '#1e2f26'; c.fillRect(x0, y0, w, h);
    c.fillStyle = '#3c5a49'; for (let l = 1; l < 4; l++) for (let yy = -40; yy < h; yy += 30) c.fillRect(x0 + l * 64 - 2, y0 + ((yy + t * 40 * (1 + r)) % (h + 40)) - 20, 4, 16);
    for (let k = 0; k < 5; k++) { c.fillStyle = '#9fb8a8'; const cy = (y0 + ((k * 53 + t * 25 * (1 + q * .3)) % (h + 40)) - 20); c.fillRect(x0 + 18 + ((k * 61) % 4) * 64, cy, 28, 40); }
    if (r === 1 && q === 1) { // a moto em S
      const u = (t * .45) % 1; for (let g = 0; g < 6; g++) { const uu = Math.max(0, u - g * .04); const mx = x0 + 128 + Math.sin(uu * 9) * 50, my = y0 + h - uu * h; c.fillStyle = `rgba(255,220,60,${1 - g * .16})`; c.beginPath(); c.arc(mx, my, 7, 0, 7); c.fill(); }
      c.strokeStyle = '#ffd21f'; c.lineWidth = 3; c.strokeRect(x0 + 4, y0 + 4, w - 8, h - 8);
      c.font = '800 34px RC'; c.fillStyle = '#ffd21f'; c.fillText('0,4 s', x0 + 150, y0 + 40);
    }
    c.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = 0; yy < h; yy += 4) c.fillRect(x0, y0 + yy, w, 2);
    c.font = '600 16px RC'; c.fillStyle = '#d0ffd8'; c.fillText(`CAM ${r * 3 + q + 11}`, x0 + 10, y0 + h - 10);
    if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(x0 + w - 18, y0 + 16, 6, 0, 7); c.fill(); }
    c.restore();
  }
  nup.mt.needsUpdate = true;
}
function updNup(t) { // 16.5..20
  drawMonitors(t);
  const { cam, ag } = nup;
  ag.head.rotation.set(-.05 + Math.sin(t) * .02, .1, 0); ag.chest.rotation.x = .12;
  const k = ease(seg(t, 0, 3.5));
  cam.position.set(lerp(2.3, 1.7, k), lerp(2.1, 2.0, k), lerp(5.2, 4.0, k)); cam.lookAt(.15, 1.75, -1.8);
  return { focus: cam.position.distanceTo(new THREE.Vector3(.3, 2.3, -2.1)), aperture: .0022 };
}

// ---------------------------------------------------------------- linha do tempo
const SHOTS = [
  [0, 3.5, room, updRoomA, .5],
  [3.5, 6.5, sci, updSci, .15],
  [6.5, 9.0, room, updRoomB, .5],
  [9.0, 12.5, marg, updMarg, .55],
  [12.5, 16.5, paul, updPaul, .3],
  [16.5, 20.0, nup, updNup, 0],
];
const CAPS = [
  [0.0, .6, 'E se cê'], [.6, 1.3, 'acordasse'], [1.3, 2.2, 'e visse o mundo'], [2.2, 3.5, 'em <b>câmera lenta?</b>'],
  [3.5, 4.3, 'seu olho vê'], [4.3, 5.2, 'uns <b>60</b> quadros'], [5.2, 6.5, 'a mosca, <b>250.</b>'],
  [6.5, 7.3, 'só que o <b>corpo</b>'], [7.3, 8.1, 'não <b>acelera.</b>'], [8.1, 9.0, 'a mão chega <b>atrasada.</b>'],
  [9.0, 9.9, 'na <b>Marginal,</b>'], [9.9, 10.9, 'ele vê o carro'], [10.9, 11.7, 'mudar de faixa'], [11.7, 12.5, '<b>antes</b> do motorista.'],
  [12.5, 13.3, 'na <b>Paulista,</b>'], [13.3, 14.2, 'só deixou a <b>mochila</b>'], [14.2, 15.2, 'cair no caminho.'], [15.2, 16.5, 'e dessa vez, a mão chegou <b>a tempo.</b>'],
  [16.5, 17.6, 'só que tem um <b>detalhe.</b>'], [17.6, 18.6, 'alguém já tá'], [18.6, 20.0, '<b>assistindo.</b>'],
];
const LABS = [
  [3.6, 6.5, 'mosca', 540, 470], [4.4, 5.2, '60/s', 540, 1270], [5.2, 6.5, '250/s', 540, 1270],
];
const capEl = document.getElementById('cap'), labsEl = document.getElementById('labs');
window.renderFrame = (T) => {
  let sh = SHOTS.find(s => T >= s[0] && T < s[1]) || SHOTS[SHOTS.length - 1];
  const t = T - sh[0];
  const r = sh[3](t, T);
  sh[2].dust && sh[2].dust.userData.update(T);
  renderPass.scene = sh[2].S; renderPass.camera = sh[2].cam;
  bokeh.scene = sh[2].S; bokeh.camera = sh[2].cam;
  bokeh.uniforms.focus.value = r.focus; bokeh.uniforms.aperture.value = r.aperture;
  bokeh.uniforms.nearClip.value = sh[2].cam.near; bokeh.uniforms.farClip.value = sh[2].cam.far; bokeh.uniforms.aspect.value = W / H;
  grade.uniforms.time.value = T; grade.uniforms.warm.value = sh[4];
  grade.uniforms.flash.value = t < .1 && sh[0] > 0 ? (.1 - t) * 3 : 0;
  composer.render();
  const c = CAPS.find(c => T >= c[0] && T < c[1]);
  capEl.innerHTML = c ? c[2] : '';
  const k = c ? Math.min(1, (T - c[0]) / .08) : 1; capEl.style.transform = `scale(${1.12 - .12 * k})`;
  labsEl.innerHTML = LABS.filter(l => T >= l[0] && T < l[1]).map(l => `<div class="lab" style="left:${l[3]}px;top:${l[4]}px">${l[2]}</div>`).join('');
  return true;
};
document.fonts.load('800 80px RC').then(() => { window.ready = true; });
