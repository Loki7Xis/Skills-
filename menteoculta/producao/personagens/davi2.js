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
    <path d="M-27,-4 L27,-4 L28,62 Q28,98 0,98 Q-28,98 -28,62 Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M${-24 * t},20 Q${-44 * t},30 ${-40 * t},54 Q${-34 * t},66 ${-23 * t},56" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M-14,78 v15 M-2,80 v16 M10,80 v16 M21,76 v14" stroke="${SK.ln}" stroke-width="2.6" stroke-linecap="round" opacity=".75"/></g>`;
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
  ears.forEach(sd => { const ex = cx + sd * R * (k ? .94 : .97); s += `<ellipse cx="${ex}" cy="${cy + R * .06}" rx="${R * .17}" ry="${R * .22}" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/><path d="M${ex - sd * R * .05},${cy - R * .03} q${sd * R * .07},${R * .09} 0,${R * .17}" fill="none" stroke="${SK.ln}" stroke-width="2.4" opacity=".6"/>`; });
  // crânio (levemente ovo) + sombra suave de um lado
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 1.04}" fill="url(#skinG)" stroke="${SK.ln}" stroke-width="${LW}"/>`;
  // cabelo
  s += hairSVG(cx, cy, R, k);
  // rosto
  s += faceSVG(cx, cy, R, expr, k);
  return s;
}
function hairSVG(cx, cy, R, k) {
  const hx = cx - [0, R * .08, R * .14][k];
  // contorno externo ondulado: arco de cachos do lado esquerdo ao direito, descendo até a altura dos olhos
  const a0 = [184, 168, 156][k], a1 = [356, 348, 342][k];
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
  const fx = cx + [0, R * .25, R * .4][k];
  d += ` Q${fx + R * .62},${cy - R * .5} ${fx + R * .25},${cy - R * .74} Q${fx - R * .1},${cy - R * .86} ${fx - R * .5},${cy - R * .7} Q${fx - R * .9},${cy - R * .45} ${pt(a0, R * .96).join(',')} Z`;
  return `<path d="${d}" fill="${HAIR.f}" stroke="${HAIR.ln}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M${hx - R * .5},${cy - R * .82} Q${hx - R * .05},${cy - R * 1.1} ${hx + R * .38},${cy - R * .92}" fill="none" stroke="${HAIR.hi}" stroke-width="${R * .07}" stroke-linecap="round"/>`;
}
function faceSVG(cx, cy, R, E, k) {
  const fx = cx + [0, R * .25, R * .4][k];
  const sp = [R * .19, R * .15, R * .13][k];
  const ey = cy - R * .13;
  const eyes = [fx - sp, fx + sp];
  let s = '';
  // sobrancelhas: barras grossas e curtas
  const B = { neutro: [0, 0], susto: [0, -.1], feliz: [0, -.04], triste: [-.3, -.02], bravo: [.38, .05], focado: [.2, .03], fechado: [-.08, -.02], cansado: [-.12, .02], mastigando: [0, -.02] }[E] || [0, 0];
  eyes.forEach((x, i) => {
    const sd = i ? 1 : -1; const by = cy - R * .38 + B[1] * R, len = R * .25, h = R * .09;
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
  const nx = fx + [-R * .04, R * .02, R * .06][k], ny = cy + R * .0;
  s += `<path d="M${nx - R * .02},${ny - R * .07} q${R * .07},${R * .06} ${-R * .01},${R * .1}" fill="none" stroke="${SK.ln}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  // boca
  const mx = fx + [0, R * .05, R * .08][k], my = cy + R * .26;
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

// ---------------------------------------------------------------- corpo — medidas copiadas do quadro de 30,5 s (camiseta = 400 u)
function davi({ view = 'front', outfit = 'casa', expr = 'neutro', pose = {} } = {}) {
  const O = OUTFITS[outfit], k = { front: 0, tq: 1, side: 2 }[view];
  const f = [1, .86, .5][k];
  const cx = 300, R = 129, hy = 306;
  const tTop = 451, tBot = 851, sBot = O.shorts ? 1098 : 940, footY = 1400;
  const tx = cx + [0, 6, 10][k];
  const tw = 211 * f, sw = 208 * f;
  const legW = 77, armW = 58, L1 = 196, L2 = 188, legDx = 60 * f;
  if (k === 0) return frontBody();
  return k === 1 ? tqBody() : sideBody();

  // ================= FRENTE (calibrada por sobreposição) =================
  function frontBody() {
    return FRONT(O, outfit, expr, pose, view, { cx, R, hy, tTop, tBot, sBot, footY, tx, tw, sw, legW, armW, L1, L2, legDx: 60 });
  }
  // ================= 3/4 (virado pra direita da tela) =================
  function tqBody() {
    const T = 200, tL = tx - T / 2, tR = tx + T / 2;
    const parts = [];
    // pernas: a de trás mais à esquerda e um pouco acima; pés em 3/4
    const legs = [[tx - 38, 0], [tx + 40, 0]].map(([x], i) => {
      const top = [x, sBot - 50], foot = [x + (pose.walk || 0) * (i ? 80 : -80), footY];
      let s = seg(top, foot, legW, O.shorts ? SK.f : O.pants, O.shorts ? SK.ln : O.pantsLn);
      s += foot3q(foot[0], foot[1], O);
      return s;
    });
    // braço de trás (sai atrás do tronco, só a mão/antebraço aparece)
    const [b1, b2] = pose.arms?.[0] ?? [-4, 0];
    const back = arm([tL + 26, tTop + 84], b1, b2, L1, L2, armW, O.longSleeve ? O.shirt : SK.f, O.longSleeve ? O.shirtLn : SK.ln, -1).svg;
    const [f1, f2] = pose.arms?.[1] ?? [4, 0];
    const fA = arm([tR - 4, tTop + 80], f1, f2, L1, L2, armW, O.longSleeve ? O.shirt : SK.f, O.longSleeve ? O.shirtLn : SK.ln, 1);
    const shorts = shortsBlock(tx, T, tBot, sBot, O, true);
    const torsoD = `M${tL},${tTop + 40} Q${tL + 2},${tTop + 2} ${tL + 50},${tTop} H${tR - 40} Q${tR},${tTop + 4} ${tR + 2},${tTop + 40} L${tR},${tBot} H${tL} Z`;
    let torso = `<path d="${torsoD}" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${torsoD}" fill="url(#weave)"/>
      <path d="M${tL + 22},${tTop + 100} L${tL + 26},${tBot - 6}" stroke="${O.shirtLn}" stroke-width="26" opacity=".16" stroke-linecap="round"/>`;
    if (outfit === 'moto') torso += `<path d="M${tx + 4},${tTop + 4} H${tx + 58} V${tBot} H${tx + 4} Z" fill="${O.inner}" stroke="#b7afa6" stroke-width="${LW}"/><path d="M${tx + 4},${tTop + 4} V${tBot} M${tx + 58},${tTop + 4} V${tBot}" stroke="${O.seam}" stroke-width="5"/>`;
    torso += `<clipPath id="tqc"><path d="${torsoD}"/></clipPath><g clip-path="url(#tqc)"><text x="${tx + 30}" y="${tTop + 160}" font-family="RC" font-weight="800" font-size="${outfit === 'moto' ? 14 : 34}" fill="${O.text}" text-anchor="middle" opacity=".85" transform="skewY(-6) translate(0 ${(tx + 30) * Math.tan(6 * Math.PI / 180)})">@menteoculta</text></g>`;
    // manga de trás (pequena, aparece na borda esquerda) e da frente (cheia, com costura)
    const sleeveBack = O.longSleeve ? '' : `<path d="M${tL + 30},${tTop + 2} Q${tL - 16},${tTop + 6} ${tL - 18},${tTop + 70} L${tL - 14},${tTop + 140} L${tL + 20},${tTop + 146} Z" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}"/><path d="M${tL + 30},${tTop + 2} Q${tL - 16},${tTop + 6} ${tL - 18},${tTop + 70} L${tL - 14},${tTop + 140} L${tL + 20},${tTop + 146} Z" fill="url(#weave)"/>`;
    const sF = `M${tR - 70},${tTop + 2} Q${tR + 34},${tTop - 6} ${tR + 40},${tTop + 72} L${tR + 36},${tTop + 150} L${tR - 40},${tTop + 160} L${tR - 44},${tTop + 30} Z`;
    const sleeveFront = O.longSleeve ? '' : `<path d="${sF}" fill="${O.shirt}"/><path d="${sF}" fill="url(#weave)"/>
      <path d="M${tR - 70},${tTop + 2} Q${tR + 34},${tTop - 6} ${tR + 40},${tTop + 72} L${tR + 36},${tTop + 150} L${tR - 40},${tTop + 160}" fill="none" stroke="${O.shirtLn}" stroke-width="${LW}"/>
      <path d="M${tR - 56},${tTop + 6} Q${tR - 92},${tTop + 60} ${tR - 52},${tTop + 112}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/>`;
    const nk = tx + 18;
    const neck = `<path d="M${nk - 30},${hy + R * .8} V${tTop + 12} H${nk + 30} V${hy + R * .8} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>`;
    const collar = `<path d="M${nk - 48},${tTop + 2} Q${nk + 4},${tTop + 30} ${nk + 40},${tTop + 4}" fill="none" stroke="${O.seam}" stroke-width="8" stroke-linecap="round"/>`;
    const head = headSVG(cx + 12, hy, R, expr, view);
    return ground() + back + sleeveBack + legs.join('') + shorts + neck + torso + collar + fA.svg + sleeveFront + head;
  }
  // ================= PERFIL (virado pra direita da tela) =================
  function sideBody() {
    const T = 196, tL = tx - T / 2, tR = tx + T / 2;
    // pernas quase uma atrás da outra; pés de perfil, compridos, dedos na ponta
    const legs = [[tx - 22], [tx + 16]].map(([x], i) => {
      const top = [x, sBot - 50], foot = [x + (pose.walk || 0) * (i ? 90 : -90), footY];
      let s = seg(top, foot, legW, O.shorts ? (i ? SK.f : SK.sh) : (i ? O.pants : O.pantsLn), O.shorts ? SK.ln : O.pantsLn);
      s += footSide(foot[0], foot[1], O, i === 0);
      return s;
    });
    const shorts = shortsBlock(tx, T, tBot, sBot, O, false);
    const torsoD = `M${tL},${tTop + 36} Q${tL + 2},${tTop + 2} ${tL + 44},${tTop} H${tR - 44} Q${tR - 2},${tTop + 2} ${tR},${tTop + 36} L${tR + 2},${tBot} H${tL - 2} Z`;
    let torso = `<path d="${torsoD}" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${torsoD}" fill="url(#weave)"/>
      <path d="M${tL + 24},${tTop + 60} L${tL + 26},${tBot - 6}" stroke="${O.shirtLn}" stroke-width="30" opacity=".16" stroke-linecap="round"/>`;
    // o fim do @ aparece na borda da frente, dando a volta no corpo
    torso += `<clipPath id="sdc"><path d="${torsoD}"/></clipPath><g clip-path="url(#sdc)"><text x="${tR + 30}" y="${tTop + 150}" font-family="RC" font-weight="800" font-size="${outfit === 'moto' ? 14 : 34}" fill="${O.text}" text-anchor="end" opacity=".85" transform="scale(.6 1) translate(${(tR + 30) * (1 / .6 - 1)} 0)">@menteoculta</text></g>`;
    if (outfit === 'moto') torso += `<rect x="${tL - 70}" y="${tTop + 20}" width="74" height="300" rx="20" fill="#F2C21B" stroke="#b28c10" stroke-width="${LW}"/>`;
    // braço: desce do meio da manga, levemente pra frente; palma aberta
    const [a1, a2] = pose.arms?.[1] ?? [10, 8];
    const A = arm([tx + 14, tTop + 84], a1, a2, L1, L2, armW, O.longSleeve ? O.shirt : SK.f, O.longSleeve ? O.shirtLn : SK.ln, -1);
    // manga: copa redonda grande no meio do tronco, costura em "(" do lado de trás
    const mX = tx + 14, mY = tTop;
    const sP = `M${mX - 62},${mY + 40} Q${mX - 60},${mY - 6} ${mX},${mY - 4} Q${mX + 60},${mY - 2} ${mX + 64},${mY + 60} L${mX + 60},${mY + 150} L${mX - 56},${mY + 154} Z`;
    const sleeve = O.longSleeve ? '' : `<path d="${sP}" fill="${O.shirt}"/><path d="${sP}" fill="url(#weave)"/>
      <path d="M${mX - 62},${mY + 40} Q${mX - 60},${mY - 6} ${mX},${mY - 4} Q${mX + 60},${mY - 2} ${mX + 64},${mY + 60} L${mX + 60},${mY + 150} L${mX - 56},${mY + 154}" fill="none" stroke="${O.shirtLn}" stroke-width="${LW}"/>
      <path d="M${mX - 26},${mY + 4} Q${mX - 62},${mY + 54} ${mX - 34},${mY + 108}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/>`;
    const nk = tx + 20;
    const neck = `<path d="M${nk - 30},${hy + R * .8} V${tTop + 12} H${nk + 30} V${hy + R * .8} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>`;
    const collar = `<path d="M${nk - 10},${tTop + 2} Q${nk + 30},${tTop + 22} ${nk + 54},${tTop + 6}" fill="none" stroke="${O.seam}" stroke-width="8" stroke-linecap="round"/>`;
    const head = headSVG(cx + 14, hy, R, expr, view);
    return ground() + legs.join('') + shorts + neck + torso + collar + head + A.svg + sleeve;
  }
  function ground() { return `<ellipse cx="${tx + 10}" cy="${footY + 70}" rx="170" ry="22" fill="#000" opacity=".2" filter="url(#blur)"/>`; }
}

function shortsBlock(tx, T, tBot, sBot, O, gap) {
  const L = tx - T / 2, Rr = tx + T / 2, yT = tBot - 24;
  const d = O.shorts
    ? (gap ? `M${L},${yT} H${Rr} L${Rr + 4},${sBot} H${tx + 14} L${tx + 8},${sBot - 80} L${tx + 2},${sBot} H${L - 2} Z` : `M${L},${yT} H${Rr} L${Rr + 6},${sBot} H${L - 4} Z`)
    : `M${L},${yT} H${Rr} L${Rr + 1},${sBot} H${L - 1} Z`;
  return `<path d="${d}" fill="${O.pants}" stroke="${O.pantsLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${d}" fill="url(#weave)"/>`;
}
function foot3q(x, y, O) {
  if (O.shoe) return `<path d="M${x - 40},${y + 4} Q${x - 42},${y - 24} ${x - 10},${y - 24} L${x + 34},${y - 16} Q${x + 72},${y} ${x + 70},${y + 38} L${x - 40},${y + 38} Z" fill="${O.shoe}" stroke="${O.shoeLn}" stroke-width="${LW}" stroke-linejoin="round"/><rect x="${x - 42}" y="${y + 34}" width="${116}" height="14" rx="7" fill="${O.sole}"/>`;
  return `<path d="M${x - 38},${y + 28} Q${x - 42},${y - 26} ${x},${y - 28} Q${x + 46},${y - 26} ${x + 66},${y + 26} Q${x + 72},${y + 66} ${x + 14},${y + 66} Q${x - 42},${y + 68} ${x - 38},${y + 28} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>
    <path d="M${x + 12},${y + 48} v13 M${x + 28},${y + 46} v14 M${x + 44},${y + 40} v13 M${x + 56},${y + 32} v11" stroke="${SK.ln}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
}
function footSide(x, y, O, back) {
  const fill = O.shoe ? O.shoe : (back ? SK.sh : SK.f), ln = O.shoe ? O.shoeLn : SK.ln;
  let s = `<path d="M${x - 36},${y + 30} Q${x - 40},${y - 8} ${x - 8},${y - 12} L${x + 60},${y + 6} Q${x + 112},${y + 14} ${x + 112},${y + 40} Q${x + 112},${y + 56} ${x + 90},${y + 56} L${x - 30},${y + 56} Q${x - 38},${y + 56} ${x - 36},${y + 30} Z" fill="${fill}" stroke="${ln}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  if (O.shoe) s += `<rect x="${x - 38}" y="${y + 50}" width="${152}" height="13" rx="6" fill="${O.sole}"/>`;
  else s += `<path d="M${x + 80},${y + 44} v10 M${x + 92},${y + 42} v12 M${x + 103},${y + 40} v12" stroke="${SK.ln}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

// ---------------- corpo de frente (versão calibrada) ----------------
function FRONT(O, outfit, expr, pose, view, g) {
  const { cx, R, hy, tTop, tBot, sBot, footY, tx, tw, sw, legW, armW, L1, L2 } = g; const f = 1, k = 0, legDx = g.legDx;
  // ---- pernas + pés
  const legXs = k === 2 ? [tx - 8, tx + 14] : [tx - legDx, tx + legDx];
  const legs = legXs.map((x, i) => {
    const swing = (pose.walk || 0) * (i ? 1 : -1);
    const top = [x, sBot - 50], foot = [x + swing * 80, footY];
    let s = seg(top, foot, legW, O.shorts ? SK.f : O.pants, O.shorts ? SK.ln : O.pantsLn);
    const fx = foot[0] + [0, 12, 26][k];
    if (O.shoe) {
      s += `<path d="M${fx - 46},${foot[1] + 2} Q${fx - 48},${foot[1] - 26} ${fx - 16},${foot[1] - 26} L${fx + 24},${foot[1] - 22} Q${fx + 52 + k * 10},${foot[1] - 10} ${fx + 50 + k * 10},${foot[1] + 40} L${fx - 46},${foot[1] + 40} Z" fill="${O.shoe}" stroke="${O.shoeLn}" stroke-width="${LW}" stroke-linejoin="round"/>
        <rect x="${fx - 48}" y="${foot[1] + 36}" width="${100 + k * 10}" height="15" rx="7" fill="${O.sole}"/>`;
    } else {
      // pé descalço de frente: oval largo, mais largo nos dedos, 94 x 102
      s += `<path d="M${fx - 40},${foot[1] + 30} Q${fx - 44},${foot[1] - 30} ${fx},${foot[1] - 30} Q${fx + 44 + k * 10},${foot[1] - 30} ${fx + 46 + k * 12},${foot[1] + 30} Q${fx + 48},${foot[1] + 72} ${fx},${foot[1] + 72} Q${fx - 47},${foot[1] + 72} ${fx - 40},${foot[1] + 30} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>
        <path d="M${fx - 24},${foot[1] + 52} v14 M${fx - 8},${foot[1] + 55} v15 M${fx + 8},${foot[1] + 55} v15 M${fx + 24},${foot[1] + 52} v14" stroke="${SK.ln}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
    }
    return s;
  });
  // ---- short reto (duas bocas, vão em V invertido no meio)
  const yT = tBot - 24, sL = tx - sw / 2, sR = tx + sw / 2;
  const shortsPath = O.shorts
    ? `M${sL},${yT} H${sR} L${sR + 2},${sBot} H${tx + 6 * f} L${tx},${sBot - 110} L${tx - 6 * f},${sBot} H${sL - 2} Z`
    : `M${sL},${yT} H${sR} L${sR + 1},${sBot} H${sL - 1} Z`;
  const shorts = `<path d="${shortsPath}" fill="${O.pants}" stroke="${O.pantsLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${shortsPath}" fill="url(#weave)"/>` +
    (O.shorts && k < 2 ? `<path d="M${tx},${tBot + 4} V${tBot + 60}" stroke="${O.pantsLn}" stroke-width="4" opacity=".85"/>` : '');
  // ---- braços: pendem logo fora do tronco, saindo da manga
  const shY = tTop + 80;
  const armCol = O.longSleeve ? O.shirt : SK.f, armLn = O.longSleeve ? O.shirtLn : SK.ln;
  const arms = [-1, 1].map(sd => {
    const shx = k === 2 ? tx - 2 : tx + sd * (tw / 2 + 24 * f) + (k === 1 && sd < 0 ? 14 : 0);
    const [a1, a2] = pose.arms?.[sd < 0 ? 0 : 1] ?? [sd * 2, 0];
    const A = arm([shx, shY], a1, a2, L1, L2, armW, armCol, armLn, sd);
    let s = A.svg;
    if (O.longSleeve) {
      const r2 = (a1 + a2) * Math.PI / 180; const cxw = A.wr[0] - Math.sin(r2) * 6, cyw = A.wr[1] - Math.cos(r2) * 6;
      s = s.replace('<g transform', `<g transform="translate(${cxw},${cyw}) rotate(${-(a1 + a2)})"><rect x="-32" y="-16" width="64" height="18" rx="4" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}"/></g><g transform`);
    }
    // manga: copa redonda saindo 65 u além do tronco, 145 u de altura, barra inclinada; costura curta em "(" no alto
    const e = -(shx - tx - sd * tw / 2);  // borda do tronco, no referencial do ombro
    const top = tTop - shY + 4;
    const sleevePath = `M${e - sd * 40},${top} Q${sd * 34},${top - 6} ${sd * 44},${top + 70} L${sd * 42},${top + 148} L${e - sd * 6},${top + 160} L${e - sd * 2},${top + 30} Z`;
    const seam = `M${e - sd * 18},${top + 6} Q${e - sd * 50},${top + 52} ${e - sd * 24},${top + 100}`;
    const outerOnly = `M${e - sd * 40},${top} Q${sd * 34},${top - 6} ${sd * 44},${top + 70} L${sd * 42},${top + 148} L${e - sd * 6},${top + 160}`;
    const rotS = Math.max(-30, Math.min(150, a1 * sd)) * sd * .85;
    const sleeve = O.longSleeve ? '' : `<g transform="translate(${shx},${shY}) rotate(${-rotS})">
      <path d="${sleevePath}" fill="${O.shirt}"/><path d="${sleevePath}" fill="url(#weave)"/><path d="${outerOnly}" fill="none" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/>
      <path d="${seam}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/></g>`;
    return { s, sleeve, sd };
  });
  // ---- tronco: quase retângulo, ombros caídos e arredondados
  const tL = tx - tw / 2, tR = tx + tw / 2;
  const torsoD = `M${tL - 2},${tTop + 40} Q${tL},${tTop + 4} ${tL + 50 * f},${tTop} H${tR - 50 * f} Q${tR},${tTop + 4} ${tR + 2},${tTop + 40} L${tR},${tBot} H${tL} Z`;
  let torso = `<path d="${torsoD}" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${torsoD}" fill="url(#weave)"/>
    <path d="M${tR - 30 * f},${tTop + 110} L${tR - 24 * f},${tBot - 6}" stroke="${O.shirtLn}" stroke-width="${30 * f}" opacity=".16" stroke-linecap="round"/>`;
  if (outfit === 'moto' && k < 2) {
    const ix = tx + (k ? 14 : 0);
    torso += `<path d="M${ix - 30},${tTop + 4} H${ix + 30} V${tBot} H${ix - 30} Z" fill="${O.inner}" stroke="#b7afa6" stroke-width="${LW}"/>
      <path d="M${ix - 30},${tTop + 4} V${tBot} M${ix + 30},${tTop + 4} V${tBot}" stroke="${O.seam}" stroke-width="5"/>`;
  }
  if (k < 2) torso += outfit === 'moto'
    ? `<text x="${tx + (k ? 14 : 0)}" y="${tTop + 150}" font-family="RC" font-weight="800" font-size="14" fill="${O.text}" text-anchor="middle">@menteoculta</text>`
    : `<text x="${tx + (k ? 12 : 0)}" y="${tTop + 160}" font-family="RC" font-weight="800" font-size="${k ? 34 : 38}" fill="${O.text}" text-anchor="middle" opacity=".85" transform="scale(.82 1) translate(${(tx + (k ? 12 : 0)) * (1 / .82 - 1)} 0)">@menteoculta</text>`;
  if (k === 2 && outfit === 'moto') torso += `<rect x="${tx - 112}" y="${tTop + 20}" width="62" height="290" rx="18" fill="#F2C21B" stroke="#b28c10" stroke-width="${LW}"/>`;
  // ---- pescoço curto (57 u) + gola grossa
  const nk = tx + [0, 16, 30][k], neckW = 60;
  const neck = `<path d="M${nk - neckW / 2},${hy + R * .8} V${tTop + 12} H${nk + neckW / 2} V${hy + R * .8} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>`;
  const collar = k < 2 ? `<path d="M${nk - 44},${tTop + 2} Q${nk},${tTop + 34} ${nk + 44},${tTop + 2}" fill="none" stroke="${O.seam}" stroke-width="8" stroke-linecap="round"/>` : '';
  const head = headSVG(cx + [0, 8, 20][k], hy, R, expr, view);
  const ground = `<ellipse cx="${tx + 10}" cy="${footY + 70}" rx="170" ry="22" fill="#000" opacity=".2" filter="url(#blur)"/>`;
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
