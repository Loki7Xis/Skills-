// JÉSSICA (agente da DIVISA): boneco 2D de recorte (SVG gerado por código), no estilo de referência.
// Origem: chão, entre os pés. y negativo para cima. Altura total ≈ 1000 u.
// Luz principal vem de trás/esquerda (janela): sombra lateral do lado direito.

import { vista, FILTRO, longe, cabecaLado, cabecaCostas, pePerfil } from './vista.mjs';
export { pulso, vistaPara } from './vista.mjs';

export const VB = { x: -620, y: -1260, w: 1240, h: 1300 };

const COR = {
  pele: '#E9A774', peleSh: '#C98552', peleLn: '#995a33', peleLt: '#F8C493', unha: '#F1C9AE',
  cab: '#2E1E17', cabLn: '#150d09', cabHi: '#6a4a3c',
  cam: '#6E7480', camSh: '#555b68', camLn: '#3a3f4b', costura: '#4b515d', texto: '#2a2d36',
  ber: '#2B2E3A', berSh: '#1f212b', berLn: '#14151c', sapato: '#1c1d24', tela: '#7dffa0',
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

// cabelo preso DE PERFIL (+x = frente): calota puxada pra trás, mechas penteadas até o coque, coque no alto-atrás
function cabeloPerfil(cy) {
  const Y = v => n(cy + v);
  let s = `<circle cx="-30" cy="${Y(-160)}" r="46" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/><path d="M-58,${Y(-166)} Q-30,${Y(-196)} -2,${Y(-168)}" fill="none" stroke="${COR.cabHi}" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M94,${Y(-48)} Q66,${Y(-70)} 30,${Y(-62)} Q4,${Y(-52)} -6,${Y(-20)} L-10,${Y(12)} L-34,${Y(26)} Q-70,${Y(40)} -100,${Y(24)} C-122,${Y(-20)} -118,${Y(-102)} -62,${Y(-128)} C-12,${Y(-148)} 60,${Y(-138)} 92,${Y(-98)} Q106,${Y(-76)} 94,${Y(-48)}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
  for (const [x0, y0, x1, y1] of [[80, -76, -40, -130], [50, -66, -60, -118], [10, -50, -80, -92], [-4, -10, -88, -40]]) s += `<path d="M${x0},${Y(y0)} Q${(x0 + x1) / 2},${Y((y0 + y1) / 2 - 18)} ${x1},${Y(y1)}" fill="none" stroke="${COR.cabLn}" stroke-width="3.5" opacity=".5"/>`;
  s += `<path d="M-70,${Y(-104)} Q-20,${Y(-134)} 50,${Y(-118)}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".7"/>`;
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

// cabelo preso (coque) em perfil e de costas
const PE = (an, d) => pePerfil(an, d, COR.sapato, '#0c0c10');
const P_CAB = {
  COR, EXPR, HEAD,
  cabeloAtras: (cy, costas) => `<circle cx="${costas ? 8 : -46}" cy="${cy - (costas ? 168 : 150)}" r="46" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/><path d="M${costas ? -20 : -76},${cy - (costas ? 172 : 156)} Q${costas ? 8 : -46},${cy - (costas ? 200 : 186)} ${costas ? 36 : -16},${cy - (costas ? 174 : 160)}" fill="none" stroke="${COR.cabHi}" stroke-width="6" stroke-linecap="round" opacity=".7"/>`,
  cabeloLado: cy => `<path d="M-46,${cy + 80} C-112,${cy + 62} -124,${cy - 40} -98,${cy - 100} C-72,${cy - 144} 18,${cy - 148} 70,${cy - 112} C92,${cy - 92} 102,${cy - 62} 100,${cy - 40} Q62,${cy - 62} 24,${cy - 50} Q-6,${cy - 38} -18,${cy - 8} Q-22,${cy + 34} -46,${cy + 80}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-80,${cy - 96} Q-30,${cy - 132} 40,${cy - 116}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".7"/><path d="M-60,${cy - 40} Q-40,${cy - 90} 10,${cy - 110}" fill="none" stroke="${COR.cabLn}" stroke-width="4" opacity=".5"/>`,
  cabeloCostas: cy => `<path d="M-110,${cy + 24} C-120,${cy - 80} -70,${cy - 138} 0,${cy - 138} C70,${cy - 138} 120,${cy - 80} 110,${cy + 24} Q60,${cy + 46} 0,${cy + 50} Q-60,${cy + 46} -110,${cy + 24}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>
    ${[-80, -48, -16, 16, 48, 80].map(x => `<path d="M${x},${cy + 40} Q${x * .8},${cy - 60} ${8 + x * .12},${cy - 128}" fill="none" stroke="${COR.cabLn}" stroke-width="3.5" opacity=".45"/>`).join('')}<path d="M-70,${cy - 104} Q-30,${cy - 128} 10,${cy - 126}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".7"/>`,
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
  // cabelo liso preso: calota com risca de lado + coque no alto
  s += `<circle cx="${cx + 8}" cy="${cy - 168}" r="46" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6"/><path d="M${cx - 22},${cy - 170} Q${cx + 8},${cy - 200} ${cx + 38},${cy - 172}" fill="none" stroke="${COR.cabHi}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M${cx - 108},${cy + 10} C${cx - 116},${cy - 70} ${cx - 80},${cy - 132} ${cx},${cy - 136} C${cx + 80},${cy - 132} ${cx + 116},${cy - 70} ${cx + 108},${cy + 10}
    L${cx + 98},${cy + 6} C${cx + 96},${cy - 30} ${cx + 82},${cy - 56} ${cx + 52},${cy - 66} C${cx + 20},${cy - 76} ${cx - 20},${cy - 62} ${cx - 40},${cy - 52} C${cx - 70},${cy - 40} ${cx - 92},${cy - 20} ${cx - 98},${cy + 8}Z"
    fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M${cx - 18},${cy - 132} Q${cx - 10},${cy - 100} ${cx - 40},${cy - 56}" fill="none" stroke="${COR.cabLn}" stroke-width="4" opacity=".6"/>`;
  s += `<path d="M${cx - 70},${cy - 104} Q${cx - 30},${cy - 128} ${cx + 10},${cy - 126}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".7"/>`;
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
  if (!lado) s += `<path d="M${fx + 2},${cy + 24} q-8,9 2,13" fill="none" stroke="${COR.peleLn}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  s += `<g transform="translate(${lado ? cx + vd * 80 : fx + 2} ${cy + 58})${lado ? ` scale(${vd * .6} 1)` : ''}">${BOCA[o.boca || e.boca]}</g>`;
  for (const sd of [-1, 1]) if (e.olho === 'ponto' && !(lado && sd === vd)) s += `<path d="M${fx + sd * 34},${cy - 2} l${sd * 9},-6" stroke="${COR.olho}" stroke-width="4" stroke-linecap="round"/>`;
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
  const braco = `<path d="${t1} ${t2}" fill="${COR.camLn}" stroke="${COR.camLn}" stroke-width="7"/><path d="${t1} ${t2}" fill="${COR.cam}"/><path d="${sombraTubo(sh, el, BRACO.r, BRACO.r)} ${sombraTubo(el, wr, BRACO.r, BRACO.r)}" fill="${COR.camSh}" opacity=".6"/>` + mao(wr, ang, sd, o.maos && o.maos[sc < 0 ? 0 : 1]) + (o.detector && sc > 0 ? `<g transform="translate(${n(wr[0])} ${n(wr[1])}) rotate(${n(ang)})"><rect x="-24" y="20" width="48" height="78" rx="9" fill="#22252e" stroke="#0c0c10" stroke-width="4"/><rect x="-16" y="30" width="32" height="30" rx="4" fill="${COR.tela}"/><path d="M-12,50 l6,-8 l6,12 l6,-16 l6,10" stroke="#0b4d1c" stroke-width="3" fill="none"/><rect x="-4" y="-6" width="8" height="28" fill="#3a3d48"/></g>` : '');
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
  const d1 = dir(a1, sd), kn = V.sentado && V.t !== 'lado' ? [hp[0] + sd * 16, hp[1] + 42] : mv(hp, d1, PERNA.a * (1 - .5 * Math.min(1, pose[2] || 0))), d2 = dir(a1 - a2, sd), an = mv(kn, d2, PERNA.b);
  const tp = `${tubo(hp, kn, PERNA.r, PERNA.r)} ${tubo(kn, an, PERNA.r, PERNA.r * .92)}`;
  let s = `<path d="${tp}" fill="${COR.berLn}" stroke="${COR.berLn}" stroke-width="8"/><path d="${tp}" fill="${COR.ber}"/>`;
  s += `<path d="${sombraTubo(hp, kn, PERNA.r, PERNA.r)} ${sombraTubo(kn, an, PERNA.r, PERNA.r)}" fill="${COR.berSh}" opacity=".7"/>`;
  if (V.t === 'lado') return s + PE(an, V.d);
  const fx = an[0] + sd * 8, fy = an[1];
  s += `<path d="M${n(fx - 26)},${n(fy - 14)} Q${n(fx - 30)},${n(fy + 14)} ${n(fx - 22)},${n(fy + 18)} L${n(fx + 30)},${n(fy + 18)} Q${n(fx + 40)},${n(fy + 12)} ${n(fx + 26)},${n(fy - 14)}Z" fill="${COR.sapato}" stroke="#0c0c10" stroke-width="3.5"/>`;
  return s;
}

function bermuda() {
  const p = 'M-82,-458 Q0,-466 82,-458 Q90,-390 92,-300 Q52,-284 8,-292 Q3,-322 0,-352 Q-3,-322 -8,-292 Q-52,-284 -92,-300 Q-90,-390 -82,-458Z';
  return `<path d="${p}" fill="${COR.ber}" stroke="${COR.berLn}" stroke-width="3.5"/><path d="M30,-460 Q60,-462 82,-458 Q90,-390 92,-300 Q66,-290 36,-290Z" fill="${COR.berSh}" opacity=".6"/><path d="${p}" fill="url(#trama)"/>
    <path d="M0,-444 L0,-354" stroke="${COR.berLn}" stroke-width="4" opacity=".6"/><path d="M-82,-444 L82,-444" stroke="${COR.berLn}" stroke-width="3" opacity=".35"/>`;
}

function tronco(o, V) {
  const p = 'M-34,-752 Q0,-736 34,-752 Q76,-748 88,-724 C94,-680 92,-600 94,-520 C98,-440 104,-360 106,-300 Q104,-288 92,-288 Q0,-282 -92,-288 Q-104,-288 -106,-300 C-104,-360 -98,-440 -94,-520 C-92,-600 -94,-680 -88,-724 Q-76,-748 -34,-752Z';
  let s = `<path d="M-26,-790 L26,-790 L28,-740 Q0,-728 -28,-740Z" fill="${COR.peleSh}"/>`;  // pescoço
  s += `<clipPath id="tr"><path d="${p}"/></clipPath><path d="${p}" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>`;
  s += `<g clip-path="url(#tr)"><path d="M42,-760 C48,-650 52,-520 50,-430 L110,-430 L110,-760Z" fill="${COR.camSh}" opacity=".55"/></g>`;
  s += `<path d="${p}" fill="url(#trama)"/>`;
  if (!V.frontal) { s += V.t === 'costas' ? `<path d="M-40,-752 Q0,-736 40,-752 L38,-728 Q0,-714 -38,-728Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="3.5"/><path d="M0,-520 L0,-290" stroke="${COR.camLn}" stroke-width="5"/><path d="M-70,-470 L70,-470" stroke="${COR.camLn}" stroke-width="10" opacity=".6"/><circle cx="-50" cy="-470" r="6" fill="${COR.camLn}"/><circle cx="50" cy="-470" r="6" fill="${COR.camLn}"/>` : `<path d="M60,-748 L80,-700 L40,-690Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="4"/><path d="M-90,-470 L90,-470" stroke="${COR.camLn}" stroke-width="10" opacity=".6"/>`; return s; }
  s += `<path d="M-34,-750 L-4,-640 L0,-290 M34,-750 L4,-640" fill="none" stroke="${COR.camLn}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M-34,-750 L-60,-700 L-6,-642Z M34,-750 L60,-700 L6,-642Z" fill="${COR.camSh}" stroke="${COR.camLn}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M-22,-752 Q0,-700 22,-752" fill="#e8e4dc" stroke="${COR.camLn}" stroke-width="3"/>`;
  for (const y of [-600, -520, -440, -360]) s += `<circle cx="-16" cy="${y}" r="7" fill="${COR.camLn}"/>`;
  if (o.arroba) s += `<text x="0" y="-610" font-family="RC" font-weight="800" font-size="34" fill="${COR.texto}" fill-opacity=".85" text-anchor="middle" letter-spacing=".5">${o.arroba}</text>`;
  return s;
}

// pose: { expr, olhar, inclina, bracos:[[ombro,cotovelo],[..]] (graus, 0 = pendurado), pernas:[[quadril,joelho],..], maos:[aberta?,aberta?], corpo: graus }
export function svg(o = {}) {
  o = { expr: 'neutro', bracos: [[6, 0], [6, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, maos: [false, false], ...o };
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
