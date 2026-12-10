// Cena 1 — Quarto do Davi (Zona Leste). Cenário 3D com textura pintada + Davi 2D como recorte.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

await document.fonts.load('800 64px RC');
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
document.body.prepend(renderer.domElement);

// ------------------------------------------------ utilidades
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
const mesh = (g, m, cast = true, recv = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = recv; return x; };
const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);
const rbox = (w, h, d, r, m) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const sph = (r, m) => mesh(new THREE.SphereGeometry(r, 24, 16), m);
function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 220 : 0},180,${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } };
const gradTex = (stops) => ctex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glowTex = ctex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

// ------------------------------------------------ cena
const S = new THREE.Scene();
S.background = new THREE.Color(0xd9cdb8);
S.fog = new THREE.Fog(0xe8dcc2, 11, 22);
const cam = new THREE.PerspectiveCamera(38, W / H, .05, 50);

// piso de taco (blocos alternados, como na referência)
const parquet = ctex(512, 512, (g) => {
  const cols = ['#a86f42', '#b27a4b', '#9e6539', '#b8814f', '#a46b3f'];
  const B = 128;
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    const vert = (bx + by) % 2 === 0;
    for (let k = 0; k < 4; k++) {
      g.fillStyle = cols[(bx * 3 + by * 5 + k) % cols.length];
      if (vert) g.fillRect(bx * B + k * 32, by * B, 32, B); else g.fillRect(bx * B, by * B + k * 32, B, 32);
      g.fillStyle = 'rgba(60,30,10,.45)';
      if (vert) g.fillRect(bx * B + k * 32, by * B, 2, B); else g.fillRect(bx * B, by * B + k * 32, B, 2);
    }
    g.strokeStyle = 'rgba(50,25,8,.6)'; g.lineWidth = 3; g.strokeRect(bx * B, by * B, B, B);
  }
  noise(g, 512, 512, 2500, .05);
}, [5, 5]);
const floor = mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: parquet, roughness: .55 }), false);
floor.rotation.x = -Math.PI / 2; S.add(floor);

// paredes azul-acinzentadas com rodapé
const wallTex = ctex(512, 512, (g) => { g.fillStyle = '#a9b9c6'; g.fillRect(0, 0, 512, 512); noise(g, 512, 512, 4000, .05); }, [3, 2]);
const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: .95 });
const back = mesh(new THREE.PlaneGeometry(12, 6), wallM, false); back.position.set(0, 3, -2.4); S.add(back);
const left = mesh(new THREE.PlaneGeometry(10, 6), wallM, false); left.rotation.y = Math.PI / 2; left.position.set(-2.6, 3, 1.5); S.add(left);
const right = mesh(new THREE.PlaneGeometry(10, 6), wallM, false); right.rotation.y = -Math.PI / 2; right.position.set(2.8, 3, 1.5); S.add(right);
[[0, -2.38, 12, 0], [-2.58, 1.5, 10, Math.PI / 2]].forEach(([x, z, w, r]) => { const b = box(w, .14, .03, std(0xeee8de)); b.position.set(x, .07, z); b.rotation.y = r; S.add(b); });

// janela: sol estourado + casas de bloco + caixas d'água
const view = ctex(512, 640, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#fff8e8'); gr.addColorStop(.5, '#ffeecf'); gr.addColorStop(1, '#f6d6a2'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  const cols = ['#d99a78', '#e4b393', '#efe2cf', '#cf8e6c', '#f0e6d6'];
  for (let i = 0; i < 6; i++) { const x = i * 92 - 10, h = 170 + (i * 53) % 110, y = 640 - h; g.fillStyle = cols[i % 5]; g.globalAlpha = .55; g.fillRect(x, y, 96, h); g.fillStyle = '#7fa6c4'; g.fillRect(x + 30, y - 26, 32, 26); g.globalAlpha = 1; }
});
const winX = .65, winY = 2.15, winW = 1.7, winH = 2.0;
const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: view, color: 0xffffff })); glass.position.set(winX, winY, -2.37); S.add(glass);
const frameM = std(0xf3efe6);
[[winX, winY + winH / 2, winW + .16, .1], [winX, winY - winH / 2, winW + .16, .1], [winX - winW / 2, winY, .1, winH], [winX + winW / 2, winY, .1, winH], [winX, winY, .06, winH]].forEach(([x, y, w, h]) => { const f = box(w, h, .1, frameM); f.position.set(x, y, -2.33); S.add(f); });
const sill = box(winW + .3, .06, .22, frameM); sill.position.set(winX, winY - winH / 2 - .06, -2.28); S.add(sill);
// cortinas (dobras verticais, translúcidas, acesas pela luz)
const curtT = ctex(256, 64, (g) => { for (let x = 0; x < 256; x++) { const v = .78 + .22 * Math.sin(x / 256 * Math.PI * 14); g.fillStyle = `rgb(${Math.round(240 * v)},${Math.round(226 * v)},${Math.round(196 * v)})`; g.fillRect(x, 0, 1, 64); } });
[[winX - winW / 2 - .22, .7], [winX + winW / 2 + .2, .55]].forEach(([x, w]) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.6), new THREE.MeshStandardMaterial({ map: curtT, emissive: 0xffe2b0, emissiveIntensity: .45, transparent: true, opacity: .96, side: THREE.DoubleSide })); c.position.set(x, 2.0, -2.25); c.castShadow = true; S.add(c); });
const rod = cyl(.02, .02, winW + 1.4, std(0x6b5a4a)); rod.rotation.z = Math.PI / 2; rod.position.set(winX, 3.32, -2.24); S.add(rod);

// cama encostada na parede da esquerda/fundo
const wood = std(0x8f5f3a);
const bed = new THREE.Group(); bed.position.set(-1.55, 0, -1.35); S.add(bed);
const bf = box(1.1, .36, 2.1, wood); bf.position.y = .18; bed.add(bf);
const mat = rbox(1.04, .22, 2.0, .06, std(0xf1ece2)); mat.position.y = .47; bed.add(mat);
const blT = ctex(256, 256, (g) => { g.fillStyle = '#9c2f27'; g.fillRect(0, 0, 256, 256); [['#d9b98d', 9], ['#6e1c18', 4], ['#e4cfa6', 3]].forEach(([c, w], j) => { g.fillStyle = c; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32 + 6 + j * 9, 256, w); }); noise(g, 256, 256, 800, .06); });
const blanket = rbox(1.12, .12, 1.35, .05, new THREE.MeshStandardMaterial({ map: blT, roughness: .95 })); blanket.position.set(0, .6, .35); blanket.rotation.x = .02; bed.add(blanket);
const pil = rbox(.78, .16, .42, .08, std(0xfbf8f2)); pil.position.set(0, .64, -.78); bed.add(pil);
const hb = box(1.14, 1.0, .08, wood); hb.position.set(0, .5, -1.05); bed.add(hb);

// criado-mudo + abajur
const ns = rbox(.5, .6, .44, .03, std(0xa77648)); ns.position.set(-.62, .3, -1.95); S.add(ns);
const lampB = cyl(.05, .11, .08, std(0x7a6a58)); lampB.position.set(-.62, .64, -2.0); S.add(lampB);
const lampS = cyl(.12, .2, .24, new THREE.MeshStandardMaterial({ color: 0xf6ead0, emissive: 0xffd9a0, emissiveIntensity: .25 })); lampS.position.set(-.62, .86, -2.0); S.add(lampS);

// escrivaninha + luminária + cadeira (à direita)
const desk = new THREE.Group(); desk.position.set(2.15, 0, -1.6); S.add(desk);
const top = box(1.2, .05, .6, std(0xc9965f)); top.position.y = .76; desk.add(top);
[[-.55, -.25], [.55, -.25], [-.55, .25], [.55, .25]].forEach(([x, z]) => { const l = box(.05, .76, .05, std(0xb98552)); l.position.set(x, .38, z); desk.add(l); });
const drawer = box(.45, .5, .55, std(0xc08c57)); drawer.position.set(.35, .5, 0); desk.add(drawer);
const arm1 = cyl(.012, .012, .42, std(0x333333)); arm1.position.set(-.35, 1.0, -.15); arm1.rotation.z = .3; desk.add(arm1);
const head1 = cyl(.03, .08, .1, std(0x333333)); head1.position.set(-.27, 1.2, -.15); head1.rotation.z = -1.1; desk.add(head1);
const cup = cyl(.04, .04, .1, std(0xc33d2d)); cup.position.set(.2, .84, -.1); desk.add(cup);
const chair = new THREE.Group(); chair.position.set(1.85, 0, -.95); chair.rotation.y = .5; S.add(chair);
const seat = box(.45, .04, .45, std(0xb57c48)); seat.position.y = .46; chair.add(seat);
[[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([x, z]) => { const l = box(.04, .46, .04, std(0x9c6a3d)); l.position.set(x, .23, z); chair.add(l); });
const bk = box(.45, .5, .04, std(0xb57c48)); bk.position.set(0, .72, -.21); chair.add(bk);

// quadro de cortiça com bilhetes + pôster
const cork = ctex(300, 220, (g) => { g.fillStyle = '#b98a55'; g.fillRect(0, 0, 300, 220); noise(g, 300, 220, 3000, .15);
  [['#f6e27a', 30, 30, 70, 60], ['#9fd4f0', 120, 20, 60, 70], ['#fbfbf6', 200, 40, 70, 90], ['#f4a6b8', 50, 120, 70, 60], ['#fbfbf6', 140, 120, 90, 70]].forEach(([c, x, y, w, h]) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 1; i < 4; i++) g.fillRect(x + 8, y + i * h / 4.5, w - 16, 2); g.fillStyle = '#d33'; g.beginPath(); g.arc(x + w / 2, y + 5, 4, 0, 7); g.fill(); });
  g.strokeStyle = '#6b4a2a'; g.lineWidth = 10; g.strokeRect(0, 0, 300, 220); });
const board = mesh(new THREE.PlaneGeometry(.95, .7), new THREE.MeshStandardMaterial({ map: cork }), false); board.rotation.y = -Math.PI / 2; board.position.set(2.78, 1.6, -1.0); S.add(board);
const poster = ctex(300, 420, (g) => { g.fillStyle = '#2b3550'; g.fillRect(0, 0, 300, 420); g.fillStyle = '#f2a64a'; g.fillRect(0, 280, 300, 140);
  g.fillStyle = '#141b2b'; for (let i = 0; i < 9; i++) g.fillRect(i * 34, 170 + (i * 41) % 90, 28, 260);
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 80); g.lineTo(80, 290); g.moveTo(150, 80); g.lineTo(220, 290); g.moveTo(150, 80); g.lineTo(150, 290); g.stroke();
  g.font = '800 34px RC'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('SÃO PAULO', 150, 400); });
const post = mesh(new THREE.PlaneGeometry(.62, .86), new THREE.MeshStandardMaterial({ map: poster }), false); post.rotation.y = Math.PI / 2; post.position.set(-2.58, 1.75, -.6); S.add(post);

// tapete + mochila amarela de entrega
const rugT = ctex(256, 160, (g) => { g.fillStyle = '#5c6f8f'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#c9d2e0'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 18 + 4, 256, 4); noise(g, 256, 160, 800, .08); });
const rug = mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(.1, .006, .1); S.add(rug);
const bag = rbox(.5, .52, .36, .08, std(0xf2c21b, { roughness: .6 })); bag.position.set(1.45, .26, .2); bag.rotation.y = -.5; S.add(bag);
const bagLid = rbox(.5, .06, .36, .03, std(0xd9a80f)); bagLid.position.set(1.45, .53, .2); bagLid.rotation.y = -.5; S.add(bagLid);

// despertador caindo no ar (câmera lenta)
const clock = new THREE.Group(); S.add(clock);
const face = ctex(256, 256, (g) => { g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 7;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.lineTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114); g.stroke(); }
  g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 58); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke(); });
const cb = cyl(.14, .14, .09, std(0xd23b2f, { roughness: .35 }), 32); cb.rotation.x = Math.PI / 2; clock.add(cb);
const cf = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), new THREE.MeshStandardMaterial({ map: face })); cf.position.z = .046; clock.add(cf);
[-1, 1].forEach(s => { const b = sph(.06, std(0xd8d8d8, { metalness: .6, roughness: .3 })); b.scale.y = .7; b.position.set(s * .1, .14, 0); clock.add(b); });
clock.position.set(.6, 1.56, .75); clock.rotation.set(.35, -.5, .6);

// Davi: recorte 2D (PNG com transparência) dentro do 3D, projetando sombra
const daviTex = new THREE.TextureLoader().load('assets/davi_susto.png'); daviTex.colorSpace = THREE.SRGBColorSpace;
const DH = 1.72, DW = DH * 720 / 1500;
const davi = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ map: daviTex, color: 0xfff1e2, transparent: true, alphaTest: .05, toneMapped: false }));
davi.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: daviTex, alphaTest: .5 });
davi.castShadow = true;
// a sola do PNG está em y≈1372/1500 → alinhar com o chão
davi.position.set(.02, DH / 2 - DH * (1 - 1372 / 1500) + .005, .55); S.add(davi);
const contact = new THREE.Mesh(new THREE.PlaneGeometry(.9, .28), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x2a1a10, transparent: true, opacity: .55, depthWrite: false }));
contact.rotation.x = -Math.PI / 2; contact.position.set(.05, .008, .58); S.add(contact);

// ------------------------------------------------ luz: contraluz quente da janela
S.add(new THREE.HemisphereLight(0xdfe7f2, 0x6b4c34, .85));
const sun = new THREE.DirectionalLight(0xffd29a, 4.2);
sun.position.set(winX + .6, 3.6, -6.5); sun.target.position.set(-.3, 0, 1.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 16 }); sun.shadow.bias = -.0006; sun.shadow.radius = 6;
S.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xbcd0ea, .7); fill.position.set(-1, 2.5, 5); S.add(fill);
const bounce = new THREE.PointLight(0xffc68a, 3.5, 5); bounce.position.set(.4, .5, -.4); S.add(bounce);
// raios de luz (planos aditivos saindo da janela)
const rayT = ctex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,210,.9)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.3, 'rgba(0,0,0,0)'); gx.addColorStop(.7, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
for (let i = 0; i < 5; i++) {
  const r = new THREE.Mesh(new THREE.PlaneGeometry(.35 + rnd() * .35, 3.6), new THREE.MeshBasicMaterial({ map: rayT, color: 0xffe0b0, transparent: true, opacity: .07 + rnd() * .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  r.position.set(winX - .6 + i * .32, 1.55, -1.3); r.rotation.set(-.62, .15 - i * .04, .12); S.add(r);
}
// poeira brilhando
const N = 260, dg = new THREE.BufferGeometry(), dp = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { dp[i * 3] = -1 + rnd() * 3.2; dp[i * 3 + 1] = .2 + rnd() * 2.8; dp[i * 3 + 2] = -2 + rnd() * 3.2; }
dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xfff0d0, size: .022, map: glowTex, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending }));
S.add(dust); const dBase = dp.slice();

// ------------------------------------------------ pós: desfoque, brilho, cor, vinheta, granulação
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(S, cam));
const bokeh = new BokehPass(S, cam, { focus: 3.2, aperture: .0045, maxblur: .012 }); composer.addPass(bokeh);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .38, .6, .86));
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv;
    float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec4 c=texture2D(tDiffuse,vUv);
      c.rgb = c.rgb*vec3(1.05,1.0,.94) + vec3(.012,.008,.022);      // realce quente, sombras levemente arroxeadas
      c.rgb = mix(vec3(dot(c.rgb,vec3(.299,.587,.114))), c.rgb, 1.02);
      vec2 d=vUv-.5; d.x*=.6; c.rgb*=clamp(1.-dot(d,d)*1.5,0.,1.);
      c.rgb += (r(vUv*vec2(1080.,1920.)+time*97.)-.5)*.055;
      gl_FragColor=vec4(c.rgb,1.);}`
});
composer.addPass(grade);

// ------------------------------------------------ quadro
window.renderFrame = (t) => {
  // câmera em aproximação lenta (push-in), como em todo plano da referência
  const k = Math.min(1, t / 3), e = k * k * (3 - 2 * k);
  cam.position.set(.3 - .08 * e, 1.12 - .04 * e, 4.75 - .45 * e); cam.lookAt(.12, .98, -.6);
  clock.position.y = 1.35 - t * .04; clock.rotation.z = .6 + t * .12; clock.rotation.x = .35 + t * .05;
  for (let i = 0; i < N; i++) { dp[i * 3] = dBase[i * 3] + Math.sin(t * .3 + i) * .05; dp[i * 3 + 1] = dBase[i * 3 + 1] + Math.sin(t * .2 + i * 2) * .04 + t * .01; }
  dg.attributes.position.needsUpdate = true;
  bokeh.uniforms.focus.value = cam.position.distanceTo(davi.position);
  grade.uniforms.time.value = t;
  if (window.RAW) renderer.render(S, cam); else composer.render();
  const cap = document.getElementById('cap'); const caps = [[0, .7, 'E SE CÊ'], [.7, 1.5, 'ACORDASSE'], [1.5, 2.4, 'E VISSE O MUNDO'], [2.4, 9, 'EM <b>CÂMERA LENTA?</b>']];
  cap.innerHTML = (caps.find(c => t >= c[0] && t < c[1]) || caps[3])[2];
  return true;
};
await new Promise(r => { const chk = () => daviTex.image ? r() : setTimeout(chk, 50); chk(); });
window.ready = true;
