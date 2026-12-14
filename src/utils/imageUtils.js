import images from 'virtual:clinic-images'

export function getImageWithVariants(path) {
  if (!path || typeof path !== 'string') return { desktop: '', mobile: '' }
  return images[path.split('/').pop()] || { desktop: path, mobile: path }
}
