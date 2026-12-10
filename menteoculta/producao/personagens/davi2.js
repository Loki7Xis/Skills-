// Davi v2 — marionete 2D chapada, medidas tiradas dos quadros da referência.
// Escala: camiseta = 400 u de altura. Topo do cabelo y≈150, sola y≈1395, centro x=300.
const SK = { f: '#B8713F', ln: '#8E5229', sh: '#A2602F', lt: '#C98653' };          // pele: preenchimento, contorno, sombra, luz
const HAIR = { f: '#241813', ln: '#150e0b', hi: '#4a372d' };
const FACE = { dark: '#1c1411', mouth: '#3d1424', tongue: '#e0798a', white: '#fbf8f1', eyeLn: '#9b8f86' };
const OUTFITS = {
  casa: { shirt: '#E9E5DF', shirtLn: '#B7AFA6', seam: '#9D958C', pants: '#3F507F', pantsLn: '#2C3961', shorts: true, text: '#2a2a2a' },
  moto: { shirt: '#E9762B', shirtLn: '#B85718', seam: '#A84C12', inner: '#E9E5DF', pants: '#33476E', pantsLn: '#22304D', shorts: false, shoe: '#EFEFEC', shoeLn: '#a9a9a4', sole: '#3b3b3b', text: '#2a2a2a', longSleeve: true },
};
const LW = 2.6; // espessura do contorno (fina, como na referência)
const P = a => a.map(p => p.map(v => +v.toFixed(1)).join(',')).join(' ');
const rot = (x, y, ox, oy, deg) => { const a = deg * Math.PI / 180, dx = x - ox, dy = y - oy; return [ox + dx * Math.cos(a) - dy * Math.sin(a), oy + dx * Math.sin(a) + dy * Math.cos(a)]; };

// segmento reto chapado (braço/perna), pontas retas
function seg(a, b, w, fill, ln) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2;
  return `<polygon points="${P([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]])}" fill="${fill}" stroke="${ln}" stroke-width="${LW}" stroke-linejoin="round"/>`;
}
// luva: palma + polegar + traços dos dedos (aponta na direção do antebraço)
function hand(x, y, deg, side) {
  const t = side; // +1 = mão direita da tela (polegar pra dentro)
  return `<g transform="translate(${x},${y}) rotate(${deg})">
    <path d="M-25,-6 L25,-6 L27,56 Q27,94 0,94 Q-27,94 -27,56 Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M${-22 * t},16 Q${-42 * t},28 ${-37 * t},52 Q${-31 * t},62 ${-21 * t},52" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M-10,74 v15 M2,76 v16 M14,74 v15" stroke="${SK.ln}" stroke-width="2.6" stroke-linecap="round" opacity=".75"/></g>`;
}
function arm(sh, a1, a2, L1, L2, w, fill, ln, side) {
  const r1 = a1 * Math.PI / 180, r2 = (a1 + a2) * Math.PI / 180;
  const el = [sh[0] + Math.sin(r1) * L1, sh[1] + Math.cos(r1) * L1], wr = [el[0] + Math.sin(r2) * L2, el[1] + Math.cos(r2) * L2];
  return { svg: seg(sh, el, w, fill, ln) + `<circle cx="${el[0]}" cy="${el[1]}" r="${w / 2 - 1}" fill="${fill}"/>` + seg(el, wr, w, fill, ln).replace(`stroke="${ln}"`, `stroke="${ln}"`) + `<circle cx="${el[0]}" cy="${el[1]}" r="${w / 2 - LW}" fill="${fill}"/>` + hand(wr[0], wr[1], -(a1 + a2), side), el, wr };
}

// ---------------------------------------------------------------- cabeça
function headSVG(cx, cy, R, expr, view) {
  const k = { front: 0, tq: 1, side: 2 }[view];
  let s = '';
  // orelhas (atrás da cabeça)
  const ears = k === 0 ? [-1, 1] : k === 1 ? [-1] : [];
  ears.forEach(sd => { const ex = cx + sd * R * (k ? .86 : .97); s += `<ellipse cx="${ex}" cy="${cy + R * .06}" rx="${R * .17}" ry="${R * .22}" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/><path d="M${ex - sd * R * .05},${cy - R * .03} q${sd * R * .07},${R * .09} 0,${R * .17}" fill="none" stroke="${SK.ln}" stroke-width="2.4" opacity=".6"/>`; });
  // crânio (levemente ovo) + sombra suave de um lado
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 1.04}" fill="url(#skinG)" stroke="${SK.ln}" stroke-width="${LW}"/>`;
  if (k === 2) { s += `<ellipse cx="${cx - R * .12}" cy="${cy + R * .06}" rx="${R * .17}" ry="${R * .22}" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/><path d="M${cx - R * .16},${cy - R * .03} q${R * .07},${R * .09} 0,${R * .17}" fill="none" stroke="${SK.ln}" stroke-width="2.4" opacity=".6"/>`; }
  // cabelo
  s += hairSVG(cx, cy, R, k);
  // rosto
  s += faceSVG(cx, cy, R, expr, k);
  return s;
}
function hairSVG(cx, cy, R, k) {
  const hx = cx - [0, R * .12, R * .3][k];
  // contorno externo ondulado: arco de cachos do lado esquerdo ao direito, descendo até a altura dos olhos
  const a0 = [168, 160, 150][k], a1 = [372, 352, 318][k];
  const bumps = 16; let d = '';
  const pt = (a, rr) => [hx + Math.cos(a * Math.PI / 180) * rr, cy - R * .08 + Math.sin(a * Math.PI / 180) * rr * 1.02];
  for (let i = 0; i <= bumps; i++) {
    const a = a0 + (a1 - a0) * i / bumps; const p = pt(a, R * 1.1);
    if (i === 0) { d = `M${pt(a0, R * .96).join(',')} L${p.join(',')}`; continue; }
    const am = a - (a1 - a0) / bumps / 2; const c = pt(am, R * 1.25);
    d += ` Q${c.join(',')} ${p.join(',')}`;
  }
  // linha da testa (de volta, por dentro do crânio)
  const end = pt(a1, R * .96);
  d += ` L${end.join(',')}`;
  const fx = cx + [0, R * .25, R * .55][k];
  d += k === 2 ? ` Q${cx + R * .7},${cy - R * .62} ${cx + R * .3},${cy - R * .75} Q${cx - R * .3},${cy - R * .55} ${pt(a0, R * .96).join(',')} Z`
    : ` Q${fx + R * .62},${cy - R * .5} ${fx + R * .25},${cy - R * .74} Q${fx - R * .1},${cy - R * .86} ${fx - R * .5},${cy - R * .7} Q${fx - R * .9},${cy - R * .45} ${pt(a0, R * .96).join(',')} Z`;
  return `<path d="${d}" fill="${HAIR.f}" stroke="${HAIR.ln}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M${hx - R * .5},${cy - R * .82} Q${hx - R * .05},${cy - R * 1.1} ${hx + R * .38},${cy - R * .92}" fill="none" stroke="${HAIR.hi}" stroke-width="${R * .07}" stroke-linecap="round"/>`;
}
function faceSVG(cx, cy, R, E, k) {
  const fx = cx + [0, R * .28, R * .62][k];
  const sp = [R * .2, R * .17, 0][k];
  const ey = cy + R * .02;
  const eyes = k === 2 ? [fx + R * .1] : [fx - sp, fx + sp];
  let s = '';
  // sobrancelhas: barras grossas e curtas
  const B = { neutro: [0, 0], susto: [0, -.1], feliz: [0, -.04], triste: [-.3, -.02], bravo: [.38, .05], focado: [.2, .03], fechado: [-.08, -.02], cansado: [-.12, .02], mastigando: [0, -.02] }[E] || [0, 0];
  eyes.forEach((x, i) => {
    const sd = k === 2 ? 1 : (i ? 1 : -1); const by = cy - R * .3 + B[1] * R, len = R * .27, h = R * .095;
    const tilt = B[0] * 40 * -sd;
    s += `<rect x="${x - len / 2}" y="${by - h / 2}" width="${len}" height="${h}" rx="${h / 2}" fill="${FACE.dark}" transform="rotate(${tilt} ${x} ${by})"/>`;
  });
  // olhos
  eyes.forEach(x => {
    if (E === 'susto') s += `<circle cx="${x}" cy="${ey}" r="${R * .16}" fill="${FACE.white}" stroke="${FACE.eyeLn}" stroke-width="3"/><circle cx="${x + (k ? R * .03 : 0)}" cy="${ey + R * .02}" r="${R * .065}" fill="${FACE.dark}"/>`;
    else if (E === 'fechado') s += `<path d="M${x - R * .09},${ey} q${R * .09},${R * .08} ${R * .18},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .045}" stroke-linecap="round"/>`;
    else if (E === 'feliz') s += `<path d="M${x - R * .09},${ey + R * .02} q${R * .09},${-R * .1} ${R * .18},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .045}" stroke-linecap="round"/>`;
    else s += `<ellipse cx="${x}" cy="${ey}" rx="${R * .055}" ry="${R * (E === 'focado' ? .045 : .06)}" fill="${FACE.dark}"/>`;
    if (E === 'cansado') s += `<path d="M${x - R * .08},${ey - R * .055} h${R * .16}" stroke="${SK.ln}" stroke-width="3" stroke-linecap="round"/>`;
  });
  // nariz: tracinho
  const nx = k === 2 ? cx + R * .98 : fx + R * .03, ny = cy + R * .2;
  s += k === 2 ? `<path d="M${nx - 2},${ny - R * .1} q${R * .14},${R * .1} 0,${R * .17}" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>`
    : `<path d="M${nx - R * .02},${ny - R * .07} q${R * .07},${R * .06} ${-R * .01},${R * .1}" fill="none" stroke="${SK.ln}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  // boca
  const mx = k === 2 ? cx + R * .74 : fx + (k ? R * .04 : 0), my = cy + R * .46;
  if (E === 'susto') s += `<ellipse cx="${mx}" cy="${my}" rx="${R * .11}" ry="${R * .16}" fill="${FACE.mouth}"/><ellipse cx="${mx}" cy="${my + R * .08}" rx="${R * .07}" ry="${R * .05}" fill="${FACE.tongue}"/>`;
  else if (E === 'fechado') s += `<ellipse cx="${mx}" cy="${my}" rx="${R * .1}" ry="${R * .14}" fill="${FACE.mouth}"/><ellipse cx="${mx}" cy="${my + R * .07}" rx="${R * .065}" ry="${R * .045}" fill="${FACE.tongue}"/>`;
  else if (E === 'feliz') s += `<path d="M${mx - R * .17},${my - R * .05} q${R * .17},${R * .26} ${R * .34},0 z" fill="${FACE.mouth}"/><path d="M${mx - R * .1},${my + R * .07} q${R * .1},${R * .07} ${R * .2},0" fill="${FACE.tongue}"/>`;
  else if (E === 'triste') s += `<path d="M${mx - R * .12},${my + R * .04} q${R * .12},${-R * .11} ${R * .24},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .04}" stroke-linecap="round"/>`;
  else if (E === 'bravo') s += `<path d="M${mx - R * .11},${my} h${R * .22}" stroke="${FACE.dark}" stroke-width="${R * .04}" stroke-linecap="round"/>`;
  else if (E === 'mastigando') s += `<path d="M${mx - R * .1},${my} q${R * .1},${R * .07} ${R * .2},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .04}" stroke-linecap="round"/><ellipse cx="${mx - R * .36}" cy="${my - R * .1}" rx="${R * .17}" ry="${R * .14}" fill="${SK.sh}" opacity=".5"/><ellipse cx="${mx + R * .36}" cy="${my - R * .1}" rx="${R * .17}" ry="${R * .14}" fill="${SK.sh}" opacity=".5"/>`;
  else if (E === 'focado') s += `<path d="M${mx - R * .09},${my + R * .01} q${R * .1},${R * .03} ${R * .19},${-R * .03}" fill="none" stroke="${FACE.dark}" stroke-width="${R * .04}" stroke-linecap="round"/>`;
  else s += `<path d="M${mx - R * .1},${my} q${R * .1},${R * .08} ${R * .2},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .04}" stroke-linecap="round"/>`;
  return s;
}

// ---------------------------------------------------------------- corpo (medidas relativas à largura da cabeça, Hw=240)
function davi({ view = 'front', outfit = 'casa', expr = 'neutro', pose = {} } = {}) {
  const O = OUTFITS[outfit], k = { front: 0, tq: 1, side: 2 }[view];
  const f = [1, .86, .5][k];                       // achatamento lateral por vista
  const cx = 300, R = 120, hy = 309;
  const tTop = 432, tBot = 836;
  const tx = cx + [0, 6, 10][k];
  const shW = 232 * f, hemW = 216 * f;              // ombro (sem manga) e barra
  const sBot = O.shorts ? 1062 : 900, shTop = 214 * f, shBot = 226 * f;
  const legW = 58, armW = 43, L1 = 214, L2 = 196;
  // ---- pernas + pés
  const legXs = k === 0 ? [tx - 56, tx + 56] : k === 1 ? [tx - 44, tx + 46] : [tx - 6, tx + 16];
  const legs = legXs.map((x, i) => {
    const swing = (pose.walk || 0) * (i ? 1 : -1);
    const top = [x, sBot - 60], foot = [x + swing * 70, 1338];
    let s = seg(top, foot, legW, O.shorts ? SK.f : O.pants, O.shorts ? SK.ln : O.pantsLn);
    if (O.shoe) {
      const fx = foot[0] + [0, 12, 24][k];
      s += `<path d="M${fx - 38},${foot[1] - 4} Q${fx - 38},${foot[1] - 24} ${fx - 14},${foot[1] - 24} L${fx + 22},${foot[1] - 20} Q${fx + 44 + k * 8},${foot[1] - 10} ${fx + 42 + k * 8},${foot[1] + 28} L${fx - 38},${foot[1] + 28} Z" fill="${O.shoe}" stroke="${O.shoeLn}" stroke-width="${LW}" stroke-linejoin="round"/>
        <rect x="${fx - 40}" y="${foot[1] + 24}" width="${84 + k * 8}" height="13" rx="6" fill="${O.sole}"/>`;
    } else {
      const fx = foot[0] + [0, 10, 24][k];
      s += `<path d="M${fx - 33},${foot[1] + 8} Q${fx - 35},${foot[1] - 28} ${fx},${foot[1] - 28} Q${fx + 35 + k * 10},${foot[1] - 28} ${fx + 35 + k * 12},${foot[1] + 16} Q${fx + 35},${foot[1] + 50} ${fx},${foot[1] + 50} Q${fx - 33},${foot[1] + 50} ${fx - 33},${foot[1] + 8} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>
        <path d="M${fx - 13},${foot[1] + 33} v11 M${fx},${foot[1] + 35} v12 M${fx + 13},${foot[1] + 33} v11 M${fx + 24},${foot[1] + 29} v10" stroke="${SK.ln}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
    }
    return s;
  });
  // ---- short em "A" (boca larga, perna fina solta dentro) / calça reta
  const yT = tBot - 26;
  const shortsPath = O.shorts
    ? `M${tx - shTop / 2},${yT} H${tx + shTop / 2} L${tx + shBot / 2 + 8 * f},${sBot} H${tx + 7 * f} L${tx},${sBot - 62} L${tx - 7 * f},${sBot} H${tx - shBot / 2 - 8 * f} Z`
    : `M${tx - shTop / 2},${yT} H${tx + shTop / 2} L${tx + shTop / 2 + 2},${sBot} H${tx - shTop / 2 - 2} Z`;
  const shorts = `<path d="${shortsPath}" fill="${O.pants}" stroke="${O.pantsLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${shortsPath}" fill="url(#weave)"/>` +
    (O.shorts && k < 2 ? `<path d="M${tx},${tBot + 6} V${tBot + 74}" stroke="${O.pantsLn}" stroke-width="3" opacity=".8"/>` : '');
  // ---- braços: saem de dentro da manga
  const shY = tTop + 66;
  const armCol = O.longSleeve ? O.shirt : SK.f, armLn = O.longSleeve ? O.shirtLn : SK.ln;
  const arms = [-1, 1].map(sd => {
    const shx = k === 2 ? tx - 2 : tx + sd * (shW / 2 + 14 * f) + (k === 1 && sd < 0 ? 10 : 0);
    const [a1, a2] = pose.arms?.[sd < 0 ? 0 : 1] ?? [sd * 7, 0];
    const A = arm([shx, shY], a1, a2, L1, L2, armW, armCol, armLn, sd);
    let s = A.svg;
    if (O.longSleeve) {
      const r2 = (a1 + a2) * Math.PI / 180; const cxw = A.wr[0] - Math.sin(r2) * 6, cyw = A.wr[1] - Math.cos(r2) * 6;
      s = s.replace('<g transform', `<g transform="translate(${cxw},${cyw}) rotate(${-(a1 + a2)})"><rect x="-25" y="-15" width="50" height="17" rx="4" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}"/></g><g transform`);
    }
    // manga bufante: ombro redondo pra fora; a borda de dentro é a costura em arco
    const w = shW / 2 + 10 * f, sw = (k === 2 ? 36 : 40), sh = 140;
    const outer = `M${-sd * (w - 44 * f)},${-shY + tTop + 2} Q${sd * (sw * .2)},${-shY + tTop - 8} ${sd * sw},${-shY + tTop + 52} L${sd * (sw - 2)},${-shY + tTop + sh} L${-sd * (26 * f)},${-shY + tTop + sh + 6}`;
    const inner = ` Q${-sd * (w - 4 * f)},${-shY + tTop + 70} ${-sd * (w - 44 * f)},${-shY + tTop + 2} Z`;
    const rotS = Math.max(-40, Math.min(150, a1 * sd)) * sd * .85;
    const sleeve = O.longSleeve ? '' : `<g transform="translate(${shx},${shY}) rotate(${-rotS})">
      <path d="${outer}${inner}" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${outer}${inner}" fill="url(#weave)"/>
      <path d="M${-sd * (26 * f)},${-shY + tTop + sh + 6}${inner.replace(' Z', '')}" fill="none" stroke="${O.seam}" stroke-width="6" stroke-linecap="round"/></g>`;
    return { s, sleeve, sd };
  });
  // ---- tronco: trapézio, ombros largos e arredondados, barra mais estreita
  const torsoD = `M${tx - shW / 2},${tTop + 44} Q${tx - shW / 2 + 2},${tTop} ${tx - shW / 2 + 46},${tTop} H${tx + shW / 2 - 46} Q${tx + shW / 2 - 2},${tTop} ${tx + shW / 2},${tTop + 44} L${tx + hemW / 2},${tBot} H${tx - hemW / 2} Z`;
  let torso = `<path d="${torsoD}" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${torsoD}" fill="url(#weave)"/>
    <path d="M${tx + hemW / 2 - 34 * f},${tTop + 120} L${tx + hemW / 2 - 26 * f},${tBot - 4}" stroke="${O.shirtLn}" stroke-width="22" opacity=".18" stroke-linecap="round"/>`;
  if (outfit === 'moto' && k < 2) {
    const ix = tx + (k ? 14 : 0);
    torso += `<path d="M${ix - 32},${tTop + 4} H${ix + 32} L${ix + 28},${tBot} H${ix - 28} Z" fill="${O.inner}" stroke="#b7afa6" stroke-width="${LW}"/>
      <path d="M${ix - 32},${tTop + 4} L${ix - 28},${tBot} M${ix + 32},${tTop + 4} L${ix + 28},${tBot}" stroke="${O.seam}" stroke-width="5"/>`;
  }
  if (k < 2) torso += outfit === 'moto'
    ? `<text x="${tx + (k ? 14 : 0)}" y="${tTop + 150}" font-family="RC" font-weight="800" font-size="15" fill="${O.text}" text-anchor="middle">@menteoculta</text>`
    : `<text x="${tx + (k ? 12 : 0)}" y="${tTop + 172}" font-family="RC" font-weight="800" font-size="${k ? 28 : 32}" fill="${O.text}" text-anchor="middle" opacity=".88">@menteoculta</text>`;
  if (k === 2 && outfit === 'moto') torso += `<rect x="${tx - 112}" y="${tTop + 20}" width="62" height="290" rx="18" fill="#F2C21B" stroke="#b28c10" stroke-width="${LW}"/>`;
  // ---- pescoço curto + gola
  const nk = tx + [0, 16, 30][k], neckW = R * .6;
  const neck = `<path d="M${nk - neckW / 2},${hy + R * .8} V${tTop + 14} H${nk + neckW / 2} V${hy + R * .8} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>`;
  const collar = k < 2 ? `<path d="M${nk - neckW / 2 - 12},${tTop + 2} Q${nk},${tTop + 34} ${nk + neckW / 2 + 12},${tTop + 2}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/>` : '';
  const head = headSVG(cx + [0, 8, 20][k], hy, R, expr, view);
  const ground = `<ellipse cx="${tx + 10}" cy="1388" rx="160" ry="20" fill="#000" opacity=".2" filter="url(#blur)"/>`;
  if (k === 0) return ground + legs.join('') + shorts + arms.map(a => a.s).join('') + neck + torso + collar + arms.map(a => a.sleeve).join('') + head;
  if (k === 1) return ground + arms[0].s + arms[0].sleeve + legs.join('') + shorts + arms[1].s + neck + torso + collar + arms[1].sleeve + head;
  return ground + arms[0].s + legs[0] + legs[1] + shorts + neck + torso + head + arms[1].s + arms[1].sleeve;
}

const DEFS = `<defs>
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <radialGradient id="skinG" cx=".4" cy=".4" r=".75"><stop offset="0" stop-color="${SK.lt}"/><stop offset=".65" stop-color="${SK.f}"/><stop offset="1" stop-color="${SK.sh}"/></radialGradient>
  <pattern id="weave" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
    <line x1="0" y1="0" x2="0" y2="9" stroke="#000" stroke-width="2" opacity=".09"/><line x1="0" y1="4.5" x2="9" y2="4.5" stroke="#fff" stroke-width="1.2" opacity=".08"/></pattern>
</defs>`;
module.exports = { davi, headSVG, DEFS };
