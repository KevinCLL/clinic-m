import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { readContent, validateContent } from './content.js'
import { responsiveImages } from './resize-images.js'

const remote = 'https://github.com/KevinCLL/clinic-m-cms-pruebas.git'
const checkout = resolve('coverage/cms-private')
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
mkdirSync('coverage', { recursive: true })
if (!existsSync(checkout)) {
  git('clone', '--branch', 'main', '--single-branch', remote, checkout)
}
if (
  git('-C', checkout, 'remote', 'get-url', 'origin') !== remote ||
  git('-C', checkout, 'branch', '--show-current') !== 'main' ||
  git('-C', checkout, 'status', '--porcelain')
) {
  throw new Error('Revisa el origen, la rama y los cambios pendientes en coverage/cms-private.')
}
git('-C', checkout, 'pull', '--ff-only', 'origin', 'main')
validateContent(readContent(checkout), checkout)

const root = mkdtempSync(resolve('coverage/cms-site-'))
const images = 'src/assets/images'
for (const path of ['index.html', 'src', 'public']) {
  cpSync(path, join(root, path), { recursive: true })
}
cpSync(join(checkout, 'content'), join(root, 'content'), { recursive: true })
for (const file of readdirSync(join(checkout, images), { withFileTypes: true })) {
  if (file.isFile() && /\.(jpg|jpeg|png|webp)$/.test(file.name)) {
    cpSync(join(checkout, images, file.name), join(root, images, file.name))
  }
}

const server = await createServer({
  root,
  cacheDir: join(root, 'node_modules/.vite'),
  configFile: false,
  envFile: false,
  plugins: [responsiveImages(), vue(), tailwindcss()],
  resolve: { alias: { '@': join(root, 'src') } },
  server: { host: 'localhost', port: 7778, strictPort: false },
})
await server.listen()
console.log('Vista del CMS', git('-C', checkout, 'rev-parse', '--short', 'HEAD'))
server.printUrls()
