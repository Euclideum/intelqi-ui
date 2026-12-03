// The gliding highlight (GlideList.vue), for every list of rows
// the app draws without it: the framework's menus, selects, comboboxes, lists
// and item rows, and the screens' own rows that tint on hover. Instead of each row lighting up on its own the moment the pointer
// reaches it, one highlight per list glides from row to row on the glide
// curve, takes each row's size and corners, fades in where it first lands
// and out when the pointer leaves. Menus, selects and comboboxes mark their
// current row with data-highlighted, from the pointer and the keyboard
// alike, and the highlight follows that, so keyboard use keeps it. Lists that
// already glide (GlideList, marked data-glide-own) are left alone. Touch is
// ignored. The rows' own hover colour is put out (ui.css, Gliding rows).
import { prefersReducedMotion } from './spring'

const HOSTS ='[role="menu"], [role="listbox"], [data-slot="list"]'
const ROWS = [
  '[role="menuitem"]',
  '[role="menuitemradio"]',
  '[role="menuitemcheckbox"]',
  '[role="option"]',
  '[data-slot="list-row"]',
  '[data-slot="item-list-row"]',
  '[data-slot="sidebar-item"]',
  // A screen's own rows that tint on hover.
  '[class*="hover:bg-surface-gray-"]',
].join(', ')
// The framework's buttons lean to the pointer instead (magnetic.ts).
const BUTTON = '.inline-flex.items-center.justify-center.gap-2.transition-colors.shrink-0'
// How long the highlight may have been gone and still glide back from where
// it was, rather than fade in where it lands.
const RETURN = 250

// Lists spread over separate cards that read as one (data-glide-spread, a
// workspace's link cards and quick lists): one highlight for them all,
// drawn over the cards and under the rows (the styles). Within a card it
// glides from row to row as in any list. On its way to another card it keeps
// its whole rounded shape and fades out through the middle of the way, gone
// as it crosses the gap and the cards' headings, and back in full as it
// lands: nothing cuts it, so it never shows a straight edge or a line. Off
// the rows it waits a moment before it fades, for the pointer to cross to
// another card.
const CROSS = 120

// In such a list the glide takes longer the further it goes, a row's quick
// step at a row's distance and up to the long glide across the screen (a
// row's step across half the screen read as a snap). With Reduce motion it
// fades, as everywhere.
const TRAVEL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
function duration(distance: number): number {
  return Math.min(0.44, 0.18 + distance / 2500)
}
function travel(distance: number): string {
  if (prefersReducedMotion()) return ''
  const move = duration(distance)
  const moves = ['translate', 'width', 'height', 'border-radius'].map((property) => `${property} ${move}s ${TRAVEL_EASE}`)
  return [...moves, `opacity 0.18s ${TRAVEL_EASE}`].join(', ')
}

interface Glide {
  mark: HTMLElement
  row: HTMLElement | null
  hiddenAt: number
  fade?: number
  /** One highlight over separate cards (data-glide-spread). */
  spread?: boolean
  /** Its way to another card, while it is under way. */
  passing?: Animation
  /** Where the highlight was last put, to tell how far its next move goes. */
  last?: Box
}

/** Where the highlight is seen to stand this moment, part way through a move included. */
interface Standing extends Box {
  opacity: number
}

const glides = new WeakMap<HTMLElement, Glide>()

function rowOf(target: Element | null): HTMLElement | null {
  const row = target?.closest?.<HTMLElement>(ROWS) ?? null
  if (!row || row.matches(BUTTON) || row.closest('[data-glide-own]')) return null
  return row
}

// The list a row belongs to: the framework's own list element, or else the
// nearest container (up to four levels up) holding two rows or more. A row
// on its own keeps its own hover.
function hostOf(row: Element): HTMLElement | null {
  let host = row.parentElement?.closest<HTMLElement>(HOSTS) ?? null
  if (!host) {
    let node = row.parentElement
    for (let level = 0; node && level < 4; level++, node = node.parentElement) {
      if (node.querySelectorAll(ROWS).length > 1) {
        host = node
        break
      }
    }
  }
  return host && !host.closest('[data-glide-own]') ? host : null
}

function glideOf(host: HTMLElement): Glide {
  let glide = glides.get(host)
  if (!glide || !glide.mark.isConnected) {
    const mark = document.createElement('span')
    mark.className = 'ui-glide-mark'
    mark.setAttribute('aria-hidden', 'true')
    // Not an edit, to an editor around the list that watches for changes
    // (the desk's workspaces): it took each move of the highlight for one
    // and read the page's layout again every time.
    mark.dataset.mutationFree = 'true'
    // Marked hidden (and drawn all the same, controls.css) so the list's
    // spacing and dividing rules, which pass over hidden children, do not
    // count it: put first in a spaced group, it shifted the rows down.
    mark.hidden = true
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
    host.dataset.glideHost = ''
    host.prepend(mark)
    glide = { mark, row: null, hiddenAt: -Infinity, spread: host.hasAttribute('data-glide-spread') }
    glides.set(host, glide)
  }
  return glide
}

function standing(mark: HTMLElement): Standing {
  const style = getComputedStyle(mark)
  const [x, y] = style.translate.split(' ').map((value) => parseFloat(value) || 0)
  return {
    x: x ?? 0,
    y: y ?? 0,
    width: parseFloat(style.width) || 0,
    height: parseFloat(style.height) || 0,
    radius: style.borderTopLeftRadius,
    opacity: Number(style.opacity),
  }
}

/**
 * Where a row is laid out inside its list, ignoring transforms: a menu or a
 * dialog that scales in as it opens would otherwise give a highlight the
 * size of the row mid-animation, too small once it has opened.
 */
function offsetIn(host: HTMLElement, row: HTMLElement) {
  let x = 0
  let y = 0
  let node: HTMLElement | null = row
  while (node && node !== host) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  if (node === host) return { x, y }
  const from = host.getBoundingClientRect()
  const to = row.getBoundingClientRect()
  return { x: to.left - from.left - host.clientLeft + host.scrollLeft, y: to.top - from.top - host.clientTop + host.scrollTop }
}

// Where a row stands in its list, its size and its corners, all read before
// the highlight is written to: a reading after a write had the browser work
// out the page's styles again, several times for each row reached.
interface Box {
  x: number
  y: number
  width: number
  height: number
  radius: string
}

function measure(host: HTMLElement, row: HTMLElement): Box {
  const { x, y } = offsetIn(host, row)
  const radius = getComputedStyle(row).borderTopLeftRadius
  return { x, y, width: row.offsetWidth, height: row.offsetHeight, radius: radius && radius !== '0px' ? radius : '0.5rem' }
}

/** Puts the highlight on a row's box; a smooth move goes on the given transition, or the styles' own. */
function place(glide: Glide, box: Box, smooth: boolean, transition = '') {
  const { mark } = glide
  mark.style.transition = smooth ? transition : 'none'
  mark.style.translate = `${box.x}px ${box.y}px`
  mark.style.width = `${box.width}px`
  mark.style.height = `${box.height}px`
  mark.style.borderRadius = box.radius
  if (!smooth) {
    // Lands at once (its own styles are settled, not the page's layout),
    // then fades in on the styles' transition.
    void getComputedStyle(mark).translate
    mark.style.transition = ''
  }
  mark.style.opacity = '1'
}

/** Whether a list's highlight is showing, or left so lately it may glide back. */
function recent(glide: Glide): boolean {
  return glide.row !== null && (glide.hiddenAt === 0 || performance.now() - glide.hiddenAt < RETURN)
}

/** A point part of the way from one box to another. */
function between(from: Box, to: Box, part: number): Box {
  const at = (a: number, b: number) => a + (b - a) * part
  return { x: at(from.x, to.x), y: at(from.y, to.y), width: at(from.width, to.width), height: at(from.height, to.height), radius: to.radius }
}

/**
 * Takes a spread list's highlight from where it stands to a row on one
 * animation: to another card fading out through the middle third of the way
 * and back in as it lands; the rest of a way cut short, without the fade.
 * The highlight's own styles are put on the row first, still, and the
 * animation shows the way there over them.
 */
function pass(glide: Glide, from: Standing, to: Box, dip: boolean) {
  const { mark } = glide
  mark.style.transition = 'none'
  mark.style.translate = `${to.x}px ${to.y}px`
  mark.style.width = `${to.width}px`
  mark.style.height = `${to.height}px`
  mark.style.borderRadius = to.radius
  mark.style.opacity = '1'
  if (prefersReducedMotion()) {
    void getComputedStyle(mark).translate
    mark.style.transition = ''
    return
  }
  const frame = (box: Box, opacity: number, offset?: number): Keyframe => ({
    translate: `${box.x}px ${box.y}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    borderRadius: box.radius,
    opacity,
    ...(offset === undefined ? {} : { offset }),
  })
  const frames = dip
    ? [frame(from, from.opacity), frame(between(from, to, 1 / 3), 0, 1 / 3), frame(between(from, to, 2 / 3), 0, 2 / 3), frame(to, 1)]
    : [frame(from, from.opacity), frame(to, 1)]
  const animation = mark.animate(frames, { duration: duration(Math.hypot(to.x - from.x, to.y - from.y)) * 1000, easing: TRAVEL_EASE })
  glide.passing = animation
  animation.addEventListener('finish', () => {
    if (glide.passing !== animation) return
    glide.passing = undefined
    mark.style.transition = ''
  })
}

function show(row: HTMLElement) {
  const host = hostOf(row)
  if (!host) return
  const glide = glideOf(host)
  clearTimeout(glide.fade)
  if (glide.row === row && glide.hiddenAt === 0) return
  // Everything is read before anything is written (measure).
  const box = measure(host, row)
  const smooth = recent(glide)
  const across = !!glide.spread && smooth && !!glide.row && glide.row.parentElement !== row.parentElement
  const from = across || glide.passing ? standing(glide.mark) : null
  // Written once: an editor around the list takes any write for an edit.
  if (!row.hasAttribute('data-glide-row')) row.dataset.glideRow = ''
  const distance = smooth && glide.last ? Math.hypot(box.x - glide.last.x, box.y - glide.last.y) : 0
  glide.row = row
  glide.hiddenAt = 0
  glide.last = box
  if (glide.passing) {
    glide.passing.cancel()
    glide.passing = undefined
  }
  if (from) return pass(glide, from, box, across)
  place(glide, box, smooth, glide.spread && smooth ? travel(distance) : '')
}

function hide(host: HTMLElement) {
  const glide = glides.get(host)
  if (!glide || glide.hiddenAt !== 0) return
  // A menu row still marked as current (the keyboard's) keeps it.
  if (host.querySelector('[data-highlighted]')) return
  glide.hiddenAt = performance.now()
  if (!glide.spread) {
    glide.mark.style.opacity = '0'
    return
  }
  clearTimeout(glide.fade)
  const fade = () => {
    // Left for the page rather than another card: the styles' own fade.
    glide.mark.style.transition = ''
    glide.mark.style.opacity = '0'
  }
  glide.fade = window.setTimeout(() => {
    // On its way to a card still, it fades once it lands.
    if (glide.passing) glide.passing.finished.then(() => glide.hiddenAt !== 0 && fade(), () => {})
    else fade()
  }, CROSS)
}

// Scrolling moves the rows under a pointer that stays still, and browsers
// only send the pointer's enter and leave events once it moves again, so a
// highlight (here or in a GlideList) stayed on the row it was on. The
// pointer's place is kept; after a scroll, what is under it now is told the
// pointer arrived and what it was over is told it left, as a move would.
let pointerAt: { x: number; y: number; target: Element } | null = null
let scrollFrame = 0

function boundary(type: string, target: Element, related: Element | null, bubbles: boolean) {
  const { x, y } = pointerAt!
  target.dispatchEvent(new PointerEvent(type, { bubbles, composed: bubbles, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y, relatedTarget: related }))
}

function followScroll() {
  scrollFrame = 0
  if (!pointerAt) return
  const now = document.elementFromPoint(pointerAt.x, pointerAt.y)
  const was = pointerAt.target
  if (!now || now === was) return
  pointerAt.target = now
  if (was.isConnected) {
    boundary('pointerout', was, now, true)
    // Leave every element it was in that it is not in now, innermost first.
    for (let node: Element | null = was; node && !node.contains(now); node = node.parentElement) boundary('pointerleave', node, now, false)
  }
  boundary('pointerover', now, was, true)
}

/** Makes the framework's lists of rows glide their hover, as GlideList does. */
export function installGlide(root: Document = document) {
  root.addEventListener(
    'pointermove',
    (event) => {
      pointerAt = event.pointerType === 'touch' ? null : { x: event.clientX, y: event.clientY, target: event.target as Element }
    },
    { passive: true, capture: true },
  )
  root.documentElement.addEventListener('pointerleave', () => (pointerAt = null), { passive: true })
  root.addEventListener(
    'scroll',
    () => {
      if (pointerAt && !scrollFrame) scrollFrame = requestAnimationFrame(followScroll)
    },
    { passive: true, capture: true },
  )
  root.addEventListener(
    'pointerover',
    (event) => {
      if (event.pointerType === 'touch') return
      const target = event.target as Element | null
      const row = rowOf(target)
      if (row) show(row)
      else {
        // A spread list has other things between its rows (its cards'
        // headings, the gaps, other cards), and off its rows its highlight
        // goes.
        const host = target?.closest?.<HTMLElement>('[data-glide-spread]')
        if (host) hide(host)
      }
    },
    { passive: true },
  )
  root.addEventListener(
    'pointerout',
    (event) => {
      const host = (event.target as Element | null)?.closest?.<HTMLElement>('[data-glide-host]')
      if (host && !host.contains(event.relatedTarget as Node | null)) hide(host)
    },
    { passive: true },
  )
  // The keyboard's current row in a menu, a select or a combobox.
  new MutationObserver((records) => {
    for (const record of records) {
      const row = record.target as HTMLElement
      if (!row.matches?.(ROWS) || rowOf(row) !== row) continue
      if (row.hasAttribute('data-highlighted')) show(row)
      else {
        const host = hostOf(row)
        if (host && !host.matches(':hover')) hide(host)
      }
    }
  }).observe(root.body, { subtree: true, attributes: true, attributeFilter: ['data-highlighted'] })
}
