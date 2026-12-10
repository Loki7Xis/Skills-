const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { daviPost: davi, headSVG: head, DEFS } = require('./davi3.js');
const font = 'data:font/ttf;base64,' + fs.readFileSync(path.join(__dirname, 'RobotoCondensed.ttf')).toString('base64');
const views = [['front', 'frente'], ['tq', '3/4'], ['side', 'perfil']];
const fig = (svg, w, h, vb, label) => `<div class="cell" style="width:${w}px"><svg width="${w}" height="${h}" viewBox="${vb}">${DEFS}${svg}</svg><div class="lb">${label}</div></div>`;
let row1 = views.map(([v, l]) => fig(davi({ view: v, outfit: 'casa', expr: 'neutro' }), 330, 820, '40 110 520 1420', l)).join('');
let row2 = views.map(([v, l], i) => fig(davi({ view: v, outfit: 'moto', expr: ['focado', 'feliz', 'neutro'][i], pose: i === 0 ? { arms: [[-2, 0], [55, 75]] } : {} }), 330, 820, '40 110 520 1420', l)).join('');
const exprs = [['neutro', 'neutro'], ['susto', 'susto'], ['feliz', 'feliz'], ['triste', 'triste'], ['bravo', 'bravo'], ['focado', 'focado'], ['fechado', 'bocejo'], ['mastigando', 'mastigando']];
let row3 = exprs.map(([e, l]) => fig(head(300, 310, 129, e, 'front'), 240, 240, '140 140 320 320', l)).join('');
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font});font-weight:100 900}
body{margin:0;background:linear-gradient(#e9dcc6,#d8c4a4);font-family:RC;width:2000px}
h1{margin:30px 40px 0;font-size:56px;font-weight:800;color:#2a2018}h2{margin:10px 40px;font-size:34px;font-weight:700;color:#6b5036}
.row{display:flex;gap:10px;padding:0 40px;align-items:flex-end;flex-wrap:wrap}.cell{text-align:center}.lb{font-size:30px;font-weight:700;color:#3b2c1f;margin-top:-6px}
.grp{display:inline-block;vertical-align:top;margin-right:30px}</style></head><body>
<h1>DAVI — marionete 2D · @menteoculta</h1>
<div class="grp"><h2>Em casa (camiseta + short)</h2><div class="row">${row1}</div></div><div class="grp"><h2>Motoboy (jaqueta + calça + tênis)</h2><div class="row">${row2}</div></div>
<h2>Expressões</h2><div class="row">${row3}</div><div style="height:30px"></div></body></html>`;
fs.writeFileSync('sheet.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2100, height: 1200 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'sheet.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'prancha_davi.png', fullPage: true }); await b.close(); })();
