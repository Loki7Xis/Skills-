// O GIRO — cenas, planos, câmera, pós-produção e legendas. ?p=1 (padrão) usa os planos daqui; ?p=2 carrega parts/parte2.js.
// window.renderAt(t) desenha o quadro do instante t (s) de forma determinística.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import {
  mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral,
  makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor, canvasTex, glowTex, gradientBg,
  woodTex, tileTex, textTex, gearGeo, outlineMat, rng, RIM, RIMDIR, cloth,
} from './lib.js';
import { makeHuman, pose, face, billboard, tint, makeHand2D, faceCam, palmPoint } from './puppet2d.js';
import { mountainLayers, facadeTex, roadTex, scrollTex, blueprintTex, pegboardTex, clockFaceTex, windowViewTex, medPanelTex, chartTex, bonsaiTex, dummyTex, paintedPlane } from './props2d.js';

const PI = Math.PI, W = 1080, H = 1920;
const QS = new URLSearchParams(location.search), PART = +(QS.get('p') || 1);
const TL = await (await fetch(PART === 1 ? 'build/timeline.json' : `build/p${PART}/timeline.json`)).json();
await Promise.all([document.fonts.load('800 80px RC'), document.fonts.load('900 80px RC')]);

// ---------------- renderer + pós ----------------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true });
const RS = parseFloat(new URLSearchParams(location.search).get('s') || '1');
renderer.setPixelRatio(1); renderer.setSize(W * RS, H * RS, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .05, 900); scene.add(camera);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * RS, H * RS, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
if (RS !== 1) { document.querySelectorAll('canvas').forEach(c => { c.style.width = (W * RS) + 'px'; c.style.height = (H * RS) + 'px'; }); }
const gtao = new GTAOPass(scene, camera, W / 2, H / 2); gtao.output = GTAOPass.OUTPUT.Default; gtao.blendIntensity = .85;
gtao.updateGtaoMaterial({ radius: .35, distanceExponent: 1.5, thickness: 1, scale: 1, samples: 12 }); composer.addPass(gtao);
{ const orig = gtao.render.bind(gtao); const hid = [];
  gtao.render = (...args) => { scene.traverse(o => { if ((o.isSprite || o.isPoints || o.userData.noAO) && o.visible) { o.visible = false; hid.push(o); } });
    orig(...args); hid.forEach(o => o.visible = true); hid.length = 0; }; }
const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: .002, maxblur: .006 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .3, .45, .97); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: .55 }, grain: { value: .035 }, sat: { value: 1.05 },
    tint: { value: new THREE.Vector3(1, 1, 1) }, ca: { value: .012 }, expo: { value: 1 }, inv: { value: 0 }, poster: { value: 0 }, pcol: { value: new THREE.Vector3(1, .85, .3) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time,vig,grain,sat,ca,expo,inv,poster; uniform vec3 tint,pcol; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; float r=dot(d,d);
      vec3 c=vec3(texture2D(tDiffuse,vUv-d*ca*r*4.).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv+d*ca*r*4.).b);
      vec2 px=vec2(1./1080.,1./1920.)*1.2; vec3 bl=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25;
      c+= (texture2D(tDiffuse,vUv).rgb-bl)*.55;
      c*=expo; float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat)*tint;
      c=c*.92+.035;
      if (poster > 0.) { float L2 = dot(c, vec3(.299,.587,.114)); vec3 pc = mix(vec3(.06,.03,.05), pcol, step(.4, L2)); c = mix(c, pc, poster); }
      c = mix(c, 1. - c, inv);
      c*=1.-vig*.8*smoothstep(.25,1.1,r*2.2);
      c+=(h(vUv*vec2(1080.,1920.)+fract(time)*91.)-.5)*grain;
      gl_FragColor=vec4(c,1.); }`,
}); composer.addPass(grade);

const ov = document.getElementById('ov').getContext('2d');
const V = new THREE.Vector3();

// ---------------- estado por quadro ----------------
const SETS = {}, CH = {}, EXTRA = [];
const FR = {};
function resetFrame() {
  for (const k in FR) delete FR[k];
  for (const k in SETS) SETS[k].visible = false;
  for (const k in CH) CH[k].g.visible = false;
  EXTRA.forEach(o => o.visible = false);
  Object.assign(FR, { focus: 5, aperture: .0018, maxblur: .006, bloom: .45, grade: GR.warm, flash: 0, black: 0, dust: true, ov: [], fog: null });
}
const GR = {
  warm: { sat: .96, tint: [1.05, 1, .9], vig: .55, grain: .022, ca: .008, expo: 1.03 },
  gold: { sat: .98, tint: [1.07, 1, .86], vig: .58, grain: .022, ca: .008, expo: 1.04 },
  cold: { sat: .78, tint: [.95, .99, 1.06], vig: .55, grain: .025, ca: .01, expo: 1.08 },
  night: { sat: .9, tint: [.95, .98, 1.07], vig: .6, grain: .025, ca: .008, expo: 1.08 },
  sci: { sat: 1.0, tint: [1, 1, 1.02], vig: .5, grain: .02, ca: .008, expo: 1.03 },
  grey: { sat: .72, tint: [.98, .99, 1.0], vig: .55, grain: .025, ca: .008, expo: 1.04 },
};
const mixGrade = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t)]));

function newSet(name, origin, bg) { const g = group(scene, origin); g.visible = false; g.bg = bg; SETS[name] = g; return g; }
function show(name, o = {}) {
  const s = SETS[name]; s.visible = true; scene.background = o.bg ?? s.bg;
  scene.fog = o.fog ?? s.fog ?? null;
  if (s.dirL) RIMDIR.value.copy(s.dirL.position).sub(s.dirL.target.position).normalize();
  if (s.onShow) s.onShow(o);
  return s;
}
const wp = (set, p) => [SETS[set].position.x + p[0], SETS[set].position.y + p[1], SETS[set].position.z + p[2]];
function put(H, set, p, ry = 0) { H.g.visible = true; H.g.position.set(...wp(set, p)); H.g.rotation.set(0, ry, 0); H.base ||= H.g.scale.clone(); H.g.scale.copy(H.base); return H; }
function cam(set, pos, look, o = {}) {
  camera.position.set(...wp(set, pos)); camera.up.set(0, 1, 0); camera.lookAt(...wp(set, look));
  if (o.roll) camera.rotateZ(o.roll);
  camera.fov = o.fov ?? 40; camera.near = o.near ?? .05; camera.updateProjectionMatrix();
  FR.focus = o.focus ?? Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
  if (o.ap !== undefined) FR.aperture = o.ap;
}
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
function proj(p) { V.set(...p).project(camera); return [(V.x * .5 + .5) * W, (-V.y * .5 + .5) * H, V.z]; }
function worldOf(obj) { scene.updateMatrixWorld(true); return obj.getWorldPosition(new THREE.Vector3()); }

// ---------------- objetos compartilhados ----------------
const stone = makeStone(.055); scene.add(stone); EXTRA.push(stone);
const spiral = makeSpiral(.22, 2.6, .006); scene.add(spiral); EXTRA.push(spiral);
function placeStone(p, spin, op = 1, scale = 1, sps = null) {
  stone.visible = true; stone.position.copy(p); stone.scale.setScalar(scale); stone.ball.rotation.set(.35, spin, 0);
  if (op > 0) { spiral.position.copy(p); spiral.scale.setScalar(sps ?? scale); spiral.set(op, spin * .5); }
}
// partículas de poeira dourada / bokeh na frente da câmera
const bokehDots = group(camera); EXTRA.push(bokehDots);
{ const r = rng(21); for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: i % 3 ? 0xffe0a0 : 0xffffff, transparent: true, opacity: .06 + r() * .08, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.userData = { x: (r() - .5) * 1.6, y: (r() - .5) * 2.6, z: -1.2 - r() * 2.5, s: .03 + r() * .09, ph: r() * 6 }; bokehDots.add(s); } }
function updBokeh(t) { bokehDots.visible = FR.dust; bokehDots.children.forEach(s => { const u = s.userData;
  s.position.set(u.x + Math.sin(t * .3 + u.ph) * .08, u.y + ((t * .04 + u.ph) % 1) * .2, u.z); s.scale.setScalar(u.s); }); }

// mão grande para closes (palma para cima, dedos para -z, antebraço para +z)
function makeBigHand(skin, sleeve, mat) {
  const g = new THREE.Group(); const M = mat ?? toon(skin); const o = { ol: !mat, olt: .02 };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
  g.palm = mesh(new THREE.SphereGeometry(.3, 24, 16), M, { scale: [1.15, .42, 1.2], parent: g, ...o });
  g.fingers = [-.23, -.08, .08, .23].map((x, i) => { const f = group(g, [x, .02, -.3]);
    mesh(cap(.068, .3 - Math.abs(i - 1.5) * .04), M, { pos: [0, 0, -.2], rot: [PI / 2, 0, 0], parent: f, ...o }); f.rotation.x = .25; return f; });
  g.thumb = group(g, [.33, 0, -.02]); mesh(cap(.075, .22), M, { pos: [.12, .02, -.08], rot: [PI / 2, .9, 0], parent: g.thumb, ...o });
  mesh(cap(.2, 1.3), M, { pos: [0, -.02, .95], rot: [PI / 2, 0, 0], parent: g, ...o });
  if (sleeve) mesh(new THREE.CylinderGeometry(.25, .27, 1.2, 20), sleeve, { pos: [0, -.02, 1.75], rot: [PI / 2, 0, 0], parent: g, ...o });
  g.curl = (c) => { g.fingers.forEach(f => f.rotation.x = .25 + c); g.thumb.rotation.y = -c * .6; };
  return g;
}

// ---------------- personagens ----------------
const SKIN = 0xf7c193;
CH.daviShop = makeHuman({ laces: true, placket: true, skin: SKIN, shirt: 0xf1e6d2, pants: 0x4b4136, hair: 0x352416, hairStyle: 'curly', apron: 0x7a4a28, loupe: true });
CH.daviGown = makeHuman({ print: true, skin: SKIN, shirt: 0xa9d3e3, pants: 0xa9d3e3, hair: 0x352416, hairStyle: 'curly' });
CH.davi = makeHuman({ placket: true, skin: SKIN, shirt: 0xd6cfc0, sleeve: 0xd6cfc0, longSleeve: true, vest: 0x6b4a32, pants: 0x3e3c46, hair: 0x352416, hairStyle: 'curly', longHair: true, beard: 0x6a4a32, loupe: true, belt: 0x3a2a1c });
CH.monk = makeHuman({ monk: true, age: true, sideHair: 0xf1efe8, skin: 0xf6c79e, shirt: 0x9a3a22, sleeve: 0x9a3a22, longSleeve: true, pants: 0x9a3a22, skirt: 0x7e2e1a, shoes: 0x5a3a20, hairStyle: 'bald', longBrows: true, brow: 0xf5f1e8, eyes: 'squint' });
CH.th1 = makeHuman({ strap: true, belt: 0x3a2618, skin: 0xc98d5e, shirt: 0x2f3447, pants: 0x23252e, hair: 0x15110e, scarf: 0x17161c, hood: 0x22232c, brow: 0x111 });
CH.th2 = makeHuman({ hood: 0x2a2530, belt: 0x3a2618, skin: 0xd9a070, shirt: 0x40303d, pants: 0x262028, hair: 0x15110e, scarf: 0x17161c, brow: 0x111, scale: [1, .9, 1] });
CH.th3 = makeHuman({ strap: true, belt: 0x3a2618, skin: 0xb07a50, shirt: 0x2d3d35, pants: 0x1f2622, hair: 0x15110e, scarf: 0x17161c, hood: 0x1e2a24, brow: 0x111, scale: [1.3, 1.15, 1.25] });
for (const k in CH) scene.add(CH[k].g);

// ---------------- cenários ----------------
const skyDay = gradientBg([[0, '#4c9de8'], [.55, '#9fd0f2'], [1, '#e9f3f6']]);
const skyCourt = canvasTex(512, 910, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f8ee0'); gr.addColorStop(.55, '#9ccbee'); gr.addColorStop(1, '#f6dcae'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  [[.25, .12, 70], [.78, .22, 85], [.5, .34, 55], [.12, .4, 60]].forEach(([x, y, s]) => { const cx = x * w, cy = y * h; const q = rng(Math.floor(x * 100));
    for (let i = 0; i < 6; i++) { const bx = cx + (i - 2.5) * s * .35, by = cy - Math.sin(i / 5 * Math.PI) * s * .35, br = s * (.3 + Math.sin(i / 5 * Math.PI) * .22); g.fillStyle = '#d4e2f2'; g.beginPath(); g.arc(bx, by + br * .15, br, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) { const bx = cx + (i - 2.5) * s * .35, by = cy - Math.sin(i / 5 * Math.PI) * s * .35, br = s * (.3 + Math.sin(i / 5 * Math.PI) * .22); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(bx - br * .08, by - br * .05, br * .9, 0, 7); g.fill(); }
    g.fillStyle = '#d4e2f2'; g.fillRect(cx - s * 1.1, cy + s * .05, s * 2.2, s * .14); });
});
const skyGold = gradientBg([[0, '#7aa8d8'], [.5, '#f2c992'], [1, '#f6b878']]);
const skyNight = gradientBg([[0, '#070c22'], [.6, '#18234a'], [1, '#2b3561']]);
const skyGrey = gradientBg([[0, '#6f7a85'], [1, '#b9c0c4']]);
const sciBg = gradientBg([[0, '#6c48bb'], [.5, '#3b247a'], [1, '#170d38']], 256, 456, true);
function lights(set, { hemi = [0xfff1d8, 0x6a5038, .55], dir = [0xffe2b0, .75], dpos = [-6, 9, 6], box = 8, target = [0, 0, 0] } = {}) {
  const h = new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2] * 2.0); set.add(h);
  const d = new THREE.DirectionalLight(dir[0], dir[1] * 1.75); set.dirL = d; d.position.set(...dpos); d.target.position.set(...target); set.add(d, d.target);
  d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .02;
  Object.assign(d.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: .5, far: 60 }); return { h, d };
}
const plane = (w, h, mat, o) => mesh(new THREE.PlaneGeometry(w, h), mat, { rot: [-PI / 2, 0, 0], ...o });
const box = (w, h, d, mat, o) => mesh(new THREE.BoxGeometry(w, h, d), mat, o);
const cyl = (rt, rb, h, mat, o, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, o);
// árvore no estilo da referência: copa de discos chapados (sempre de frente) em 3 verdes com pintinhas, tronco fino com galhos
const discTexes = {};
function leafDisc(kind) {
  return discTexes[kind] ||= canvasTex(256, 256, (g) => {
    const base = { dark: '#2e5a30', mid: '#4f8a38', lime: '#8cc63e' }[kind], light = { dark: '#3f7240', mid: '#69a448', lime: '#b0dc5c' }[kind];
    g.save(); g.beginPath(); g.arc(128, 128, 124, 0, 7); g.clip();
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    const gr = g.createRadialGradient(90, 80, 10, 128, 128, 140); gr.addColorStop(0, light); gr.addColorStop(.55, base); gr.addColorStop(1, 'rgba(10,30,15,.9)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const r = rng(kind.length * 13); g.fillStyle = 'rgba(230,255,190,.28)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(30 + r() * 196, 30 + r() * 196, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = 'rgba(255,245,200,.5)'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 121, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
  });
}
const shadowTex = () => shadowTex.t ||= canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, 'rgba(20,30,15,.5)'); gr.addColorStop(1, 'rgba(20,30,15,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function tree(parent, p, s = 1) { const g = group(parent, p); g.scale.setScalar(s); const r = rng(Math.floor((p[0] * 31 + p[2] * 17) * 10) + 3);
  const H = 2.1 + r() * .5;
  cyl(.05, .08, H, 0x3d2b1f, { pos: [0, H / 2, 0], parent: g });
  [[-.5, .3], [.45, -.2], [.1, .6]].forEach(([a, b]) => cyl(.025, .04, .7, 0x3d2b1f, { pos: [Math.sin(a) * .3, H * .78, Math.sin(b) * .2], rot: [b, 0, a], parent: g }));
  const N = 22;
  for (let i = 0; i < N; i++) { const t = r(), a = r() * Math.PI * 2, rr = Math.sqrt(r()) * .85;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr * .8, y = H + .1 + (r() - .3) * .9;
    const lit = (y - H) * .7 - x * .6 + (z) * .3 + (r() - .5) * .5;
    const kind = lit > .35 ? 'lime' : lit > -.25 ? 'mid' : 'dark';
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: leafDisc(kind), alphaTest: .5, color: 0xffffff }));
    const sc = .55 + r() * .45; sp.scale.set(sc, sc, 1); sp.position.set(x, y, z); g.add(sp); }
  const sh = mesh(new THREE.PlaneGeometry(2.6, 1.4), basic(0xffffff, { map: shadowTex(), transparent: true, depthWrite: false }), { pos: [.9, .015, -.5], rot: [-Math.PI / 2, 0, -.4], parent: g, shadow: false });
  return g; }
function flame(parent, p) { const g = group(parent, p);
  const f = mesh(new THREE.ConeGeometry(.09, .32, 10), basic(0xffa640), { pos: [0, .16, 0], parent: g, shadow: false });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff9a30, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.1); s.position.y = .15; g.add(s);
  const l = new THREE.PointLight(0xff9a40, 6, 9, 1.4); l.position.y = .3; g.add(l); g.f = f; g.l = l; return g; }

// --- OFICINA
{ const s = newSet('workshop', [0, 0, 0], gradientBg([[0, '#3a2414'], [1, '#6b4426']]));
  plane(30, 30, toon(0xffffff, { map: woodTex('#6b4630', 'rgba(40,20,10,.3)', [6, 6]) }), { parent: s });
  box(30, 8, .2, 0xb57f4e, { pos: [0, 4, -3], parent: s });
  box(1.8, 1.3, .05, basic(0xffe6b0), { pos: [-2.4, 2.3, -2.88], parent: s, shadow: false });
  box(.06, 1.3, .08, 0x5a3a22, { pos: [-2.4, 2.3, -2.84], parent: s }); box(1.8, .06, .08, 0x5a3a22, { pos: [-2.4, 2.3, -2.84], parent: s });
  box(3.4, .08, .45, 0x7a4d2c, { pos: [.6, 2.1, -2.75], parent: s });
  s.gears = [[.3, 2.9, .35, 0xd8a840], [1.15, 3.05, .5, 0xc7783a], [1.9, 2.75, .28, 0xd8a840], [-.6, 3.1, .22, 0xbfc5c9]].map(([x, y, r, c], i) =>
    mesh(gearGeo(10 + i * 2, r, r * .82, .06, r * .25), toon(c), { pos: [x, y, -2.85], parent: s, ol: true, olt: .012 }));
  [[-.5, 2.45], [1.6, 2.45]].forEach(([x, y]) => { cyl(.2, .2, .1, 0xf3ead6, { pos: [x, y, -2.6], rot: [PI / 2, 0, 0], parent: s, ol: true, olt: .01 }); });
  const desk = box(2.8, .1, 1.1, toon(0xffffff, { map: woodTex('#8a5a33', 'rgba(50,25,10,.35)', [2, 1]) }), { pos: [0, .9, -.6], parent: s, ol: true, olt: .015 });
  [[-1.3, -.15], [1.3, -.15], [-1.3, -1.05], [1.3, -1.05]].forEach(([x, z]) => box(.08, .85, .08, 0x5a3a22, { pos: [x, .43, z], parent: s }));
  box(.5, .5, .5, 0x6b4630, { pos: [0, .25, .45], parent: s }); // banco
  for (let i = 0; i < 5; i++) mesh(gearGeo(8, .05, .04, .015, .012), 0xd8a840, { pos: [-.7 + i * .18, .96, -.3 + (i % 2) * .1], rot: [PI / 2, 0, i], parent: s });
  cyl(.12, .14, .04, 0x2f2f33, { pos: [.95, .97, -.85], parent: s }); cyl(.02, .02, .7, 0x2f2f33, { pos: [.9, 1.3, -.75], rot: [.5, 0, 0], parent: s });
  const shade = mesh(new THREE.ConeGeometry(.22, .25, 20, 1, true), toon(0x2f5a44, { side: THREE.DoubleSide }), { pos: [.75, 1.6, -.4], parent: s });
  mesh(new THREE.SphereGeometry(.06, 12, 8), basic(0xfff1c8), { pos: [.75, 1.5, -.4], parent: s, shadow: false });
  const sp = new THREE.SpotLight(0xffc878, 18, 6, .7, .5, 1.3); sp.position.set(.75, 1.5, -.4); sp.target.position.set(.1, .9, -.3); sp.castShadow = true; s.add(sp, sp.target);
  lights(s, { hemi: [0xffd9a8, 0x3a2410, .5], dir: [0xffd8a0, .6], dpos: [-5, 6, 3], box: 5 });
  s.dust = makeParticles({ n: 120, size: .025, color: 0xffd9a0, box: [3, 2.5, 2], vel: [.03, .05, .02], wob: .05, opacity: .7, add: true, seed: 4 }); s.add(s.dust);
  s.onShow = () => s.dust.update(FR.t, [0, 1.3, -.2]);
  // fachada para o "VENDE-SE"
  const f = group(s, [12, 0, 0]); s.facade = f;
  box(6, 3.4, .3, 0xe6d3ad, { pos: [0, 1.7, 0], parent: f }); box(6.4, .3, 1, 0x7a3a26, { pos: [0, 3.5, .3], parent: f });
  box(1.1, 2.1, .1, 0x6a4026, { pos: [-.8, 1.05, .2], parent: f, ol: true, olt: .015 }); box(1.4, 1, .1, basic(0x2a3a44), { pos: [1.4, 1.7, .2], parent: f });
  box(1.6, .5, .06, toon(0xffffff, { map: textTex('OFICINA', { font: '900 90px RC' }) }), { pos: [1.4, 2.65, .22], parent: f });
  box(1.2, .42, .05, toon(0xffffff, { map: textTex('VENDE-SE', { bg: '#fff4d8', fg: '#b3261e', border: '#b3261e', font: '900 92px RC' }) }), { pos: [-.8, 1.45, .3], rot: [0, 0, -.06], parent: f, ol: true, olt: .012 });
  plane(10, 6, 0x9a8f80, { pos: [0, .01, 2], parent: f });
}
// --- MACRO (engrenagem x grão de arroz)
{ const s = newSet('macro', [0, 60, 0], gradientBg([[0, '#3a2414'], [1, '#6b4426']]));
  plane(6, 6, toon(0xffffff, { map: woodTex('#9a6438', 'rgba(60,30,12,.35)', [1, 1]) }), { parent: s });
  s.gear = mesh(gearGeo(14, .11, .092, .025, .025), toon(0xe2b04a), { pos: [0, .07, 0], rot: [-PI / 2 + .15, 0, 0], parent: s, ol: true, olt: .004 });
  mesh(new THREE.SphereGeometry(.1, 20, 14), toon(0xf8f3e6), { pos: [.32, .035, .05], scale: [.55, .35, 1.45], rot: [0, .5, 0], parent: s, ol: true, olt: .004 });
  s.tw = group(s, [0, .07, 0]);
  [-1, 1].forEach(k => box(.018, .012, .9, 0xcfd6dc, { pos: [k * .1, .02, -.45], rot: [0, -k * .1, 0], parent: s.tw }));
  const l = lights(s, { hemi: [0xffe0b0, 0x4a2a14, .55], dir: [0xffd090, .8], dpos: [-2, 4, 2], box: 1.5 });
}
// --- RUA À NOITE
{ const s = newSet('street', [100, 0, 0], skyNight);
  plane(80, 80, 0x3a3f4a, { parent: s }); plane(80, 8, 0x2a2e37, { pos: [0, .01, 0], parent: s });
  [-5.5, 5.5].forEach(z => box(80, .16, 3, 0x6b707a, { pos: [0, .08, z], parent: s }));
  for (let i = -6; i <= 6; i++) box(3, .02, .55, basic(0xe8e8e8), { pos: [0, .02, i * .62], parent: s, shadow: false });
  for (let x = -30; x < 30; x += 4) if (Math.abs(x) > 3) box(1.8, .02, .12, basic(0xd8b440), { pos: [x, .02, 0], parent: s, shadow: false });
  const win = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let y = 20; y < h - 20; y += 52) for (let x = 18; x < w - 18; x += 46) { g.fillStyle = r() > .45 ? '#ffcf7a' : '#1a1f2c'; g.fillRect(x, y, 26, 30); } });
  for (let i = 0; i < 12; i++) { const hgt = 6 + (i * 37 % 7); box(5, hgt, 4, toon(0x4a4f63, { emissive: 0xffffff, emissiveMap: win, emissiveIntensity: .9 }), { pos: [-28 + i * 5.2, hgt / 2, -10], parent: s }); }
  cyl(.07, .07, 3.4, 0x2a2c30, { pos: [2.4, 1.7, -4.7], parent: s }); box(.36, .95, .3, 0x1b1c20, { pos: [2.4, 3.3, -4.7], parent: s });
  s.red = mesh(new THREE.SphereGeometry(.1, 12, 8), basic(0xff3b30), { pos: [2.4, 3.6, -4.53], parent: s, shadow: false });
  [[3.3, 0x332a10], [3.0, 0x10301a]].forEach(([y, c]) => mesh(new THREE.SphereGeometry(.1, 12, 8), basic(c), { pos: [2.4, y, -4.53], parent: s }));
  const rg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff3020, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); rg.scale.setScalar(1.2); rg.position.set(2.4, 3.6, -4.4); s.add(rg);
  [-9, 9].forEach(x => { cyl(.06, .08, 5, 0x2a2c30, { pos: [x, 2.5, -4.6], parent: s }); mesh(new THREE.SphereGeometry(.2, 12, 8), basic(0xffd890), { pos: [x, 5, -4.2], parent: s, shadow: false });
    const l = new THREE.PointLight(0xffb060, 12, 14, 1.3); l.position.set(x, 4.8, -4); s.add(l); });
  const car = s.car = group(s, [0, 0, 0]);
  box(3.7, .65, 1.75, 0xc23a2c, { pos: [0, .6, 0], parent: car, ol: true, olc: 0xffe0b0, olt: .02 }); box(1.9, .55, 1.55, 0x2c3e50, { pos: [-.2, 1.18, 0], parent: car, ol: true, olc: 0xffe0b0, olt: .02 });
  [[-1.2, .9], [1.2, .9], [-1.2, -.9], [1.2, -.9]].forEach(([x, z]) => cyl(.34, .34, .25, 0x18181c, { pos: [x, .34, z], rot: [PI / 2, 0, 0], parent: car }));
  [-.55, .55].forEach(z => { mesh(new THREE.SphereGeometry(.13, 12, 8), basic(0xfff6d0), { pos: [1.86, .68, z], parent: car, shadow: false });
    const gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff0c0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); gs.scale.setScalar(2.6); gs.position.set(2.0, .68, z); car.add(gs); });
  const hl = new THREE.SpotLight(0xfff2c8, 60, 25, .5, .4, 1.2); hl.position.set(1.9, .7, 0); hl.target.position.set(10, 0, 0); car.add(hl, hl.target);
  lights(s, { hemi: [0x6a7ab0, 0x101018, .45], dir: [0x9fb4ff, .35], dpos: [-6, 10, 4], box: 12 });
}
// --- HOSPITAL
{ const s = newSet('hospital', [200, 0, 0], gradientBg([[0, '#9fbac4'], [1, '#d6e3e8']]));
  plane(20, 20, toon(0xffffff, { map: tileTex('#d5dee2', '#b9c6cc', 6, [5, 5]) }), { parent: s });
  box(20, 6, .2, 0xa9c4cd, { pos: [0, 3, -2.6], parent: s }); box(.2, 6, 20, 0x9dbac4, { pos: [-3.2, 3, 0], parent: s });
  box(1.6, 1.3, .05, basic(0xe8f6ff), { pos: [-1.4, 2.2, -2.48], parent: s, shadow: false });
  box(1.2, .5, 2.3, 0xe9eef0, { pos: [0, .3, 0], parent: s, ol: true, olt: .015 }); box(1.1, .2, 2.15, 0xffffff, { pos: [0, .65, 0], parent: s });
  box(1.25, 1, .1, 0xdfe7ea, { pos: [0, .9, -1.15], parent: s, ol: true, olt: .015 });
  box(.7, .14, .35, 0xffffff, { pos: [0, .82, -.85], parent: s }); box(1.16, .12, 1.25, 0x76aec6, { pos: [0, .79, .45], parent: s, ol: true, olt: .015 });
  cyl(.03, .03, 1.6, 0x9aa4a8, { pos: [1.15, .8, -1.1], parent: s }); box(.65, .48, .08, 0x2a3034, { pos: [1.15, 1.75, -1.05], parent: s, ol: true, olt: .012 });
  s.ecg = canvasTex(256, 192, () => {}); box(.58, .4, .01, basic(0xffffff, { map: s.ecg }), { pos: [1.15, 1.75, -1.0], parent: s, shadow: false });
  s.drawEcg = (t) => { const c = s.ecg.canvas, g = c.getContext('2d'); g.fillStyle = '#071812'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#3cff8f'; g.lineWidth = 4; g.beginPath();
    for (let x = 0; x < 256; x++) { const ph = (x / 256 * 2 + t * 1.2) % 1; let y = 100; if (ph > .4 && ph < .44) y = 100 - (ph - .4) * 2200; else if (ph >= .44 && ph < .48) y = 12 + (ph - .44) * 3000; else if (ph >= .48 && ph < .5) y = 132 - (ph - .48) * 1600;
      x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); s.ecg.needsUpdate = true; };
  box(.95, .04, .45, 0xdfe7ea, { pos: [.1, 1.02, .55], parent: s, ol: true, olt: .012 }); cyl(.025, .025, 1, 0x9aa4a8, { pos: [.6, .5, .55], parent: s });
  s.cup = group(s, [.25, 1.04, .55]);
  const prof = [[.0, 0], [.045, 0], [.055, .15], [.05, .15], [.04, .005], [0, .005]].map(([x, y]) => new THREE.Vector2(x, y));
  s.cupBody = group(s.cup, [-.05, 0, 0]);
  mesh(new THREE.LatheGeometry(prof, 24), toon(0xcfeeff, { transparent: true, opacity: .55 }), { pos: [.05, 0, 0], parent: s.cupBody, ol: true, olc: 0xffffff, olt: .004 });
  mesh(new THREE.CylinderGeometry(.044, .04, .09, 20), toon(0x58a8e8, { transparent: true, opacity: .75 }), { pos: [.05, .05, 0], parent: s.cupBody });
  s.drops = []; const r = rng(31); for (let i = 0; i < 16; i++) { const d = mesh(new THREE.SphereGeometry(.012 + r() * .012, 8, 6), toon(0x7cc4f0), { parent: s, shadow: false }); d.v = [r() * 1.4 - .2, r() * 1.2 + .4, r() - .5]; s.drops.push(d); }
  lights(s, { hemi: [0xe2f4ff, 0x6a7a80, .6], dir: [0xeaf6ff, .6], dpos: [-4, 6, 3], box: 4 });
}
// --- CIÊNCIA
{ const s = newSet('science', [300, 0, 0], sciBg);
  lights(s, { hemi: [0xcfefff, 0x203040, .7], dir: [0xffffff, .7], dpos: [3, 6, 8], box: 6 });
  const halo = (p, sc, c = 0xb48cff, op = .35) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); g.scale.setScalar(sc); g.position.set(...p); return g; };
  // cérebro
  const br = s.brain = group(s, [0, 0, 0]);
  mesh(new THREE.SphereGeometry(1, 32, 24), toon(0x8fdcff, { transparent: true, opacity: .16, depthWrite: false }), { scale: [1.05, 1, 1], parent: br, shadow: false });
  mesh(new THREE.SphereGeometry(.2, 16, 12), toon(0x8fdcff, { transparent: true, opacity: .16, depthWrite: false }), { pos: [1.02, -.12, 0], scale: [.6, 1, 1], parent: br, shadow: false });
  mesh(new THREE.CapsuleGeometry(.32, .7, 6, 14), toon(0x8fdcff, { transparent: true, opacity: .14, depthWrite: false }), { pos: [-.1, -1.2, 0], parent: br, shadow: false });
  const r = rng(13); for (let i = 0; i < 26; i++) { const a = r() * PI * 2, b = r() * PI * .7;
    mesh(new THREE.SphereGeometry(.22, 12, 10), toon(0xc8ecff, { transparent: true, opacity: .55 }), { pos: [Math.cos(a) * Math.sin(b) * .5 + .05, Math.cos(b) * .38 + .12, Math.sin(a) * Math.sin(b) * .45], parent: br, shadow: false }); }
  s.cereb = mesh(new THREE.SphereGeometry(.3, 24, 16), toon(0xffc040, { emissive: 0xff9a10, emissiveIntensity: .4 }), { pos: [-.48, -.42, 0], scale: [1.1, .7, 1.25], parent: br, ol: true, olc: 0xfff2b0, olt: .02 });
  br.add(halo([0, 0, -1], 5, 0xa070ff, .25));
  // pião + bala
  const tp = s.top = group(s, [20, 0, 0]);
  const tTex = canvasTex(256, 128, (g, w, h) => { const cs = ['#e2463a', '#f3e6c8', '#2f6fb3', '#f3e6c8']; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 4]; g.fillRect(i * w / 8, 0, w / 8, h); } });
  const tprof = [[0, -.9], [.15, -.6], [.7, -.1], [.75, .05], [.5, .2], [.12, .25], [.08, .7], [0, .72]].map(([x, y]) => new THREE.Vector2(x, y));
  s.topBody = mesh(new THREE.LatheGeometry(tprof, 40), toon(0xffffff, { map: tTex }), { pos: [0, .9, 0], parent: tp, ol: true, olt: .025 });
  s.axis = group(tp, [0, .9, 0]); mesh(new THREE.CylinderGeometry(.02, .02, 2.6, 8), glowMat(0xffffff, { opacity: .9 }), { parent: s.axis, shadow: false });
  mesh(new THREE.ConeGeometry(.07, .2, 12), glowMat(0xffffff, { opacity: .9 }), { pos: [0, 1.38, 0], parent: s.axis, shadow: false });
  cyl(1.6, 1.6, .06, toon(0x1d3b50), { pos: [0, -.03, 0], parent: tp }, 48);
  s.poker = mesh(new THREE.SphereGeometry(.12, 16, 12), toon(0xffc040), { parent: tp, ol: true, olt: .015 });
  tp.add(halo([0, .9, -1.5], 5, 0xa070ff, .25));
  const bl = s.bullet = group(s, [20, 0, 12]);
  mesh(new THREE.CylinderGeometry(.42, .42, 6, 32, 1, true), toon(0xbfe8ff, { side: THREE.DoubleSide, transparent: true, opacity: .28, depthWrite: false }), { rot: [0, 0, PI / 2], parent: bl, shadow: false });
  class Hx extends THREE.Curve { getPoint(u, t = new THREE.Vector3()) { const a = u * PI * 6; return t.set(-3 + u * 6, Math.cos(a) * .4, -Math.abs(Math.sin(a)) * .4); } }
  mesh(new THREE.TubeGeometry(new Hx(), 200, .025, 6), basic(0xffc040), { parent: bl, shadow: false });
  s.bul = group(bl); const bprof = [[0, -.35], [.22, -.35], [.22, .05], [.12, .3], [0, .36]].map(([x, y]) => new THREE.Vector2(x, y));
  const bTex = canvasTex(128, 64, (g) => { g.fillStyle = '#c9803e'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#8a4f22'; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 12, 64); });
  mesh(new THREE.LatheGeometry(bprof, 24), toon(0xffffff, { map: bTex }), { rot: [0, 0, -PI / 2], parent: s.bul, ol: true, olt: .015 });
  // mão raio-X
  s.xh = makeBigHand(0, null, toon(0x6fd8ff, { transparent: true, opacity: .55, depthWrite: false })); s.xh.position.set(40, 0, 0); s.add(s.xh);
  s.add(halo([40, 0, -1], 4, 0xa070ff, .3));
  s.xstone = makeStone(.16); s.xstone.position.set(40, .2, -.02); s.add(s.xstone);
  s.xspiral = makeSpiral(.55, 2.6, .012); s.xspiral.position.set(40, .2, -.02); s.add(s.xspiral);
  // luva com giroscópio
  const gl = s.glove = group(s, [60, 0, 0]);
  s.gh = makeBigHand(0xff8a2a, 0x2f3740); s.gh.rotation.set(PI, 0, 0); gl.add(s.gh);
  mesh(new THREE.SphereGeometry(.42, 24, 12, 0, PI * 2, 0, PI / 2), toon(0xaee6ff, { transparent: true, opacity: .35, depthWrite: false }), { pos: [0, -.1, 0], rot: [PI, 0, 0], parent: gl, shadow: false });
  s.disc = group(gl, [0, -.25, 0]); cyl(.34, .34, .08, toon(0xffc040), { parent: s.disc, ol: true, olt: .012 }, 40);
  for (let i = 0; i < 6; i++) box(.3, .085, .03, 0x9a6a20, { rot: [0, i * PI / 3, 0], parent: s.disc });
  s.add(halo([60, 0, -1.5], 5, 0xffa040, .22));
  // metrônomo
  const mt = s.metro = group(s, [80, 0, 0]);
  mesh(new THREE.CylinderGeometry(.18, .7, 2, 4), toon(0x8a4f2a), { pos: [0, 1, 0], rot: [0, PI / 4, 0], parent: mt, ol: true, olt: .02 });
  box(.5, 1.2, .02, 0xf3e6c8, { pos: [0, 1.05, .37], rot: [-.17, 0, 0], parent: mt });
  s.pend = group(mt, [0, .45, .45]); box(.04, 1.6, .03, 0xd8d8d8, { pos: [0, .8, 0], parent: s.pend }); box(.2, .18, .08, 0xffc040, { pos: [0, 1.15, 0], parent: s.pend, ol: true, olt: .01 });
  mt.add(halo([0, 1, -1.5], 5, 0xa070ff, .25));
  // bola (efeito Magnus)
  const bTex2 = canvasTex(256, 128, (g) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1c1c22'; const q = rng(17); for (let i = 0; i < 9; i++) { g.beginPath(); const x = q() * 256, y = q() * 128; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); } g.fill(); } });
  s.ball = mesh(new THREE.SphereGeometry(.5, 32, 24), toon(0xffffff, { map: bTex2 }), { pos: [100, 0, 0], parent: s, ol: true, olt: .025 });
  s.sub = [br, tp, bl, s.xh, s.xstone, s.xspiral, gl, mt, s.ball];
  s.onShow = (o) => s.sub.forEach(x => x.visible = (o.sub ?? []).includes(x));
}
// --- ESTRADA
{ const s = newSet('road', [400, 0, 0], skyDay);
  plane(300, 300, 0x9db36c, { parent: s });
  plane(3.4, 300, toon(0xffffff, { map: tileTex('#b8946a', '#ad8a60', 2, [1, 60]) }), { pos: [0, .01, 0], parent: s, shadow: false });
  const r = rng(41); for (let i = 0; i < 30; i++) { const x = (r() > .5 ? 1 : -1) * (4 + r() * 25), z = -r() * 120 + 10; tree(s, [x, 0, z], .8 + r() * .8, r() > .5 ? 0x6f9a48 : 0x86a852); }
  [[-40, -90, 30, 12], [30, -110, 40, 16], [0, -150, 60, 22]].forEach(([x, z, rr, hh], i) => mesh(new THREE.SphereGeometry(rr, 24, 12), i == 2 ? 0x8a9db0 : 0x7f9e55, { pos: [x, 0, z], scale: [1, hh / rr, 1], parent: s }));
  s.rain = makeParticles({ n: 700, size: .12, color: 0xdfe8f0, tex: canvasTex(16, 64, (g) => { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(7, 0, 2, 64); }), box: [10, 8, 10], vel: [-.6, -14, 0], opacity: .55, seed: 8 });
  s.add(s.rain); s.l = lights(s, { hemi: [0xf0f4ff, 0x6a7040, .6], dir: [0xfff0d0, .7], dpos: [-10, 14, 6], box: 14 });
  s.onShow = (o) => { s.rain.visible = !!o.rain; if (o.rain) s.rain.update(FR.t, wp('road', o.rainAt ?? [0, 3, 0]).map((v, i) => v - SETS.road.position.getComponent(i))); };
}
// --- MONTANHA / EXTERIOR DO MOSTEIRO
{ const s = newSet('mountain', [500, 0, 0], skyGold);
  const rock = toon(0x8190a6), snow = toon(0xf4f6f8);
  mesh(new THREE.CylinderGeometry(3.6, 20, 24, 9), rock, { pos: [0, 12, 0], parent: s, ol: true, olc: 0xffe6b8, olt: .08 });
  [[-28, -20, 16, 30], [26, -26, 18, 34], [-14, -50, 22, 40], [40, -60, 26, 46], [-45, -40, 14, 26]].forEach(([x, z, rr, hh]) => {
    mesh(new THREE.ConeGeometry(rr, hh, 7), rock, { pos: [x, hh / 2, z], parent: s }); mesh(new THREE.ConeGeometry(rr * .3, hh * .3, 7), snow, { pos: [x, hh * .86, z], parent: s }); });
  plane(400, 400, 0x6f8f5a, { parent: s });
  const m = s.mon = group(s, [0, 24, 0]);
  box(6.5, .4, 5, 0x9c8a74, { pos: [0, .2, 0], parent: m });
  const roof = (p, w, h) => { mesh(new THREE.CylinderGeometry(.3, w, h, 4), toon(0x34484a), { pos: p, rot: [0, PI / 4, 0], parent: m, ol: true, olc: 0xffd890, olt: .04 });
    mesh(new THREE.SphereGeometry(.18, 10, 8), toon(0xe0b040), { pos: [p[0], p[1] + h / 2 + .05, p[2]], parent: m }); };
  box(4, 1.8, 2.6, 0xb04a32, { pos: [-.6, 1.3, .3], parent: m, ol: true, olc: 0xffd890, olt: .03 }); roof([-.6, 2.75, .3], 3.6, 1.1);
  [0, 1, 2].forEach(i => { box(1.5 - i * .3, 1, 1.5 - i * .3, 0xb04a32, { pos: [2.1, .9 + i * 1.3, -.6], parent: m }); roof([2.1, 1.6 + i * 1.3, -.6], 1.6 - i * .3, .55); });
  s.wins = [[-1.4, 1.2, 1.62], [.2, 1.2, 1.62], [2.1, 1.0, .16], [2.1, 2.3, .01]].map(p => box(.35, .45, .05, basic(0x3a2a20), { pos: p, parent: m, shadow: false }));
  s.clouds = []; const r = rng(51);
  for (let i = 0; i < 9; i++) { const c = group(s, [(r() - .5) * 60, 12 + r() * 10, (r() - .5) * 40 + 6]); for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(1.5 + r() * 1.5, 14, 10), toon(0xffffff), { pos: [k * 1.8 - 3.6, Math.sin(k) * .6, r()], parent: c, shadow: false }); c.base = c.position.x; s.clouds.push(c); }
  s.mist = []; for (let i = 0; i < 8; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffffff, transparent: true, opacity: .5, depthWrite: false })); sp.scale.set(30, 12, 1); sp.position.set((r() - .5) * 30, 16 + r() * 8, 10 + r() * 10); s.add(sp); s.mist.push(sp); }
  s.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff4d8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.moon.scale.setScalar(18); s.moon.position.set(-14, 50, -40); s.add(s.moon);
  s.moonDisc = mesh(new THREE.CircleGeometry(2.4, 32), basic(0xfff6e0), { pos: [-14, 50, -39.9], parent: s, shadow: false });
  s.stars = makeParticles({ n: 300, size: .35, color: 0xffffff, box: [160, 70, 2], vel: [0, 0, 0], opacity: .8, add: true, seed: 6 }); s.add(s.stars);
  s.l = lights(s, { hemi: [0xfff0d8, 0x5a6a50, .7], dir: [0xffcf8a, .75], dpos: [-30, 30, 30], box: 14, target: [0, 24, 0] });
  s.onShow = (o) => { const n = !!o.night; s.moon.visible = s.moonDisc.visible = s.stars.visible = n; s.stars.update(0, [0, 55, -50]);
    s.wins.forEach(w => w.material.color.set(n ? 0xffc060 : 0x3a2a20)); s.l.h.intensity = n ? .6 : 1.4; s.l.h.color.set(n ? 0x5a6aa0 : 0xfff0d8);
    s.l.d.color.set(n ? 0x9fb4ff : 0xffcf8a); s.l.d.intensity = n ? .5 : 1.35; s.mist.forEach(m => m.material.color.set(n ? 0x6070a0 : 0xffffff));
    s.clouds.forEach((c, i) => { c.position.x = c.base + FR.t * .5 * (i % 2 ? 1 : -1); c.children.forEach(k => k.material.color?.set(n ? 0x6a78a8 : 0xffffff)); }); };
}
// --- PÁTIO DO MOSTEIRO
{ const s = newSet('court', [600, 0, 0], skyGold);
  const flag = canvasTex(1024, 1024, (g, W2, H2) => { const q = rng(77), n = 12, cs = W2 / n, P0 = [];
    for (let j = 0; j <= n; j++) { P0.push([]); for (let i = 0; i <= n; i++) P0[j].push([i * cs + ((i % n) ? (q() - .5) * cs * .5 : 0), j * cs + ((j % n) ? (q() - .5) * cs * .5 : 0)]); }
    g.fillStyle = '#a8957a'; g.fillRect(0, 0, W2, H2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const pts = [P0[j][i], P0[j][i + 1], P0[j + 1][i + 1], P0[j + 1][i]]; const split = q() > .55;
      const draw = (ps) => { const k = .9 + q() * .18; const c0 = new THREE.Color(0xd6c7ab).multiplyScalar(k); g.fillStyle = '#' + c0.getHexString(); g.beginPath(); ps.forEach(([x, y], m) => m ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(90,72,55,.4)'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(255,245,225,.25)'; g.lineWidth = 2; g.save(); g.translate(2, 2); g.stroke(); g.restore(); };
      if (split) { draw([pts[0], pts[1], pts[2]]); draw([pts[0], pts[2], pts[3]]); } else draw(pts);
      if (q() > .7) { g.strokeStyle = 'rgba(60,45,30,.45)'; g.lineWidth = 2; const [x, y] = pts[0]; g.beginPath(); g.moveTo(x + cs * .3, y + cs * .3); g.lineTo(x + cs * .5, y + cs * .45); g.lineTo(x + cs * .55, y + cs * .7); g.stroke(); } }
  }, [7, 7]);
  plane(40, 40, toon(0xffffff, { map: flag }), { parent: s });
  box(16, 3.2, .6, 0xb4553b, { pos: [0, 1.6, -4.6], parent: s, ol: true, olc: 0xffe0a8, olt: .02 }); box(16, .5, .62, 0x8a7a66, { pos: [0, .25, -4.58], parent: s });
  box(16.8, .25, 1.7, 0x3a2f2a, { pos: [0, 3.35, -4.4], rot: [.18, 0, 0], parent: s }); box(16, .1, .64, 0xd9a441, { pos: [0, 2.95, -4.58], parent: s });
  [-7, 7].forEach(x => box(.6, 3.2, 12, 0xab4f37, { pos: [x, 1.6, 0], parent: s }));
  s.cols = [[-2.6, -1.6], [2.6, -1.6], [-2.6, 2.6]].map(([x, z]) => { const c = group(s, [x, 0, z]); cyl(.22, .24, 3.2, 0xb03a2a, { pos: [0, 1.6, 0], parent: c, ol: true, olc: 0xffe0a8, olt: .02 });
    box(.6, .18, .6, 0x3a2f2a, { pos: [0, 3.25, 0], parent: c }); box(.55, .12, .55, 0x8a7a66, { pos: [0, .06, 0], parent: c }); return c; });
  // sino
  [3.2, 4.8].forEach(x => box(.2, 3.1, .2, 0x5a3a22, { pos: [x, 1.55, -2.8], parent: s, ol: true, olt: .015 })); box(2, .2, .26, 0x5a3a22, { pos: [4, 3.05, -2.8], parent: s });
  box(2.3, .12, .5, 0x3a2f2a, { pos: [4, 3.22, -2.8], parent: s });
  s.bell = group(s, [4, 2.95, -2.8]);
  const bp = [[0, 0], [.12, -.02], [.18, -.12], [.22, -.5], [.32, -.78], [.34, -.82], [0, -.82]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(bp, 32), toon(0xc28a36), { parent: s.bell, ol: true, olc: 0xfff0b0, olt: .015 });
  s.stick = group(s, [0, 0, 0]); cyl(.025, .025, .9, 0x7a5030, { rot: [0, 0, PI / 2], parent: s.stick });
  // mesa, bule, almofadas
  box(1.1, .07, .7, 0x5a3622, { pos: [-.6, .38, .2], parent: s, ol: true, olt: .012 }); [[-1.1, -.1], [-.1, -.1], [-1.1, .5], [-.1, .5]].forEach(([x, z]) => box(.06, .35, .06, 0x3a2416, { pos: [x, .17, z], parent: s }));
  s.teapot = group(s, [-.75, .42, .2]);
  const tc = toon(0x7fa58c); mesh(new THREE.SphereGeometry(.13, 20, 14), tc, { pos: [0, .1, 0], scale: [1, .82, 1], parent: s.teapot, ol: true, olt: .008 });
  cyl(.05, .07, .04, tc, { pos: [0, .2, 0], parent: s.teapot }); mesh(new THREE.SphereGeometry(.025, 8, 6), tc, { pos: [0, .235, 0], parent: s.teapot });
  cyl(.018, .028, .15, tc, { pos: [.15, .13, 0], rot: [0, 0, -.9], parent: s.teapot }); mesh(new THREE.TorusGeometry(.06, .014, 8, 16), tc, { pos: [-.14, .12, 0], parent: s.teapot });
  [[-.35, .1], [-.3, .35]].forEach(([x, z]) => cyl(.035, .03, .05, 0xf0e8d8, { pos: [x, .44, z], parent: s }));
  s.shards = []; const r = rng(61); for (let i = 0; i < 16; i++) { const m = mesh(new THREE.TetrahedronGeometry(.03 + r() * .03), tc, { parent: s, shadow: false }); m.v = [(r() - .3) * 2, r() * 2 + .5, (r() - .5) * 2]; m.w = [r() * 9, r() * 9, 0]; s.shards.push(m); }
  s.tea = makeParticles({ n: 40, size: .05, color: 0xc88a3a, box: [1, 1, 1], vel: [0, 0, 0], opacity: .9, seed: 9 }); s.add(s.tea);
  [[-1.2, -.6], [1.0, .6]].forEach(([x, z]) => cyl(.42, .45, .12, 0x8a2f2f, { pos: [x, .06, z], parent: s }));
  [[-5.8, -3.6], [5.8, -3.6], [-5.8, 3.5], [5.8, 3.5]].forEach(([x, z]) => { cyl(.35, .28, .5, 0x6a4a3a, { pos: [x, .25, z], parent: s }); mesh(new THREE.SphereGeometry(.55, 14, 10), 0x5f8a44, { pos: [x, .85, z], parent: s, ol: true, olc: 0xe0f0b0, olt: .02 }); });
  // alvo de madeira
  s.post = group(s, [-3.6, 0, 1.2]); cyl(.12, .12, 1.4, 0x7a5030, { pos: [0, .7, 0], parent: s.post });
  // tochas
  s.torches = [[-4.5, -4.1], [4.5, -4.1], [-6.4, 1.5], [6.4, 1.5]].map(([x, z]) => { cyl(.05, .07, 1.6, 0x3a2a1c, { pos: [x, .8, z], parent: s }); return flame(s, [x, 1.6, z]); });
  // fundo de montanhas
  [[-20, -40, 14, 26], [10, -50, 18, 34], [30, -45, 12, 22]].forEach(([x, z, rr, hh]) => { mesh(new THREE.ConeGeometry(rr, hh, 7), toon(0x8a9ab0), { pos: [x, hh / 2, z], parent: s }); mesh(new THREE.ConeGeometry(rr * .3, hh * .3, 7), toon(0xf4f6f8), { pos: [x, hh * .86, z], parent: s }); });
  s.leaves = makeParticles({ n: 80, size: .09, color: 0xe2862e, box: [8, 5, 6], vel: [.4, -.6, 0], wob: .4, opacity: .95, seed: 2 });
  s.snow = makeParticles({ n: 260, size: .06, color: 0xffffff, box: [8, 5, 6], vel: [.1, -.5, 0], wob: .2, opacity: .95, seed: 3 });
  s.petals = makeParticles({ n: 90, size: .08, color: 0xf6a8c4, box: [8, 5, 6], vel: [.3, -.4, 0], wob: .4, opacity: .95, seed: 5 });
  s.sparkles = makeParticles({ n: 120, size: .09, color: 0xfff0a0, box: [5, 4, 4], vel: [0, .3, 0], wob: .3, opacity: 1, add: true, seed: 12 });
  s.add(s.leaves, s.snow, s.petals, s.sparkles);
  s.l = lights(s, { hemi: [0xfff1d0, 0x6a5038, .55], dir: [0xffd59a, .85], dpos: [-10, 5.5, 5], box: 11 });
  s.onShow = (o) => { const n = !!o.night; scene.background = n ? skyNight : skyCourt;
    s.l.h.intensity = n ? .7 : 1.15; s.l.h.color.set(n ? 0x4a5a90 : 0xfff1d0); s.l.d.color.set(n ? 0x8aa0ff : 0xffd59a); s.l.d.intensity = n ? .55 : 1.5;
    s.torches.forEach((f, i) => { f.visible = n; f.l.intensity = 6 + Math.sin(FR.t * 13 + i * 2) * 1.2 + Math.sin(FR.t * 7.3 + i) * .8; f.f.scale.y = 1 + Math.sin(FR.t * 17 + i) * .15; });
    for (const k of ['leaves', 'snow', 'petals', 'sparkles']) { s[k].visible = o.fx === k; if (o.fx === k) s[k].update(FR.t, wp('court', o.fxAt ?? [0, 2.5, 0]).map((v, i) => v - s.position.getComponent(i))); }
    s.teapot.visible = !o.broken; s.shards.forEach(m => m.visible = false); s.tea.visible = false; s.stick.visible = false; s.bell.rotation.set(0, 0, 0); };
}
// --- detalhes de cenário (densidade visual parecida com os originais)
{ const r = rng(91);
  const plaster = (base) => canvasTex(512, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const q = rng(19);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${q() > .5 ? '255,240,220' : '90,40,20'},${q() * .07})`; g.beginPath(); g.arc(q() * w, q() * h, 4 + q() * 26, 0, 7); g.fill(); } }, [3, 1]);
  const bricks = (base, mortar) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h); const q = rng(23);
    for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = (row % 2) * -32; x < w; x += 64) { const k = .85 + q() * .3; const c = new THREE.Color(base).multiplyScalar(k);
      g.fillStyle = `#${c.getHexString()}`; g.fillRect(x + 3, y + 3, 58, 26); } }, [4, 2]);
  const s = SETS.court;
  mesh(new THREE.PlaneGeometry(16, 2.6), toon(0xffffff, { map: plaster('#c45f3e') }), { pos: [0, 1.85, -4.29], parent: s, shadow: false });
  const banner = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#2d3f92'; g.fillRect(0, 0, w, h - 40); g.strokeStyle = '#e6b84a'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 68);
    g.beginPath(); for (let i = 0; i < 200; i++) { const t = i / 200, a = t * 14, rr = 6 + t * 80; g.lineTo(w / 2 + Math.cos(a) * rr, h * .42 + Math.sin(a) * rr); } g.stroke();
    g.fillStyle = '#2d3f92'; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, h - 41); g.lineTo(x + 16, h - 4); g.lineTo(x + 32, h - 41); g.fill(); } });
  [-4.6, -1.3, 1.9].forEach(x => { mesh(new THREE.PlaneGeometry(.85, 1.7), toon(0xffffff, { map: banner, transparent: true, alphaTest: .1 }), { pos: [x, 1.85, -4.27], parent: s, shadow: false });
    cyl(.025, .025, 1.05, 0x5a3a22, { pos: [x, 2.72, -4.24], rot: [0, 0, PI / 2], parent: s }); });
  box(9.5, .22, 1.0, 0xa8957a, { pos: [-1.2, .11, -3.75], parent: s, ol: true, olt: .012 });
  [[-5.2, -.9], [5.6, .7]].forEach(([x, z]) => { const L = group(s, [x, 0, z]);
    box(.55, .18, .55, 0x9a9488, { pos: [0, .09, 0], parent: L, ol: true, olt: .012 }); cyl(.11, .13, .65, 0x9a9488, { pos: [0, .5, 0], parent: L });
    box(.46, .38, .46, 0x9a9488, { pos: [0, 1.0, 0], parent: L, ol: true, olt: .012 }); box(.3, .22, .48, basic(0xffcf7a), { pos: [0, 1.0, 0], parent: L, shadow: false });
    mesh(new THREE.CylinderGeometry(.05, .5, .32, 4), 0x7f796e, { pos: [0, 1.36, 0], rot: [0, PI / 4, 0], parent: L, ol: true, olt: .012 }); });
  [[-6.25, -3.9], [6.25, -3.9], [-6.3, 3.2]].forEach(([x, z]) => { for (let i = 0; i < 8; i++) { const hgt = 3.2 + r() * 1.6, px = x + (r() - .5) * .7, pz = z + (r() - .5) * .7;
    cyl(.045, .05, hgt, 0x76a03e, { pos: [px, hgt / 2, pz], parent: s }, 8); for (let k = 1; k < 5; k++) cyl(.055, .055, .03, 0x5a8030, { pos: [px, k * hgt / 5, pz], parent: s }, 8);
    mesh(new THREE.SphereGeometry(.35, 10, 8), 0x6f9a3a, { pos: [px, hgt, pz], scale: [1, .5, 1], parent: s }); } });
  const rack = group(s, [6.0, 0, -1.6]); box(.5, .05, 1.4, 0x6a4026, { pos: [0, .7, 0], parent: rack, ol: true, olt: .01 }); box(.5, .05, 1.4, 0x6a4026, { pos: [0, .35, 0], parent: rack });
  [[-.65], [.65]].forEach(([z]) => box(.06, .72, .06, 0x4a2c18, { pos: [0, .36, z], parent: rack }));
  for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(.07, 14, 10), 0x9e9a92, { pos: [0, .77, -.55 + i * .22], parent: rack, ol: true, olt: .006 });
  for (let i = 0; i < 14; i++) mesh(new THREE.SphereGeometry(.12 + r() * .15, 10, 8), 0x8f8a80, { pos: [(r() > .5 ? 1 : -1) * (6.3 - r() * .3), .05, -4 + r() * 8], scale: [1, .5, 1], parent: s });
  // oficina: tijolos, relógios, armário, potes
  const w = SETS.workshop;
  mesh(new THREE.PlaneGeometry(9, 4), toon(0xffffff, { map: bricks('#b5683f', '#d9bfa0') }), { pos: [0, 2, -2.89], parent: w, shadow: false });
  [[-1.4, 3.2, .18], [2.5, 2.9, .22], [-.2, 3.4, .14], [3.1, 2.3, .16]].forEach(([x, y, rr], i) => { cyl(rr, rr, .06, 0xf3ead6, { pos: [x, y, -2.84], rot: [PI / 2, 0, 0], parent: w, ol: true, olt: .008 });
    box(.012, rr * .7, .01, basic(0x2a1c14), { pos: [x, y + rr * .3, -2.8], rot: [0, 0, i], parent: w, shadow: false }); box(.012, rr * .5, .01, basic(0x2a1c14), { pos: [x, y + rr * .2, -2.8], rot: [0, 0, i * 2.3], parent: w, shadow: false }); });
  box(1.0, 1.6, .5, 0x7a4d2c, { pos: [-2.9, .8, -2.6], parent: w, ol: true, olt: .012 }); for (let k = 0; k < 4; k++) box(.9, .02, .02, basic(0x4a2c18), { pos: [-2.9, .3 + k * .4, -2.34], parent: w, shadow: false });
  for (let i = 0; i < 6; i++) cyl(.07, .07, .16 + r() * .1, i % 2 ? 0x6fa0b8 : 0xc9a24a, { pos: [-.6 + i * .32, 2.24, -2.72], parent: w, ol: true, olt: .006 });
  // hospital: cortina e mesinha
  const hsp = SETS.hospital; for (let i = 0; i < 6; i++) box(.22, 2.4, .05, 0xd7e6ea, { pos: [-2.9 + i * .2, 1.3, -1.7 + (i % 2) * .08], parent: hsp });
  box(.5, .6, .45, 0xe9eef0, { pos: [-1.1, .3, -1.1], parent: hsp, ol: true, olt: .01 }); cyl(.06, .05, .2, 0x8fc0d8, { pos: [-1.1, .7, -1.1], parent: hsp });
  // estrada: cerca, pedras, flores
  const rd = SETS.road; for (let z = 6; z > -70; z -= 2.2) [-2.4, 2.4].forEach(x => { cyl(.05, .06, .9, 0x7a5030, { pos: [x, .45, z], parent: rd }, 6); box(.04, .06, 2.2, 0x8a6038, { pos: [x, .7, z - 1.1], parent: rd }); });
  for (let i = 0; i < 60; i++) { const x = (r() > .5 ? 1 : -1) * (2.8 + r() * 10), z = 8 - r() * 70;
    if (r() > .5) mesh(new THREE.SphereGeometry(.15 + r() * .25, 8, 6), 0x9a958a, { pos: [x, .05, z], scale: [1, .55, 1], parent: rd });
    else mesh(new THREE.SphereGeometry(.07, 6, 4), basic([0xf6e05a, 0xf08ab0, 0xffffff][i % 3]), { pos: [x, .1, z], parent: rd, shadow: false }); }
  // montanha: árvores no platô
  const mt = SETS.mountain; for (let i = 0; i < 10; i++) { const a = r() * PI * 2, rr = 2.6 + r() * .9; tree(mt, [Math.cos(a) * rr, 24, Math.sin(a) * rr + .5], .55 + r() * .3); }
}

// --- CENA 2D ILUSTRADA (camadas com paralaxe) + objetos 2D detalhados nos cenários 3D
const BBP = [];   // objetos 2D que sempre encaram a câmera
{ const s = newSet('paint', [800, 0, 0], skyDay);
  const mk = (night) => { const gr = group(s); gr.layers2 = mountainLayers(night).map(L => { const m = paintedPlane(gr, L.w, L.h, L.t, [0, L.y, L.z], { alpha: true }); m.renderOrder = 100 + L.z; m.isMist = !!L.mist; return m; }); return gr; };
  s.mtnDay = mk(false); s.mtnNight = mk(true);
  s.facade = group(s); paintedPlane(s.facade, 3.95, 7.04, facadeTex(), [0, 4, 0], { alpha: false });
  s.road2 = group(s); paintedPlane(s.road2, 3.95, 7.04, roadTex(false), [0, 4, 0], { alpha: false });
  s.rain2 = group(s); paintedPlane(s.rain2, 3.95, 7.04, roadTex(true), [0, 4, 0], { alpha: false });
  s.rainP = makeParticles({ n: 900, size: .06, color: 0xdfe8f0, tex: canvasTex(16, 64, (g) => { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(7, 0, 2, 64); }), box: [5, 8, 5], vel: [-.5, -11, 0], opacity: .6, seed: 18 }); s.rain2.add(s.rainP);
  s.subs = { mtnDay: s.mtnDay, mtnNight: s.mtnNight, facade: s.facade, road: s.road2, rain: s.rain2 };
  s.onShow = (o) => { for (const k in s.subs) s.subs[k].visible = o.sub === k; if (o.sub === 'rain') s.rainP.update(FR.t, [0, 4, 3]); };
}
{ const r = rng(123);
  // ---------- pátio
  const c = SETS.court;
  [-3.0, .3, 3.3].forEach((x, i) => paintedPlane(c, .46, 1.38, scrollTex(i + 1), [x, 1.9, -4.262], { basic: false }));
  const tileG = new THREE.CylinderGeometry(.095, .095, 1.55, 8, 1, true, 0, PI); const tileM = toon(0x3d454c, { side: THREE.DoubleSide });
  const tiles = new THREE.InstancedMesh(tileG, tileM, 92); const D = new THREE.Object3D();
  for (let i = 0; i < 92; i++) { D.position.set(-8.2 + i * .18, 3.5, -4.35); D.rotation.set(PI / 2 - .2, 0, 0); D.updateMatrix(); tiles.setMatrixAt(i, D.matrix); } tiles.castShadow = true; c.add(tiles);
  cyl(.13, .13, 16.6, toon(0x2e3438), { pos: [0, 3.66, -4.95], rot: [0, 0, PI / 2], parent: c });
  for (let i = 0; i < 92; i++) mesh(new THREE.CircleGeometry(.08, 12), toon(0x4a5258), { pos: [-8.2 + i * .18, 3.36, -3.63], rot: [-.2, 0, 0], parent: c, shadow: false });
  [[-7, 3.5], [7, 3.5]].forEach(([x, y]) => mesh(new THREE.ConeGeometry(.16, .5, 6), toon(0xd9a441), { pos: [x, y + .45, -4.9], rot: [0, 0, x < 0 ? .5 : -.5], parent: c }));
  c.lanterns = [-5.2, -2.6, 0, 2.6, 5.2].map((x, i) => { const L = group(c, [x, 2.95, -3.7]);
    cyl(.004, .004, .35, basic(0x2a1a10), { pos: [0, .2, 0], parent: L, shadow: false });
    const body = mesh(new THREE.SphereGeometry(.2, 20, 14), toon(0xd8342c, { emissive: 0xff6a30, emissiveIntensity: .25 }), { scale: [1, 1.25, 1], parent: L, ol: true, olt: .01 });
    for (let k = 0; k < 6; k++) mesh(new THREE.TorusGeometry(.2 * Math.sin((k + 1) / 7 * PI), .004, 4, 24), basic(0x8a1a12), { pos: [0, .25 * Math.cos((k + 1) / 7 * PI), 0], rot: [PI / 2, 0, 0], parent: L, shadow: false });
    [.24, -.24].forEach(y => cyl(.09, .09, .05, toon(0xd9a441), { pos: [0, y, 0], parent: L }));
    box(.02, .22, .02, 0xd9a441, { pos: [0, -.38, 0], parent: L });
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff9a40, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(1.3); L.add(gl); L.body = body; L.gl = gl; L.ph = i; return L; });
  const flagCols = [0x2f6fd0, 0xf4f2ea, 0xd8342c, 0x3aa04a, 0xf0c030];
  c.flags = []; [[[-6.8, 3.55, -3.1], [6.8, 3.55, -2.5]], [[-6.8, 3.75, -3.9], [6.8, 3.75, -3.5]]].forEach(([a, b2], si) => {
    const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(new THREE.Vector3(lerp(a[0], b2[0], t), lerp(a[1], b2[1], t) - Math.sin(t * PI) * .35, lerp(a[2], b2[2], t))); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3a2a1c })); c.add(ln);
    for (let i = 1; i < 30; i += 1.5) { const p = pts[Math.floor(i)]; const tri = new THREE.Shape(); tri.moveTo(-.08, 0); tri.lineTo(.08, 0); tri.lineTo(0, -.18);
      const m = mesh(new THREE.ShapeGeometry(tri), toon(flagCols[(i * 2 | 0) % 5], { side: THREE.DoubleSide }), { pos: [p.x, p.y, p.z], parent: c, shadow: false }); m.rotation.y = Math.atan2(b2[0] - a[0], b2[2] - a[2]) + PI / 2; m.ph = i + si * 7; c.flags.push(m); } });
  const well = group(c, [-5.0, 0, 2.2]); cyl(.55, .6, .7, toon(0x8f8a80), { pos: [0, .35, 0], parent: well, ol: true, olt: .015 }, 24); mesh(new THREE.CircleGeometry(.47, 24), basic(0x1e2a34), { pos: [0, .62, 0], rot: [-PI / 2, 0, 0], parent: well, shadow: false });
  [-.55, .55].forEach(x => box(.09, 1.6, .09, 0x5a3a22, { pos: [x, .8, 0], parent: well })); box(1.4, .08, .5, 0x3a2f2a, { pos: [0, 1.62, 0], rot: [0, 0, .0], parent: well, ol: true, olt: .01 }); cyl(.04, .04, 1.1, 0x6a4a2a, { pos: [0, 1.35, 0], rot: [0, 0, PI / 2], parent: well });
  cyl(.13, .11, .2, 0x7a5030, { pos: [.2, .95, 0], parent: well, ol: true, olt: .008 }); cyl(.003, .003, .4, basic(0x2a1a10), { pos: [.2, 1.15, 0], parent: well });
  const drum = group(c, [5.4, 0, -3.3]); [-.3, .3].forEach(x => box(.06, .8, .06, 0x4a2c18, { pos: [x, .4, 0], rot: [0, 0, x > 0 ? -.2 : .2], parent: drum }));
  cyl(.36, .36, .5, toon(0xb83a2a), { pos: [0, .9, 0], rot: [0, 0, PI / 2], parent: drum, ol: true, olt: .012 }, 28); [-.255, .255].forEach(x => cyl(.37, .37, .02, toon(0xf0e2c0), { pos: [x, .9, 0], rot: [0, 0, PI / 2], parent: drum }, 28));
  for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; [-1, 1].forEach(sd => mesh(new THREE.SphereGeometry(.018, 6, 4), toon(0xd9a441), { pos: [sd * .22, .9 + Math.cos(a) * .36, Math.sin(a) * .36], parent: drum })); }
  const inc = group(c, [-.2, .22, -3.6]); mesh(new THREE.SphereGeometry(.22, 20, 12, 0, PI * 2, PI / 2, PI / 2), toon(0x8a6a2a), { pos: [0, .3, 0], parent: inc, ol: true, olt: .01 });
  [0, 2.1, 4.2].forEach(a => box(.04, .2, .04, 0x6a4a1a, { pos: [Math.cos(a) * .15, .1, Math.sin(a) * .15], parent: inc })); cyl(.23, .23, .03, toon(0xb08a3a), { pos: [0, .3, 0], parent: inc });
  [-.05, 0, .05].forEach(x => cyl(.004, .004, .3, basic(0x8a2a1a), { pos: [x, .45, 0], parent: inc }));
  c.smoke = makeParticles({ n: 60, size: .55, color: 0xe8e4dc, tex: glowTex(), box: [.6, 2.4, .6], vel: [.03, .3, 0], wob: .15, opacity: .14, seed: 15 }); c.add(c.smoke);
  const mossT = canvasTex(128, 128, (g) => { const rr = rng(8); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${80 + rr() * 40},${120 + rr() * 40},${50 + rr() * 20},${.3 + rr() * .4})`; g.beginPath(); g.arc(30 + rr() * 68, 30 + rr() * 68, 6 + rr() * 14, 0, 7); g.fill(); } });
  for (let i = 0; i < 26; i++) { const x = (r() > .5 ? 1 : -1) * (3 + r() * 3.6), z = -4.1 + r() * 8; mesh(new THREE.PlaneGeometry(.6 + r() * .6, .5 + r() * .5), basic(0xffffff, { map: mossT, transparent: true, depthWrite: false }), { pos: [x, .012, z], rot: [-PI / 2, 0, r() * 3], parent: c, shadow: false }); }
  for (let i = 0; i < 40; i++) { const x = -6.4 + r() * 12.8, z = -4.2 + r() * .15; for (let k = 0; k < 4; k++) mesh(new THREE.ConeGeometry(.025, .18 + r() * .14, 4), 0x6f9a3e, { pos: [x + (r() - .5) * .12, .08, z + (r() - .5) * .1], rot: [(r() - .5) * .5, 0, (r() - .5) * .5], parent: c, shadow: false }); }
  const bon = bonsaiTex(), dum = dummyTex();
  [[-3.6, .22 + .47, -3.8], [1.0, .22 + .47, -3.8]].forEach(p => BBP.push(paintedPlane(c, .9, .94, bon, p, { basic: false, cast: true })));
  BBP.push(paintedPlane(c, 1.0, 1.8, dum, [5.2, .9, 2.4], { basic: false, cast: true }));
  const prevShow = c.onShow; c.onShow = (o) => { prevShow(o); const n = !!o.night;
    c.lanterns.forEach(L => { L.gl.visible = n; L.body.material.emissiveIntensity = n ? .9 + Math.sin(FR.t * 5 + L.ph) * .1 : .25; L.rotation.z = Math.sin(FR.t * 1.3 + L.ph) * .05; });
    c.flags.forEach(m => m.rotation.x = Math.sin(FR.t * 4 + m.ph) * .35); c.smoke.update(FR.t, [-.2, 1.6, -3.6]); };
  // ---------- oficina: parede de frente (aparece atrás do Davi no plano 2)
  const w = SETS.workshop;
  const bricks = canvasTex(512, 512, (g, W2, H2) => { g.fillStyle = '#d9bfa0'; g.fillRect(0, 0, W2, H2); const q = rng(23);
    for (let y = 0, row = 0; y < H2; y += 32, row++) for (let x = (row % 2) * -32; x < W2; x += 64) { const k = .85 + q() * .3; const cc = new THREE.Color(0xb5683f).multiplyScalar(k); g.fillStyle = `#${cc.getHexString()}`; g.fillRect(x + 3, y + 3, 58, 26); g.fillStyle = 'rgba(255,230,200,.1)'; g.fillRect(x + 3, y + 3, 58, 5); } }, [4, 2]);
  mesh(new THREE.PlaneGeometry(9, 4.2), toon(0xffffff, { map: bricks }), { pos: [0, 2.1, 2.6], rot: [0, PI, 0], parent: w, shadow: false });
  paintedPlane(w, 1.9, 1.5, windowViewTex(), [1.9, 2.05, 2.58], { rotY: PI, basic: true, alpha: false }); box(2.05, .08, .12, 0x5a3a22, { pos: [1.9, 1.27, 2.55], parent: w });
  paintedPlane(w, 1.8, 1.2, pegboardTex(), [-.6, 2.0, 2.58], { rotY: PI, basic: false, alpha: false });
  [[.7, 2.95, .26, 0], [-1.9, 2.6, .3, 1], [-1.9, 1.7, .2, 2], [1.2, 1.0, .18, 1]].forEach(([x, y, rr, st]) => { cyl(rr, rr, .05, 0x5a3a22, { pos: [x, y, 2.57], rot: [PI / 2, 0, 0], parent: w, ol: true, olt: .006 }, 32); paintedPlane(w, rr * 2, rr * 2, clockFaceTex(st), [x, y, 2.54], { rotY: PI, basic: false }); });
  box(.5, 1.0, .25, 0x6a4026, { pos: [-1.9, .9, 2.45], parent: w, ol: true, olt: .01 }); cyl(.04, .04, .6, 0xd9b25a, { pos: [-1.9, .75, 2.32], parent: w }); mesh(new THREE.CircleGeometry(.08, 20), toon(0xd9b25a), { pos: [-1.9, .42, 2.32], rot: [0, PI, 0], parent: w });
  box(2.6, .06, .35, 0x7a4d2c, { pos: [.2, 1.45, 2.42], parent: w, ol: true, olt: .008 }); for (let i = 0; i < 8; i++) cyl(.06, .06, .14 + r() * .1, i % 3 ? 0x6fa0b8 : 0xc9a24a, { pos: [-.9 + i * .3, 1.55, 2.42], parent: w, ol: true, olt: .005 });
  // bancada: mais objetos
  const desk = [[-.35, .95, -.35]]; desk.forEach(([x, y, z]) => { cyl(.11, .11, .03, toon(0xd9b25a), { pos: [x, y, z], parent: w, ol: true, olt: .006 }); paintedPlane(w, .19, .19, clockFaceTex(2), [x, y + .017, z], { basic: false }).rotation.x = -PI / 2; });
  paintedPlane(w, .7, .5, blueprintTex(), [.35, .952, -.55], { basic: false, alpha: false }).rotation.set(-PI / 2, 0, .2);
  cyl(.06, .05, .12, toon(0xf0ece4), { pos: [-.9, 1.0, -.75], parent: w, ol: true, olt: .006 }); mesh(new THREE.TorusGeometry(.035, .01, 6, 12), toon(0xf0ece4), { pos: [-.83, 1.0, -.75], rot: [0, 0, PI / 2], parent: w });
  box(.3, .14, .2, 0x5a3a22, { pos: [1.0, 1.02, -.95], parent: w, ol: true, olt: .006 }); for (let k = 0; k < 3; k++) box(.08, .03, .01, basic(0xd9b25a), { pos: [.9 + k * .1, 1.02, -.84], parent: w, shadow: false });
  for (let k = 0; k < 3; k++) { class Hx extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { return o.set(Math.cos(t * 30) * .015, t * .08, Math.sin(t * 30) * .015); } }
    mesh(new THREE.TubeGeometry(new Hx(), 60, .003, 4), toon(0xc9ccd0), { pos: [-.15 + k * .06, .95, -.2], parent: w }); }
  // ---------- hospital
  const hp = SETS.hospital;
  paintedPlane(hp, 1.6, .6, medPanelTex(), [0, 1.75, -2.48], { basic: false, alpha: false });
  paintedPlane(hp, .3, .4, chartTex(), [0, .78, 1.2], { basic: false, alpha: false });
  for (let i = 0; i < 12; i++) box(1.6, .03, .06, 0xe8eef0, { pos: [-1.4, 1.65 + i * .1, -2.44], rot: [.5, 0, 0], parent: hp });
  cyl(.02, .02, 2.0, 0xb8c0c4, { pos: [-.85, 1.0, -.7], parent: hp }); box(.22, .3, .06, toon(0xdff2ff, { transparent: true, opacity: .7 }), { pos: [-.85, 1.85, -.7], parent: hp, ol: true, olt: .005 });
  cyl(.004, .004, 1.2, basic(0xcfe8f0), { pos: [-.6, 1.3, -.6], rot: [0, 0, .4], parent: hp });
  [[0, 0xe8506a], [.05, 0xf0c040], [-.05, 0xffffff], [.02, 0xe8506a]].forEach(([dx, col], k) => mesh(new THREE.SphereGeometry(.04, 10, 8), toon(col), { pos: [-1.1 + dx, .86 + (k % 2) * .03, -1.1 + dx], parent: hp }));
}

// --- estilo da referência no ambiente: árvores de discos, tufos de capim, céu com nuvens estilizadas
{ const c = SETS.court, r = rng(404);
  [[-7.2, -7.2, 1.7], [-4.6, -8.2, 1.9], [-1.8, -7.0, 1.5], [1.2, -8.4, 2.0], [3.9, -7.3, 1.6], [6.6, -8.0, 1.8], [-9.0, -2, 1.6], [9.2, -1.5, 1.7], [9.0, 3.5, 1.5], [-9.2, 4, 1.6], [6.1, 0, 3.9, 1.1]]
    .forEach(([x, z, s, s2]) => tree(c, [x, 0, z], s2 ?? s));
  const bladeT = canvasTex(128, 128, (g) => { const q = rng(6); for (let i = 0; i < 9; i++) { const x = 30 + q() * 68, h = 60 + q() * 60, bend = (q() - .5) * 40; g.strokeStyle = ['#8fb84a', '#6f9a3a', '#c9cf6a', '#5a8a34'][i % 4]; g.lineWidth = 4 + q() * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + bend * .3, 128 - h * .6, x + bend, 128 - h); g.stroke(); } });
  const tuft = (par, x, z, s = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bladeT, alphaTest: .4 })); sp.center.set(.5, 0); sp.scale.set(.42 * s, .42 * s, 1); sp.position.set(x, 0, z); par.add(sp); };
  for (let i = 0; i < 70; i++) { const side = r(); if (side < .4) tuft(c, -6.4 + r() * 12.8, -4.15 + r() * .25, .8 + r() * .6); else if (side < .7) tuft(c, (r() > .5 ? 1 : -1) * (6.35 - r() * .3), -4 + r() * 8, .8 + r() * .6); else tuft(c, -6 + r() * 12, -4 + r() * 8, .5 + r() * .4); }
  const rd = SETS.road; for (let i = 0; i < 90; i++) tuft(rd, (r() > .5 ? 1 : -1) * (1.8 + r() * 4), 6 - r() * 50, .8 + r() * .8);
}

const bigHand = makeHand2D(SKIN, 0xe8dcc4); scene.add(bigHand); EXTRA.push(bigHand);
const gownHand = makeHand2D(SKIN, 0xa9d3e3); scene.add(gownHand); EXTRA.push(gownHand);
const grabHand = makeHand2D(0xb07a50, 0x2d3d35); scene.add(grabHand); EXTRA.push(grabHand);
const HANDS = [bigHand, gownHand, grabHand];

// ---------------- overlay: textos, rótulos, infográficos ----------------
function txt(s, x, y, { size = 64, color = '#fff', align = 'center', weight = 900, stroke = 7, a = 1, scale = 1 } = {}) {
  ov.save(); ov.globalAlpha = a; ov.translate(x, y); ov.scale(scale, scale);
  ov.font = `${weight} ${size}px RC`; ov.textAlign = align; ov.textBaseline = 'middle'; ov.lineJoin = 'round';
  ov.shadowColor = 'rgba(0,0,0,.45)'; ov.shadowBlur = 8; ov.shadowOffsetY = 4;
  if (stroke) { ov.strokeStyle = 'rgba(25,15,8,.85)'; ov.lineWidth = stroke; ov.strokeText(s, 0, 0); }
  ov.shadowColor = 'transparent'; ov.fillStyle = color; ov.fillText(s, 0, 0); ov.restore();
}
function label3d(s, p, o = {}) { const [x, y, z] = proj(p); if (z < 1) txt(s, x + (o.dx ?? 0), y + (o.dy ?? 0), { size: 54, ...o }); }
function line(pts, { color = '#fff', w = 6, dash = null, glow = 0, a = 1 } = {}) {
  ov.save(); ov.globalAlpha = a; ov.strokeStyle = color; ov.lineWidth = w; ov.lineCap = ov.lineJoin = 'round'; if (dash) ov.setLineDash(dash);
  if (glow) { ov.shadowColor = color; ov.shadowBlur = glow; } ov.beginPath(); pts.forEach(([x, y], i) => i ? ov.lineTo(x, y) : ov.moveTo(x, y)); ov.stroke(); ov.restore();
}
function arrow(x0, y0, x1, y1, o = {}) { line([[x0, y0], [x1, y1]], o); const a = Math.atan2(y1 - y0, x1 - x0), L = (o.w ?? 6) * 4;
  line([[x1 - Math.cos(a - .5) * L, y1 - Math.sin(a - .5) * L], [x1, y1], [x1 - Math.cos(a + .5) * L, y1 - Math.sin(a + .5) * L]], o); }
function circle(x, y, r, { fill = null, stroke = null, w = 5, a = 1, glow = 0 } = {}) { ov.save(); ov.globalAlpha = a; ov.beginPath(); ov.arc(x, y, r, 0, PI * 2);
  if (glow) { ov.shadowColor = stroke ?? fill; ov.shadowBlur = glow; } if (fill) { ov.fillStyle = fill; ov.fill(); } if (stroke) { ov.strokeStyle = stroke; ov.lineWidth = w; ov.stroke(); } ov.restore(); }

// legendas: 1–3 palavras, caixa alta, palavra-chave em amarelo
const CHUNKS = TL.shots.map(sh => {
  const out = []; let cur = [];
  sh.words.forEach((w, i) => { cur.push(w); const next = sh.words[i + 1];
    const len = cur.map(c => c.w).join(' ').length;
    if (!next || cur.length >= 3 || /[,.:?!…”]$/.test(w.w) || len + next.w.length > 17) { out.push(cur); cur = []; } });
  return out.map((c, i, arr) => ({ words: c, s: c[0].s, e: i + 1 < arr.length ? arr[i + 1][0].s : Math.min(sh.start + sh.dur - .05, c[c.length - 1].e + .6), y: sh.capY }));
});
function drawCaption(t, shotIdx) {
  const ch = CHUNKS[shotIdx].find(c => t >= c.s && t < c.e); if (!ch) return;
  const k = backOut((t - ch.s) / .11), sc = .82 + .18 * k, size = 84;
  ov.save(); ov.font = `900 ${size}px RC`; const parts = ch.words.map(w => ({ s: w.w.toUpperCase().replace(/[“”]/g, '"'), k: w.k }));
  const sp = size * .26, widths = parts.map(p => ov.measureText(p.s).width), tot = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  ov.translate(W / 2, ch.y * H); ov.scale(sc, sc); ov.textBaseline = 'middle'; ov.lineJoin = 'round';
  let x = -tot / 2;
  parts.forEach((p, i) => { ov.shadowColor = 'rgba(0,0,0,.55)'; ov.shadowBlur = 10; ov.shadowOffsetY = 5; ov.strokeStyle = 'rgba(20,12,6,.9)'; ov.lineWidth = 9; ov.strokeText(p.s, x, 0);
    ov.shadowColor = 'transparent'; ov.fillStyle = p.k ? '#ffc21a' : '#ffffff'; ov.fillText(p.s, x, 0); x += widths[i] + sp; });
  ov.restore();
}

// ---------------- os planos ----------------
const T0 = Object.fromEntries(TL.shots.map(s => [s.id, s.start]));
const wordT = (id, idx) => TL.shots.find(s => s.id === id).words[idx].s - T0[id];
const SH = {};
const v3 = (a) => new THREE.Vector3(...a);
const davi = () => CH.davi, monk = () => CH.monk;

// 1 — gancho: mão tremendo -> mão firme com a pedra girando
SH[1] = ({ u }) => {
  const s = show('court'); const firm = u >= 2.45;
  bigHand.visible = true; bigHand.position.set(...wp('court', [0, 1.1, 1.2])); bigHand.rotation.set(-.35 + (firm ? 0 : tremor(u, .06, 1)), .3 + (firm ? 0 : tremor(u, .05, 2)), firm ? 0 : tremor(u, .07, 3));
  bigHand.curl(.35); scene.updateMatrixWorld(true);
  const p = palmPoint(bigHand, camera);
  placeStone(p, firm ? u * 30 : 0, firm ? sm(2.45, 2.75, u) : 0, 2.6, 1.5);
  cam('court', [1.0 - (firm ? (u - 2.45) * .1 : 0), 3.1, 4.3 - (firm ? (u - 2.45) * .3 : 0)], [0, 1.12, 1.0], { fov: 34 });
  FR.grade = firm ? GR.gold : GR.cold; if (u > 2.45 && u < 2.57) FR.flash = 1 - (u - 2.45) / .12;
};
// 2 — relojoeiro + macro engrenagem x arroz
SH[2] = ({ u, d }) => {
  if (u < 1.7) { const s = show('workshop'); s.gears.forEach((g, i) => g.rotation.z = u * (i % 2 ? -.5 : .5));
    put(CH.daviShop, 'workshop', [0, 0, .45], PI); face(CH.daviShop, {}); pose(CH.daviShop, { hy: .58, lhip: [-1.5, 0, .1], rhip: [-1.5, 0, -.1], lkn: [1.5, 0, 0], rkn: [1.5, 0, 0], spine: [.15, 0, 0], head: [.12, 0, 0], rsh: [-1.1, 0, -.15], rel: [-.6, 0, 0], lsh: [-1.0, 0, .15], lel: [-.7, 0, 0], rwr: [tremor(u, .02), 0, 0] });
    face(CH.daviShop, { eyes: 'dot', brows: 'angry', mouth: 'line', lookY: -1 });
    const k = ease(u / 1.7); cam('workshop', [lerp(-1.3, -1.0, k), lerp(1.6, 1.58, k), lerp(-1.5, -1.15, k)], [0, 1.55, .45], { fov: 38 });
  } else { const s = show('macro'); const q = (u - 1.7) / (d - 1.7);
    s.gear.rotation.z = q * .3; s.tw.position.set(Math.sin(u * 3) * .003, .0, 0);
    cam('macro', [.15, lerp(1.45, 1.15, ease(q)), lerp(.6, .45, ease(q))], [.15, 0, 0], { fov: 30, near: .01, ap: .0004 });
    FR.dust = false;
    FR.ov.push(() => { const g = ov.createRadialGradient(W / 2, H * .47, W * .42, W / 2, H * .47, W * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,2,.92)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H);
      circle(W / 2, H * .47, W * .47, { stroke: 'rgba(255,220,150,.35)', w: 6 });
      const a = sm(3.25, 3.5, u); if (a > 0) { label3d('≈ 5 mm', wp('macro', [.15, .2, 0]), { size: 64, color: '#ffd23a', a, scale: backOut((u - 3.25) / .2) }); } });
  }
};
// 3 — o carro fura o sinal (plongée)
SH[3] = ({ u }) => {
  const s = show('street'); const hit = 1.22;
  s.car.position.set(lerp(-16, 0, Math.min(u, hit) / hit), 0, 1.2);
  put(CH.daviShop, 'street', [-.2, 0, lerp(2.8, 1.4, u / hit)], PI); pose(CH.daviShop, walkPose(u, 1, .45)); face(CH.daviShop, { eyes: u > .9 ? 'big' : 'dot', mouth: u > .9 ? 'o' : 'line', look: -1 });
  CH.daviShop.neck.rotation.y = u > .8 ? -1.1 : 0;
  cam('street', [-6, 10, 9 - u * .6], [0, 0, .5], { fov: 42 }); FR.grade = GR.night; FR.dust = false; FR.bloom = .8;
  if (u >= hit) { FR.flash = 1; FR.black = sm(hit + .08, hit + .2, u); }
};
// 4 — hospital: a mão não obedece (holandês)
SH[4] = ({ u, d }) => {
  const s = show('hospital'); s.drawEcg(FR.t);
  put(CH.daviGown, 'hospital', [0, 0, -.45], 0); const tr = (k) => tremor(u, .09, k);
  pose(CH.daviGown, { hy: .8, lhip: [-1.5, 0, .05], rhip: [-1.5, 0, -.05], spine: [-.1, 0, 0], head: [.3, 0, 0], rsh: [-1.15 + tr(1), 0, .15], rel: [-1.0 + tr(2), 0, 0], lsh: [-1.15 + tr(3), 0, -.15], lel: [-1.0 + tr(4), 0, 0], rwr: [tr(5) * 2, 0, tr(6)], lwr: [tr(7) * 2, 0, tr(8)] });
  face(CH.daviGown, { eyes: 'big', brows: 'sad', mouth: u > 1.4 ? 'o' : 'sad', lookY: -1 });
  const k = ease(u / d); cam('hospital', [lerp(.6, .35, k), lerp(1.75, 1.7, k), lerp(2.7, 2.0, k)], [0, 1.55, -.3], { fov: 38, roll: .14 });
  FR.grade = GR.cold; FR.dust = false;
};
// 5 — cerebelo
SH[5] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.brain] }); const k = ease(u / d);
  s.cereb.material.emissiveIntensity = .3 + sm(.6, 1.2, u) * (1.2 + Math.sin(u * 8) * .3);
  cam('science', [lerp(.6, -.2, k), lerp(.3, -.25, k), lerp(5.2, 2.6, k)], [lerp(0, -.4, k), lerp(0, -.38, k), 0], { fov: 36 });
  FR.grade = GR.sci; FR.bloom = .7;
  FR.ov.push(() => { const a = sm(.7, 1.0, u); if (!a) return; const [x, y] = proj(wp('science', [-.48, -.42, 0]));
    line([[x, y], [x + 140, y - 230], [x + 300, y - 230]], { color: '#ffd23a', w: 5, a, glow: 10 }); circle(x, y, 12, { fill: '#ffd23a', a });
    txt('CEREBELO', x + 310, y - 230, { size: 60, align: 'left', color: '#ffd23a', a, scale: backOut((u - .7) / .25) }); });
};
// 6 — infográfico: correção x tremor de intenção
SH[6] = ({ u, d }) => {
  show('science', { sub: [] }); FR.grade = GR.sci; FR.focus = 3;
  cam('science', [0, 0, 6], [0, 0, 0]);
  FR.ov.push(() => {
    const tx = W / 2, ty = 640, sy = 1450, lesion = u > 1.9;
    // alvo: copo
    ov.save(); ov.globalAlpha = .95; ov.strokeStyle = '#fff'; ov.lineWidth = 8; ov.lineJoin = 'round'; ov.beginPath(); ov.moveTo(tx - 70, ty - 90); ov.lineTo(tx - 55, ty + 80); ov.lineTo(tx + 55, ty + 80); ov.lineTo(tx + 70, ty - 90); ov.stroke();
    ov.fillStyle = 'rgba(88,168,232,.6)'; ov.beginPath(); ov.moveTo(tx - 62, ty - 20); ov.lineTo(tx - 55, ty + 76); ov.lineTo(tx + 55, ty + 76); ov.lineTo(tx + 62, ty - 20); ov.fill(); ov.restore();
    txt('ALVO', tx + 140, ty, { size: 50, color: '#bfe8ff', align: 'left' });
    line([[tx, sy], [tx, ty + 110]], { color: 'rgba(255,255,255,.5)', w: 4, dash: [18, 16] });
    const q = lesion ? clamp((u - 2.0) / (d - 2.4)) : clamp(u / 1.8);
    const pts = []; for (let i = 0; i <= 120 * q; i++) { const s = i / 120, y = lerp(sy, ty + 110, s);
      const amp = lesion ? 12 + Math.pow(s, 2.2) * 150 : 22 * Math.exp(-s * 5); pts.push([tx + Math.sin(s * (lesion ? 46 : 18)) * amp, y]); }
    const col = lesion ? '#ff4a3a' : '#ffd23a';
    if (pts.length > 1) line(pts, { color: col, w: 9, glow: 18 });
    const hp = pts[pts.length - 1] ?? [tx, sy]; circle(hp[0], hp[1], 34, { fill: '#e9a877', stroke: '#fff0c2', w: 6 });
    txt(lesion ? 'LESIONADO' : 'CEREBELO OK', W / 2, 330, { size: 58, color: col });
  });
};
// 7 — o copo cai
SH[7] = ({ u, d }) => {
  const s = show('hospital'); s.drawEcg(FR.t); const hit = .55;
  gownHand.visible = true; const reach = ease(u / hit);
  gownHand.position.set(...wp('hospital', [lerp(-.35, .08, Math.min(1, reach)), 1.12, lerp(.95, .7, Math.min(1, reach))]));
  gownHand.rotation.set(tremor(u, .08, 1), -.9 + tremor(u, .1, 2), PI / 2 + tremor(u, .1, 3)); gownHand.scale.setScalar(.26); gownHand.curl(.6);
  const f = clamp((u - hit) / (d - hit)), slow = f * .6;
  s.cupBody.rotation.z = -easeIn(Math.min(1, slow * 3)) * 1.7; s.cup.position.set(.25 + slow * .35, 1.04 - easeIn(slow) * 2.2, .55);
  s.drops.forEach((dr, i) => { dr.visible = u > hit + .45; const tt = Math.max(0, u - hit - .45) * .5; dr.position.set(.3 + dr.v[0] * tt, 1.15 + dr.v[1] * tt - 4.9 * tt * tt, .55 + dr.v[2] * tt); });
  cam('hospital', [.85, 1.32, 1.75], [.2, 1.02, .6], { fov: 38, ap: .002 }); FR.grade = GR.cold; FR.dust = false;
};
// 8 — vendeu a oficina, 3 anos sem rumo (montagem)
SH[8] = ({ u }) => {
  const cuts = [0, .95, 1.85, 2.75]; const c = cuts.filter(x => u >= x).length - 1, lu = u - cuts[c];
  if (c === 0) { show('paint', { sub: 'facade' }); FR.noAO = true; FR.dust = false; cam('paint', [0, 4, 9.6 - lu * .9], [0, 4, 0], { fov: 40, ap: .0001 }); FR.grade = GR.grey; }
  if (c === 1) { show('paint', { sub: 'road' }); FR.noAO = true; put(davi(), 'paint', [.12, 2.05 + lu * .1, .9], PI); davi().g.scale.multiplyScalar(.2 - lu * .02); pose(davi(), walkPose(lu, .8, .45)); face(davi(), {});
    cam('paint', [0, 4, 9.6], [0, 4, 0], { fov: 40, ap: .0001 }); FR.grade = GR.warm; }
  if (c === 2) { show('paint', { sub: 'rain' }); FR.noAO = true; FR.dust = false; put(davi(), 'paint', [.15, 1.3, 1.6 + lu * .3], 0); davi().g.scale.multiplyScalar(.62); pose(davi(), walkPose(lu, .7, .4, { head: [.3, 0, 0] })); face(davi(), { eyes: 'squint', brows: 'sad', mouth: 'sad' });
    cam('paint', [0, 4, 9.6 - lu * .3], [0, 4, 0], { fov: 40, ap: .0001 }); FR.grade = GR.grey; }
  if (c === 3) { show('road'); put(davi(), 'road', [0, 0, -lu * 1.1], PI / 2); pose(davi(), walkPose(lu, .8, .5)); cam('road', [.5, .35, 1.2 - lu * 1.1], [0, .2, -lu * 1.1], { fov: 40 }); FR.grade = GR.warm; }
  if (lu < .08 && c > 0) FR.flash = .6 * (1 - lu / .08);
  if (c >= 1) FR.ov.push(() => txt(`ANO ${c}`, W / 2, 300, { size: 96, color: '#ffc21a', scale: backOut(lu / .2) }));
};
// 9 — mosteiro no alto da serra
SH[9] = ({ u, d }) => {
  const s = show('paint', { sub: 'mtnDay' }); const k = ease(u / d); FR.noAO = true; FR.dust = false;
  s.mtnDay.layers2.forEach(m => { if (m.isMist) m.material.opacity = 1 - k * .7; });
  cam('paint', [0, lerp(3.0, 7.0, k), lerp(9.5, 4.5, k)], [0, lerp(4.2, 8.4, k), -22], { fov: 40, ap: .00005 }); FR.grade = GR.gold; FR.bloom = .5;
};
// helpers do pátio
function sitMonk(p = [-1.2, 0, -.6], ry = .9, extra = {}) { put(monk(), 'court', p, ry); pose(monk(), { ...SIT_CROSS, rsh: [-2.5, 0, -.2], rel: [-.6, 0, 0], lsh: [-.6, 0, .3], lel: [-1.2, 0, 0], ...extra }); face(monk(), { eyes: 'squint' }); }
function monkTip() { return worldOf(monk().rtip).add(new THREE.Vector3(0, .06, 0)); }
// 10 — o monge e a pedra no dedo
SH[10] = ({ u, d }) => {
  show('court'); sitMonk(); const tip = monkTip(); placeStone(tip, u * 40, sm(.1, .5, u) * (u < 1.5 || u > 3.2 ? .45 : 1));
  const tp = [tip.x - SETS.court.position.x, tip.y, tip.z];
  if (u < 1.5) { const k = ease(u / 1.5); cam('court', [tp[0] + .5, tp[1] + .08, tp[2] + .55], tp, { fov: lerp(26, 30, k), ap: .006 }); }
  else if (u < 3.2) { const k = ease((u - 1.5) / 1.7); cam('court', [lerp(.6, 1.6, k), lerp(1.4, 1.6, k), lerp(1.2, 2.6, k)], [-1.2, .95, -.6], { fov: 40 }); }
  else { const k = (u - 3.2) / (d - 3.2); cam('court', [tp[0] + .3 + k * .05, tp[1] - .02, tp[2] + .4], tp, { fov: 26, ap: .006 }); }
  FR.grade = GR.gold;
};
// 11 — joga a pedra: "Gira."
SH[11] = ({ u, d }) => {
  show('court'); put(davi(), 'court', [1.55, 0, 1.35], -2.2);
  if (u < 1.4) { const thr = sm(.1, .45, u); sitMonk([-1.2, 0, -.6], .9, { rsh: [lerp(-2.5, -1.2, thr), 0, -.2], rel: [lerp(-.6, -.1, thr), 0, 0] });
    pose(davi(), { lsh: [-.4, 0, .1], rsh: [-.4, 0, -.1] }); face(davi(), {});
    const q = clamp((u - .45) / .95); const a = monkTip(); const b = v3(wp('court', [1.35, 1.3, 1.15]));
    if (u < .45) placeStone(a, u * 40, 0); else { const p = a.clone().lerp(b, q); p.y += Math.sin(q * PI) * .6; placeStone(p, u * 20, 0); }
    cam('court', [-2.4, 2.0, -.9], [1.2, 1.3, 1.1], { fov: 40 });
  } else if (u < 2.6) { pose(davi(), { rsh: [-1.3, 0, -.1], rel: [-.9, 0, 0] }); face(davi(), { eyes: 'big', mouth: 'o', brows: 'up' });
    cam('court', [-.6, 2.05, -.35], [1.55, 1.9, 1.35], { fov: 40 });
    placeStone(worldOf(davi().rtip).add(new THREE.Vector3(0, .05, 0)), 0, 0); }
  else { sitMonk([-1.2, 0, -.6], .9, { rsh: [-.3, 0, -.1], rel: [-.6, 0, 0] }); face(monk(), { eyes: 'squint', mouth: u > 2.75 && u < 3.25 ? 'o' : 'line', mouthSize: .8, brows: 'oneup' });
    cam('court', [.2, 1.5, .9], [-1.2, 1.3, -.6], { fov: 34 }); }
  FR.grade = GR.gold;
};
// 12 — tenta e a pedra cai
SH[12] = ({ u }) => {
  show('court'); put(davi(), 'court', [1.55, 0, 1.35], -2.6); pose(davi(), { rsh: [-2.2, 0, -.25], rel: [-.9, 0, 0] });
  face(davi(), { eyes: u > .25 ? 'big' : 'dot', brows: 'angry', mouth: u > .25 ? 'o' : 'line' });
  const tip = worldOf(davi().rtip).add(new THREE.Vector3(0, .05, 0));
  if (u < .25) placeStone(tip, u * 10, 0); else { const q = u - .25; const b = Math.abs(Math.sin(q * 9)) * Math.exp(-q * 2.5) * 1.1;
    const p = tip.clone(); p.y = Math.max(.055, tip.y * Math.exp(-q * 6) + b * .5 * (q > .15 ? 1 : 0)); p.x += q * .9; p.z += q * .5; placeStone(p, q * 25, 0); }
  cam('court', [-.55, 1.5, -1.95], [1.45, 1.15, 1.25], { fov: 44 }); FR.grade = GR.gold;
};
// 13 — anime x física (split)
SH[13] = ({ u }) => {
  show('court', { fx: 'sparkles', fxAt: [1.55, 1.8, 1.35] }); put(davi(), 'court', [1.55, 0, 1.35], -2.6);
  pose(davi(), { rsh: [-2.0, 0, -.3], rel: [-.7, 0, 0], lsh: [-.3, 0, .4] }); face(davi(), { eyes: 'big', mouth: 'smile', brows: 'up' });
  const tip = worldOf(davi().rtip).add(new THREE.Vector3(0, .06, 0)); placeStone(tip, u * 35, 1);
  cam('court', [-.25, 1.9, -1.15], [1.55, 1.55, 1.25], { fov: 40 }); FR.grade = GR.gold; FR.bloom = .7;
  const sp = ease((u - 2.2) / .35);
  if (u > 2.2) FR.ov.push(() => { const top = lerp(H, H / 2, sp);
    ov.fillStyle = '#0f2a3d'; ov.fillRect(0, top, W, H - top);
    ov.strokeStyle = 'rgba(120,200,255,.14)'; ov.lineWidth = 2; for (let x = 0; x < W; x += 60) { ov.beginPath(); ov.moveTo(x, top); ov.lineTo(x, H); ov.stroke(); } for (let y = top; y < H; y += 60) { ov.beginPath(); ov.moveTo(0, y); ov.lineTo(W, y); ov.stroke(); }
    line([[0, top], [W, top]], { color: '#ffc21a', w: 6 });
    const cx = W / 2, cy = top + 480; circle(cx, cy, 150, { stroke: '#fff', w: 8 });
    const a0 = u * 6; ov.save(); ov.strokeStyle = '#ffc21a'; ov.lineWidth = 9; ov.beginPath(); ov.arc(cx, cy, 200, a0, a0 + 4.2); ov.stroke(); ov.restore();
    const ae = a0 + 4.2; arrow(cx + Math.cos(ae - .2) * 200, cy + Math.sin(ae - .2) * 200, cx + Math.cos(ae) * 200, cy + Math.sin(ae) * 200, { color: '#ffc21a', w: 9 });
    line([[cx, cy - 280], [cx, cy + 280]], { color: '#bfe8ff', w: 5, dash: [16, 12] }); txt('EIXO', cx + 70, cy - 260, { size: 44, color: '#bfe8ff', align: 'left' });
  });
};
// 14 — pião e bala
SH[14] = ({ u, d }) => {
  if (u < 3.3) { const s = show('science', { sub: [SETS.science.top] }); const poke = sm(1.0, 1.25, u) * (1 - sm(1.3, 1.9, u));
    s.topBody.rotation.set(Math.sin(u * 9) * .15 * poke, u * 25, Math.cos(u * 9) * .15 * poke); s.axis.rotation.copy(new THREE.Euler(s.topBody.rotation.x, 0, s.topBody.rotation.z));
    s.poker.position.set(lerp(2.5, .78, sm(.6, 1.05, u)) + sm(1.1, 1.6, u) * 1.5, 1.0, 0);
    const a = u * .5; cam('science', [20 + Math.sin(a) * 4.2, 2.2, Math.cos(a) * 4.2], [20, .9, 0], { fov: 38 });
    FR.ov.push(() => { label3d('EIXO', wp('science', [20.25, 2.45, 0]), { size: 50, color: '#bfe8ff', align: 'left' });
      if (u > 2.7) label3d('PIÃO', wp('science', [20, -.55, 0]), { size: 64, color: '#ffc21a', scale: backOut((u - 2.7) / .2) }); });
  } else { const s = show('science', { sub: [SETS.science.bullet] }); const q = (u - 3.3) / (d - 3.3);
    s.bul.position.set(lerp(-3.2, 3.2, q), 0, -.05); s.bul.rotation.x = u * 40;
    cam('science', [20 + lerp(-3.2, 3.2, q) - .3, .7, 12 + 2.4], [20 + lerp(-3.2, 3.2, q), 0, 12], { fov: 40 });
    FR.ov.push(() => { if (u > 3.55) label3d('BALA', wp('science', [20 + s.bul.position.x, .75, 12]), { size: 64, color: '#ffc21a', scale: backOut((u - 3.55) / .2) }); });
  }
  FR.grade = GR.sci;
};
// 15 — mais rotação, mais resistência
SH[15] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.top] }); const k = u / d, rpm = Math.round(lerp(500, 3000, ease(k)) / 100) * 100;
  s.topBody.rotation.set(0, u * lerp(10, 60, k) * 1, 0); s.axis.rotation.set(0, 0, 0);
  const hitT = (u * 1.4) % 1; s.poker.position.set(.78 + Math.abs(Math.sin(hitT * PI)) * 1.2, 1.0, 0);
  cam('science', [22.5, 1.6, 3.2], [20, .9, 0], { fov: 36 }); FR.grade = GR.sci;
  FR.ov.push(() => { const cx = W / 2, cy = 470; ov.save(); ov.lineCap = 'round'; ov.strokeStyle = 'rgba(255,255,255,.2)'; ov.lineWidth = 22; ov.beginPath(); ov.arc(cx, cy, 170, PI * .8, PI * 2.2); ov.stroke();
    ov.strokeStyle = '#ffc21a'; ov.shadowColor = '#ffc21a'; ov.shadowBlur = 16; ov.beginPath(); ov.arc(cx, cy, 170, PI * .8, PI * .8 + PI * 1.4 * ease(k)); ov.stroke(); ov.restore();
    txt(rpm.toLocaleString('pt-BR'), cx, cy - 10, { size: 92 }); txt('RPM', cx, cy + 70, { size: 44, color: '#bfe8ff' });
    const [x, y] = proj(wp('science', [21.0, 1.0, 0])); const L = 70 + ease(k) * 190, w = 6 + ease(k) * 16; arrow(x, y, x + L, y, { color: '#ff6a4a', w, glow: 12 });
    txt('RESISTÊNCIA', x + 30, y - 60, { size: 42, color: '#ff8a6a', align: 'left' }); });
};
// 16 — mão raio-X: a pedra segura o tremor
SH[16] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.xh, SETS.science.xstone, SETS.science.xspiral] });
  const calm = sm(2.9, 3.7, u), amp = (1 - calm) * (u < 1.4 ? 1 : .55);
  s.xh.rotation.set(tremor(u, .06 * amp, 1), tremor(u, .05 * amp, 2), tremor(u, .06 * amp, 3)); s.xh.curl(.3);
  const on = sm(1.4, 1.7, u); s.xstone.visible = s.xspiral.visible = on > 0; s.xstone.scale.setScalar(on); s.xstone.ball.rotation.y = u * 30; s.xspiral.set(on, u * 15);
  s.xstone.position.y = s.xspiral.position.y = .22 + s.xh.rotation.x * .3;
  cam('science', [40, 2.1, 1.6], [40, .1, -.05], { fov: 40 }); FR.grade = GR.sci; FR.bloom = .65;
  FR.ov.push(() => { const [x, y] = proj(wp('science', [40, .1, -.1]));
    for (let i = 0; i < 4; i++) { const ph = ((u * 1.6 + i / 4) % 1); const r = 120 + ph * 330; ov.save(); ov.globalAlpha = (1 - ph) * amp * .9; ov.strokeStyle = '#ff4a3a'; ov.lineWidth = 7; ov.beginPath();
      for (let k = 0; k <= 64; k++) { const a = k / 64 * PI * 2; const rr = r + Math.sin(a * 12 + u * 20) * 14 * amp; k ? ov.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .55) : ov.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .55); } ov.closePath(); ov.stroke(); ov.restore(); }
    txt('TREMOR', W / 2, 330, { size: 70, color: '#ff6a5a', a: 1 - calm * .6 });
    const bw = 520 * (1 - calm * .85); ov.fillStyle = 'rgba(255,255,255,.15)'; ov.fillRect(W / 2 - 260, 390, 520, 26); ov.fillStyle = '#ff4a3a'; ov.fillRect(W / 2 - 260, 390, bw, 26); });
};
// 17 — luva com giroscópio
SH[17] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.glove] }); s.glove.rotation.set(.5, u * 1.3, 0); s.disc.rotation.y = u * 40; s.gh.curl(.2);
  cam('science', [60, .6, 4.2], [60, 0, .3], { fov: 38 }); FR.grade = GR.sci; FR.bloom = .6;
  FR.ov.push(() => { const a = sm(.8, 1.1, u); if (!a) return; const [x, y] = proj(worldOf(s.disc).toArray());
    line([[x, y], [x + 120, y - 300], [x + 260, y - 300]], { color: '#ffc21a', w: 5, a, glow: 10 }); circle(x, y, 12, { fill: '#ffc21a', a });
    txt('GIROSCÓPIO', x + 270, y - 300, { size: 56, color: '#ffc21a', align: 'left', a, scale: backOut((u - .8) / .25) }); });
};
// 18 — um ano de treino (estações) + sino
SH[18] = ({ u, d }) => {
  const cuts = [0, 1.45, 3.35], c = cuts.filter(x => u >= x).length - 1, lu = u - cuts[c];
  const s = show('court', { fx: ['leaves', 'snow', 'petals'][c], fxAt: [0, 2.5, .5] });
  if (c === 1) scene.background = gradientBg.cacheW ||= gradientBg([[0, '#9fb4c8'], [1, '#e8eef2']]);
  put(davi(), 'court', [1.0, .12, .6], -.52);
  const onTip = c >= 1 && (c === 2 || lu > .5);
  pose(davi(), { ...SIT_CROSS, rsh: onTip ? [-2.3, 0, -.2] : [-1.0, 0, -.1], rel: onTip ? [-.6, 0, 0] : [-.9, 0, 0], lsh: [-.4, 0, .3], lel: [-1.2, 0, 0], head: [.25, 0, 0] });
  face(davi(), { eyes: 'squint', brows: 'angry', mouth: 'line' });
  const tip = worldOf(davi().rtip).add(new THREE.Vector3(0, onTip ? .06 : .02, 0)); placeStone(tip, u * 30, .8);
  put(monk(), 'court', [3.3, 0, -2.0], -.9); const hitPh = (u % 1); const sw = Math.exp(-hitPh * 4) * Math.sin(hitPh * 12);
  pose(monk(), { rsh: [-1.3 + Math.max(0, .6 - hitPh * 3), 0, -.3], rel: [-.5, 0, 0], lsh: [-.3, 0, .1] }); face(monk(), { eyes: 'squint' });
  s.bell.rotation.z = sw * .12;
  cam('court', [-.6, 1.55, 3.4], [1.6, 1.0, .2], { fov: 40 }); FR.grade = c === 1 ? mixGrade(GR.gold, GR.cold, .5) : GR.gold;
  if (lu < .08 && c > 0) FR.flash = .7 * (1 - lu / .08);
  FR.ov.push(() => { const [x, y] = proj(wp('court', [4, 2.4, -2.8])); for (let i = 0; i < 3; i++) { const ph = (hitPh + i * .18); if (ph > 1) continue;
    circle(x, y, 40 + ph * 260, { stroke: '#ffe6a0', w: 6, a: (1 - ph) * .7 }); } });
};
// 19 — metrônomo: ritmo organiza o movimento
SH[19] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.metro] }); s.pend.rotation.z = Math.sin(u * PI) * .45;
  const a = u * .25; cam('science', [80 + Math.sin(a) * 3.6, 1.6, Math.cos(a) * 3.6 + .5], [80, 1.1, 0], { fov: 40 }); FR.grade = GR.sci;
  FR.ov.push(() => { const k = sm(.6, 2.6, u), y0 = 420; const pts = []; for (let x = 60; x <= W - 60; x += 6) { const s1 = Math.sin(x * .09 + u * 3) * 60 * (1 + Math.sin(x * .031) * .8), s2 = Math.sin(x * .025 - u * PI * 2) * 70;
      pts.push([x, y0 + lerp(s1 + Math.sin(x * .21 + u * 9) * 25, s2, k)]); }
    line(pts, { color: k > .5 ? '#ffc21a' : '#ff4a3a', w: 9, glow: 14 }); txt(k > .5 ? 'MOVIMENTO ORGANIZADO' : 'MOVIMENTO SEM RITMO', W / 2, 270, { size: 52, color: k > .5 ? '#ffc21a' : '#ff6a5a' });
    if (u > 2.9) label3d('METRÔNOMO', wp('science', [80, -.3, .4]), { size: 60, color: '#bfe8ff', scale: backOut((u - 2.9) / .2) }); });
};
// 20 — o arremesso faz curva e quebra o bule
SH[20] = ({ u, d }) => {
  const hit = 2.6;
  if (u < 3.0) { const s = show('court', { broken: u > hit }); put(davi(), 'court', [2.6, 0, 1.8], -1.75);
    const thr = sm(1.2, 1.5, u); pose(davi(), { rsh: [lerp(-.3, -2.8, sm(.6, 1.2, u)) + thr * 2.2, 0, -.2], rel: [-.4, 0, 0], lsh: [-.6, 0, .4], spine: [0, thr * -.5, 0] }); face(davi(), { brows: 'angry', mouth: u > hit ? 'o' : 'line', eyes: u > hit ? 'big' : 'dot' });
    sitMonk([-1.2, 0, -.6], .9, { rsh: [-.4, 0, -.2], rel: [-1.0, 0, 0] });
    const A = v3(wp('court', [2.3, 1.7, 1.7])), C = v3(wp('court', [.4, 1.2, 3.0])), B = v3(wp('court', [-.75, .52, .2]));
    const q = clamp((u - 1.5) / (hit - 1.5)); const P = (t) => A.clone().multiplyScalar((1 - t) ** 2).add(C.clone().multiplyScalar(2 * t * (1 - t))).add(B.clone().multiplyScalar(t * t));
    if (u < 1.5) placeStone(worldOf(davi().rtip), u * 20, 0); else if (u < hit) placeStone(P(q), u * 40, .7);
    if (u > hit) { const tt = (u - hit); s.shards.forEach(m => { m.visible = true; m.position.set(B.x - SETS.court.position.x + m.v[0] * tt, Math.max(.03, B.y + m.v[1] * tt - 4.9 * tt * tt), B.z + m.v[2] * tt); m.rotation.set(m.w[0] * tt, m.w[1] * tt, 0); });
      s.tea.visible = true; s.tea.update(0, [B.x - SETS.court.position.x, Math.max(.1, .6 - tt * 2), .2]); s.tea.position.set(0, 0, 0); }
    cam('court', [1.5, 6.4, 7.8], [1.1, .6, 1.1], { fov: 46 });
    FR.ov.push(() => { if (u > 1.5) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; if (t > q) break; const p = P(t); pts.push(proj(p.toArray())); }
      if (pts.length > 1) line(pts, { color: '#ffc21a', w: 6, dash: [18, 14], glow: 10 }); }
      });
    if (u > hit && u < hit + .1) FR.flash = .5;
  } else { show('court', { broken: true }); sitMonk([-1.2, 0, -.6], .9, { rsh: [-1.2, 0, -.2], rel: [-1.4, 0, 0], head: [0, -.3, 0] });
    face(monk(), { eyes: 'dot', brows: 'oneup', mouth: 'line' });
    cam('court', [.35, 1.5, 1.45], [-1.2, 1.35, -.6], { fov: 36 }); }
  FR.grade = GR.gold;
};
// 21 — efeito Magnus (vista de cima)
SH[21] = ({ u, d }) => {
  const s = show('science', { sub: [SETS.science.ball] }); s.ball.rotation.set(PI / 2, u * 8, 0);
  cam('science', [100, .2, 4.4], [100, 0, 0], { fov: 40 }); FR.grade = GR.sci;
  FR.ov.push(() => { const [cx, cy] = proj(wp('science', [100, 0, 0]));
    for (let i = -4; i <= 4; i++) { if (!i) continue; const off = i * 70, pts = []; for (let y = -700; y <= 700; y += 20) { const bend = Math.exp(-(y * y) / 90000) * (i < 0 ? 1.0 : .45) * 90 * Math.sign(i) * (Math.abs(i) < 3 ? 1 : .4);
      pts.push([cx + off + bend, cy + y]); }
      const ph = ((u * .8) % 1); line(pts, { color: i < 0 ? '#ffc21a' : '#7fd8ff', w: 4, a: .75, dash: [40, 30] }); }
    arrow(cx - 280, cy - 300, cx - 280, cy - 460, { color: '#bfe8ff', w: 6 }); txt('AR', cx - 280, cy - 500, { size: 44, color: '#bfe8ff' });
    ov.save(); ov.strokeStyle = '#fff'; ov.lineWidth = 8; ov.beginPath(); ov.arc(cx, cy, 190, -2.4, 1.2); ov.stroke(); ov.restore(); arrow(cx + Math.cos(1.0) * 190, cy + Math.sin(1.0) * 190, cx + Math.cos(1.2) * 190, cy + Math.sin(1.2) * 190, { color: '#fff', w: 8 });
    const a = sm(1.2, 1.6, u); if (a) { arrow(cx, cy, cx + 260 * a, cy, { color: '#ff6a4a', w: 16, glow: 16 }); txt('CURVA', cx + 300, cy - 70, { size: 60, color: '#ff8a6a', a }); }
    if (u > 2.4) txt('EFEITO MAGNUS', W / 2, 330, { size: 70, color: '#ffc21a', scale: backOut((u - 2.4) / .2) }); });
};
// 22 — "Era mira."
SH[22] = ({ u, d }) => {
  show('court'); put(davi(), 'court', [1.55, 0, 1.35], -2.6); pose(davi(), { rsh: [-.9, 0, -.1], rel: [-1.1, 0, 0] }); face(davi(), { eyes: 'dot', brows: 'angry', mouth: u > 2.6 ? 'smile' : 'line' });
  const h = worldOf(davi().head); const k = ease(u / d); const hp = [h.x - SETS.court.position.x, h.y, h.z];
  const dir = new THREE.Vector3(Math.sin(-2.6), 0, Math.cos(-2.6));
  cam('court', [hp[0] + dir.x * lerp(3.4, 2.5, k) + .15, hp[1] + .05, hp[2] + dir.z * lerp(3.4, 2.5, k)], hp, { fov: 34 });
  FR.grade = GR.gold; FR.bloom = .6;
  FR.ov.push(() => { const a = sm(2.6, 2.9, u); if (!a) return; davi().face.eyes.forEach(E => { const [x, y] = proj(worldOf(E.pup).toArray()); circle(x, y, 26, { stroke: '#ffc21a', w: 5, a, glow: 18 });
    ov.save(); ov.globalAlpha = a; ov.strokeStyle = '#ffe08a'; ov.lineWidth = 4; ov.beginPath(); for (let i = 0; i < 60; i++) { const t = i / 60, ang = t * 9 + u * 8, r = 4 + t * 22; i ? ov.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r) : ov.moveTo(x, y); } ov.stroke(); ov.restore(); }); });
};
// 23 — ladrões pulam o muro (noite)
SH[23] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.bloom = .7; FR.dust = false;
  [CH.th1, CH.th2, CH.th3].forEach((th, i) => { const st = .3 + i * .55, q = clamp((u - st) / .6); const x = -2 + i * 2;
    const z = lerp(-3.45, -2.6, q), y = q <= 0 ? 3.75 : (q >= 1 ? 0 : lerp(3.75, 0, q) + Math.sin(q * PI) * .5);
    put(th, 'court', [x, y, z], 0); pose(th, q < 1 && q > 0 ? { lhip: [-.8, 0, 0], rhip: [-.3, 0, 0], lkn: [1.2, 0, 0], rkn: [.8, 0, 0], lsh: [-2.4, 0, .3], rsh: [-2.4, 0, -.3] } : (q >= 1 ? { hy: .7, lhip: [-1, 0, .2], rhip: [-.6, 0, -.2], lkn: [1.6, 0, 0], rkn: [1.1, 0, 0], spine: [.4, 0, 0], lsh: [-.4, 0, .5], rsh: [-.4, 0, -.5] } : { hy: .7, lhip: [-1.2, 0, .2], rhip: [-1.2, 0, -.2], lkn: [1.8, 0, 0], rkn: [1.8, 0, 0], spine: [.5, 0, 0] }));
    face(th, { brows: 'angry', eyes: 'dot' }); });
  const k = ease(u / d); cam('court', [lerp(-1, 1, k), 7.5, 5.5], [0, .8, -2.5], { fov: 42 });
};
// 24 — a pedra contorna a coluna
SH[24] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.bloom = .75; FR.dust = false;
  const hit = 3.3; const hurt = u > hit;
  put(CH.th1, 'court', [-2.85, 0, -2.25], .6); pose(CH.th1, hurt ? { lsh: [-2.6, 0, .4], lel: [-.4, 0, 0], rsh: [-.5, 0, -.3], spine: [-.15, 0, 0] } : { lsh: [-.8, 0, .2], lel: [-1.0, 0, 0], spine: [.15, -.3, 0], head: [0, .5, 0] });
  face(CH.th1, hurt ? { eyes: 'big', mouth: 'o', brows: 'up' } : { brows: 'angry' });
  put(davi(), 'court', [1.6, 0, 2.2], -2.4); const thr = sm(1.6, 1.9, u); pose(davi(), { rsh: [lerp(-2.6, -.3, thr), 0, -.2], rel: [-.3, 0, 0], lsh: [-.6, 0, .4], spine: [0, thr * -.4, 0] }); face(davi(), { brows: 'angry' });
  const A = v3(wp('court', [1.3, 1.7, 1.9])), C = v3(wp('court', [-3.4, 1.6, -.2])), B = worldOf(CH.th1.ltip);
  const q = clamp((u - 1.9) / (hit - 1.9)); const P = (t) => A.clone().multiplyScalar((1 - t) ** 2).add(C.clone().multiplyScalar(2 * t * (1 - t))).add(B.clone().multiplyScalar(t * t));
  if (u < 1.9) { placeStone(worldOf(davi().rtip), u * 30, .6); cam('court', [3.2, 2.3, 3.4], [-2.6, 1.2, -1.8], { fov: 38 }); }
  else if (!hurt) { davi().g.visible = false; const p = P(q); placeStone(p, u * 40, 1); const back = P(Math.max(0, q - .12)); const off = new THREE.Vector3(.6, .35, .9);
    camera.position.copy(back.clone().add(off)); camera.up.set(0, 1, 0); camera.lookAt(p); camera.fov = 44; camera.updateProjectionMatrix(); FR.focus = camera.position.distanceTo(p); }
  else { cam('court', [-5.0, 1.75, -.1], [-2.85, 1.45, -2.25], { fov: 40 }); stone.visible = true; stone.position.set(B.x + (u - hit) * .8, Math.max(.055, B.y - (u - hit) * 3), B.z + (u - hit)); }
  FR.ov.push(() => { if (hurt && u < hit + .35) { const [x, y] = proj(B.toArray()); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; line([[x + Math.cos(a) * 40, y + Math.sin(a) * 40], [x + Math.cos(a) * 110, y + Math.sin(a) * 110]], { color: '#ffe08a', w: 7, a: 1 - (u - hit) / .35 }); }
    } });
  if (hurt && u < hit + .08) FR.flash = .4;
};
// 25 — o segundo tropeça no primeiro
SH[25] = ({ u }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.dust = false;
  put(CH.th1, 'court', [1.0, 0, -1.25], PI / 2); pose(CH.th1, { hy: .25, lhip: [-1.5, 0, 0], rhip: [-1.4, 0, 0], spine: [-.3, 0, 0], lsh: [-1.8, 0, .3], lel: [-1, 0, 0] }); face(CH.th1, { eyes: 'closed', mouth: 'sad' });
  const tr = .55; const q = clamp((u - tr) / .5);
  put(CH.th2, 'court', [lerp(-2.0, 1.0, Math.min(u / tr, 1)) + q * .9, q > 0 ? Math.sin(q * PI) * .5 : 0, -1.25], PI / 2);
  if (q <= 0) { pose(CH.th2, walkPose(u, 1.6, .7)); face(CH.th2, { brows: 'angry' }); }
  else { pose(CH.th2, { lsh: [-2.8, 0, .4], rsh: [-2.8, 0, -.4], lhip: [-.5, 0, 0], rhip: [.6, 0, 0] }); CH.th2.g.rotation.x = 0; CH.th2.g.rotation.z = -q * 1.5; face(CH.th2, { eyes: 'big', mouth: 'o' }); }
  cam('court', [1.0, 1.8, 3.4], [1.1, .7, -1.25], { fov: 42 });
};
// 26 — o grandão agarra o pulso; mão firme pela primeira vez
SH[26] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.dust = false; FR.bloom = .8;
  if (u < 2.2) { put(CH.th3, 'court', [.6, 0, .2], .7); pose(CH.th3, { rsh: [-1.4, 0, .2], rel: [-.2, 0, 0], lsh: [-.4, 0, .3], spine: [.1, 0, 0] }); face(CH.th3, { brows: 'angry', eyes: 'dot' });
    put(davi(), 'court', [1.55, 0, 1.15], -2.4); pose(davi(), { rsh: [-1.4, 0, -.1], rel: [-.2, 0, 0], lsh: [-.4, 0, .3] }); face(davi(), { brows: 'angry' });
    placeStone(worldOf(davi().rtip).add(new THREE.Vector3(0, .05, 0)), u * 30, .7);
    const k = ease(u / 2.2); cam('court', [lerp(2.9, 2.6, k), .4, lerp(.1, .3, k)], [.9, 1.8, .55], { fov: 44 });
  } else { const q = (u - 2.2) / (d - 2.2);
    bigHand.visible = true; bigHand.position.set(...wp('court', [0, 1.1, 1.2])); bigHand.rotation.set(-.35, .3, 0); bigHand.curl(.35);
    grabHand.visible = true; grabHand.scale.setScalar(1.05); grabHand.position.set(...wp('court', [.62, 1.0, 1.95])); grabHand.rotation.set(PI * .95, -1.3, 0); grabHand.curl(1.2);
    scene.updateMatrixWorld(true); const p = palmPoint(bigHand, camera); placeStone(p, u * 18, 1, 2.6, 1.5);
    cam('court', [1.0 - q * .15, 3.1, 4.3 - q * .35], [0, 1.12, 1.0], { fov: 34, ap: .002 }); FR.grade = mixGrade(GR.night, GR.gold, .6); }
};
// 27 — a pedra para; o tremor volta
SH[27] = ({ u, d }) => {
  show('court', { night: true }); FR.dust = false;
  const stop = sm(0, 1.0, u), trem = sm(1.6, 2.0, u);
  bigHand.visible = true; bigHand.position.set(...wp('court', [0, 1.1, 1.2])); bigHand.rotation.set(-.35 + tremor(u, .06 * trem, 1), .3 + tremor(u, .05 * trem, 2), tremor(u, .07 * trem, 3)); bigHand.curl(.35);
  scene.updateMatrixWorld(true); const p = palmPoint(bigHand, camera);
  const spin = 18 * (2 + u * (1 - stop * .5)) * (1 - stop) + 40; placeStone(p, spin, 1 - stop, 2.6, 1.5);
  cam('court', [.85, 3.0, 4.0], [0, 1.12, 1.0], { fov: 34, ap: .002 }); FR.grade = mixGrade(GR.night, GR.cold, stop);
};
// 28 — "A pedra era só a rodinha da bicicleta."
SH[28] = ({ u, d }) => {
  show('court', { night: true }); FR.grade = GR.night; FR.bloom = .8; FR.dust = false;
  sitMonk([-1.2, 0, -.6], .9, { rsh: [-2.5, 0, -.2], rel: [-.6, 0, 0] }); face(monk(), { eyes: 'squint', mouth: 'smile', brows: 'neutral' });
  const tip = monkTip(); spiral.visible = true; spiral.position.copy(tip); spiral.scale.setScalar(1.3); spiral.set(sm(2.2, 2.6, u), u * 20);
  const k = ease(u / d); cam('court', [lerp(.75, .4, k), lerp(1.6, 1.6, k), lerp(2.0, 1.45, k)], [-1.15, 1.45, -.55], { fov: 36 });
};
// 29 — CTA: parte 2
SH[29] = ({ u, d }) => {
  show('paint', { sub: 'mtnNight' }); const k = ease(u / d); FR.grade = GR.night; FR.bloom = .7; FR.dust = false; FR.noAO = true;
  cam('paint', [0, lerp(7.2, 6.6, k), lerp(4, 10, k)], [0, lerp(10.2, 9.8, k), -22], { fov: 40, ap: .00005 });
  FR.ov.push(() => { const a = sm(.4, .7, u); if (a) txt('2.', W / 2, 330, { size: 240, color: '#ffe6a0', a, scale: backOut((u - .4) / .3), stroke: 14 }); });
  FR.black = sm(d - .7, d - .05, u);
};

// ---------------- linguagem de ação de anime (camada por cima dos planos) ----------------
const FPS = 30;
const frameNo = (t) => Math.floor(t * FPS);
// linhas de foco: cunhas finas convergindo para (cx, cy)
function focusLines(cx, cy, s, { color = 'rgba(255,255,255,', inner = .28, n = 90, seed = 1 } = {}) {
  if (s <= 0) return; const r = rng(seed * 997 + frameNo(FR.t)), R = Math.hypot(W, H);
  ov.save(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r() * .05, w = .004 + r() * .012, r0 = R * (inner + r() * .22) * (1.15 - s * .25);
    ov.fillStyle = color + (s * (.35 + r() * .55)) + ')'; ov.beginPath();
    ov.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ov.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); ov.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); ov.closePath(); ov.fill(); }
  ov.restore();
}
// linhas de velocidade paralelas (direção ang em radianos)
function speedStreaks(ang, s, { color = 'rgba(255,255,255,', n = 46, seed = 2 } = {}) {
  if (s <= 0) return; const r = rng(seed * 131 + frameNo(FR.t)); ov.save(); ov.translate(W / 2, H / 2); ov.rotate(ang);
  for (let i = 0; i < n; i++) { const y = (r() - .5) * H * 1.6, x = (r() - .5) * W * 1.6, L = 200 + r() * 700, th = 1.5 + r() * 5;
    ov.fillStyle = color + (s * (.25 + r() * .5)) + ')'; ov.fillRect(x - L / 2, y, L, th); }
  ov.restore();
}
// retícula de mangá (pontos maiores nas bordas)
function halftone(s, color = '20,10,10') {
  if (s <= 0) return; ov.save(); ov.fillStyle = `rgba(${color},${.55 * s})`;
  for (let y = 12; y < H; y += 26) for (let x = (y / 26 % 2) * 13 + 12; x < W; x += 26) { const d = Math.hypot((x - W / 2) / W, (y - H / 2) / H) * 2; const rr = Math.max(0, (d - .55)) * 22 * s; if (rr > .4) { ov.beginPath(); ov.arc(x, y, rr, 0, Math.PI * 2); ov.fill(); } }
  ov.restore();
}
// onomatopeia estilizada (inclinada, contorno duplo, degradê)
function onoma(text, x, y, t0, { size = 150, rot = -.12, c1 = '#fff27a', c2 = '#ff8a1e', dur = .55 } = {}) {
  const k = (FR.t - t0); if (k < 0 || k > dur) return; const pop = backOut(k / .12), fade = 1 - sm(dur - .15, dur, k);
  const jit = (rng(frameNo(FR.t))() - .5) * 8 * (1 - k / dur);
  ov.save(); ov.globalAlpha = fade; ov.translate(x + jit, y); ov.rotate(rot); ov.transform(1, 0, -.18, 1, 0, 0); ov.scale(pop, pop);
  ov.font = `900 ${size}px RC`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round';
  ov.strokeStyle = '#1a0c06'; ov.lineWidth = size * .2; ov.strokeText(text, 0, 0); ov.strokeStyle = '#ffffff'; ov.lineWidth = size * .09; ov.strokeText(text, 0, 0);
  const gr = ov.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, c1); gr.addColorStop(1, c2); ov.fillStyle = gr; ov.fillText(text, 0, 0);
  ov.restore();
}
// quadro de impacto: 1º quadro invertido, depois posterizado na cor dada
function impact(u, t0, col = [1, .85, .3], len = .1) { if (u >= t0 && u < t0 + len) { const f = Math.floor((u - t0) * FPS); FR.poster = 1; FR.pcol = col; FR.inv = f === 0 ? 1 : 0; } }
const decay = (u, t0, rate = 6) => u < t0 ? 0 : Math.exp(-(u - t0) * rate);
function zoomPunch(amount) { if (amount > 0) { camera.fov *= (1 - amount); camera.updateProjectionMatrix(); } }
const projS = (obj) => { const p = obj.getWorldPosition(new THREE.Vector3()); return proj(p.toArray()); };

const ANIME = {};
ANIME[1] = ({ u }) => { const T = 2.45; if (u < T) FR.shake = .006;
  impact(u, T); FR.shake = Math.max(FR.shake || 0, .035 * decay(u, T, 5)); zoomPunch(.14 * decay(u, T, 5));
  const s = u >= T ? .25 + .75 * decay(u, T, 3) : 0; FR.ov.unshift(() => { const [x, y] = proj(stone.position.toArray()); focusLines(x, y, s, { color: 'rgba(255,236,170,' }); }); };
ANIME[3] = ({ u }) => { const s = sm(.5, .9, u) * (u < 1.22 ? 1 : 0); FR.ov.unshift(() => speedStreaks(.38, s * .8));
  FR.shake = .09 * decay(u, 1.22, 7); };
ANIME[11] = ({ u }) => { if (u > .45 && u < 1.4) FR.ov.unshift(() => speedStreaks(-.35, .55 * sm(.45, .6, u)));
  if (u >= 1.4 && u < 2.6) { zoomPunch(.12 * decay(u, 1.4, 6)); FR.ov.unshift(() => focusLines(W / 2, H * .3, .7 * decay(u, 1.4, 2.5) + .15, { color: 'rgba(255,255,255,' })); }
  impact(u, 2.78, [1, .9, .5]); if (u > 2.78) { zoomPunch(.08 * decay(u, 2.78, 6)); FR.ov.unshift(() => focusLines(W / 2, H * .38, .5 * decay(u, 2.78, 3), { color: 'rgba(255,220,120,' })); } };
ANIME[12] = ({ u }) => { [.6, .95, 1.3].forEach((b, i) => FR.ov.push(() => onoma('TÓC', W * (.62 + i * .08), H * (.6 + i * .04), FR.t - u + b, { size: 70 - i * 10, rot: -.2 + i * .1, dur: .35 }))); };
ANIME[20] = ({ u }) => { const hit = 2.6;
  if (u > 1.5 && u < hit) FR.ov.unshift(() => speedStreaks(2.5, .5));
  impact(u, hit, [1, .35, .2]); FR.shake = .07 * decay(u, hit, 6);
  if (u >= hit && u < 3.0) FR.ov.unshift(() => { halftone(decay(u, hit, 3) * .9); focusLines(W * .3, H * .32, .8 * decay(u, hit, 3), { color: 'rgba(255,255,255,' }); });
  FR.ov.push(() => onoma('CRASH!', W * .45, H * .42, FR.t - u + hit, { size: 170, rot: -.15, c1: '#ffffff', c2: '#ffb347' }));
  if (u >= 3.0) { zoomPunch(.1 * decay(u, 3.0, 5)); FR.ov.unshift(() => focusLines(W / 2, H * .38, .35, { color: 'rgba(40,20,10,' })); } };
ANIME[22] = ({ u }) => { if (u > 2.6) { zoomPunch(.12 * decay(u, 2.6, 5)); impact(u, 2.6, [1, .85, .3], .07); FR.ov.unshift(() => focusLines(W / 2, H * .36, .3 + .5 * decay(u, 2.6, 3), { color: 'rgba(255,225,140,' })); } };
ANIME[23] = ({ u }) => { FR.ov.unshift(() => { const g = ov.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, H * .8); g.addColorStop(0, 'rgba(160,20,30,0)'); g.addColorStop(1, 'rgba(160,20,30,.38)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); focusLines(W / 2, H * .45, .18, { color: 'rgba(10,0,10,' }); }); };
ANIME[24] = ({ u }) => { const hit = 3.3;
  if (u > 1.9 && u < hit) FR.ov.unshift(() => { const [x, y] = proj(stone.position.toArray()); focusLines(x, y, .55, { color: 'rgba(255,240,200,', inner: .2 }); });
  impact(u, hit, [1, .8, .35]); FR.shake = .06 * decay(u, hit, 6);
  if (u >= hit) FR.ov.unshift(() => halftone(decay(u, hit, 3) * .8));
  FR.ov.push(() => onoma('TÓC!', W * .55, H * .3, FR.t - u + hit, { size: 160, rot: .1 })); };
ANIME[25] = ({ u }) => { const t0 = .8; FR.shake = .04 * decay(u, t0, 6); FR.ov.push(() => onoma('PLOFT!', W * .5, H * .3, FR.t - u + t0, { size: 140, rot: -.08, c1: '#ffffff', c2: '#9fd0ff' })); };
ANIME[26] = ({ u }) => {
  if (u < 2.2) FR.ov.unshift(() => { const g = ov.createRadialGradient(W / 2, H / 2, W * .25, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(150,10,20,0)'); g.addColorStop(1, 'rgba(150,10,20,.4)'); ov.fillStyle = g; ov.fillRect(0, 0, W, H); focusLines(W / 2, H * .25, .4, { color: 'rgba(20,0,0,' }); });
  impact(u, 2.2, [1, .85, .3]); zoomPunch(.12 * decay(u, 2.2, 4));
  if (u >= 2.2) FR.ov.unshift(() => { const [x, y] = proj(stone.position.toArray()); focusLines(x, y, .35 + .5 * decay(u, 2.2, 2), { color: 'rgba(255,225,140,', inner: .22 }); halftone(.35, '120,70,10'); });
  impact(u, 3.9, [1, .9, .45], .07); FR.shake = Math.max(FR.shake || 0, .02 * decay(u, 3.9, 6));
  FR.ov.push(() => onoma('VRRRM!', W * .5, H * .2, FR.t - u + 3.9, { size: 130, rot: -.1, dur: .7 })); };
ANIME[27] = ({ u }) => { const s = (1 - sm(0, 1.0, u)) * .5; if (s > 0) FR.ov.unshift(() => { const [x, y] = proj(stone.position.toArray()); focusLines(x, y, s, { color: 'rgba(255,225,140,' }); }); };
ANIME[28] = ({ u }) => { impact(u, 2.3, [1, .85, .35], .07); if (u > 2.3) { zoomPunch(.08 * decay(u, 2.3, 4)); FR.ov.unshift(() => focusLines(W * .5, H * .3, .45 * decay(u, 2.3, 1.5) + .1, { color: 'rgba(255,225,140,' })); } };

// ---------------- outras partes: substituem os planos e a camada de anime ----------------
if (PART !== 1) {
  for (const k in SH) delete SH[k]; for (const k in ANIME) delete ANIME[k];
  window.G = { THREE, PI, W, H, TL, FR, GR, SETS, CH, EXTRA, BBP, HANDS, SH, ANIME, scene, camera, ov, renderer,
    mesh, group, toon, basic, glowMat, walkPose, SIT_CROSS, makeStone, makeSpiral, makeParticles, clamp, lerp, ease, easeOut, easeIn, sm, backOut, tremor,
    canvasTex, glowTex, gradientBg, woodTex, tileTex, textTex, rng, cloth,
    makeHuman, pose, face, billboard, tint, makeHand2D, faceCam, palmPoint, paintedPlane, scrollTex, mountainLayers,
    mixGrade, newSet, show, wp, put, cam, L3, proj, worldOf, stone, spiral, placeStone, makeBigHand, SKIN,
    skyDay, skyCourt, skyGold, skyNight, skyGrey, sciBg, lights, plane, box, cyl, leafDisc, shadowTex, tree, flame,
    bigHand, gownHand, grabHand, txt, label3d, line, arrow, circle, T0, wordT, v3, davi, monk, sitMonk, monkTip,
    FPS, frameNo, focusLines, speedStreaks, halftone, onoma, impact, decay, zoomPunch, projS, bokehDots };
  await import(`./parts/parte${PART}.js`);
}

// ---------------- render ----------------
window.TOTAL = TL.total;
// PAINÉIS DE MANGÁ: um plano pode pedir FR.panels = [{ poly: [[x,y]...], at: tempo absoluto | null (ao vivo), cy, zoom, ox }]
// o quadro ao vivo e os painéis anteriores (renderizados no instante pedido e guardados) são montados numa página
const PCACHE = new Map(), glEl = document.getElementById('gl');
function snapFrame(dst) { const c = dst || document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(glEl, 0, 0, W, H); g.drawImage(ov.canvas, 0, 0); return c; }
function drawPanels(P, live) {
  const imgs = P.map(p => p.at == null ? live : (PCACHE.get(p.at.toFixed(3)) || (window.renderAt(p.at, true), PCACHE.set(p.at.toFixed(3), snapFrame()).get(p.at.toFixed(3)))));
  ov.clearRect(0, 0, W, H); ov.fillStyle = '#f2ece0'; ov.fillRect(0, 0, W, H);
  ov.save(); ov.globalAlpha = .08; ov.fillStyle = '#3a2a1a'; for (let y = 10; y < H; y += 18) for (let x = (y / 18 % 2) * 9; x < W; x += 18) { ov.beginPath(); ov.arc(x, y, 2.2, 0, PI * 2); ov.fill(); } ov.restore();
  P.forEach((p, k) => { const xs = p.poly.map(q => q[0]), ys = p.poly.map(q => q[1]); const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    const sw = W / (p.zoom ?? 1), shh = sw * bh / bw, sx = W / 2 - sw / 2 + (p.ox ?? 0), sy = H * (p.cy ?? .5) - shh / 2;
    ov.save(); ov.beginPath(); p.poly.forEach((q, i) => i ? ov.lineTo(...q) : ov.moveTo(...q)); ov.closePath(); ov.clip(); ov.drawImage(imgs[k], sx, sy, sw, shh, bx, by, bw, bh); ov.restore();
    ov.save(); ov.beginPath(); p.poly.forEach((q, i) => i ? ov.lineTo(...q) : ov.moveTo(...q)); ov.closePath(); ov.lineWidth = 12; ov.strokeStyle = '#120c08'; ov.lineJoin = 'miter'; ov.stroke(); ov.restore(); });
}
window.renderAt = (t, inner = false) => {
  resetFrame(); FR.t = t;
  let i = TL.shots.findIndex(s => t >= s.start && t < s.start + s.dur); if (i < 0) i = t < TL.shots[0].start ? 0 : TL.shots.length - 1;
  const sh = TL.shots[i]; const u = Math.max(0, t - sh.start);
  const post = () => { scene.updateMatrixWorld(true); for (const k in CH) billboard(CH[k], camera); HANDS.forEach(h => { if (h.visible) faceCam(h, camera); }); };
  SH[sh.id]({ u, d: sh.dur, t }); post();
  resetFrame(); FR.t = t; SH[sh.id]({ u, d: sh.dur, t }); post();
  if (ANIME[sh.id]) ANIME[sh.id]({ u, d: sh.dur, t });
  if (window.POSTFX) window.POSTFX({ u, d: sh.dur, t, id: sh.id });
  if (FR.shake) { const s = FR.shake; camera.position.x += Math.sin(t * 93) * s + Math.sin(t * 151) * s * .5; camera.position.y += Math.sin(t * 71) * s; camera.rotateZ(Math.sin(t * 57) * s * .6); camera.updateMatrixWorld(); }
  const tc = FR.grade === GR.night ? 0xb0bbe8 : FR.grade === GR.cold ? 0xe6eef6 : (FR.grade.tint ? 0xffffff : 0xffffff);
  for (const k in CH) tint(CH[k], CH[k].tintFix ?? tc); HANDS.forEach(h => h.mats.forEach(m => m.color.set(tc)));
  updBokeh(t);
  gtao.enabled = !FR.noAO;
  BBP.forEach(m => { if (!m.parent.visible) return; m.getWorldPosition(V); m.rotation.y = Math.atan2(camera.position.x - V.x, camera.position.z - V.z); });
  bokeh.uniforms.focus.value = FR.focus; bokeh.uniforms.aperture.value = FR.aperture; bokeh.uniforms.maxblur.value = FR.maxblur;
  bloom.strength = FR.bloom * .55;
  const g = FR.grade; Object.assign(grade.uniforms, {}); grade.uniforms.time.value = t; grade.uniforms.vig.value = g.vig; grade.uniforms.grain.value = g.grain;
  grade.uniforms.sat.value = g.sat; grade.uniforms.ca.value = g.ca; grade.uniforms.expo.value = g.expo; grade.uniforms.tint.value.set(...g.tint); grade.uniforms.inv.value = FR.inv || 0; grade.uniforms.poster.value = FR.poster || 0; grade.uniforms.pcol.value.set(...(FR.pcol || [1, .85, .3]));
  composer.render();
  ov.clearRect(0, 0, W, H);
  FR.ov.forEach(f => f());
  if (FR.grade === GR.gold || FR.grade === GR.warm) { const lg = ov.createRadialGradient(W * .05, H * .02, 0, W * .05, H * .02, W * .9); lg.addColorStop(0, 'rgba(255,150,60,.17)'); lg.addColorStop(1, 'rgba(255,150,60,0)'); ov.fillStyle = lg; ov.fillRect(0, 0, W, H);
    const lg2 = ov.createRadialGradient(W * 1.0, H * .1, 0, W, H * .1, W * .6); lg2.addColorStop(0, 'rgba(255,190,110,.1)'); lg2.addColorStop(1, 'rgba(255,190,110,0)'); ov.fillStyle = lg2; ov.fillRect(0, 0, W, H); }
  if (FR.flash > 0) { ov.fillStyle = `rgba(255,255,255,${FR.flash})`; ov.fillRect(0, 0, W, H); }
  if (FR.black > 0) { ov.fillStyle = `rgba(0,0,0,${FR.black})`; ov.fillRect(0, 0, W, H); }
  if (inner) return i;
  if (FR.panels && !window.NOPANEL) { const P = FR.panels.filter(p => p.at == null || p.at < t); const live = snapFrame(drawPanels.live ||= document.createElement('canvas')); drawPanels(P, live); }
  if (t >= TL.shots[0].start) drawCaption(t, i);
  return i;
};
window.READY = true;
// teste: folha de viradas (não usado no vídeo)
window.turn = (who, a, walk = 0) => {
  resetFrame(); FR.t = 0; show('court'); const H = CH[who]; put(H, 'court', [0, 0, 0], a);
  pose(H, walk ? walkPose(walk, .8, .45) : {}); face(H, { eyes: 'dot' }); cam('court', [0, 1.95, 2.6], [0, 1.85, 0], { fov: 36, ap: .0001 });
  for (let i = 0; i < 2; i++) { scene.updateMatrixWorld(true); billboard(H, camera); pose(H, walk ? walkPose(walk, .8, .45) : {}); }
  composer.render(); ov.clearRect(0, 0, W, H);
};
