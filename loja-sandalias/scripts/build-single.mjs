// Gera um único arquivo HTML autônomo (JS, CSS, fotos e logo embutidos)
// para enviar à cliente: abre com dois cliques, sem servidor e sem internet
// (as fontes do Google carregam se houver conexão; sem ela, usa Georgia).
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const root = new URL('..', import.meta.url).pathname
execSync('npx vite build', { cwd: root, stdio: 'inherit', env: { ...process.env, SINGLE: '1' } })

const out = join(root, 'dist-single')
const assets = join(out, 'assets')
const files = readdirSync(assets)
const js = files.filter((f) => f.endsWith('.js'))
const css = files.filter((f) => f.endsWith('.css'))
if (js.length !== 1) throw new Error(`Esperado 1 arquivo JS, encontrado ${js.length}`)

const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4' }
const dataUri = (rel) => {
  const p = join(root, 'public', rel)
  if (!existsSync(p)) throw new Error(`Imagem não encontrada: ${rel}`)
  return `data:${mime[extname(p)]};base64,${readFileSync(p).toString('base64')}`
}

// cada imagem é embutida UMA vez num mapa global; o código passa a referenciá-la pelo mapa
let code = readFileSync(join(assets, js[0]), 'utf8')
const seen = new Set()
code = code.replace(/(["'`])((?:img|video)\/[a-z0-9\-/]+\.(?:jpg|jpeg|png|webp|mp4))\1/g, (_, _q, path) => {
  seen.add(path)
  return `window.__IMG[${JSON.stringify(path)}]`
})
const leftover = code.replace(/window\.__IMG\["[^"]+"\]/g, "").match(/(?:img|video)\/[a-z0-9\-/]+\.(?:jpg|jpeg|png|webp|mp4)/g)
if (leftover) throw new Error(`Caminhos de imagem não convertidos: ${[...new Set(leftover)].join(', ')}`)
const imgMap = `window.__IMG=${JSON.stringify(Object.fromEntries([...seen].map((p) => [p, dataUri(p)])))};`
code = code.replace(/<\/script/gi, '<\\/script')
const styles = css.map((f) => readFileSync(join(assets, f), 'utf8')).join('\n')

let html = readFileSync(join(out, 'index.html'), 'utf8')
// funções na substituição: evitam que sequências $& / $' do código sejam interpretadas
html = html
  .replace(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>\s*/g, '')
  .replace(/<link rel="stylesheet"[^>]*href="\.\/assets\/[^"]+"[^>]*>\s*/g, '')
  .replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" type="image/png" href="${dataUri('favicon.png')}" />`)
  .replace(/<link rel="apple-touch-icon"[^>]*>\s*/, '')
  // arquivo único = demonstração: sem config.js (o modo banco usa o site publicado)
  .replace(/<script src="\.\/config\.js"><\/script>\s*/, '')
  .replace('</head>', () => `<style>${styles}</style>\n  </head>`)
  .replace('</body>', () => `<script>${imgMap}</script>\n<script type="module">${code}</script>\n  </body>`)

const dest = join(root, 'Ande-Firme-Demonstracao.html')
writeFileSync(dest, html)
const mb = (statSync(dest).size / 1024 / 1024).toFixed(1)
console.log(`\n✓ ${dest} (${mb} MB, ${seen.size} imagens embutidas)`)
