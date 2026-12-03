<script setup lang="ts">
// A tab bar holding more tabs than fit. Instead of a scrollbar, a round
// chevron stands at each end that has tabs hidden past it and slides the bar
// along by most of its width; the tabs fade out under it (ui.css,
// .ui-tab-scroller). The framework's TabList goes in the slot and does the
// scrolling, so swiping and the keyboard still move it. The open tab is
// brought into view when the bar appears and whenever another one opens.
//
// It draws the line under the open tab itself (.ui-tab-mark), in place of
// the framework's: that one is measured when the open tab changes or a tab
// is resized, but not when tabs are added, so an editor whose tabs arrive
// with its record left it under the wrong tab. This one is measured again
// whenever anything in the bar changes, and still slides between tabs.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { __ } from './lib/i18n'
import { vMagnetic } from './magnetic'

const root = ref<HTMLElement>()
const before = ref(false)
const after = ref(false)
let list: HTMLElement | null = null
let mark: HTMLElement | null = null
let resize: ResizeObserver | null = null
let changes: MutationObserver | null = null
let frame = 0

function measure() {
  if (!list) return
  // scrollLeft runs negative when the page reads from the end side (rtl).
  const at = Math.abs(list.scrollLeft)
  before.value = at > 1
  after.value = at < list.scrollWidth - list.clientWidth - 1
}

/** Puts the line under the open tab, sliding there once it has been placed. */
function placeMark() {
  frame = 0
  if (!list || !mark) return
  const tab = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
  if (!tab) {
    mark.style.opacity = '0'
    return
  }
  mark.style.translate = `${tab.offsetLeft}px 0`
  mark.style.width = `${tab.offsetWidth}px`
  mark.style.opacity = '1'
  if (!mark.dataset.placed) {
    // The first placement does not slide in from the start of the bar.
    void mark.offsetWidth
    mark.dataset.placed = ''
  }
}

function update() {
  measure()
  if (!frame) frame = requestAnimationFrame(placeMark)
}

// Every tab, as tabs come and go, so a change of width anywhere moves the line.
function watchTabs() {
  if (!list || !resize) return
  resize.disconnect()
  resize.observe(list)
  for (const tab of Array.from(list.querySelectorAll('[role="tab"]'))) resize.observe(tab)
}

function slide(direction: 1 | -1) {
  if (!list) return
  const rtl = getComputedStyle(list).direction === 'rtl'
  list.scrollBy({ left: direction * (rtl ? -1 : 1) * list.clientWidth * 0.7, behavior: 'smooth' })
}

function reveal(smooth: boolean) {
  list
    ?.querySelector<HTMLElement>('[data-slot="tab-trigger"][data-state="active"]')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: smooth ? 'smooth' : 'auto' })
}

onMounted(async () => {
  await nextTick()
  list = root.value?.querySelector<HTMLElement>('[data-slot="tab-list"]') ?? null
  if (!list) return
  mark = document.createElement('span')
  mark.className = 'ui-tab-mark'
  mark.setAttribute('aria-hidden', 'true')
  list.append(mark)
  list.addEventListener('scroll', measure, { passive: true })
  resize = new ResizeObserver(update)
  watchTabs()
  changes = new MutationObserver((records) => {
    if (records.some((record) => record.type === 'attributes' && record.attributeName === 'data-state')) reveal(true)
    if (records.some((record) => record.type === 'childList')) watchTabs()
    update()
  })
  changes.observe(list, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-state'] })
  document.fonts?.ready.then(update).catch(() => {})
  reveal(false)
  update()
})

onBeforeUnmount(() => {
  list?.removeEventListener('scroll', measure)
  resize?.disconnect()
  changes?.disconnect()
  cancelAnimationFrame(frame)
  mark?.remove()
})
</script>

<template>
  <div ref="root" class="ui-tab-scroller relative min-w-0" :data-before="before || undefined" :data-after="after || undefined">
    <slot />
    <button v-show="before" v-magnetic type="button" tabindex="-1" :aria-label="__('Earlier tabs')" class="ui-tab-step start-0" @click="slide(-1)">
      <span class="lucide-chevron-left size-[1.125rem] rtl:-scale-x-100" aria-hidden="true" />
    </button>
    <button v-show="after" v-magnetic type="button" tabindex="-1" :aria-label="__('More tabs')" class="ui-tab-step end-0" @click="slide(1)">
      <span class="lucide-chevron-right size-[1.125rem] rtl:-scale-x-100" aria-hidden="true" />
    </button>
  </div>
</template>
