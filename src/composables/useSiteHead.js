import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@vueuse/head'
import { pages, services, teamMembers, contactInfo as info } from '@/data/catalog.js'
import { canonicalUrl, siteUrl } from '@/data/model.js'
import { getImageWithVariants } from '@/utils/imageUtils.js'

const names = teamMembers.map((member) => member.name)
const team = new Intl.ListFormat('es').format(names)
const { lat, lng } = info.map.coordinates
const imageUrl = (path) => new URL(getImageWithVariants(path).desktop, siteUrl).href
const image = imageUrl(info.shareImage)
const clinicId = siteUrl + '/#clinica'
function personData(member) {
  const url = canonicalUrl(member.link)
  return {
    '@id': url + '#persona',
    '@type': member.physician ? ['Person', 'IndividualPhysician'] : 'Person',
    url,
    name: member.name,
    jobTitle: member.role.replaceAll('\n', '. '),
    medicalSpecialty: member.physician ? 'https://schema.org/Psychiatric' : undefined,
    sameAs: member.linkedin || undefined,
    image: member.image ? imageUrl(member.image) : undefined,
    worksFor: { '@id': clinicId },
  }
}
const business = {
  '@context': 'https://schema.org',
  '@id': clinicId,
  '@type': 'MedicalBusiness',
  name: info.clinicName,
  alternateName: info.clinicShortName,
  description: info.businessDescription,
  url: siteUrl,
  telephone: info.phone.startsWith('+') ? info.phone : '+34' + info.phone,
  email: info.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: info.address.street,
    addressLocality: info.address.city,
    postalCode: info.address.postalCode,
    addressRegion: 'Comunidad Valenciana',
    addressCountry: 'ES',
  },
  geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng },
  openingHoursSpecification: info.schedule.map((row) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: row.days,
    opens: row.opens,
    closes: row.closes,
  })),
  sameAs: Object.values(info.social).filter(Boolean),
  medicalSpecialty: ['Psychiatry', 'ClinicalPsychology'],
  employee: teamMembers.map(personData),
  image,
  priceRange: '$$',
}

function jsonLd(data) {
  return { type: 'application/ld+json', children: JSON.stringify(data).replaceAll('<', '\\u003c') }
}

export function useSiteHead() {
  const route = useRoute()
  useHead(
    computed(() => {
      const path = route.path.replace(/\/$/, '') || '/'
      const seo = pages[path] || pages['/']
      const member = teamMembers.find((item) => item.link === path)
      const url = canonicalUrl(path)
      const description = seo.description.replaceAll('{equipo}', team)
      const shareTitle = member ? seo.title : info.shareTitle
      const shareDescription = member ? description : info.shareDescription
      const shareImage = member?.image ? imageUrl(member.image) : image
      const faqs = services.find((service) => service.link === path)?.faqs
      const script = [jsonLd(business)]
      if (member)
        script.push(jsonLd({
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url,
          name: seo.title,
          description,
          mainEntity: personData(member),
        }))
      if (faqs?.length)
        script.push(
          jsonLd({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.pregunta,
              acceptedAnswer: { '@type': 'Answer', text: faq.respuesta.replaceAll('**', '') },
            })),
          }),
        )
      return {
        title: seo.title,
        link: [
          { rel: 'canonical', href: url },
          { rel: 'icon', href: info.favicon ? getImageWithVariants(info.favicon).mobile : '/favicon.png' },
        ],
        meta: [
          { name: 'description', content: description },
          { name: 'keywords', content: info.keywords.replaceAll('{equipo}', names.join(', ')) },
          { name: 'author', content: info.clinicName },
          { name: 'geo.placename', content: info.address.city },
          { name: 'geo.position', content: lat + ';' + lng },
          { name: 'ICBM', content: lat + ', ' + lng },
          { property: 'og:site_name', content: info.clinicName },
          { property: 'og:title', content: shareTitle },
          { property: 'og:description', content: shareDescription },
          { property: 'og:image', content: shareImage },
          { property: 'og:image:secure_url', content: shareImage },
          { property: 'og:url', content: url },
          { name: 'twitter:title', content: shareTitle },
          { name: 'twitter:description', content: shareDescription },
          { name: 'twitter:image', content: shareImage },
        ],
        script,
      }
    }),
  )
}
