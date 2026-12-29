export const siteUrl = 'https://www.codasaludmental.es'
export const canonicalUrl = (path) => siteUrl + path.replace(/\/$/, '') + '/'
export const profilePath = (person) => '/quienes-somos/' + (person.profile?.slug || person.id)
export const redirects = { '/servicios/infancia-adolescencia': '/que-ofrecemos#especialidades' }
export const pageIds = [
  'inicio',
  'quienes-somos',
  'que-ofrecemos',
  'actividades',
  'nuestro-espacio',
  'contacto',
]

export function createCatalog(files) {
  const settings = {}
  for (const [path, section] of Object.entries(files)) {
    if (!path.startsWith('clinica/')) continue
    for (const [key, value] of Object.entries(section)) {
      if (Object.hasOwn(settings, key))
        throw new Error('Dato de clínica duplicado en ' + path + ': ' + key)
      settings[key] = value
    }
  }
  const { street, postalCode, city } = settings.address
  const contactInfo = {
    ...settings,
    map: { ...settings.map, embedUrl: settings.map.embedUrl.replaceAll('&amp;', '&') },
    address: { ...settings.address, fullAddress: street + ', ' + postalCode + ' ' + city },
  }

  // Pages CMS references use {basename}. A duplicate can keep the source's legacy id.
  const entries = (name) => Object.entries(files)
    .filter(([path]) => path.startsWith(name + '/'))
    .map(([path, item]) => {
      const id = path.slice(name.length + 1)
      if (item.id === id) return item
      const entry = { ...item, id }
      if (name === 'equipo' && item.profile?.slug) {
        entry.profile = { ...item.profile }
        delete entry.profile.slug
      }
      return entry
    })
  const visible = (items) => items.filter((item) => item.visible !== false)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
  const collection = (name) => visible(entries(name))

  // Reserve existing public URLs even for hidden people. A new filename can coincide
  // with an older custom slug (e.g. marta-sanchez-llorens.json).
  const profiles = entries('equipo')
  const reserved = new Set()
  for (const person of profiles) {
    const slug = person.profile?.slug
    if (!slug) continue
    if (reserved.has(slug)) throw new Error('Dirección de perfil repetida: ' + slug)
    reserved.add(slug)
  }
  const people = visible(profiles.map((person) => {
    if (person.profile?.slug || !reserved.has(person.id)) return person
    let slug = person.id + '-perfil'
    while (reserved.has(slug) || Object.hasOwn(files, 'equipo/' + slug)) slug += '-perfil'
    return { ...person, profile: { ...person.profile, slug } }
  }))
  const areas = collection('areas').map((area) => ({ ...area, link: '/areas/' + area.id }))
  const directory = new Map(people.map((person) => [person.id, person]))
  const activities = collection('actividades').map((activity) => ({
    ...activity,
    link: '/actividades/' + activity.id,
    team: (activity.professionals || []).map((id) => directory.get(id)).filter(Boolean),
  }))
  const specialists = [...people].sort(
    (a, b) => (a.specialtyOrder ?? a.order) - (b.specialtyOrder ?? b.order),
  )
  const services = collection('especialidades').map((service) => ({
    ...service,
    faqs: (service.faqs || []).filter((faq) => faq.visible !== false),
    link: '/servicios/' + service.id,
    team: specialists.filter((person) => person.specialtyIds?.includes(service.id)),
    theme: 'var(--specialty-' + service.color + ')',
    intervention: areas.find((area) => area.id === service.area),
  }))
  const details = [...services, ...activities, ...areas]
  const teamMembers = people.map((person) => {
    const groups = {
      specialties: services.filter((s) => s.team.includes(person)),
      activities: activities.filter((a) => a.team.includes(person)),
      areas: areas.filter((area) => person.areaIds?.includes(area.id)),
    }
    const specialties = Object.entries(groups).flatMap(([kind, entries]) =>
      entries.map((entry) => ({
        id: entry.link,
        name: entry.badge,
        link: entry.link,
        color: entry.theme || (kind === 'areas' ? 'var(--primary-600)' : 'var(--secondary-600)'),
      })),
    )
    const role = person.role.replaceAll('\n', '. ')
    const clinic = settings.clinicShortName + ' ' + city
    const summary = [person.name, role + ' en ' + clinic].join('. ') + '.'
    const topics = new Intl.ListFormat('es').format(specialties.map((s) => s.name))
    return {
      ...person,
      link: profilePath(person),
      specialties,
      groups,
      seo: {
        title: person.profile?.seoTitle || [person.name, person.role.split('\n').at(-1), clinic].join(' | '),
        description: person.profile?.seoDescription || (topics ? summary + ' ' + topics + '.' : summary),
      },
    }
  })
  const home = files['paginas/inicio']
  const pages = Object.fromEntries(
    pageIds.map((id) => [id === 'inicio' ? '/' : '/' + id, files['paginas/' + id].seo]),
  )
  for (const entry of details) pages[entry.link] = entry.seo
  for (const member of teamMembers) {
    if (Object.hasOwn(pages, member.link)) throw new Error('Dirección de perfil repetida: ' + member.link)
    pages[member.link] = member.seo
  }

  return {
    contactInfo,
    activities,
    services,
    teamMembers,
    areas,
    pages,
    featured: (home.featured || []).filter((item) => services.some((s) => s.id === item.service)),
    lifeStages: (home.stages || []).filter((stage) => areas.some((a) => a.id === stage.area)),
  }
}
