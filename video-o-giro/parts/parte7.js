// O GIRO · Parte 7 — "Cinco Segundos". Reaproveita cenários, personagens e efeitos da Parte 6 (import dinâmico).
const G = window.G;
const { THREE, PI, W, H, FR, GR, SETS, CH, EXTRA, SH, scene, camera, ov, mesh, group, toon, basic, makeHuman, pose, face, put, show, cam, wp, proj, worldOf, clamp, lerp, ease, sm, backOut, txt, canvasTex, glowTex, cyl, box } = G;
const P6 = await import('./parte6.js');
for (const k in SH) delete SH[k];
const { setAct, daviAt, kaelAt, davi, kael, groundFix, contactShadow, layDown } = P6;
const TAU = PI * 2;

// =====================================================================
// WALLACE — o Ômega: estancieiro imponente de sobretudo preto-azulado com forro vermelho, luvas brancas, bigode, cabelo prata
// =====================================================================
CH.wallace = makeHuman({ skin: 0xe8c0a0, shirt: 0x1c2030, sleeve: 0x161a28, longSleeve: true, coat: 0x161a28, coatLining: 0x8a1018, vest: 0x161a28, belt: 0x8a1a1a, collar: 0x161a28,
  pants: 0x1a1a22, shoes: 0x0e0c0c, hair: 0xc8ccd0, hairStyle: 'slick', brow: 0x9a9ea4, mustache: 0xb8bcc0, gloves: 0xf4f2ee, nscar: 0x8a3a3a, scale: [1.18, 1.25, 1.18] });
CH.wallaceHood = makeHuman({ hood: 0x0e0e14, shirt: 0x0e0e14, sleeve: 0x0e0e14, longSleeve: true, coat: 0x0e0e14, coatLining: 0x5a0a10, pants: 0x0e0e14, shoes: 0x0e0e14, skin: 0x0e0e14, hair: 0x0e0e14, brow: 0x0e0e14, gloves: 0xf4f2ee, scale: [1.18, 1.25, 1.18] });
['wallace', 'wallaceHood'].forEach(k => scene.add(CH[k].g));
const wal = () => CH.wallace;
// bengala: haste preta e castão de bronze em espiral (segue a mão direita)
const CANE = (() => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(.018, .014, 1.05, 10), toon(0x0e0c0c), { pos: [0, -.5, 0], parent: g, ol: true, olt: .004 });
  mesh(new THREE.SphereGeometry(.045, 16, 12), toon(0xc8922e, { emissive: 0x3a2008, emissiveIntensity: .3 }), { pos: [0, .02, 0], parent: g, ol: true, olt: .004 }); mesh(new THREE.TorusGeometry(.035, .008, 6, 16), toon(0xe8c060), { rot: [PI / 2, 0, 0], pos: [0, -.03, 0], parent: g });
  cyl(.02, .02, .03, toon(0xc8922e), { pos: [0, -1.02, 0], parent: g }, 8); scene.add(g); EXTRA.push(g); return g; })();
function caneAt(Hm, tilt = .15) { scene.updateMatrixWorld(true); const h = worldOf(Hm.rtip); CANE.visible = true; CANE.position.copy(h).add(new THREE.Vector3(0, .02, .03)); CANE.rotation.set(0, 0, tilt); }
const NS = (o = {}) => { setAct('neve'); const s = show('neve', o); FR.grade = { ...GR.cold, sat: .95, vig: .6 }; FR.bloom = .7; return s; };

// ---- TESTE DO PERSONAGEM: o Wallace girando devagar (frente, 3/4, perfil, costas) na rua da vila, de baixo para cima ----
SH[1] = ({ u, d }) => {
  NS(); const ang = u / d * TAU; put(wal(), 'neve', [0, 0, -3], ang); pose(wal(), { hy: .97, rsh: [-.35, 0, -.12], rel: [-.2, 0, 0], lsh: [-.15, 0, .1], spine: [-.06, 0, 0], head: [-.08, 0, 0] }); face(wal(), { eyes: 'squint', brows: 'angry', mouth: 'line' });
  caneAt(wal(), .1); cam('neve', [.0, .55, 1.6], [0, 1.6, -3], { fov: 50 });
  FR.ov.push(() => txt('WALLACE · ÔMEGA', W / 2, H * .9, { size: 70, color: '#e8e0d0' }));
};
window.POSTFX = ({ u, d, id }) => { ['wallace', 'wallaceHood', 'davi', 'daviBeat', 'kaelFull'].forEach(k => groundFix(CH[k], false)); };
