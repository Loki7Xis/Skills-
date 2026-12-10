const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { davi, DEFS } = require('./davi3.js');
const font = 'data:font/ttf;base64,' + fs.readFileSync('RobotoCondensed.ttf').toString('base64');
const fig = (o, t) => `<div style="text-align:center;font:700 26px RC;color:#fff"><svg width="520" height="700" viewBox="-380 120 1360 1830" style="background:#d8cfc2">${DEFS}${davi(o)}</svg><br>${t}</div>`;
const html = `<html><head><meta charset="utf-8"><style>@font-face{font-family:RC;src:url(${font})}</style></head><body style="margin:0;background:#2a2622;display:flex;gap:16px;padding:16px">
${fig({ expr: 'focado', pose: { arms: [[-4, 0], [86, 4]], hands: ['luva', 'aponta'] } }, 'apontando')}
${fig({ expr: 'bravo', pose: { arms: [[-150, -30], [40, 120]], hands: ['punho', 'punho'] } }, 'punhos')}
${fig({ expr: 'neutro', pose: { arms: [[-4, 0], [60, 60]], hands: ['luva', 'palma'] } }, 'palma reta')}
${fig({ expr: 'susto', pose: { arms: [[-45, 0], [45, 0]], hands: ['aberta', 'aberta'] } }, 'mãos abertas')}
${fig({ view: 'side', expr: 'neutro', pose: { arms: [[30, 50], [30, 50]], hands: ['segura', 'segura'] } }, 'segurando')}
</body></html>`;
fs.writeFileSync('handsdemo.html', html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2760, height: 780 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'handsdemo.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'handsdemo.png' }); await b.close(); })();
