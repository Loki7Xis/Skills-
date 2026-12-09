// Varre a parte inteira (padrão 6 quadros/s) e lista toda colisão personagem × objeto. Uso: PART=90 node scripts/collide_check.mjs [fps]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }); const p = await b.newPage({ viewport: { width: 270, height: 480 } });
await p.goto(`http://localhost:${srv.address().port}/index.html?s=0.25&p=${process.env.PART || 90}`); await p.waitForFunction('window.READY===true', null, { timeout: 120000 });
const total = await p.evaluate('window.TOTAL'), fps = +(process.argv[2] || 6); let bad = 0; const seen = new Map();
for (let t = 0; t < total; t += 1 / fps) { const r = await p.evaluate(t => { window.renderAt(t); return window.COLLIDE(); }, t); r.forEach(x => { const k = x.replace(/\(pen.*$/, ''); if (!seen.has(k)) { seen.set(k, t); console.log(`t=${t.toFixed(2)}  ${x}`); } bad++; }); }
console.log(bad ? `COLISÕES: ${bad} ocorrências, ${seen.size} tipos` : 'SEM COLISÕES');
await b.close(); srv.close();
