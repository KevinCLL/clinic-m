import { createCatalog } from './model.js'

const modules = import.meta.glob('../../content/*/*.json', { eager: true, import: 'default' })
const files = Object.fromEntries(
  Object.entries(modules).map(([path, data]) => [
    path.slice('../../content/'.length, -'.json'.length),
    data,
  ]),
)

export const {
  activities,
  services,
  teamMembers,
  areas,
  pages,
  featured,
  lifeStages,
  contactInfo,
} = createCatalog(files)
