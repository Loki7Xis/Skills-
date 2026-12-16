// TAINÁ: boneco 2D de recorte (SVG gerado por código), no estilo de referência.
// Origem: chão, entre os pés. y negativo para cima. Altura total ≈ 1000 u.
// Luz principal vem de trás/esquerda (janela): sombra lateral do lado direito.

import { vista, FILTRO, longe, cabecaLado, cabecaCostas, pePerfil } from './vista.mjs';
export { pulso, vistaPara } from './vista.mjs';

export const VB = { x: -620, y: -1260, w: 1240, h: 1300 };

const COR = {
  pele: '#C27A48', peleSh: '#A0603A', peleLn: '#7a4424', peleLt: '#DB9765', unha: '#E8BFA2',
  cab: '#1C1412', cabLn: '#0d0908', cabHi: '#4e3a32',
  cam: '#4DB3A4', camSh: '#378a7e', camLn: '#25665d', costura: '#2f7a70', texto: '#173f3a',
  ber: '#3E5A86', berSh: '#2f4569', berLn: '#1f2f4a',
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

// cabelo ondulado DE PERFIL (+x = frente): franja curta na testa, volume descendo atrás da orelha até o queixo, pontas em onda
function cabeloPerfil(cy, vd) {
  const Y = v => n(cy + v);
  let onda = ''; const x0 = -18, x1 = -132, yb = 100; for (let i = 1; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6, xm = x0 + (x1 - x0) * (i - .5) / 6; onda += ` Q${n(xm)},${Y(yb + 16)} ${n(x)},${Y(yb)}`; }
  let s = `<path d="M96,${Y(-46)} Q78,${Y(-74)} 46,${Y(-66)} Q30,${Y(-42)} 14,${Y(-62)} Q-2,${Y(-46)} -6,${Y(-20)} Q-10,${Y(20)} -16,${Y(56)} Q-22,${Y(84)} -18,${Y(yb)}${onda} C-150,${Y(40)} -142,${Y(-70)} -98,${Y(-116)} C-52,${Y(-152)} 40,${Y(-150)} 82,${Y(-114)} C100,${Y(-96)} 108,${Y(-70)} 96,${Y(-46)}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
  for (const [x, y] of [[-40, -40], [-72, -30], [-104, -10]]) s += `<path d="M${x},${Y(y)} q-14,30 0,64 q10,22 -4,42" fill="none" stroke="${COR.cabHi}" stroke-width="5" stroke-linecap="round" opacity=".5"/>`;
  s += `<path d="M-74,${Y(-112)} Q-24,${Y(-140)} 40,${Y(-126)}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".8"/>`;
  if (vd < 0) s += `<g transform="translate(36 ${Y(-100)}) rotate(14)"><rect x="-20" y="-7" width="40" height="14" rx="7" fill="#F2C94C" stroke="#a7811c" stroke-width="3"/><circle cx="-8" cy="0" r="3" fill="#fff" opacity=".7"/></g>`;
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

// cabelo ondulado na altura do queixo, presilha e óculos — perfil e costas
const PE = (an, d) => pePerfil(an, d, COR.pele, COR.peleLn);
const onda = (cy, x0, x1, y) => { let p = ''; const nn = 6; for (let i = 1; i <= nn; i++) { const x = x0 + (x1 - x0) * i / nn, xm = x0 + (x1 - x0) * (i - .5) / nn; p += ` Q${xm},${y + 16} ${x},${y}`; } return p; };
const P_CAB = {
  COR, EXPR, HEAD,
  cabeloLado: cy => `<path d="M-4,${cy - 30} Q-2,${cy + 30} -10,${cy + 96} L-20,${cy + 100}${onda(cy, -20, -128, cy + 100)} C-146,${cy + 40} -136,${cy - 70} -98,${cy - 112} C-60,${cy - 148} 30,${cy - 150} 76,${cy - 112} C96,${cy - 92} 104,${cy - 64} 102,${cy - 40} Q72,${cy - 60} 40,${cy - 56} Q12,${cy - 50} -4,${cy - 30}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-70,${cy - 110} Q-20,${cy - 140} 40,${cy - 124}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    ${[0, 1, 2].map(i => `<path d="M${-110 + i * 30},${cy - 40 + i * 10} q-14,30 0,64 q10,20 -4,40" fill="none" stroke="${COR.cabHi}" stroke-width="5" stroke-linecap="round" opacity=".5"/>`).join('')}
    <g transform="translate(20 ${cy - 102}) rotate(10)"><rect x="-20" y="-7" width="40" height="14" rx="7" fill="#F2C94C" stroke="#a7811c" stroke-width="3"/><circle cx="-8" cy="0" r="3" fill="#fff" opacity=".7"/></g>`,
  extraLado: cy => `<ellipse cx="62" cy="${cy + 40}" rx="14" ry="8" fill="#e8846e" opacity=".35"/><g fill="none" stroke="#3a2a22" stroke-width="4.5"><path d="M58,${cy - 14} a16,22 0 1,0 18,0 Z"/><path d="M54,${cy + 2} L-2,${cy - 4}"/></g><path d="M62,${cy - 8} q4,-6 10,-6" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>`,
  cabeloCostas: cy => `<path d="M-118,${cy + 92}${onda(cy, -118, 118, cy + 92)} C140,${cy + 20} 136,${cy - 80} 96,${cy - 118} C60,${cy - 150} -60,${cy - 150} -96,${cy - 118} C-136,${cy - 80} -140,${cy + 20} -118,${cy + 92}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-58,${cy - 120} Q0,${cy - 142} 50,${cy - 122}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    ${[-80, -40, 0, 40, 80].map(x => `<path d="M${x * .6},${cy - 100} q${x * .3},60 ${x * .2},120 q-8,30 4,50" fill="none" stroke="${COR.cabHi}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`).join('')}
    <g transform="translate(-66 ${cy - 88}) rotate(-25)"><rect x="-20" y="-7" width="40" height="14" rx="7" fill="#F2C94C" stroke="#a7811c" stroke-width="3"/></g>`,
};

const JAL = { cor: '#f3f5f4', sh: '#c8d2d4', ln: '#7f8c90' };
// fone de ouvido grande (arco + conchas), desenhado por cima do cabelo
function fone(o, cx, cy, vd, lado, costas) {
  const ar = '#2b2e35', arLn = '#121318', ac = '#4DB3A4';
  const concha = (x, w) => `<rect x="${x - w / 2}" y="${cy - 30}" width="${w}" height="${86}" rx="${w / 2.2}" fill="${ar}" stroke="${arLn}" stroke-width="5"/><rect x="${x - w / 2 + 6}" y="${cy - 18}" width="${Math.max(4, w - 12)}" height="62" rx="${w / 3}" fill="#3c414b"/><circle cx="${x}" cy="${cy + 13}" r="${Math.min(10, w / 4)}" fill="${ac}" opacity=".9"/>`;
  if (lado) { const ex = cx - vd * 42;
    return `<path d="M${ex},${cy - 22} C${ex - vd * 4},${cy - 80} ${ex + vd * 2},${cy - 128} ${ex + vd * 16},${cy - 146}" fill="none" stroke="${arLn}" stroke-width="22" stroke-linecap="round"/><path d="M${ex},${cy - 22} C${ex - vd * 4},${cy - 80} ${ex + vd * 2},${cy - 128} ${ex + vd * 16},${cy - 146}" fill="none" stroke="${ar}" stroke-width="14" stroke-linecap="round"/>` + `<ellipse cx="${ex}" cy="${cy + 14}" rx="40" ry="50" fill="${ar}" stroke="${arLn}" stroke-width="5"/><ellipse cx="${ex}" cy="${cy + 14}" rx="27" ry="36" fill="#3c414b"/><circle cx="${ex}" cy="${cy + 14}" r="11" fill="${ac}"/>`; }
  const band = `M${cx - 120},${cy - 8} C${cx - 132},${cy - 150} ${cx + 132},${cy - 150} ${cx + 120},${cy - 8}`;
  let s = `<path d="${band}" fill="none" stroke="${arLn}" stroke-width="24" stroke-linecap="round"/><path d="${band}" fill="none" stroke="${ar}" stroke-width="15" stroke-linecap="round"/>`;
  for (const sd of [-1, 1]) { const longe = !costas && vd && sd === vd; s += concha(cx + sd * (longe ? 112 : 122), longe ? 26 : 44); }
  return s;
}
function extrasCabeca(o, cx, cy, fx, vd, lado) {
  let s = '';
  if (o.rubor) for (const sd of [-1, 1]) if (!(lado && sd === vd)) s += `<ellipse cx="${(lado ? fx - vd * 40 : fx + sd * 46)}" cy="${cy + 42}" rx="${22}" ry="${12}" fill="#e2404a" opacity="${(.55 * o.rubor).toFixed(2)}"/>`;
  if (o.embaca) { const op = (.72 * o.embaca).toFixed(2);
    if (lado) s += `<ellipse cx="${fx - vd * 27}" cy="${cy + 8}" rx="15" ry="22" fill="#eef3f5" opacity="${op}"/>`;
    else for (const sd of [-1, 1]) s += `<ellipse cx="${fx + sd * (sd === vd ? 20 : 27)}" cy="${cy + 8}" rx="${sd === vd ? 15 : 22}" ry="22" fill="#eef3f5" opacity="${op}"/>`; }
  if (o.sangue) { const k = Math.min(1, o.sangue), nx = lado ? cx + vd * (100 + 6) : fx + 9, y0 = cy + 37, y1 = y0 + 8 + 64 * k;
    s += `<path d="M${nx},${y0} C${nx + 3},${y0 + 12} ${nx - 4},${(y0 + y1) / 2} ${nx + 1},${y1}" fill="none" stroke="#7a0a12" stroke-width="10" stroke-linecap="round"/><path d="M${nx},${y0} C${nx + 3},${y0 + 12} ${nx - 4},${(y0 + y1) / 2} ${nx + 1},${y1}" fill="none" stroke="#c4141f" stroke-width="6" stroke-linecap="round"/><circle cx="${nx + 1}" cy="${y1 + 3}" r="${5 + 2 * k}" fill="#c4141f" stroke="#7a0a12" stroke-width="2"/><path d="M${nx - 1},${y0 + 6} l0,10" stroke="#ff8a8a" stroke-width="2" stroke-linecap="round" opacity=".8"/>`; }
  if (o.fone) s += fone(o, cx, cy, vd, lado, false);
  return s;
}

function cabeca(o) {
  if (o.vista === 'costas') { const { cy } = HEAD; return cabecaCostas(o, P_CAB) + (o.fone ? `<g transform="rotate(${-(o.inclina || 0)} 0 ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})">${fone(o, 0, cy, 0, false, true)}</g>` : ''); }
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
  // topo ondulado com risca de lado, franja caindo de um lado e presilha
  s += `<path d="M${cx - 106},${cy + 6} C${cx - 122},${cy - 70} ${cx - 82},${cy - 140} ${cx - 6},${cy - 140} C${cx + 74},${cy - 142} ${cx + 124},${cy - 84} ${cx + 108},${cy + 6}
    L${cx + 98},${cy + 4} C${cx + 98},${cy - 32} ${cx + 82},${cy - 60} ${cx + 50},${cy - 66} Q${cx + 20},${cy - 40} ${cx - 10},${cy - 66} Q${cx - 50},${cy - 30} ${cx - 72},${cy - 20} C${cx - 86},${cy - 8} ${cx - 94},${cy + 2} ${cx - 98},${cy + 10}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M${cx - 58},${cy - 112} Q${cx - 20},${cy - 134} ${cx + 30},${cy - 124}" fill="none" stroke="${COR.cabHi}" stroke-width="8" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M${cx - 8},${cy - 138} Q${cx - 2},${cy - 100} ${cx - 10},${cy - 66}" fill="none" stroke="${COR.cabLn}" stroke-width="4" opacity=".5"/>`;
  s += `<g transform="translate(${cx + 66} ${cy - 88}) rotate(25)"><rect x="-20" y="-7" width="40" height="14" rx="7" fill="#F2C94C" stroke="#a7811c" stroke-width="3"/><circle cx="-8" cy="0" r="3" fill="#fff" opacity=".7"/></g>`;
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
  for (const sd of [-1, 1]) if (!(lado && sd === vd)) s += `<ellipse cx="${fx + sd * 46}" cy="${cy + 40}" rx="16" ry="9" fill="#e8846e" opacity=".35"/>`;
  if (lado) s += `<g fill="none" stroke="#3a2a22" stroke-width="4.5"><ellipse cx="${fx - vd * 27}" cy="${cy + 8}" rx="17" ry="24"/><path d="M${fx - vd * 44},${cy + 4} L${cx - vd * 36},${cy + 4}"/></g><path d="M${fx - vd * 34},${cy - 4} q6,-8 12,-8" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>`;
  else { const L = sd => ({ x: fx + sd * (sd === vd ? 20 : 27), rx: sd === vd ? 17 : 24 }), A = L(-1), B = L(1);
    s += `<g fill="none" stroke="#3a2a22" stroke-width="4.5"><ellipse cx="${A.x}" cy="${cy + 8}" rx="${A.rx}" ry="24"/><ellipse cx="${B.x}" cy="${cy + 8}" rx="${B.rx}" ry="24"/><path d="M${A.x + A.rx - 1},${cy + 6} Q${(A.x + B.x) / 2},${cy - 1} ${B.x - B.rx + 1},${cy + 6}"/>${vd !== -1 ? `<path d="M${A.x - A.rx},${cy + 4} L${cx - 92},${cy - 4}"/>` : ''}${vd !== 1 ? `<path d="M${B.x + B.rx},${cy + 4} L${cx + 92},${cy - 4}"/>` : ''}</g>`;
    s += `<g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"><path d="M${A.x - 13},${cy - 4} q6,-8 14,-8"/><path d="M${B.x - 13},${cy - 4} q6,-8 14,-8"/></g>`; }
  if (lado) s += `<circle cx="${cx - vd * 42}" cy="${cy + 42}" r="9" fill="none" stroke="#E7C04F" stroke-width="4"/>`;
  else for (const sd of [-1, 1]) if (sd !== vd) s += `<circle cx="${cx + sd * 100}" cy="${cy + 44}" r="9" fill="none" stroke="#E7C04F" stroke-width="4"/>`;
  s += extrasCabeca(o, cx, cy, fx, vd, lado);
  return s + '</g>';
}

function cabeloTras(o) {
  const { cx, cy } = HEAD; let s = `<g transform="rotate(${o.inclina || 0} ${cx} ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})">`;
  let p = `M${cx - 100},${cy - 60}`;
  for (let i = 0; i <= 5; i++) { const y = cy - 40 + i * 26, x = cx - 128 - 10 * Math.sin(i * 1.4); p += ` Q${x - 12},${y + 6} ${x},${y + 13}`; }
  p += ` Q${cx - 112},${cy + 112} ${cx - 86},${cy + 100} L${cx + 86},${cy + 100} Q${cx + 112},${cy + 112} ${cx + 120},${cy + 92}`;
  for (let i = 5; i >= 0; i--) { const y = cy - 40 + i * 26, x = cx + 128 + 10 * Math.sin(i * 1.4 + .6); p += ` Q${x + 12},${y + 6} ${x},${y - 13}`; }
  s += `<path d="${p} L${cx + 100},${cy - 60}Z" fill="${COR.cab}" stroke="${COR.cabLn}" stroke-width="6" stroke-linejoin="round"/>`;
  for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) s += `<path d="M${cx + sd * (110 + i * 8)},${cy - 10 + i * 50} q${sd * 14},20 0,38" fill="none" stroke="${COR.cabHi}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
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
  let braco = `<path d="${t1} ${t2}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${t1} ${t2}" fill="${COR.pele}"/><path d="${sombraTubo(sh, el, BRACO.r, BRACO.r)} ${sombraTubo(el, wr, BRACO.r, BRACO.r)}" fill="${COR.peleSh}" opacity=".5"/>` + mao(wr, ang, sd, o.maos && o.maos[sc < 0 ? 0 : 1]);
  if (o.jaleco) { const R2 = BRACO.r * 1.55, pun = mv(el, d2, BRACO.b - 14), m1 = tubo(sh, el, R2, R2), m2 = tubo(el, pun, R2, R2 * .95);
    braco = `<path d="${m1} ${m2}" fill="${JAL.ln}" stroke="${JAL.ln}" stroke-width="7"/><path d="${m1} ${m2}" fill="${JAL.cor}"/><path d="${sombraTubo(sh, el, R2, R2)} ${sombraTubo(el, pun, R2, R2)}" fill="${JAL.sh}" opacity=".8"/><path d="${tubo(mv(pun, d2, -16), pun, R2 * .97, R2 * .97)}" fill="none" stroke="${JAL.ln}" stroke-width="3" opacity=".7"/>` + mao(wr, ang, sd, o.maos && o.maos[sc < 0 ? 0 : 1]);
    return { braco, manga: '' }; }
  // manga: calota arredondada que gira com o braço
  const rot = -sd * a1;
  const manga = `<g transform="translate(${sh[0]} ${sh[1]}) rotate(${n(rot)}) scale(${sd} 1)">
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 38,50 36,64 Q34,76 20,77 Q-6,80 -24,76 Q-34,72 -33,58 Q-38,10 -34,-30Z" fill="${sh[0] > 0 ? COR.camSh : COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>
    <path d="M-34,-30 C0,-40 34,-22 38,6 C40,30 38,50 36,64 Q34,76 20,77 Q-6,80 -24,76 Q-34,72 -33,58 Q-38,10 -34,-30Z" fill="url(#trama)"/>
    <path d="M-31,63 Q2,68 35,62" stroke="${COR.costura}" stroke-width="4" opacity=".7"/>
    <path d="M-12,-26 C-26,-6 -26,28 -12,50" fill="none" stroke="${COR.costura}" stroke-width="6" stroke-linecap="round"/></g>`;
  return { braco, manga };
}

// calça jeans + tênis branco (roupa da faculdade)
let CALCA = false;
const JEANS = { c: '#34507e', sh: '#263c60', ln: '#18263e', hi: '#5c7bab', tenis: '#f4f2ee', tenisSh: '#cfccc4', tenisLn: '#5a5650', sola: '#d9d5cc', faixa: '#4DB3A4' };
function calcaTenis(hp, kn, an, d2, sd, V) {
  const J = JEANS, r = PERNA.r * 1.22, bar = mv(an, d2, V.t === 'lado' ? -6 : -26), tp = `${tubo(hp, kn, r, r)} ${tubo(kn, bar, r, r * 1.02)}`;
  let s = `<path d="${tp}" fill="${J.ln}" stroke="${J.ln}" stroke-width="7"/><path d="${tp}" fill="${J.c}"/><path d="${sombraTubo(hp, kn, r, r)} ${sombraTubo(kn, bar, r, r)}" fill="${J.sh}" opacity=".75"/><path d="${tp}" fill="url(#trama)"/>`;
  s += `<path d="${tubo(mv(bar, d2, -14), bar, r * 1.02, r * 1.02)}" fill="none" stroke="${J.hi}" stroke-width="3" opacity=".7"/>`;               // barra dobrada
  s += `<path d="M${n(kn[0] - sd * 6)},${n(kn[1] - 10)} q${sd * 8},10 0,22" fill="none" stroke="${J.ln}" stroke-width="3" opacity=".5"/>`;              // vinco do joelho
  if (V.t === 'lado') { const d = V.d;
    return s + `<g transform="translate(${n(an[0])} ${n(an[1])}) scale(${d} 1)"><path d="M-26,-20 Q-36,12 -24,22 L56,22 Q68,10 48,-4 Q24,-12 18,-22Z" fill="${J.tenis}" stroke="${J.tenisLn}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-28,12 L62,12 Q64,22 56,24 L-22,24 Q-30,20 -28,12Z" fill="${J.sola}" stroke="${J.tenisLn}" stroke-width="3"/><path d="M-6,-6 Q16,-2 34,4" fill="none" stroke="${J.faixa}" stroke-width="6" stroke-linecap="round"/><path d="M14,-16 l10,8 M22,-12 l10,8" stroke="${J.tenisLn}" stroke-width="2.5" stroke-linecap="round"/></g>`; }
  const fx = an[0] + sd * 6, fy = an[1];
  s += `<path d="M${n(fx - 30)},${n(fy - 30)} Q${n(fx - 40)},${n(fy + 6)} ${n(fx - 30)},${n(fy + 16)} L${n(fx + 30)},${n(fy + 16)} Q${n(fx + 40)},${n(fy + 6)} ${n(fx + 30)},${n(fy - 30)} Q${n(fx)},${n(fy - 40)} ${n(fx - 30)},${n(fy - 30)}Z" fill="${J.tenis}" stroke="${J.tenisLn}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<path d="M${n(fx + 8)},${n(fy - 30)} Q${n(fx + 30)},${n(fy - 26)} ${n(fx + 32)},${n(fy + 4)}" fill="none" stroke="${J.tenisSh}" stroke-width="10" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M${n(fx - 36)},${n(fy + 4)} L${n(fx + 36)},${n(fy + 4)} L${n(fx + 33)},${n(fy + 18)} L${n(fx - 33)},${n(fy + 18)}Z" fill="${J.sola}" stroke="${J.tenisLn}" stroke-width="3"/>`;
  s += `<path d="M${n(fx - 11)},${n(fy - 24)} l22,0 M${n(fx - 12)},${n(fy - 16)} l24,0 M${n(fx - 12)},${n(fy - 8)} l24,0" stroke="${J.tenisLn}" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M${n(fx + sd * 22)},${n(fy - 20)} q${sd * 8},10 ${sd * 2},20" fill="none" stroke="${J.faixa}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
}
function perna(sd, pose, V) {
  const [a1, a2] = pose, hp = [V.quadrilX(sd), QUADRIL.y]; sd = V.sg(sd);
  const d1 = dir(a1, sd), kn = V.chao && V.t !== 'lado' ? [hp[0] + sd * 30, hp[1] + 16] : V.agacha && V.t !== 'lado' ? [hp[0] + sd * 34, hp[1] + 26] : V.sentado && V.t !== 'lado' ? [hp[0] + sd * 16, hp[1] + 42] : mv(hp, d1, PERNA.a * (1 - .5 * Math.min(1, pose[2] || 0))), d2 = dir(a1 - a2, sd), an = V.chao && V.t !== 'lado' ? [kn[0] + sd * 10, kn[1] + 26] : mv(kn, d2, PERNA.b);
  const tp = `${tubo(hp, kn, PERNA.r, PERNA.r)} ${tubo(kn, an, PERNA.r, PERNA.r * .92)}`;
  if (CALCA) return calcaTenis(hp, kn, an, d2, sd, V);
  let s = `<path d="${tp}" fill="${COR.peleLn}" stroke="${COR.peleLn}" stroke-width="7"/><path d="${tp}" fill="${COR.pele}"/>`;
  s += `<path d="${sombraTubo(hp, kn, PERNA.r, PERNA.r)} ${sombraTubo(kn, an, PERNA.r, PERNA.r)}" fill="${COR.peleSh}" opacity=".5"/>`;
  if (V.t === 'lado') return s + PE(an, V.d);
  const fx = an[0] + sd * 6, fy = an[1];
  s += `<path d="M${n(fx - 22)},${n(fy - 22)} C${n(fx - 26)},${n(fy - 6)} ${n(fx - 38)},${n(fy + 6)} ${n(fx - 30)},${n(fy + 14)} Q${n(fx)},${n(fy + 20)} ${n(fx + 30)},${n(fy + 14)} C${n(fx + 38)},${n(fy + 6)} ${n(fx + 26)},${n(fy - 6)} ${n(fx + 22)},${n(fy - 22)}Z" fill="${COR.pele}" stroke="${COR.peleLn}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<path d="M${n(fx - 17)},${n(fy + 14)} l0,-8 M${n(fx - 6)},${n(fy + 16)} l0,-9 M${n(fx + 5)},${n(fy + 16)} l0,-9 M${n(fx + 16)},${n(fy + 14)} l0,-8" stroke="${COR.peleLn}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function bermuda() {
  if (CALCA) { const J = JEANS, p = 'M-84,-458 Q0,-466 84,-458 Q92,-390 96,-290 Q52,-284 8,-292 Q3,-322 0,-352 Q-3,-322 -8,-292 Q-52,-284 -96,-290 Q-92,-390 -84,-458Z';
    return `<path d="${p}" fill="${J.c}" stroke="${J.ln}" stroke-width="3.5"/><path d="M30,-460 Q60,-462 84,-458 Q92,-390 96,-290 Q66,-290 36,-290Z" fill="${J.sh}" opacity=".6"/><path d="${p}" fill="url(#trama)"/><path d="M-84,-446 L84,-446" stroke="#5a3b22" stroke-width="12"/><rect x="-12" y="-453" width="24" height="14" rx="3" fill="#c9a35b" stroke="#5a3b22" stroke-width="2"/><path d="M0,-438 L0,-356" stroke="${J.ln}" stroke-width="3.5" opacity=".6"/><path d="M-70,-430 Q-50,-410 -30,-430 M70,-430 Q50,-410 30,-430" fill="none" stroke="${J.hi}" stroke-width="3" opacity=".6"/>`; }
  const p = 'M-82,-458 Q0,-466 82,-458 Q90,-390 92,-300 Q52,-284 8,-292 Q3,-322 0,-352 Q-3,-322 -8,-292 Q-52,-284 -92,-300 Q-90,-390 -82,-458Z';
  return `<path d="${p}" fill="${COR.ber}" stroke="${COR.berLn}" stroke-width="3.5"/><path d="M30,-460 Q60,-462 82,-458 Q90,-390 92,-300 Q66,-290 36,-290Z" fill="${COR.berSh}" opacity=".6"/><path d="${p}" fill="url(#trama)"/>
    <path d="M0,-444 L0,-354" stroke="${COR.berLn}" stroke-width="4" opacity=".6"/><path d="M-82,-444 L82,-444" stroke="${COR.berLn}" stroke-width="3" opacity=".35"/>`;
}

function jaleco(V) {
  const J = JAL, contorno = 'M-40,-756 Q-80,-750 -94,-722 C-100,-660 -100,-520 -102,-330 Q-50,-322 0,-324 Q50,-322 102,-330 C100,-520 100,-660 94,-722 Q80,-750 40,-756 Z';
  let s = `<path d="${contorno}" fill="${J.cor}" stroke="${J.ln}" stroke-width="4"/><path d="M48,-752 C60,-640 62,-480 64,-328 L104,-330 C100,-520 100,-660 94,-722 Q80,-750 48,-752Z" fill="${J.sh}" opacity=".75"/>`;
  if (V.t === 'costas') return s + `<path d="M0,-740 L0,-330" stroke="${J.ln}" stroke-width="3" opacity=".6"/><path d="M-60,-470 L60,-470" stroke="${J.ln}" stroke-width="3" opacity=".45"/>`;
  if (V.t === 'lado') { const f = V.d * 62; return s + `<path d="M${f},-748 L${f + V.d * 8},-560 L${f + V.d * 4},-330" fill="none" stroke="${J.ln}" stroke-width="4"/><path d="M${f - V.d * 30},-748 L${f + V.d * 4},-640" fill="none" stroke="${J.ln}" stroke-width="3" opacity=".7"/><rect x="${f - V.d * 70 - 26}" y="-470" width="52" height="44" rx="4" fill="none" stroke="${J.ln}" stroke-width="3" opacity=".7"/>`; }
  // frente/3-4: abertura no meio mostrando a camiseta verde-água, lapelas, bolsos, caneta
  s += `<path d="M-36,-752 Q0,-740 36,-752 L20,-560 L8,-330 L-8,-330 L-20,-560Z" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="3"/><path d="M-36,-752 Q0,-740 36,-752 L20,-560 L8,-330 L-8,-330 L-20,-560Z" fill="url(#trama)"/>`;
  s += `<path d="M-36,-752 L-60,-660 L-20,-560 M36,-752 L60,-660 L20,-560" fill="${J.cor}" stroke="${J.ln}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M-20,-560 L-8,-330 M20,-560 L8,-330" stroke="${J.ln}" stroke-width="4"/>`;
  for (const y of [-520, -440]) s += `<circle cx="-30" cy="${y}" r="6" fill="#fff" stroke="${J.ln}" stroke-width="2.5"/>`;
  s += `<rect x="38" y="-650" width="44" height="40" rx="4" fill="none" stroke="${J.ln}" stroke-width="3"/><rect x="50" y="-676" width="7" height="34" rx="3" fill="#2f6fb8"/><rect x="62" y="-670" width="6" height="28" rx="3" fill="#c0392b"/>`;
  s += `<rect x="-86" y="-430" width="54" height="48" rx="5" fill="none" stroke="${J.ln}" stroke-width="3"/><rect x="34" y="-430" width="54" height="48" rx="5" fill="none" stroke="${J.ln}" stroke-width="3"/>`;
  s += `<g transform="translate(-60 -640)"><rect x="-22" y="-14" width="44" height="28" rx="4" fill="#fff" stroke="#2f6fb8" stroke-width="3"/><rect x="-18" y="-10" width="12" height="14" fill="#c9a07a"/><path d="M-2,-6 L16,-6 M-2,2 L12,2" stroke="#2f6fb8" stroke-width="3"/></g>`;
  return s;
}
function tronco(o, V) {
  const p = 'M-34,-752 Q0,-736 34,-752 Q76,-748 88,-724 C94,-680 92,-600 92,-540 C92,-500 94,-470 94,-452 Q94,-440 80,-438 Q0,-430 -80,-438 Q-94,-440 -94,-452 C-94,-470 -92,-500 -92,-540 C-92,-600 -94,-680 -88,-724 Q-76,-748 -34,-752Z';
  let s = `<path d="M-26,-790 L26,-790 L28,-740 Q0,-728 -28,-740Z" fill="${COR.peleSh}"/>`;  // pescoço
  s += `<clipPath id="tr"><path d="${p}"/></clipPath><path d="${p}" fill="${COR.cam}" stroke="${COR.camLn}" stroke-width="3.5"/>`;
  s += `<g clip-path="url(#tr)"><path d="M42,-760 C48,-650 52,-520 50,-430 L110,-430 L110,-760Z" fill="${COR.camSh}" opacity=".55"/></g>`;
  s += `<path d="${p}" fill="url(#trama)"/>`;
  if (V.t === 'costas') { s += `<path d="M-64,-746 L88,-470" stroke="#6b4a30" stroke-width="16" stroke-linecap="round"/><path d="M-64,-746 L88,-470" stroke="#8a6340" stroke-width="7" stroke-linecap="round"/>`; return s; }
  if (V.t === 'lado') { s += `<path d="M10,-750 L-10,-460" stroke="#6b4a30" stroke-width="16" stroke-linecap="round"/><path d="M10,-750 L-10,-460" stroke="#8a6340" stroke-width="7" stroke-linecap="round"/>`; return s; }
  s += `<path d="M-36,-750 Q0,-726 36,-750" fill="none" stroke="${COR.costura}" stroke-width="9" stroke-linecap="round"/>`;
  s += `<path d="M64,-746 L-88,-470" stroke="#6b4a30" stroke-width="16" stroke-linecap="round"/><path d="M64,-746 L-88,-470" stroke="#8a6340" stroke-width="7" stroke-linecap="round"/>`;
  s += `<rect x="-14" y="-618" width="16" height="12" rx="3" fill="#c9a35b" stroke="#6b4a30" stroke-width="2" transform="rotate(-61 -6 -612)"/>`;
  s += `<g transform="translate(-44 -660) rotate(-20)"><path d="M0,-14 Q12,0 0,14 Q-12,0 0,-14Z" fill="#6cc24a" stroke="#2f6d1f" stroke-width="2.5"/><path d="M0,-12 L0,12" stroke="#2f6d1f" stroke-width="2"/></g>`;
  if (o.arroba) s += `<text x="0" y="-610" font-family="RC" font-weight="800" font-size="34" fill="${COR.texto}" fill-opacity=".85" text-anchor="middle" letter-spacing=".5">${o.arroba}</text>`;
  return s;
}

// pose: { expr, olhar, inclina, bracos:[[ombro,cotovelo],[..]] (graus, 0 = pendurado), pernas:[[quadril,joelho],..], maos:[aberta?,aberta?], corpo: graus }
export function svg(o = {}) {
  o = { expr: 'neutro', bracos: [[6, 0], [6, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, maos: [false, false], ...o }; CALCA = !!o.calca;
  const V = vista(o), bE = braco(o, -1, o.bracos[0], V), bD = braco(o, 1, o.bracos[1], V), pE = perna(-1, o.pernas[0], V), pD = perna(1, o.pernas[1], V);
  const tr = `<g transform="${V.troncoT}">${bermuda()}${tronco(o, V)}${o.jaleco ? jaleco(V) : ''}</g>`, cab = cabeca(o);
  let pernas = pE + pD, corpo;
  if (V.t === 'frente' || V.t === 'costas') corpo = `${V.t === 'frente' || V.t === 'tq' ? cabeloTras(o) : ''}${bE.braco}${bD.braco}${tr}${bE.manga}${bD.manga}${cab}`;
  else { const L = V.d, bP = L > 0 ? bE : bD, bL = L > 0 ? bD : bE, pP = L > 0 ? pE : pD, pL = L > 0 ? pD : pE;
    pernas = longe(V, L, pL) + pP; corpo = `${V.t === 'frente' || V.t === 'tq' ? cabeloTras(o) : ''}${longe(V, L, bL.braco + bL.manga)}${tr}${bP.braco}${bP.manga}${cab}`; }
  corpo = `<g transform="rotate(${o.corpo} 0 -300)">${corpo}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<defs><style>@font-face{font-family:RC;font-weight:800;src:url(${o.fontURL || ''});}</style>${FILTRO}
<pattern id="trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#000" stroke-opacity=".09" stroke-width="1.5"/></pattern></defs>
<g stroke-linecap="round" stroke-linejoin="round">${pernas}${corpo}</g></svg>`;
}
