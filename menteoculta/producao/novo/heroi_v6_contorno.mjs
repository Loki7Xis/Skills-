// Personagem @menteoculta — boneco vetorial (SVG) gerado por código.
// Origem: chão entre os pés (0,0); y para baixo positivo; altura total = 1000 u (= 1,72 m).
// Proporção ~6,4 cabeças. Expressividade principal nas sobrancelhas.

export const COR = {
  pele: { f: '#A8714A', sh: '#8A5636', lt: '#C08560', ln: '#5E3620' },
  cabelo: { f: '#211612', sh: '#140d0a', hi: '#3d2a22', ln: '#0d0806' },
  camisa: { f: '#F1EEE8', sh: '#D3CCC4', ln: '#8F877F' },
  short: { f: '#34435E', sh: '#27324A', ln: '#161d2c', hi: '#46577a' },
  chinelo: { f: '#2D6FB8', sh: '#1f4f86', tira: '#F1EEE8' },
  olho: '#1f1614', boca: '#3a1d17',
};

export const VB = { x: -300, y: -935, w: 600, h: 975 };   // viewBox
export const UNIT = 1.72 / 905;

const H = { cx: 0, cy: -918, rx: 68, ry: 78 };              // cabeça
const SH = { y: -680, x: 84 };
const HEAD = { cy: -820, s: 1.3, sx: 1.097, sy: .957, face: 0 };   // crânio em círculo perfeito (raio 97 u)                         // cabeça desenhada no tamanho base e escalada (cartoon)                              // juntas dos ombros
const HIP = { y: -370, x: 42 };
const ARM = { L1: 150, L2: 144, w: [17.5, 17, 17, 16] };      // raios: ombro, cotovelo, cotovelo, pulso
const LEG = { L1: 160, L2: 152, w: [23, 23, 23, 22] };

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
  for (const sd of [-1, 1]) s += `<ellipse cx="${cx + sd * (rx - 7)}" cy="${cy + 10}" rx="11" ry="17" fill="${P.f}" stroke="${P.ln}" stroke-width="4"/><path d="M${cx + sd * (rx - 4)},${cy + 3} q${sd * 4},7 0,14" fill="none" stroke="${P.sh}" stroke-width="4" stroke-linecap="round"/>`;
  // crânio + sombra lateral (lua crescente do lado oposto à luz)
  s += `<clipPath id="hc"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${P.sh}"/>`;
  s += `<g clip-path="url(#hc)"><ellipse cx="${cx + L * 13}" cy="${cy - 4}" rx="${rx}" ry="${ry}" fill="${P.f}"/>`;
  s += `<ellipse cx="${cx + L * 30}" cy="${cy - 28}" rx="22" ry="16" fill="${P.lt}" opacity=".45"/>`;
  // sombra do cabelo na testa
  s += `<path d="M${cx - 64},${cy - 6} C${cx - 52},${cy - 44} ${cx - 30},${cy - 48} ${cx},${cy - 48} C${cx + 30},${cy - 50} ${cx + 52},${cy - 42} ${cx + 64},${cy - 8}" fill="none" stroke="${P.sh}" stroke-width="9" opacity=".55"/></g>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${P.ln}" stroke-width="4.5"/>`;
  // cabelo: calota justa à cabeça
  const hy = cy - 4;
  s += `<path d="M${cx - 70},${cy + 6} C${cx - 78},${hy - 60} ${cx - 46},${cy - 86} ${cx},${cy - 86} C${cx + 46},${cy - 86} ${cx + 78},${hy - 60} ${cx + 70},${cy + 6}
    L${cx + 62},${cy + 6} C${cx + 64},${cy - 12} ${cx + 61},${cy - 28} ${cx + 55},${cy - 40} C${cx + 36},${cy - 58} ${cx + 16},${cy - 58} ${cx + 4},${cy - 54}
    C${cx - 6},${cy - 60} ${cx - 30},${cy - 58} ${cx - 53},${cy - 42} C${cx - 61},${cy - 30} ${cx - 64},${cy - 12} ${cx - 62},${cy + 6} Z"
    fill="${C.f}" stroke="${C.ln}" stroke-width="4.5" stroke-linejoin="round"/>`;
  s += `<path d="M${cx + L * 18},${cy - 78} C${cx + L * 40},${cy - 76} ${cx + L * 56},${cy - 62} ${cx + L * 62},${cy - 44}" fill="none" stroke="${C.hi}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M${cx - L * 30},${cy - 70} q${-L * 14},10 ${-L * 20},26 M${cx + L * 2},${cy - 74} q${L * 10},6 ${L * 12},18" fill="none" stroke="${C.sh}" stroke-width="4" stroke-linecap="round"/>`;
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
  return s + '</g></g></g>';
}

function mao(w, ang, sd, o) {   // sd: -1 braço da esquerda da tela, +1 direita; polegar para o centro do corpo
  const P = COR.pele, L = o.luz;
  const t = `translate(${f(w[0])} ${f(w[1])}) rotate(${f(ang)}) scale(${sd * .9} .72)`;
  let s = `<g transform="${t}">`;
  s += `<path d="M-15,12 C-30,22 -33,44 -26,57 C-22,64 -14,61 -14,52 C-14,42 -12,32 -10,24 Z" fill="${P.f}" stroke="${P.ln}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M-19,0 C-22,24 -23,50 -20,76 C-17,94 0,99 9,95 C17,91 22,78 22,60 C22,38 20,18 18,0 Z" fill="${P.f}" stroke="${P.ln}" stroke-width="4" stroke-linejoin="round"/>`;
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
  const pele = (p, sp) => `<path d="${p}" fill="${P.f}" stroke="${P.ln}" stroke-width="4.5"/><path d="${p}" fill="${P.f}"/><path d="${sp}" fill="${P.sh}" opacity=".75"/>`;
  const out = {};
  const ssup = tubeShade(sh0, el, ARM.w[0], ARM.w[1], -L), sant = tubeShade(el, wr, ARM.w[2], ARM.w[3], -L);
  out.inteiro = pele(sup + ' ' + ant, ssup + ' ' + sant) + mao(wr, ang, sd, o);
  out.superior = pele(sup, ssup);
  out.antebraco = pele(ant, sant) + mao(wr, ang, sd, o);
  // manga: topo arredondado (some dentro do ombro), barra reta
  const sl = add(sh, d1, 92), n = [-d1[1], d1[0]], r0 = 31, r1 = 29, p0 = add([sh[0] - sd * 2, sh[1]], d1, 6);
  out.manga = `M${f(p0[0] + n[0] * r0)},${f(p0[1] + n[1] * r0)} L${f(sl[0] + n[0] * r1)},${f(sl[1] + n[1] * r1)} L${f(sl[0] - n[0] * r1)},${f(sl[1] - n[1] * r1)} L${f(p0[0] - n[0] * r0)},${f(p0[1] - n[1] * r0)} A${r0},${r0} 0 0 0 ${f(p0[0] + n[0] * r0)},${f(p0[1] + n[1] * r0)} Z`;
  const k = Math.sign(n[0] || 1) === Math.sign(-L) ? 1 : -1;
  out.mangaSombra = `M${f(p0[0] + k * n[0] * r0)},${f(p0[1] + k * n[1] * r0)} L${f(sl[0] + k * n[0] * r1)},${f(sl[1] + k * n[1] * r1)} L${f(sl[0] + k * n[0] * r1 * .2)},${f(sl[1] + k * n[1] * r1 * .2)} L${f(p0[0] + k * n[0] * r0 * .3)},${f(p0[1] + k * n[1] * r0 * .3)} Z`;
  out.barra = `M${f(sl[0] + n[0] * (r1 - 4))},${f(sl[1] + n[1] * (r1 - 4))} L${f(sl[0] - n[0] * (r1 - 4))},${f(sl[1] - n[1] * (r1 - 4))}`;
  return out;
}

function pernas(o, sd, pose) {
  const P = COR.pele, S = COR.short, Ch = COR.chinelo, L = o.luz;
  const [a1, a2] = pose;
  const hp = [sd * HIP.x, HIP.y], d1 = dirOf(a1, sd), kn = add(hp, d1, LEG.L1);
  const d2 = dirOf(a1 - a2, sd), an = add(kn, d2, LEG.L2);
  let s = '';
  s += `<path d="${tube(hp, kn, LEG.w[0], LEG.w[1])} ${tube(kn, an, LEG.w[2], LEG.w[3])}" fill="${P.f}" stroke="${P.ln}" stroke-width="4.5"/>`;
  s += `<path d="${tube(hp, kn, LEG.w[0], LEG.w[1])} ${tube(kn, an, LEG.w[2], LEG.w[3])}" fill="${P.f}"/>`;
  s += `<path d="${tubeShade(hp, kn, LEG.w[0], LEG.w[1], -L)} ${tubeShade(kn, an, LEG.w[2], LEG.w[3], -L)}" fill="${P.sh}" opacity=".75"/>`;
  s += `<path d="M${f(kn[0] - 8)},${f(kn[1] + 4)} q8,5 16,0" fill="none" stroke="${P.sh}" stroke-width="3.5" stroke-linecap="round"/>`;
  // pé com chinelo (visto de frente, ponta levemente para fora)
  const fx = an[0] + sd * 4, gy = 0;
  s += `<g transform="translate(${f(fx)} ${f(gy)}) scale(1.18 1.25) translate(${f(-fx)} ${f(-gy)})">`;
  s += `<ellipse cx="${f(fx + sd * 4)}" cy="${f(gy - 4)}" rx="38" ry="9" fill="${Ch.f}" stroke="${Ch.sh}" stroke-width="3"/>`;
  s += `<path d="M${f(fx - 20)},${f(an[1])} C${f(fx - 26)},${f(gy - 20)} ${f(fx - 30)},${f(gy - 8)} ${f(fx - 24)},${f(gy - 6)} L${f(fx + 30)},${f(gy - 6)} C${f(fx + 36)},${f(gy - 8)} ${f(fx + 28)},${f(gy - 22)} ${f(fx + 20)},${f(an[1])} Z" fill="${P.f}" stroke="${P.ln}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M${f(fx - 2 + sd * 8)},${f(gy - 9)} l0,-6 M${f(fx + 8 + sd * 8)},${f(gy - 9)} l0,-5 M${f(fx - 12 + sd * 8)},${f(gy - 9)} l0,-5" stroke="${P.sh}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="M${f(fx - 22)},${f(gy - 10)} Q${f(fx + sd * 4)},${f(gy - 30)} ${f(fx + 24)},${f(gy - 10)}" fill="none" stroke="${Ch.tira}" stroke-width="6" stroke-linecap="round"/></g>`;
  // perna do short acompanha a coxa
  const sk = add(hp, d1, LEG.L1 * .4);
  { const p0 = [hp[0] + sd * 2, hp[1] - 60], e = add(hp, d1, 113), n = [-d1[1], d1[0]], r = 37;
    const P = (p, k) => `${f(p[0] + n[0] * k)},${f(p[1] + n[1] * k)}`;
    const leg = `M${P(p0, r)} L${P(e, r + 2)} Q${f(e[0])},${f(e[1] + 2)} ${P(e, -r - 2)} L${P(p0, -r)} Z`;
    const k = Math.sign(n[0] || 1) === Math.sign(-L) ? 1 : -1;
    s += `<path d="${leg}" fill="${S.f}" stroke="${S.ln}" stroke-width="4.5" stroke-linejoin="round"/>`;
    s += `<path d="M${P(p0, k * r)} L${P(e, k * (r + 2))} L${P(e, k * r * .3)} L${P(p0, k * r * .3)} Z" fill="${S.sh}" opacity=".8"/>`;
    s += `<path d="M${P(e, r - 3)} L${P(e, -r + 3)}" stroke="${S.sh}" stroke-width="4" transform="translate(0 -8)"/>`; }
  return s;
}

function quadril(o) {
  const S = COR.short, P = COR.pele, L = o.luz;
  let s = `<path d="M-76,-460 L76,-460 L77,-257 L-77,-257 Z" fill="${S.f}" stroke="${S.ln}" stroke-width="4.5" stroke-linejoin="round"/>`;
  s += `<path d="M0,-380 L0,-262" stroke="${S.ln}" stroke-width="3.5" stroke-linecap="round"/>`;
  s += `<path d="${tube([0, -730], [0, -694], 28, 29)}" fill="${P.f}" stroke="${P.ln}" stroke-width="4.5"/>`;
  s += `<ellipse cx="${L * 4}" cy="-712" rx="27" ry="12" fill="${P.sh}" opacity=".8"/>`;
  return s;
}
const mapT = str => str.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (m, x, y) => `${f(+x * .76)},${f(-425 + (+y + 470) * .802)}`);
function tronco(o, bs) {
  const W = COR.camisa, L = o.luz;
  const body = mapT(`M-32,-818 C-60,-814 -92,-808 -110,-794 C-122,-780 -118,-740 -110,-700 C-104,-650 -100,-590 -102,-530 C-104,-505 -106,-490 -104,-478 Q-50,-468 0,-470 Q50,-468 104,-478 C106,-490 104,-505 102,-530 C100,-590 104,-650 110,-700 C118,-740 122,-780 110,-794 C92,-808 60,-814 32,-818 Q0,-800 -32,-818 Z`);
  const mangas = bs.map(b => b.manga).join(' ');
  let s = `<path d="${body} ${mangas}" fill="${W.f}" stroke="${W.ln}" stroke-width="4.5" stroke-linejoin="round"/>`;
  s += bs.map(b => `<path d="${b.manga}" fill="${W.f}"/><path d="${b.mangaSombra}" fill="${W.sh}" opacity=".75"/>`).join('');
  s += `<path d="${body}" fill="${W.f}"/>`;
  s += `<clipPath id="cc"><path d="${body}"/></clipPath>`;
  s += mapT(`<g clip-path="url(#cc)"><path d="M${-L * 150},-830 L${-L * 72},-830 C${-L * 92},-740 ${-L * 82},-600 ${-L * 74},-460 L${-L * 150},-460 Z" fill="${W.sh}" opacity=".85"/>
    <path d="M-40,-470 Q-30,-520 -48,-560 M58,-470 Q46,-510 62,-545 M${-L * 58},-700 Q${-L * 40},-690 ${-L * 30},-660" fill="none" stroke="${W.sh}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-60,-470 L60,-470 L60,-484 Q0,-474 -60,-484 Z" fill="${W.sh}" opacity=".5"/></g>`);
  s += mapT(`<path d="M-110,-794 C-122,-780 -118,-740 -110,-700 M110,-794 C122,-780 118,-740 110,-700" fill="none" stroke="${W.sh}" stroke-width="4" stroke-linecap="round" opacity=".9"/>`);
  s += `<path d="${body}" fill="none" stroke="${W.ln}" stroke-width="4.5" stroke-linejoin="round" clip-path="url(#cc2)"/>`;
  s += bs.map(b => `<path d="${b.barra}" stroke="${W.sh}" stroke-width="4" stroke-linecap="round"/>`).join('');
  s += mapT(`<path d="M-33,-817 Q0,-794 33,-817" fill="none" stroke="${W.ln}" stroke-width="4" stroke-linecap="round"/><path d="M-30,-811 Q0,-790 30,-811" fill="none" stroke="${W.sh}" stroke-width="4" stroke-linecap="round"/>`);
  return s;
}

// ------------------------------------------------------------ montagem
// opts: { expr, boca, olhar(-1..1), inclina(graus), luz(-1 luz vindo da esquerda, +1 direita),
//         bracos: [[ombro, cotovelo, mão],[...]], pernas: [[quadril, joelho],[...]], corpo: graus de inclinação }
export function svg(o = {}) {
  o = { expr: 'neutro', luz: -1, bracos: [[3, -1, 0], [3, -1, 0]], pernas: [[2, 0], [2, 0]], corpo: 0, ...o };
  const bs = [braco(o, -1, o.bracos[0]), braco(o, 1, o.bracos[1])], fr = o.frente || [0, 0];
  const atras = bs.map((b, i) => fr[i] ? b.superior : b.inteiro).join('');
  const frente = bs.map((b, i) => fr[i] ? b.antebraco : '').join('');
  const body = `<g transform="rotate(${o.corpo} 0 -370)">${quadril(o)}${atras}${tronco(o, bs)}${frente}${cabeca(o)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<g stroke-linecap="round" stroke-linejoin="round">${pernas(o, -1, o.pernas[0])}${pernas(o, 1, o.pernas[1])}${body}</g></svg>`;
}
