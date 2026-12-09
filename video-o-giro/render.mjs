// Uso: node render.mjs preview 1.0 5.2 ...   -> build/preview/f_<t>.jpg
//      node render.mjs video [fps] [start] [end] [out]  -> quadros JPEG para o ffmpeg (stdout do ffmpeg = mp4 sem áudio)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;
const [mode, ...args] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const RS = parseFloat(process.env.RS || '1');
const page = await browser.newPage({ viewport: { width: Math.round(1080 * RS), height: Math.round(1920 * RS) }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/index.html?s=${RS}&p=${process.env.PART || 1}`);
await page.waitForFunction('window.READY === true', null, { timeout: 120000 });
if (process.env.PROBE) await page.evaluate('window.PROBE = true');
if (process.env.NOFX) await page.evaluate('window.NOPANEL = window.NOSTRIP = true');
if (process.env.NOSPIN2) await page.evaluate('window.NOSPIN2 = true');
const total = await page.evaluate('window.TOTAL');
if (mode === 'preview') {
  fs.mkdirSync(path.join(ROOT, (process.env.PREV || 'build/preview')), { recursive: true });
  for (const a of args) { const t = parseFloat(a); const t0 = Date.now();
    await page.evaluate(t => window.renderAt(t), t);
    await page.screenshot({ path: path.join(ROOT, `${process.env.PREV || 'build/preview'}/f_${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 88 });
    console.log(`t=${t} ${Date.now() - t0}ms`); }
} else {
  const fps = +(args[0] || 30), start = +(args[1] || 0), end = Math.min(+(args[2] || total), total), out = args[3] || path.join(ROOT, 'build/video.mp4');
  const n0 = Math.round(start * fps), n1 = Math.round(end * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-g', '30', '-pix_fmt', 'yuv420p', '-movflags', 'frag_keyframe+empty_moov', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const tStart = Date.now();
  for (let n = n0; n < n1; n++) {
    // recarrega a página a cada 250 quadros: o Chromium acumula memória de GPU e cai em renders longos
    if (n > n0 && (n - n0) % 250 === 0) { await page.reload(); await page.waitForFunction('window.READY === true', null, { timeout: 120000 }); }
    await page.evaluate(t => window.renderAt(t), n / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((n - n0) % 30 === 0) { const el = (Date.now() - tStart) / 1000, done = n - n0 + 1; console.log(`frame ${n}/${n1} ${(el / done).toFixed(2)}s/f ETA ${((n1 - n) * el / done / 60).toFixed(1)}min`); }
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close(); server.close();
