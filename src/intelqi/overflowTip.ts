// Text cut short with an ellipsis shows the whole of itself in a small tip
// when the pointer rests on it or it takes the keyboard's focus, so nothing
// is lost to a narrow column. Any element that truncates (.truncate,
// .text-ellipsis, a line clamp) and is cut short at that moment qualifies;
// fields, and text that carries its own title, do not. One tip serves
// the page, drawn like the sidebar's (ui.css, .ui-tip): above the text,
// lined up with its start, or below when there is no room above. It is for
// the eye only; readers already get the whole text.
//
// The text is found by what lies under the pointer, not by what the pointer
// hits: a table row's link stretches over the whole row, above its cells.
const CUT = '.truncate, .text-ellipsis, [class*="line-clamp-"]'
const WAIT = 350

let tip: HTMLElement | null = null
let shownFor: HTMLElement | null = null
let waitingFor: HTMLElement | null = null
let timer = 0
let frame = 0

// Whether the ellipsis is showing. The scroll sizes are whole pixels, so a
// text over by a fraction of one (which still gets its ellipsis) is caught
// by measuring the text itself against the room inside the box.
function cutShort(element: HTMLElement): boolean {
  // A clamped text is cut short when a further line is hidden, not when its
  // letters' tails reach a pixel or two past a tight line.
  if (element.matches('[class*="line-clamp-"]')) {
    const line = parseFloat(getComputedStyle(element).lineHeight) || 16
    if (element.scrollHeight - element.clientHeight > line / 2) return true
  }
  if (element.scrollWidth > element.clientWidth) return true
  const style = getComputedStyle(element)
  const room =
    element.getBoundingClientRect().width -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight) -
    parseFloat(style.borderLeftWidth) -
    parseFloat(style.borderRightWidth)
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect().width > room + 0.25
}

// Fields, and text that names itself in its own title (the browser shows
// that), are left alone.
function usable(element: HTMLElement): boolean {
  return !element.matches('input, textarea, select, [title]') && !element.closest('[data-no-tip]')
}

/** The cut-short text under a point, through anything laid over it. */
function under(x: number, y: number): HTMLElement | null {
  for (const element of document.elementsFromPoint(x, y)) {
    if (element === tip || !(element instanceof HTMLElement)) continue
    if (element.matches(CUT) && usable(element) && cutShort(element)) return element
  }
  return null
}

// The other texts cut short beside it (a row's title and the line under it,
// a card's name and description) come along in the same tip, in their order
// on the page, the first as it is and the rest a little quieter.
const GROUP = "[data-slot='list-cell'], [data-tip-group], li, [data-glide]"
function linesFor(element: HTMLElement): HTMLElement[] {
  const group = element.closest<HTMLElement>(GROUP)
  if (!group) return [element]
  const lines = Array.from(group.querySelectorAll<HTMLElement>(CUT)).filter((line) => line === element || (usable(line) && cutShort(line)))
  // A cut text inside another one is already in it.
  const outer = lines.filter((line) => !lines.some((other) => other !== line && other.contains(line)))
  return outer.length ? outer : [element]
}

function place(element: HTMLElement) {
  if (!tip) {
    tip = document.createElement('div')
    tip.className = 'ui-tip'
    tip.setAttribute('aria-hidden', 'true')
    document.body.appendChild(tip)
  }
  tip.replaceChildren(
    ...linesFor(element).map((line) => {
      const row = document.createElement('div')
      row.textContent = (line.innerText || line.textContent || '').trim()
      return row
    }),
  )
  const box = element.getBoundingClientRect()
  const own = tip.getBoundingClientRect()
  const margin = 12
  const rtl = getComputedStyle(element).direction === 'rtl'
  const start = rtl ? box.right - own.width + 8 : box.left - 8
  const left = Math.min(Math.max(margin, start), window.innerWidth - own.width - margin)
  const above = box.top - own.height - 6
  tip.style.left = `${left}px`
  tip.style.top = `${above >= margin ? above : box.bottom + 6}px`
  tip.dataset.side = above >= margin ? 'above' : 'below'
  tip.dataset.shown = ''
  shownFor = element
}

function hide() {
  window.clearTimeout(timer)
  shownFor = null
  waitingFor = null
  if (tip) delete tip.dataset.shown
}

function soon(element: HTMLElement) {
  hide()
  waitingFor = element
  timer = window.setTimeout(() => {
    waitingFor = null
    if (element.isConnected && cutShort(element)) place(element)
  }, WAIT)
}

function track(x: number, y: number) {
  const element = under(x, y)
  if (element && (element === shownFor || element === waitingFor)) return
  if (element) soon(element)
  else hide()
}

/** Shows the whole text of anything cut short, on hover and on focus. */
export function installOverflowTips(root: Document = document) {
  root.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch' || frame) return
      const { clientX, clientY } = event
      frame = requestAnimationFrame(() => {
        frame = 0
        track(clientX, clientY)
      })
    },
    { passive: true },
  )
  root.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) hide()
  })
  root.addEventListener('focusin', (event) => {
    const target = event.target instanceof HTMLElement ? event.target : null
    const element = target?.matches(CUT) ? target : target?.querySelector<HTMLElement>(CUT)
    if (element && usable(element) && cutShort(element)) soon(element)
    else hide()
  })
  root.addEventListener('focusout', hide)
  root.addEventListener('pointerdown', hide, true)
  root.addEventListener('scroll', hide, true)
  root.addEventListener('keydown', (event) => event.key === 'Escape' && hide())
}
