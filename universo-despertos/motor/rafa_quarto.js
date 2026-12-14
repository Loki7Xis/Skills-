// Quarto @menteoculta — cenário 3D cartoon com luz da janela realista + reflexo no piso.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { svg, VB, UNIT } from './rafa.mjs';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.32;
document.body.appendChild(renderer.domElement);
RectAreaLightUniformsLib.init();

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...o });
const S = new THREE.Scene(); S.background = new THREE.Color('#1a1d26');
const add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = o.cast !== false; me.receiveShadow = true; if (o.rot) me.rotation.set(...o.rot); (o.parent || S).add(me); return me; };
const rbox = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// ------------------------------------------------------------ dimensões
const X0 = -1.5, X1 = 1.5, ZB = -2.2, ZF = 3.8, HT = 2.7;
const WIN = { x0: -.95, x1: .2, y0: .85, y1: 2.2 };

// ------------------------------------------------------------ texturas
const wallT = ctex(512, 512, g => { g.fillStyle = '#BFC6CC'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(70,80,100,${rnd() * .04})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 30 + rnd() * 80, 0, 7); g.fill(); } grain(g, 512, 512, 6000, .05); }, [3, 2]);
const floorT = ctex(1024, 1024, g => {
  const pw = 128; for (let x = 0; x < 1024; x += pw) { let y = -rnd() * 600; while (y < 1024) { const L = 380 + rnd() * 420, v = rnd();
    g.fillStyle = `hsl(${26 + v * 6},${42 + v * 10}%,${36 + v * 10}%)`; g.fillRect(x, y, pw, L);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(60,30,12,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const gx = x + 8 + rnd() * (pw - 16); g.moveTo(gx, y); g.bezierCurveTo(gx + rnd() * 10 - 5, y + L * .3, gx + rnd() * 10 - 5, y + L * .6, gx + rnd() * 6 - 3, y + L); g.stroke(); }
    g.fillStyle = 'rgba(40,20,8,.55)'; g.fillRect(x, y, pw, 3); y += L; } g.fillStyle = 'rgba(40,20,8,.6)'; g.fillRect(x, 0, 3, 1024); }
  grain(g, 1024, 1024, 12000, .05); }, [2.4, 4.8]);
const skyT = ctex(1024, 1024, g => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#7fb0e0'); gr.addColorStop(.55, '#cfe1ef'); gr.addColorStop(.75, '#f7e2bd'); gr.addColorStop(1, '#f2d6a8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  const sg = g.createRadialGradient(220, 260, 10, 220, 260, 420); sg.addColorStop(0, 'rgba(255,250,235,1)'); sg.addColorStop(.25, 'rgba(255,236,200,.6)'); sg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = sg; g.fillRect(0, 0, 1024, 1024);
  const layer = (n, base, hmin, hmax, col, haze) => { let x = -20; while (x < 1044) { const w = 40 + rnd() * 90, h = hmin + rnd() * (hmax - hmin); g.fillStyle = col; g.fillRect(x, base - h, w, h + 400);
    g.fillStyle = `rgba(255,240,210,${haze})`; for (let yy = base - h + 10; yy < base - 10; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (rnd() > .45) g.fillRect(xx, yy, 6, 8); x += w + rnd() * 8; } };
  layer(0, 860, 120, 330, '#b9c3cf', .25); layer(0, 900, 80, 260, '#97a6b8', .3); layer(0, 960, 60, 200, '#738599', .35);
  g.fillStyle = '#4f6a4a'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(rnd() * 1024, 990 + rnd() * 30, 30 + rnd() * 40, 0, 7); g.fill(); }
});

// ------------------------------------------------------------ arquitetura
const wallM = mat('#ffffff', { map: wallT, roughness: .92 });
const ceilM = mat('#e9e5dc', { roughness: .95 });
const trimM = mat('#f3f1ec', { roughness: .6 });
const floorM = mat('#ffffff', { map: floorT, roughness: .42 });
add(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), floorM, 0, 0, (ZB + ZF) / 2, { rot: [-Math.PI / 2, 0, 0], cast: false });
add(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), ceilM, 0, HT, (ZB + ZF) / 2, { rot: [Math.PI / 2, 0, 0] });
add(box(.1, HT, ZF - ZB), wallM, X0 - .05, HT / 2, (ZB + ZF) / 2);
add(box(.1, HT, ZF - ZB), wallM, X1 + .05, HT / 2, (ZB + ZF) / 2);
const bw = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, .14), wallM, (x0 + x1) / 2, (y0 + y1) / 2, ZB - .07);
bw(X0, WIN.x0, 0, HT); bw(WIN.x1, X1, 0, HT); bw(WIN.x0, WIN.x1, 0, WIN.y0); bw(WIN.x0, WIN.x1, WIN.y1, HT);
// rodapé
add(box(X1 - X0, .09, .02), trimM, 0, .045, ZB + .01); add(box(.02, .09, ZF - ZB), trimM, X0 + .01, .045, (ZB + ZF) / 2); add(box(.02, .09, ZF - ZB), trimM, X1 - .01, .045, (ZB + ZF) / 2);
// janela: batente, travessas, peitoril
const wx = (WIN.x0 + WIN.x1) / 2, wy = (WIN.y0 + WIN.y1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
const frameM = mat('#f4f2ee', { roughness: .5 });
add(box(ww, .05, .16), frameM, wx, WIN.y0 + .025, ZB - .06); add(box(ww, .05, .16), frameM, wx, WIN.y1 - .025, ZB - .06);
add(box(.05, wh, .16), frameM, WIN.x0 + .025, wy, ZB - .06); add(box(.05, wh, .16), frameM, WIN.x1 - .025, wy, ZB - .06);
add(box(.035, wh, .05), frameM, wx, wy, ZB - .09); add(box(ww, .035, .05), frameM, wx, WIN.y0 + wh * .62, ZB - .09);
add(rbox(ww + .16, .04, .16, .01), frameM, wx, WIN.y0 - .01, ZB + .04);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ color: '#cfe3f5', transparent: true, opacity: .06, roughness: .05, depthWrite: false })); glass.position.set(wx, wy, ZB - .1); S.add(glass);
const out = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false, color: new THREE.Color(1.9, 1.85, 1.75) })); out.position.set(wx - .4, 2.0, -7.5); S.add(out);
// cortinas (tecido com dobras, translúcido quando contra a luz)
const curT = ctex(256, 64, g => { for (let x = 0; x < 256; x++) { const v = .82 + .18 * Math.sin(x / 256 * Math.PI * 12); g.fillStyle = `rgb(${Math.round(236 * v)},${Math.round(222 * v)},${Math.round(196 * v)})`; g.fillRect(x, 0, 1, 64); } });
const curM = mat('#ffffff', { map: curT, roughness: .95, emissive: new THREE.Color('#ffcf8f'), emissiveIntensity: .18, side: THREE.DoubleSide });
for (const [x, w] of [[WIN.x0 - .12, .34], [WIN.x1 + .12, .3]]) { const g = new THREE.PlaneGeometry(w, 2.3, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * Math.PI * 6) * .025); g.computeVertexNormals(); add(g, curM, x, 1.27, ZB + .1); }
add(new THREE.CylinderGeometry(.012, .012, ww + .7, 8), mat('#3a3a3a', { roughness: .4, metalness: .6 }), wx, 2.42, ZB + .1, { rot: [0, 0, Math.PI / 2] });
// plafon
add(new THREE.CylinderGeometry(.18, .2, .05, 32), mat('#f6f4ef', { emissive: '#fff5e6', emissiveIntensity: .05 }), .1, HT - .025, .2);
// interruptor e tomada
add(rbox(.07, .11, .015, .005), trimM, X1 - .005, 1.15, 1.6, { rot: [0, Math.PI / 2, 0] });
add(rbox(.07, .07, .015, .005), trimM, -.2, .3, ZB + .008);

// ------------------------------------------------------------ móveis e objetos
const wood = mat('#8a5a35', { roughness: .7 }), woodL = mat('#b68457', { roughness: .7 }), white = mat('#f0ede6', { roughness: .8 });
// cama (parede direita)
const bed = new THREE.Group(); S.add(bed);
add(rbox(.98, .26, 2.0, .03), wood, 1.0, .18, -1.2, { parent: bed });
add(rbox(.94, .2, 1.94, .08), mat('#eef0f3'), 1.0, .4, -1.2, { parent: bed });
add(rbox(1.0, .85, .06, .03), wood, 1.0, .5, ZB + .04, { parent: bed });
add(rbox(.6, .14, .34, .07), mat('#f7f5f0'), 1.0, .55, -1.95, { parent: bed });
const blT = ctex(256, 256, g => { g.fillStyle = '#d99a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c5832a'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, 256, 14); grain(g, 256, 256, 2000, .08); });
const blM = mat('#ffffff', { map: blT, roughness: .95 });
{ const g = new THREE.PlaneGeometry(1.02, 1.3, 30, 30); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .05 * Math.sin(x * 9 + y * 4) * Math.cos(y * 7) + .03 * Math.sin(y * 13)); } g.computeVertexNormals();
  const m = add(g, blM, 1.0, .52, -.85, { rot: [-Math.PI / 2, 0, .08] });
 }
add(rbox(.12, .02, .24, .01), mat('#1b1d22', { roughness: .3 }), .82, .515, -1.45, { rot: [0, .4, 0] });   // celular
// criado-mudo + abajur
add(rbox(.34, .5, .36, .02), woodL, .28, .25, ZB + .2);
add(rbox(.3, .02, .01, .005), wood, .28, .33, ZB + .385);
add(new THREE.CylinderGeometry(.06, .08, .05, 20), mat('#2c2f36'), .24, .525, ZB + .2);
add(new THREE.CylinderGeometry(.012, .012, .26, 8), mat('#2c2f36'), .24, .66, ZB + .2);
add(new THREE.CylinderGeometry(.08, .13, .16, 24, 1, true), mat('#f2e6cf', { side: THREE.DoubleSide, emissive: '#ffd9a0', emissiveIntensity: .25 }), .24, .82, ZB + .2);
add(new THREE.CylinderGeometry(.04, .035, .1, 16), mat('#c9452f'), .38, .55, ZB + .15);   // caneca
// prateleira + livros + planta
add(rbox(.9, .03, .22, .008), woodL, .78, 1.58, ZB + .11);
const bookC = ['#c9452f', '#2f5d8a', '#e0b341', '#3f7a5a', '#7a4e8a', '#e9e2d0', '#2a2c33', '#d0723a'];
let bx = .38; for (let i = 0; i < 11; i++) { const h = .17 + rnd() * .09, w = .025 + rnd() * .025; const b = add(box(w, h, .16), mat(bookC[i % 8], { roughness: .75 }), bx + w / 2, 1.595 + h / 2, ZB + .11); if (i === 10) b.rotation.z = -.25; bx += w + .003; }
add(new THREE.CylinderGeometry(.06, .05, .09, 16), mat('#b8643c'), 1.08, 1.64, ZB + .11);
for (let i = 0; i < 7; i++) { const l = add(new THREE.SphereGeometry(.05, 10, 8), mat('#4d8a4a', { roughness: .8 }), 1.08 + Math.cos(i) * .05, 1.72 + rnd() * .06, ZB + .11 + Math.sin(i) * .04); l.scale.set(1, 1.4, .6); l.rotation.z = (rnd() - .5); }
add(rbox(.1, .14, .09, .015), mat('#22252c', { roughness: .4 }), .93, 1.665, ZB + .11);
add(new THREE.CylinderGeometry(.03, .03, .005, 20), mat('#3a3d46'), .93, 1.68, ZB + .157, { rot: [Math.PI / 2, 0, 0] });
// pôsteres (arte original)
const posterA = ctex(300, 420, g => { const gr = g.createLinearGradient(0, 0, 0, 420); gr.addColorStop(0, '#f2a65a'); gr.addColorStop(.6, '#e0574a'); gr.addColorStop(1, '#3b2a55'); g.fillStyle = gr; g.fillRect(0, 0, 300, 420); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(150, 190, 70, 0, 7); g.fill(); g.fillStyle = '#2a1f3d'; for (let i = 0; i < 9; i++) { const h = 40 + rnd() * 110; g.fillRect(i * 34, 330 - h, 30, h + 100); } g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('ZONA LESTE', 150, 395); });
const posterB = ctex(300, 420, g => { g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, 300, 420); g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.beginPath(); g.arc(150, 180, 90, 0, 7); g.stroke(); g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(150, 110); g.lineTo(200, 250); g.lineTo(100, 250); g.closePath(); g.fill(); g.fillStyle = '#e8e3d8'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('VÁRZEA FC', 150, 340); g.font = '24px sans-serif'; g.fillText('DESDE 1987', 150, 380); });
const poster = (t, x, y, z, ry, w = .42) => { const m = add(new THREE.PlaneGeometry(w, w * 1.4), mat('#ffffff', { map: t, roughness: .6 }), x, y, z, { rot: [0, ry, 0], cast: false }); return m; };
poster(posterA, X1 - .012, 1.5, -1.0, -Math.PI / 2); poster(posterB, X1 - .012, 1.45, -.35, -Math.PI / 2, .36);
const calT = ctex(200, 260, g => { g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#c9452f'; g.fillRect(0, 0, 200, 50); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('JUNHO', 100, 36); g.fillStyle = '#555'; g.font = '16px sans-serif'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 22 + (i % 7) * 26, 80 + Math.floor(i / 7) * 34); });
poster(calT, -1.2, 1.35, ZB + .005, 0, .22);
// escrivaninha (parede esquerda) + ventilador + livros
add(rbox(.55, .04, 1.1, .01), woodL, X0 + .3, .75, -.85);
for (const z of [-1.35, -.35]) add(box(.04, .73, .5), woodL, X0 + .3 + .23, .365, z * 1 + (z < -1 ? .2 : -.2));
add(rbox(.32, .02, .24, .01), mat('#2b2e35', { roughness: .4 }), X0 + .3, .78, -1.05, { rot: [0, .3, 0] });
let by = .78; for (let i = 0; i < 4; i++) { const h = .04 + rnd() * .03; add(box(.22, h, .3), mat(bookC[(i + 3) % 8]), X0 + .28, by + h / 2, -.5, { rot: [0, rnd() * .3, 0] }); by += h; }
{ const fan = new THREE.Group(); fan.position.set(X0 + .3, .77, -1.45); S.add(fan); const fm = mat('#f1f1ef', { roughness: .4 });
  add(new THREE.CylinderGeometry(.11, .13, .04, 24), fm, 0, .02, 0, { parent: fan }); add(new THREE.CylinderGeometry(.015, .015, .3, 8), fm, 0, .18, 0, { parent: fan });
  const head = new THREE.Group(); head.position.set(0, .38, 0); head.rotation.y = .9; fan.add(head);
  add(new THREE.TorusGeometry(.17, .008, 8, 40), fm, 0, 0, .03, { parent: head }); add(new THREE.TorusGeometry(.17, .008, 8, 40), fm, 0, 0, -.03, { parent: head });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new THREE.CylinderGeometry(.003, .003, .34, 4), fm, 0, 0, .035, { parent: head, rot: [0, 0, a] }); }
  for (let i = 0; i < 3; i++) { const bl = add(new THREE.SphereGeometry(.07, 12, 8), mat('#5a8fc4', { transparent: true, opacity: .85, roughness: .3 }), Math.cos(i * 2.09) * .08, Math.sin(i * 2.09) * .08, 0, { parent: head }); bl.scale.set(1, .5, .12); bl.rotation.z = i * 2.09; }
  add(new THREE.CylinderGeometry(.05, .05, .1, 16), fm, 0, 0, -.07, { parent: head, rot: [Math.PI / 2, 0, 0] }); }
// cadeira com roupa
{ const c = new THREE.Group(); c.position.set(X0 + .75, 0, -.75); c.rotation.y = -1.2; S.add(c); const cm = mat('#30343c', { roughness: .6 });
  add(rbox(.42, .05, .42, .015), cm, 0, .46, 0, { parent: c }); add(rbox(.42, .45, .04, .015), cm, 0, .72, -.19, { parent: c });
  for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) add(new THREE.CylinderGeometry(.015, .015, .45, 8), cm, x, .225, z, { parent: c });
  add(rbox(.46, .2, .06, .03), mat('#3d6e5a', { roughness: .95 }), 0, .85, -.17, { parent: c, rot: [.15, 0, .05] }); }
// guarda-roupa (frente esquerda)
add(rbox(.58, 2.05, 1.2, .015), mat('#c9a77d', { roughness: .65 }), X0 + .3, 1.025, .9);
add(box(.005, 1.95, .005), mat('#7a5c3c'), X0 + .595, 1.03, .9);
for (const z of [.84, .96]) add(new THREE.CylinderGeometry(.008, .008, .16, 8), mat('#d8d8d8', { metalness: .8, roughness: .3 }), X0 + .61, 1.1, z);
// tapete redondo
const rugT = ctex(512, 512, g => { g.fillStyle = '#b85c3c'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); g.strokeStyle = '#e9c79a'; g.lineWidth = 14; for (const r of [200, 150]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } g.fillStyle = '#8f402a'; g.beginPath(); g.arc(256, 256, 80, 0, 7); g.fill(); grain(g, 512, 512, 9000, .12); });
add(new THREE.CircleGeometry(.85, 48), mat('#ffffff', { map: rugT, roughness: 1, transparent: true }), .2, .004, .25, { rot: [-Math.PI / 2, 0, 0], cast: false });
// mochila, tênis, bola
add(rbox(.32, .42, .18, .07), mat('#2f3f63', { roughness: .9 }), -.85, .21, -1.7, { rot: [-.1, .4, 0] });
add(rbox(.2, .14, .06, .03), mat('#253250', { roughness: .9 }), -.8, .14, -1.58, { rot: [-.1, .4, 0] });
for (const [x, z] of [[.62, -.05], [.75, .02]]) { add(rbox(.09, .07, .24, .03), mat('#e8e6e1', { roughness: .7 }), x, .045, z, { rot: [0, .5 + x, 0] }); add(rbox(.095, .02, .25, .008), mat('#c9452f'), x, .01, z, { rot: [0, .5 + x, 0] }); }
add(new THREE.SphereGeometry(.11, 24, 16), mat('#e9e9e9', { roughness: .6 }), X0 + .5, .11, -.35);

// ------------------------------------------------------------ luz
const SUN_C = new THREE.Color('#ffd49a');
const sun = new THREE.DirectionalLight(SUN_C, 4.2); sun.position.set(-2.4, 5.6, -9.5); sun.target.position.set(.3, 0, .6); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
S.add(new THREE.HemisphereLight('#b3c4e2', '#6a5442', 1.0));
const win = new THREE.RectAreaLight('#e2ecff', 9, ww, wh); win.position.set(wx, wy, ZB - .02); win.lookAt(wx, wy, 0); S.add(win);
const bounce = new THREE.PointLight('#ffbf80', 1.2, 0, 2); bounce.position.set(.6, 1.0, 1.4); S.add(bounce);
const bounce2 = new THREE.PointLight('#ffd7a8', .8, 0, 2); bounce2.position.set(.2, 2.4, .4); S.add(bounce2);

// feixe volumétrico (prisma da janela na direção do sol)
const sdir = new THREE.Vector3().subVectors(sun.target.position, sun.position).normalize();
{ const c = [[WIN.x0 + .05, WIN.y0 + .05], [WIN.x1 - .05, WIN.y0 + .05], [WIN.x1 - .05, WIN.y1 - .05], [WIN.x0 + .05, WIN.y1 - .05]], Lb = 3.6;
  const pos = [], al = []; const P = (x, y, k) => { const v = new THREE.Vector3(x, y, ZB - .05).addScaledVector(sdir, k * Lb); pos.push(v.x, v.y, v.z); al.push(k); };
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; P(a[0], a[1], 0); P(b[0], b[1], 0); P(b[0], b[1], 1); P(a[0], a[1], 0); P(b[0], b[1], 1); P(a[0], a[1], 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('al', new THREE.Float32BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#ffd9a6') } },
    vertexShader: 'attribute float al; varying float vA; void main(){ vA=al; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 c; varying float vA; void main(){ gl_FragColor=vec4(c*.055*pow(1.-vA,1.4),1.); }' });
  S.add(new THREE.Mesh(g, m)); }
// poeira dentro do feixe
const dust = (() => { const N = 260, pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) { const k = rnd() * .9, v = new THREE.Vector3(WIN.x0 + rnd() * ww, WIN.y0 + rnd() * wh, ZB).addScaledVector(sdir, k * 3.6); base.push([v.x, v.y, v.z, rnd() * 6]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sp = ctex(32, 32, g2 => { const r = g2.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,240,210,1)'); r.addColorStop(1, 'rgba(255,240,210,0)'); g2.fillStyle = r; g2.fillRect(0, 0, 32, 32); });
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .012, map: sp, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.4, 1.1) })); S.add(p);
  p.up2 = t => { base.forEach((q, i) => { pos[i * 3] = q[0] + Math.sin(t * .3 + q[3]) * .05; pos[i * 3 + 1] = q[1] + Math.sin(t * .2 + q[3] * 2) * .04; pos[i * 3 + 2] = q[2]; }); g.attributes.position.needsUpdate = true; }; return p; })();

// reflexo no piso: espelho borrado somado por cima da madeira
const reflShader = {
  name: 'ReflBlur', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, k: { value: .5 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; void main(){ vUv=textureMatrix*vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float k; varying vec4 vUv;
    void main(){ vec2 uv=vUv.xy/vUv.w; vec3 s=vec3(0.); float tot=0.;
      for(int i=-3;i<=3;i++) for(int j=-3;j<=3;j++){ float w=exp(-float(i*i+j*j)/6.); s+=texture2D(tDiffuse,uv+vec2(float(i)*.0016,float(j)*.0032)).rgb*w; tot+=w; }
      gl_FragColor=vec4(s/tot*k,1.); }` };
const refl = new Reflector(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), { textureWidth: 540, textureHeight: 960, shader: reflShader, clipBias: .003 });
refl.material.transparent = true; refl.material.blending = THREE.AdditiveBlending; refl.material.depthWrite = false;
refl.rotation.x = -Math.PI / 2; refl.position.set(0, .002, (ZB + ZF) / 2); S.add(refl);

// ------------------------------------------------------------ personagem (boneco 2D com contorno que reage à luz)
const PX = 1900, cw = Math.round(PX * VB.w / VB.h);
const can = document.createElement('canvas'); can.width = cw; can.height = PX; const cg = can.getContext('2d');
const ptex = new THREE.CanvasTexture(can); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
const pmat = new THREE.ShaderMaterial({ transparent: false, side: THREE.DoubleSide,
  uniforms: { map: { value: ptex }, uAmb: { value: new THREE.Color(.42, .44, .53) }, uFront: { value: new THREE.Color(.21, .16, .11) }, uRim: { value: SUN_C.clone().multiplyScalar(1.5) }, uRimAmb: { value: new THREE.Color(.55, .65, .9) }, uL: { value: new THREE.Vector2(-.55, .55) }, uTx: { value: new THREE.Vector2(1 / cw, 1 / PX) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; uniform vec3 uAmb,uFront,uRim,uRimAmb; uniform vec2 uL,uTx; varying vec2 vUv;
    float A(vec2 o){ return texture2D(map, vUv+o*uTx).a; }
    void main(){ vec4 c=texture2D(map,vUv); if(c.a<.5) discard;
      vec2 l=normalize(uL); float el=0.;
      for(int i=1;i<=4;i++){ el+= 1.-A(l*float(i)*2.5); } el/=4.;                         // borda virada para a luz
      float ea=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; ea+=1.-A(vec2(cos(a),sin(a))*3.); } ea/=8.;   // borda geral suave
      vec3 col=c.rgb*(uAmb+uFront) + uRim*smoothstep(.05,.75,el)*.75 + uRimAmb*smoothstep(.1,.8,ea)*.07;
      gl_FragColor=vec4(col,1.); }` });
const pw = VB.w * UNIT, ph = VB.h * UNIT;
const hero = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), pmat); hero.castShadow = true;
hero.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: ptex, alphaTest: .5 });
const HX = .25, HZ = .2; hero.position.set(HX + (VB.x + VB.w / 2) * UNIT, -(VB.y + VB.h / 2) * UNIT, HZ); S.add(hero);
const ao = new THREE.Mesh(new THREE.PlaneGeometry(.75, .3), new THREE.MeshBasicMaterial({ map: ctex(128, 64, g => { const r = g.createRadialGradient(64, 32, 2, 64, 32, 60); r.addColorStop(0, 'rgba(20,12,8,.55)'); r.addColorStop(1, 'rgba(20,12,8,0)'); g.setTransform(1, 0, 0, .5, 0, 16); g.fillStyle = r; g.fillRect(0, -32, 128, 128); }), transparent: true, depthWrite: false }));
ao.rotation.x = -Math.PI / 2; ao.position.set(HX, .006, HZ + .02); S.add(ao);
async function drawHero(o) {
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(o)); await img.decode();
  cg.clearRect(0, 0, cw, PX); cg.drawImage(img, 0, 0, cw, PX); ptex.needsUpdate = true;
}

// ------------------------------------------------------------ câmera e pós
const cam = new THREE.PerspectiveCamera(42, W / H, .05, 60);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(S, cam));
const bokeh = new BokehPass(S, cam, { focus: 2.5, aperture: .2, maxblur: .02 }); composer.addPass(bokeh);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .45, .55, .9));
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv; float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec4 c=texture2D(tDiffuse,vUv); float l=dot(c.rgb,vec3(.299,.587,.114));
      c.rgb += mix(vec3(.0,-.004,.02), vec3(.045,.018,-.03), smoothstep(.15,.85,l)); c.rgb = mix(c.rgb, c.rgb*vec3(1.06,.98,.88), .6);
      vec2 d=vUv-.5; d.x*=.6; c.rgb*=clamp(1.-dot(d,d)*.45,0.,1.); c.rgb += (r(vUv*vec2(1080.,1920.)+time)-.5)*.045; gl_FragColor=vec4(c.rgb,1.);}` });
composer.addPass(grade);

// planos de teste: 0 = geral, 1 = médio, 2 = close
const PLANOS = [
  { cam: [.28, 1.05, 3.45], look: [.12, 1.1, -1], fov: 42, o: { expr: 'neutro' } },
  { cam: [.3, 1.24, 2.3], look: [.2, 1.18, -1], fov: 38, o: { expr: 'preocupado', olhar: -.5, bracos: [[8, -6, 0], [22, -95, 0]], frente: [0, 1] } },
  { cam: [.27, 1.5, 1.75], look: [.24, 1.45, -1], fov: 36, o: { expr: 'surpreso' } },
];
window.renderFrame = async (T) => {
  const p = PLANOS[Math.min(PLANOS.length - 1, Math.floor(T))];
  cam.fov = p.fov; cam.updateProjectionMatrix(); cam.position.set(...p.cam); cam.lookAt(...p.look);
  await drawHero(p.o); dust.up2(T); bokeh.uniforms.aperture.value = [.04,.1,.2][Math.min(2,Math.floor(T))]; bokeh.uniforms.focus.value = cam.position.distanceTo(new THREE.Vector3(HX, 1.3, HZ)); grade.uniforms.time.value = T;
  composer.render(); return true;
};
window.ready = true;
