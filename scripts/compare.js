import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer'
import sharp from 'sharp'
import process from 'node:process'

const review = process.argv.includes('--review')
const root = review ? 'coverage/review' : 'coverage/comparison'
const baseline = process.argv.includes('--baseline')
const live = process.argv.includes('--live')
const production = 'https://www.codasaludmental.es'
const local = process.argv.includes('--dev') ? 'http://localhost:7777' : 'http://localhost:4173'
const routePath = (match) => new URL(match[1]).pathname.replace(/\/$/, '') || '/'
for (const name of ['prod', 'local']) mkdirSync(join(root, name), { recursive: true })
const browser = await puppeteer.launch({ args: ['--disable-gpu', '--disable-lcd-text'] })
const results = []

async function capture(page, path, width, reference, isNew = false) {
  const host = reference ? production : local
  const folder = join(root, reference ? 'prod' : 'local')
  await page.setViewport({ width, height: 900, deviceScaleFactor: 1 })
  const response = await page.goto(host + path + (path === '/' ? '' : '/'), {
    waitUntil: 'domcontentloaded',
  })
  if (!response.ok() && response.status() !== 304)
    throw new Error(response.url() + ' ' + response.status())
  await page.waitForSelector('#app[data-v-app] main h1, #app[data-v-app] main h2')
  await page.addStyleTag({
    content:
      '*,*::after,*::before {animation:none!important;transition:none!important} iframe { visibility:hidden!important }',
  })
  await page.evaluate(async () => {
    const images = Array.from(document.images)
    const backgrounds = Array.from(
      document.querySelectorAll('.background-container'),
      (element) => {
        const image = new Image()
        image.src = getComputedStyle(element).backgroundImage.slice(5, -2)
        return image
      },
    )
    for (const img of images) img.loading = 'eager'
    await Promise.all([...images, ...backgrounds].map((img) => img.decode()))
    await document.fonts.ready
  })
  await new Promise((resolve) => setTimeout(resolve, 600))
  const info = await page.evaluate(() => ({
    title: document.title,
    text: document.body.innerText.replace(/\s+/g, ' ').trim(),
    links: Array.from(document.querySelectorAll('a'), (el) => el.getAttribute('href')),
    images: Array.from(document.images, (img) => img.alt),
    description: document.querySelector('meta[name=description]')?.content,
    fonts: [
      ...new Set(
        Array.from(document.fonts)
          .filter((font) => font.status === 'loaded')
          .map((font) => font.family + font.weight),
      ),
    ].sort(),
  }))
  const name = width + (path.replaceAll('/', '-') || 'home')
  writeFileSync(join(folder, name + '.json'), JSON.stringify(info, null, 2))
  const image = await page.screenshot({ path: join(folder, name + '.png'), fullPage: true })
  if (reference) return
  if (isNew) {
    results.push({ path, width, isNew: true, changed: [] })
    return
  }
  const before = JSON.parse(readFileSync(join(root, 'prod', name + '.json')))
  const changed = Object.keys(info).filter(
    (key) => JSON.stringify(info[key]) !== JSON.stringify(before[key]),
  )
  const a = await sharp(join(root, 'prod', name + '.png'))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const b = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let pixels = 0
  for (let i = 0; i < Math.max(a.data.length, b.data.length); i += 3) {
    if (
      a.data[i] !== b.data[i] ||
      a.data[i + 1] !== b.data[i + 1] ||
      a.data[i + 2] !== b.data[i + 2]
    )
      pixels++
  }
  results.push({ path, width, height: [a.info.height, b.info.height], pixels, changed })
  if (changed.length || pixels) console.log(results.at(-1))
}

try {
  const productionPaths =
    baseline || live
      ? [
          ...(await (await fetch(production + '/sitemap.xml')).text()).matchAll(
            /<loc>(.*?)<\/loc>/g,
          ),
        ].map(routePath)
      : JSON.parse(readFileSync(join(root, 'paths.json')))
  const paths = review
    ? [...(await (await fetch(local + '/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)]
        .map(routePath)
    : productionPaths
  if (!paths.length || !productionPaths.length) throw new Error('Empty sitemap')
  if (baseline || live) writeFileSync(join(root, 'paths.json'), JSON.stringify(productionPaths))
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage()
    page.on('pageerror', (err) => console.error(err.message))
    await page.setRequestInterception(true)
    page.on('request', (req) =>
      req.resourceType() === 'document' && req.frame() !== page.mainFrame()
        ? req.abort()
        : req.continue(),
    )
    for (const path of paths) {
      const isNew = !productionPaths.includes(path)
      if ((live || baseline) && !isNew) await capture(page, path, width, true)
      if (!baseline) await capture(page, path, width, false, isNew)
    }
    await page.close()
    console.log(width, paths.length)
  }
  if (!baseline) {
    writeFileSync(join(root, 'results.json'), JSON.stringify(results, null, 2))
    const report = readFileSync('scripts/comparison.html', 'utf8')
    writeFileSync(
      join(root, 'index.html'),
      report.replace('__RESULTS__', () => JSON.stringify(results).replaceAll('<', '\\u003c')),
    )
    if (!review && results.some((r) => r.pixels || r.changed.length)) process.exitCode = 1
  }
} finally {
  await browser.close()
}
