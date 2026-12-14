// RAFA: boneco 2D de recorte (SVG gerado por código), no estilo de referência.
// Origem: chão, entre os pés. y negativo para cima. Altura total ≈ 1000 u.
// Luz principal vem de trás/esquerda (janela): sombra lateral do lado direito.

export const VB = { x: -360, y: -1180, w: 720, h: 1215 };

const COR = {
  pele: '#DC8C4E', peleSh: '#B8693A', peleLn: '#8E4C26', peleLt: '#F4AE6E', unha: '#EBC2A0',
  cab: '#221A17', cabLn: '#120d0b', cabHi: '#55463e',
  cam: '#D7A645', camSh: '#B4862F', camLn: '#94692A', costura: '#9C7130', texto: '#4a3512',
  ber: '#363A4A', berSh: '#272a37', berLn: '#1a1c26',
  olho: '#231612', boca: '#4b1a24', lingua: '#e07a8d', sob: '#1d1411',
  curativo: '#F0D2AE', curLn: '#B98F66',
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

// ---------------- expressões
const EXPR = {
  neutro: { sob: [0, 0], olho: 'ponto', boca: 'leve' },
  sorriso: { sob: [-3, 2], olho: 'ponto', boca: 'sorriso' },
  convencido: { sob: { L: [4, 2], R: [-10, -6] }, olho: 'ponto', boca: 'canto' },
  susto: { sob: [-14, -10], olho: 'grande', boca: 'O' },
  bocejo: { sob: [-4, 2], olho: 'fechado', boca: 'O' },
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

function cabeca(o) {
  const { cx, cy, r } = HEAD, e = EXPR[o.expr] || EXPR.neutro, olhar = (o.olhar || 0) * 10;
  let s = `<g transform="rotate(${o.inclina || 0} ${cx} ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})">`;
  // orelhas
  for (const sd of [-1, 1]) s += `<path d="M${cx + sd * (r - 6)},${cy - 10} a${18},${22} 0 0 ${sd > 0 ? 1 : 0} 0,44" fill="${sd > 0 ? COR.peleSh : COR.pele}" stroke="${COR.peleLn}" stroke-width="4"/>`;
  // crânio: sombra lateral em meia-lua do lado direito
  s += `<clipPath id="cr"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COR.peleSh}"/>`;
  s += `<g clip-path="url(#cr)"><circle cx="${cx - 22}" cy="${cy - 6}" r="${r}" fill="${COR.pele}"/>`;
  s += `<ellipse cx="${cx - 40}" cy="${cy - 40}" rx="40" ry="28" fill="${COR.peleLt}" opacity=".35"/>`;
  s += `<path d="M${cx - 90},${cy - 40} Q${cx},${cy - 70} ${cx + 92},${cy - 40}" fill="none" stroke="${COR.peleSh}" stroke-width="12" opacity=".35"/></g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COR.peleLn}" stroke-width="4.5"/>`;
  // cabelo high-top crespo: bloco alto arredondado, laterais em degradê
  s += `<path d="M${cx - 104},${cy - 8} C${cx - 108},${cy - 50} ${cx - 100},${cy - 80} ${cx - 92},${cy - 96} C${cx - 96},${cy - 140} ${cx - 92},${cy - 176} ${cx - 72},${cy - 190}
    Q${cx - 48},${cy - 202} ${cx - 24},${cy - 194} Q${cx},${cy - 204} ${cx + 24},${cy - 195} Q${cx + 50},${cy - 202} ${cx + 74},${cy - 188}
    C${cx + 94},${cy - 174} ${cx + 98},${cy - 140} ${cx + 94},${cy - 96} C${cx + 102},${cy - 80} ${cx + 110},${cy - 50} ${cx + 106},${cy - 8}
    L${cx + 96},${cy - 8} C${cx + 94},${cy - 34} ${cx + 86},${cy - 52} ${cx + 72},${cy - 62} C${cx + 40},${cy - 78} ${cx - 40},${cy - 78} ${cx - 72},${cy - 62} C${cx - 86},${cy - 52} ${cx - 94},${cy - 34} ${cx - 96},${cy - 8}Z"
    fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="5" stroke-linejoin="round"/>`;
  for (const sd of [-1, 1]) s += `<path d="M${cx + sd * 101},${cy - 12} C${cx + sd * 103},${cy - 44} ${cx + sd * 98},${cy - 70} ${cx + sd * 88},${cy - 86}" fill="none" stroke="${COR.peleSh}" stroke-width="7" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M${cx - 60},${cy - 178} Q${cx - 30},${cy - 190} ${cx + 4},${cy - 184}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".9"/>`;
  for (let i = 0; i < 16; i++) { const x = cx - 66 + (i % 8) * 18 + (i > 7 ? 9 : 0), y = cy - 150 + (i > 7 ? 42 : 0); s += `<path d="M${x},${y} q4.5,-6 9,0" fill="none" stroke="${COR.cabHi}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`; }
  // rosto
  const fx = cx + olhar - 4, ey = cy + 10;
  for (const sd of [-1, 1]) {
    const ex = fx + sd * 26;
    if (e.olho === 'ponto') s += `<ellipse cx="${ex}" cy="${ey}" rx="9" ry="12.5" fill="${COR.olho}"/><circle cx="${ex + 3}" cy="${ey - 5}" r="2.8" fill="#fff" opacity=".9"/>`;
    else if (e.olho === 'grande') s += `<circle cx="${ex}" cy="${ey - 2}" r="21" fill="#fff" stroke="#6b5a52" stroke-width="4"/><circle cx="${ex + olhar * .3}" cy="${ey}" r="7.5" fill="${COR.olho}"/>`;
    else if (e.olho === 'fechado') s += `<path d="M${ex - 11},${ey - 2} Q${ex},${ey + 9} ${ex + 11},${ey - 2}" fill="none" stroke="${COR.olho}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<path d="M${ex - 12},${ey - 6} L${ex + 10},${ey} L${ex - 12},${ey + 6}" transform="scale(${sd} 1) translate(${sd < 0 ? -2 * ex : 0} 0)" fill="none" stroke="${COR.olho}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const b = Array.isArray(e.sob) ? e.sob : e.sob[sd < 0 ? 'L' : 'R'];
    const by = cy - 30, ix = fx + sd * 11, ox = fx + sd * 50;
    s += `<path d="M${ix},${by + b[0]} Q${(ix + ox) / 2},${by + (b[0] + b[1]) / 2 - 5} ${ox},${by + b[1]}" fill="none" stroke="${COR.sob}" stroke-width="13" stroke-linecap="round"/>`;
  }
  s += `<path d="M${fx + 2},${cy + 24} q-8,9 2,13" fill="none" stroke="${COR.peleLn}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  s += `<g transform="translate(${fx + 2} ${cy + 58})">${BOCA[o.boca || e.boca]}</g>`;
  // curativo na bochecha (marca do Rafa)
  s += `<g transform="translate(${fx + 58} ${cy + 36}) rotate(-26)"><rect x="-22" y="-8.5" width="44" height="17" rx="8" fill="${COR.curativo}" stroke="${COR.curLn}" stroke-width="2.5"/><rect x="-7" y="-6.5" width="14" height="13" rx="3" fill="#E3B98C"/><circle cx="-14" cy="-2" r="1.2" fill="${COR.curLn}"/><circle cx="14" cy="2" r="1.2" fill="${COR.curLn}"/></g>`;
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

function braco(o, sd, pose) {
  const [a1, a2] = pose, sh = [sd * OMBRO.x, OMBRO.y];
  const d1 = dir(a1, sd), el = mv(sh, d1, BRACO.a), d2 = dir(a1 + a2, sd), wr = mv(el, d2, BRACO.b);
  const ang = Math.atan2(-d2[0], d2[1]) * 180 / Math.PI;
  const t1 = tubo(sh, el, BRACO.r, BRACO.r), t2 = tubo(el, wr, BRACO.r, BRACO.r * .95);
  const braco = `<path d="${t1} ${t2}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${t1} ${t2}" fill="${COR.pele}"/><path d="${sombraTubo(sh, el, BRACO.r, BRACO.r)} ${sombraTubo(el, wr, BRACO.r, BRACO.r)}" fill="${COR.peleSh}" opacity=".5"/>` + mao(wr, ang, sd, o.maos && o.maos[sd < 0 ? 0 : 1]);
  // manga: calota arredondada que gira com o braço
  const rot = -sd * a1;
  const manga = `<g transform="translate(${sh[0]} ${sh[1]}) rotate(${n(rot)}) scale(${sd} 1)">
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 36,52 34,70 L-30,72 Z" fill="${sd > 0 ? COR.camSh : COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 36,52 34,70 L-30,72 Z" fill="url(#trama)"/>
    <path d="M-30,62 L34,62" stroke="${COR.costura}" stroke-width="4" opacity=".7"/>
    <path d="M-12,-26 C-26,-6 -26,28 -12,50" fill="none" stroke="${COR.costura}" stroke-width="6" stroke-linecap="round"/></g>`;
  return { braco, manga };
}

function perna(sd, pose) {
  const [a1, a2] = pose, hp = [sd * QUADRIL.x, QUADRIL.y];
  const d1 = dir(a1, sd), kn = mv(hp, d1, PERNA.a), d2 = dir(a1 - a2, sd), an = mv(kn, d2, PERNA.b);
  const tp = `${tubo(hp, kn, PERNA.r, PERNA.r)} ${tubo(kn, an, PERNA.r, PERNA.r * .92)}`;
  let s = `<path d="${tp}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${tp}" fill="${COR.pele}"/>`;
  s += `<path d="${sombraTubo(hp, kn, PERNA.r, PERNA.r)} ${sombraTubo(kn, an, PERNA.r, PERNA.r)}" fill="${COR.peleSh}" opacity=".5"/>`;
  const fx = an[0] + sd * 6, fy = an[1];
  s += `<path d="M${n(fx - 22)},${n(fy - 22)} C${n(fx - 26)},${n(fy - 6)} ${n(fx - 38)},${n(fy + 6)} ${n(fx - 30)},${n(fy + 14)} Q${n(fx)},${n(fy + 20)} ${n(fx + 30)},${n(fy + 14)} C${n(fx + 38)},${n(fy + 6)} ${n(fx + 26)},${n(fy - 6)} ${n(fx + 22)},${n(fy - 22)}Z" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<path d="M${n(fx - 17)},${n(fy + 14)} l0,-8 M${n(fx - 6)},${n(fy + 16)} l0,-9 M${n(fx + 5)},${n(fy + 16)} l0,-9 M${n(fx + 16)},${n(fy + 14)} l0,-8" stroke="${COR.peleLn}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function bermuda() {
  const p = 'M-82,-456 L82,-456 L88,-292 L6,-292 L0,-352 L-6,-292 L-88,-292Z';
  return `<path d="${p}" fill="${COR.ber}" stroke="${COR.berLn}" stroke-width="3.5"/><path d="M30,-456 L82,-456 L88,-292 L34,-292Z" fill="${COR.berSh}" opacity=".6"/><path d="${p}" fill="url(#trama)"/>
    <path d="M0,-444 L0,-354" stroke="${COR.berLn}" stroke-width="4" opacity=".6"/><path d="M-82,-444 L82,-444" stroke="${COR.berLn}" stroke-width="3" opacity=".35"/>`;
}

function tronco(o) {
  const p = 'M-34,-752 Q0,-736 34,-752 L88,-736 C92,-680 90,-600 90,-540 C90,-500 92,-470 94,-444 Q0,-436 -94,-444 C-92,-470 -90,-500 -90,-540 C-90,-600 -92,-680 -88,-736Z';
  let s = `<path d="M-26,-790 L26,-790 L28,-740 Q0,-728 -28,-740Z" fill="${COR.peleSh}"/>`;  // pescoço
  s += `<clipPath id="tr"><path d="${p}"/></clipPath><path d="${p}" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>`;
  s += `<g clip-path="url(#tr)"><path d="M42,-760 C48,-650 52,-520 50,-430 L110,-430 L110,-760Z" fill="${COR.camSh}" opacity=".55"/></g>`;
  s += `<path d="${p}" fill="url(#trama)"/>`;
  s += `<path d="M-36,-750 Q0,-726 36,-750" fill="none" stroke="${COR.costura}" stroke-width="9" stroke-linecap="round"/>`;
  s += `<text x="0" y="-610" font-family="RC" font-weight="800" font-size="34" fill="${COR.texto}" fill-opacity=".85" text-anchor="middle" letter-spacing=".5">${o.arroba || '@seuarroba'}</text>`;
  return s;
}

// pose: { expr, olhar, inclina, bracos:[[ombro,cotovelo],[..]] (graus, 0 = pendurado), pernas:[[quadril,joelho],..], maos:[aberta?,aberta?], corpo: graus }
export function svg(o = {}) {
  o = { expr: 'neutro', bracos: [[6, 0], [6, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, maos: [false, false], ...o };
  const bE = braco(o, -1, o.bracos[0]), bD = braco(o, 1, o.bracos[1]);
  const corpo = `<g transform="rotate(${o.corpo} 0 -300)">${bermuda()}${bE.braco}${bD.braco}${tronco(o)}${bE.manga}${bD.manga}${cabeca(o)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<defs><style>@font-face{font-family:RC;font-weight:800;src:url(${o.fontURL || ''});}</style>
<pattern id="trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#000" stroke-opacity=".09" stroke-width="1.5"/></pattern></defs>
<g stroke-linecap="round" stroke-linejoin="round">${perna(-1, o.pernas[0])}${perna(1, o.pernas[1])}${corpo}</g></svg>`;
}
