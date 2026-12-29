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

test('Duplicar en Pages CMS conserva los originales y enlaza las copias por su archivo', () => {
  const files = sampleContent()
  const copy = (from, to, edits) => {
    files[to] = { ...structuredClone(files[from]), ...edits }
  }
  copy('areas/adultos', 'areas/adultos-1', { title: 'Otra área' })
  copy('especialidades/mindfulness', 'especialidades/infancia-adolescencia', { area: 'adultos-1' })
  copy('equipo/marta-sanchez', 'equipo/marta-sanchez-1', {
    specialtyIds: ['infancia-adolescencia'], areaIds: ['adultos-1'],
  })
  copy('actividades/ejemplo', 'actividades/ejemplo-1', { professionals: ['marta-sanchez-1'] })
  const home = files['paginas/inicio']
  home.featured.push({ ...home.featured[0], service: 'infancia-adolescencia' })
  home.stages.push({ title: 'Otra etapa', area: 'adultos-1' })
  const before = structuredClone(files)
  const catalog = validateContent(files)
  assert.deepEqual(files, before)
  const profile = catalog.teamMembers.find((p) => p.id === 'marta-sanchez-1')
  assert.equal(profile.link, '/quienes-somos/marta-sanchez-1')
  assert.deepEqual(profile.specialties.map((s) => s.link), [
    '/servicios/infancia-adolescencia', '/actividades/ejemplo-1', '/areas/adultos-1',
  ])
  assert.equal(profile.groups.specialties[0].intervention.title, 'Otra área')
  assert.equal(catalog.featured.at(-1).service, 'infancia-adolescencia')
  assert.equal(catalog.lifeStages.at(-1).area, 'adultos-1')
  assert.equal(catalog.activities.find((a) => a.id === 'ejemplo').team[0].id, 'marta-sanchez')
  assert.ok(catalog.pages['/quienes-somos/marta-sanchez-llorens'])
  for (const entry of [...catalog.teamMembers, ...catalog.services, ...catalog.areas, ...catalog.activities])
    assert.equal(sitemap(catalog.pages).split('<loc>' + canonicalUrl(entry.link) + '</loc>').length, 2)
  files['equipo/marta-sanchez-1'].name = 'Nombre corregido'
  files['actividades/ejemplo-1'].title = 'Otro título'
  const updated = validateContent(files)
  assert.match(updated.pages[profile.link].title, /Nombre corregido/)
  assert.equal(updated.activities.find((a) => a.id === 'ejemplo-1').team[0].name, 'Nombre corregido')
})

test('Las cuatro colecciones admiten altas sin identificador ni foto', () => {
  const files = sampleContent()
  for (const [file, item] of Object.entries(files)) {
    if (/^(equipo|actividades|especialidades|areas)\//.test(file)) {
      delete item.id
      delete item.profile
      delete item.image
    }
  }
  const catalog = validateContent(files)
  assert.ok(catalog.pages['/quienes-somos/marta-sanchez'])
  assert.equal(catalog.activities[0].team[0].id, 'marta-sanchez')
  assert.equal(catalog.services[0].intervention.id, 'adultos')
  assert.equal(catalog.teamMembers[0].groups.specialties[0].id, 'terapia-emdr')
  delete files['actividades/ejemplo']
  assert.deepEqual(validateContent(files).activities, [])
})

test('Un homónimo no ocupa la dirección de un perfil anterior, incluso si está oculto', () => {
  const files = sampleContent()
  const original = files['equipo/marta-sanchez']
  files['equipo/marta-sanchez-llorens'] = structuredClone(original)
  const originalUrl = profilePath(original)
  const catalog = validateContent(files)
  assert.ok(catalog.pages[originalUrl])
  assert.ok(catalog.pages[originalUrl + '-perfil'])
  original.visible = false
  const hidden = validateContent(files)
  assert.ok(!hidden.pages[originalUrl])
  assert.ok(hidden.pages[originalUrl + '-perfil'])
})

test('Se detectan el correo con texto añadido y la fila concreta de una lista inválida', () => {
  const files = sampleContent()
  files['clinica/contacto'].email = 'info@example.org texto'
  files['paginas/inicio'].stages.push({ title: 'Etapa', area: 'desconocida' })
  assert.throws(() => validateContent(files), /contacto.email formato incorrecto/)
  assert.throws(() => validateContent(files), /stages\[2\].area referencia inexistente/)
  files['clinica/contacto'].email = 'info@example.org'
  assert.throws(() => validateContent(files), {
    hint: /Inicio → Etapas de la vida \(fila 2\) → Área de intervención de destino.*Elige otra ficha/,
  })
  files['paginas/inicio'].stages[1].area = 'adultos'
  assert.equal(validateContent(files).lifeStages.length, 2)
})

test('Las listas de páginas y de la clínica admiten agregar, reordenar y retirar elementos', () => {
  const files = sampleContent()
  const lists = []
  for (const [file, data] of Object.entries(files)) {
    if (!file.startsWith('paginas/')) continue
    for (const list of Object.values(data)) {
      if (Array.isArray(list)) lists.push(list)
    }
  }
  const area = files['areas/adultos']
  area.items[0].details = ['Detalle']
  const specialty = files['especialidades/mindfulness']
  specialty.faqs = [{ pregunta: '¿Pregunta?', respuesta: 'Respuesta' }]
  lists.push(
    files['paginas/quienes-somos'].pillars[0].paragraphs,
    files['actividades/ejemplo'].paragraphs,
    specialty.paragraphs, specialty.characteristics, specialty.faqs,
    area.items, area.items[0].details,
    files['clinica/horarios'].schedule, files['clinica/menu'].menu,
  )
  const before = structuredClone(files)
  for (const list of lists) {
    const item = structuredClone(list[0])
    list.push(item)
    list.reverse()
    validateContent(files)
    list.reverse()
    list.pop()
  }
  assert.deepEqual(files, before)
  const hours = files['clinica/horarios'].schedule
  hours.push({ label: 'Sábado', days: ['Saturday'], opens: '09:00', closes: '13:00' })
  assert.equal(validateContent(files).contactInfo.schedule.at(-1).label, 'Sábado')
  hours.at(-1).opens = '25:00'
  assert.throws(() => validateContent(files), /Apertura/)
})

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
  files['clinica/ubicacion'].map.embedUrl = 'https://www.openstreetmap.org/export/embed.html?layer=mapnik&amp;marker=39,-0.36'
  files['clinica/contacto'].phone = '000000000'
  const { contactInfo, pages } = validateContent(files)
  assert.equal(contactInfo.schedule[0].opens, '08:15')
  assert.equal(new URL(contactInfo.map.embedUrl).searchParams.get('marker'), '39,-0.36')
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
