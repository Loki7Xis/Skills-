// VEÍCULOS DETALHADOS (Roma): compacto redondinho, sedã, táxi branco com luminoso, utilitário e ônibus laranja.
// Cada modelo é montado de perfil (ExtrudeGeometry com chanfro): carroceria, vidros laterais/para-brisa/vigia escuros,
// colunas, linhas das portas, maçanetas, retrovisores, para-choques cromados, grade, faróis, piscas, lanternas,
// placas, pneus com aro e cubo, para-lamas, antena. Cores por vértice: a carroceria é branca (recebe a cor por instância).
// makeVehicleGeo(tipo) → geometria única (para InstancedMesh); makeVehicle(tipo, cor, placa) → Mesh com placas de verdade.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const SPEC = {
  compacto:   { L: 3.55, W: 1.62, H: 1.5, prof: [[-1.72, .26], [-1.8, .6], [-1.76, .92], [-1.5, 1.02], [-1.2, 1.1], [-1.0, 1.4], [-.6, 1.5], [.2, 1.52], [.55, 1.42], [.95, 1.05], [1.45, .95], [1.76, .78], [1.8, .45], [1.7, .26]], glass: [[-1.1, 1.08], [-.92, 1.36], [-.55, 1.44], [.18, 1.46], [.48, 1.38], [.86, 1.07]], pillars: [-.28], wheel: .31, wx: 1.18 },
  sedan:      { L: 4.5, W: 1.76, H: 1.46, prof: [[-2.2, .3], [-2.27, .62], [-2.22, .92], [-1.9, 1.0], [-1.35, 1.04], [-1.0, 1.36], [-.6, 1.44], [.4, 1.45], [.75, 1.36], [1.2, 1.02], [1.8, .94], [2.2, .8], [2.27, .5], [2.18, .3]], glass: [[-1.28, 1.06], [-.98, 1.32], [-.6, 1.39], [.38, 1.4], [.7, 1.32], [1.08, 1.04]], pillars: [-.2], wheel: .33, wx: 1.48 },
  taxi:       { L: 4.5, W: 1.76, H: 1.46, prof: null, glass: null, pillars: [-.2], wheel: .33, wx: 1.48, from: 'sedan', taxi: true },
  utilitario: { L: 4.3, W: 1.8, H: 1.95, prof: [[-2.12, .3], [-2.17, 1.0], [-2.15, 1.82], [-1.95, 1.94], [.9, 1.95], [1.2, 1.7], [1.6, 1.12], [2.08, .95], [2.17, .55], [2.08, .3]], glass: [[1.02, 1.88], [1.5, 1.2], [.95, 1.2], [.95, 1.82]], pillars: [], wheel: .34, wx: 1.4 },
  onibus:     { L: 11, W: 2.5, H: 3.1, prof: [[-5.5, .35], [-5.5, 3.0], [-5.3, 3.12], [5.3, 3.12], [5.5, 2.9], [5.5, .35]], glass: [[-5.2, 1.4], [-5.2, 2.7], [5.38, 2.7], [5.38, 1.4]], pillars: [-3.4, -1.3, .8, 2.9], wheel: .5, wx: 3.6, bus: true },
};
const col = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const prof = (pts, depth, bevel = .1, smooth = true) => { const s = new THREE.Shape(); s.moveTo(...pts[0]);
  if (smooth) s.splineThru(pts.slice(1).concat([pts[0]]).map(([x, y]) => new THREE.Vector2(x, y))); else pts.slice(1).forEach(([x, y]) => s.lineTo(x, y)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .8, bevelSegments: 3, curveSegments: 6, steps: 1 }); g.translate(0, 0, -depth / 2); return g; };
const bx = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
const cy = (r1, r2, h, x, y, z, rx = PI / 2, seg = 14) => { const g = new THREE.CylinderGeometry(r1, r2, h, seg); g.rotateX(rx); g.translate(x, y, z); return g; };

export function makeVehicleGeo(tipo) {
  const S0 = SPEC[tipo], S = S0.from ? { ...SPEC[S0.from], ...S0, prof: SPEC[S0.from].prof, glass: SPEC[S0.from].glass } : S0;
  const { L, W, prof: P, glass: GL, wheel: R, wx } = S, parts = [], body = [], half = (W - .2) / 2 + (S.bus ? .085 : .125), smooth = !S.bus;
  body.push(col(prof(P, W - .2, S.bus ? .08 : .12, smooth), 0xffffff));                        // carroceria (cor por instância)
  S.pillars.forEach(x => body.push(col(bx(.09, S.bus ? 1.3 : .36, W + .03, x, S.bus ? 2.05 : 1.24, 0), 0xffffff)));   // colunas
  parts.push(col(prof(GL.map(([x, y]) => [x + (x < 0 ? -.03 : .03), y + (y > 1.2 ? .025 : -.02)]), W - .06, .03, smooth), 0xc8ccd0));   // moldura cromada dos vidros
  parts.push(col(prof(GL, W, .03, smooth), 0x1c2a38));                                           // vidros (laterais, para-brisa, vigia)
  parts.push(col(prof(GL.map(([x, y]) => [x * .9, y + (y - 1.2) * .2]), W + .015, 0, smooth), 0x3a5068));   // reflexo do céu no vidro
  // linhas das portas e maçanetas (dos dois lados)
  [-1, 1].forEach(sd => { const z = sd * (half + .005);
    (S.bus ? [-4.6, 4.2] : [-.3, .55]).forEach(x => parts.push(col(bx(.012, S.bus ? 2.4 : .6, .02, x, S.bus ? 1.6 : .74, z), 0x4a4a4a)));
    // caixas de roda escuras, pisca lateral e tampa de combustível
    [-wx, wx].forEach(x => parts.push(col(cy(R * 1.18, R * 1.18, .02, x, R * 1.05, z - sd * .02), 0x101010)));
    if (!S.bus) { parts.push(col(bx(.08, .03, .02, wx - .45, .82, z), 0xf0a020)); if (sd < 0) parts.push(col(cy(.07, .07, .02, -wx + .25, .88, z), 0x9a9a9a)); }
    if (!S.bus) [-.15, .7].forEach(x => parts.push(col(bx(.16, .035, .04, x, .9, z + sd * .015), 0xc8c8c8)));
    // frisos e soleira
    parts.push(col(bx(L * .8, .035, .02, 0, .52, z), 0x9a9a9a));
    // retrovisores
    if (!S.bus) parts.push(col(bx(.12, .1, .16, GL[3][0] - .05, 1.08, sd * (half + .08)), 0x222222));
    // rodas: pneu, aro, cubo + para-lama escurecido
    [-wx, wx].forEach(x => { parts.push(col(cy(R, R, .24, x, R, sd * (half - .1)), 0x161616)); parts.push(col(cy(R * .62, R * .62, .03, x, R, sd * (half + .03)), 0xc8ccd0));
      parts.push(col(cy(R * .18, R * .18, .05, x, R, sd * (half + .05)), 0x6a6a6a)); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; parts.push(col(bx(.04, R * .5, .02, x + Math.sin(a) * R * .25, R + Math.cos(a) * R * .25, sd * (half + .045)), 0x9aa0a6)); } }); });
  // frente e traseira: para-choques, grade, faróis, piscas, lanternas, placas
  const fx = Math.max(...P.map(p => p[0])), rx = Math.min(...P.map(p => p[0]));
  parts.push(col(bx(.14, .18, W - .02, fx + .03, .42, 0), 0xb8bcc0)); parts.push(col(bx(.14, .18, W - .02, rx - .03, .42, 0), 0xb8bcc0));
  parts.push(col(bx(.04, .16, W * .45, fx + .02, .66, 0), 0x2a2a2a));
  [-1, 1].forEach(sd => { { const h = new THREE.CylinderGeometry(.11, .11, .05, 12); h.rotateZ(PI / 2); h.translate(fx + .02, .7, sd * (half - .28)); parts.push(col(h, 0xfff6d8)); } parts.push(col(bx(.04, .06, .14, fx + .02, .58, sd * (half - .14)), 0xf0a020));
    parts.push(col(bx(.05, .14, .26, rx - .02, .72, sd * (half - .2)), 0xc81e1e)); parts.push(col(bx(.05, .05, .26, rx - .02, .62, sd * (half - .2)), 0xf0a020)); });
  parts.push(col(bx(.03, .11, .52, fx + .1, .44, 0), 0xf4f4f4)); parts.push(col(bx(.03, .11, .52, rx - .1, .58, 0), 0xf4f4f4));
  parts.push(col(bx(.03, .11, .06, fx + .11, .44, -.23), 0x1a3aa8)); parts.push(col(bx(.03, .11, .06, rx - .11, .58, -.23), 0x1a3aa8));
  // antena, táxi (luminoso + faixa), ônibus (letreiro, portas, frisos)
  if (!S.bus) parts.push(col(cy(.008, .008, .5, rx + .5, Math.max(...P.map(p => p[1])) + .2, 0, 0, 4), 0x111111));
  if (S.taxi) { parts.push(col(bx(.5, .16, .22, -.1, 1.52, 0), 0xf4f4f0)); [-1, 1].forEach(sd => parts.push(col(bx(1.6, .05, .02, .2, .72, sd * (half + .012)), 0x2a6a4a))); }
  if (S.bus) { parts.push(col(bx(.05, .3, W * .8, fx + .01, 2.85, 0), 0x1a1a1a)); parts.push(col(bx(.06, .14, W * .6, fx + .02, 2.85, 0), 0xffb030));
    [-1, 1].forEach(sd => { parts.push(col(bx(L * .96, .08, .02, 0, 1.25, sd * (half + .005)), 0xf4f0e8)); parts.push(col(bx(.06, .5, .02, -2.4, 1.0, sd * (half + .006)), 0x1a1a1a)); });
    parts.push(col(bx(L * .9, .12, W * .8, 0, 3.18, 0), 0xd8d8d8)); }
  return { body: mergeGeometries(body), detail: mergeGeometries(parts) };
}

// placa italiana: faixa azul com "I" e estrelas, letras pretas
function plateTex(txt) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 56; const g = c.getContext('2d');
  g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, 256, 56); g.strokeStyle = '#1a1a1a'; g.lineWidth = 3; g.strokeRect(2, 2, 252, 52);
  [[0, 0], [228, 0]].forEach(([x], i) => { g.fillStyle = '#1a3aa8'; g.fillRect(x + 2, 2, 26, 52); g.fillStyle = '#f0d020'; if (!i) for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; g.fillRect(x + 14 + Math.cos(a) * 7, 16 + Math.sin(a) * 7, 2, 2); } g.fillStyle = '#fff'; g.font = '700 16px sans-serif'; g.textAlign = 'center'; if (!i) g.fillText('I', x + 15, 46); });
  g.fillStyle = '#111'; g.font = '700 34px monospace'; g.textAlign = 'center'; g.fillText(txt, 128, 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// placa Mercosul (Brasil): fundo branco, faixa azul com "BRASIL" e bandeirinha, letras pretas ABC1D23
export function plateTexBR(txt) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d');
  g.fillStyle = '#f8f8f6'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#1e3c9a'; g.fillRect(0, 0, 256, 18); g.fillStyle = '#fff'; g.font = '700 13px sans-serif'; g.textAlign = 'center'; g.fillText('BRASIL', 128, 14);
  g.fillStyle = '#2a9a3a'; g.fillRect(226, 3, 22, 12); g.fillStyle = '#f2d020'; g.beginPath(); g.moveTo(237, 4); g.lineTo(247, 9); g.lineTo(237, 14); g.lineTo(227, 9); g.fill(); g.fillStyle = '#1e3c9a'; g.beginPath(); g.arc(237, 9, 3, 0, 6.3); g.fill();
  g.fillStyle = '#e8e8e8'; g.fillRect(8, 4, 14, 10); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 77);
  g.fillStyle = '#111'; g.font = '700 44px monospace'; g.fillText(txt, 128, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const GEO = {};
export function makeVehicle(tipo, cor, placa = 'AB 123 CD', o = {}) {
  const geo = GEO[tipo] ||= makeVehicleGeo(tipo), grp = new THREE.Group();
  const body = new THREE.Mesh(geo.body, new THREE.MeshToonMaterial({ vertexColors: true, color: cor })); body.castShadow = true; body.receiveShadow = true;
  const det = new THREE.Mesh(geo.detail, new THREE.MeshToonMaterial({ vertexColors: true })); det.castShadow = true; grp.add(body, det);
  const S0 = SPEC[tipo], S = S0.from ? SPEC[S0.from] : S0, fx = Math.max(...S.prof.map(p => p[0])), rx = Math.min(...S.prof.map(p => p[0]));
  const pm = new THREE.MeshBasicMaterial({ map: o.br ? plateTexBR(placa) : plateTex(placa) });
  [[fx + .125, .44, PI / 2], [rx - .125, .58, -PI / 2]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.br ? .4 : .52, o.br ? .13 : .11), pm); m.position.set(x, y, 0); m.rotation.y = r; grp.add(m); });
  grp.userData.len = S.L; grp.userData.wid = S.W; return grp;
}
export const VEH_SPEC = SPEC;
