// Personagem @menteoculta — boneco vetorial (SVG) gerado por código.
// Origem: chão entre os pés (0,0); y para baixo positivo; altura total = 1000 u (= 1,72 m).
// Proporção ~6,4 cabeças. Expressividade principal nas sobrancelhas.

export const COR = {
  pele: { f: '#B9733F', sh: '#97572C', lt: '#D48C55', ln: '#6E3D1D' },
  cabelo: { f: '#1E1714', sh: '#0f0b09', hi: '#4a3a32', ln: '#0a0706' },
  camisa: { f: '#DDA43C', sh: '#B9822A', ln: '#86601C', cost: '#BD8E36' },
  short: { f: '#2F323C', sh: '#22242c', ln: '#121317', hi: '#43475a' },
  chinelo: { f: '#2D6FB8', sh: '#1f4f86', tira: '#F1EEE8' },
  olho: '#1f1614', boca: '#3a1d17',
};

export const VB = { x: -300, y: -1000, w: 600, h: 1040 };   // viewBox
export const UNIT = 1.72 / 905;

const H = { cx: 0, cy: -918, rx: 68, ry: 78 };              // cabeça
const SH = { y: -660, x: 84 };
const HEAD = { cy: -813, s: 1.3, sx: 1.0136, sy: .8836, face: 0 };   // crânio em círculo perfeito (raio 97 u)                         // cabeça desenhada no tamanho base e escalada (cartoon)                              // juntas dos ombros
const HIP = { y: -400, x: 41 };
const ARM = { L1: 140, L2: 137, w: [21, 21, 21, 20.5] };      // raios: ombro, cotovelo, cotovelo, pulso
const LEG = { L1: 180, L2: 174, w: [23.5, 23.5, 23.5, 23.5] };

const rad = d => d * Math.PI / 180;
const f = n => +n.toFixed(1);
const dirOf = (deg, s) => [s * Math.sin(rad(deg)), Math.cos(rad(deg))];   // 0 = pendurado; + = para fora
const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];

// tubo afunilado com pontas redondas
function tube(p0, p1, r0, r1) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `M${f(p0[0] + nx * r0)},${f(p0[1] + ny * r0)} L${f(p1[0] + nx * r1)},${f(p1[1] + ny * r1)} A${r1},${r1} 0 0 0 ${f(p1[0] - nx * r1)},${f(p1[1] - ny * r1)} L${f(p0[0] - nx * r0)},${f(p0[1] - ny * r0)} A${r0},${r0} 0 0 0 ${f(p0[0] + nx * r0)},${f(p0[1] + ny * r0)} Z`;
}
// faixa de sombra dentro do tubo, no lado oposto à luz
function tubeShade(p0, p1, r0, r1, side) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L;
  if (Math.sign(nx || 1) !== Math.sign(side)) { nx = -nx; ny = -ny; }
  const o0 = r0 * .42, o1 = r1 * .42;
  return tube([p0[0] + nx * o0, p0[1] + ny * o0], [p1[0] + nx * o1, p1[1] + ny * o1], r0 * .58, r1 * .58);
}

// ------------------------------------------------------------ expressões
// brow: [y interno, y externo, curva] (negativo = sobe). Pode ser por lado: {L:[...], R:[...]}
export const EXPR = {
  neutro:      { brow: [0, 0, -3], olho: 1, palp: 0, boca: 'neutro' },
  feliz:       { brow: [-4, 1, -5], olho: 1, palp: .15, boca: 'sorriso' },
  surpreso:    { brow: [-11, -8, -6], olho: 1.25, palp: 0, boca: 'o' },
  bravo:       { brow: [10, -6, 2], olho: 1, palp: .22, boca: 'bravo' },
  triste:      { brow: [-11, 6, 1], olho: 1, palp: .2, boca: 'triste' },
  preocupado:  { brow: [-9, 2, -1], olho: 1, palp: 0, boca: 'reto' },
  desconfiado: { brow: { L: [5, 3, 0], R: [-11, -9, -5] }, olho: 1, palp: .35, boca: 'lado' },
  cansado:     { brow: [1, 5, -1], olho: 1, palp: .55, boca: 'reto' },
  focado:      { brow: [6, 0, 0], olho: 1, palp: .25, boca: 'reto' },
  fechado:     { brow: [2, 2, -2], olho: 1, palp: 1, boca: 'neutro' },
};

const BOCA = {
  neutro: `<path d="M-13,0 Q0,4 13,-1" fill="none" stroke="${COR.boca}" stroke-width="4.5" stroke-linecap="round"/>`,
  sorriso: `<path d="M-19,-4 Q0,20 19,-4 Q0,4 -19,-4Z" fill="${COR.boca}" stroke="${COR.boca}" stroke-width="3" stroke-linejoin="round"/><path d="M-12,1 Q0,6 12,1" fill="none" stroke="#f4efe9" stroke-width="3.5" stroke-linecap="round"/>`,
  o: `<ellipse cx="0" cy="3" rx="8" ry="11" fill="${COR.boca}"/>`,
  bravo: `<path d="M-14,4 Q0,-3 14,4" fill="none" stroke="${COR.boca}" stroke-width="4.5" stroke-linecap="round"/>`,
  triste: `<path d="M-12,5 Q0,-4 12,5" fill="none" stroke="${COR.boca}" stroke-width="4.5" stroke-linecap="round"/>`,
  reto: `<path d="M-11,1 L11,1" fill="none" stroke="${COR.boca}" stroke-width="4.5" stroke-linecap="round"/>`,
  lado: `<path d="M-10,3 Q3,1 14,-5" fill="none" stroke="${COR.boca}" stroke-width="4.5" stroke-linecap="round"/>`,
  fala: `<path d="M-12,-2 Q0,12 12,-2 Q0,2 -12,-2Z" fill="${COR.boca}" stroke="${COR.boca}" stroke-width="3" stroke-linejoin="round"/>`,
};

// ------------------------------------------------------------ partes
function cabeca(o) {
  const { cx, cy, rx, ry } = H, L = o.luz, P = COR.pele, C = COR.cabelo;
  const e = EXPR[o.expr] || EXPR.neutro, lk = (o.olhar || 0) * 12, tilt = o.inclina || 0;
  let s = `<g transform="translate(0 ${HEAD.cy}) scale(${HEAD.s}) translate(0 ${-cy})"><g transform="rotate(${tilt} ${cx} ${cy + 70})">`;
  s += `<g transform="translate(${cx} ${cy}) scale(${HEAD.sx} ${HEAD.sy}) translate(${-cx} ${-cy})">`;
  // orelhas
  for (const sd of [-1, 1]) s += `<ellipse cx="${cx + sd * (rx + 2)}" cy="${cy + 10}" rx="9" ry="15" fill="${P.f}" stroke="${P.ln}" stroke-width="4"/><path d="M${cx + sd * (rx + 3)},${cy + 4} q${sd * 3},6 0,12" fill="none" stroke="${P.sh}" stroke-width="4" stroke-linecap="round"/>`;
  // crânio + sombra lateral (lua crescente do lado oposto à luz)
  s += `<clipPath id="hc"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${P.sh}"/>`;
  s += `<g clip-path="url(#hc)"><ellipse cx="${cx + L * 13}" cy="${cy - 4}" rx="${rx}" ry="${ry}" fill="${P.f}"/>`;
  s += `<ellipse cx="${cx + L * 30}" cy="${cy - 28}" rx="22" ry="16" fill="${P.lt}" opacity=".45"/>`;
  // sombra do cabelo na testa
  s += `<path d="M${cx - 64},${cy - 6} C${cx - 52},${cy - 44} ${cx - 30},${cy - 48} ${cx},${cy - 48} C${cx + 30},${cy - 50} ${cx + 52},${cy - 42} ${cx + 64},${cy - 8}" fill="none" stroke="${P.sh}" stroke-width="9" opacity=".55"/></g>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${P.ln}" stroke-width="4.5"/>`;
  // cabelo: high-top (bloco alto e reto) com laterais raspadas (degradê)
  s += `<path d="M${cx - 69},${cy + 4} C${cx - 72},${cy - 30} ${cx - 70},${cy - 52} ${cx - 64},${cy - 62} C${cx - 66},${cy - 96} ${cx - 64},${cy - 122} ${cx - 50},${cy - 134} Q${cx - 30},${cy - 144} ${cx - 14},${cy - 139} Q${cx},${cy - 146} ${cx + 14},${cy - 140} Q${cx + 32},${cy - 145} ${cx + 50},${cy - 134} C${cx + 64},${cy - 122} ${cx + 66},${cy - 96} ${cx + 64},${cy - 62} C${cx + 70},${cy - 52} ${cx + 72},${cy - 30} ${cx + 69},${cy + 4}
    L${cx + 62},${cy + 4} C${cx + 62},${cy - 20} ${cx + 58},${cy - 36} ${cx + 50},${cy - 46} C${cx + 30},${cy - 56} ${cx - 30},${cy - 56} ${cx - 50},${cy - 46} C${cx - 58},${cy - 36} ${cx - 62},${cy - 20} ${cx - 62},${cy + 4} Z"
    fill="${C.f}" stroke="${C.ln}" stroke-width="4.5" stroke-linejoin="round"/>`;
  // degradê nas laterais (pele aparecendo por baixo)
  for (const sd of [-1, 1]) s += `<path d="M${cx + sd * 66},${cy + 2} C${cx + sd * 68},${cy - 24} ${cx + sd * 66},${cy - 44} ${cx + sd * 60},${cy - 56}" fill="none" stroke="${P.sh}" stroke-width="7" stroke-linecap="round" opacity=".55"/>`;
  // brilho no topo e textura crespa
  s += `<path d="M${cx + L * 8},${cy - 132} Q${cx + L * 34},${cy - 136} ${cx + L * 50},${cy - 120}" fill="none" stroke="${C.hi}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
  for (let i = 0; i < 14; i++) { const x = cx - 48 + (i % 7) * 16 + (i > 6 ? 8 : 0), y = cy - 110 + (i > 6 ? 34 : 0); s += `<path d="M${x},${y} q4,-5 8,0" fill="none" stroke="${C.hi}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`; }
  s += `</g><g transform="translate(0 ${HEAD.face})">`;
  // rosto
  const fx = cx + lk, ey = cy + 4;
  for (const sd of [-1, 1]) {
    const ex = fx + sd * 25, sc = e.olho;
    s += `<ellipse cx="${ex}" cy="${ey}" rx="${7.5 * sc}" ry="${11 * sc}" fill="${COR.olho}"/>`;
    s += `<circle cx="${ex + 2.2 + (o.olhar || 0) * 2}" cy="${ey - 4 * sc}" r="${2.4 * sc}" fill="#fff" opacity=".9"/>`;
    if (e.palp > 0) { const ly = ey - 11 * sc - 2, lh = 22 * sc * e.palp + 2; s += `<rect x="${ex - 11}" y="${ly}" width="22" height="${lh}" fill="${P.f}"/><path d="M${ex - 9},${ly + lh} L${ex + 9},${ly + lh}" stroke="${P.ln}" stroke-width="3.5" stroke-linecap="round"/>`; }
    const b = Array.isArray(e.brow) ? e.brow : e.brow[sd < 0 ? 'L' : 'R'];
    const by = cy - 22, ix = fx + sd * 9, ox = fx + sd * 43;
    s += `<path d="M${ix},${by + b[0]} Q${(ix + ox) / 2},${by + (b[0] + b[1]) / 2 + b[2] - 4} ${ox},${by + b[1] + 2}" fill="none" stroke="${C.f}" stroke-width="11" stroke-linecap="round"/>`;
  }
  s += `<path d="M${fx - L * 2},${cy + 14} q${-L * 8},10 ${L * 3},14" fill="none" stroke="${P.ln}" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`;
  s += `<g transform="translate(${fx} ${cy + 44})">${BOCA[o.boca || e.boca]}</g>`;
  s += `<g transform="translate(${fx + 44} ${cy + 26}) rotate(-24)"><rect x="-19" y="-7.5" width="38" height="15" rx="7" fill="#F2D3AE" stroke="#B88D63" stroke-width="2.2"/><rect x="-6" y="-5.5" width="12" height="11" rx="2.5" fill="#E2B888"/><circle cx="-12" cy="-2" r="1" fill="#B88D63"/><circle cx="12" cy="2" r="1" fill="#B88D63"/></g>`;
  return s + '</g></g></g>';
}

function mao(w, ang, sd, o) {   // sd: -1 braço da esquerda da tela, +1 direita; polegar para o centro do corpo
  const P = COR.pele, L = o.luz;
  const t = `translate(${f(w[0])} ${f(w[1])}) rotate(${f(ang)}) scale(${sd * 1.0} .68)`;
  let s = `<g transform="${t}">`;
  s += `<path d="M-15,12 C-30,22 -33,44 -26,57 C-22,64 -14,61 -14,52 C-14,42 -12,32 -10,24 Z" fill="${P.f}" stroke="${P.ln}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M-19,0 C-22,24 -23,50 -20,76 C-17,94 0,99 9,95 C17,91 22,78 22,60 C22,38 20,18 18,0 Z" fill="${P.f}" stroke="${P.ln}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M${-L * sd > 0 ? 12 : -16},8 C${-L * sd > 0 ? 18 : -19},40 ${-L * sd > 0 ? 18 : -19},70 ${-L * sd > 0 ? 10 : -12},90" fill="none" stroke="${P.sh}" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
  s += `<path d="M-8,93 q1,-13 0,-26 M2,96 q1,-15 0,-30 M12,90 q1,-12 0,-24" fill="none" stroke="${P.ln}" stroke-width="2.8" stroke-linecap="round" opacity=".85"/>`;
  return s + '</g>';
}

function braco(o, sd, pose) {
  const P = COR.pele, W = COR.camisa, L = o.luz;
  const [a1, a2, ah] = pose;
  const sh = [sd * SH.x, SH.y], d1 = dirOf(a1, sd), el = add(sh, d1, ARM.L1);
  const d2 = dirOf(a1 + a2, sd), wr = add(el, d2, ARM.L2);
  const ang = Math.atan2(-d2[0], d2[1]) * 180 / Math.PI + (ah || 0) * sd;
  const sh0 = add(sh, d1, 30), sup = tube(sh0, el, ARM.w[0], ARM.w[1]), ant = tube(el, wr, ARM.w[2], ARM.w[3]);
  const pele = (p, sp) => `<path d="${p}" fill="${P.f}"/><path d="${sp}" fill="${P.sh}" opacity=".22"/>`;
  const out = {};
  const ssup = tubeShade(sh0, el, ARM.w[0], ARM.w[1], -L), sant = tubeShade(el, wr, ARM.w[2], ARM.w[3], -L);
  out.inteiro = pele(sup + ' ' + ant, ssup + ' ' + sant) + mao(wr, ang, sd, o);
  out.superior = pele(sup, ssup);
  out.antebraco = pele(ant, sant) + mao(wr, ang, sd, o);
  // manga traçada da referência (lado direito, braço em repouso); gira em torno do ombro
  const rot = `rotate(${f(-sd * (a1 - 4))} ${sh[0]} ${sh[1]}) scale(${sd} 1)`;
  out.manga = `<g transform="${rot}"><path d="M36,-713 C78,-715 104,-703 110,-679 C113,-662 109,-642 109,-628 L112,-598 L58,-598 L56,-706 Z" fill="${W.f}"/>
    <path d="M60,-640 L110,-640 L112,-598 L60,-598 Z" fill="${W.sh}" opacity="${sd === -L ? .25 : .1}"/>
    <path d="M36,-713 C78,-715 104,-703 110,-679 C113,-662 109,-642 109,-628 L112,-598 L58,-598 L56,-706 Z" fill="url(#tx)"/>
    <path d="M62,-601 L111,-601" stroke="${W.cost}" stroke-width="5" opacity=".8"/>
    <path d="M66,-704 C46,-692 44,-664 62,-646" fill="none" stroke="${W.cost}" stroke-width="7" stroke-linecap="round"/></g>`;
  return out;
}

function pernas(o, sd, pose) {
  const P = COR.pele, S = COR.short, Ch = COR.chinelo, L = o.luz;
  const [a1, a2] = pose;
  const hp = [sd * HIP.x, HIP.y], d1 = dirOf(a1, sd), kn = add(hp, d1, LEG.L1);
  const d2 = dirOf(a1 - a2, sd), an = add(kn, d2, LEG.L2);
  let s = '';
  s += `<path d="${tube(hp, kn, LEG.w[0], LEG.w[1])} ${tube(kn, an, LEG.w[2], LEG.w[3])}" fill="${P.f}"/>`;
  s += `<path d="${tube(hp, kn, LEG.w[0], LEG.w[1])} ${tube(kn, an, LEG.w[2], LEG.w[3])}" fill="${P.f}"/>`;
  s += `<path d="${tubeShade(hp, kn, LEG.w[0], LEG.w[1], -L)} ${tubeShade(kn, an, LEG.w[2], LEG.w[3], -L)}" fill="${P.sh}" opacity=".22"/>`;
  // pé descalço visto de frente
  const fx = an[0] + sd * 5;
  s += `<path d="M${f(fx - 21)},${f(an[1] - 4)} C${f(fx - 24)},-24 ${f(fx - 33)},-8 ${f(fx - 27)},-1 Q${f(fx)},3 ${f(fx + 28)},-1 C${f(fx + 34)},-8 ${f(fx + 25)},-24 ${f(fx + 22)},${f(an[1] - 4)} Z" fill="${P.f}" stroke="${P.ln}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M${f(fx - 21)},${f(an[1] - 6)} L${f(fx + 22)},${f(an[1] - 6)} L${f(fx + 22)},${f(an[1] + 2)} L${f(fx - 21)},${f(an[1] + 2)} Z" fill="${P.f}"/>`;
  s += `<path d="M${f(fx - 14)},-2 l0,-7 M${f(fx - 4)},-1 l0,-8 M${f(fx + 6)},-1 l0,-8 M${f(fx + 16)},-2 l0,-7" stroke="${P.ln}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function quadril(o) {
  const S = COR.short, P = COR.pele, L = o.luz;
  const sb = 'M-69,-462 L69,-462 L73,-260 L5,-260 L0,-303 L-5,-260 L-73,-260 Z';
  let s = `<path d="${sb}" fill="${S.f}"/><path d="M${-L * 73},-462 L${-L * 40},-462 L${-L * 42},-260 L${-L * 73},-260 Z" fill="${S.sh}" opacity=".3"/><path d="${sb}" fill="url(#tx)"/>`;
  s += `<path d="M0,-440 L0,-303" stroke="${S.ln}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="${tube([0, -742], [0, -700], 20, 20)}" fill="${P.f}"/>`;
  s += `<ellipse cx="${L * 3}" cy="-722" rx="20" ry="9" fill="${P.sh}" opacity=".4"/>`;
  return s;
}
const mapT = str => str.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (m, x, y) => `${f(+x * .76)},${f(-425 + (+y + 470) * .802)}`);
function tronco(o, bs) {
  const W = COR.camisa, L = o.luz;
  const body = 'M-27,-711 Q0,-697 27,-711 L56,-706 C61,-680 61,-630 61,-595 C62,-560 68,-510 70,-480 L70,-425 Q0,-421 -70,-425 L-70,-480 C-68,-510 -62,-560 -61,-595 C-61,-630 -61,-680 -56,-706 Z';
  let s = bs.map(b => b.manga).join('');
  s += `<clipPath id="cc"><path d="${body}"/></clipPath><path d="${body}" fill="${W.f}"/>`;
  s += `<g clip-path="url(#cc)"><path d="M${-L * 90},-720 L${-L * 40},-720 C${-L * 46},-640 ${-L * 50},-520 ${-L * 50},-420 L${-L * 90},-420 Z" fill="${W.sh}" opacity=".25"/></g>`;
  s += `<path d="${body}" fill="url(#tx)"/>`;
  s += `<path d="M-28,-709 Q0,-692 28,-709" fill="none" stroke="${W.cost}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<text x="2" y="-575" font-family="RC, Roboto Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="21" fill="#3a2a10" fill-opacity=".82" text-anchor="middle">@seuarroba</text>`;
  return s;
}

// ------------------------------------------------------------ montagem
// opts: { expr, boca, olhar(-1..1), inclina(graus), luz(-1 luz vindo da esquerda, +1 direita),
//         bracos: [[ombro, cotovelo, mão],[...]], pernas: [[quadril, joelho],[...]], corpo: graus de inclinação }
export function svg(o = {}) {
  o = { expr: 'neutro', luz: -1, bracos: [[4, -2, 0], [4, -2, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, ...o };
  const bs = [braco(o, -1, o.bracos[0]), braco(o, 1, o.bracos[1])], fr = o.frente || [0, 0];
  const atras = bs.map((b, i) => fr[i] ? b.superior : b.inteiro).join('');
  const frente = bs.map((b, i) => fr[i] ? b.antebraco : '').join('');
  const body = `<g transform="rotate(${o.corpo} 0 -400)">${quadril(o)}${atras}${tronco(o, bs)}${frente}${cabeca(o)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<defs><pattern id="tx" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,6 M0,0 L6,0" stroke="#000" stroke-opacity=".07" stroke-width="1.4"/></pattern></defs>
<g stroke-linecap="round" stroke-linejoin="round">${pernas(o, -1, o.pernas[0])}${pernas(o, 1, o.pernas[1])}${body}</g></svg>`;
}
