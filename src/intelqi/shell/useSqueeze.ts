// The squeeze of the cards.
// Cards round out all four corners on the edge of the view they are nearest,
// more the closer that edge is, and where a card runs under the shell at the
// top or bottom it is cut off along the view's edge with those rounded
// corners, so what shows is always a rounded card, closing to a pill as it
// slips away. Each card carries data-squeeze; its factors and cuts are set
// here from its distance to the view's edges, and the dash-squeeze class
// turns them into radius and clipping.
//
// The view is the shell's scroll region. While it scrolls, the shell is
// marked data-dash-scrolling, so cards hold their shape instead of taking
// their hover shape as each one passes under a still pointer.
//
// A page that scrolls in a region of its own inside the view (a record
// editor's body, a result's list of questions) squeezes its cards against
// that region's edges, as far as they lie inside the view's.
import { onBeforeUnmount, watch, type Ref } from 'vue'
import { prefersReducedMotion } from '../spring'
import { WIDE } from '../breakpoints'

const PROPS = ['--sq-top-f', '--sq-bot-f', '--sq-cut-top', '--sq-cut-bot', '--sq-cut-start', '--sq-cut-end']

/**
 * Where an element is laid out in the document, ignoring transforms. Cards
 * and pages rise into place with a transform; measured as drawn mid-rise, a
 * card would be cut too deep and jump once it landed.
 */
function laidOut(el: HTMLElement) {
  let top = 0
  let left = 0
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop
    left += node.offsetLeft
  }
  return { top, left }
}

export function useSqueeze(shell: Ref<HTMLElement | null>, viewport: Ref<HTMLElement | null>) {
  let frame = 0
  let still = 0
  let scrolling = false
  let observer: ResizeObserver | null = null
  let arrivals: MutationObserver | null = null
  const applied = new WeakMap<HTMLElement, string>()
  // The region a card scrolls in when that is not the view itself; looked up
  // once a card.
  const regions = new WeakMap<HTMLElement, HTMLElement | null>()
  function regionOf(card: HTMLElement, view: HTMLElement): HTMLElement | null {
    const known = regions.get(card)
    if (known !== undefined) return known
    let found: HTMLElement | null = null
    for (let node = card.parentElement; node && node !== view; node = node.parentElement) {
      const overflow = getComputedStyle(node).overflowY
      if (overflow === 'auto' || overflow === 'scroll') {
        found = node
        break
      }
    }
    regions.set(card, found)
    return found
  }

  function update() {
    frame = 0
    const view = viewport.value
    if (!view) return
    const cards = view.querySelectorAll<HTMLElement>('[data-squeeze]')
    if (!cards.length) return
    // Keeping still, cards stay whole. Scrolling no longer reshapes them, so
    // a squeeze set now (on a resize, or as the page's cards land) would stay
    // cut where the view's edge was, hiding the cards that were below it.
    if (prefersReducedMotion()) {
      cards.forEach((card) => {
        if (!applied.has(card)) return
        applied.delete(card)
        PROPS.forEach((prop) => card.style.removeProperty(prop))
      })
      return
    }
    // The view's frame: its rounded box on wide screens; on phones there is
    // none, so the edges are the window's own and nothing is cut.
    const framed = window.matchMedia(WIDE).matches
    const box = view.getBoundingClientRect()
    const top = framed ? box.top : 0
    const bottom = framed ? box.bottom : window.innerHeight
    const frameElement = view.closest<HTMLElement>('[data-slot="desktop-shell-content"]')
    const corner = framed && frameElement ? parseFloat(getComputedStyle(frameElement).borderTopLeftRadius) || 0 : 0
    const rtl = getComputedStyle(view).direction === 'rtl'
    // The factor moves in twentieths, so a card is restyled every twenty-odd
    // pixels of scroll rather than on every one.
    const reach = window.innerHeight * 0.5
    const factor = (distance: number) => Math.round(Math.max(0, Math.min(1, 1 - distance / reach)) * 20) / 20
    const px = (value: number) => `${Math.round(value)}px`
    // Every card is measured before any is restyled, where it is laid out
    // rather than where a transform draws it for now.
    const origin = laidOut(view)
    const rects = Array.from(cards, (card) => {
      const at = laidOut(card)
      const region = regionOf(card, view)
      const cardTop = box.top + at.top - origin.top - view.scrollTop - (region?.scrollTop ?? 0)
      const cardLeft = box.left + at.left - origin.left - view.scrollLeft
      const height = card.offsetHeight
      // The edges the card meets: its own region's where it has one, never
      // past the view's.
      const edges = region?.getBoundingClientRect()
      return {
        top: cardTop,
        left: cardLeft,
        bottom: cardTop + height,
        right: cardLeft + card.offsetWidth,
        height,
        edgeTop: edges ? Math.max(top, edges.top) : top,
        edgeBottom: edges ? Math.min(bottom, edges.bottom) : bottom,
      }
    })

    cards.forEach((card, index) => {
      const rect = rects[index]
      const cut = (overlap: number) => (framed ? Math.min(rect.height, Math.max(0, overlap)) : 0)
      const cutTop = cut(rect.edgeTop - rect.top)
      const cutBot = cut(rect.bottom - rect.edgeBottom)
      // A card slipping out beside one of the view's rounded corners draws in
      // its outer side over the last stretch, so its rounded end nests inside
      // the view's corner instead of being sliced to a point.
      const shown = Math.max(0, rect.height - cutTop - cutBot)
      const tuck = cutTop || cutBot ? Math.max(0, corner - shown / 2) : 0
      const atLeft = framed && rect.left <= box.left + 2 ? tuck : 0
      const atRight = framed && rect.right >= box.right - 2 ? tuck : 0
      const values = [
        `${factor(rect.top - rect.edgeTop)}`,
        `${factor(rect.edgeBottom - rect.bottom)}`,
        px(cutTop),
        px(cutBot),
        px(rtl ? atRight : atLeft),
        px(rtl ? atLeft : atRight),
      ]
      const key = values.join()
      if (applied.get(card) === key) return
      applied.set(card, key)
      PROPS.forEach((prop, at) => card.style.setProperty(prop, values[at]))
    })
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function onScroll() {
    const element = shell.value
    if (element && !scrolling) {
      scrolling = true
      element.dataset.dashScrolling = 'true'
    }
    clearTimeout(still)
    still = window.setTimeout(() => {
      scrolling = false
      if (shell.value) shell.value.dataset.dashScrolling = 'false'
    }, 200)
    // Kept still, this only clears a squeeze left from before the switch.
    schedule()
  }

  watch(
    viewport,
    (element, previous) => {
      previous?.removeEventListener('scroll', onScroll, true)
      observer?.disconnect()
      arrivals?.disconnect()
      if (!element) return
      // Captured, so a region scrolling inside the view is heard as well
      // (scrolling does not bubble).
      element.addEventListener('scroll', onScroll, { passive: true, capture: true })
      if (prefersReducedMotion()) return
      // Picks up cards added on navigation, and any change of layout.
      observer = new ResizeObserver(schedule)
      observer.observe(element)
      if (element.firstElementChild) observer.observe(element.firstElementChild)
      // And cards that arrive with their data inside a region of the page's
      // own, which changes nothing about the view's size.
      arrivals = new MutationObserver(schedule)
      arrivals.observe(element, { childList: true, subtree: true })
      schedule()
    },
    { immediate: true },
  )

  window.addEventListener('resize', schedule)
  // Cards rising into place as their page arrives are measured again once
  // they have landed.
  document.addEventListener('animationend', schedule)

  onBeforeUnmount(() => {
    viewport.value?.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', schedule)
    document.removeEventListener('animationend', schedule)
    observer?.disconnect()
    arrivals?.disconnect()
    clearTimeout(still)
    if (frame) cancelAnimationFrame(frame)
  })

  return { refresh: schedule }
}
