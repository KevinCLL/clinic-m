import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { preview } from 'vite'
import puppeteer from 'puppeteer'
import { readContent, validateContent } from './content.js'
import { redirects, canonicalUrl } from '../src/data/model.js'

const { pages, services } = validateContent(readContent())
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
async function localPage() {
  const page = await browser.newPage()
  await page.setRequestInterception(true)
  page.on('request', (request) =>
    request.url().startsWith(origin + '/') ? request.continue() : request.abort(),
  )
  return page
}

try {
  browser = await puppeteer.launch()
  const renders = new Map()
  for (const [route, seo] of Object.entries(pages)) {
    const page = await localPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(origin + route, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('#app[data-v-app] main h1', { timeout: 10000 })
    await page.waitForSelector('link[rel=canonical]', { timeout: 10000 })
    const canonical = await page.$eval('link[rel=canonical]', (link) => link.href)
    if (await page.$$eval('main h1', (headings) => headings.length !== 1))
      errors.push('Se esperaba un único título principal')
    const links = await page.$$eval('a[href]', (anchors) => anchors.map((a) => a.href))
    for (const link of links) {
      const url = new URL(link, origin)
      const path = url.pathname.replace(/\/$/, '') || '/'
      if (url.origin === origin && !Object.hasOwn(pages, path) && !Object.hasOwn(redirects, path))
        errors.push('Enlace sin destino ' + path)
    }
    const images = await page.$$eval('img', (items) =>
      items.flatMap((image) => [image.src, image.currentSrc]).filter(Boolean),
    )
    images.push(await page.$eval('link[rel=icon]', (icon) => icon.href))
    for (const src of new Set(images)) {
      const url = new URL(src, origin)
      if (url.origin === origin && !existsSync(join('dist', decodeURIComponent(url.pathname))))
        errors.push('Imagen ausente ' + url.pathname)
    }
    if (canonical !== canonicalUrl(route) || (await page.title()) !== seo.title || errors.length) {
      throw new Error('Error en ' + route + ' ' + errors.join(', '))
    }
    renders.set(route, await page.content())
    await page.close()
  }
  if (services.length > 1) {
    // A detail-to-detail navigation must paint the new page at its top, even
    // when the previous page was scrolled down to "Otras especialidades".
    const page = await localPage()
    for (const width of [390, 1440]) {
      await page.setViewport({ width, height: 800 })
      await page.goto(origin + services[0].link, { waitUntil: 'domcontentloaded' })
      await page.waitForSelector('main .specialty-button')
      const position = await page.evaluate(async (path) => {
        const link = document.querySelector('main a[href="' + path + '"]')
        link.scrollIntoView({ block: 'center', behavior: 'instant' })
        await new Promise(requestAnimationFrame)
        link.click()
        await new Promise(requestAnimationFrame)
        return { path: location.pathname, y: window.scrollY }
      }, services[1].link)
      if (position.path !== services[1].link || position.y !== 0)
        throw new Error('Navegación incorrecta entre especialidades a ' + width + ' px')
    }
    await page.close()
  }
  for (const [route, html] of renders) {
    const dir = join('dist', route)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html)
  }
  for (const [path, target] of Object.entries(redirects)) {
    if (Object.hasOwn(pages, path)) continue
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
