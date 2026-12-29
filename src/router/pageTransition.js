import { nextTick } from 'vue'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const timing = { duration: 300, easing: 'ease' }
const visible = { opacity: 1, transform: 'translateY(0)' }
let leaving
let entered
let destination

function fade(element, frames) {
  if (reducedMotion() || !element.animate) return
  // Cancelling a transition must still release the view.
  return element.animate(frames, timing).finished.catch(() => {})
}

export function enterPage(element) {
  entered = fade(element, [{ opacity: 0, transform: 'translateY(20px)' }, visible])
}

// Vue keeps the outgoing DOM in place. The router has already recorded the
// original scroll position for Back and will supply the destination next.
export function leavePage(element, done) {
  leaving = { element, done }
}

async function scrollUp() {
  window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  const start = performance.now()
  // Fade over the last part of the scroll. Don't block navigation if a touch
  // gesture interrupts the native animation or the browser never reaches zero.
  while (window.scrollY > 120 && performance.now() - start < 1500) {
    await new Promise(requestAnimationFrame)
  }
}

async function finishLeave(page) {
  if (page.goToTop && window.scrollY > 0 && !reducedMotion()) await scrollUp()
  await fade(page.element, [visible, { opacity: 0, transform: 'translateY(-20px)' }])
  // If a gesture interrupted the scroll, finish under the fade before swapping.
  if (page.goToTop && window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  leaving = null
  page.done()
  await nextTick()
}

export async function scrollBehavior(to, from, savedPosition) {
  destination = to
  if (leaving) {
    // Consecutive clicks share the same exit. Only the last destination scrolls.
    leaving.goToTop = !to.hash && !savedPosition?.top
    leaving.finished ??= finishLeave(leaving)
    await leaving.finished
  }

  // The entrance translates the whole page by 20px. Measure anchors only at rest.
  if (to.hash && !savedPosition) await entered
  if (destination !== to) return false
  const behavior = reducedMotion() ? 'instant' : 'smooth'
  if (savedPosition) return { ...savedPosition, behavior }
  const target = to.hash && document.getElementById(to.hash.slice(1))
  if (target) return { el: target, top: 80, behavior }
  return { top: 0, left: 0, behavior }
}
