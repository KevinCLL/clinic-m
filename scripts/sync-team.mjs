import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { argv } from 'node:process'
import { pathToFileURL } from 'node:url'

// Standalone so the private content repository needs neither the app nor npm dependencies.
export function syncTeam(root = '.') {
  function entries(collection) {
    const dir = join(root, 'content', collection)
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .map(({ name }) => {
        const path = join(dir, name)
        const data = JSON.parse(readFileSync(path, 'utf8'))
        if (data.id + '.json' !== name) throw new Error('Identificador incorrecto en ' + path)
        return { path, data }
      })
      .sort((a, b) => a.data.order - b.data.order || a.data.id.localeCompare(b.data.id))
  }
  const people = entries('equipo')
  const ids = new Set(people.map(({ data }) => data.id))
  const changes = []
  for (const [section, field] of [
    ['especialidades', 'specialtySummary'],
    ['actividades', 'activitySummary'],
  ]) {
    const assignments = new Map()
    for (const { data, path } of entries(section)) {
      const label = section === 'especialidades' ? data.title : data.badge
      for (const id of new Set(data.professionals ?? [])) {
        if (!ids.has(id)) throw new Error('Profesional inexistente en ' + path + ' — ' + id)
        if (!assignments.has(id)) assignments.set(id, [])
        assignments.get(id).push(label + (data.visible === false ? ' (oculta)' : ''))
      }
    }
    for (const person of people) {
      const value = assignments.get(person.data.id)?.join(' · ') || 'Sin asignar'
      if (person.data[field] !== value) {
        person.data[field] = value
        if (!changes.includes(person)) changes.push(person)
      }
    }
  }
  for (const { path, data } of changes) writeFileSync(path, JSON.stringify(data, null, 2) + '\n')
  return changes.length
}

if (argv[1] && import.meta.url === pathToFileURL(argv[1]).href) {
  console.log('Fichas actualizadas', syncTeam())
}
