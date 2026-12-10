const module = { exports: {} };
// Davi v2 — marionete 2D chapada, medidas tiradas dos quadros da referência.
// Escala: camiseta = 400 u de altura. Topo do cabelo y≈150, sola y≈1395, centro x=300.
const SK = { f: '#C27741', ln: '#9A5A30', sh: '#A9642F', lt: '#DE9A5C' };          // pele: preenchimento, contorno, sombra, luz
const HAIR = { f: '#2f211b', ln: '#1b130f', hi: '#5e4639', curl: '#47342a' };
const FACE = { dark: '#2d2740', mouth: '#3a1a33', tongue: '#e0798a', white: '#fbf8f1', eyeLn: '#9b8f86' };
const OUTFITS = {
  casa: { shirt: '#E2DCD2', shirtLn: '#9E958B', seam: '#8A8177', pants: '#3F507F', pantsLn: '#2C3961', shorts: true, text: '#2a2a2a' },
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
// Mãos — tipos copiados da referência. Pulso em (0,0); a mão se estende pra +y (direção do antebraço).
// side = +1/-1 espelha o polegar. tipos: luva | aponta | punho | palma | aberta | segura
function hand(x, y, deg, side, type = 'luva') {
  const t = side, F = SK.f, Ln = SK.ln, W = LW;
  const tube = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${Ln}" stroke-width="${w + W * 2}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${F}" stroke-width="${w}" stroke-linecap="round"/>`;
  const wrist = `<path d="M-30,-2 H30" stroke="${Ln}" stroke-width="${W}"/>`;
  let g = '';
  if (type === 'luva') {
    g = `<path d="M-32,-2 L32,-2 L33,58 Q33,96 0,96 Q-33,96 -33,58 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>${wrist}
      <path d="M${-20 * t},62 L${-31 * t},36 L${-28 * t},14 L${-16 * t},8 L${-11 * t},28 L${-15 * t},58 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>
      <path d="M-10,72 v16 M3,74 v17 M16,72 v16" stroke="${Ln}" stroke-width="2.8" stroke-linecap="round" opacity=".8"/>`;
  } else if (type === 'aponta') {
    // palma arredondada com dedos dobrados em "C" + indicador grosso e comprido
    g = tube(12 * t, 46, 12 * t, 132, 33) +
      `<path d="M-31,-2 H31 L32,34 Q32,66 4,66 H-6 Q-33,66 -33,36 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>${wrist}
      <path d="M${-24 * t},26 q${11 * t},-13 ${22 * t},0 M${-24 * t},40 q${11 * t},-13 ${22 * t},0 M${-22 * t},54 q${10 * t},-11 ${20 * t},0" fill="none" stroke="${Ln}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
      <path d="M${-32 * t},14 Q${-6 * t},18 ${8 * t},36" fill="none" stroke="${Ln}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;
  } else if (type === 'punho') {
    // punho redondo, dobra do polegar atravessando, juntas embaixo
    g = `<path d="M-28,-2 H28 Q40,10 40,38 Q40,76 0,76 Q-40,76 -40,38 Q-40,10 -28,-2 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>${wrist}
      <path d="M${-38 * t},30 Q${-8 * t},40 ${16 * t},26 Q${26 * t},20 ${22 * t},8" fill="none" stroke="${Ln}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-26,66 q8,7 16,0 M-8,70 q8,7 16,0 M10,66 q8,7 16,0" fill="none" stroke="${Ln}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
  } else if (type === 'palma') {
    // dedos juntos, mão comprida e fina; polegar em alça; dobra da palma
    g = `<path d="M-26,-2 H26 L28,60 L26,132 Q26,146 12,146 H-12 Q-26,146 -26,132 L-28,60 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>${wrist}
      <path d="M${-26 * t},14 Q${-48 * t},26 ${-44 * t},50 Q${-40 * t},68 ${-24 * t},66" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>
      <path d="M${-14 * t},20 Q${-24 * t},40 ${-12 * t},62" fill="none" stroke="${Ln}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
      <path d="M-13,110 V144 M0,106 V146 M13,110 V144" stroke="${Ln}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
  } else if (type === 'aberta') {
    // dedos grossos abertos em leque + polegar
    g = [-26, -9, 8, 24].map((a, i) => { const L = [44, 54, 52, 42][i], r = a * Math.PI / 180, x0 = [-21, -7, 7, 21][i];
      return tube(x0, 52, x0 + Math.sin(r) * L, 52 + Math.cos(r) * L, 18); }).join('') +
      tube(-30 * t, 22, -60 * t, 46, 19) +
      `<path d="M-31,-2 H31 L33,44 Q33,68 8,68 H-8 Q-33,68 -33,44 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>${wrist}
      <path d="M${-16 * t},20 Q${-24 * t},38 ${-10 * t},58" fill="none" stroke="${Ln}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
  } else if (type === 'segura') {
    // dedos verticais lado a lado, enrolados no objeto (o objeto passa em y≈62)
    g = `<path d="M-32,-2 H32 L33,46 H-33 Z" fill="${F}" stroke="${Ln}" stroke-width="${W}" stroke-linejoin="round"/>${wrist}` +
      [-24, -8, 8, 24].map(x0 => `<rect x="${x0 - 8}" y="36" width="16" height="${x0 === -24 || x0 === 24 ? 48 : 54}" rx="8" fill="${F}" stroke="${Ln}" stroke-width="${W}"/>`).join('') +
      `<path d="M${-34 * t},10 Q${-10 * t},18 ${4 * t},36" fill="none" stroke="${Ln}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x},${y}) rotate(${deg})">${g}</g>`;
}
// Mão em close (planos de detalhe): dedos compridos separados, unha clara na ponta
function closeHand(x, y, scale = 1, deg = 0, spread = 1) {
  // dedos ao longo de +y, quase paralelos; unha clara oval na ponta; polegar mais baixo, abrindo pro lado
  const F = SK.f, Ln = SK.ln, nail = SK.lt;
  const fingers = [[-108, 250, -9], [-38, 292, -3], [34, 282, 3], [104, 236, 9]].map(([x0, L, a]) => {
    const r = (a * spread) * Math.PI / 180, x1 = x0 + Math.sin(r) * L, y1 = 130 + Math.cos(r) * L;
    const nx = x1 - Math.sin(r) * 26, ny = y1 - Math.cos(r) * 26;
    return `<line x1="${x0}" y1="130" x2="${x1}" y2="${y1}" stroke="${Ln}" stroke-width="72" stroke-linecap="round"/><line x1="${x0}" y1="130" x2="${x1}" y2="${y1}" stroke="${F}" stroke-width="64" stroke-linecap="round"/>
      <ellipse cx="${nx}" cy="${ny}" rx="21" ry="24" transform="rotate(${-a * spread} ${nx} ${ny})" fill="${nail}" stroke="${Ln}" stroke-width="3"/>`;
  }).join('');
  const thumb = `<line x1="-120" y1="-40" x2="-250" y2="110" stroke="${Ln}" stroke-width="80" stroke-linecap="round"/><line x1="-120" y1="-40" x2="-250" y2="110" stroke="${F}" stroke-width="72" stroke-linecap="round"/>`;
  return `<g transform="translate(${x},${y}) rotate(${deg}) scale(${scale})">${thumb}${fingers}
    <path d="M-150,-260 H150 L156,80 Q156,170 70,170 H-70 Q-156,170 -156,80 Z" fill="${F}" stroke="${Ln}" stroke-width="4" stroke-linejoin="round"/></g>`;
}
function arm(sh, a1, a2, L1, L2, w, fill, ln, side, htype = 'luva') {
  const r1 = a1 * Math.PI / 180, r2 = (a1 + a2) * Math.PI / 180;
  const el = [sh[0] + Math.sin(r1) * L1, sh[1] + Math.cos(r1) * L1], wr = [el[0] + Math.sin(r2) * L2, el[1] + Math.cos(r2) * L2];
  const fore = seg(el, wr, w, fill, ln) + `<circle cx="${el[0]}" cy="${el[1]}" r="${w / 2 - LW}" fill="${fill}"/>` + hand(wr[0], wr[1], -(a1 + a2), side, htype);
  return { fore, svg: seg(sh, el, w, fill, ln) + `<circle cx="${el[0]}" cy="${el[1]}" r="${w / 2 - 1}" fill="${fill}"/>` + seg(el, wr, w, fill, ln).replace(`stroke="${ln}"`, `stroke="${ln}"`) + `<circle cx="${el[0]}" cy="${el[1]}" r="${w / 2 - LW}" fill="${fill}"/>` + hand(wr[0], wr[1], -(a1 + a2), side, htype), el, wr };
}
// ---------------------------------------------------------------- cabeça
function headSVG(cx, cy, R, expr, view) {
  const k = { front: 0, tq: 1, side: 2 }[view];
  let s = '';
  // orelhas (atrás da cabeça)
  const ears = k === 0 ? [-1, 1] : [];
  ears.forEach(sd => { const ex = cx + sd * R * (k ? .94 : .97); s += `<ellipse cx="${ex}" cy="${cy + R * .06}" rx="${R * .17}" ry="${R * .22}" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/><path d="M${ex - sd * R * .05},${cy - R * .03} q${sd * R * .07},${R * .09} 0,${R * .17}" fill="none" stroke="${SK.ln}" stroke-width="2.4" opacity=".6"/>`; });
  // crânio (levemente ovo) + sombra suave de um lado
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 1.04}" fill="url(#skinG)" stroke="${SK.ln}" stroke-width="${LW}"/>`;
  // cabelo
  s += globalThis.__HELMET ? helmetSVG(cx, cy, R, k) : hairSVG(cx, cy, R, k);
  // rosto
  s += faceSVG(cx, cy, R, expr, k);
  return s;
}
function helmetSVG(cx, cy, R, k) {
  const sh = [0, -.06, -.14][k] * R, hx = cx + sh;
  const d = `M${hx - R * 1.08},${cy + R * .1} Q${hx - R * 1.15},${cy - R * 1.2} ${hx},${cy - R * 1.2} Q${hx + R * 1.15},${cy - R * 1.2} ${hx + R * 1.08},${cy + R * .1} L${hx + R * .95},${cy - R * .35} Q${hx},${cy - R * .62} ${hx - R * .95},${cy - R * .35} Z`;
  return `<path d="${d}" fill="#1e2024" stroke="#0d0e10" stroke-width="${LW}"/><path d="M${hx - R * .6},${cy - R * .95} Q${hx - R * .1},${cy - R * 1.15} ${hx + R * .4},${cy - R * 1.02}" fill="none" stroke="#5c6170" stroke-width="${R * .08}" stroke-linecap="round"/>
    <path d="M${hx - R * .97},${cy - R * .3} Q${hx},${cy - R * .55} ${hx + R * .97},${cy - R * .3}" fill="none" stroke="#e8772b" stroke-width="${R * .07}"/>`;
}
function hairSVG(cx, cy, R, k) {
  const sh = [0, -.07, -.16][k] * R;               // massa do cabelo puxa pra trás em 3/4 e perfil
  const hx = cx + sh, hy = cy - R * .1;
  const sizes = [.15, .13, .16, .14, .17, .15, .17, .14, .16, .13, .15];
  const A0 = [196, 180, 160][k], A1 = [344, 328, 318][k];
  const C = [];
  // anel externo irregular (volume em cima)
  sizes.forEach((r, i) => { const a = (A0 + (A1 - A0) * i / (sizes.length - 1)) * Math.PI / 180; const top = Math.sin(a) < -.7 ? .06 : 0; const d = R * (.93 + top + (i % 2) * .03);
    C.push([hx + Math.cos(a) * d, hy + Math.sin(a) * d * 1.02, R * r]); });
  // mechas laterais caindo até a altura da orelha
  if (k === 0) { C.push([cx - R * .86, cy - R * .36, R * .12], [cx + R * .86, cy - R * .38, R * .12]); }
  else C.push([cx - R * .82 + sh, cy - R * .34, R * .15], [cx - R * .76 + sh, cy - R * .14, R * .13], [cx - R * .5 + sh, cy - R * .66, R * .17]);
  // franja: cachos irregulares na testa (linha do cabelo não é reta)
  const fx = [0, R * .22, R * .38][k];
  const fr = k === 2 ? [[.0, -.84, .12], [.3, -.8, .11]] : k === 1 ? [[-.25, -.84, .12], [.1, -.87, .12], [.4, -.78, .11]] : [[-.55, -.7, .13], [-.2, -.8, .13], [.17, -.8, .13], [.52, -.68, .13]];
  fr.forEach(([x, y, r]) => C.push([cx + fx + x * R, cy + y * R, r * R]));
  // calota interna
  const cap = `<ellipse cx="${hx}" cy="${cy - R * .76}" rx="${R * .86}" ry="${R * .27}"/>`;
  let s = `<g fill="${HAIR.ln}">${cap.replace('<ellipse', `<ellipse stroke="${HAIR.ln}" stroke-width="${LW * 2}"`)}${C.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + LW}"/>`).join('')}</g>`;
  s += `<g fill="${HAIR.f}">${cap}${C.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  // cachinhos desenhados por dentro + brilho em arco
  const curls = [[-.45, -.95], [.05, -1.02], [.48, -.92]].slice(0, 3);
  s += curls.map(([x, y]) => `<path d="M${hx + x * R - R * .07},${cy + y * R} q${R * .07},${-R * .09} ${R * .14},0" fill="none" stroke="${HAIR.curl}" stroke-width="${R * .03}" stroke-linecap="round" opacity=".8"/>`).join('');
  s += `<path d="M${hx - R * .5},${cy - R * .86} Q${hx - R * .05},${cy - R * 1.12} ${hx + R * .4},${cy - R * .94}" fill="none" stroke="${HAIR.hi}" stroke-width="${R * .075}" stroke-linecap="round"/>`;
  return s;
}
function faceSVG(cx, cy, R, E, k) {
  const fx = cx + [0, R * .4, R * .22][k];
  const sp = [R * .19, R * .21, R * .17][k];
  const ey = cy + [-.13, -.1, .02][k] * R;
  const eyes = [fx - sp, fx + sp];
  let s = '';
  // sobrancelhas: barras grossas e curtas
  const B = { neutro: [0, 0], susto: [0, -.1], feliz: [0, -.04], triste: [-.08, -.02], bravo: [.38, .05], focado: [.2, .03], fechado: [-.08, -.02], cansado: [-.12, .02], mastigando: [0, -.02] }[E] || [0, 0];
  eyes.forEach((x, i) => {
    const sd = i ? 1 : -1; const by = cy + [-.38, -.36, -.26][k] * R + B[1] * R, len = R * .25, h = R * .09;
    const tilt = B[0] * 40 * -sd;
    const bw = R * .34, bh = R * .115, bx = x + (i ? -R * .015 : R * .015);
    const bd = `M${bx - bw / 2 + bh / 2},${by + bh / 2} H${bx + bw / 2 - bh / 2} A${bh / 2},${bh / 2} 0 0,0 ${bx + bw / 2 - bh / 2},${by - bh / 2} Q${bx + bw / 4},${by - bh / 2 - R * .012} ${bx},${by - bh / 2 + R * .004} Q${bx - bw / 4},${by - bh / 2 - R * .012} ${bx - bw / 2 + bh / 2},${by - bh / 2} A${bh / 2},${bh / 2} 0 0,0 ${bx - bw / 2 + bh / 2},${by + bh / 2} Z`;
    s += `<path d="${bd}" fill="${FACE.dark}" transform="rotate(${tilt} ${bx} ${by})"/>`;
  });
  // olhos
  eyes.forEach(x => {
    if (E === 'susto') s += `<circle cx="${x}" cy="${ey}" r="${R * .16}" fill="${FACE.white}" stroke="${FACE.eyeLn}" stroke-width="3"/><circle cx="${x + (k ? R * .03 : 0)}" cy="${ey + R * .02}" r="${R * .065}" fill="${FACE.dark}"/>`;
    else if (E === 'fechado') s += `<path d="M${x - R * .09},${ey} q${R * .09},${R * .08} ${R * .18},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .045}" stroke-linecap="round"/>`;
    else if (E === 'feliz') s += `<path d="M${x - R * .09},${ey + R * .02} q${R * .09},${-R * .1} ${R * .18},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .045}" stroke-linecap="round"/>`;
    else if (E === 'cansado' || E === 'triste') s += `<path d="M${x - R * .075},${ey - R * .01} A${R * .075},${R * .075} 0 0,0 ${x + R * .075},${ey - R * .01} Z" fill="${FACE.dark}"/>
      <rect x="${x - R * .125}" y="${ey - R * .045}" width="${R * .25}" height="${R * .055}" rx="${R * .027}" fill="${FACE.dark}"/>
      <path d="M${x - R * .1},${ey + R * .1} q${R * .1},${R * .06} ${R * .2},0" fill="none" stroke="${SK.lt}" stroke-width="${R * .03}" stroke-linecap="round" opacity=".7"/>`;
    else s += `<ellipse cx="${x}" cy="${ey}" rx="${R * .062}" ry="${R * (E === 'focado' ? .05 : .07)}" fill="${FACE.dark}"/>`;
  });
  // nariz: gancho pequeno em tom de pele mais escuro + sombrinha
  const nx = fx + [-R * .04, R * .02, R * .06][k], ny = cy + [.02, .04, .17][k] * R;
  s += `<ellipse cx="${nx + R * .01}" cy="${ny + R * .05}" rx="${R * .045}" ry="${R * .028}" fill="${SK.sh}" opacity=".3"/>
    <path d="M${nx - R * .005},${ny - R * .07} q${R * .075},${R * .055} ${R * .005},${R * .11}" fill="none" stroke="${SK.sh}" stroke-width="${R * .03}" stroke-linecap="round"/>`;
  // boca
  const mx = fx + [0, R * .05, R * .08][k], my = cy + [.26, .28, .42][k] * R;
  if (E === 'susto') s += `<ellipse cx="${mx}" cy="${my + R * .03}" rx="${R * .135}" ry="${R * .2}" fill="${FACE.mouth}"/><ellipse cx="${mx}" cy="${my + R * .13}" rx="${R * .085}" ry="${R * .06}" fill="${FACE.tongue}"/>`;
  else if (E === 'fechado') s += `<ellipse cx="${mx}" cy="${my}" rx="${R * .1}" ry="${R * .14}" fill="${FACE.mouth}"/><ellipse cx="${mx}" cy="${my + R * .07}" rx="${R * .065}" ry="${R * .045}" fill="${FACE.tongue}"/>`;
  else if (E === 'feliz') s += `<path d="M${mx - R * .17},${my - R * .05} q${R * .17},${R * .26} ${R * .34},0 z" fill="${FACE.mouth}"/><path d="M${mx - R * .1},${my + R * .07} q${R * .1},${R * .07} ${R * .2},0" fill="${FACE.tongue}"/>`;
  else if (E === 'triste') s += `<path d="M${mx - R * .12},${my + R * .04} q${R * .12},${-R * .11} ${R * .24},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .058}" stroke-linecap="round"/>`;
  else if (E === 'bravo') s += `<path d="M${mx - R * .11},${my} h${R * .22}" stroke="${FACE.dark}" stroke-width="${R * .058}" stroke-linecap="round"/>`;
  else if (E === 'mastigando') s += `<path d="M${mx - R * .1},${my} q${R * .1},${R * .07} ${R * .2},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .058}" stroke-linecap="round"/><ellipse cx="${mx - R * .36}" cy="${my - R * .1}" rx="${R * .17}" ry="${R * .14}" fill="${SK.sh}" opacity=".5"/><ellipse cx="${mx + R * .36}" cy="${my - R * .1}" rx="${R * .17}" ry="${R * .14}" fill="${SK.sh}" opacity=".5"/>`;
  else if (E === 'focado') s += `<path d="M${mx - R * .09},${my + R * .01} q${R * .1},${R * .03} ${R * .19},${-R * .03}" fill="none" stroke="${FACE.dark}" stroke-width="${R * .058}" stroke-linecap="round"/>`;
  else s += `<path d="M${mx - R * .1},${my} q${R * .1},${R * .08} ${R * .2},0" fill="none" stroke="${FACE.dark}" stroke-width="${R * .058}" stroke-linecap="round"/>`;
  return s;
}


// =====================================================================================
// CORPO COM ESQUELETO — tronco gira no quadril (H = centro da barra da camiseta).
// Coordenadas locais do tronco: H = (0,0), topo da camiseta em y = -400.
// Ângulos: 0 = apontando pra baixo; positivo = para +x (direita da tela).
// Cada vista tem medidas próprias, tiradas dos quadros de referência.
// =====================================================================================
const VIEWS = {
  front: { tw: 211, sleeve: 'front', R: 129, head: [0, -553], neckX: 0, shortsW: 208, shortsH: 247, gap: true,
           hips: [[-60, 197], [60, 197]], legW: 77, legLen: 352, foot: 'front', armW: 58, L1: 196, L2: 188,
           shoulders: [[-129.5, -320], [129.5, -320]] },
  tq:    { tw: 219, sleeve: 'tq', R: 116, head: [30, -542], neckX: 14, shortsW: 219, shortsH: 220, gap: 'tq',
           hips: [[-20, 150], [96, 158]], legW: 80, legLen: 362, foot: 'side', footLen: 150, armW: 58, L1: 156, L2: 214,
           shoulders: [[30, -262], [82, -282]], backL2: 124 },
  side:  { tw: 184, sleeve: 'side', R: 116, head: [-40, -540], neckX: -26, shortsW: 184, shortsH: 232, gap: false,
           hips: [[-8, 140], [48, 140]], legW: 60, legLen: 333, foot: 'side', footLen: 146, armW: 50, L1: 157, L2: 150,
           shoulders: [[0, -284], [0, -284]] },
};
const DEFAULT_POSE = {
  front: { lean: 0, legs: [[0, 0], [0, 0]], arms: [[-2, 0], [2, 0]] },
  tq:    { lean: 0, legs: [[-6, 0], [4, 0]], arms: [[4, 0], [8, 0]] },
  side:  { lean: 0, legs: [[-3, 0], [3, 0]], arms: [[6, 6], [6, 6]] },
};
const rad = d => d * Math.PI / 180;
const rotP = ([x, y], th) => [x * Math.cos(rad(th)) - y * Math.sin(rad(th)), x * Math.sin(rad(th)) + y * Math.cos(rad(th))];

function davi({ view = 'front', outfit = 'casa', expr = 'neutro', pose = {}, H = [300, 851] } = {}) {
  const O = OUTFITS[outfit], V = VIEWS[view];
  const P0 = DEFAULT_POSE[view];
  const lean = pose.lean ?? P0.lean, legsP = pose.legs ?? P0.legs, armsP = pose.arms ?? P0.arms;
  const skinOrPants = O.shorts ? [SK.f, SK.ln] : [O.pants, O.pantsLn];
  // ---------------- pernas (coordenadas do mundo) ----------------
  const legs = V.hips.map((hp, i) => {
    const hw = rotP(hp, lean), hip = [H[0] + hw[0], H[1] + hw[1]];
    const [a, kn] = legsP[i];
    const Lt = V.legLen * .48, Ls = V.legLen * .52;
    const knee = [hip[0] + Math.sin(rad(a)) * Lt, hip[1] + Math.cos(rad(a)) * Lt];
    const ank = [knee[0] + Math.sin(rad(a + kn)) * Ls, knee[1] + Math.cos(rad(a + kn)) * Ls];
    const back = view !== 'front' && i === 0;
    const col = back && view === 'side' ? (O.shorts ? SK.sh : O.pantsLn) : skinOrPants[0];
    let s = seg(hip, knee, V.legW, col, skinOrPants[1]) + `<circle cx="${knee[0]}" cy="${knee[1]}" r="${V.legW / 2 - 1}" fill="${col}"/>` + seg(knee, ank, V.legW, col, skinOrPants[1]) + `<circle cx="${knee[0]}" cy="${knee[1]}" r="${V.legW / 2 - LW}" fill="${col}"/>`;
    s += V.foot === 'front' ? footFront(ank[0], ank[1] + 2, O) : footProfile(ank[0], ank[1], V.footLen, O, back && view === 'side');
    return s;
  });
  // ---------------- tronco (grupo local, gira no quadril) ----------------
  const L = [];   // camadas dentro do grupo
  const tw = V.tw, tL = -tw / 2, tR = tw / 2, tTop = -400;
  const armCol = O.longSleeve ? O.shirt : SK.f, armLn = O.longSleeve ? O.shirtLn : SK.ln;
  const arms = V.shoulders.map((sh, i) => {
    const sd = i ? 1 : -1; const [a1, a2] = armsP[i];
    const A = arm(sh, a1, a2, V.L1, (i === 0 && V.backL2) || V.L2, V.armW, armCol, armLn, view === 'front' ? sd : 1, (pose.hands || [])[i] || 'luva');
    if (O.longSleeve) {
      const r2 = rad(a1 + a2); const cxw = A.wr[0] - Math.sin(r2) * 6, cyw = A.wr[1] - Math.cos(r2) * 6;
      A.svg = A.svg.replace('<g transform', `<g transform="translate(${cxw},${cyw}) rotate(${-(a1 + a2)})"><rect x="-30" y="-16" width="60" height="18" rx="4" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}"/></g><g transform`);
    }
    return A;
  });
  // short (no referencial do tronco: barra em y=-24, desce shortsH)
  const sw = V.shortsW, sB = V.shortsH;
  const shortsD = !O.shorts ? `M${-sw / 2},-24 H${sw / 2} L${sw / 2 + 1},${sB} H${-sw / 2 - 1} Z`
    : V.gap === true ? `M${-sw / 2},-24 H${sw / 2} L${sw / 2 + 2},${sB} H6 L0,${sB - 110} L-6,${sB} H${-sw / 2 - 2} Z`
    : V.gap === 'tq' ? `M${-sw / 2},-24 H${sw / 2} L${sw / 2 + 26},${sB + 16} H${24} L${12},${sB - 60} L${-4},${sB - 6} H${-sw / 2 + 22} Z`
    : `M${-sw / 2},-24 H${sw / 2} L${sw / 2 + 10},${sB} H${-sw / 2 + 8} Z`;
  const shorts = `<path d="${shortsD}" fill="${O.pants}" stroke="${O.pantsLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${shortsD}" fill="url(#weave)"/>` +
    (O.shorts && view === 'front' ? `<path d="M0,4 V60" stroke="${O.pantsLn}" stroke-width="4" opacity=".85"/>` : '');
  // camiseta
  const torsoD = view === 'front'
    ? `M${tL - 2},${tTop + 40} Q${tL},${tTop + 4} ${tL + 50},${tTop} H${tR - 50} Q${tR},${tTop + 4} ${tR + 2},${tTop + 40} L${tR},0 H${tL} Z`
    : `M${tL},${tTop + 36} Q${tL + 2},${tTop + 2} ${tL + 46},${tTop} H${tR - 40} Q${tR},${tTop + 4} ${tR + 2},${tTop + 40} L${tR},0 H${tL} Z`;
  const cid = `tc${Math.random().toString(36).slice(2, 7)}`;
  let torso = `<path d="${torsoD}" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${torsoD}" fill="url(#weave)"/>`;
  torso += view === 'front' ? `<path d="M${tR - 30},${tTop + 110} L${tR - 24},-6" stroke="${O.shirtLn}" stroke-width="38" opacity=".24" stroke-linecap="round"/>`
    : `<path d="M${tL + 24},${tTop + 70} L${tL + 26},-6" stroke="${O.shirtLn}" stroke-width="34" opacity=".16" stroke-linecap="round"/>`;
  if (outfit === 'moto') {
    const ix = view === 'front' ? 0 : view === 'tq' ? 40 : 70, iw = view === 'side' ? 22 : 30;
    torso += `<path d="M${ix - iw},${tTop + 4} H${ix + iw} V0 H${ix - iw} Z" fill="${O.inner}" stroke="#b7afa6" stroke-width="${LW}"/><path d="M${ix - iw},${tTop + 4} V0 M${ix + iw},${tTop + 4} V0" stroke="${O.seam}" stroke-width="5"/>`;
  }
  // @ na camiseta (de frente inteiro; 3/4 inclinado e cortado; perfil só o final na borda da frente)
  const fs = outfit === 'moto' ? 14 : 36;
  if (view === 'front') torso += `<text x="0" y="${tTop + 160}" font-family="RC" font-weight="800" font-size="${fs}" fill="${O.text}" text-anchor="middle" opacity=".85" transform="scale(.82 1)">@menteoculta</text>`;
  else torso += `<clipPath id="${cid}">${view === 'side' ? `<rect x="${tR - 40}" y="-420" width="40" height="420"/>` : `<path d="${torsoD}"/>`}</clipPath><g clip-path="url(#${cid})"><text x="${view === 'tq' ? 40 : tR - 2}" y="${tTop + 150}" font-family="RC" font-weight="800" font-size="${fs}" fill="${O.text}" text-anchor="${view === 'tq' ? 'middle' : 'end'}" opacity=".85" transform="${view === 'tq' ? 'rotate(-8 40 -250) scale(.85 1)' : `scale(.6 1) translate(${(tR - 2) * (1 / .6 - 1)} 0)`}">@menteoculta</text></g>`;
  if (view === 'side' && outfit === 'moto') torso += `<rect x="${tL - 66}" y="${tTop + 20}" width="72" height="300" rx="20" fill="#F2C21B" stroke="#b28c10" stroke-width="${LW}"/>`;
  // pescoço + gola
  const nx = V.neckX, hc = [V.head[0], V.head[1]];
  const neck = `<path d="M${nx - 30},${hc[1] + V.R * .8} V${tTop + 12} H${nx + 30} V${hc[1] + V.R * .8} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/><path d="M${nx - 28},${hc[1] + V.R * .95} Q${nx},${hc[1] + V.R * 1.2} ${nx + 28},${hc[1] + V.R * .95} V${hc[1] + V.R * .8} H${nx - 28} Z" fill="${SK.sh}" opacity=".85"/>`;
  const collar = view === 'front' ? `<path d="M${nx - 44},${tTop + 2} Q${nx},${tTop + 34} ${nx + 44},${tTop + 2}" fill="none" stroke="${O.seam}" stroke-width="8" stroke-linecap="round"/>`
    : view === 'tq' ? `<path d="M${nx - 46},${tTop + 2} Q${nx + 2},${tTop + 30} ${nx + 40},${tTop + 4}" fill="none" stroke="${O.seam}" stroke-width="8" stroke-linecap="round"/>`
    : `<path d="M${nx - 6},${tTop + 2} Q${nx + 30},${tTop + 20} ${nx + 50},${tTop + 6}" fill="none" stroke="${O.seam}" stroke-width="8" stroke-linecap="round"/>`;
  const head = headSVG(hc[0], hc[1], V.R, expr, view);
  // mangas
  const sleeves = O.longSleeve ? ['', ''] : sleeveSVG(view, V, armsP, O);
  // ---------------- ordem ----------------
  // estilo gráfico: cada peça ganha volume suave + contraluz + granulação (filtro #vol); desligável com pose.flat
  const V_ = x => pose.flat ? x : `<g filter="url(#vol)">${x}</g>`;
  const armsS = arms.map(a => ({ svg: V_(a.svg), fore: V_(a.fore || '') }));
  let inner;
  if (view === 'front') inner = V_(shorts) + armsS[0].svg + armsS[1].svg + V_(neck) + V_(torso + collar + sleeves[0] + sleeves[1]) + V_(head);
  else if (view === 'tq') {
    const backFront = pose.backArmFront ? armsS[0].fore : '';
    inner = armsS[0].svg + V_(sleeves[0]) + V_(shorts) + V_(neck) + V_(torso + collar) + backFront + armsS[1].svg + V_(sleeves[1]) + V_(head);
  } else inner = V_(shorts) + V_(neck) + V_(torso + collar) + V_(head) + armsS[1].svg + V_(sleeves[1]);
  const ground = `<ellipse cx="${H[0] + 10}" cy="${H[1] + V.hips[0][1] + V.legLen + 70}" rx="170" ry="22" fill="#000" opacity=".2" filter="url(#blur)"/>`;
  const legOrder = legs.map(l => pose.flat ? l : `<g filter="url(#vol)">${l}</g>`).join('');
  return ground + legOrder + `<g transform="translate(${H[0]},${H[1]}) rotate(${lean})">${inner}</g>`;
}

function sleeveSVG(view, V, armsP, O) {
  const tTop = -400;
  if (view === 'front') {
    return V.shoulders.map((sh, i) => {
      const sd = i ? 1 : -1, tw = V.tw; const [shx, shY] = sh; const a1 = armsP[i][0];
      const e = -(shx - sd * tw / 2), top = tTop - shY + 4;
      const sp = `M${e - sd * 40},${top} Q${sd * 34},${top - 6} ${sd * 44},${top + 70} L${sd * 42},${top + 148} L${e - sd * 6},${top + 160} L${e - sd * 2},${top + 30} Z`;
      const outer = `M${e - sd * 40},${top} Q${sd * 34},${top - 6} ${sd * 44},${top + 70} L${sd * 42},${top + 148} L${e - sd * 6},${top + 160}`;
      const seam = `M${e - sd * 18},${top + 6} Q${e - sd * 50},${top + 52} ${e - sd * 24},${top + 100}`;
      const rotS = Math.max(-30, Math.min(150, a1 * sd)) * sd * .85;
      return `<g transform="translate(${shx},${shY}) rotate(${-rotS})"><path d="${sp}" fill="${O.shirt}"/><path d="${sp}" fill="url(#weave)"/><path d="${outer}" fill="none" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${seam}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/></g>`;
    });
  }
  if (view === 'tq') {
    // manga de trás: só a pontinha na borda esquerda; da frente: copa grande à direita, costura "(" no alto
    const tL = -V.tw / 2;
    const back = `<path d="M${tL + 30},${tTop + 2} Q${tL - 14},${tTop + 8} ${tL - 16},${tTop + 70} L${tL - 12},${tTop + 136} L${tL + 22},${tTop + 142} Z" fill="${O.shirt}" stroke="${O.shirtLn}" stroke-width="${LW}"/>`;
    const sp = `M-14,${tTop + 4} Q96,${tTop - 8} 118,${tTop + 92} L112,${tTop + 148} L36,${tTop + 158} L26,${tTop + 60} Z`;
    const front = `<path d="${sp}" fill="${O.shirt}"/><path d="${sp}" fill="url(#weave)"/>
      <path d="M-14,${tTop + 4} Q96,${tTop - 8} 118,${tTop + 92} L112,${tTop + 148} L36,${tTop + 158}" fill="none" stroke="${O.shirtLn}" stroke-width="${LW}" stroke-linejoin="round"/>
      <path d="M18,${tTop + 6} Q-16,${tTop + 48} 6,${tTop + 98}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/>`;
    return [back, front];
  }
  // perfil: copa redonda centrada no ombro; a costura é o "∩" por cima
  const sp = `M-40,${tTop + 76} Q-42,${tTop - 4} 0,${tTop - 2} Q42,${tTop} 42,${tTop + 60} L40,${tTop + 152} L-36,${tTop + 156} Z`;
  return ['', `<path d="${sp}" fill="${O.shirt}"/><path d="${sp}" fill="url(#weave)"/>
    <path d="M42,${tTop + 60} L40,${tTop + 152} L-36,${tTop + 156}" fill="none" stroke="${O.shirtLn}" stroke-width="${LW}"/>
    <path d="M-36,${tTop + 84} Q-40,${tTop + 6} 2,${tTop + 6} Q36,${tTop + 8} 36,${tTop + 58}" fill="none" stroke="${O.seam}" stroke-width="7" stroke-linecap="round"/>`];
}

function footFront(x, y, O) {
  if (O.shoe) return `<path d="M${x - 46},${y + 2} Q${x - 48},${y - 26} ${x - 16},${y - 26} L${x + 24},${y - 22} Q${x + 52},${y - 10} ${x + 50},${y + 40} L${x - 46},${y + 40} Z" fill="${O.shoe}" stroke="${O.shoeLn}" stroke-width="${LW}" stroke-linejoin="round"/><rect x="${x - 48}" y="${y + 36}" width="100" height="15" rx="7" fill="${O.sole}"/>`;
  return `<path d="M${x - 40},${y + 30} Q${x - 44},${y - 30} ${x},${y - 30} Q${x + 44},${y - 30} ${x + 46},${y + 30} Q${x + 48},${y + 72} ${x},${y + 72} Q${x - 47},${y + 72} ${x - 40},${y + 30} Z" fill="${SK.f}" stroke="${SK.ln}" stroke-width="${LW}"/>
    <path d="M${x - 24},${y + 52} v14 M${x - 8},${y + 55} v15 M${x + 8},${y + 55} v15 M${x + 24},${y + 52} v14" stroke="${SK.ln}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`;
}
// pé de perfil: calcanhar atrás do tornozelo, dedos à frente (+x)
function footProfile(x, y, len, O, back) {
  const fill = O.shoe ? O.shoe : (back ? SK.sh : SK.f), ln = O.shoe ? O.shoeLn : SK.ln;
  const h0 = x - 34, t = x + len - 34;
  let s = `<path d="M${h0},${y + 34} Q${h0 - 4},${y - 6} ${x - 6},${y - 10} L${t - 50},${y + 8} Q${t},${y + 16} ${t},${y + 40} Q${t},${y + 56} ${t - 20},${y + 56} L${h0 + 6},${y + 56} Q${h0},${y + 56} ${h0},${y + 34} Z" fill="${fill}" stroke="${ln}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  if (O.shoe) s += `<rect x="${h0 - 2}" y="${y + 50}" width="${len + 4}" height="13" rx="6" fill="${O.sole}"/>`;
  else s += `<path d="M${t - 34},${y + 44} v10 M${t - 22},${y + 42} v12 M${t - 10},${y + 40} v12" stroke="${SK.ln}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

const DEFS = `<defs>
  <filter id="vol" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="24" result="h"/>
    <feDiffuseLighting in="h" surfaceScale="4.5" diffuseConstant="1.1" lighting-color="#fff2dc" result="L"><feDistantLight azimuth="300" elevation="48"/></feDiffuseLighting>
    <feComponentTransfer in="L" result="L2"><feFuncR type="linear" slope=".9" intercept="-.2"/><feFuncG type="linear" slope=".9" intercept="-.22"/><feFuncB type="linear" slope=".9" intercept="-.16"/></feComponentTransfer>
    <feBlend in="L2" in2="SourceGraphic" mode="soft-light" result="sh"/>
    <feComposite in="sh" in2="SourceAlpha" operator="in" result="sh2"/>
    <feOffset in="SourceAlpha" dx="-6" dy="5" result="off"/>
    <feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/>
    <feGaussianBlur in="edge" stdDeviation="2" result="edgeB"/>
    <feFlood flood-color="#ffd48c" flood-opacity=".35"/><feComposite in2="edgeB" operator="in" result="rim"/>
    <feComposite in="rim" in2="SourceAlpha" operator="in" result="rim2"/>
    <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="dil"/>
    <feOffset in="SourceAlpha" dx="-5" dy="5" result="off2"/>
    <feComposite in="dil" in2="off2" operator="out" result="halo"/>
    <feGaussianBlur in="halo" stdDeviation="3.5" result="haloB"/>
    <feFlood flood-color="#ffe2a6" flood-opacity=".18"/><feComposite in2="haloB" operator="in" result="glow"/>
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .5 0" result="n2"/>
    <feBlend in="n2" in2="sh2" mode="soft-light" result="gr"/>
    <feComposite in="gr" in2="SourceAlpha" operator="in" result="gr2"/>
    <feMerge><feMergeNode in="glow"/><feMergeNode in="gr2"/><feMergeNode in="rim2"/></feMerge>
    <feGaussianBlur stdDeviation=".35"/>
  </filter>
  <filter id="post" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values=".9" result="s"/>
    <feComponentTransfer in="s" result="c"><feFuncR type="linear" slope=".88" intercept=".08"/><feFuncG type="linear" slope=".86" intercept=".07"/><feFuncB type="linear" slope=".82" intercept=".07"/></feComponentTransfer>
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="9" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .35 0" result="n2"/>
    <feBlend in="n2" in2="c" mode="soft-light" result="g"/>
    <feComposite in="g" in2="SourceAlpha" operator="in" result="g2"/>
    <feGaussianBlur in="g2" stdDeviation=".4"/>
  </filter>
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <radialGradient id="skinG" cx=".4" cy=".4" r=".75"><stop offset="0" stop-color="${SK.lt}"/><stop offset=".65" stop-color="${SK.f}"/><stop offset="1" stop-color="${SK.sh}"/></radialGradient>
  <pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="8" stroke="#000" stroke-width="2.2" opacity=".07"/><line x1="0" y1="4" x2="8" y2="4" stroke="#000" stroke-width="1.2" opacity=".025"/><line x1="4" y1="0" x2="4" y2="8" stroke="#fff" stroke-width="1.2" opacity=".06"/></pattern>
</defs>`;
const daviPost = o => `<g filter="url(#post)">${davi(o)}</g>`;
module.exports = { SK, HAIR, OUTFITS, FACE, daviPost, davi, headSVG, hand, closeHand, DEFS, VIEWS };

export default module.exports;
