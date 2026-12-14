import test from 'node:test'
import assert from 'node:assert/strict'
import { readContent, validateContent, sitemap } from './content.js'

test('Cada ficha visible tiene una URL única en el sitemap', () => {
  const { pages, activities, services } = validateContent(readContent())
  const xml = sitemap(pages)
  assert.equal(Object.keys(pages).length, 6 + activities.length + services.length)
  for (const entry of [...services, ...activities]) {
    assert.equal(pages[entry.link], entry.seo)
    assert.equal(xml.split(entry.link + '</loc>').length, 2)
  }
})

test('Un alta, una foto y una asignación actualizan la ficha y las etiquetas del equipo', () => {
  const files = readContent()
  const original = Object.values(files).find((item) => item.role)
  const service = Object.values(files).find((item) => item.area)
  const activity = Object.values(files).find((item) => item.targetAudience)
  files['equipo/prueba'] = {
    ...original,
    visible: true,
    id: 'prueba',
    name: 'Prueba',
    image: activity.image,
    specialtyIds: ['prueba'],
  }
  files['especialidades/prueba'] = {
    ...service,
    visible: true,
    id: 'prueba',
    professionalSummary: 'Sin asignar',
  }
  files['actividades/prueba'] = {
    ...activity,
    visible: true,
    id: 'prueba',
    professionals: ['prueba'],
  }
  const catalog = validateContent(files)
  assert.equal(catalog.services.find((s) => s.id === 'prueba').team[0].image, activity.image)
  const person = catalog.teamMembers.find((p) => p.id === 'prueba')
  assert.deepEqual(
    person.specialties.map((s) => s.link),
    ['/servicios/prueba', '/actividades/prueba'],
  )
  files['equipo/prueba'].visible = false
  assert.deepEqual(validateContent(files).services.find((s) => s.id === 'prueba').team, [])
  assert.deepEqual(validateContent(files).activities.find((a) => a.id === 'prueba').team, [])
  delete files['equipo/prueba']
  assert.throws(() => validateContent(files), /referencia inexistente/)
})

test('El profesional controla sus especialidades sin depender del resumen del CMS', () => {
  const files = readContent()
  const person = files['equipo/mara-descalzo']
  const service = files['especialidades/mindfulness']
  const team = () => validateContent(files).services.find((s) => s.id === service.id).team
  person.specialtyIds = [service.id]
  assert.ok(team().includes(person))
  person.specialtyIds.push(service.id)
  assert.throws(team, /repetido/)
  person.specialtyIds = ['inexistente']
  assert.throws(team, /referencia inexistente/)
  delete person.specialtyIds
  assert.ok(!team().includes(person))
})

test('Ocultar una especialidad elimina sus enlaces y su URL pública', () => {
  const files = readContent()
  const id = files['paginas/inicio'].featured[0].service
  files['especialidades/' + id].visible = false
  const { pages, teamMembers, featured, lifeStages } = validateContent(files)
  assert.equal(pages['/servicios/' + id], undefined)
  assert.ok([...featured, ...lifeStages].every((item) => item.service !== id))
  assert.ok(
    teamMembers.every((person) => person.specialties.every((s) => s.link !== '/servicios/' + id)),
  )
})

test('El área se comparte y no permite enlaces a una ficha eliminada', () => {
  const files = readContent()
  const service = Object.values(files).find((item) => item.area && item.visible)
  const key = 'areas/' + service.area
  files[key].title = 'Área modificada'
  assert.equal(
    validateContent(files).services.find((s) => s.id === service.id).intervention.title,
    'Área modificada',
  )
  delete files[key]
  assert.throws(() => validateContent(files), /referencia inexistente/)
})

test('Se rechazan fotos ausentes, enlaces externos no permitidos y campos sin configurar', () => {
  const files = readContent()
  files['clinica/identidad'].logo = '/images/inexistente.jpg'
  files['clinica/contacto'].social.instagram = 'javascript:void(0)'
  files['clinica/menu'].otro = 'prueba'
  assert.throws(() => validateContent(files), /imagen no disponible/)
  assert.throws(() => validateContent(files), /formato incorrecto/)
  assert.throws(() => validateContent(files), /sin campo/)
})

test('Los formularios de la clínica se combinan sin crear páginas nuevas', () => {
  const files = readContent()
  files['clinica/horarios'].schedule[0].opens = '08:15'
  files['clinica/ubicacion'].address.city = 'Ciudad de prueba'
  files['clinica/contacto'].phone = '000000000'
  const { contactInfo, pages } = validateContent(files)
  assert.equal(contactInfo.schedule[0].opens, '08:15')
  assert.match(contactInfo.address.fullAddress, /Ciudad de prueba$/)
  assert.equal(contactInfo.phone, '000000000')
  assert.equal(contactInfo.logo, files['clinica/identidad'].logo)
  assert.equal(contactInfo.form, files['clinica/formulario'].form)
  assert.equal(contactInfo.menu, files['clinica/menu'].menu)
  assert.equal(contactInfo.shareTitle, files['clinica/buscadores'].shareTitle)
  assert.equal(pages['/servicios-generales'], undefined)
  assert.ok(!Object.keys(pages).some((path) => path.startsWith('/clinica/')))
  delete files['clinica/horarios']
  assert.throws(() => validateContent(files), /horarios.json ausente/)
})
