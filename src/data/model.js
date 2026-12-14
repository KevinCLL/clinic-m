export const siteUrl = 'https://codasaludmental.es'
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
    address: { ...settings.address, fullAddress: street + ', ' + postalCode + ' ' + city },
  }

  const collection = (name) =>
    Object.entries(files)
      .filter(([path, item]) => path.startsWith(name + '/') && item.visible !== false)
      .map(([, item]) => item)
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))

  const people = collection('equipo')
  const areas = collection('areas')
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
    link: '/servicios/' + service.id,
    team: specialists.filter((person) => person.specialtyIds?.includes(service.id)),
    theme: 'var(--specialty-' + service.color + ')',
    intervention: areas.find((area) => area.id === service.area),
  }))
  const details = [...services, ...activities]
  const teamMembers = people.map((person) => ({
    ...person,
    specialties: details
      .filter((entry) => entry.team.includes(person))
      .map((entry) => ({
        id: entry.link,
        name: entry.badge,
        link: entry.link,
        color: entry.theme || 'var(--secondary-600)',
      })),
  }))
  const home = files['paginas/inicio']
  const visibleLinks = (items) =>
    (items || []).filter((item) => services.some((s) => s.id === item.service))
  const pages = Object.fromEntries(
    pageIds.map((id) => [id === 'inicio' ? '/' : '/' + id, files['paginas/' + id].seo]),
  )
  for (const entry of details) pages[entry.link] = entry.seo

  return {
    contactInfo,
    activities,
    services,
    teamMembers,
    areas,
    pages,
    featured: visibleLinks(home.featured),
    lifeStages: visibleLinks(home.stages),
  }
}
