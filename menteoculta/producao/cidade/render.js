// uso: node render.js frames <t1,t2,...> <dir>   |   node render.js video <saida.mp4> <trilha.wav>
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png', '.mjs': 'text/javascript' };
const srv = http.createServer((q, s) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(8766);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('http://localhost:8766/' + (process.env.PAGE || 'index.html')); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  const [mode, a1, a2] = process.argv.slice(2);
  if (mode === 'frames') {
    fs.mkdirSync(a2, { recursive: true });
    for (const t of a1.split(',').map(Number)) { await p.evaluate(t => window.renderFrame(t), t); await p.screenshot({ path: `${a2}/f_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 85 }); }
  } else {
    const FPS = 30, N = Math.round((+process.env.DUR || 20) * FPS);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...(a2 ? ['-i', a2] : []), '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', ...(a2 ? ['-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-movflags', '+faststart', a1], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    const N0 = Math.round((+process.env.START || 0) * FPS);
    for (let n = N0; n < N; n++) {
      await p.evaluate(t => window.renderFrame(t), n / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 94 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (n % 60 === 0) console.log(`frame ${n}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
})();
