// How deep and how warm the greys are (Settings, Custom corner), on top of
// whichever appearance and theme is in use. Each grey surface (panels, tiles,
// the sidebar's surface, a panel's inside, the shell) is moved towards or
// away from the page's own colour, which stays put: white in light,
// near-black in dark. In light the tint behind chips and hovers follows.
// Warmth leans the greys a little towards amber or blue, more the deeper a
// grey is, so white stays white. The base values are read from the styles
// each time the theme or the appearance changes, then set on the page's
// root; at 100% and neutral nothing is set.
import { ref } from 'vue'
import { readPreference, writePreference } from './lib/storage'

const SURFACES = ['--dash-200', '--dash-300', '--dash-400', '--dash-frame', '--dash-shell', '--dash-side']
export const INTENSITY = { min: 25, max: 200, standard: 70 }
export const WARMTH = { min: -100, max: 100, standard: 0 }

const within = (value: unknown, range: { min: number; max: number; standard: number }) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(range.max, Math.max(range.min, value)) : range.standard

/** Percent: 100 is the appearance as designed; the standard is 70. */
export const greyIntensity = ref(within(readPreference<unknown>('greyIntensity', INTENSITY.standard), INTENSITY))
/** -100 cool to 100 warm; 0 neutral. */
export const greyWarmth = ref(within(readPreference<unknown>('greyWarmth', WARMTH.standard), WARMTH))

export function setGreyIntensity(value: number) {
  greyIntensity.value = within(value, INTENSITY)
  writePreference('greyIntensity', greyIntensity.value)
  applyGreys()
}

export function setGreyWarmth(value: number) {
  greyWarmth.value = within(value, WARMTH)
  writePreference('greyWarmth', greyWarmth.value)
  applyGreys()
}

/** Takes both again from the browser, as another tab left them. */
export function reloadGreys() {
  greyIntensity.value = within(readPreference<unknown>('greyIntensity', INTENSITY.standard), INTENSITY)
  greyWarmth.value = within(readPreference<unknown>('greyWarmth', WARMTH.standard), WARMTH)
  applyGreys()
}

const channels = (style: CSSStyleDeclaration, name: string) => {
  const parts = style.getPropertyValue(name).trim().split(/\s+/).map(Number)
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : null
}
const written = (rgb: number[]) => rgb.map((part) => Math.round(Math.min(255, Math.max(0, part)) * 10) / 10).join(' ')

/** Puts the greys on the page for the current theme and appearance. */
export function applyGreys() {
  const root = document.documentElement
  for (const name of [...SURFACES, '--dash-tint']) root.style.removeProperty(name)
  const depth = greyIntensity.value / 100
  const warmth = greyWarmth.value / 100
  if (depth === 1 && warmth === 0) return
  const style = getComputedStyle(root)
  const page = channels(style, '--dash-100')
  if (!page) return
  for (const name of SURFACES) {
    const base = channels(style, name)
    if (!base) continue
    const scaled = base.map((part, index) => page[index] + depth * (part - page[index]))
    const lean = warmth * Math.abs(scaled[1] - page[1]) * 0.15
    root.style.setProperty(name, written([scaled[0] + lean, scaled[1], scaled[2] - lean]))
  }
  if (root.dataset.theme !== 'dark') {
    const tint = channels(style, '--dash-tint')
    if (tint) root.style.setProperty('--dash-tint', written(tint.map((part) => 255 - depth * (255 - part))))
  }
}

let watching = false
/** Applies the greys now and again whenever the theme or appearance changes. */
export function installGreys() {
  applyGreys()
  if (watching || typeof MutationObserver === 'undefined') return
  watching = true
  new MutationObserver(applyGreys).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-finish'] })
}
