import test from 'node:test'
import assert from 'node:assert/strict'
import { readContent, validateContent, sitemap } from './content.js'
import { canonicalUrl, profilePath } from '../src/data/model.js'

// Keep editorial changes (including removing or hiding a person) independent of test data.
function sampleContent() {
  const files = Object.fromEntries(
    Object.entries(readContent()).filter(([key]) => /^(paginas|clinica)\//.test(key)),
  )
  const common = {
    order: 10, visible: true, badge: 'Ejemplo', title: 'Ejemplo', description: 'Texto',
    paragraphs: ['Texto'], seo: { title: 'Ejemplo', description: 'Texto' },
  }
  files['areas/adultos'] = {
    id: 'adultos', title: 'Adultos', badge: 'Adultos', order: 10, items: [{ title: 'Ejemplo' }],
  }
  files['areas/adultos'].seo = common.seo
  for (const id of ['terapia-emdr', 'mindfulness', 'psicologia-clinica']) {
    files['especialidades/' + id] = {
      ...common, id, cardTitle: id, color: 'emdr', subtitle: id,
      area: 'adultos', characteristics: ['Texto'],
    }
  }
  files['equipo/marta-sanchez'] = {
    id: 'marta-sanchez', name: 'Marta Sánchez Llorens', role: 'Profesional', order: 1,
    profile: { slug: 'marta-sanchez-llorens' }, specialtyIds: ['terapia-emdr'],
  }
  files['equipo/mara-descalzo'] = {
    id: 'mara-descalzo', name: 'Mara', role: 'Profesional', order: 2,
    profile: { slug: 'mara-descalzo' },
  }
  files['actividades/ejemplo'] = {
    ...common, id: 'ejemplo', professionals: ['marta-sanchez'], targetAudience: 'Adultos',
    image: files['clinica/identidad'].logo,
  }
  files['paginas/inicio'].featured = [{ title: 'Ejemplo', description: 'Texto', service: 'mindfulness' }]
  files['paginas/inicio'].stages = [{ title: 'Adultos', area: 'adultos' }]
  return files
}

test('Las fotos editoriales y sus textos alternativos se pueden dejar vacíos', () => {
  const files = sampleContent()
  for (const key of ['inicio', 'quienes-somos', 'que-ofrecemos', 'actividades', 'nuestro-espacio']) {
    delete files['paginas/' + key].image
  }
  files['paginas/nuestro-espacio'].rooms = [{ title: 'Sala', description: 'Texto' }]
  delete files['actividades/ejemplo'].image
  const catalog = validateContent(files)
  assert.equal(catalog.activities.length, 1)
  assert.equal(catalog.lifeStages.length, 1)
  assert.equal(catalog.featured.length, 1)
  assert.equal(catalog.teamMembers.length, 2)
  delete files['clinica/identidad'].logo
  assert.throws(() => validateContent(files), /logo obligatorio/)
})

test('Cada ficha visible tiene una URL única en el sitemap', () => {
  const { pages, activities, services, areas, teamMembers } = validateContent(readContent())
  const xml = sitemap(pages)
  const entries = [...services, ...activities, ...areas, ...teamMembers]
  assert.equal(Object.keys(pages).length, 6 + entries.length)
  assert.ok(xml.includes('<loc>https://www.codasaludmental.es/</loc>'))
  for (const entry of entries) {
    assert.equal(pages[entry.link], entry.seo)
    assert.equal(xml.split('<loc>' + canonicalUrl(entry.link) + '</loc>').length, 2)
  }
})

test('El perfil comparte la misma dirección desde el equipo, las especialidades y las actividades', () => {
  const files = sampleContent()
  const person = files['equipo/marta-sanchez']
  const link = '/quienes-somos/marta-sanchez-llorens'
  assert.equal(profilePath(person), link)
  const catalog = validateContent(files)
  assert.ok(catalog.pages[link].title.includes(person.name))
  const profile = catalog.teamMembers.find((p) => p.link === link)
  for (const entry of [...profile.groups.specialties, ...profile.groups.activities]) {
    assert.ok(entry.team.some((p) => profilePath(p) === link))
  }
  person.name = 'Nombre actualizado'
  person.profile.seoDescription = 'Presentación personalizada'
  const updated = validateContent(files)
  assert.match(updated.pages[link].title, /Nombre actualizado/)
  assert.equal(updated.pages[link].description, person.profile.seoDescription)
  person.visible = false
  const hidden = validateContent(files)
  assert.equal(hidden.pages[link], undefined)
  assert.ok(!sitemap(hidden.pages).includes(link))
  for (const entry of [...hidden.services, ...hidden.activities]) {
    assert.ok(!entry.team.some((p) => profilePath(p) === link))
  }
})

test('Se rechazan direcciones de perfil repetidas o inválidas', () => {
  const files = sampleContent()
  const person = files['equipo/marta-sanchez']
  person.profile.slug = files['equipo/mara-descalzo'].profile.slug
  assert.throws(() => validateContent(files), /perfil repetida/)
  person.profile.slug = '../otra'
  assert.throws(() => validateContent(files), /formato incorrecto/)
})

test('Un alta, una foto y una asignación actualizan la ficha y las etiquetas del equipo', () => {
  const files = sampleContent()
  const original = Object.values(files).find((item) => item.role)
  const service = Object.values(files).find((item) => item.area)
  const activity = Object.values(files).find((item) => item.targetAudience)
  files['equipo/prueba'] = {
    ...original,
    profile: undefined,
    areaIds: [],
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
  assert.equal(person.link, '/quienes-somos/prueba')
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
  const files = sampleContent()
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
  const files = sampleContent()
  const id = files['paginas/inicio'].featured[0].service
  files['especialidades/' + id].visible = false
  const { pages, teamMembers, featured } = validateContent(files)
  assert.equal(pages['/servicios/' + id], undefined)
  assert.ok(featured.every((item) => item.service !== id))
  assert.ok(
    teamMembers.every((person) => person.specialties.every((s) => s.link !== '/servicios/' + id)),
  )
})

test('Las etapas, las etiquetas y las especialidades comparten las áreas visibles', () => {
  const files = sampleContent()
  const person = files['equipo/mara-descalzo']
  person.areaIds = ['adultos']
  const link = '/areas/adultos'
  const tags = (catalog) => catalog.teamMembers.find((p) => p.id === person.id).specialties
  const catalog = validateContent(files)
  assert.ok(tags(catalog).some((item) => item.link === link))
  for (const stage of catalog.lifeStages) assert.ok(catalog.pages['/areas/' + stage.area])
  const area = catalog.areas.find((a) => a.link === link)
  for (const id of ['terapia-emdr', 'mindfulness']) {
    assert.equal(catalog.services.find((s) => s.id === id).intervention, area)
  }
  files['areas/adultos'].visible = false
  const hidden = validateContent(files)
  assert.equal(hidden.pages[link], undefined)
  assert.ok(!hidden.lifeStages.some((stage) => stage.area === 'adultos'))
  assert.ok(!hidden.services.some((s) => s.intervention?.id === 'adultos'))
  assert.ok(!tags(hidden).some((item) => item.link === link))
})

test('Solo se muestran las preguntas publicadas de una especialidad', () => {
  const files = sampleContent()
  const service = files['especialidades/psicologia-clinica']
  const question = { pregunta: '¿Prueba?', respuesta: 'Prueba', visible: false }
  service.faqs = [question]
  const questions = () => validateContent(files).services.find((s) => s.id === service.id).faqs
  assert.deepEqual(questions(), [])
  question.visible = true
  assert.deepEqual(questions(), [question])
})

test('El área se comparte y no permite enlaces a una ficha eliminada', () => {
  const files = sampleContent()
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
  const files = sampleContent()
  files['clinica/identidad'].logo = '/images/inexistente.jpg'
  files['clinica/contacto'].social.instagram = 'javascript:void(0)'
  files['clinica/menu'].otro = 'prueba'
  assert.throws(() => validateContent(files), /imagen no disponible/)
  assert.throws(() => validateContent(files), /formato incorrecto/)
  assert.throws(() => validateContent(files), /sin campo/)
})

test('Los formularios de la clínica se combinan sin crear páginas nuevas', () => {
  const files = sampleContent()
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
