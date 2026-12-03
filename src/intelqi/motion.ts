// Reduce motion (Settings, Custom corner): the person's own switch for less
// motion, on top of the device's setting. On, the page's root carries
// data-motion="reduced": every check for reduced motion answers yes
// (spring.ts, so controls stop leaning to the pointer and scripted effects
// stay still), and the styles settle every transition and animation at once
// (motion.css), loading indicators excepted. Kept in the browser; index.html
// puts it on before the first paint.
import { ref } from 'vue'
import { readPreference, writePreference } from './lib/storage'

export const motionReduced = ref(readPreference<boolean>('reduceMotion', false) === true)

export function applyMotion() {
  const root = document.documentElement
  if (motionReduced.value) root.dataset.motion = 'reduced'
  else delete root.dataset.motion
}

export function setMotionReduced(on: boolean) {
  motionReduced.value = on
  writePreference('reduceMotion', on)
  applyMotion()
}

/** Takes the switch again from the browser, as another tab left it. */
export function reloadMotion() {
  motionReduced.value = readPreference<boolean>('reduceMotion', false) === true
  applyMotion()
}

/** Whether the device itself asks for less motion (the switch cannot undo that). */
export function deviceReducesMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
