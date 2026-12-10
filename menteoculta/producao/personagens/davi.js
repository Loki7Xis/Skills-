// Davi — marionete 2D vetorial (SVG) no estilo da referência.
// Coordenadas de um boneco de ~1245 unidades de altura (topo do cabelo y=150, sola y=1395), centro x=300.
const C = {
  skin: '#B8703F', skinSh: '#93522A', skinRim: '#F4B877', skinLn: '#7A3F1E',
  hair: '#231813', hairHi: '#4E3A30', hairLn: '#120c09',
  dark: '#1d1512', mouth: '#4a1830', tongue: '#e57f8f', white: '#fbfaf6', eyeLn: '#8a7d74',
};
const OUT = {
  casa: { top: '#ECE8E2', topSh: '#C8C1B8', topLn: '#9c938a', bot: '#3F507F', botSh: '#2E3B60', botLn: '#233054', shorts: true, shoe: null, text: '#2b2b2b' },
  moto: { top: '#E8772C', topSh: '#BE581A', topLn: '#8f3f10', inner: '#ECE8E2', bot: '#34466A', botSh: '#25334F', botLn: '#1b2640', shorts: false, shoe: '#F1F1EF', shoeSh: '#C9C9C6', sole: '#3a3a3a', text: '#2b2b2b' },
};
let uid = 0; const id = p => `${p}${++uid}`;

// tubo (braço/perna) com sombra lateral e filete de luz
function tube(pts, w, fill, sh, rim, ln) {
  const P = pts.map(p => p.join(',')).join(' ');
  const off = (k) => { // polilinha deslocada k*w para o lado "esquerdo" do percurso
    return pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      return [p[0] + dy * k * w, p[1] - dx * k * w].join(',');
    }).join(' ');
  };
  return `<polyline points="${P}" fill="none" stroke="${ln}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${P}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${off(-.28)}" fill="none" stroke="${sh}" stroke-width="${w * .42}" stroke-linecap="round" stroke-linejoin="round" opacity=".9" filter="url(#soft)"/>
  <polyline points="${off(.36)}" fill="none" stroke="${rim}" stroke-width="${w * .12}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
}
// forma com sombra em meia-lua (clip) + filete de luz
function shaded(d, fill, sh, rim, ln, dx = 34, dy = -18, extra = '') {
  const c = id('c');
  return `<clipPath id="${c}"><path d="${d}"/></clipPath>
  <path d="${d}" fill="${sh}"/>
  <g clip-path="url(#${c})"><path d="${d}" fill="${fill}" transform="translate(${dx},${dy})" filter="url(#soft)"/>${extra}
  <path d="${d}" fill="none" stroke="${rim}" stroke-width="7" transform="translate(4,-2)" opacity=".75"/></g>
  <path d="${d}" fill="none" stroke="${ln}" stroke-width="3.5"/>`;
}
const circ = (cx, cy, r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
const ell = (cx, cy, rx, ry) => `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z`;
const rrect = (x, y, w, h, r) => `M${x + r},${y} h${w - 2 * r} q${r},0 ${r},${r} v${h - 2 * r} q0,${r} ${-r},${r} h${-(w - 2 * r)} q${-r},0 ${-r},${-r} v${-(h - 2 * r)} q0,${-r} ${r},${-r} Z`;
function trap(xc, y, wTop, wBot, h, r = 28) { // tronco levemente afunilado
  const a = xc - wTop / 2, b = xc + wTop / 2, c = xc + wBot / 2, d = xc - wBot / 2;
  return `M${a + r},${y} L${b - r},${y} Q${b},${y} ${b + 2},${y + r} L${c},${y + h - 10} Q${c},${y + h} ${c - 10},${y + h} L${d + 10},${y + h} Q${d},${y + h} ${d},${y + h - 10} L${a - 2},${y + r} Q${a},${y} ${a + r},${y} Z`;
}

// ------------------------------------------------------------ rosto
// view: 'front' | 'tq' (3/4, virado para a direita da tela) | 'side' (perfil, olhando pra direita)
function face(cx, cy, r, expr, view) {
  const k = view === 'front' ? 0 : view === 'tq' ? 1 : 2;
  const fx = cx + [0, r * .32, r * .62][k];            // centro do rosto desloca na direção do olhar
  const sp = [r * .19, r * .15, 0][k];                 // meia distância entre os olhos
  const ey = cy - r * .02;
  const eyesX = k === 2 ? [fx + r * .08] : [fx - sp, fx + sp];
  let s = '';
  // olhos
  const E = expr;
  eyesX.forEach((x, i) => {
    if (E === 'susto') {
      s += `<ellipse cx="${x}" cy="${ey}" rx="${r * .17}" ry="${r * .19}" fill="${C.white}" stroke="${C.eyeLn}" stroke-width="4"/><circle cx="${x + (k ? 4 : 0)}" cy="${ey + 2}" r="${r * .065}" fill="${C.dark}"/>`;
    } else if (E === 'fechado' || E === 'feliz') {
      const up = E === 'feliz' ? -1 : 1;
      s += `<path d="M${x - r * .09},${ey} q${r * .09},${up * r * .09} ${r * .18},0" fill="none" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>`;
    } else {
      const ry = E === 'focado' ? r * .04 : r * .055;
      s += `<ellipse cx="${x}" cy="${ey}" rx="${r * .05}" ry="${ry}" fill="${C.dark}"/>`;
      if (E === 'cansado') s += `<path d="M${x - r * .08},${ey - r * .05} h${r * .16}" stroke="${C.skinLn}" stroke-width="5" stroke-linecap="round"/>`;
    }
  });
  // sobrancelhas: [inclinação interna, altura]
  const B = { neutro: [0, 0], susto: [-.05, -.12], feliz: [0, -.05], triste: [-.35, -.04], bravo: [.4, .04], focado: [.22, .03], fechado: [-.1, -.03], cansado: [-.15, 0], mastigando: [0, -.03] }[E] || [0, 0];
  eyesX.forEach((x, i) => {
    const side = k === 2 ? 1 : (i === 0 ? -1 : 1);
    const by = ey - r * .26 + B[1] * r; const len = r * .22;
    const tilt = B[0] * side; // positivo = ponta interna pra baixo (bravo)
    const x1 = x - len / 2, x2 = x + len / 2;
    const yIn = by + tilt * r * .18, yOut = by - tilt * r * .18;
    const [ya, yb] = side < 0 ? [yOut, yIn] : [yIn, yOut];
    s += `<path d="M${x1},${ya} L${x2},${yb}" stroke="${C.dark}" stroke-width="${r * .085}" stroke-linecap="round"/>`;
  });
  // boca
  const mx = k === 2 ? fx + r * .12 : fx + (k ? r * .03 : 0), my = cy + r * .42;
  if (E === 'susto' || E === 'fechado') {
    const h = E === 'susto' ? r * .3 : r * .24, w = E === 'susto' ? r * .2 : r * .17;
    s += `<ellipse cx="${mx}" cy="${my}" rx="${w}" ry="${h}" fill="${C.mouth}"/><ellipse cx="${mx}" cy="${my + h * .5}" rx="${w * .62}" ry="${h * .32}" fill="${C.tongue}"/>`;
  } else if (E === 'feliz') {
    s += `<path d="M${mx - r * .2},${my - r * .06} q${r * .2},${r * .3} ${r * .4},0 z" fill="${C.mouth}"/><path d="M${mx - r * .12},${my + r * .07} q${r * .12},${r * .09} ${r * .24},0" fill="${C.tongue}"/>`;
  } else if (E === 'triste') {
    s += `<path d="M${mx - r * .14},${my + r * .05} q${r * .14},${-r * .13} ${r * .28},0" fill="none" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (E === 'bravo') {
    s += `<path d="M${mx - r * .13},${my} h${r * .26}" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (E === 'mastigando') {
    s += `<path d="M${mx - r * .12},${my} q${r * .12},${r * .08} ${r * .24},0" fill="none" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<ellipse cx="${mx - r * .38}" cy="${my - r * .1}" rx="${r * .2}" ry="${r * .17}" fill="${C.skinSh}" opacity=".45"/><ellipse cx="${mx + r * .38}" cy="${my - r * .1}" rx="${r * .2}" ry="${r * .17}" fill="${C.skinSh}" opacity=".45"/>`;
  } else if (E === 'focado') {
    s += `<path d="M${mx - r * .1},${my} q${r * .1},${r * .04} ${r * .2},-${r * .03}" fill="none" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>`;
  } else {
    s += `<path d="M${mx - r * .12},${my} q${r * .12},${r * .1} ${r * .24},0" fill="none" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (k === 2) s += `<path d="M${cx + r * .97},${cy + r * .08} q${r * .12},${r * .08} 0,${r * .17}" fill="${C.skin}" stroke="${C.skinLn}" stroke-width="3"/>`; // narizinho no perfil
  return s;
}

// cabelo crespo curto: massa com borda de cachinhos (círculos com contorno) e brilho em arco
function hair(cx, cy, r, view) {
  const k = view === 'front' ? 0 : view === 'tq' ? 1 : 2;
  const hx = cx + [0, -r * .1, -r * .22][k], hy = cy - r * .08;
  const curls = [];
  const a0 = k === 0 ? 192 : k === 1 ? 182 : 168, a1 = k === 0 ? 348 : k === 1 ? 335 : 318;
  for (let i = 0; i <= 12; i++) { const a = (a0 + (a1 - a0) * i / 12) * Math.PI / 180; curls.push([hx + Math.cos(a) * r * .98, hy + Math.sin(a) * r * .98, r * (.19 + (i % 3) * .02)]); }
  for (let i = 0; i < 6; i++) { const a = (215 + i * 22) * Math.PI / 180; curls.push([hx + Math.cos(a) * r * .66, hy + Math.sin(a) * r * .72, r * .22]); }
  // calota (testa curva)
  const L = [hx + Math.cos(a0 * Math.PI / 180) * r * .98, hy + Math.sin(a0 * Math.PI / 180) * r * .98];
  const R = [hx + Math.cos(a1 * Math.PI / 180) * r * .98, hy + Math.sin(a1 * Math.PI / 180) * r * .98];
  const fore = k === 2 ? `Q${hx + r * .55},${cy - r * .35} ${L[0]},${L[1]}` : `Q${hx + [0, r * .25][k]},${cy - r * .9} ${L[0]},${L[1]}`;
  const cap = `M${L[0]},${L[1]} A${r * 1.0},${r * 1.0} 0 0,1 ${R[0]},${R[1]} L${R[0]},${R[1] + r * .12} ${fore} Z`;
  let s = `<path d="${cap}" fill="${C.hairLn}" stroke="${C.hairLn}" stroke-width="7" stroke-linejoin="round"/>`;
  s += curls.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr + 3.5}" fill="${C.hairLn}"/>`).join('');
  s += `<path d="${cap}" fill="${C.hair}"/>` + curls.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${C.hair}"/>`).join('');
  // costeletas
  if (k === 0) [-1, 1].forEach(sd => { s += `<path d="M${cx + sd * r * .9},${cy - r * .3} L${cx + sd * r * .97},${cy - r * .05}" stroke="${C.hair}" stroke-width="${r * .11}" stroke-linecap="round"/>`; });
  s += `<path d="M${hx - r * .5},${hy - r * .72} Q${hx - r * .1},${hy - r * 1.02} ${hx + r * .32},${hy - r * .86}" fill="none" stroke="${C.hairHi}" stroke-width="${r * .085}" stroke-linecap="round"/>`;
  return s;
}

function head(cx, cy, r, expr, view) {
  const k = view === 'front' ? 0 : view === 'tq' ? 1 : 2;
  let s = '';
  // orelhas
  const ears = k === 0 ? [-1, 1] : [-1];
  const ex = k === 2 ? cx - r * .05 : null;
  ears.forEach(sd => {
    const x = ex ?? (cx + sd * r * (k === 1 ? .93 : .98) + (k === 1 ? -r * .05 : 0));
    s += shaded(ell(x, cy + r * .02, r * .2, r * .26), C.skin, C.skinSh, C.skinRim, C.skinLn, 6, -3);
    s += `<path d="M${x - r * .06},${cy - r * .06} q${r * .1},${r * .08} 0,${r * .16}" fill="none" stroke="${C.skinLn}" stroke-width="3" opacity=".6"/>`;
  });
  s = (k === 2 ? '' : s);
  s += shaded(circ(cx, cy, r), C.skin, C.skinSh, C.skinRim, C.skinLn, r * .26, -r * .14);
  if (k === 2) s += shaded(ell(cx - r * .08, cy + r * .02, r * .2, r * .26), C.skin, C.skinSh, C.skinRim, C.skinLn, 6, -3) + `<path d="M${cx - r * .14},${cy - r * .06} q${r * .1},${r * .08} 0,${r * .16}" fill="none" stroke="${C.skinLn}" stroke-width="3" opacity=".6"/>`;
  s += hair(cx, cy, r, view);
  s += face(cx, cy, r, expr, view);
  return s;
}

function hand(x, y, ang, sideFlip = 1) {
  return `<g transform="translate(${x},${y}) rotate(${ang})">
    <ellipse cx="0" cy="22" rx="27" ry="34" fill="${C.skinLn}"/><ellipse cx="0" cy="22" rx="24" ry="31" fill="${C.skin}"/>
    <ellipse cx="${-7 * sideFlip}" cy="26" rx="13" ry="24" fill="${C.skinSh}" opacity=".55" filter="url(#soft)"/>
    <ellipse cx="${20 * sideFlip}" cy="8" rx="9" ry="17" transform="rotate(${-25 * sideFlip} ${20 * sideFlip} 8)" fill="${C.skin}" stroke="${C.skinLn}" stroke-width="3"/>
    <path d="M-8,38 v12 M0,40 v13 M8,38 v12" stroke="${C.skinLn}" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`;
}

// ------------------------------------------------------------ corpo inteiro
function davi({ view = 'front', outfit = 'casa', expr = 'neutro', pose = {} } = {}) {
  const O = OUT[outfit]; const k = view === 'front' ? 0 : view === 'tq' ? 1 : 2;
  const cx = 300, r = 118, hy = 292;
  const torsoW = [250, 210, 150][k], torsoB = [232, 198, 140][k];
  let back = '', body = '', front = '';
  // pernas
  const legX = k === 0 ? [cx - 55, cx + 55] : k === 1 ? [cx - 40, cx + 45] : [cx - 10, cx + 22];
  const legCol = O.shorts ? C.skin : O.bot, legSh = O.shorts ? C.skinSh : O.botSh, legRim = O.shorts ? C.skinRim : '#6a7cab', legLn = O.shorts ? C.skinLn : O.botLn;
  const legs = legX.map((x, i) => {
    const sw = pose.walk ? (i ? 1 : -1) * pose.walk : 0;
    const top = [x, 960], foot = [x + sw * 80, 1352];
    let s = tube([top, foot], 66, legCol, legSh, legRim, legLn);
    if (O.shoe) {
      const fx2 = foot[0] + (k ? 22 : 0);
      s += shaded(rrect(fx2 - 52, foot[1] - 8, 104 + (k ? 18 : 0), 48, 22), O.shoe, O.shoeSh, '#ffffff', '#8b8b88', 10, -6)
        + `<path d="M${fx2 - 50},${foot[1] + 34} h${100 + (k ? 18 : 0)}" stroke="${O.sole}" stroke-width="10" stroke-linecap="round"/>`;
    } else {
      s += shaded(ell(foot[0] + (k ? 20 : 0), foot[1] + 16, 46 + (k ? 10 : 0), 26), C.skin, C.skinSh, C.skinRim, C.skinLn, 8, -4) +
        `<path d="M${foot[0] - 8 + (k ? 30 : 0)},${foot[1] + 6} v10 M${foot[0] + 6 + (k ? 30 : 0)},${foot[1] + 4} v10 M${foot[0] + 20 + (k ? 30 : 0)},${foot[1] + 6} v10" stroke="${C.skinLn}" stroke-width="3" opacity=".6"/>`;
    }
    return s;
  });
  // short / calça (quadril)
  const hip = trap(cx + (k === 2 ? 6 : 0), 800, torsoB, torsoB + 6, O.shorts ? 236 : 170, 14);
  const hipS = shaded(hip, O.bot, O.botSh, '#6a7cab', O.botLn, 26, -10) + (k < 2 ? `<path d="M${cx + (k ? 10 : 0)},${O.shorts ? 900 : 900} V${O.shorts ? 1036 : 970}" stroke="${O.botLn}" stroke-width="4"/>` : '');
  // tronco
  const torso = trap(cx + (k === 2 ? 6 : 0), 410, torsoW, torsoB, 400, 46);
  let torsoS = shaded(torso, O.top, O.topSh, '#ffffff', O.topLn, 30, -14, `<rect x="0" y="380" width="600" height="440" fill="url(#knit)"/>`);
  if (outfit === 'moto' && k < 2) { // jaqueta aberta mostrando a camiseta
    const ix = cx + (k ? 22 : 0);
    torsoS += `<path d="M${ix - 40},${418} L${ix + 40},${418} L${ix + 32},${808} L${ix - 32},${808} Z" fill="${O.inner}" stroke="#9c938a" stroke-width="3"/>
      <path d="M${ix - 40},418 L${ix - 32},808 M${ix + 40},418 L${ix + 32},808" stroke="${O.topLn}" stroke-width="6"/>`;
  }
  // gola
  if (k < 2) torsoS += `<path d="M${cx - 52 + (k ? 18 : 0)},${414} Q${cx + (k ? 18 : 0)},${470} ${cx + 52 + (k ? 18 : 0)},${414}" fill="none" stroke="${outfit === 'moto' ? '#9c938a' : O.topLn}" stroke-width="5"/>`;
  // @ na camiseta
  const tx = cx + [0, 22, 30][k];
  if (k < 2) torsoS += `<text x="${tx}" y="${outfit === 'moto' ? 560 : 560}" font-family="RC" font-weight="800" font-size="${outfit === 'moto' ? 22 : (k ? 30 : 34)}" fill="${O.text}" text-anchor="middle" ${k ? `transform="skewY(-3)"` : ''}>${outfit === 'moto' ? '@mente' : '@menteoculta'}</text>`;
  if (outfit === 'moto' && k < 2) torsoS += `<text x="${tx}" y="584" font-family="RC" font-weight="800" font-size="22" fill="${O.text}" text-anchor="middle">oculta</text>`;
  if (k === 2 && outfit === 'moto') torsoS += `<rect x="${cx - 120}" y="440" width="70" height="300" rx="20" fill="#F2C21B" stroke="#a9860c" stroke-width="4"/>`; // mochila no perfil
  // pescoço
  const neck = shaded(rrect(cx - 30 + (k ? 10 : 0), 384, 60, 50, 10), C.skin, C.skinSh, C.skinRim, C.skinLn, 14, 0);
  // braços: ombro → mão
  const armCol = outfit === 'moto' ? O.top : C.skin, armSh = outfit === 'moto' ? O.topSh : C.skinSh, armRim = outfit === 'moto' ? '#ffb27a' : C.skinRim, armLn = outfit === 'moto' ? O.topLn : C.skinLn;
  const arms = [-1, 1].map(sd => {
    const shx = k === 0 ? cx + sd * (torsoW / 2 - 8) : k === 1 ? cx + sd * (torsoW / 2 - 14) + 10 : cx + 6;
    const a = (pose.arms?.[sd < 0 ? 0 : 1]) ?? [sd * 8, 0];  // [ombro°, cotovelo°] (0 = pra baixo; positivo = pra fora)
    const L1 = 255, L2 = 245;
    const a1 = a[0] * Math.PI / 180, a2 = (a[0] + a[1]) * Math.PI / 180;
    const p0 = [shx, 448], p1 = [p0[0] + Math.sin(a1) * L1, p0[1] + Math.cos(a1) * L1], p2 = [p1[0] + Math.sin(a2) * L2, p1[1] + Math.cos(a2) * L2];
    let s = tube([p0, p1, p2], 50, armCol, armSh, armRim, armLn);
    s += hand(p2[0], p2[1] - 8, -a2 * 180 / Math.PI, sd);
    if (outfit === 'casa') {
      const deg = -a1 * 180 / Math.PI;
      s = tube([p0, p1, p2], 50, armCol, armSh, armRim, armLn) + `<g transform="translate(${shx},${p0[1] - 4}) rotate(${deg})">` +
        shaded(rrect(-40, -26, 80, 118, 32), O.top, O.topSh, '#ffffff', O.topLn, 12 * sd, -6, `<rect x="-60" y="-40" width="120" height="180" fill="url(#knit)"/>`) +
        `<path d="M-38,86 Q0,98 38,86" fill="none" stroke="${O.topLn}" stroke-width="3" opacity=".7"/></g>` + hand(p2[0], p2[1] - 8, -a2 * 180 / Math.PI, sd);
    }
    return { s, sd };
  });
  // ordem de desenho depende da vista
  if (k === 0) { back = legs.join(''); body = hipS + torsoS + neck; front = arms.map(a => a.s).join(''); }
  else if (k === 1) { back = arms[0].s + legs.join(''); body = hipS + torsoS + neck; front = arms[1].s; }
  else { back = arms[0].s + legs[0]; body = legs[1] + hipS + torsoS + neck; front = arms[1].s; }
  const headS = head(cx + [0, 6, 14][k], hy, r, expr, view);
  // sombra no chão
  const ground = `<ellipse cx="${cx + 10}" cy="1395" rx="190" ry="26" fill="#000" opacity=".22" filter="url(#soft2)"/>`;
  return ground + back + body + headS + front;
}

const DEFS = `<defs>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
  <pattern id="knit" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="7" stroke="#000" stroke-width="1.6" opacity=".07"/></pattern>
</defs>`;
module.exports = { davi, head, DEFS };
