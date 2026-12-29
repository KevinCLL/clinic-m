import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { argv } from 'node:process'
import { pathToFileURL } from 'node:url'

// Standalone so the private content repository needs neither the app nor npm dependencies.
export function syncTeam(root = '.') {
  function entries(collection) {
    const dir = join(root, 'content', collection)
    if (!existsSync(dir)) return []
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .map(({ name }) => {
        const path = join(dir, name)
        const data = JSON.parse(readFileSync(path, 'utf8'))
        return { path, data, id: name.slice(0, -5) }
      })
      .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
  }
  const people = entries('equipo')
  const services = entries('especialidades')
  const activities = entries('actividades')
  const changes = new Set()
  function checkReferences(sources, field, targets) {
    const ids = new Set(targets.map(({ id }) => id))
    for (const { data, path } of sources) {
      for (const id of data[field] ?? []) {
        if (!ids.has(id)) throw new Error('Referencia inexistente en ' + path + ' — ' + id)
      }
    }
  }
  checkReferences(people, 'specialtyIds', services)
  checkReferences(activities, 'professionals', people)

  function summarize(entry, field, matches, label) {
    const value =
      matches
        .map(({ data }) => {
          const suffix = label === 'name' ? ' (oculto)' : ' (oculta)'
          return data[label] + (data.visible === false ? suffix : '')
        })
        .join(' · ') || 'Sin asignar'
    if (entry.data[field] !== value) {
      entry.data[field] = value
      changes.add(entry)
    }
  }
  for (const person of people) {
    const assigned = services.filter(({ id }) => person.data.specialtyIds?.includes(id))
    const led = activities.filter(({ data }) => data.professionals?.includes(person.id))
    summarize(person, 'specialtySummary', assigned, 'title')
    summarize(person, 'activitySummary', led, 'badge')
  }
  const specialists = [...people].sort(
    ({ data: a }, { data: b }) => (a.specialtyOrder ?? a.order) - (b.specialtyOrder ?? b.order),
  )
  for (const service of services) {
    const team = specialists.filter(({ data }) => data.specialtyIds?.includes(service.id))
    summarize(service, 'professionalSummary', team, 'name')
  }
  for (const { path, data } of changes) writeFileSync(path, JSON.stringify(data, null, 2) + '\n')
  return changes.size
}

if (argv[1] && import.meta.url === pathToFileURL(argv[1]).href) {
  console.log('Fichas actualizadas', syncTeam())
}
