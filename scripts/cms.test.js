import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'
import { build, createServer } from 'vite'
import { syncTeam } from './sync-team.mjs'
import { prepareImage, responsiveImages, usedImages } from './resize-images.js'

test('La compilación incluye las fotos en uso y omite los retratos retirados', () => {
  const used = usedImages({
    'paginas/inicio': { stages: [{ image: '/images/etapa.jpg' }] },
    'equipo/a': { image: '/images/activa.jpeg' },
    'equipo/b': { image: '/images/retirada.png', visible: false },
    'clinica/identidad': { logo: '/images/logo.png' },
  })
  for (const name of ['etapa.jpg', 'activa.jpeg', 'logo.png', 'ramas_fondo_derecha.png'])
    assert.ok(used.has('/images/' + name))
  assert.ok(!used.has('/images/retirada.png'))
})

function fixture(t) {
  mkdirSync('coverage', { recursive: true })
  const root = mkdtempSync(resolve('coverage/clinic-cms-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

test('El resumen de la especialidad sigue altas, bajas, cambios de nombre y visibilidad', (t) => {
  const root = fixture(t)
  for (const folder of ['equipo', 'especialidades', 'actividades'])
    mkdirSync(join(root, 'content', folder), { recursive: true })
  const service = join(root, 'content/especialidades/mindfulness.json')
  const person = join(root, 'content/equipo/demo.json')
  writeFileSync(service, JSON.stringify({ id: 'mindfulness', title: 'Mindfulness', order: 1 }))
  const read = () => JSON.parse(readFileSync(service, 'utf8'))
  syncTeam(root)
  const original = read()
  const save = (name, specialtyIds, visible = true) =>
    writeFileSync(person, JSON.stringify({ id: 'demo', name, specialtyIds, visible, order: 999 }))
  save('Nueva', [original.id])
  assert.equal(syncTeam(root), 2)
  assert.match(read().professionalSummary, /Nueva/)
  assert.equal(JSON.parse(readFileSync(person, 'utf8')).specialtySummary, original.title)
  assert.equal(syncTeam(root), 0)
  save('Cambio', [original.id], false)
  syncTeam(root)
  assert.match(read().professionalSummary, /Cambio \(oculto\)/)
  save('Cambio', [])
  syncTeam(root)
  assert.deepEqual(read(), original)
})

test('Los resúmenes distinguen originales, duplicados y altas sin id, incluso sin actividades', (t) => {
  const root = fixture(t)
  const entry = (file) => join(root, 'content', file + '.json')
  const read = (file) => JSON.parse(readFileSync(entry(file), 'utf8'))
  const save = (file, data) => writeFileSync(entry(file), JSON.stringify(data))
  assert.equal(syncTeam(root), 0)
  for (const dir of ['equipo', 'especialidades'])
    mkdirSync(join(root, 'content', dir), { recursive: true })
  save('especialidades/a', { id: 'a', title: 'Primera' })
  save('especialidades/a-1', { id: 'a', title: 'Segunda' })
  save('equipo/b', { id: 'b', name: 'Original', specialtyIds: ['a'] })
  save('equipo/b-1', { id: 'b', name: 'Copia', specialtyIds: ['a-1'] })
  save('equipo/c', { name: 'Nueva' })
  assert.equal(syncTeam(root), 5)
  assert.equal(read('especialidades/a').professionalSummary, 'Original')
  assert.equal(read('especialidades/a-1').professionalSummary, 'Copia')
  assert.equal(read('equipo/b-1').specialtySummary, 'Segunda')
  mkdirSync(join(root, 'content/actividades'))
  save('actividades/cine-1', { id: 'cine', badge: 'Cine', professionals: ['b-1', 'c'] })
  assert.equal(syncTeam(root), 2)
  assert.equal(read('equipo/b').activitySummary, 'Sin asignar')
  assert.equal(read('equipo/b-1').activitySummary, 'Cine')
  assert.equal(read('equipo/c').activitySummary, 'Cine')
  assert.equal(syncTeam(root), 0)
  save('actividades/cine-1', { professionals: ['eliminado'] })
  assert.throws(() => syncTeam(root), /Referencia inexistente.*eliminado/)
})

test('Los archivos aprobados mantienen sus versiones exactas', async () => {
  assert.deepEqual(await prepareImage('.', 'ramas_fondo_abajo.png'), {
    desktop: 'src/assets/images/ramas_fondo_abajo.png',
    mobile: 'src/assets/variants/ramas_fondo_abajo-mobile.png',
  })
})

test('La vista de desarrollo carga las variantes desde Vite', async (t) => {
  const root = fixture(t)
  mkdirSync(join(root, 'src/assets/images'), { recursive: true })
  mkdirSync(join(root, 'src/assets/variants'), { recursive: true })
  for (const path of ['images/ramas_fondo_abajo.png', 'variants/ramas_fondo_abajo-mobile.png']) {
    cpSync('src/assets/' + path, join(root, 'src/assets', path))
  }
  const server = await createServer({
    root,
    configFile: false,
    plugins: [responsiveImages()],
    cacheDir: join(root, '.vite'),
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  })
  try {
    const result = await server.transformRequest('virtual:clinic-images')
    assert.match(result.code, /variants\/ramas_fondo_abajo-mobile\.png/)
  } finally {
    await server.close()
  }
})

test('Vite sirve las dos versiones orientadas de una subida con nombre aleatorio', async (t) => {
  const root = fixture(t)
  const dir = join(root, 'src/assets/images')
  mkdirSync(dir, { recursive: true })
  const input = await sharp({
    create: { width: 1200, height: 600, channels: 3, background: 'orange' },
  })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer()
  writeFileSync(join(dir, 'abc123.jpeg'), input)
  writeFileSync(join(root, 'index.html'), '<script type="module" src="/main.js"></script>')
  writeFileSync(
    join(root, 'main.js'),
    "import images from 'virtual:clinic-images'; console.log(images)",
  )
  const { output } = await build({
    root,
    configFile: false,
    plugins: [responsiveImages()],
    logLevel: 'silent',
    build: { write: false, minify: false },
  })
  const images = output.filter((file) => file.type === 'asset' && file.fileName !== 'index.html')
  assert.equal(images.length, 2)
  const sizes = []
  for (const image of images) {
    const meta = await sharp(image.source).metadata()
    assert.equal(meta.format, 'webp')
    sizes.push([meta.width, meta.height])
  }
  assert.deepEqual(sizes.sort(), [
    [480, 960],
    [600, 1200],
  ])
})

for (const [width, height] of [
  [3200, 800],
  [720, 2880],
  [240, 160],
]) {
  test('Una foto nueva de ' + width + '×' + height + ' conserva el marco completo', async (t) => {
    const root = fixture(t)
    const dir = join(root, 'src/assets/images')
    mkdirSync(dir, { recursive: true })
    const name = 'inicio.jpg'
    const file = join(dir, name)
    const border = 40
    const buffer = await sharp({
      create: {
        width: width - 2 * border,
        height: height - 2 * border,
        channels: 3,
        background: 'white',
      },
    })
      .extend({ top: border, right: border, bottom: border, left: border, background: 'red' })
      .jpeg()
      .toBuffer()
    writeFileSync(file, buffer)
    const variants = await prepareImage(root, name)
    assert.ok(variants.fullFrame)
    assert.deepEqual(readFileSync(file), buffer)
    for (const [key, max] of [
      ['desktop', 2560],
      ['mobile', 960],
    ]) {
      const { data, info } = await sharp(readFileSync(join(root, variants[key])))
        .raw()
        .toBuffer({ resolveWithObject: true })
      assert.equal(Math.max(info.width, info.height), Math.min(max, Math.max(width, height)))
      assert.equal(info.width / info.height, width / height)
      assert.equal(info.width, variants[key + 'Width'])
      for (const y of [0, info.height - 1]) {
        for (const x of [0, info.width - 1]) {
          const index = (y * info.width + x) * info.channels
          assert.ok(data[index] > 220 && data[index + 1] < 30 && data[index + 2] < 30)
        }
      }
    }
  })
}
