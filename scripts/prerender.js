import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { preview } from 'vite'
import puppeteer from 'puppeteer'
import { readContent, validateContent } from './content.js'
import { redirects, canonicalUrl } from '../src/data/model.js'

const { pages } = validateContent(readContent())
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
  browser = await puppeteer.launch()
  const renders = new Map()
  for (const [route, seo] of Object.entries(pages)) {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setRequestInterception(true)
    page.on('request', (request) =>
      request.url().startsWith(origin + '/') ? request.continue() : request.abort(),
    )
    await page.goto(origin + route, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('#app[data-v-app] main :is(h1,h2)', { timeout: 10000 })
    await page.waitForSelector('link[rel=canonical]', { timeout: 10000 })
    const canonical = await page.$eval('link[rel=canonical]', (link) => link.href)
    if (canonical !== canonicalUrl(route) || (await page.title()) !== seo.title || errors.length) {
      throw new Error('Error en ' + route + ' ' + errors.join(', '))
    }
    renders.set(route, await page.content())
    await page.close()
  }
  for (const [route, html] of renders) {
    const dir = join('dist', route)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html)
  }
  for (const [path, target] of Object.entries(redirects)) {
    const dir = join('dist', path)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'),
      `<!doctype html><html lang="es"><meta charset="utf-8"><title>CODA</title><meta http-equiv="refresh" content="0;url=${target}"><a href="${target}">Ver especialidades</a></html>`)
  }
  console.log(renders.size, 'páginas generadas')
} finally {
  await browser?.close()
  server.httpServer.close()
}
