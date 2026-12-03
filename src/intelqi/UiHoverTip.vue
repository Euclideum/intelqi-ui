<script setup lang="ts">
// A few lines of detail that come up under their trigger when the pointer
// rests on it or it takes the keyboard's focus, drawn as the app's tip in
// the panel colour (ui.css, .ui-tip.ui-tip-light): small, lit from above,
// rising into place. It goes when the pointer leaves, on blur and on
// Escape, and turns to sit above the trigger when there is no room below.
// It is for the eye: the trigger carries the same words for readers.
//
//   <UiHoverTip>
//     <button …>…</button>
//     <template #tip>…</template>
//   </UiHoverTip>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { usePortalTarget } from '../composables/usePortalTarget'

const props = withDefaults(defineProps<{ delay?: number }>(), { delay: 250 })

const host = ref<HTMLElement | null>(null)
const tip = ref<HTMLElement | null>(null)
const open = ref(false)
const placed = ref(false)
const place = ref<Record<string, string>>({})
let timer = 0

function show() {
  window.clearTimeout(timer)
  timer = window.setTimeout(async () => {
    open.value = true
    placed.value = false
    await nextTick()
    position()
  }, props.delay)
}

function hide() {
  window.clearTimeout(timer)
  open.value = false
  placed.value = false
}

function position() {
  const anchor = (host.value?.firstElementChild as HTMLElement | null) ?? host.value
  if (!anchor || !tip.value) return
  const box = anchor.getBoundingClientRect()
  const own = tip.value.getBoundingClientRect()
  const margin = 12
  const rtl = getComputedStyle(anchor).direction === 'rtl'
  const start = rtl ? box.right - own.width : box.left
  const left = Math.min(Math.max(margin, start), window.innerWidth - own.width - margin)
  const below = box.bottom + 6
  const fitsBelow = below + own.height <= window.innerHeight - margin
  place.value = { left: `${left}px`, top: `${fitsBelow ? below : box.top - own.height - 6}px` }
  tip.value.dataset.side = fitsBelow ? 'below' : 'above'
  placed.value = true
}

onBeforeUnmount(() => window.clearTimeout(timer))

// Into the host's portal target when the page is embedded, else the body.
const portal = usePortalTarget()
</script>

<template>
  <div
    ref="host"
    class="contents"
    @pointerenter="(event: PointerEvent) => event.pointerType !== 'touch' && show()"
    @pointerleave="hide"
    @focusin="show"
    @focusout="hide"
    @keydown.esc="hide"
  >
    <slot />
  </div>
  <Teleport :to="portal ?? 'body'">
    <div v-if="open" ref="tip" class="ui-tip ui-tip-light" :data-shown="placed || undefined" :style="place" aria-hidden="true">
      <slot name="tip" />
    </div>
  </Teleport>
</template>
