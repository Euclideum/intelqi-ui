// Buttons that come and go. A button that was not on the page and then
// appears (Previous, once there is a question to go back to; Clear answer,
// once there is an answer) arrives out of a blur and into focus, in place and
// at full size: it snaps most of the way into focus at once, then settles
// the last of the blur. One that goes away leaves into a blur the same way,
// quicker. Installed once for the whole app, like the lean to the pointer
// (magnetic.ts): no screen asks for it.
//
// Only a button that comes or goes on its own counts: the node the page
// added or took away is the button itself, or a wrapper holding nothing but
// it. A button that arrives as part of something larger (a page, a dialog, a
// menu, a list's rows) comes with that, as before, and so does a whole batch
// of buttons at once. One that is only moved (a reordered list) is left
// alone, and so is one that has a transition of its own for coming or going.
// `data-no-appear` on a button or anything around it opts out.
//
// A button the page has removed is gone, so its going is played by a copy:
// put back where the button was, taken out of the layout (so whatever takes
// its place does not wait for it), unreachable by pointer, keyboard and
// screen readers, and removed once it has faded.
import { deviceReducesMotion, motionReduced } from './motion'

const BUTTON = 'button, [role="button"], a.inline-flex.items-center.justify-center.gap-2.transition-colors.shrink-0'
/** More than this many at once is a list filling or emptying, not a button appearing. */
const MOST = 4
const BLUR = 'blur(16px)'
const ARRIVE: KeyframeAnimationOptions = { duration: 1300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
const LEAVE: KeyframeAnimationOptions = { duration: 320, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }

// Elements that ran a leaving transition of their own (Vue's Transition marks
// them `…-leave-active`): they have already gone their own way.
const wentAlone = new WeakSet<Element>()
const classesOf = (el: Element) => (typeof el.className === 'string' ? el.className : '')

function hasOwnText(el: Element): boolean {
  return [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== '')
}

/** Whether the node is a button, or a wrapper holding nothing but one. */
function isLoneButton(node: HTMLElement): boolean {
  let el: Element | null = node
  for (let depth = 0; el && depth < 3; depth += 1) {
    if (el.matches(BUTTON)) return true
    el = el.childElementCount === 1 && !hasOwnText(el) ? el.firstElementChild : null
  }
  return false
}

function still(): boolean {
  return motionReduced.value || deviceReducesMotion() || document.visibilityState !== 'visible'
}

function arrive(node: HTMLElement) {
  node.animate({ opacity: [0, Number(getComputedStyle(node).opacity)], filter: [BLUR, 'blur(0px)'] }, ARRIVE)
}

/** Puts a copy of a removed button back where it was, out of the layout, and returns it. */
function ghostOf(node: HTMLElement, record: MutationRecord): HTMLElement | null {
  const parent = record.target
  if (!(parent instanceof HTMLElement)) return null
  const ghost = node.cloneNode(true) as HTMLElement
  ghost.setAttribute('data-ghost', '')
  ghost.setAttribute('aria-hidden', 'true')
  ghost.setAttribute('inert', '')
  for (const el of [ghost, ...ghost.querySelectorAll('[id]')]) el.removeAttribute('id')
  const next = record.nextSibling?.parentNode === parent ? record.nextSibling : record.previousSibling?.parentNode === parent ? record.previousSibling.nextSibling : null
  parent.insertBefore(ghost, next)
  return ghost
}

function onChange(records: MutationRecord[]) {
  if (still()) return
  const added = new Set<HTMLElement>()
  const removed = new Map<HTMLElement, MutationRecord>()
  for (const record of records) {
    for (const node of record.addedNodes) if (node instanceof HTMLElement) added.add(node)
    for (const node of record.removedNodes) if (node instanceof HTMLElement) removed.set(node, record)
  }
  // Taken away and put back in the same breath is a move, not a coming or a going.
  const arriving = [...added].filter(
    (node) =>
      !removed.has(node) &&
      node.isConnected &&
      !node.hasAttribute('data-ghost') &&
      !/-enter-(?:active|from)\b/.test(classesOf(node)) &&
      !node.closest('[data-no-appear]') &&
      isLoneButton(node),
  )
  const leaving = [...removed].filter(
    ([node, record]) =>
      !added.has(node) &&
      !node.isConnected &&
      record.target.isConnected &&
      !node.hasAttribute('data-ghost') &&
      !wentAlone.has(node) &&
      !node.closest('[data-no-appear]') &&
      !(record.target instanceof Element && record.target.closest('[data-no-appear], [inert]')) &&
      isLoneButton(node),
  )

  if (leaving.length && leaving.length <= MOST) {
    // The copies are measured where the buttons stood: with whatever arrived
    // in their place held out of the layout for the measuring.
    const shown = arriving.map((node) => [node, node.style.display] as const)
    for (const [node] of shown) node.style.display = 'none'
    const ghosts = leaving.map(([node, record]) => ghostOf(node, record)).filter((ghost): ghost is HTMLElement => ghost !== null)
    const places = ghosts.map((ghost) => ({ x: ghost.offsetLeft, y: ghost.offsetTop, width: ghost.offsetWidth, height: ghost.offsetHeight, opacity: Number(getComputedStyle(ghost).opacity) }))
    ghosts.forEach((ghost, index) => {
      const place = places[index]
      Object.assign(ghost.style, { position: 'absolute', left: `${place.x}px`, top: `${place.y}px`, width: `${place.width}px`, height: `${place.height}px`, margin: '0', pointerEvents: 'none' })
    })
    for (const [node, display] of shown) node.style.display = display
    ghosts.forEach((ghost, index) => {
      const gone = () => ghost.remove()
      ghost.animate({ opacity: [places[index].opacity, 0], filter: ['blur(0px)', BLUR] }, LEAVE).finished.then(gone, gone)
    })
  }
  if (arriving.length <= MOST) arriving.forEach(arrive)
}

export function installAppear(root: Document = document) {
  if (typeof MutationObserver === 'undefined' || !root.body) return
  const note = (event: Event) => {
    const el = event.target
    if (el instanceof Element && /-leave-active\b/.test(classesOf(el))) wentAlone.add(el)
  }
  root.addEventListener('animationstart', note, true)
  root.addEventListener('transitionrun', note, true)
  new MutationObserver(onChange).observe(root.body, { childList: true, subtree: true })
}
