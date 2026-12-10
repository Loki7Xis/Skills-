// node export_pose.js <saida.png> '<json opções davi>' '<viewBox>' <largura px>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { davi, DEFS } = require('./davi3.js');
const [out, oj, vb, wpx] = process.argv.slice(2);
const o = JSON.parse(oj); const [x, y, w, h] = vb.split(' ').map(Number); const W = +wpx, H = Math.round(W * h / w);
const font = 'data:font/ttf;base64,' + fs.readFileSync(path.join(__dirname, 'RobotoCondensed.ttf')).toString('base64');
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font})}html,body{margin:0;background:transparent}</style></head><body>
<svg width="${W}" height="${H}" viewBox="${vb}">${DEFS}${davi(o)}</svg></body></html>`;
fs.writeFileSync('/tmp/exp.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto('file:///tmp/exp.html'); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out, omitBackground: true }); await b.close(); console.log(W, H); })();
