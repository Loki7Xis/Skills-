// Sobreposição genérica: node fit.js <view> <ref.png> <mapping JSON> <pose JSON> <expr> <saida.png>
// mapping: { "top":[x,y], "hem":[x,y] } em px do recorte = centro do topo e da barra da camiseta
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { davi, DEFS } = require('./davi3.js');
const [view, refP, mapJ, poseJ, expr, out] = process.argv.slice(2);
const M = JSON.parse(mapJ), pose = JSON.parse(poseJ);
const b64 = f => fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + b64('RobotoCondensed.ttf');
const { execSync } = require('child_process');
const [W, H] = execSync(`python3 -I -c "from PIL import Image;print(*Image.open('${refP}').size)"`).toString().trim().split(' ').map(Number);
// escala: comprimento topo->barra (px) = 400 u ; inclinação vem da pose (lean)
const Lpx = Math.hypot(M.hem[0] - M.top[0], M.hem[1] - M.top[1]), s = 400 / Lpx;
const Hu = [300, 851];
const vb = `${Hu[0] - M.hem[0] * s} ${Hu[1] - M.hem[1] * s} ${W * s} ${H * s}`;
const g = davi({ view, expr, pose });
const svg = `<svg width="${W}" height="${H}" viewBox="${vb}" style="position:absolute;left:0;top:0">${DEFS}${g}</svg>`;
const ref = 'data:image/png;base64,' + b64(refP);
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font})}body{margin:0;background:#222;display:flex;gap:20px}
.b{position:relative;width:${W}px;height:${H}px}.o svg{opacity:.55}</style></head><body>
<div class="b"><img src="${ref}"></div><div class="b o"><img src="${ref}">${svg}</div><div class="b" style="background:#d8cfc2">${svg}</div></body></html>`;
fs.writeFileSync('fit.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W * 3 + 40, height: H } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'fit.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out }); await b.close(); })();
