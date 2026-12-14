import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@vueuse/head'
import { pages, services, teamMembers, contactInfo as info } from '@/data/catalog.js'
import { siteUrl } from '@/data/model.js'
import { getImageWithVariants } from '@/utils/imageUtils.js'

const names = teamMembers.map((member) => member.name)
const team = new Intl.ListFormat('es').format(names)
const { lat, lng } = info.map.coordinates
const image = siteUrl + getImageWithVariants(info.shareImage).desktop
const business = {
  '@context': 'https://schema.org',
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
  sameAs: Object.values(info.social),
  medicalSpecialty: ['Psychiatry', 'ClinicalPsychology'],
  employee: teamMembers.map((member) => ({
    '@type': member.physician ? 'Physician' : 'Person',
    name: member.name,
    jobTitle: member.role.replaceAll('\n', '. '),
    medicalSpecialty: member.physician ? 'Psychiatry' : undefined,
    sameAs: member.linkedin || undefined,
  })),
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
      const faqs = services.find((service) => service.link === path)?.faqs
      const script = [jsonLd(business)]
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
        link: [{ rel: 'canonical', href: siteUrl + path }],
        meta: [
          { name: 'description', content: seo.description.replaceAll('{equipo}', team) },
          { name: 'keywords', content: info.keywords.replaceAll('{equipo}', names.join(', ')) },
          { name: 'author', content: info.clinicName },
          { name: 'geo.placename', content: info.address.city },
          { name: 'geo.position', content: lat + ';' + lng },
          { name: 'ICBM', content: lat + ', ' + lng },
          { property: 'og:site_name', content: info.clinicName },
          { property: 'og:title', content: info.shareTitle },
          { property: 'og:description', content: info.shareDescription },
          { property: 'og:image', content: image },
          { property: 'og:image:secure_url', content: image },
          { property: 'og:url', content: siteUrl + path },
          { name: 'twitter:title', content: info.shareTitle },
          { name: 'twitter:description', content: info.shareDescription },
          { name: 'twitter:image', content: image },
        ],
        script,
      }
    }),
  )
}
