// uso: node render.js fotos 0.5,3,6 saida_prefixo   |   node render.js video saida.mp4 [audio.wav]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => { const f = path.join(__dirname, '..', decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(+process.env.PORT || 8791);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8791) + '/estilo/' + (process.env.PAGE || 'index.html')); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const [modo, a, au] = process.argv.slice(2);
  if (modo === 'fotos') { for (const t of a.split(',').map(Number)) { await p.evaluate(t => window.renderFrame(t), t); await p.screenshot({ path: `${au}_${t}.jpg`, type: 'jpeg', quality: 90 }); } }
  else {
    const FPS = 30, N = Math.round((+process.env.DUR || 10) * FPS);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...(au ? ['-i', au] : []), '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', ...(au ? ['-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-movflags', '+faststart', a], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = Math.round((+process.env.START || 0) * FPS); i < N; i++) { await p.evaluate(t => window.renderFrame(t), i / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) console.log(`quadro ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
})();
