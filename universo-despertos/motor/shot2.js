const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(8768);
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('http://localhost:8768/' + process.argv[2]); await p.waitForFunction('window.ready', null, { timeout: 90000 });
  for (const t of process.argv[4].split(',').map(Number)) { await p.evaluate(t => window.renderFrame(t), t); await p.screenshot({ path: `${process.argv[3]}_${t}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close(); srv.close(); })();
