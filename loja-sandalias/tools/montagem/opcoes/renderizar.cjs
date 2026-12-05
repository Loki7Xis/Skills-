const { chromium } = require('playwright'); const fs = require('fs')
const OUT = __dirname + '/th/'; fs.mkdirSync(OUT, { recursive: true })
const col = { base: '#EFEBE3', tira: '#C49E64', metal: true, pedra: '' }
const variants = JSON.parse(process.argv[2])
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader'] }); const p = await b.newPage()
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('err', e.message))
  await p.goto('http://localhost:5179/thumbs.html'); await p.waitForFunction('window.ready')
  for (const [name, patch] of Object.entries(variants)) {
    const url = await p.evaluate(([pt, c]) => window.renderVariant(pt, c), [patch, { ...col, ...(patch._col || {}) }])
    fs.writeFileSync(OUT + name + '.png', Buffer.from(url.split(',')[1], 'base64'))
  }
  await b.close()
})()
