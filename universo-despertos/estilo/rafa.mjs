// RAFA: boneco 2D de recorte (SVG gerado por código), no estilo de referência.
// Origem: chão, entre os pés. y negativo para cima. Altura total ≈ 1000 u.
// Luz principal vem de trás/esquerda (janela): sombra lateral do lado direito.

import { vista, FILTRO, longe, cabecaLado, cabecaCostas, pePerfil } from './vista.mjs';
export { pulso, vistaPara } from './vista.mjs';

export const VB = { x: -620, y: -1260, w: 1240, h: 1300 };

const COR = {
  pele: '#DC8C4E', peleSh: '#B8693A', peleLn: '#8E4C26', peleLt: '#F4AE6E', unha: '#EBC2A0',
  cab: '#221A17', cabLn: '#120d0b', cabHi: '#55463e',
  cam: '#D7A645', camSh: '#B4862F', camLn: '#94692A', costura: '#9C7130', texto: '#4a3512',
  ber: '#363A4A', berSh: '#272a37', berLn: '#1a1c26',
  olho: '#231612', boca: '#4b1a24', lingua: '#e07a8d', sob: '#1d1411',
  curativo: '#F0D2AE', curLn: '#B98F66',
  jaq: '#F2A81D', jaqSh: '#CC8410', jaqLn: '#8A560A', refl: '#E6ECF0', jeans: '#3D5A86', jeansSh: '#2c4369', jeansLn: '#1c2c46',
};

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

// cabelo crespo DE PERFIL (coordenadas locais: +x = frente do rosto). Mesma massa arredondada com bolinhas,
// só que a franja fica na testa e o volume vai pra trás da cabeça, cobrindo a nuca.
function cabeloPerfil(cy) {
  const Y = v => n(cy + v);
  const massa = `M94,${Y(-66)} Q60,${Y(-52)} 26,${Y(-58)} Q2,${Y(-50)} -6,${Y(-22)} L-10,${Y(16)} L-36,${Y(30)} Q-62,${Y(56)} -96,${Y(44)} C-128,${Y(4)} -128,${Y(-104)} -84,${Y(-158)} C-42,${Y(-198)} 40,${Y(-202)} 84,${Y(-164)} C112,${Y(-138)} 120,${Y(-100)} 94,${Y(-66)}Z`;
  let bolas = ''; for (let i = 0; i <= 13; i++) { const a = (168 + i * 172 / 13) * Math.PI / 180; bolas += `<circle cx="${n(-12 + Math.cos(a) * 106)}" cy="${Y(-64 + Math.sin(a) * 116)}" r="${25 + (i % 3) * 3}"/>`; }
  const forma = `<path d="${massa}"/>${bolas}`;
  let s = `<g fill="${COR.cabLn}" stroke="${COR.cabLn}" stroke-width="10" stroke-linejoin="round">${forma}</g><g fill="${COR.cab}">${forma}</g>`;
  s += `<path d="M-2,${Y(-8)} C-2,${Y(-30)} 6,${Y(-46)} 20,${Y(-54)}" fill="none" stroke="${COR.peleSh}" stroke-width="6" stroke-linecap="round" opacity=".45"/>`;
  s += `<path d="M-74,${Y(-150)} Q-30,${Y(-178)} 22,${Y(-170)}" fill="none" stroke="${COR.cabHi}" stroke-width="9" stroke-linecap="round" opacity=".9"/>`;
  for (const [x, y] of [[-86, -110], [-56, -132], [-22, -142], [14, -136], [48, -118], [-96, -60], [-66, -84], [-32, -102], [4, -98], [40, -86], [-80, -14], [-56, -40]]) s += `<path d="M${x - 7},${Y(y + 3)} q7,-9 14,0" fill="none" stroke="${COR.cabHi}" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>`;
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

// cabelo crespo em perfil e de costas (desenhado virado para +x)
function bolasArco(cx0, cy0, R0, a0, a1, nB) { let s = ''; for (let i = 0; i <= nB; i++) { const a = (a0 + (a1 - a0) * i / nB) * Math.PI / 180; s += `<circle cx="${n(cx0 + Math.cos(a) * R0)}" cy="${n(cy0 + Math.sin(a) * R0)}" r="${25 + (i % 3) * 3}"/>`; } return s; }
const P_CAB = {
  COR, EXPR, HEAD,
  cabeloLado: cy => { const f = `<path d="M-58,${cy + 66} C-124,${cy + 40} -136,${cy - 60} -100,${cy - 130} C-70,${cy - 184} 10,${cy - 196} 60,${cy - 160} C96,${cy - 134} 108,${cy - 90} 100,${cy - 52} Q72,${cy - 62} 50,${cy - 58} Q18,${cy - 52} 2,${cy - 40} Q-12,${cy - 22} -26,${cy - 14} Q-30,${cy + 30} -58,${cy + 66}Z"/>` + bolasArco(-14, cy - 58, 112, 150, 335, 11);
    return `<g fill="${COR.cabLn}" stroke="${COR.cabLn}" stroke-width="10" stroke-linejoin="round">${f}</g><g fill="${COR.cab}">${f}</g><path d="M-80,${cy - 140} Q-30,${cy - 178} 30,${cy - 166}" fill="none" stroke="${COR.cabHi}" stroke-width="9" stroke-linecap="round" opacity=".9"/>` +
      [[-80, -90], [-50, -120], [-14, -136], [20, -128], [-90, -40], [-60, -70], [-24, -96], [50, -100]].map(([x, y]) => `<path d="M${x - 7},${cy + y + 3} q7,-9 14,0" fill="none" stroke="${COR.cabHi}" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>`).join(''); },
  cabeloCostas: cy => { const f = `<path d="M-108,${cy + 40} C-122,${cy - 60} -98,${cy - 160} -40,${cy - 176} Q0,${cy - 190} 40,${cy - 176} C98,${cy - 160} 122,${cy - 60} 108,${cy + 40} Q60,${cy + 74} 0,${cy + 68} Q-60,${cy + 74} -108,${cy + 40}Z"/>` + bolasArco(0, cy - 50, 116, 165, 375, 14);
    return `<g fill="${COR.cabLn}" stroke="${COR.cabLn}" stroke-width="10" stroke-linejoin="round">${f}</g><g fill="${COR.cab}">${f}</g><path d="M-62,${cy - 150} Q-26,${cy - 174} 18,${cy - 168}" fill="none" stroke="${COR.cabHi}" stroke-width="9" stroke-linecap="round" opacity=".9"/>` +
      [[-70, -110], [-40, -132], [-8, -140], [26, -132], [58, -112], [-70, -40], [-30, -60], [10, -70], [50, -50], [-50, 10], [0, 0], [60, 20]].map(([x, y]) => `<path d="M${x - 7},${cy + y + 3} q7,-9 14,0" fill="none" stroke="${COR.cabHi}" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>`).join(''); },
};

function cabeca(o) {
  if (o.vista === 'costas') return cabecaCostas(o, P_CAB);
  const lado = o.vista === 'lado', vd = o.vista === 'tq' || lado ? (o.vd || 1) : 0;
  const { cx, cy, r } = HEAD, e = EXPR[o.expr] || EXPR.neutro, olhar = (o.olhar || 0) * 10 + vd * (lado ? 64 : 30);
  let s = `<g transform="rotate(${o.inclina || 0} ${cx} ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})">`;
  // orelhas
  for (const sd of [-1, 1]) if (sd !== vd && !lado) s += `<path d="M${cx + sd * (r - 6)},${cy - 10} a${18},${22} 0 0 ${sd > 0 ? 1 : 0} 0,44" fill="${sd > 0 ? COR.peleSh : COR.pele}" stroke="${COR.peleLn}" stroke-width="4"/>`;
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
  }
  if (lado) s += `<ellipse cx="${cx - vd * 42}" cy="${cy + 14}" rx="15" ry="21" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="4"/><path d="M${cx - vd * 46},${cy + 4} q${vd * 10},7 ${vd * 3},20" fill="none" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
  // rosto
  const fx = lado ? cx + vd * 100 : cx + olhar - (vd ? 0 : 4), ey = cy + 10;
  for (const sd of [-1, 1]) {
    if (lado && sd === vd) continue;
    const lg = sd === vd, ex = fx + sd * (lg ? 20 : 26);
    if (lg || lado) s += `<g transform="translate(${ex} 0) scale(${lado ? .82 : .72} 1) translate(${-ex} 0)">`;
    if (e.olho === 'ponto') s += `<ellipse cx="${ex}" cy="${ey}" rx="9" ry="12.5" fill="${COR.olho}"/><circle cx="${ex + 3}" cy="${ey - 5}" r="2.8" fill="#fff" opacity=".9"/>`;
    else if (e.olho === 'grande') s += `<circle cx="${ex}" cy="${ey - 2}" r="21" fill="#fff" stroke="#6b5a52" stroke-width="4"/><circle cx="${ex + (lado ? vd * 8 : olhar * .3)}" cy="${ey}" r="7.5" fill="${COR.olho}"/>`;
    else if (e.olho === 'fechado') s += `<path d="M${ex - 11},${ey - 2} Q${ex},${ey + 9} ${ex + 11},${ey - 2}" fill="none" stroke="${COR.olho}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<path d="M${ex - 12},${ey - 6} L${ex + 10},${ey} L${ex - 12},${ey + 6}" transform="scale(${sd} 1) translate(${sd < 0 ? -2 * ex : 0} 0)" fill="none" stroke="${COR.olho}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const b = Array.isArray(e.sob) ? e.sob : e.sob[sd < 0 ? 'L' : 'R'];
    const by = cy - 30, ix = fx + sd * 11, ox = fx + sd * 50;
    s += `<path d="M${ix},${by + b[0]} Q${(ix + ox) / 2},${by + (b[0] + b[1]) / 2 - 5} ${ox},${by + b[1]}" fill="none" stroke="${COR.sob}" stroke-width="13" stroke-linecap="round"/>`;
    if (lg || lado) s += '</g>';
  }
  if (o.rubor) for (const sd of [-1, 1]) if (!(lado && sd === vd)) s += `<ellipse cx="${(lado ? fx - vd * 40 : fx + sd * 46)}" cy="${cy + 42}" rx="22" ry="12" fill="#e2404a" opacity="${(.55 * o.rubor).toFixed(2)}"/>`;
  if (!lado) s += `<path d="M${fx + 2},${cy + 24} q-8,9 2,13" fill="none" stroke="${COR.peleLn}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  s += `<g transform="translate(${lado ? cx + vd * 80 : fx + 2} ${cy + 58})${lado ? ` scale(${vd * .6} 1)` : ''}">${BOCA[o.boca || e.boca]}</g>`;
  // curativo na bochecha (marca do Rafa)
  if (!(lado && vd === 1)) s += `<g transform="translate(${lado ? cx + vd * 24 : fx + (vd === 1 ? 44 : 58)} ${cy + 40}) rotate(-26) scale(${vd === 1 ? .75 : 1} 1)"><rect x="-22" y="-8.5" width="44" height="17" rx="8" fill="${COR.curativo}" stroke="${COR.curLn}" stroke-width="2.5"/><rect x="-7" y="-6.5" width="14" height="13" rx="3" fill="#E3B98C"/><circle cx="-14" cy="-2" r="1.2" fill="${COR.curLn}"/><circle cx="14" cy="2" r="1.2" fill="${COR.curLn}"/></g>`;
  return s + '</g>';
}

// mão em luva: palma, polegar, dedos separados, unhas claras nas pontas
function mao(p, ang, sd, aberta) {
  let s = `<g transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(ang)}) scale(${sd} 1)">`;
  const fill = `fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linejoin="round"`;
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
  const ent = o.roupa === 'entregador';
  const braco = (ent ? `<path d="${t1} ${t2}" fill="${COR.jaqLn}" stroke="${COR.jaqLn}" stroke-width="9"/><path d="${t1} ${t2}" fill="${COR.jaq}"/><path d="${tubo(mv(el, d2, BRACO.b * .5), mv(el, d2, BRACO.b * .62), BRACO.r + 2, BRACO.r + 2)}" fill="${COR.refl}"/><path d="${tubo(mv(el, d2, BRACO.b * .9), wr, BRACO.r + 3, BRACO.r + 2)}" fill="#2b2d33"/>` : `<path d="${t1} ${t2}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${t1} ${t2}" fill="${COR.pele}"/>`) + `<path d="${sombraTubo(sh, el, BRACO.r, BRACO.r)} ${sombraTubo(el, wr, BRACO.r, BRACO.r)}" fill="${ent ? COR.jaqSh : COR.peleSh}" opacity=".5"/>` + mao(wr, ang, sd, o.maos && o.maos[sc < 0 ? 0 : 1]);
  const capacete = ent && o.capacete && sc < 0 ? `<g transform="translate(${n(wr[0])} ${n(wr[1] + 70)})">
    <path d="M-6,0 C-10,40 -26,70 -30,96 M8,0 C14,40 30,70 32,96" fill="none" stroke="#1b1c22" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(0 200)">
      <path d="M-104,-28 C-108,-118 -60,-168 0,-168 C62,-168 108,-118 104,-28 C102,20 84,62 58,82 L-58,82 C-84,62 -102,20 -104,-28Z" fill="#202229" stroke="#0a0a0d" stroke-width="7"/>
      <path d="M-104,-28 C-108,-118 -60,-168 0,-168 C-40,-150 -70,-110 -76,-40 C-80,10 -70,50 -52,80 L-58,82 C-84,62 -102,20 -104,-28Z" fill="#000" opacity=".25"/>
      <path d="M-30,-166 C-10,-170 10,-170 30,-166 L22,-52 L-22,-52Z" fill="#F2A81D" stroke="#8A560A" stroke-width="3"/>
      <path d="M-82,-58 C-70,-96 70,-96 82,-58 C86,-30 82,-8 74,6 C40,-4 -40,-4 -74,6 C-82,-8 -86,-30 -82,-58Z" fill="#3b4a5e" stroke="#0a0a0d" stroke-width="5"/>
      <path d="M-66,-62 C-50,-82 -10,-86 20,-82 C-20,-74 -48,-60 -60,-40Z" fill="#cfe6ff" opacity=".55"/>
      <path d="M-52,22 Q0,40 52,22 L44,70 Q0,82 -44,70Z" fill="#17181d" stroke="#0a0a0d" stroke-width="4"/>
      ${[-24, -8, 8, 24].map(x => `<rect x="${x - 4}" y="38" width="8" height="22" rx="3" fill="#3a3d46"/>`).join('')}
      <rect x="58" y="-100" width="30" height="14" rx="4" fill="#E6ECF0" transform="rotate(30 73 -93)"/>
      <path d="M-90,-120 Q-60,-150 -20,-158" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>
    </g></g>` : '';
  // manga: calota arredondada que gira com o braço
  const rot = -sd * a1;
  const manga = `<g transform="translate(${sh[0]} ${sh[1]}) rotate(${n(rot)}) scale(${sd} 1)">
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 38,50 36,64 Q34,76 20,77 Q-6,80 -24,76 Q-34,72 -33,58 Q-38,10 -34,-30Z" fill="${ent ? (sh[0] > 0 ? COR.jaqSh : COR.jaq) : (sh[0] > 0 ? COR.camSh : COR.cam)}" stroke="${ent ? COR.jaqLn : COR.camLn}" stroke-width="3.5"/>
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 38,50 36,64 Q34,76 20,77 Q-6,80 -24,76 Q-34,72 -33,58 Q-38,10 -34,-30Z" fill="url(#trama)"/>
    <path d="M-31,63 Q2,68 35,62" stroke="${COR.costura}" stroke-width="4" opacity=".7"/>
    <path d="M-12,-26 C-26,-6 -26,28 -12,50" fill="none" stroke="${COR.costura}" stroke-width="6" stroke-linecap="round"/></g>`;
  return { braco: braco + capacete, manga };
}

function perna(sd, pose, o, V) {
  const [a1, a2] = pose, hp = [V.quadrilX(sd), QUADRIL.y]; sd = V.sg(sd);
  const d1 = dir(a1, sd), kn = V.chao && V.t !== 'lado' ? [hp[0] + sd * 30, hp[1] + 16] : V.agacha && V.t !== 'lado' ? [hp[0] + sd * 34, hp[1] + 26] : V.sentado && V.t !== 'lado' ? [hp[0] + sd * 16, hp[1] + 42] : mv(hp, d1, PERNA.a * (1 - .5 * Math.min(1, pose[2] || 0))), d2 = dir(a1 - a2, sd), an = V.chao && V.t !== 'lado' ? [kn[0] + sd * 10, kn[1] + 26] : mv(kn, d2, PERNA.b);
  const tp = `${tubo(hp, kn, PERNA.r, PERNA.r)} ${tubo(kn, an, PERNA.r, PERNA.r * .92)}`;
  const ent = o.roupa === 'entregador';
  let s = ent ? `<path d="${tp}" fill="${COR.jeansLn}" stroke="${COR.jeansLn}" stroke-width="10"/><path d="${tp}" fill="${COR.jeans}"/>` : `<path d="${tp}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${tp}" fill="${COR.pele}"/>`;
  s += `<path d="${sombraTubo(hp, kn, PERNA.r, PERNA.r)} ${sombraTubo(kn, an, PERNA.r, PERNA.r)}" fill="${ent ? COR.jeansSh : COR.peleSh}" opacity=".5"/>`;
  if (V.t === 'lado') return s + (ent ? pePerfil(an, V.d, '#f2f0ea', '#8a857c', '#d63a2e') : pePerfil(an, V.d, COR.pele, COR.peleLn));
  if (ent) { const fx = an[0] + sd * 8, fy = an[1];
    s += `<path d="M${n(fx - 30)},${n(fy - 14)} Q${n(fx - 36)},${n(fy + 16)} ${n(fx - 24)},${n(fy + 22)} L${n(fx + 32)},${n(fy + 22)} Q${n(fx + 44)},${n(fy + 14)} ${n(fx + 30)},${n(fy - 14)}Z" fill="#f2f0ea" stroke="#8a857c" stroke-width="3.5"/><path d="M${n(fx - 26)},${n(fy + 14)} L${n(fx + 36)},${n(fy + 14)}" stroke="#d63a2e" stroke-width="6"/><path d="M${n(fx - 10)},${n(fy - 8)} l14,0 M${n(fx - 8)},${n(fy)} l14,0" stroke="#8a857c" stroke-width="3"/>`;
    return s; }
  const fx = an[0] + sd * 6, fy = an[1];
  s += `<path d="M${n(fx - 22)},${n(fy - 22)} C${n(fx - 26)},${n(fy - 6)} ${n(fx - 38)},${n(fy + 6)} ${n(fx - 30)},${n(fy + 14)} Q${n(fx)},${n(fy + 20)} ${n(fx + 30)},${n(fy + 14)} C${n(fx + 38)},${n(fy + 6)} ${n(fx + 26)},${n(fy - 6)} ${n(fx + 22)},${n(fy - 22)}Z" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<path d="M${n(fx - 17)},${n(fy + 14)} l0,-8 M${n(fx - 6)},${n(fy + 16)} l0,-9 M${n(fx + 5)},${n(fy + 16)} l0,-9 M${n(fx + 16)},${n(fy + 14)} l0,-8" stroke="${COR.peleLn}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function bermuda(o = {}) {
  if (o.roupa === 'entregador') return `<path d="M-84,-458 L84,-458 L90,-300 L-90,-300Z" fill="${COR.jeans}" stroke="${COR.jeansLn}" stroke-width="4"/><path d="M0,-446 L0,-330" stroke="${COR.jeansLn}" stroke-width="4"/>`;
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
  if (V.frontal) s += `<path d="M-36,-750 Q0,-726 36,-750" fill="none" stroke="${COR.costura}" stroke-width="9" stroke-linecap="round"/>`;
  if (o.roupa === 'entregador') {
    const pj = 'M-40,-760 Q0,-744 40,-760 Q84,-752 96,-724 C102,-680 100,-600 100,-540 C100,-500 102,-470 102,-430 Q102,-418 86,-416 Q0,-408 -86,-416 Q-102,-418 -102,-430 C-102,-470 -100,-500 -100,-540 C-100,-600 -102,-680 -96,-724 Q-84,-752 -40,-760Z';
    s += `<path d="${pj}" fill="${COR.jaq}" stroke="${COR.jaqLn}" stroke-width="4"/><clipPath id="jq"><path d="${pj}"/></clipPath><g clip-path="url(#jq)"><path d="M46,-770 C52,-650 58,-520 56,-400 L120,-400 L120,-770Z" fill="${COR.jaqSh}" opacity=".6"/>
      <rect x="-110" y="-560" width="220" height="22" fill="${COR.refl}"/><rect x="-110" y="-470" width="220" height="22" fill="${COR.refl}"/><rect x="-110" y="-555" width="220" height="4" fill="#fff" opacity=".8"/></g>`;
    if (!V.frontal) { s += `<path d="${pj}" fill="url(#trama)"/><path d="M-40,-760 Q0,-748 40,-760 L40,-744 Q0,-732 -40,-744Z" fill="${COR.jaqSh}"/>`; return s; }
    s += `<path d="${pj}" fill="url(#trama)"/><path d="M0,-744 L0,-414" stroke="#3a3d45" stroke-width="5"/><path d="M-40,-762 L-28,-712 L0,-744 L28,-712 L40,-762" fill="${COR.jaqSh}" stroke="${COR.jaqLn}" stroke-width="4" stroke-linejoin="round"/>`;
    for (const sd of [-1, 1]) s += `<path d="M${sd * 70},-748 L${sd * 46},-420" stroke="#2b2d33" stroke-width="18" stroke-linecap="round"/><rect x="${sd * 58 - 9}" y="-610" width="18" height="16" rx="3" fill="#8a8f99"/>`;   // alças da mochila
  }
  if (o.arroba && V.frontal) s += `<text x="0" y="-610" font-family="RC" font-weight="800" font-size="34" fill="${COR.texto}" fill-opacity=".85" text-anchor="middle" letter-spacing=".5">${o.arroba}</text>`;
  return s;
}

// pose: { expr, olhar, inclina, bracos:[[ombro,cotovelo],[..]] (graus, 0 = pendurado), pernas:[[quadril,joelho],..], maos:[aberta?,aberta?], corpo: graus }
export function svg(o = {}) {
  o = { expr: 'neutro', bracos: [[6, 0], [6, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, maos: [false, false], ...o };
  const V = vista(o), ent = o.roupa === 'entregador';
  const bE = braco(o, -1, o.bracos[0], V), bD = braco(o, 1, o.bracos[1], V);
  const pE = perna(-1, o.pernas[0], o, V), pD = perna(1, o.pernas[1], o, V);
  const caixa = (x, w) => `<g><rect x="${x}" y="-880" width="${w}" height="330" rx="26" fill="#F2A81D" stroke="#8A560A" stroke-width="6"/><rect x="${x}" y="-880" width="${w}" height="40" rx="20" fill="#CC8410"/><rect x="${x + 28}" y="-830" width="${w - 56}" height="14" fill="#E6ECF0"/></g>`;
  const tr = `<g transform="${V.troncoT}">${bermuda(o)}${tronco(o, V)}</g>`;
  const cab = cabeca(o);
  let pernas, corpo;
  if (V.t === 'frente') {
    pernas = pE + pD;
    corpo = `${ent ? caixa(-138, 276) : ''}${bE.braco}${bD.braco}${tr}${bE.manga}${bD.manga}${cab}`;
  } else if (V.t === 'costas') {
    pernas = pE + pD;
    const tampa = ent ? `<g>${caixa(-130, 260)}<rect x="-104" y="-790" width="208" height="150" rx="12" fill="none" stroke="#CC8410" stroke-width="5"/><path d="M-60,-700 L60,-700" stroke="#8A560A" stroke-width="5" opacity=".5"/><rect x="-130" y="-640" width="260" height="22" fill="#E6ECF0"/></g>` : '';
    corpo = `${bE.braco}${bD.braco}${tr}${bE.manga}${bD.manga}${cab}${tampa}`;
  } else {
    const L = V.d, perto = -L;   // sd do lado perto da câmera
    const bP = perto < 0 ? bE : bD, bL = perto < 0 ? bD : bE, pP = perto < 0 ? pE : pD, pL = perto < 0 ? pD : pE;
    pernas = longe(V, L, pL) + pP;
    const cx = V.t === 'lado' ? caixa(-L > 0 ? 30 : -210, 180) : caixa(-138 - L * 40, 276);
    corpo = `${ent ? cx : ''}${longe(V, L, bL.braco + bL.manga)}${tr}${bP.braco}${bP.manga}${cab}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<defs><style>@font-face{font-family:RC;font-weight:800;src:url(${o.fontURL || ''});}</style>${FILTRO}
<pattern id="trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#000" stroke-opacity=".09" stroke-width="1.5"/></pattern></defs>
<g stroke-linecap="round" stroke-linejoin="round">${pernas}<g transform="rotate(${o.corpo} 0 -300)">${corpo}</g></g></svg>`;
}

// inserto: mão aberta espalmada na parede (vista de cima), com punho e manga da jaqueta de entregador
export function maoParedeSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-90 -200 180 400" width="512" height="1138"><g stroke-linecap="round" stroke-linejoin="round">
  <path d="M-40,-200 L-38,-30 L38,-30 L40,-200Z" fill="${COR.jaq}" stroke="${COR.jaqLn}" stroke-width="6"/><path d="M14,-200 L14,-30 L38,-30 L40,-200Z" fill="${COR.jaqSh}" opacity=".7"/>
  <rect x="-40" y="-140" width="80" height="22" fill="${COR.refl}"/><rect x="-40" y="-136" width="80" height="4" fill="#fff"/>
  <rect x="-38" y="-44" width="76" height="46" rx="12" fill="#2b2d33" stroke="#15161a" stroke-width="4"/><path d="M-30,-30 L30,-30 M-30,-16 L30,-16" stroke="#3d4048" stroke-width="3"/>
  <g transform="translate(0 -6) scale(1.62)">${mao([0, 0], 0, 1, true)}</g>
  <g transform="translate(0 -6) scale(1.62)" fill="none" stroke="${COR.peleSh}" stroke-width="3" opacity=".55"><path d="M-12,40 q2,-3 4,0 M-1,42 q2,-3 4,0 M10,41 q2,-3 4,0"/><path d="M-14,18 Q0,26 16,16"/></g>
  </g></svg>`;
}
