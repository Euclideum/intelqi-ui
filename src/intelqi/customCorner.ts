// The Custom corner (Settings, Site, under Branding): how the app looks for one person,
// kept in their browser. The appearance, the floating sidebar, the heading
// weight and the cards to a row are attributes on the page's root that the
// styles read (styles/tokens.css, corner.css, foundations.css, CardGrid.vue);
// each choice, the standard one included, is written on the root. Magnetic
// buttons (off as standard) and the sidebar's placement live with their own
// code (magnetic.ts, shell/navPlacement.ts).
//
// The desk reads the same choices and offers the same corner in its own
// Settings, so the two are one: a choice made in either is the other's at
// once, in every tab open on the site (followCustomCorner).
import { ref, type Ref } from 'vue'
import { isPreferenceKey, readPreference, writePreference } from './lib/storage'
import { magneticOn, reloadMagnetic, setMagnetic } from './magnetic'
import { applyMotion, motionReduced, reloadMotion, setMotionReduced } from './motion'
import { navCentred, reloadNavCentred, setNavCentred } from './shell/navPlacement'
import { greyIntensity, greyWarmth, INTENSITY, installGreys, reloadGreys, setGreyIntensity, setGreyWarmth, WARMTH } from './greys'

export type Finish = 'white' | 'soft' | 'tiles'
export type SidePlacement = 'docked' | 'floating'
export type Headings = 'bold' | 'light'
export type CardsPerRow = '3' | '4'
export type IconMotion = 'moving' | 'still'
export type IconDelay = 'off' | 'on'

export interface LookChoice<T extends string> {
  current: Readonly<Ref<T>>
  standard: T
  set(next: T): void
  apply(): void
  /** Takes the choice again from the browser, as another tab left it. */
  reload(): void
}

function lookChoice<T extends string>(key: string, attribute: string, standard: T, allowed: readonly T[]): LookChoice<T> {
  const read = (): T => {
    const stored = readPreference<unknown>(key, standard)
    return allowed.includes(stored as T) ? (stored as T) : standard
  }
  const value = ref(read()) as Ref<T>
  // Written even when it is the standard, so a standard that differs from the
  // styles' own base (tiles, floating, the delay) still shows.
  const apply = () => {
    document.documentElement.dataset[attribute] = value.value
  }
  return {
    current: value,
    standard,
    set(next) {
      value.value = next
      writePreference(key, next)
      apply()
    },
    apply,
    reload() {
      value.value = read()
      apply()
    },
  }
}

/** White throughout, the soft greys light had before, or flat tiles with a darker sidebar. */
export const finish = lookChoice<Finish>('finish', 'finish', 'tiles', ['white', 'soft', 'tiles'])
/** The sidebar along the window's edge, or floating clear of it as a rounded panel. */
export const sidePlacement = lookChoice<SidePlacement>('side', 'side', 'floating', ['docked', 'floating'])
/** Titles and headings firmly bold, or in their lighter weights. */
export const headings = lookChoice<Headings>('headings', 'headings', 'bold', ['bold', 'light'])
/** Whether the sidebar's icons move when pointed at (animatedIcons.css). */
export const sideIcons = lookChoice<IconMotion>('sideIcons', 'iconsSide', 'moving', ['moving', 'still'])
/** Whether the other icons (buttons, menus) move when pointed at. */
export const otherIcons = lookChoice<IconMotion>('icons', 'icons', 'moving', ['moving', 'still'])
/** Whether icons wait for the pointer to rest before they move. */
export const iconDelay = lookChoice<IconDelay>('iconDelay', 'iconDelay', 'on', ['off', 'on'])
/** At most three cards to a row, or four on wide grids. */
export const cardsPerRow = lookChoice<CardsPerRow>('cards', 'cards', '3', ['3', '4'])

/** Puts the saved look on the page; called once before the app mounts. */
export function applyCustomCorner() {
  applyMotion()
  finish.apply()
  sidePlacement.apply()
  sideIcons.apply()
  otherIcons.apply()
  iconDelay.apply()
  headings.apply()
  cardsPerRow.apply()
  installGreys()
}

const choices = [finish, sidePlacement, sideIcons, otherIcons, iconDelay, headings, cardsPerRow]

/**
 * Takes up choices made in another tab, the app's Settings or the desk's:
 * the browser tells every other tab of the site when its storage changes,
 * and each choice is read again and put on the page, nothing written back.
 * `then` runs after, for what a page puts on itself from them. Returns a
 * function that stops following.
 */
export function followCustomCorner(then?: () => void): () => void {
  const follow = (event: StorageEvent) => {
    if (event.storageArea !== window.localStorage || !isPreferenceKey(event.key)) return
    reloadCustomCorner()
    then?.()
  }
  window.addEventListener('storage', follow)
  return () => window.removeEventListener('storage', follow)
}

/**
 * Reads every choice again (from the browser, else the site's standard) and
 * puts it on the page: after another tab changed one, or once the site's own
 * standard has arrived (lib/site.ts).
 */
export function reloadCustomCorner() {
  reloadMotion()
  reloadMagnetic()
  reloadNavCentred()
  for (const choice of choices) choice.reload()
  reloadGreys()
}

/** Whether anything differs from the standard look. */
export function isCustomised(): boolean {
  return (
    motionReduced.value ||
    magneticOn.value ||
    !navCentred.value ||
    finish.current.value !== finish.standard ||
    sidePlacement.current.value !== sidePlacement.standard ||
    sideIcons.current.value !== sideIcons.standard ||
    otherIcons.current.value !== otherIcons.standard ||
    iconDelay.current.value !== iconDelay.standard ||
    headings.current.value !== headings.standard ||
    cardsPerRow.current.value !== cardsPerRow.standard ||
    greyIntensity.value !== INTENSITY.standard ||
    greyWarmth.value !== WARMTH.standard
  )
}

/** Back to the standard look. */
export function resetCustomCorner() {
  setMotionReduced(false)
  setMagnetic(false)
  setNavCentred(true)
  finish.set(finish.standard)
  sidePlacement.set(sidePlacement.standard)
  sideIcons.set(sideIcons.standard)
  otherIcons.set(otherIcons.standard)
  iconDelay.set(iconDelay.standard)
  headings.set(headings.standard)
  cardsPerRow.set(cardsPerRow.standard)
  setGreyIntensity(INTENSITY.standard)
  setGreyWarmth(WARMTH.standard)
}
