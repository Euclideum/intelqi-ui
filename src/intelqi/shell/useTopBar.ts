// Where the top bar stands, and how much room it needs.
//
// At the very top of a page the bar rests as part of it ("rest"). Once the
// page has moved under it the bar shows over a blurred fade ("shown"); going
// on down past the bar it slides away ("hidden"), and it comes back as soon
// as the reader turns back up. The reader has to mean it: a few pixels each
// way do nothing.
//
// The bar floats over the page, so the page is padded by the bar's height
// (--ui-top-h on the shell).
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { pageKey } from '../lib/pageKey'
import { aiCompact, labelsCompact, searchCompact } from '../topSearch'

export type TopState = 'rest' | 'shown' | 'hidden'

// How far, in pixels, the reader has to scroll back up, or on down, to be
// taken at their word.
const TOP_SHOW = 24
const TOP_HIDE = 48

export function useTopBar(shell: Ref<HTMLElement | null>, viewport: Ref<HTMLElement | null>) {
  const state = ref<TopState>('rest')
  let last = 0
  let turn = 0
  let heading = 0
  let barHeight = 0

  function onScroll() {
    const element = viewport.value
    if (!element) return
    const y = Math.max(0, element.scrollTop)
    if (y === last) return
    const direction = y > last ? 1 : -1
    if (direction !== heading) {
      heading = direction
      turn = last
    }
    last = y
    if (y < 1) {
      state.value = 'rest'
    } else if (state.value === 'rest') {
      state.value = 'shown'
    } else if (state.value === 'shown') {
      if (direction === 1 && y > barHeight && y - turn > TOP_HIDE) state.value = 'hidden'
    } else if (direction === -1 && turn - y > TOP_SHOW) {
      state.value = 'shown'
    }
  }

  // The page header lives in the first child of the framework's content
  // area; its height goes to the shell as a variable.
  //
  // When the bar's controls no longer fit on one line it takes a second;
  // then it folds, a step at a time: first the Qiva AI pill to its sign,
  // then the search to a round button, then the page's New button to "New". Each step opens out again only once
  // the bar is wider than where it folded by more than the room it gave,
  // so a step never takes turns with the line it saved. The folds carry from
  // page to page, so a new page does not take a second line for a moment.
  let observer: ResizeObserver | null = null
  let aiFoldedAt = 0
  let searchFoldedAt = 0
  let labelsFoldedAt = 0
  function measure() {
    const root = shell.value
    if (!root) return
    const header = root.querySelector<HTMLElement>('[data-slot="desktop-shell-content"] > :first-child')
    barHeight = header?.offsetHeight ?? 0
    root.style.setProperty('--ui-top-h', `${barHeight}px`)
    const bar = header?.firstElementChild as HTMLElement | null
    if (!header || !bar || !window.matchMedia('(min-width: 62rem)').matches) return
    const style = getComputedStyle(bar)
    const oneLine = parseFloat(style.minHeight) || 0
    const em = parseFloat(style.fontSize) || 14
    const width = header.clientWidth
    // A second line adds at least the height of a control (3em); a few pixels
    // over the bar's least height are still one line.
    const twoLines = oneLine > 0 && header.offsetHeight > oneLine + em * 2
    // A switch that belongs on the bar's centre (Home's) pushed aside by the
    // room kept for the shell's controls is short of room as well.
    const centre = bar.querySelector<HTMLElement>('.ui-top-center')
    let pushed = false
    if (centre) {
      const box = header.getBoundingClientRect()
      const own = centre.getBoundingClientRect()
      pushed = Math.abs(own.left + own.width / 2 - (box.left + box.width / 2)) > em / 2
    }
    if ((twoLines || pushed) && !aiCompact.value) {
      aiCompact.value = true
      aiFoldedAt = width
    } else if ((twoLines || pushed) && !searchCompact.value) {
      searchCompact.value = true
      searchFoldedAt = width
    } else if (twoLines && !labelsCompact.value) {
      labelsCompact.value = true
      labelsFoldedAt = width
    } else if (labelsCompact.value && width > labelsFoldedAt + em * 9) {
      // "New assignment" gives back up to some 7em as "New".
      labelsCompact.value = false
    } else if (!labelsCompact.value && searchCompact.value && width > searchFoldedAt + em * 14) {
      // The search gives back 11em folded; opened, it needs that and some.
      searchCompact.value = false
    } else if (!searchCompact.value && aiCompact.value && width > aiFoldedAt + em * 7) {
      // The pill gives back almost 5em.
      aiCompact.value = false
    }
  }
  function observe() {
    observer?.disconnect()
    const root = shell.value
    if (!root || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(measure)
    const header = root.querySelector<HTMLElement>('[data-slot="desktop-shell-content"] > :first-child')
    if (header) observer.observe(header)
    measure()
  }

  watch(
    viewport,
    (element, previous) => {
      previous?.removeEventListener('scroll', onScroll)
      element?.addEventListener('scroll', onScroll, { passive: true })
      last = element?.scrollTop ?? 0
      observe()
    },
    { immediate: true },
  )
  watch(shell, observe)

  // Each page starts with its bar at rest; a dialog over the same page
  // leaves it as it was.
  const route = useRoute()
  watch(
    () => pageKey(route),
    () => {
      state.value = 'rest'
      last = viewport.value?.scrollTop ?? 0
      // The folds stay as they were (a new page measures again, folding
      // further only if it needs to).
      measure()
    },
  )

  onBeforeUnmount(() => {
    viewport.value?.removeEventListener('scroll', onScroll)
    observer?.disconnect()
  })

  return state
}
