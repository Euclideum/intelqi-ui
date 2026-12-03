// A scrolling list that turns like a dial, as a directive: rows shrink and
// fade as they near the top or the bottom edge and come back to full size as
// they move to the middle, so the list seems to roll away at its ends rather
// than be cut off by a line.
//
//   <div v-dial class="overflow-y-auto">…</div>
//   <div v-dial="'[data-row]'" class="overflow-y-auto">…</div>
//
// The value names the rows (a selector); without one, the quick search's
// rows and group names. An edge only takes hold once there is more past it:
// at the very top the first rows are full size, and so the last at the very
// bottom. Still for anyone who asks for less motion (spring.ts).
import type { Directive } from 'vue'
import { prefersReducedMotion } from './spring'

// How far from an edge, in pixels, a row starts to shrink (never more than a
// third of the list's height), and how small and faint it gets at the edge.
const ZONE = 48
const SHRINK = 0.04
const FADE = 0.25
const ROWS = "[data-slot='command-palette-item'], [data-slot='command-palette-group-label']"

interface Dial {
  draw: () => void
  resize: ResizeObserver
  rows: MutationObserver
  frame: number
}
const dials = new WeakMap<HTMLElement, Dial>()

function turn(el: HTMLElement, selector: string) {
  const still = prefersReducedMotion()
  const box = el.getBoundingClientRect()
  const zone = Math.min(ZONE, box.height / 3)
  if (zone <= 0) return
  const above = Math.min(1, el.scrollTop / zone)
  const below = Math.min(1, (el.scrollHeight - el.clientHeight - el.scrollTop) / zone)
  for (const row of el.querySelectorAll<HTMLElement>(selector)) {
    const own = row.getBoundingClientRect()
    const centre = own.top + own.height / 2 - box.top
    const top = Math.max(0, 1 - centre / zone) * above
    const bottom = Math.max(0, 1 - (box.height - centre) / zone) * below
    const near = still ? 0 : Math.min(1, Math.max(top, bottom))
    if (near < 0.01) {
      row.style.scale = ''
      row.style.opacity = ''
      continue
    }
    // Eased at both ends, so a row neither starts nor stops shrinking abruptly.
    const eased = near * near * (3 - 2 * near)
    row.style.scale = String(1 - SHRINK * eased)
    row.style.opacity = String(1 - FADE * eased)
  }
}

export const vDial: Directive<HTMLElement, string | undefined> = {
  mounted(el, binding) {
    const selector = binding.value || ROWS
    const dial: Dial = {
      frame: 0,
      draw: () => {
        cancelAnimationFrame(dial.frame)
        dial.frame = requestAnimationFrame(() => turn(el, selector))
      },
      resize: new ResizeObserver(() => dial.draw()),
      rows: new MutationObserver(() => dial.draw()),
    }
    el.addEventListener('scroll', dial.draw, { passive: true })
    dial.resize.observe(el)
    dial.rows.observe(el, { childList: true, subtree: true })
    dials.set(el, dial)
    dial.draw()
  },
  unmounted(el) {
    const dial = dials.get(el)
    if (!dial) return
    cancelAnimationFrame(dial.frame)
    el.removeEventListener('scroll', dial.draw)
    dial.resize.disconnect()
    dial.rows.disconnect()
    dials.delete(el)
  },
}
