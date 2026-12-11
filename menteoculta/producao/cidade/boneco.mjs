// Bonecos @menteoculta — protagonista e população, no corpo calibrado da referência.
// Origem: chão entre os pés (0,0); y para baixo; 905 u = 1,72 m. Vistas: frente, tq (3/4), lado, costas.
// dir = +1 olhando para a direita da tela, -1 para a esquerda.

export const VB = { x: -300, y: -960, w: 600, h: 1000 };
export const UNIT = 1.72 / 905;
const f = n => +(+n).toFixed(1);
const rad = d => d * Math.PI / 180;
const dirOf = (deg, s) => [s * Math.sin(rad(deg)), Math.cos(rad(deg))];
const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
function tube(p0, p1, r0, r1 = r0) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `M${f(p0[0] + nx * r0)},${f(p0[1] + ny * r0)} L${f(p1[0] + nx * r1)},${f(p1[1] + ny * r1)} A${r1},${r1} 0 0 0 ${f(p1[0] - nx * r1)},${f(p1[1] - ny * r1)} L${f(p0[0] - nx * r0)},${f(p0[1] - ny * r0)} A${r0},${r0} 0 0 0 ${f(p0[0] + nx * r0)},${f(p0[1] + ny * r0)} Z`;
}
function shade(p0, p1, r, side) {   // faixa de sombra dentro do tubo
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L;
  if (Math.sign(nx || 1) !== Math.sign(side)) { nx = -nx; ny = -ny; }
  return tube([p0[0] + nx * r * .42, p0[1] + ny * r * .42], [p1[0] + nx * r * .42, p1[1] + ny * r * .42], r * .58);
}
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dark = (c, t = .18) => mix(c, '#000000', t);

// cinemática inversa de 2 ossos: devolve o joelho/cotovelo
function ik(a, b, L1, L2, lado, prof = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1]; let D = Math.hypot(dx, dy); const Dm = L1 + L2 - .5; const dd = Math.min(D, Dm) || 1;
  const ax = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - ax * ax)) * prof;
  const ux = dx / (D || 1), uy = dy / (D || 1), bx = a[0] + ux * ax, by = a[1] + uy * ax; let nx = -uy, ny = ux;
  if (Math.sign(nx || 1) !== Math.sign(lado)) { nx = -nx; ny = -ny; }
  return [bx + nx * h, by + ny * h];
}
// ------------------------------------------------------------ elenco
export const PELES = { parda: '#A8714A', clara: '#E2B48C', morena: '#8A5A3A', negra: '#5E3B27', amarela: '#E8C29A', rosada: '#F0C3A2' };
export function pessoa(o = {}) {
  const pele = o.pele || PELES.parda;
  return {
    pele: { f: pele, sh: dark(pele, .2), ln: dark(pele, .45) },
    cabelo: { tipo: 'curto', f: '#211612', ...(o.cabelo || {}) },
    top: { tipo: 'camiseta', f: '#F1EEE8', ...(o.top || {}) },
    baixo: { tipo: 'bermuda', f: '#34435E', ...(o.baixo || {}) },
    pes: { tipo: 'descalco', f: '#f2f2f2', ...(o.pes || {}) },
    alt: o.alt || 1, larg: o.larg || 1, barba: o.barba || null, oculos: o.oculos || false,
    capacete: o.capacete || null, bau: o.bau || false, bolsa: o.bolsa || null,
  };
}
export const DAVI = pessoa({});

// ------------------------------------------------------------ geometria do corpo (vista de frente, medida na referência)
const HEADY = -813, R = 90;
const SHO = { y: -660, x: 84 }, HIP = { y: -400, x: 41 };
const ARM = { L1: 140, L2: 137, r: 21 }, LEG = { L1: 180, L2: 174, r: 23.5 };

// ------------------------------------------------------------ expressões (sobrancelhas fazem o trabalho)
export const EXPR = {
  neutro: { brow: [0, 0, -3], olho: 1, palp: 0, boca: 'neutro' }, feliz: { brow: [-4, 1, -5], olho: 1, palp: .15, boca: 'sorriso' },
  surpreso: { brow: [-11, -8, -6], olho: 1.25, palp: 0, boca: 'o' }, bravo: { brow: [10, -6, 2], olho: 1, palp: .22, boca: 'bravo' },
  triste: { brow: [-11, 6, 1], olho: 1, palp: .2, boca: 'triste' }, preocupado: { brow: [-9, 2, -1], olho: 1, palp: 0, boca: 'reto' },
  desconfiado: { brow: [5, 3, 0], brow2: [-11, -9, -5], olho: 1, palp: .35, boca: 'lado' }, cansado: { brow: [1, 5, -1], olho: 1, palp: .55, boca: 'reto' },
  focado: { brow: [6, 0, 0], olho: 1, palp: .25, boca: 'reto' }, fechado: { brow: [2, 2, -2], olho: 1, palp: 1, boca: 'neutro' },
  mastigando: { brow: [-2, 1, -3], olho: 1, palp: .3, boca: 'mastiga' },
};
const BOCAS = {
  neutro: 'M-17,0 Q0,5 17,-1', triste: 'M-15,6 Q0,-5 15,6', bravo: 'M-18,5 Q0,-4 18,5', reto: 'M-14,1 L14,1', lado: 'M-13,4 Q4,1 18,-6', mastiga: 'M-12,0 Q0,6 12,0',
};
function boca(nome, cor) {
  if (nome === 'sorriso') return `<path d="M-24,-5 Q0,25 24,-5 Q0,5 -24,-5Z" fill="${cor}"/><path d="M-15,1 Q0,7 15,1" fill="none" stroke="#f4efe9" stroke-width="4.5" stroke-linecap="round"/>`;
  if (nome === 'o') return `<ellipse cx="0" cy="4" rx="10" ry="14" fill="${cor}"/>`;
  if (nome === 'fala') return `<path d="M-15,-2 Q0,15 15,-2 Q0,3 -15,-2Z" fill="${cor}"/>`;
  return `<path d="${BOCAS[nome] || BOCAS.neutro}" fill="none" stroke="${cor}" stroke-width="5.5" stroke-linecap="round"/>`;
}

// ------------------------------------------------------------ cabeça (todas as vistas)
// k: 0 frente, .5 tq, 1 lado; costas = vista 'costas'
function cabeca(P, o, uid) {
  const v = o.vista, d = o.dir || 1, k = v === 'tq' ? .5 : v === 'lado' ? 1 : 0, back = v === 'costas';
  const Pe = P.pele, C = P.cabelo, L = o.luz ?? -1, e = EXPR[o.expr] || EXPR.neutro;
  let s = `<g transform="translate(${f(o.hx || 0)} ${HEADY}) rotate(${o.inclina || 0} 0 ${R})">`;
  // cabelo de trás (longo / coque)
  if (C.tipo === 'longo') s += `<path d="M${-R - 8},-10 C${-R - 14},70 ${-R + 6},120 ${-R + 20},140 L${R - 20},140 C${R - 6},120 ${R + 14},70 ${R + 8},-10 Z" fill="${dark(C.f, .1)}"/>`;
  if (C.tipo === 'coque') s += `<circle cx="${f(-d * k * 40)}" cy="${-R - 22}" r="30" fill="${C.f}"/>`;
  // orelhas
  const ears = back ? [-1, 1] : k === 0 ? [-1, 1] : k === .5 ? [-d] : [-d];
  for (const sd of ears) { const ex = k === 1 ? -d * 14 : sd * (k === .5 ? R * .78 : R + 2); s += `<ellipse cx="${f(ex)}" cy="14" rx="12" ry="20" fill="${Pe.f}" stroke="${Pe.ln}" stroke-width="4"/><path d="M${f(ex + (k === 1 ? d * 2 : sd * 2))},6 q${(k === 1 ? -d : sd) * 4},8 0,16" fill="none" stroke="${Pe.sh}" stroke-width="4" stroke-linecap="round"/>`; }
  // crânio (círculo) + sombra
  s += `<clipPath id="hc${uid}"><circle r="${R}"/></clipPath><circle r="${R}" fill="${Pe.sh}"/>`;
  s += `<g clip-path="url(#hc${uid})"><circle cx="${L * 14}" cy="-5" r="${R}" fill="${Pe.f}"/>`;
  if (P.barba) s += `<path d="M${-R},${R * .1} Q${-R * .6},${R * 1.1} 0,${R * 1.05} Q${R * .6},${R * 1.1} ${R},${R * .1} L${R},${R * .4} Q0,${R * .3} ${-R},${R * .4} Z" fill="${P.barba}" opacity=".9" transform="translate(${f(d * k * 30)} 0)"/>`;
  s += `</g>`;
  if (o.contornoCabeca !== false) s += `<circle r="${R}" fill="none" stroke="${Pe.ln}" stroke-width="4" opacity=".75"/>`;
  // nariz de perfil (bolinha na borda)
  if (k === 1 && !back) s += `<path d="M${f(d * (R - 6))},4 q${d * 16},8 ${d * 2},24" fill="${Pe.f}" stroke="${Pe.ln}" stroke-width="3.5" stroke-linejoin="round"/>`;
  // cabelo da frente (máscara em volta do crânio)
  if (C.tipo !== 'careca') {
    const cx0 = d * k * R * .6, yb = back ? R * .45 : .12 * R + k * .3 * R, yf = back ? R * .45 : .12 * R - k * .4 * R;
    const xl = -d * (R + 14), xr = d * (R + 14);
    const mask = back ? `M${-R - 20},${R * .42} L${-R - 20},${-R - 30} L${R + 20},${-R - 30} L${R + 20},${R * .42} Q0,${R * .55} ${-R - 20},${R * .42} Z`
      : `M${f(xl)},${f(yb)} L${f(xl)},${-R - 30} L${f(xr)},${-R - 30} L${f(xr)},${f(yf)} L${f(d * R * .93)},${f(yf)} C${f(d * R * .95)},${f(-R * .35)} ${f(cx0 + d * R * .45)},${f(-R * .58)} ${f(cx0)},${f(-R * .55 + k * 6)} C${f(cx0 - d * R * .6)},${f(-R * .6)} ${f(-d * R * .95)},${f(-R * .3)} ${f(-d * R * .93)},${f(yb)} Z`;
    const vol = C.tipo === 'crespo' ? 14 : C.tipo === 'longo' ? 8 : 5;
    s += `<clipPath id="hm${uid}"><path d="${mask}"/></clipPath><g clip-path="url(#hm${uid})"><circle r="${R + vol}" fill="${C.f}"/>`;
    s += `<path d="M${f(-R * .2 * d + L * 10)},${f(-R - vol + 8)} C${f(L * R * .5)},${f(-R - vol + 6)} ${f(L * R * .8)},${f(-R * .6)} ${f(L * (R + vol - 6))},${f(-R * .35)}" fill="none" stroke="${mix(C.f, '#ffffff', .15)}" stroke-width="7" stroke-linecap="round" opacity=".7"/></g>`;
    if (C.tipo === 'crespo') for (let i = 0; i < 13; i++) { const a = Math.PI * (1.05 + i / 12 * .9), rr = R + 6; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (!back && (y > yf && Math.sign(x) === d || y > yb && Math.sign(x) !== d)) continue; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${13 + (i % 3) * 2}" fill="${C.f}"/>`; }
    if (C.tipo === 'bone') s += `<path d="M${-R - 6},${-R * .32} C${-R - 4},${-R * 1.25} ${R + 4},${-R * 1.25} ${R + 6},${-R * .32} Z" fill="${C.cor || '#c9452f'}"/><path d="M${f(d * (k ? R * .2 : -R * .7))},${-R * .34} L${f(d * (k ? R * 1.55 : R * .7))},${f(-R * .3 + (k ? 6 : 14))} Q${f(d * (k ? R * .9 : 0))},${-R * .12} ${f(d * (k ? R * .2 : -R * .7))},${-R * .3} Z" fill="${dark(C.cor || '#c9452f', .2)}"/>`;
  }
  if (P.capacete) {
    s += `<circle r="${R + 16}" fill="${P.capacete}"/><circle r="${R + 16}" fill="none" stroke="${dark(P.capacete, .35)}" stroke-width="4"/>`;
    s += `<path d="M${-R - 16},${R * .05} Q0,${R * .25} ${R + 16},${R * .05}" fill="none" stroke="${dark(P.capacete, .3)}" stroke-width="5"/>`;
    if (!back) s += `<path d="M${f(d * k * R * .55 - R * (1 - k * .4) * .95)},${-R * .45} L${f(d * k * R * .55 + R * (1 - k * .4) * .95 + d * k * 18)},${-R * .45} L${f(d * k * R * .55 + R * (1 - k * .4) * .85 + d * k * 18)},${R * .32} Q${f(d * k * R * .5)},${R * .42} ${f(d * k * R * .55 - R * (1 - k * .4) * .85)},${R * .32} Z" fill="#1d2430" opacity=".92"/><path d="M${f(d * k * R * .5 - 30)},${-R * .3} l26,-6" stroke="#ffffff" stroke-width="5" opacity=".5" stroke-linecap="round"/>`;
  }
  // rosto
  if (!back && !(P.capacete && !o.viseiraAberta)) {
    const fx = d * k * R * .42 + (o.olhar || 0) * 14, sp = 32 * (1 - k * .35), ey = 6;
    const eyes = k === 1 ? [d] : [-1, 1];
    for (const sd of eyes) {
      const far = k > 0 && sd === -d, ex = k === 1 ? d * R * .5 : fx + sd * sp, sc = e.olho * (far ? .85 : 1);
      s += `<ellipse cx="${f(ex)}" cy="${ey}" rx="${f(9.5 * sc * (far ? .8 : 1))}" ry="${f(14 * sc)}" fill="#1f1614"/><circle cx="${f(ex + 3 + (o.olhar || 0) * 2)}" cy="${f(ey - 5 * sc)}" r="${f(3 * sc)}" fill="#fff" opacity=".9"/>`;
      if (e.palp > 0) { const ly = ey - 14 * sc - 2, lh = 28 * sc * e.palp + 2; s += `<rect x="${f(ex - 14)}" y="${f(ly)}" width="28" height="${f(lh)}" fill="${Pe.f}"/><path d="M${f(ex - 12)},${f(ly + lh)} L${f(ex + 12)},${f(ly + lh)}" stroke="${Pe.ln}" stroke-width="4" stroke-linecap="round"/>`; }
      const b = sd === 1 && e.brow2 ? e.brow2 : e.brow, by = -24, w = 44 * (far ? .8 : 1) * (k === 1 ? .8 : 1);
      const ix = k === 1 ? ex - d * w * .35 : ex - sd * w * .45, ox = k === 1 ? ex + d * w * .55 : ex + sd * w * .55;
      s += `<path d="M${f(ix)},${f(by + b[0])} Q${f((ix + ox) / 2)},${f(by + (b[0] + b[1]) / 2 + b[2] - 5)} ${f(ox)},${f(by + b[1] + 2)}" fill="none" stroke="${C.tipo === 'careca' ? '#2a1d17' : C.f}" stroke-width="13" stroke-linecap="round"/>`;
    }
    if (k < 1) s += `<path d="M${f(fx + d * k * 10 - L * 3)},20 q${-L * 10},12 ${L * 4},18" fill="none" stroke="${Pe.ln}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    s += `<g transform="translate(${f(k === 1 ? d * R * .62 : fx + d * k * 8)} 56) scale(${k === 1 ? .6 : 1 - k * .2} 1)">${boca(o.boca || e.boca, '#3a1d17')}</g>`;
    if (P.oculos) { const xs = k === 1 ? [d * R * .5] : [fx - sp, fx + sp]; s += xs.map(x => `<circle cx="${f(x)}" cy="6" r="20" fill="none" stroke="#1d1d1d" stroke-width="5"/>`).join('') + (k < 1 ? `<path d="M${f(fx - sp + 20)},4 L${f(fx + sp - 20)},4" stroke="#1d1d1d" stroke-width="5"/>` : ''); }
  }
  return s + '</g>';
}

// ------------------------------------------------------------ mão e pé
function mao(P, w, ang, sd, side, fino) {
  const Pe = P.pele;
  let s = `<g transform="translate(${f(w[0])} ${f(w[1])}) rotate(${f(ang)}) scale(${sd * (fino ? .72 : 1)} .68)">`;
  if (!fino) s += `<path d="M-15,12 C-30,22 -33,44 -26,57 C-22,64 -14,61 -14,52 C-14,42 -12,32 -10,24 Z" fill="${Pe.f}" stroke="${Pe.ln}" stroke-width="3"/>`;
  s += `<path d="M-19,0 C-22,24 -23,50 -20,76 C-17,94 0,99 9,95 C17,91 22,78 22,60 C22,38 20,18 18,0 Z" fill="${Pe.f}" stroke="${Pe.ln}" stroke-width="3"/>`;
  if (!fino) s += `<path d="M-8,93 q1,-13 0,-26 M2,96 q1,-15 0,-30 M12,90 q1,-12 0,-24" fill="none" stroke="${Pe.ln}" stroke-width="2.8" stroke-linecap="round" opacity=".85"/>`;
  return s + '</g>';
}
function pe(P, an, sd, v, d, lift) {
  const Pe = P.pele, T = P.pes, y0 = Math.min(0, an[1] + 46) - (lift || 0) * 0;
  const gy = an[1] + 46, fx = an[0];
  if (v === 'lado') {   // pé de perfil apontando para d
    if (T.tipo === 'descalco') return `<path d="M${f(fx - d * 22)},${f(an[1] - 4)} L${f(fx + d * 18)},${f(an[1] - 4)} C${f(fx + d * 40)},${f(gy - 26)} ${f(fx + d * 62)},${f(gy - 14)} ${f(fx + d * 60)},${f(gy - 2)} L${f(fx - d * 24)},${f(gy)} C${f(fx - d * 30)},${f(gy - 12)} ${f(fx - d * 26)},${f(gy - 30)} ${f(fx - d * 22)},${f(an[1] - 4)} Z" fill="${Pe.f}" stroke="${Pe.ln}" stroke-width="3"/>`;
    return `<path d="M${f(fx - d * 26)},${f(an[1] + 2)} L${f(fx + d * 20)},${f(an[1] + 2)} C${f(fx + d * 46)},${f(gy - 28)} ${f(fx + d * 68)},${f(gy - 16)} ${f(fx + d * 66)},${f(gy)} L${f(fx - d * 28)},${f(gy)} Z" fill="${T.f}" stroke="${dark(T.f, .35)}" stroke-width="3"/><path d="M${f(fx - d * 28)},${f(gy - 6)} L${f(fx + d * 66)},${f(gy - 6)}" stroke="${dark(T.f, .25)}" stroke-width="6"/>`;
  }
  const x = fx + sd * 5;
  if (T.tipo === 'descalco') return `<path d="M${f(x - 21)},${f(an[1] - 4)} C${f(x - 24)},${f(gy - 24)} ${f(x - 33)},${f(gy - 8)} ${f(x - 27)},${f(gy - 1)} Q${f(x)},${f(gy + 3)} ${f(x + 28)},${f(gy - 1)} C${f(x + 34)},${f(gy - 8)} ${f(x + 25)},${f(gy - 24)} ${f(x + 22)},${f(an[1] - 4)} Z" fill="${Pe.f}" stroke="${Pe.ln}" stroke-width="3"/>` +
    (v === 'costas' ? '' : `<path d="M${f(x - 14)},${f(gy - 2)} l0,-7 M${f(x - 4)},${f(gy - 1)} l0,-8 M${f(x + 6)},${f(gy - 1)} l0,-8 M${f(x + 16)},${f(gy - 2)} l0,-7" stroke="${Pe.ln}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`);
  const sh = T.tipo === 'chinelo' ? '' : `<path d="M${f(x - 28)},${f(an[1] + 2)} Q${f(x)},${f(an[1] - 8)} ${f(x + 28)},${f(an[1] + 2)} L${f(x + 31)},${f(gy)} L${f(x - 31)},${f(gy)} Z" fill="${T.f}" stroke="${dark(T.f, .35)}" stroke-width="3"/><path d="M${f(x - 31)},${f(gy - 7)} L${f(x + 31)},${f(gy - 7)}" stroke="${dark(T.f, .2)}" stroke-width="7"/>`;
  return sh;
}

// ------------------------------------------------------------ montagem
// o: { vista, dir, expr, olhar, inclina, luz, bracos:[[ombro,cotovelo,mao],..], pernas:[[quadril,joelho,ergue],..], corpo }
export function svg(P = DAVI, o = {}) {
  o = { vista: 'frente', dir: 1, expr: 'neutro', luz: -1, corpo: 0, ...o };
  const v = o.vista, d = o.dir, L = o.luz, uid = Math.floor(Math.random() * 1e9).toString(36);
  const k = v === 'tq' ? .5 : v === 'lado' ? 1 : 0, back = v === 'costas';
  const br = o.bracos || [[4, -2, 0], [4, -2, 0]], pr = o.pernas || [[2, 0, 0], [2, 0, 0]];
  const T = P.top, B = P.baixo, Pe = P.pele, lw = P.larg;
  const longa = ['moletom', 'jaqueta', 'social'].includes(T.tipo), calca = B.tipo === 'calca' || B.tipo === 'saia_longa';
  const TS = dark(T.f, .15), BS = dark(B.f, .2), cost = dark(T.f, .2);
  // largura do tronco por vista
  const tw = lw * (k === 1 ? .6 : k === .5 ? .86 : 1), sx = SHO.x * (k === 1 ? .1 : k === .5 ? .84 : 1) * (lw > 1 ? (1 + (lw - 1) * .8) : 1);
  const lean = o.corpo || 0;
  let back_ = '', mid = '', front = '';
  // ---- pernas (sd: -1 esquerda da tela, +1 direita). Em lado/tq, a perna "de trás" fica mais escura
  const legs = [];
  for (const [i, sd] of [[0, -1], [1, 1]].map(([i, s]) => [i, s])) {
    const [a1, a2, lift] = pr[i];
    const sgn = k > 0 ? d : sd;                     // de lado/3-4, ângulo positivo = para frente
    const hx = k === 1 ? sd * 8 : sd * HIP.x * (k === .5 ? .85 : 1) * lw;
    let hp = [hx, HIP.y], d1 = dirOf(a1, sgn), kn = add(hp, d1, LEG.L1 - (lift || 0) * .5);
    let d2 = dirOf(a1 - a2, sgn), an = add(kn, d2, LEG.L2 - (lift || 0) * .5);
    if (o.ik) {   // cinemática inversa: pé no alvo, joelho dobra para frente (ou para fora, de frente)
      hp = [hx, HIP.y + (o.ik.quadril || 0)]; an = o.ik.pes[i];
      kn = ik(hp, an, LEG.L1, LEG.L2, k > 0 ? d : sd, k > 0 ? 1 : .3);
      d2 = [(an[0] - kn[0]) / LEG.L2, (an[1] - kn[1]) / LEG.L2];
    }
    const farLeg = k > 0 && (k === 1 ? sd === -d : sd === -d);
    const pele = farLeg ? Pe.sh : Pe.f, cl = calca ? (farLeg ? BS : B.f) : pele;
    let s = `<path d="${tube(hp, kn, LEG.r * lw ** .5)} ${tube(kn, an, LEG.r * lw ** .5)}" fill="${cl}"/>`;
    if (!farLeg) s += `<path d="${shade(hp, kn, LEG.r, -L)} ${shade(kn, an, LEG.r, -L)}" fill="${calca ? BS : Pe.sh}" opacity="${calca ? .4 : .22}"/>`;
    if (calca) s += `<path d="${tube(add(an, d2, -14), add(an, d2, 2), LEG.r * 1.08)}" fill="${dark(B.f, .1)}"/>`;
    s += pe(P, an, sd, v, d, lift);
    legs.push({ s, far: farLeg, hp, kn });
  }
  legs.filter(l => l.far).forEach(l => back_ += l.s); legs.filter(l => !l.far).forEach(l => back_ += l.s);
  // ---- quadril / bermuda / pescoço
  const bw = 69 * tw, bwb = 73 * tw, by1 = calca ? -255 : -260;
  const sb = k === 1 ? `M${f(-bw)},-462 L${f(bw)},-462 L${f(bwb + 6)},${by1} L${f(-bwb + 2)},${by1} Z`
    : `M${f(-bw)},-462 L${f(bw)},-462 L${f(bwb)},${by1} L5,${by1} L0,-303 L-5,${by1} L${f(-bwb)},${by1} Z`;
  // roupa de baixo presa ao quadril e às coxas (não ao tronco): acompanha qualquer pose
  const qyP = o.ik ? o.ik.quadril || 0 : 0;
  const cuffs = [];
  for (const l of legs) {
    const ux = (l.kn[0] - l.hp[0]) / LEG.L1, uy = (l.kn[1] - l.hp[1]) / LEG.L1;
    const e = add(l.hp, [ux, uy], 120), r = (k === 1 ? 44 : 37) * tw;
    const s0 = add(l.hp, [ux, uy], -30), n = [-uy, ux];
    const P2 = (p, kk) => `${f(p[0] + n[0] * kk)},${f(p[1] + n[1] * kk)}`;
    cuffs.push({ far: l.far, d: `M${P2(s0, r)} L${P2(e, r + 2)} L${P2(e, -r - 2)} L${P2(s0, -r)} Z`, e, n, r });
  }
  const pelvis = k === 1 ? `M${f(-46 * lw)},-470 L${f(46 * lw)},-470 L${f(50 * lw)},-372 Q0,-360 ${f(-50 * lw)},-372 Z` : `M${f(-bw)},-470 L${f(bw)},-470 L${f(bw + 2)},-372 Q0,-356 ${f(-bw - 2)},-372 Z`;
  const pelvisQ = `<g transform="translate(0 ${f(qyP)}) rotate(${f((o.corpo || 0) * .5)} 0 -400)"><path d="${pelvis}" fill="${B.f}"/><path d="${pelvis}" fill="url(#tx${uid})"/>${k < 1 ? `<path d="M0,-450 L0,-372" stroke="${dark(B.f, .45)}" stroke-width="4" stroke-linecap="round" opacity=".5"/>` : ''}<path d="M${f(-L * bw)},-470 L${f(-L * bw * .55)},-470 L${f(-L * bw * .58)},-366 L${f(-L * bw)},-372 Z" fill="${BS}" opacity=".3"/></g>`;
  let pel = '';
  if (!calca) for (const c of cuffs.filter(c => c.far)) pel += `<path d="${c.d}" fill="${BS}"/>`;
  pel += pelvisQ;
  if (!calca) for (const c of cuffs.filter(c => !c.far)) pel += `<path d="${c.d}" fill="${B.f}"/><path d="${c.d}" fill="url(#tx${uid})"/><path d="M${f(c.e[0] + c.n[0] * (c.r - 3))},${f(c.e[1] + c.n[1] * (c.r - 3))} L${f(c.e[0] - c.n[0] * (c.r - 3))},${f(c.e[1] - c.n[1] * (c.r - 3))}" stroke="${BS}" stroke-width="5" opacity=".6"/>`;
  back_ += pel;
  mid += `<path d="${tube([d * k * 10, -745], [d * k * 6, -700], 20)}" fill="${Pe.f}"/><ellipse cx="${f(d * k * 12 + L * 3)}" cy="-722" rx="20" ry="9" fill="${Pe.sh}" opacity=".4"/>`;
  // ---- braços
  const arms = [];
  for (const [i, sd] of [[0, -1], [1, 1]]) {
    const [a1, a2, ah] = br[i];
    const sgn = k > 0 ? d : sd;
    const far = k > 0 && sd === -d;
    if (k === 1 && far && !o.bracoTras) { arms.push({ far, s: '', manga: '' }); }
    const sh = [k === 1 ? -d * 4 + (far ? -d * 10 : 0) : sd * sx, SHO.y + (far && k === .5 ? 4 : 0)];   // (tronco inteiro desce junto, ver translate abaixo)
    const d1 = dirOf(a1, sgn), el = add(sh, d1, ARM.L1), d2 = dirOf(a1 + a2, sgn), wr = add(el, d2, ARM.L2);
    const ang = Math.atan2(-d2[0], d2[1]) * 180 / Math.PI + (ah || 0) * sd;
    const sh0 = add(sh, d1, 30), path = `${tube(sh0, el, ARM.r)} ${tube(el, wr, ARM.r)}`;
    const cor = longa ? (far ? TS : T.f) : (far ? Pe.sh : Pe.f);
    let s = `<path d="${path}" fill="${cor}"/>`;
    if (!far) s += `<path d="${shade(sh0, el, ARM.r, -L)} ${shade(el, wr, ARM.r, -L)}" fill="${longa ? TS : Pe.sh}" opacity="${longa ? .45 : .22}"/>`;
    if (longa) s += `<path d="${tube(add(wr, d2, -16), add(wr, d2, -2), ARM.r * 1.12)}" fill="${dark(T.f, .1)}"/>`;
    s += mao(P, wr, ang, k === 1 ? d * (o.palma ? -1 : 1) : sd, -L, k === 1);
    // manga (gira com o ombro)
    let manga = '';
    if (T.tipo !== 'regata') {
      const rot = `rotate(${f(-sgn * (a1 - 4))} ${f(sh[0])} ${f(sh[1])})`;
      if (k === 1) manga = `<g transform="${rot}"><path d="M${f(sh[0] - 34)},-706 C${f(sh[0] - 36)},-650 ${f(sh[0] - 30)},-620 ${f(sh[0] - 30)},-598 L${f(sh[0] + 30)},-598 C${f(sh[0] + 30)},-620 ${f(sh[0] + 36)},-650 ${f(sh[0] + 34)},-706 Q${f(sh[0])},-722 ${f(sh[0] - 34)},-706 Z" fill="${far ? TS : T.f}"/>${longa ? '' : `<path d="M${f(sh[0] - 29)},-601 L${f(sh[0] + 29)},-601" stroke="${cost}" stroke-width="5"/>`}</g>`;
      else manga = `<g transform="${rot} translate(${f(sh[0])} 0) scale(${sd * (k === .5 && far ? .8 : 1)} 1) translate(${-SHO.x} 0)"><path d="M36,-713 C78,-715 104,-703 110,-679 C113,-662 109,-642 109,-628 L112,-598 L58,-598 L56,-706 Z" fill="${far ? TS : T.f}"/><path d="M36,-713 C78,-715 104,-703 110,-679 C113,-662 109,-642 109,-628 L112,-598 L58,-598 L56,-706 Z" fill="url(#tx${uid})"/>${longa ? '' : `<path d="M62,-601 L111,-601" stroke="${cost}" stroke-width="5" opacity=".8"/>`}<path d="M66,-704 C46,-692 44,-664 62,-646" fill="none" stroke="${cost}" stroke-width="7" stroke-linecap="round"/></g>`;
    }
    if (!(k === 1 && far && !o.bracoTras)) arms.push({ far, s, manga, frente: (o.frente || [0, 0])[i] });
  }
  // ---- tronco
  const body = k === 1
    ? `M${f(-40 * lw)},-708 Q${f(d * 8)},${f(-722)} ${f(40 * lw)},-708 C${f(46 * lw)},-640 ${f((d > 0 ? 50 : 44) * lw)},-540 ${f(46 * lw)},-425 L${f(-46 * lw)},-425 C${f(-44 * lw)},-540 ${f(-46 * lw)},-640 ${f(-40 * lw)},-708 Z`
    : `M${f(-27 * tw)},-711 Q0,-697 ${f(27 * tw)},-711 L${f(56 * tw)},-706 C${f(61 * tw)},-680 ${f(61 * tw)},-630 ${f(61 * tw)},-595 C${f(62 * tw)},-560 ${f(68 * tw)},-510 ${f(70 * tw)},-480 L${f(70 * tw)},-425 Q0,-421 ${f(-70 * tw)},-425 L${f(-70 * tw)},-480 C${f(-68 * tw)},-510 ${f(-62 * tw)},-560 ${f(-61 * tw)},-595 C${f(-61 * tw)},-630 ${f(-61 * tw)},-680 ${f(-56 * tw)},-706 Z`;
  let torso = `<clipPath id="cc${uid}"><path d="${body}"/></clipPath><path d="${body}" fill="${T.f}"/>`;
  torso += `<g clip-path="url(#cc${uid})"><path d="M${f(-L * 120)},-730 L${f(-L * 40 * tw)},-730 C${f(-L * 46 * tw)},-640 ${f(-L * 50 * tw)},-520 ${f(-L * 50 * tw)},-420 L${f(-L * 120)},-420 Z" fill="${TS}" opacity=".3"/>`;
  if (T.tipo === 'jaqueta' && !back) torso += `<path d="M${f(d * k * 22)},-705 L${f(d * k * 22)},-425" stroke="${dark(T.f, .4)}" stroke-width="5"/>${T.faixa ? `<path d="M-120,-560 L120,-560 L120,-540 L-120,-540 Z" fill="${T.faixa}"/>` : ''}`;
  if (T.tipo === 'social' && !back) torso += `<path d="M${f(d * k * 18)},-700 L${f(d * k * 18)},-425" stroke="${dark(T.f, .25)}" stroke-width="4"/>` + [-660, -600, -540, -480].map(y => `<circle cx="${f(d * k * 18 + 8)}" cy="${y}" r="4" fill="${dark(T.f, .35)}"/>`).join('');
  if (T.estampa && !back) torso += `<g transform="translate(${f(d * k * 20)} -580) scale(${1 - k * .5} 1)">${T.estampa}</g>`;
  if (back && P.bau) torso += '';
  torso += `</g><path d="${body}" fill="url(#tx${uid})"/>`;
  if (!back) torso += k === 1 ? `<path d="M${f(d * 30)},-712 Q${f(d * 38)},-700 ${f(d * 40)},-690" stroke="${cost}" stroke-width="7" fill="none" stroke-linecap="round"/>` : `<path d="M${f(-28 * tw + d * k * 10)},-709 Q${f(d * k * 10)},-692 ${f(28 * tw + d * k * 10)},-709" fill="none" stroke="${cost}" stroke-width="8" stroke-linecap="round"/>`;
  else torso += `<path d="M-26,-712 Q0,-706 26,-712" fill="none" stroke="${cost}" stroke-width="6" stroke-linecap="round"/>`;
  if (T.tipo === 'social' && !back) torso += `<path d="M${f(-30 + d * k * 10)},-716 L${f(d * k * 10)},-690 L${f(30 + d * k * 10)},-716" fill="${T.f}" stroke="${cost}" stroke-width="4"/>`;
  // mochila / baú de entrega (costas e lado)
  let bag = '';
  if (P.bau) {
    if (back) bag = `<rect x="-95" y="-760" width="190" height="230" rx="16" fill="${P.bau}"/><rect x="-95" y="-760" width="190" height="230" rx="16" fill="none" stroke="${dark(P.bau, .3)}" stroke-width="5"/><path d="M-95,-700 L95,-700" stroke="${dark(P.bau, .25)}" stroke-width="5"/>`;
    else if (k === 1) bag = `<rect x="${f(-d * 40 - (d > 0 ? 110 : 0))}" y="-765" width="110" height="235" rx="14" fill="${P.bau}"/><rect x="${f(-d * 40 - (d > 0 ? 110 : 0))}" y="-765" width="110" height="235" rx="14" fill="none" stroke="${dark(P.bau, .3)}" stroke-width="5"/>`;
  }
  // ordem de desenho
  const farArms = arms.filter(a => a.far), nearArms = arms.filter(a => !a.far);
  let g = '';
  if (!back && k === 1) g += bag;
  g += farArms.map(a => a.s + a.manga).join('');
  if (back) {   // de costas: braços na frente do tronco ficam atrás (invertido)
    g += mid + torso + nearArms.map(a => a.manga).join('') + nearArms.map(a => a.s).join('') + bag;
  } else {
    g += mid + nearArms.filter(a => !a.frente).map(a => a.s).join('') + torso + nearArms.map(a => a.manga).join('') + nearArms.filter(a => a.frente).map(a => a.s).join('');
  }
  g += cabeca(P, { ...o, hx: d * k * 6 }, uid);
  const qy = o.ik ? o.ik.quadril || 0 : 0;
  const body2 = `<g transform="translate(0 ${f(qy)}) rotate(${lean} 0 -400)">${g}</g>`;
  const s = P.alt !== 1 ? `<g transform="scale(${P.alt})">${back_}${body2}</g>` : back_ + body2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}">
<defs><pattern id="tx${uid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,6 M0,0 L6,0" stroke="#000" stroke-opacity=".07" stroke-width="1.4"/></pattern></defs>
<g stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
}

// ------------------------------------------------------------ andar / correr / abaixar (pés presos no chão)
// fase em radianos; tipo 'andar' | 'correr'. Devolve opções para svg() + vel (unidades por radiano de fase).
const ANK = -46, LL = LEG.L1 + LEG.L2;
const sm = x => x * x * (3 - 2 * x);
export function marcha(fase, tipo = 'andar', vista = 'lado', dir = 1, amp = 1) {
  const run = tipo === 'correr', S = (run ? 300 : 215) * amp, st = run ? .4 : .6, lift = run ? 120 : 50;
  const lado = vista === 'lado' || vista === 'tq';
  const pes = [], hips = [];
  for (let i = 0; i < 2; i++) {
    const p = (((fase / (2 * Math.PI)) + i * .5) % 1 + 1) % 1;
    let x, y;
    if (p < st) { const u = p / st; x = S / 2 - u * S; y = ANK; }                       // apoio: pé recua (preso ao chão)
    else { const u = (p - st) / (1 - st); x = -S / 2 + sm(u) * S; y = ANK - lift * Math.sin(Math.PI * u) * (run ? (u < .5 ? 1 : .8) : 1); if (run) x -= Math.sin(Math.PI * u) * 40 * (1 - u); }
    if (lado) pes.push([dir * x * (vista === 'tq' ? .8 : 1), y]); else pes.push([(i ? 1 : -1) * HIP.x, ANK - (p < st ? 0 : lift * .9 * Math.sin(Math.PI * (p - st) / (1 - st)))]);
  }
  // altura do quadril: o mais alto possível com joelho levemente dobrado (sem esticar demais)
  let qmax = -Infinity;
  pes.forEach((pe, i) => { if (pe[1] < ANK - 1) return; const hx = lado ? 0 : pe[0]; const dx = pe[0] - hx, h = Math.sqrt(Math.max(0, (LL * (run ? .96 : .992)) ** 2 - dx * dx)); qmax = Math.max(qmax, pe[1] - h - HIP.y); });
  if (qmax === -Infinity) qmax = -(run ? 12 : 4);   // fase de voo (corrida)
  const quadril = qmax + (run ? 10 : 2);
  const ph = fase, a = Math.sin(ph);
  const bracos = run ? [[-a * 55 * amp, 95, 0], [a * 55 * amp, 95, 0]] : [[-a * 26 * amp, 14, 0], [a * 26 * amp, 14, 0]];
  if (!lado) { bracos[0] = [4 + a * 8, -6, 0]; bracos[1] = [4 - a * 8, -6, 0]; }
  return { ik: { quadril, pes }, bracos, corpo: lado ? dir * (run ? 12 : 3) : 0, bracoTras: lado, vel: S / (st * 2 * Math.PI) };
}
// abaixar (agachar com pés no chão): t de 0 (em pé) a 1 (agachado)
export function abaixar(t, vista = 'lado', dir = 1) {
  const lado = vista !== 'frente' && vista !== 'costas', q = sm(Math.min(1, Math.max(0, t))) * 165;
  const pes = lado ? [[dir * (10 + q * .25), ANK], [dir * (45 + q * .3), ANK]] : [[-HIP.x - 10 * t, ANK], [HIP.x + 10 * t, ANK]];
  return { ik: { quadril: q, pes }, corpo: lado ? dir * q * .14 : 0 };
}
export function andar(fase, vista = 'lado', amp = 1) { const m = marcha(fase, 'andar', vista, 1, amp); return { ...m, sobe: 0 }; }
