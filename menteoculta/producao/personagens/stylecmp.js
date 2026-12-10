const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { davi, daviPost, DEFS } = require('./davi3.js');
const b64 = f => fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + b64('RobotoCondensed.ttf');
const A = '/tmp/claude-0/s/670300200518/scratchpad/ana/';
const sv = (o, vb, w, h) => `<svg width="${w}" height="${h}" viewBox="${vb}">${DEFS}<rect x="-1000" y="-1000" width="4000" height="4000" fill="url(#bgG)"/>${o.pose && o.pose.flat ? davi(o) : daviPost(o)}</svg>`;
const bg = `<defs><linearGradient id="bgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e3c4"/><stop offset="1" stop-color="#cfc6bb"/></linearGradient></defs>`;
const S = s => s.replace('<defs>', bg + '<defs>');
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font})}body{margin:0;background:#2a2622;font:700 26px RC;color:#fff}
.r{display:flex;gap:18px;padding:18px;align-items:flex-end}.c{text-align:center}</style></head><body><div class="r">
<div class="c"><img src="data:image/png;base64,${b64(A + 'c_face.png')}" height="620"><br>referência</div>
<div class="c">${S(sv({ expr: 'susto', pose: { flat: true, arms: [[-2, 0], [2, 0]] } }, '120 150 360 420', 520, 620))}<br>antes (vetor chapado)</div>
<div class="c">${S(sv({ expr: 'susto', pose: { arms: [[-2, 0], [2, 0]] } }, '120 150 360 420', 520, 620))}<br>com o estilo gráfico</div>
</div><div class="r">
<div class="c"><img src="data:image/png;base64,${b64(A + 'k30_crop.png')}" height="760"><br>referência</div>
<div class="c">${S(sv({ expr: 'triste', pose: { flat: true } }, '120 120 360 1440', 250, 760))}<br>antes</div>
<div class="c">${S(sv({ expr: 'triste' }, '120 120 360 1440', 250, 760))}<br>depois</div>
<div class="c"><img src="data:image/png;base64,${b64(A + 'p_tq.png')}" height="760"><br>referência</div>
<div class="c">${S(sv({ view: 'tq', expr: 'bravo', pose: { lean: 11, legs: [[-17, 0], [-4, 0]], arms: [[27, 57], [53, -33]], backArmFront: true } }, '40 120 560 1440', 300, 760))}<br>depois</div>
</div></body></html>`;
fs.writeFileSync('stylecmp.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1900, height: 1500 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'stylecmp.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'stylecmp.png', fullPage: true }); await b.close(); })();
