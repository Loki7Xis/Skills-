const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { davi, DEFS } = require('./davi3.js');
const b64 = f => fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + b64('RobotoCondensed.ttf');
const A = '/tmp/claude-0/s/670300200518/scratchpad/ana/';
const svg = (inner, w, h, vb) => `<svg width="${w}" height="${h}" viewBox="${vb}">${DEFS}${inner}</svg>`;
const vb = '60 120 520 1440';
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font});font-weight:100 900}
body{margin:0;background:#2a2622;font-family:RC;color:#fff}.r{display:flex;gap:18px;padding:18px;align-items:flex-end}.c{text-align:center;font-size:26px;font-weight:700}
.bg{background:linear-gradient(#d9d2c6,#bfb6a8)}</style></head><body><div class="r">
 <div class="c"><img src="data:image/png;base64,${b64(A + 'p_tq.png')}" height="760"><br>referência 3/4</div>
 <div class="c bg">${svg(davi({ view: 'tq', expr: 'bravo' }), 300, 760, vb)}<br>Davi 3/4</div>
 <div class="c"><img src="data:image/png;base64,${b64(A + 'p_side.png')}" height="760"><br>referência perfil</div>
 <div class="c bg">${svg(davi({ view: 'side', expr: 'susto' }), 300, 760, vb)}<br>Davi perfil</div>
 <div class="c bg">${svg(davi({ view: 'tq', outfit: 'moto', expr: 'focado' }), 300, 760, vb)}<br>moto 3/4</div>
 <div class="c bg">${svg(davi({ view: 'side', outfit: 'moto', expr: 'neutro' }), 300, 760, vb)}<br>moto perfil</div>
</div></body></html>`;
fs.writeFileSync('angles.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2000, height: 900 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'angles.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'angles.png', fullPage: true }); await b.close(); })();
