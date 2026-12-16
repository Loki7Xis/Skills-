// FIGURANTE: boneco genérico (paleta, cabelo e celular configuráveis) 2D de recorte (SVG gerado por código), no estilo de referência.
// Origem: chão, entre os pés. y negativo para cima. Altura total ≈ 1000 u.
// Luz principal vem de trás/esquerda (janela): sombra lateral do lado direito.

import { vista, FILTRO, longe, cabecaLado, cabecaCostas, pePerfil } from './vista.mjs';
export { pulso, vistaPara } from './vista.mjs';

export const VB = { x: -620, y: -1260, w: 1240, h: 1300 };

const BASE = {
  pele: '#DC8C4E', peleSh: '#B8693A', peleLn: '#8E4C26', peleLt: '#F4AE6E', unha: '#EBC2A0',
  cab: '#221A17', cabLn: '#120d0b', cabHi: '#55463e',
  cam: '#D7A645', camSh: '#B4862F', camLn: '#94692A', costura: '#9C7130', texto: '#4a3512',
  ber: '#363A4A', berSh: '#272a37', berLn: '#1a1c26',
  olho: '#231612', boca: '#4b1a24', lingua: '#e07a8d', sob: '#1d1411',
  curativo: '#F0D2AE', curLn: '#B98F66',
};
let COR = BASE, TUFOS = false;
const tufos = (cx, cy, costas) => { let f = ''; const A = costas ? [200, 228, 256, 284, 312, 340] : [196, 220, 246, 272, 298, 324, 346];
  for (const [i, g] of A.entries()) { const a = g * Math.PI / 180, b = a + .2, c = a - .2, R0 = 112, R1 = 146 + (i % 2) * 18; f += `M${(cx + Math.cos(c) * R0).toFixed(1)},${(cy - 40 + Math.sin(c) * R0).toFixed(1)} L${(cx + Math.cos(a + (i % 2 ? .12 : -.1)) * R1).toFixed(1)},${(cy - 40 + Math.sin(a) * R1).toFixed(1)} L${(cx + Math.cos(b) * R0).toFixed(1)},${(cy - 40 + Math.sin(b) * R0).toFixed(1)}Z `; }
  return `<path d="${f}" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="5" stroke-linejoin="round"/>`; };

const R = d => d * Math.PI / 180;
const n = v => +v.toFixed(1);
// direção a partir de ângulo: 0 = para baixo; positivo gira para fora do corpo (lado sd)
const dir = (a, sd) => [sd * Math.sin(R(a)), Math.cos(R(a))];
const mv = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];

function tubo(p0, p1, r0, r1) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `M${n(p0[0] + nx * r0)},${n(p0[1] + ny * r0)} L${n(p1[0] + nx * r1)},${n(p1[1] + ny * r1)} A${r1},${r1} 0 0 0 ${n(p1[0] - nx * r1)},${n(p1[1] - ny * r1)} L${n(p0[0] - nx * r0)},${n(p0[1] - ny * r0)} A${r0},${r0} 0 0 0 ${n(p0[0] + nx * r0)},${n(p0[1] + ny * r0)}Z`;
}
// faixa de sombra do lado direito do tubo (oposto à luz)
function sombraTubo(p0, p1, r0, r1) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L;
  if (nx < 0) { nx = -nx; ny = -ny; }
  return tubo([p0[0] + nx * r0 * .45, p0[1] + ny * r0 * .45], [p1[0] + nx * r1 * .45, p1[1] + ny * r1 * .45], r0 * .55, r1 * .55);
}

// ---------------- medidas (calibradas na referência: ~5,4 cabeças)
const HEAD = { cx: 0, cy: -880, r: 108 };
const OMBRO = { x: 94, y: -712 };
const BRACO = { a: 150, b: 148, r: 19 };
const QUADRIL = { x: 44, y: -300 };
const PERNA = { a: 150, b: 140, r: 22 };

// cabelo dos figurantes DE PERFIL (+x = frente), por tipo
function cabeloPerfil(cy, vd, o) {
  const Y = v => n(cy + v), tipo = o.cabelo || 'curto';
  const cap = (nuca) => `M94,${Y(-50)} Q66,${Y(-70)} 30,${Y(-62)} Q4,${Y(-52)} -6,${Y(-20)} L-10,${Y(12)} L-34,${Y(26)} Q-70,${Y(nuca)} -102,${Y(nuca - 14)} C-122,${Y(-20)} -118,${Y(-102)} -62,${Y(-128)} C-12,${Y(-148)} 60,${Y(-138)} 92,${Y(-98)} Q106,${Y(-76)} 94,${Y(-50)}Z`;
  if (tipo === 'grisalho') return `<path d="M-24,${Y(26)} Q-70,${Y(44)} -100,${Y(14)} C-114,${Y(-18)} -110,${Y(-46)} -96,${Y(-64)} Q-88,${Y(-40)} -84,${Y(-18)} Q-74,${Y(8)} -40,${Y(12)}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="5"/><path d="M-40,${Y(-88)} Q10,${Y(-108)} 60,${Y(-90)}" fill="none" stroke="${COR.peleLt}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;
  if (tipo === 'careca') return `<path d="M-60,${Y(-80)} Q-20,${Y(-102)} 30,${Y(-96)}" fill="none" stroke="${COR.peleLt}" stroke-width="10" stroke-linecap="round" opacity=".6"/>`;
  if (tipo === 'bone') return `<path d="M-108,${Y(-46)} C-112,${Y(-146)} 84,${Y(-160)} 104,${Y(-60)} L160,${Y(-54)} Q162,${Y(-42)} 100,${Y(-46)} L-108,${Y(-46)}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/><circle cx="-6" cy="${Y(-128)}" r="8" fill="${COR.cabLn}"/>`;
  if (tipo === 'crespo') { let b = ''; for (let i = 0; i <= 11; i++) { const a = (170 + i * 168 / 11) * Math.PI / 180; b += `<circle cx="${n(-10 + Math.cos(a) * 100)}" cy="${Y(-56 + Math.sin(a) * 96)}" r="${20 + (i % 3) * 3}"/>`; }
    const f = `<path d="${cap(40)}"/>${b}`; return `<g fill="${COR.cabLn}" stroke="${COR.cabLn}" stroke-width="9" stroke-linejoin="round">${f}</g><g fill="${COR.cab}">${f}</g>`; }
  let s = '';
  if (tipo === 'coque') s += `<circle cx="-34" cy="${Y(-156)}" r="42" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`;
  if (tipo === 'liso') s += `<path d="M-20,${Y(-10)} Q-40,${Y(80)} -60,${Y(150)} L-112,${Y(140)} Q-124,${Y(40)} -110,${Y(-20)}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="${cap(36)}" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/><path d="M-70,${Y(-104)} Q-20,${Y(-134)} 50,${Y(-118)}" fill="none" stroke="${COR.cabHi || COR.cabLn}" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
  return s;
}

// ---------------- expressões
const EXPR = {
  neutro: { sob: [0, 0], olho: 'ponto', boca: 'leve' },
  sorriso: { sob: [-3, 2], olho: 'ponto', boca: 'sorriso' },
  convencido: { sob: { L: [4, 2], R: [-10, -6] }, olho: 'ponto', boca: 'canto' },
  susto: { sob: [-14, -10], olho: 'grande', boca: 'O' },
  bocejo: { sob: [-4, 2], olho: 'fechado', boca: 'O' },
  dormindo: { sob: [2, 4], olho: 'fechado', boca: 'leve' },
  medo: { sob: [-12, 4], olho: 'grande', boca: 'reta' },
  focado: { sob: [8, -6], olho: 'ponto', boca: 'reta' },
  dor: { sob: { L: [10, -2], R: [-2, 10] }, olho: 'aperta', boca: 'dente' },
};
const BOCA = {
  leve: `<path d="M-15,0 Q0,7 15,-1" fill="none" stroke="${COR.sob}" stroke-width="5" stroke-linecap="round"/>`,
  sorriso: `<path d="M-22,-4 Q0,22 22,-4" fill="none" stroke="${COR.sob}" stroke-width="5.5" stroke-linecap="round"/>`,
  canto: `<path d="M-14,4 Q6,6 20,-8" fill="none" stroke="${COR.sob}" stroke-width="5.5" stroke-linecap="round"/>`,
  O: `<ellipse cx="0" cy="4" rx="13" ry="18" fill="${COR.boca}"/><ellipse cx="0" cy="14" rx="8" ry="6" fill="${COR.lingua}"/>`,
  reta: `<path d="M-12,2 L12,2" stroke="${COR.sob}" stroke-width="5.5" stroke-linecap="round"/>`,
  dente: `<path d="M-20,-2 Q0,8 20,-2 L18,8 Q0,16 -18,8Z" fill="#fff" stroke="${COR.sob}" stroke-width="4" stroke-linejoin="round"/>`,
};

// figurante: perfil/costas com cabelo genérico por tipo
let TIPO = 'curto', CALCA = false, SEM_SHORT = false, MAO_COR = null;
const PE = (an, d) => pePerfil(an, d, COR.pele, COR.peleLn);
const P_CAB = {
  get COR() { return COR; }, EXPR, HEAD,
  cabeloAtras: (cy, costas) => TIPO === 'coque' ? `<circle cx="${costas ? 0 : -50}" cy="${cy - 150}" r="40" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>` : '',
  cabeloLado: cy => TIPO === 'careca' ? '' : TIPO === 'bone' ? `<path d="M-104,${cy - 30} C-104,${cy - 130} 80,${cy - 140} 100,${cy - 40} L150,${cy - 34} Q150,${cy - 20} 96,${cy - 22} L-104,${cy - 22}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`
    : `<path d="M-60,${cy + 50} C-118,${cy + 20} -122,${cy - 70} -92,${cy - 112} C-60,${cy - 146} 30,${cy - 148} 76,${cy - 110} C94,${cy - 92} 100,${cy - 66} 98,${cy - 44} Q60,${cy - 62} 24,${cy - 52} Q-4,${cy - 40} -18,${cy - 10} Q-30,${cy + 20} -60,${cy + 50}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`,
  cabeloCostas: cy => TIPO === 'grisalho' ? `<path d="M-110,${cy + 10} C-114,${cy - 40} -104,${cy - 70} -90,${cy - 80} Q0,${cy - 50} 90,${cy - 80} C104,${cy - 70} 114,${cy - 40} 110,${cy + 10} Q60,${cy + 50} 0,${cy + 52} Q-60,${cy + 50} -110,${cy + 10}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="5"/>` : (TIPO === 'liso' ? `<path d="M-112,${cy - 20} Q-120,${cy + 90} -104,${cy + 150} L104,${cy + 150} Q120,${cy + 90} 112,${cy - 20}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>` : '') + (TIPO === 'crespo' ? (() => { let b = ''; for (let i = 0; i <= 13; i++) { const a = (165 + i * 210 / 13) * Math.PI / 180; b += `<circle cx="${n(Math.cos(a) * 104)}" cy="${n(cy - 56 + Math.sin(a) * 100)}" r="${21 + (i % 3) * 3}"/>`; }
    const f = `<path d="M-108,${cy + 30} C-120,${cy - 60} -96,${cy - 150} -40,${cy - 164} Q0,${cy - 176} 40,${cy - 164} C96,${cy - 150} 120,${cy - 60} 108,${cy + 30} Q60,${cy + 60} 0,${cy + 56} Q-60,${cy + 60} -108,${cy + 30}Z"/>${b}`;
    return `<g fill="${COR.cabLn}" stroke="${COR.cabLn}" stroke-width="9" stroke-linejoin="round">${f}</g><g fill="${COR.cab}">${f}</g>`; })() : TIPO === 'careca' ? '' : TIPO === 'bone' ? `<path d="M-108,${cy - 20} C-110,${cy - 140} 110,${cy - 140} 108,${cy - 20}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/><rect x="-30" y="${cy - 34}" width="60" height="14" rx="5" fill="${COR.cabLn}"/>`
    : `<path d="M-110,${cy + 30} C-120,${cy - 80} -70,${cy - 138} 0,${cy - 138} C70,${cy - 138} 120,${cy - 80} 110,${cy + 30} Q60,${cy + 56} 0,${cy + 58} Q-60,${cy + 56} -110,${cy + 30}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`),
};{ const c0 = P_CAB.cabeloCostas; P_CAB.cabeloCostas = cy => (TUFOS ? tufos(0, cy, true) : '') + c0(cy); }


function cabeca(o) {
  if (o.vista === 'costas') return cabecaCostas(o, P_CAB);
  const lado = o.vista === 'lado', vd = o.vista === 'tq' || lado ? (o.vd || 1) : 0;
  const { cx, cy, r } = HEAD, e = EXPR[o.expr] || EXPR.neutro, olhar = (o.olhar || 0) * 10 + vd * (lado ? 64 : 30);
  let s = `<g transform="rotate(${o.inclina || 0} ${cx} ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})">`;
  // orelhas
  for (const sd of [-1, 1]) if (sd !== vd && !lado) s += `<path d="M${cx + sd * (r - 6)},${cy - 10} a${18},${22} 0 0 ${sd > 0 ? 1 : 0} 0,44" fill="${sd > 0 ? COR.peleSh : COR.pele}" stroke="${COR.peleLn}" stroke-width="4"/>`;
  if (o.brinco) for (const sd of [-1, 1]) if (sd !== vd && !lado) s += `<circle cx="${cx + sd * (r - 2)}" cy="${cy + 40}" r="8" fill="${o.brinco}" stroke="#5a5040" stroke-width="2.5"/>`;
  // crânio: sombra lateral em meia-lua do lado direito
  s += `<clipPath id="cr"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COR.peleSh}"/>`;
  s += `<g clip-path="url(#cr)"><circle cx="${cx - 22}" cy="${cy - 6}" r="${r}" fill="${COR.pele}"/>`;
  s += `<ellipse cx="${cx - 40}" cy="${cy - 40}" rx="40" ry="28" fill="${COR.peleLt}" opacity=".35"/>`;
  s += `<path d="M${cx - 90},${cy - 40} Q${cx},${cy - 70} ${cx + 92},${cy - 40}" fill="none" stroke="${COR.peleSh}" stroke-width="12" opacity=".35"/></g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COR.peleLn}" stroke-width="4.5"/>`;
  if (lado) s += `<path d="M${cx + vd * (r - 6)},${cy + 6} Q${cx + vd * (r + 6)},${cy + 18} ${cx + vd * (r + 13)},${cy + 30} Q${cx + vd * (r + 15)},${cy + 38} ${cx + vd * (r + 1)},${cy + 40} L${cx + vd * (r - 8)},${cy + 40}" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="4.5" stroke-linejoin="round"/>`;
  if (lado) s += `<g transform="translate(${cx} 0) scale(${vd} 1)">${cabeloPerfil(cy, vd, o)}</g>`;
  else {
  const tipo = o.cabelo || 'curto';
  if (tipo === 'crespo') {
  // cabelo crespo arredondado: massa única com borda em ondas (bolinhas), contorno só por fora, um arco de brilho
  const dome = `M${cx - 106},${cy + 2} C${cx - 116},${cy - 70} ${cx - 92},${cy - 158} ${cx - 40},${cy - 176} Q${cx},${cy - 190} ${cx + 40},${cy - 176} C${cx + 92},${cy - 158} ${cx + 116},${cy - 70} ${cx + 106},${cy + 2}
    L${cx + 97},${cy + 2} C${cx + 94},${cy - 34} ${cx + 80},${cy - 58} ${cx + 48},${cy - 60} Q${cx + 26},${cy - 50} ${cx + 4},${cy - 62} Q${cx - 18},${cy - 50} ${cx - 40},${cy - 62} C${cx - 76},${cy - 60} ${cx - 94},${cy - 34} ${cx - 97},${cy + 2}Z`;
  const bolas = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + i * .84 / 12); bolas.push([cx + Math.cos(a) * 104, cy - 62 + Math.sin(a) * 118, 25 + (i % 3) * 3]); }
  const forma = `<path d="${dome}"/>` + bolas.map(([x, y, r]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}"/>`).join('');
  s += `<g fill="${COR.cabLn}" stroke="${COR.cabLn}" stroke-width="10" stroke-linejoin="round">${forma}</g><g fill="${COR.cab}">${forma}</g>`;
  for (const sd of [-1, 1]) s += `<path d="M${cx + sd * 100},${cy - 6} C${cx + sd * 102},${cy - 34} ${cx + sd * 96},${cy - 52} ${cx + sd * 84},${cy - 64}" fill="none" stroke="${COR.peleSh}" stroke-width="6" stroke-linecap="round" opacity=".45"/>`;
  s += `<path d="M${cx - 62},${cy - 150} Q${cx - 26},${cy - 174} ${cx + 18},${cy - 168}" fill="none" stroke="${COR.cabHi}" stroke-width="9" stroke-linecap="round" opacity=".9"/>`;
  for (const [x, y] of [[-70, -110], [-40, -132], [-8, -140], [26, -132], [58, -112], [-56, -82], [-20, -100], [16, -98], [50, -84]]) s += `<path d="M${cx + x - 7},${cy + y + 3} q7,-9 14,0" fill="none" stroke="${COR.cabHi}" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>`;
  } else if (tipo === 'curto' || tipo === 'coque' || tipo === 'liso') {
    if (tipo === 'coque') s += `<circle cx="${cx + 4}" cy="${cy - 166}" r="44" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`;
    if (tipo === 'liso') for (const sd of [-1, 1]) s += `<path d="M${cx + sd * 92},${cy - 20} C${cx + sd * 124},${cy + 40} ${cx + sd * 122},${cy + 110} ${cx + sd * 108},${cy + 150} L${cx + sd * 86},${cy + 140} C${cx + sd * 96},${cy + 90} ${cx + sd * 96},${cy + 30} ${cx + sd * 86},${cy}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`;
    s += `<path d="M${cx - 106},${cy + 4} C${cx - 116},${cy - 74} ${cx - 76},${cy - 132} ${cx},${cy - 134} C${cx + 76},${cy - 132} ${cx + 116},${cy - 74} ${cx + 106},${cy + 4} L${cx + 96},${cy + 2} C${cx + 92},${cy - 36} ${cx + 66},${cy - 62} ${cx + 20},${cy - 66} C${cx - 30},${cy - 68} ${cx - 76},${cy - 48} ${cx - 96},${cy + 6}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<path d="M${cx - 60},${cy - 108} Q${cx - 20},${cy - 128} ${cx + 26},${cy - 120}" fill="none" stroke="${COR.cabHi}" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
  } else if (tipo === 'grisalho') {
    for (const sd of [-1, 1]) s += `<path d="M${cx + sd * 98},${cy + 12} C${cx + sd * 114},${cy - 16} ${cx + sd * 114},${cy - 46} ${cx + sd * 98},${cy - 70} Q${cx + sd * 92},${cy - 46} ${cx + sd * 94},${cy - 18} Q${cx + sd * 94},${cy} ${cx + sd * 90},${cy + 12}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M${cx - 56},${cy - 90} Q${cx - 20},${cy - 104} ${cx + 30},${cy - 98}" fill="none" stroke="${COR.peleLt}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;
  } else if (tipo === 'bone') {
    s += `<path d="M${cx - 104},${cy - 30} C${cx - 104},${cy - 120} ${cx - 50},${cy - 140} ${cx},${cy - 140} C${cx + 50},${cy - 140} ${cx + 104},${cy - 120} ${cx + 104},${cy - 30}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/><path d="M${cx - 104},${cy - 34} Q${cx},${cy - 50} ${cx + 150},${cy - 30} Q${cx + 40},${cy - 10} ${cx - 104},${cy - 24}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/>`;
  } else { s += `<path d="M${cx - 60},${cy - 80} Q${cx - 20},${cy - 102} ${cx + 30},${cy - 96}" fill="none" stroke="${COR.peleLt}" stroke-width="10" stroke-linecap="round" opacity=".6"/>`; }
  }
  if (TUFOS) s = s.replace('<clipPath id="cr">', tufos(cx, cy, false) + '<clipPath id="cr">');
  if (lado) s += `<ellipse cx="${cx - vd * 42}" cy="${cy + 14}" rx="15" ry="21" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="4"/><path d="M${cx - vd * 46},${cy + 4} q${vd * 10},7 ${vd * 3},20" fill="none" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
  if (lado && o.brinco) s += `<circle cx="${cx - vd * 42}" cy="${cy + 40}" r="8" fill="${o.brinco}" stroke="#5a5040" stroke-width="2.5"/>`;
  // rosto
  const fx = lado ? cx + vd * 100 : cx + olhar - (vd ? 0 : 4), ey = cy + 10;
  for (const sd of [-1, 1]) {
    if (lado && sd === vd) continue;
    const lg = sd === vd, ex = fx + sd * (lg ? 20 : 26);
    if (lg || lado) s += `<g transform="translate(${ex} 0) scale(${lado ? .82 : .72} 1) translate(${-ex} 0)">`;
    const ol = o.pisca && sd === 1 ? 'fechado' : e.olho;
    if (ol === 'ponto') s += `<ellipse cx="${ex}" cy="${ey}" rx="9" ry="12.5" fill="${COR.olho}"/><circle cx="${ex + 3}" cy="${ey - 5}" r="2.8" fill="#fff" opacity=".9"/>`;
    else if (ol === 'grande') s += `<circle cx="${ex}" cy="${ey - 2}" r="21" fill="#fff" stroke="#6b5a52" stroke-width="4"/><circle cx="${ex + (lado ? vd * 8 : olhar * .3)}" cy="${ey}" r="7.5" fill="${COR.olho}"/>`;
    else if (ol === 'fechado') s += `<path d="M${ex - 11},${ey - 2} Q${ex},${ey + 9} ${ex + 11},${ey - 2}" fill="none" stroke="${COR.olho}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<path d="M${ex - 12},${ey - 6} L${ex + 10},${ey} L${ex - 12},${ey + 6}" transform="scale(${sd} 1) translate(${sd < 0 ? -2 * ex : 0} 0)" fill="none" stroke="${COR.olho}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (o.cilios && ol !== 'fechado') { const cxo = ex + (lado ? vd : sd) * 13; s += `<path d="M${cxo},${ey - 8} l${(lado ? vd : sd) * 9},-7 M${cxo - (lado ? vd : sd) * 4},${ey - 12} l${(lado ? vd : sd) * 6},-9" fill="none" stroke="${COR.olho}" stroke-width="4" stroke-linecap="round"/>`; }
    const b = Array.isArray(e.sob) ? e.sob : e.sob[sd < 0 ? 'L' : 'R'];
    const by = cy - 30, ix = fx + sd * 11, ox = fx + sd * 50;
    s += `<path d="M${ix},${by + b[0]} Q${(ix + ox) / 2},${by + (b[0] + b[1]) / 2 - 5} ${ox},${by + b[1]}" fill="none" stroke="${COR.sob}" stroke-width="13" stroke-linecap="round"/>`;
    if (lg || lado) s += '</g>';
  }
  if (!lado) s += `<path d="M${fx + 2},${cy + 24} q-8,9 2,13" fill="none" stroke="${COR.peleLn}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  s += `<g transform="translate(${lado ? cx + vd * 80 : fx + 2} ${cy + 58})${lado ? ` scale(${vd * .6} 1)` : ''}">${BOCA[o.boca || e.boca]}</g>`;
  if (o.rugas) {
    const rx = lado ? cx + vd * 60 : fx;
    for (const k of [0, 1]) s += `<path d="M${rx - (lado ? 26 : 40)},${cy - 58 - k * 12} Q${rx},${cy - 64 - k * 12} ${rx + (lado ? 26 : 40)},${cy - 58 - k * 12}" fill="none" stroke="${COR.peleLn}" stroke-width="3" opacity=".45"/>`;
    for (const sd of [-1, 1]) if (!(lado && sd === vd)) s += `<path d="M${fx + sd * (lado ? 0 : 26) - (lado ? vd * 26 : 0) - 10},${cy + 26} q10,6 20,0" fill="none" stroke="${COR.peleLn}" stroke-width="3" opacity=".5"/>`;
  }
  if (o.bigode) {
    if (lado) s += `<path d="M${cx + vd * 92},${cy + 42} q${-vd * 18},2 ${-vd * 26},14 q${vd * 14},2 ${vd * 28},-6Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="3"/>`;
    else s += `<path d="M${fx + 2},${cy + 40} C${fx - 14},${cy + 34} ${fx - 34},${cy + 40} ${fx - 38},${cy + 54} C${fx - 24},${cy + 52} ${fx - 10},${cy + 52} ${fx + 2},${cy + 48} C${fx + 14},${cy + 52} ${fx + 28},${cy + 52} ${fx + 42},${cy + 54} C${fx + 38},${cy + 40} ${fx + 18},${cy + 34} ${fx + 2},${cy + 40}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="3"/>`;
  }
  return s + '</g>';
}

// mão em luva: palma, polegar, dedos separados, unhas claras nas pontas
function mao(p, ang, sd, aberta) {
  let s = `<g transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(ang)}) scale(${sd} 1)">`;
  const fill = `fill="${MAO_COR || COR.pele}" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linejoin="round"`;
  if (aberta) {
    s += `<path d="M-20,30 C-38,38 -44,58 -38,70 C-32,78 -22,72 -20,62 Z" ${fill}/>`;
    for (const [x, l] of [[-14, 62], [-3, 72], [8, 70], [18, 58]]) s += `<path d="${tubo([x, 40], [x + (x - 2) * .15, 40 + l], 6.5, 6)}" ${fill}/><ellipse cx="${n(x + (x - 2) * .15)}" cy="${40 + l - 1}" rx="3.6" ry="4.5" fill="${COR.unha}"/>`;
    s += `<path d="M-22,0 C-24,20 -24,40 -20,52 L24,52 C26,38 24,18 20,0Z" ${fill}/>`;
  } else {
    s += `<path d="M-18,22 C-34,30 -36,52 -28,60 C-22,66 -14,60 -14,50 Z" ${fill}/>`;
    s += `<path d="M-21,0 C-24,26 -24,56 -18,78 C-12,94 8,96 16,88 C24,78 24,52 22,26 C21,14 20,6 19,0Z" ${fill}/>`;
    s += `<path d="M-6,92 q1,-13 0,-24 M5,93 q1,-14 0,-26 M14,87 q1,-12 0,-22" fill="none" stroke="${COR.peleLn}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    s += `<path d="M14,8 C20,36 20,62 12,84" fill="none" stroke="${COR.peleSh}" stroke-width="8" stroke-linecap="round" opacity=".45"/>`;
  }
  return s + '</g>';
}

function braco(o, sd, pose, V) {
  const [a1, a2] = pose, sh = [V.ombroX(sd), OMBRO.y], sc = sd; sd = V.sg(sd);
  const d1 = dir(a1, sd), el = mv(sh, d1, BRACO.a), d2 = dir(a1 + a2, sd), wr = mv(el, d2, BRACO.b);
  const ang = Math.atan2(-d2[0], d2[1]) * 180 / Math.PI;
  const t1 = tubo(sh, el, BRACO.r, BRACO.r), t2 = tubo(el, wr, BRACO.r, BRACO.r * .95);
  const braco = o.traje ? `<path d="${t1} ${t2}" fill="${COR.camLn}" stroke="${COR.camLn}" stroke-width="7"/><path d="${t1} ${t2}" fill="${COR.cam}"/><path d="${sombraTubo(sh, el, BRACO.r, BRACO.r)} ${sombraTubo(el, wr, BRACO.r, BRACO.r)}" fill="${COR.camSh}" opacity=".6"/><path d="${tubo(mv(el, d2, BRACO.b * .86), mv(el, d2, BRACO.b * .97), BRACO.r + 1, BRACO.r)}" fill="${o.traje === 'terno' ? '#f2f2ee' : COR.camSh}"/>` + mao(wr, ang, sd, o.maos && o.maos[sc < 0 ? 0 : 1]) + (o.celular && sc > 0 ? '' : '') : `<path d="${t1} ${t2}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${t1} ${t2}" fill="${COR.pele}"/><path d="${sombraTubo(sh, el, BRACO.r, BRACO.r)} ${sombraTubo(el, wr, BRACO.r, BRACO.r)}" fill="${COR.peleSh}" opacity=".5"/>` + mao(wr, ang, sd, o.maos && o.maos[sc < 0 ? 0 : 1]) + (o.celular && sc > 0 ? `<g transform="translate(${n(wr[0])} ${n(wr[1])}) rotate(${n(ang + 180)})"><rect x="-30" y="-118" width="60" height="112" rx="12" fill="#1d1e24" stroke="#0b0b0e" stroke-width="4"/><circle cx="-12" cy="-100" r="8" fill="#3a3d48" stroke="#555" stroke-width="2"/><circle cx="12" cy="-100" r="4" fill="#ffe9a8"/></g>` : '');
  // manga: calota arredondada que gira com o braço
  const rot = -sd * a1;
  const manga = `<g transform="translate(${sh[0]} ${sh[1]}) rotate(${n(rot)}) scale(${sd} 1)">
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 38,50 36,64 Q34,76 20,77 Q-6,80 -24,76 Q-34,72 -33,58 Q-38,10 -34,-30Z" fill="${sh[0] > 0 ? COR.camSh : COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 38,50 36,64 Q34,76 20,77 Q-6,80 -24,76 Q-34,72 -33,58 Q-38,10 -34,-30Z" fill="url(#trama)"/>
    <path d="M-31,63 Q2,68 35,62" stroke="${COR.costura}" stroke-width="4" opacity=".7"/>
    <path d="M-12,-26 C-26,-6 -26,28 -12,50" fill="none" stroke="${COR.costura}" stroke-width="6" stroke-linecap="round"/></g>`;
  return { braco, manga };
}

function perna(sd, pose, V) {
  const [a1, a2] = pose, hp = [V.quadrilX(sd), QUADRIL.y]; sd = V.sg(sd);
  const d1 = dir(a1, sd), kn = V.chao && V.t !== 'lado' ? [hp[0] + sd * 30, hp[1] + 16] : V.agacha && V.t !== 'lado' ? [hp[0] + sd * 34, hp[1] + 26] : V.sentado && V.t !== 'lado' ? [hp[0] + sd * 16, hp[1] + 42] : mv(hp, d1, PERNA.a * (1 - .5 * Math.min(1, pose[2] || 0))), d2 = dir(a1 - a2, sd), an = V.chao && V.t !== 'lado' ? [kn[0] + sd * 10, kn[1] + 26] : mv(kn, d2, PERNA.b);
  const tp = `${tubo(hp, kn, PERNA.r, PERNA.r)} ${tubo(kn, an, PERNA.r, PERNA.r * .92)}`;
  if (CALCA) { let s = `<path d="${tp}" fill="${COR.berLn}" stroke="${COR.berLn}" stroke-width="9"/><path d="${tp}" fill="${COR.ber}"/><path d="${sombraTubo(hp, kn, PERNA.r, PERNA.r)} ${sombraTubo(kn, an, PERNA.r, PERNA.r)}" fill="${COR.berSh}" opacity=".7"/>`;
    if (V.t === 'lado') return s + pePerfil(an, V.d, COR.sapato || '#1c1d24', '#0c0c10');
    const fx = an[0] + sd * 8, fy = an[1];
    return s + `<path d="M${n(fx - 26)},${n(fy - 14)} Q${n(fx - 30)},${n(fy + 14)} ${n(fx - 22)},${n(fy + 18)} L${n(fx + 30)},${n(fy + 18)} Q${n(fx + 40)},${n(fy + 12)} ${n(fx + 26)},${n(fy - 14)}Z" fill="${COR.sapato || '#1c1d24'}" stroke="#0c0c10" stroke-width="3.5"/><path d="M${n(fx - 14)},${n(fy - 6)} q14,-6 28,0" fill="none" stroke="#fff" stroke-width="3" opacity=".25"/>`; }
  let s = `<path d="${tp}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${tp}" fill="${COR.pele}"/>`;
  s += `<path d="${sombraTubo(hp, kn, PERNA.r, PERNA.r)} ${sombraTubo(kn, an, PERNA.r, PERNA.r)}" fill="${COR.peleSh}" opacity=".5"/>`;
  if (V.t === 'lado') return s + PE(an, V.d);
  const fx = an[0] + sd * 6, fy = an[1];
  s += `<path d="M${n(fx - 22)},${n(fy - 22)} C${n(fx - 26)},${n(fy - 6)} ${n(fx - 38)},${n(fy + 6)} ${n(fx - 30)},${n(fy + 14)} Q${n(fx)},${n(fy + 20)} ${n(fx + 30)},${n(fy + 14)} C${n(fx + 38)},${n(fy + 6)} ${n(fx + 26)},${n(fy - 6)} ${n(fx + 22)},${n(fy - 22)}Z" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<path d="M${n(fx - 17)},${n(fy + 14)} l0,-8 M${n(fx - 6)},${n(fy + 16)} l0,-9 M${n(fx + 5)},${n(fy + 16)} l0,-9 M${n(fx + 16)},${n(fy + 14)} l0,-8" stroke="${COR.peleLn}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function bermuda() {
  if (CALCA && SEM_SHORT) return `<path d="M-84,-458 L84,-458 L68,-296 L-68,-296Z" fill="${COR.ber}"/><path d="M-84,-458 L-68,-296 M84,-458 L68,-296" stroke="${COR.berLn}" stroke-width="4"/><path d="M0,-440 L0,-330" stroke="${COR.berLn}" stroke-width="3" opacity=".45"/>`;
  if (CALCA) return `<path d="M-86,-458 L86,-458 L92,-300 L-92,-300Z" fill="${COR.ber}" stroke="${COR.berLn}" stroke-width="4"/><path d="M0,-446 L0,-330" stroke="${COR.berLn}" stroke-width="4"/><path d="M-86,-452 L86,-452" stroke="${COR.berLn}" stroke-width="10" opacity=".5"/>`;
  const p = 'M-82,-458 Q0,-466 82,-458 Q90,-390 92,-300 Q52,-284 8,-292 Q3,-322 0,-352 Q-3,-322 -8,-292 Q-52,-284 -92,-300 Q-90,-390 -82,-458Z';
  return `<path d="${p}" fill="${COR.ber}" stroke="${COR.berLn}" stroke-width="3.5"/><path d="M30,-460 Q60,-462 82,-458 Q90,-390 92,-300 Q66,-290 36,-290Z" fill="${COR.berSh}" opacity=".6"/><path d="${p}" fill="url(#trama)"/>
    <path d="M0,-444 L0,-354" stroke="${COR.berLn}" stroke-width="4" opacity=".6"/><path d="M-82,-444 L82,-444" stroke="${COR.berLn}" stroke-width="3" opacity=".35"/>`;
}

function tronco(o, V) {
  const p = 'M-34,-752 Q0,-736 34,-752 Q76,-748 88,-724 C94,-680 92,-600 92,-540 C92,-500 94,-470 94,-452 Q94,-440 80,-438 Q0,-430 -80,-438 Q-94,-440 -94,-452 C-94,-470 -92,-500 -92,-540 C-92,-600 -94,-680 -88,-724 Q-76,-748 -34,-752Z';
  let s = `<path d="M-26,-790 L26,-790 L28,-740 Q0,-728 -28,-740Z" fill="${COR.peleSh}"/>`;  // pescoço
  s += `<clipPath id="tr"><path d="${p}"/></clipPath><path d="${p}" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>`;
  s += `<g clip-path="url(#tr)"><path d="M42,-760 C48,-650 52,-520 50,-430 L110,-430 L110,-760Z" fill="${COR.camSh}" opacity=".55"/></g>`;
  s += `<path d="${p}" fill="url(#trama)"/>`;
  if (o.traje === 'terno') {
    if (V.t === 'costas') { s += `<text x="0" y="-590" font-family="RC" font-weight="800" font-size="46" fill="#F3B734" text-anchor="middle" letter-spacing="2">DIVISA</text><path d="M-34,-750 Q0,-740 34,-750" fill="none" stroke="${COR.camLn}" stroke-width="8"/>`; return s; }
    if (V.frontal) { s += `<path d="M-30,-752 L0,-640 L30,-752Z" fill="#f2f2ee" stroke="#b9b9b2" stroke-width="3"/><path d="M-8,-736 L8,-736 L12,-650 L0,-628 L-12,-650Z" fill="${COR.gravata || '#1f3d7a'}" stroke="#0f1f40" stroke-width="2.5"/>`;
      s += `<path d="M-34,-752 L-62,-700 L-4,-600Z M34,-752 L62,-700 L4,-600Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="4" stroke-linejoin="round"/><path d="M0,-600 L0,-440" stroke="${COR.camLn}" stroke-width="4"/>`;
      for (const y of [-560, -490]) s += `<circle cx="-12" cy="${y}" r="6" fill="${COR.camLn}"/>`;
      s += `<g transform="translate(46 -650)"><circle r="17" fill="#1f4fa0" stroke="#F3B734" stroke-width="3.5"/><path d="M-8,-2 L0,-10 L8,-2 L0,8Z" fill="#F3B734"/></g>`; }
    else s += `<path d="M30,-750 L58,-700" stroke="${COR.camLn}" stroke-width="6"/><rect x="-14" y="-640" width="26" height="22" rx="4" fill="#1f4fa0"/>`;
  } else if (o.traje === 'jaleco') {                     // jaleco branco de laboratório aberto sobre a camisa (paleta.camisa)
    const cont = 'M-40,-756 Q-80,-750 -94,-722 C-100,-660 -100,-520 -102,-330 Q-50,-322 0,-324 Q50,-322 102,-330 C100,-520 100,-660 94,-722 Q80,-750 40,-756 Z';
    s += `<path d="${cont}" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="4"/><path d="M48,-752 C60,-640 62,-480 64,-328 L104,-330 C100,-520 100,-660 94,-722 Q80,-750 48,-752Z" fill="${COR.camSh}" opacity=".75"/>`;
    if (V.t === 'costas') s += `<path d="M0,-740 L0,-330" stroke="${COR.camLn}" stroke-width="3" opacity=".6"/>`;
    else if (V.frontal) { s += `<path d="M-36,-752 Q0,-740 36,-752 L20,-560 L8,-330 L-8,-330 L-20,-560Z" fill="${COR.camisa || '#3a5f8a'}" stroke="#1d2a3a" stroke-width="3"/><path d="M-36,-752 L-60,-660 L-20,-560 M36,-752 L60,-660 L20,-560" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="4" stroke-linejoin="round"/><path d="M-20,-560 L-8,-330 M20,-560 L8,-330" stroke="${COR.camLn}" stroke-width="4"/>`;
      s += `<rect x="38" y="-650" width="44" height="40" rx="4" fill="none" stroke="${COR.camLn}" stroke-width="3"/><rect x="52" y="-676" width="7" height="34" rx="3" fill="#1d1e24"/><rect x="-86" y="-430" width="54" height="48" rx="5" fill="none" stroke="${COR.camLn}" stroke-width="3"/><rect x="34" y="-430" width="54" height="48" rx="5" fill="none" stroke="${COR.camLn}" stroke-width="3"/>`; }
    else s += `<path d="M${(V.d || 1) * 62},-748 L${(V.d || 1) * 70},-560 L${(V.d || 1) * 66},-330" fill="none" stroke="${COR.camLn}" stroke-width="4"/>`;
  } else if (o.traje === 'porteiro') {
    if (V.t !== 'costas') s += `<path d="M-30,-752 L0,-700 L30,-752" fill="none" stroke="${COR.camLn}" stroke-width="5"/><path d="M-7,-730 L7,-730 L10,-640 L0,-622 L-10,-640Z" fill="#6b4226" stroke="#3a2212" stroke-width="2.5"/>`;
    const colete = V.t === 'costas' ? 'M-92,-720 L92,-720 L94,-440 L-94,-440Z' : V.frontal ? 'M-90,-724 L-30,-720 L-10,-600 L-10,-440 L-94,-440Z M90,-724 L30,-720 L10,-600 L10,-440 L94,-440Z' : 'M-92,-720 L92,-720 L94,-440 L-94,-440Z';
    s += `<path d="${colete}" fill="${COR.colete || '#6e4a2e'}" stroke="#3a2416" stroke-width="4" stroke-linejoin="round"/>`;
    if (V.frontal) s += `<rect x="30" y="-660" width="44" height="18" rx="3" fill="#f4efe2" stroke="#8a7a5a" stroke-width="2"/><path d="M36,-651 l30,0" stroke="#3a2416" stroke-width="3"/>${[-560, -500].map(y => `<circle cx="-18" cy="${y}" r="5" fill="#d9b25a"/>`).join('')}`;
  } else if (o.traje === 'moletom') {                    // moletom com capuz: gola do capuz, cordão, bolso canguru, barra canelada
    s += `<path d="M-94,-462 Q0,-452 94,-462 L94,-440 Q0,-430 -94,-440Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="3.5"/>`;
    if (V.t === 'costas') s += `<path d="M-62,-760 C-80,-720 -76,-650 -40,-628 Q0,-612 40,-628 C76,-650 80,-720 62,-760 Q0,-742 -62,-760Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="4" stroke-linejoin="round"/><path d="M-30,-728 Q0,-660 30,-728" fill="none" stroke="${COR.camLn}" stroke-width="3" opacity=".6"/>`;
    else if (V.frontal) { s += `<path d="M-58,-762 Q-70,-736 -44,-722 Q0,-706 44,-722 Q70,-736 58,-762 Q0,-744 -58,-762Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="4" stroke-linejoin="round"/>`;
      s += `<path d="M-14,-722 L-18,-640 M14,-722 L18,-640" stroke="${COR.cordao || '#f2f2ee'}" stroke-width="5" stroke-linecap="round"/><circle cx="-18" cy="-636" r="5" fill="${COR.cordao || '#f2f2ee'}"/><circle cx="18" cy="-636" r="5" fill="${COR.cordao || '#f2f2ee'}"/>`;
      s += `<path d="M-60,-470 L-48,-560 L48,-560 L60,-470Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="3.5" stroke-linejoin="round" opacity=".9"/>`; }
    else { const d = V.d || 1; s += `<path d="M${-d * 40},-766 C${-d * 96},-750 ${-d * 104},-680 ${-d * 70},-650 L${-d * 30},-690Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="4" stroke-linejoin="round"/>`; }
  } else if (V.frontal) s += `<path d="M-36,-750 Q0,-726 36,-750" fill="none" stroke="${COR.costura}" stroke-width="9" stroke-linecap="round"/>`;
  if (o.mochila) { const M = o.mochila;
    if (V.t === 'costas') { s += `<path d="M-74,-700 Q-78,-740 -40,-748 L40,-748 Q78,-740 74,-700 L78,-480 Q78,-452 50,-452 L-50,-452 Q-78,-452 -78,-480Z" fill="${M}" stroke="#1a1a1e" stroke-width="5" stroke-linejoin="round"/>`;
      s += `<path d="M-56,-590 L56,-590 L52,-480 Q52,-470 40,-470 L-40,-470 Q-52,-470 -52,-480Z" fill="${M}" stroke="#1a1a1e" stroke-width="4" opacity=".95"/><path d="M-56,-590 L56,-590" stroke="#2a2a2e" stroke-width="5"/><path d="M-60,-720 L60,-720" stroke="#1a1a1e" stroke-width="3" opacity=".5"/>`;
      s += `<path d="M40,-590 l0,26" stroke="#c9c9c9" stroke-width="3"/><circle cx="40" cy="-558" r="9" fill="#f3b734" stroke="#6a4a08" stroke-width="2.5"/><path d="M-30,-590 l0,34" stroke="#c9c9c9" stroke-width="3"/><path d="M-30,-556 l-9,12 l9,10 l9,-10Z" fill="#e0457a" stroke="#6a1a30" stroke-width="2.5"/>`; }
    else if (V.frontal) s += `<path d="M-56,-752 Q-66,-660 -64,-560 M56,-752 Q66,-660 64,-560" stroke="#1a1a1e" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M-56,-752 Q-66,-660 -64,-560 M56,-752 Q66,-660 64,-560" stroke="${M}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    else { const d = V.d || 1; s += `<path d="M${-d * 90},-730 Q${-d * 150},-720 ${-d * 150},-600 L${-d * 146},-480 Q${-d * 140},-460 ${-d * 96},-464Z" fill="${M}" stroke="#1a1a1e" stroke-width="5" stroke-linejoin="round"/><path d="M${-d * 40},-752 Q${-d * 10},-650 ${-d * 30},-560" stroke="#1a1a1e" stroke-width="14" fill="none"/>`; } }
  if (o.arroba) s += `<text x="0" y="-610" font-family="RC" font-weight="800" font-size="34" fill="${COR.texto}" fill-opacity=".85" text-anchor="middle" letter-spacing=".5">${o.arroba}</text>`;
  return s;
}

// pose: { expr, olhar, inclina, bracos:[[ombro,cotovelo],[..]] (graus, 0 = pendurado), pernas:[[quadril,joelho],..], maos:[aberta?,aberta?], corpo: graus }
export function svg(o = {}) {
  COR = { ...BASE, ...(o.paleta || {}) };
  o = { expr: 'neutro', bracos: [[6, 0], [6, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, maos: [false, false], ...o };
  TIPO = o.cabelo || 'curto'; CALCA = !!o.calca; TUFOS = !!o.tufos; SEM_SHORT = !!o.semShort; MAO_COR = o.maoCor || null;
  const V = vista(o), bE = braco(o, -1, o.bracos[0], V), bD = braco(o, 1, o.bracos[1], V), pE = perna(-1, o.pernas[0], V), pD = perna(1, o.pernas[1], V);
  const tr = `<g transform="${V.troncoT}">${bermuda()}${tronco(o, V)}</g>`, cab = cabeca(o);
  let pernas = pE + pD, corpo;
  if (V.t === 'frente' || V.t === 'costas') corpo = `${bE.braco}${bD.braco}${tr}${bE.manga}${bD.manga}${cab}`;
  else { const L = V.d, bP = L > 0 ? bE : bD, bL = L > 0 ? bD : bE, pP = L > 0 ? pE : pD, pL = L > 0 ? pD : pE;
    pernas = longe(V, L, pL) + pP; corpo = `${longe(V, L, bL.braco + bL.manga)}${tr}${bP.braco}${bP.manga}${cab}`; }
  corpo = `<g transform="rotate(${o.corpo} 0 -300)">${corpo}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<defs><style>@font-face{font-family:RC;font-weight:800;src:url(${o.fontURL || ''});}</style>${FILTRO}
<pattern id="trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#000" stroke-opacity=".09" stroke-width="1.5"/></pattern></defs>
<g stroke-linecap="round" stroke-linejoin="round">${pernas}${corpo}</g></svg>`;
}
