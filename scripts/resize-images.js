import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { argv } from 'node:process'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { plantImages } from '../src/assets/plantImages.js'
import { readContent } from './content.js'

// Only the exact files from the visually approved version may reuse their old variants.
const approved = JSON.parse(readFileSync(new URL('./approved-images.json', import.meta.url)))
const sourceDir = 'src/assets/images'
const outputDir = 'src/assets/generated'

export async function prepareImage(root, name) {
  const source = sourceDir + '/' + name
  const buffer = readFileSync(join(root, source))
  const hash = createHash('sha256').update(buffer).digest('hex')
  if (approved[name] === hash) {
    const mobile = 'src/assets/variants/' + name.replace(/\.[^.]+$/, '-mobile$&')
    return { desktop: source, mobile: existsSync(join(root, mobile)) ? mobile : source }
  }

  const metadata = await sharp(buffer).metadata()
  if (metadata.pages > 1) throw new Error('Usa una imagen estática para ' + name)
  mkdirSync(join(root, outputDir), { recursive: true })
  async function variant(size) {
    const file = outputDir + '/' + hash + '-' + size + '.webp'
    const { width } = await sharp(buffer)
      .rotate()
      .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90, smartSubsample: true, lossless: metadata.hasAlpha })
      .toFile(join(root, file))
    return { file, width }
  }

  const desktop = await variant(2560)
  const mobile = Math.max(metadata.width, metadata.height) > 960 ? await variant(960) : desktop
  return {
    desktop: desktop.file,
    mobile: mobile.file,
    desktopWidth: desktop.width,
    mobileWidth: mobile.width,
    fullFrame: true,
  }
}

// The media library can contain retired portraits and uploads still awaiting assignment.
export function usedImages(content) {
  const paths = new Set(Object.values(plantImages))
  function collect(value) {
    if (typeof value === 'string' && value.startsWith('/images/')) paths.add(value)
    if (value && typeof value === 'object' && value.visible !== false)
      Object.values(value).forEach(collect)
  }
  collect(content)
  return paths
}

async function prepareImages(root, used) {
  const images = {}
  for (const name of readdirSync(join(root, sourceDir))) {
    if (used && !used.has('/images/' + name)) continue
    if (/\.(png|jpe?g|webp)$/i.test(name)) images[name] = await prepareImage(root, name)
  }
  return images
}

// Import only the final files into Vite. Uploaded originals remain outside the bundle.
export function responsiveImages() {
  const id = 'virtual:clinic-images'
  let root, production
  return {
    name: 'clinic-images',
    configResolved(config) {
      root = config.root
      production = config.command === 'build'
    },
    resolveId(source) {
      if (source === id) return '\0' + id
    },
    handleHotUpdate({ file, server }) {
      if (resolve(dirname(file)) === resolve(root, sourceDir)) {
        const module = server.moduleGraph.getModuleById('\0' + id)
        if (module) return [module]
      }
    },
    async load(source) {
      if (source !== '\0' + id) return
      const used = production && existsSync(join(root, 'content')) ? usedImages(readContent(root)) : null
      const images = await prepareImages(root, used)
      const imports = new Map()
      function asset(file) {
        if (!imports.has(file)) imports.set(file, 'image' + imports.size)
        return imports.get(file)
      }
      const fields = Object.entries(images).map(
        ([name, { desktop, mobile, ...props }]) =>
          JSON.stringify(name) +
          ': { desktop: ' +
          asset(desktop) +
          ', mobile: ' +
          asset(mobile) +
          ', ...' +
          JSON.stringify(props) +
          ' }',
      )
      return [
        ...Array.from(imports, ([file, key]) => {
          const query = file.startsWith(outputDir + '/') ? '?no-inline' : ''
          return 'import ' + key + ' from ' + JSON.stringify('/' + file + query)
        }),
        'export default {' + fields.join(',\n') + '}',
      ].join('\n')
    },
  }
}

if (argv[1] && import.meta.url === pathToFileURL(argv[1]).href) {
  const images = await prepareImages('.')
  console.log('Imágenes preparadas', Object.keys(images).length)
}
