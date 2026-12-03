// The magnetic pull of the controls: an element leans a little towards the
// pointer and settles back when the pointer leaves. It is built so the lean
// never reads as the layout moving or the text shimmering:
//
// - The movement is a browser animation of `translate`, eased and run off
//   the main thread, retargeted as the pointer moves (at most once a frame),
//   so it glides on the graphics chip instead of being repainted frame by
//   frame (which made text snap between pixels).
// - The pull is measured from where the element rests, not from where it
//   has leaned to, so it does not chase itself and wobble at the edges.
// - Small controls lean less than large ones (at most 8% of their size).
// - Pressing keeps the lean, so the control does not slide out from under
//   the cursor at the moment of the click.
// - Parts that belong together (the two halves of a split button, marked
//   data-magnetic-group) lean as one, so the gap between them never changes.
// - Scrolling, leaving the window or switching away settles everything, so
//   nothing is left leaning under a pointer that has moved on.
//
//   <button v-magnetic>…</button>        leans up to 2.5px
//   <a v-magnetic="4">…</a>              leans up to 4px
//
// `translate` composes with any transform the element already has and never
// moves the layout. Touch is ignored. Readers who ask for less motion, on
// their device or with Reduce motion (Settings, Custom corner), never get it.
//
// It is off until a person turns it on (Settings, Custom corner, Magnetic
// buttons); the choice is kept in the browser, and the desk follows it.
import { ref, watch, type Directive } from 'vue'
import { readPreference, writePreference } from './lib/storage'
import { motionReduced } from './motion'
import { prefersReducedMotion } from './spring'

/** Whether controls lean to the pointer; off unless the person turned it on. */
export const magneticOn = ref(readPreference<boolean>('magnetic', false) === true)

export function setMagnetic(on: boolean) {
  magneticOn.value = on
  writePreference('magnetic', on)
}

/** Takes the switch again from the browser, as another tab left it. */
export function reloadMagnetic() {
  magneticOn.value = readPreference<boolean>('magnetic', false) === true
}

const still = () => !magneticOn.value || prefersReducedMotion()

const FURTHEST = 2.5
// A control leans at most this share of its smaller side.
const SHARE = 0.08
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const FOLLOW = 280
const SETTLE = 450

interface Lean {
  animation: Animation | null
  /** Where it is heading, in pixels. */
  to: { x: number; y: number }
}

const leans = new WeakMap<HTMLElement, Lean>()
const leaning = new Set<HTMLElement>()

/** The element that moves: the group a part belongs to, or the part itself. */
function mover(el: HTMLElement): HTMLElement {
  return el.closest<HTMLElement>('[data-magnetic-group]') ?? el
}

/** Where the element has leaned to at this moment, mid-animation included. */
function offset(target: HTMLElement): { x: number; y: number } {
  const value = getComputedStyle(target).translate
  if (!value || value === 'none') return { x: 0, y: 0 }
  const [x = '0', y = '0'] = value.split(' ')
  return { x: parseFloat(x) || 0, y: parseFloat(y) || 0 }
}

function glide(target: HTMLElement, x: number, y: number, duration: number) {
  let lean = leans.get(target)
  if (!lean) {
    lean = { animation: null, to: { x: 0, y: 0 } }
    leans.set(target, lean)
  }
  if (Math.abs(lean.to.x - x) < 0.1 && Math.abs(lean.to.y - y) < 0.1) return
  if (!lean.animation && x === 0 && y === 0) return
  const from = offset(target)
  lean.to = { x, y }
  const previous = lean.animation
  const animation = target.animate([{ translate: `${from.x}px ${from.y}px` }, { translate: `${x}px ${y}px` }], {
    duration,
    easing: EASE,
    fill: 'forwards',
  })
  // The new one starts where the old one was, so nothing jumps between them.
  previous?.cancel()
  lean.animation = animation
  if (x === 0 && y === 0) {
    leaning.delete(target)
    const settled = lean
    animation.onfinish = () => {
      if (settled.animation !== animation) return
      animation.cancel()
      settled.animation = null
    }
  } else {
    leaning.add(target)
  }
}

/** Leans the target towards the pointer, measured from where it rests. */
function follow(target: HTMLElement, pointer: { clientX: number; clientY: number }, furthest: number) {
  const box = target.getBoundingClientRect()
  const now = offset(target)
  const left = box.left - now.x
  const top = box.top - now.y
  const reach = Math.min(furthest, Math.min(box.width, box.height) * SHARE)
  const pull = (distance: number, half: number) => {
    const share = Math.min(Math.max(distance / (half || 1), -1), 1)
    const value = Math.round(share * reach * 10) / 10
    // Leaning less than a quarter of a pixel is not worth moving for.
    return Math.abs(value) < 0.25 ? 0 : value
  }
  glide(target, pull(pointer.clientX - (left + box.width / 2), box.width / 2), pull(pointer.clientY - (top + box.height / 2), box.height / 2), FOLLOW)
}

function settle(target: HTMLElement | null) {
  if (target) glide(target, 0, 0, SETTLE)
}

function settleAll() {
  for (const target of Array.from(leaning)) settle(target)
}

/** Puts a control back where it rests at once, without settling on the curve. */
function rest(target: HTMLElement) {
  leans.get(target)?.animation?.cancel()
  leans.delete(target)
  leaning.delete(target)
}

/**
 * Whether a control holds an open menu: an older dropdown's group or toggle,
 * whose menu opens inside it (the sort pill's, inside the button itself).
 */
function holdsOpenMenu(el: HTMLElement): boolean {
  return el.matches('.dropdown.show, .dropup.show, .btn-group.show') || el.querySelector('.dropdown-menu.show') !== null
}

/** Calls `run` with the latest pointer at most once a frame; `cancel` drops
 * a pending call (the pointer left before the frame came). */
function perFrame(run: (event: PointerEvent) => void) {
  let latest: PointerEvent | null = null
  let frame = 0
  const call = (event: PointerEvent) => {
    latest = event
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (latest) run(latest)
      latest = null
    })
  }
  call.cancel = () => {
    cancelAnimationFrame(frame)
    frame = 0
    latest = null
  }
  return call
}

// Elements with their own v-magnetic, which the page-wide listener leaves alone.
const directed = new WeakMap<HTMLElement, { furthest: number; move: ReturnType<typeof perFrame>; leave: (event: PointerEvent) => void }>()

// Every framework Button (its base classes mark it), the rows of menus and
// the options of selects, and anything marked data-magnetic, without a
// directive on each.
const AUTO = [
  ':is(button, a).inline-flex.items-center.justify-center.gap-2.transition-colors.shrink-0',
  "[role='menuitem']",
  "[role='menuitemradio']",
  "[role='menuitemcheckbox']",
  "[role='option']",
  '[data-magnetic]',
].join(', ')

/**
 * Makes every button in the app lean to the pointer, as v-magnetic does:
 * one listener for the whole page follows the pointer from button to
 * button, so screens need no change. Elements with their own v-magnetic are
 * left to it. Also settles every lean on scroll, on leaving the window and
 * when the page is hidden.
 */
export function installMagnetic(root: Document = document) {
  let current: HTMLElement | null = null

  const track = perFrame((event) => {
      if (event.pointerType === 'touch' || still()) return
      const el = (event.target as Element | null)?.closest?.<HTMLElement>(AUTO) ?? null
      const usable = el && el.isConnected && !directed.has(el) && !(el as HTMLButtonElement).disabled && !el.matches('[aria-disabled="true"], [data-disabled]') ? el : null
      const found = usable ? mover(usable) : null
      // A control holding an open menu keeps still, and its menu with it: a
      // menu that swayed under the pointer was harder to choose from, and
      // while the lean ran the browser could draw it under the page.
      const target = found && holdsOpenMenu(found) ? null : found
      if (found && found !== target) rest(found)
      if (target !== current) {
        settle(current)
        current = target
      }
      if (target) follow(target, event, FURTHEST)
  })
  root.addEventListener('pointermove', track, { passive: true })
  // A click that opens a leaning control's menu puts it at rest at once,
  // before the pointer moves on (the menu is open by the next frame).
  root.addEventListener(
    'click',
    () =>
      requestAnimationFrame(() => {
        if (!current || !holdsOpenMenu(current)) return
        rest(current)
        current = null
      }),
    { passive: true },
  )
  const drop = () => {
    track.cancel()
    settleAll()
    current = null
  }
  root.addEventListener('scroll', drop, { capture: true, passive: true })
  root.documentElement.addEventListener('pointerleave', drop)
  window.addEventListener('blur', drop)
  root.addEventListener('visibilitychange', drop)
  // Motion reduced, or the switch turned off, while a control leans: it
  // settles back at once.
  watch(motionReduced, (reduced) => reduced && drop())
  watch(magneticOn, (on) => !on && drop())
}

export const vMagnetic: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    const entry = {
      furthest: binding.value ?? FURTHEST,
      move: perFrame((event: PointerEvent) => {
        if (event.pointerType === 'touch' || !el.isConnected) return
        if (still()) return settle(mover(el))
        follow(mover(el), event, entry.furthest)
      }),
      leave(event: PointerEvent) {
        if (event.pointerType === 'touch') return
        entry.move.cancel()
        const target = mover(el)
        // Moving from one part of a group to the next keeps the group leaning.
        const next = event.relatedTarget instanceof Element ? event.relatedTarget : null
        if (target !== el && next && target.contains(next)) return
        settle(target)
      },
    }
    el.addEventListener('pointermove', entry.move)
    el.addEventListener('pointerleave', entry.leave)
    directed.set(el, entry)
  },
  updated(el, binding) {
    const entry = directed.get(el)
    if (entry) entry.furthest = binding.value ?? FURTHEST
  },
  beforeUnmount(el) {
    const entry = directed.get(el)
    if (!entry) return
    el.removeEventListener('pointermove', entry.move)
    el.removeEventListener('pointerleave', entry.leave)
    entry.move.cancel()
    directed.delete(el)
    const lean = leans.get(el)
    lean?.animation?.cancel()
    leans.delete(el)
    leaning.delete(el)
  },
}
