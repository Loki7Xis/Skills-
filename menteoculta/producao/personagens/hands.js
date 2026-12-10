const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { hand, closeHand, davi, DEFS } = require('./davi3.js');
const b64 = f => fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + b64('RobotoCondensed.ttf');
const A = '/tmp/claude-0/s/670300200518/scratchpad/ana/hands/';
const { execSync } = require('child_process');
// recorte da referência -> base64
function crop(f, box, o) { execSync(`python3 -I -c "from PIL import Image;Image.open('${A + f}').crop((${box})).save('${o}')"`); return 'data:image/png;base64,' + b64(o); }
const arm = (deg, type, scale = 1) => `<svg width="240" height="240" viewBox="-130 -130 260 260">${DEFS}
  <g transform="rotate(${deg}) translate(0,-60)"><rect x="-29" y="-110" width="58" height="110" fill="#B8713F" stroke="#8E5229" stroke-width="2.6"/>${hand(0, 0, 0, 1, type)}</g></svg>`;
const pairs = [
  ['apontando', crop('a1.2.png', '400,780,640,960', '/tmp/h1.png'), arm(90, 'aponta')],
  ['punho', crop('a27.9.png', '380,1080,560,1230', '/tmp/h2.png'), arm(90, 'punho')],
  ['palma reta', crop('b48.4.png', '400,730,620,900', '/tmp/h3.png'), arm(-125, 'palma')],
  ['palma aberta', crop('b26.8.png', '40,1100,270,1310', '/tmp/h4.png'), arm(40, 'aberta')],
  ['segurando', crop('b42.0.png', '250,1170,470,1340', '/tmp/h5.png'), arm(0, 'segura') .replace('</g></svg>', '<rect x="-90" y="52" width="180" height="22" fill="#b9bcc2" stroke="#7d8088" stroke-width="2.6"/></g></svg>').replace('<rect x="-90"', '<rect x="-90"')],
  ['repouso', crop('b46.0.png', '200,1640,420,1920', '/tmp/h6.png'), arm(0, 'luva')],
];
const closeRef = crop('b33.3.png', '330,550,1080,950', '/tmp/h7.png');
const closeMine = `<svg width="560" height="300" viewBox="-420 -60 840 450">${DEFS}${closeHand(60, 60, .85, 90)}</svg>`;
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font});font-weight:100 900}
body{margin:0;background:#2a2622;font-family:RC;color:#fff;width:1900px}.g{display:flex;flex-wrap:wrap;gap:18px;padding:18px}.p{background:#3a3530;padding:10px;text-align:center;font-size:24px;font-weight:700}
.p img{height:240px}.bg{display:inline-block;background:#d8cfc2;vertical-align:top}</style></head><body><div class="g">
${pairs.map(([t, r, m]) => `<div class="p">${t}<br><img src="${r}"> <span class="bg">${m}</span></div>`).join('')}
<div class="p">close<br><img src="${closeRef}" style="height:300px"> <span class="bg">${closeMine}</span></div></div></body></html>`;
fs.writeFileSync('hands.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1900, height: 900 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'hands.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'hands.png', fullPage: true }); await b.close(); })();
