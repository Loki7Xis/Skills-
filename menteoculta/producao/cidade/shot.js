const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(8767);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.VW||1800), height: +(process.env.VH||1000) } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8767/' + process.argv[2]); await p.waitForFunction('window.ready'); await p.waitForTimeout(300);
  await p.screenshot({ path: process.argv[3], fullPage: true }); await b.close(); srv.close(); })();
