// VISTAS dos bonecos 2D: frente, tq (3/4), lado (perfil) e costas.
// o.vista = 'frente' | 'tq' | 'lado' | 'costas';  o.vd = +1 (virado pra direita da tela) | -1 (pra esquerda)
// Regra da série: personagem nunca fica "de frente pra câmera o tempo todo"; cada plano escolhe a vista
// pela direção em que ele está virado em relação à câmera (ver vistaPara()).

const R = d => d * Math.PI / 180;

export function vista(o) {
  const t = o.vista || 'frente', d = o.vd || 1;
  const perto = sd => sd === -d;                 // lado do corpo mais próximo da câmera
  const fx = (sd, base) => {
    if (t === 'frente') return sd * base;
    if (t === 'costas') return -sd * base;        // de costas o lado direito do corpo aparece à direita
    if (t === 'tq') return perto(sd) ? sd * base * .9 + d * 6 : sd * base * .56 + d * 6;
    return perto(sd) ? -d * base * .1 : d * base * .08;   // perfil: tudo no eixo do corpo
  };
  return {
    t, d,
    ombroX: sd => fx(sd, 94), quadrilX: sd => fx(sd, 44),
    sg: sd => t === 'lado' || (t === 'tq' && o.passo) ? d : t === 'costas' ? -sd : sd,   // sinal da direção dos membros
    longe: sd => (t === 'tq' || t === 'lado') && sd === d,
    troncoT: t === 'tq' ? `translate(${d * 6} 0) scale(.84 1)` : t === 'lado' ? 'scale(.74 1)' : '',
    frontal: t === 'frente' || t === 'tq', sentado: !!o.sentado, chao: !!o.chao, agacha: !!o.agacha,
  };
}

// filtro que escurece o membro de trás (profundidade)
export const FILTRO = `<filter id="esc" x="-50%" y="-50%" width="200%" height="200%"><feColorMatrix type="matrix" values=".7 0 0 0 0  0 .68 0 0 0  0 0 .74 0 0  0 0 0 1 0"/></filter>`;
export const longe = (V, sd, s) => V.longe(sd) ? `<g filter="url(#esc)">${s}</g>` : s;

// posição do pulso (unidades do SVG) — usado pela cena para pôr objetos na mão
export function pulso(o, sd) {
  const V = vista(o), [a1, a2] = (o.bracos || [[6, 0], [6, 0]])[sd < 0 ? 0 : 1], sg = V.sg(sd);
  const sh = [V.ombroX(sd), -712], el = [sh[0] + sg * Math.sin(R(a1)) * 150, sh[1] + Math.cos(R(a1)) * 150];
  const k = o.corpo || 0, wr = [el[0] + sg * Math.sin(R(a1 + a2)) * 148, el[1] + Math.cos(R(a1 + a2)) * 148];
  // rotação do corpo em torno do quadril
  const c = Math.cos(R(k)), s = Math.sin(R(k)), y0 = -300;
  return [wr[0] * c - (wr[1] - y0) * s, wr[0] * s + (wr[1] - y0) * c + y0];
}

// escolhe a vista a partir do rumo do personagem (ângulo no plano XZ, 0 = olhando para +z) e da câmera
export function vistaPara(rumo, px, pz, cx, cz) {
  const aCam = Math.atan2(cx - px, cz - pz);
  let rel = rumo - aCam; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
  const a = Math.abs(rel) * 180 / Math.PI, vd = rel > 0 ? 1 : -1;
  if (a < 22) return { vista: 'frente', vd };
  if (a < 62) return { vista: 'tq', vd };
  if (a < 140) return { vista: 'lado', vd };
  return { vista: 'costas', vd };
}

// ---------------- cabeça de PERFIL (genérica). P: { COR, EXPR, HEAD, cabeloAtras(), cabeloLado(), extraLado() }
// desenhada virada para +x e espelhada por scale(d)
export function cabecaLado(o, P) {
  const { cy } = P.HEAD, C = P.COR, e = P.EXPR[o.expr] || P.EXPR.neutro, d = o.vd || 1;
  let s = `<g transform="rotate(${o.inclina || 0} 0 ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})"><g transform="scale(${d} 1)">`;
  if (P.cabeloAtras) s += P.cabeloAtras(cy);
  const Y = v => cy + v;
  const forma = `M-6,${Y(-108)} C60,${Y(-108)} 98,${Y(-70)} 100,${Y(-24)} Q104,${Y(-8)} 101,${Y(4)} L121,${Y(31)} Q124,${Y(40)} 106,${Y(42)} Q110,${Y(51)} 105,${Y(57)} Q101,${Y(63)} 105,${Y(70)} Q106,${Y(90)} 88,${Y(98)} Q52,${Y(112)} 18,${Y(98)} Q-24,${Y(104)} -62,${Y(86)} C-102,${Y(60)} -116,${Y(10)} -110,${Y(-32)} C-104,${Y(-82)} -60,${Y(-108)} -6,${Y(-108)}Z`;
  s += `<path d="${forma}" fill="${C.pele}" stroke="${C.peleLn}" stroke-width="4.5"/>`;
  s += `<clipPath id="crl"><path d="${forma}"/></clipPath><g clip-path="url(#crl)"><ellipse cx="-70" cy="${Y(10)}" rx="70" ry="110" fill="${C.peleSh}" opacity=".55"/><ellipse cx="66" cy="${Y(-50)}" rx="34" ry="22" fill="${C.peleLt || C.pele}" opacity=".35"/><ellipse cx="40" cy="${Y(96)}" rx="70" ry="20" fill="${C.peleSh}" opacity=".45"/></g>`;
  // orelha
  s += `<ellipse cx="-14" cy="${Y(8)}" rx="19" ry="27" fill="${C.pele}" stroke="${C.peleLn}" stroke-width="4"/><path d="M-20,${Y(-6)} q12,8 4,26" fill="none" stroke="${C.peleLn}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
  // olho
  const ex = 64, ey = Y(6);
  if (e.olho === 'ponto') s += `<ellipse cx="${ex}" cy="${ey}" rx="7" ry="12.5" fill="${C.olho}"/><circle cx="${ex + 2}" cy="${ey - 5}" r="2.4" fill="#fff" opacity=".9"/>`;
  else if (e.olho === 'grande') s += `<path d="M${ex - 16},${ey - 2} a17,20 0 1,0 30,-4" fill="#fff" stroke="#6b5a52" stroke-width="4"/><circle cx="${ex + 6}" cy="${ey}" r="6.5" fill="${C.olho}"/>`;
  else if (e.olho === 'fechado') s += `<path d="M${ex - 10},${ey - 2} Q${ex},${ey + 8} ${ex + 9},${ey - 2}" fill="none" stroke="${C.olho}" stroke-width="5" stroke-linecap="round"/>`;
  else s += `<path d="M${ex - 6},${ey - 7} L${ex + 9},${ey} L${ex - 6},${ey + 7}" fill="none" stroke="${C.olho}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const b = Array.isArray(e.sob) ? e.sob : e.sob.R;
  s += `<path d="M44,${Y(-30 + b[0])} Q62,${Y(-36 + (b[0] + b[1]) / 2)} 84,${Y(-30 + b[1])}" fill="none" stroke="${C.sob}" stroke-width="12" stroke-linecap="round"/>`;
  // narina e boca
  s += `<path d="M104,${Y(36)} q-6,2 -8,-4" fill="none" stroke="${C.peleLn}" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`;
  const boca = o.boca || e.boca;
  if (boca === 'O') s += `<ellipse cx="98" cy="${Y(64)}" rx="8" ry="13" fill="${C.boca}"/>`;
  else if (boca === 'sorriso') s += `<path d="M80,${Y(58)} Q92,${Y(72)} 104,${Y(60)}" fill="none" stroke="${C.sob}" stroke-width="5" stroke-linecap="round"/>`;
  else if (boca === 'dente') s += `<path d="M86,${Y(58)} L104,${Y(58)} L102,${Y(68)} Q92,${Y(70)} 86,${Y(66)}Z" fill="#fff" stroke="${C.sob}" stroke-width="3.5"/>`;
  else if (boca === 'canto') s += `<path d="M84,${Y(64)} Q96,${Y(64)} 104,${Y(58)}" fill="none" stroke="${C.sob}" stroke-width="5" stroke-linecap="round"/>`;
  else s += `<path d="M86,${Y(63)} L103,${Y(61)}" stroke="${C.sob}" stroke-width="5" stroke-linecap="round"/>`;
  if (P.cabeloLado) s += P.cabeloLado(cy);
  if (P.extraLado) s += P.extraLado(cy, e);
  return s + '</g></g>';
}

// ---------------- cabeça de COSTAS
export function cabecaCostas(o, P) {
  const { cy, r } = P.HEAD, C = P.COR;
  let s = `<g transform="rotate(${-(o.inclina || 0)} 0 ${cy + 110}) translate(0 ${cy}) scale(1.17) translate(0 ${-cy})">`;
  if (P.cabeloAtras) s += P.cabeloAtras(cy, true);
  for (const sd of [-1, 1]) s += `<path d="M${sd * (r - 6)},${cy - 10} a18,22 0 0 ${sd > 0 ? 1 : 0} 0,44" fill="${C.peleSh}" stroke="${C.peleLn}" stroke-width="4"/>`;
  s += `<circle cx="0" cy="${cy}" r="${r}" fill="${C.pele}" stroke="${C.peleLn}" stroke-width="4.5"/>`;
  s += `<path d="M-40,${cy + 96} Q0,${cy + 112} 40,${cy + 96}" fill="none" stroke="${C.peleSh}" stroke-width="10" opacity=".5"/>`;
  if (P.cabeloCostas) s += P.cabeloCostas(cy);
  return s + '</g>';
}

// sapato/pé de perfil (virado para +x, espelhado por d)
export function pePerfil(an, d, cor, ln, faixa) {
  return `<g transform="translate(${an[0].toFixed(1)} ${an[1].toFixed(1)}) scale(${d} 1)"><path d="M-24,-16 Q-34,14 -22,22 L52,22 Q64,12 46,-2 Q24,-10 16,-18Z" fill="${cor}" stroke="${ln}" stroke-width="3.5" stroke-linejoin="round"/>${faixa ? `<path d="M-24,14 L56,14" stroke="${faixa}" stroke-width="6"/>` : ''}</g>`;
}
