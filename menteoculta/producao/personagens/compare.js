const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { davi, headSVG, DEFS } = require('./davi2.js');
const b64 = f => fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + b64('RobotoCondensed.ttf');
const A = '/tmp/claude-0/s/670300200518/scratchpad/ana/';
const svg = (inner, w, h, vb) => `<svg width="${w}" height="${h}" viewBox="${vb}">${DEFS}${inner}</svg>`;
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font});font-weight:100 900}
body{margin:0;background:#2a2622;font-family:RC;color:#fff}.r{display:flex;gap:24px;padding:24px;align-items:flex-end}.c{text-align:center;font-size:28px;font-weight:700}
.bg{background:linear-gradient(#d9d2c6,#bfb6a8)}</style></head><body>
<div class="r">
 <div class="c"><img src="data:image/png;base64,${b64(A + 'c_body.png')}" height="900"><br>referência</div>
 <div class="c bg">${svg(davi({ expr: 'fechado', pose: { arms: [[-6, 0], [150, 20]] } }), 470, 900, '60 110 480 1420')}<br>Davi v2</div>
 <div class="c"><img src="data:image/png;base64,${b64(A + 'r_kitchen.png')}" height="900"><br>referência</div>
 <div class="c bg">${svg(davi({ expr: 'neutro' }), 470, 900, '60 380 480 1150')}<br>Davi v2</div>
</div>
<div class="r">
 <div class="c"><img src="data:image/png;base64,${b64(A + 'k30_crop.png')}" height="560"><br>referência</div>
 <div class="c bg">${svg(davi({ expr: 'triste', pose: { arms: [[-2, 0], [2, 0]] } }), 300, 560, '60 120 480 1440')}<br>Davi v2</div>
 <div class="c bg">${svg(davi({ view: 'tq', expr: 'neutro' }), 300, 560, '60 120 480 1440')}<br>3/4</div>
 <div class="c bg">${svg(davi({ view: 'side', expr: 'neutro' }), 300, 560, '60 120 480 1440')}<br>perfil</div>
 <div class="c bg">${svg(davi({ outfit: 'moto', expr: 'focado' }), 300, 560, '60 120 480 1440')}<br>motoboy</div>
</div></body></html>`;
fs.writeFileSync('compare.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2200, height: 1000 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'compare.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'compare.png', fullPage: true }); await b.close(); })();
