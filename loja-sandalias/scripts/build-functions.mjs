// Empacota as Edge Functions (supabase/functions-src → supabase/functions/<nome>/index.js).
// 1. gera os dados mínimos de preço a partir do catálogo da loja;
// 2. confere que o cálculo do servidor dá o mesmo resultado da loja em todas as combinações;
// 3. empacota cada função num arquivo único.
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
const root = new URL('..', import.meta.url).pathname
const src = `${root}supabase/functions-src`
const tmp = `${root}node_modules/.cache/fn`
mkdirSync(tmp, { recursive: true })

await build({ entryPoints: [`${src}/gen-data.ts`], outfile: `${tmp}/gen.mjs`, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' })
const { data, checks, ship } = JSON.parse(execFileSync('node', [`${tmp}/gen.mjs`], { encoding: 'utf8' }))
writeFileSync(`${src}/data.generated.json`, JSON.stringify(data))

await build({ entryPoints: [`${src}/pricing-server.ts`], outfile: `${tmp}/ps.mjs`, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' })
const ps = await import(`${tmp}/ps.mjs?${Date.now()}`)
let bad = 0
for (const c of checks) if (ps.priceOf(c.cfg, ps.BASE.models, ps.BASE.cabedais) !== c.price) bad++
for (const s of ship) if (ps.shippingFor(s.v, s.cep) !== s.s) bad++
if (bad) throw new Error(`Preço do servidor diverge da loja em ${bad} casos`)
console.log(`✓ preços conferidos: ${checks.length} combinações e ${ship.length} fretes iguais aos da loja`)

// Pix: confere o gerador com o exemplo oficial do manual do BR Code (Banco Central)
await build({ entryPoints: [`${root}src/lib/pix.ts`], outfile: `${tmp}/pix.mjs`, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' })
const pix = await import(`${tmp}/pix.mjs?${Date.now()}`)
const bcb = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D'
if (pix.crc16(bcb.slice(0, -4)) !== bcb.slice(-4)) throw new Error('CRC do Pix diverge do exemplo do Banco Central')
console.log('✓ Pix conferido com o exemplo do Banco Central')

for (const name of ['criar-pagamento', 'webhook-mercadopago', 'pix-pedido', 'aviso-pedido']) {
  mkdirSync(`${root}supabase/functions/${name}`, { recursive: true })
  await build({
    entryPoints: [`${src}/${name}.ts`],
    outfile: `${root}supabase/functions/${name}/index.js`,
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    minify: true,
    legalComments: 'none',
    banner: { js: '// Gerado por scripts/build-functions.mjs (edite supabase/functions-src/)' },
  })
  console.log('✓', name)
}
rmSync(tmp, { recursive: true, force: true })
