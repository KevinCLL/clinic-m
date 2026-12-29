import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { createCatalog, canonicalUrl } from '../src/data/model.js'

const config = load(readFileSync('.pages.yml', 'utf8'))
function contentSections(items) {
  return items.flatMap((item) => (item.type === 'group' ? contentSections(item.items) : [item]))
}
const definitions = contentSections(config.content)

function definitionFor(file) {
  return definitions.find((entry) => entry.type === 'file'
    ? entry.path === 'content/' + file + '.json'
    : entry.path === 'content/' + file.split('/')[0])
}

// Show the editor the same section and field labels that appear in Pages CMS.
function describeContentError(first) {
  const match = /^([\w-]+\/[\w-]+)((?:\.[\w-]+(?:\[\d+\])?)*) (.+)$/.exec(first)
  if (!match) return
  const [, file, path, reason] = match
  const section = definitionFor(file)
  if (!section) return
  const labels = [section.label]
  if (section.type === 'collection') labels.push(file.split('/')[1])
  let fields = section.fields
  for (const [, name, row] of path.matchAll(/\.([\w-]+)(?:\[(\d+)\])?/g)) {
    const field = fields?.find((item) => item.name === name)
    const configField = field?.component ? config.components[field.component] : field
    labels.push((configField?.label || name) + (row ? ' (fila ' + row + ')' : ''))
    fields = configField?.fields
  }
  const hint = reason.startsWith('referencia inexistente')
    ? 'Elige otra ficha o quita el enlace que ya no existe.'
    : reason.startsWith('imagen no disponible')
      ? 'Vuelve a elegir la imagen.'
      : 'Corrige el campo y guarda de nuevo.'
  return labels.join(' → ') + ' — ' + reason + '. ' + hint
}

export function readContent(root = '.') {
  const files = {}
  for (const section of definitions) {
    const paths =
      section.type === 'collection'
        ? (existsSync(join(root, section.path)) ? readdirSync(join(root, section.path)) : [])
            .filter((name) => name.endsWith('.json'))
            .map((name) => section.path + '/' + name)
        : [section.path]
    for (const path of paths) {
      files[path.slice('content/'.length, -5)] = JSON.parse(readFileSync(join(root, path), 'utf8'))
    }
  }
  return files
}

export function validateContent(files, root = '.') {
  const errors = []
  function checkFields(data, fields, path) {
    const keys = new Set(fields.map((f) => f.name))
    for (const key of Object.keys(data)) {
      if (!keys.has(key)) errors.push(path + '.' + key + ' sin campo en Pages CMS')
    }
    for (const field of fields) {
      const current = path + '.' + field.name
      const {
        type,
        required,
        list,
        pattern,
        options,
        fields: nested,
      } = field.component ? config.components[field.component] : field
      const value = data[field.name]
      const many = list || options?.multiple
      if (value == null || value === '' || (many && Array.isArray(value) && !value.length)) {
        if (required) errors.push(current + ' obligatorio')
        continue
      }
      if (many && !Array.isArray(value)) {
        errors.push(current + ' debe ser una lista')
        continue
      }
      if (type === 'reference' && many && new Set(value).size !== value.length)
        errors.push(current + ' repetido')
      for (const [index, item] of (many ? value : [value]).entries()) {
        const location = many ? current + '[' + (index + 1) + ']' : current
        if (type === 'object') {
          if (!item || typeof item !== 'object' || Array.isArray(item))
            errors.push(current + ' debe ser un objeto')
          else checkFields(item, nested, location)
        } else if (['boolean', 'number'].includes(type)) {
          if (typeof item !== type) errors.push(current + ' tipo incorrecto')
        } else if (
          typeof item !== 'string' ||
          !item.trim() ||
          (pattern && !new RegExp(pattern).test(item))
        ) {
          errors.push(location + ' formato incorrecto')
        } else if (type === 'reference' && !files[options.collection + '/' + item]) {
          errors.push(location + ' referencia inexistente: ' + item)
        } else if (
          type === 'select' &&
          !options.values.some((option) => (option.value ?? option) === item)
        ) {
          errors.push(current + ' opción desconocida: ' + item)
        } else if (
          type === 'image' &&
          (!/^\/images\/[^/\\]+[.](jpg|jpeg|png|webp)$/i.test(item) ||
            !existsSync(join(root, config.media.input, item.slice('/images/'.length))))
        ) {
          errors.push(location + ' imagen no disponible: ' + item)
        }
      }
    }
  }
  for (const [file, data] of Object.entries(files)) {
    const section = definitionFor(file)
    if (!section) throw new Error('Contenido no configurado: ' + file)
    if (section.type === 'collection' && !/^[a-z0-9][a-z0-9_-]*$/.test(file.split('/')[1]))
      errors.push(file + ' nombre de archivo no válido')
    checkFields(data, section.fields, file)
  }
  for (const section of definitions.filter((entry) => entry.type === 'file')) {
    if (!files[section.path.slice(8, -5)]) errors.push(section.path + ' ausente')
  }
  if (errors.length) {
    const error = new Error(errors.join('\n'))
    error.hint = describeContentError(errors[0])
    if (error.hint) error.message += '\n' + error.hint
    throw error
  }
  return createCatalog(files)
}

export function sitemap(pages) {
  const priorities = {
    '/': '1.0',
    '/quienes-somos': '0.9',
    '/que-ofrecemos': '0.9',
    '/actividades': '0.8',
    '/nuestro-espacio': '0.6',
  }
  const entries = Object.keys(pages).map((path) =>
    [
      '  <url>',
      '    <loc>' + canonicalUrl(path) + '</loc>',
      '    <changefreq>' + (path === '/' ? 'weekly' : 'monthly') + '</changefreq>',
      '    <priority>' +
        (priorities[path] || (path.startsWith('/servicios/') ? '0.8' : '0.7')) +
        '</priority>',
      '  </url>',
    ].join('\n'),
  )
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}
