const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
delete require.cache[require.resolve('./davi2.js')];
const { davi, DEFS } = require('./davi2.js');
const b64 = f => fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + b64('RobotoCondensed.ttf');
const ref = 'data:image/png;base64,' + b64('/tmp/claude-0/s/670300200518/scratchpad/ana/k30_crop.png');
// px do recorte -> unidades do boneco: u = 451 + (y-530)*.851 ; x: centro do tronco 161.5px -> 300u
const vb = `${300 - 161.5 * .851} ${451 - 530 * .851} ${520 * .851} ${1770 * .851}`;
const svg = `<svg width="520" height="1770" viewBox="${vb}" style="position:absolute;left:0;top:0">${DEFS}${davi({ expr: 'triste', pose: { arms: [[-150, -10], [2, 0]] } })}</svg>`;
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font})}body{margin:0;background:#222;display:flex;gap:20px}
.b{position:relative;width:520px;height:1770px}.o svg{opacity:.55}</style></head><body>
<div class="b"><img src="${ref}"></div><div class="b o"><img src="${ref}">${svg}</div><div class="b" style="background:#d8cfc2">${svg}</div></body></html>`;
fs.writeFileSync('overlay.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1770 } });
  await p.goto('file://' + path.join(__dirname, 'overlay.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'overlay.png' }); await b.close(); })();
