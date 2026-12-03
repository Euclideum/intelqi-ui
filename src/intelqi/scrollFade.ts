// Soft edges for anything that scrolls, as a directive: the content fades to
// transparent towards an edge it has more beyond (ui.css, .ui-scroll-fade),
// so rows slip away instead of being cut off.
//
//   <div v-scroll-fade class="overflow-y-auto">…</div>
//
// The fade itself is the class alone, driven by the list's own scroll; the
// directive adds it and also marks whether the content really overflows, so
// a list that fits but for a pixel or two of rounding shows no scrollbar.
import type { Directive } from 'vue'

interface Fade {
  resize: ResizeObserver
  children: MutationObserver
}

const fades = new WeakMap<HTMLElement, Fade>()

export const vScrollFade: Directive<HTMLElement> = {
  mounted(el) {
    const update = () => {
      // A pixel or two over, from rounding at some display scales, is not
      // worth a scrollbar.
      el.dataset.overflowing = String(el.scrollHeight - el.clientHeight > 2)
    }
    // The content can grow or shrink without the scroller changing size.
    const resize = new ResizeObserver(update)
    const watchChildren = () => {
      resize.disconnect()
      resize.observe(el)
      for (const child of Array.from(el.children)) resize.observe(child)
    }
    const children = new MutationObserver(watchChildren)
    children.observe(el, { childList: true })
    watchChildren()
    el.classList.add('ui-scroll-fade')
    fades.set(el, { resize, children })
    update()
  },
  unmounted(el) {
    const fade = fades.get(el)
    if (!fade) return
    fade.resize.disconnect()
    fade.children.disconnect()
    fades.delete(el)
  },
}
