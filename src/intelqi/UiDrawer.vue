<script setup lang="ts">
// A panel that slides in over the page (reka-ui's Drawer: focus held inside,
// Escape, a tap outside or a swipe towards its edge closes it). From the
// right on wider screens, as a rounded panel standing clear of the window's
// edges like the floating sidebar; from the bottom on phones, with a handle
// to drag it down by. Its surface follows the appearance (Custom corner):
// the sidebar's own colour with tiles or the floating sidebar, white
// otherwise (styles/corner.css, .ui-drawer).
//
// From the right it can be resized: its inner edge is a grip to hold and drag
// (or focus and move with the arrow keys), between 20rem and most of the
// window. Given a `resizeKey`, the width it is left at is kept in the
// browser and used the next time it opens. A click on the grip, without
// dragging, puts it back to its own width.
import { computed, ref } from 'vue'
import { DrawerClose, DrawerContent, DrawerDescription, DrawerHandle, DrawerOverlay, DrawerPortal, DrawerRoot, DrawerTitle } from 'reka-ui'
import { usePortalTarget } from '../composables/usePortalTarget'
import { __ } from './lib/i18n'
import { readPreference, writePreference } from './lib/storage'

const props = defineProps<{
  title: string
  /** Read by assistive technology only. */
  description?: string
  side: 'right' | 'bottom'
  /** Where the width it is resized to is kept (from the right only). */
  resizeKey?: string
}>()
const open = defineModel<boolean>('open', { default: false })

// Width, in pixels; nothing kept means the panel's own width (drawer.css).
const MIN = 320
const STEP = 24
const maxWidth = () => Math.max(MIN, Math.min(960, window.innerWidth * 0.8))
const stored = props.resizeKey ? readPreference<number | null>(props.resizeKey, null) : null
const width = ref<number | null>(typeof stored === 'number' && Number.isFinite(stored) ? stored : null)
const panelStyle = computed(() => (props.side === 'right' && width.value ? { '--drawer-w': `${Math.min(width.value, maxWidth())}px` } : undefined))
const resizing = ref(false)

const clamp = (value: number) => Math.round(Math.min(maxWidth(), Math.max(MIN, value)))
function keep() {
  if (props.resizeKey && width.value) writePreference(props.resizeKey, width.value)
}
function reset() {
  width.value = null
  if (props.resizeKey) writePreference(props.resizeKey, null)
}

// Held and dragged: the panel's inner edge follows the pointer. The grip
// keeps the pointer to itself, so the drawer's swipe to close does not start.
let panel: HTMLElement | null = null
// Where the hold began, and whether it has moved far enough to be a drag.
let startX = 0
let moved = false
function grab(event: PointerEvent) {
  if (event.button !== 0) return
  event.stopPropagation()
  event.preventDefault()
  const grip = event.currentTarget as HTMLElement
  panel = grip.closest<HTMLElement>('.ui-drawer')
  grip.setPointerCapture(event.pointerId)
  startX = event.clientX
  moved = false
  resizing.value = true
}
function drag(event: PointerEvent) {
  if (!resizing.value || !panel) return
  event.stopPropagation()
  if (!moved && Math.abs(event.clientX - startX) < 4) return
  moved = true
  const box = panel.getBoundingClientRect()
  const rtl = getComputedStyle(panel).direction === 'rtl'
  width.value = clamp(rtl ? event.clientX - box.left : box.right - event.clientX)
}
function release(event: PointerEvent) {
  if (!resizing.value) return
  event.stopPropagation()
  resizing.value = false
  panel = null
  if (moved) keep()
  else if (event.type === 'pointerup') reset()
}
function nudge(event: KeyboardEvent) {
  const rtl = (event.currentTarget as HTMLElement).closest('[dir="rtl"]') !== null
  const wider = rtl ? 'ArrowRight' : 'ArrowLeft'
  const narrower = rtl ? 'ArrowLeft' : 'ArrowRight'
  if (event.key !== wider && event.key !== narrower) return
  event.preventDefault()
  const current = width.value ?? (event.currentTarget as HTMLElement).closest<HTMLElement>('.ui-drawer')?.offsetWidth ?? 416
  width.value = clamp(current + (event.key === wider ? STEP : -STEP))
  keep()
}

// Into the host's portal target when the page is embedded, else the body.
const portal = usePortalTarget()
</script>

<template>
  <DrawerRoot v-model:open="open" :swipe-direction="props.side === 'right' ? 'right' : 'down'">
    <DrawerPortal :to="portal">
      <DrawerOverlay class="ui-drawer-overlay fixed inset-0 z-[60]" />
      <DrawerContent
        class="ui-drawer ui-type fixed z-[61] flex flex-col text-dash-800 outline-none"
        :data-drawer-side="props.side"
        :data-resizing="resizing || undefined"
        :style="panelStyle"
      >
        <!-- The grip along the inner edge: hold and drag to resize. -->
        <div
          v-if="props.side === 'right'"
          class="ui-drawer-grip"
          role="separator"
          aria-orientation="vertical"
          tabindex="0"
          :aria-label="__('Resize panel')"
          :aria-valuemin="MIN"
          :aria-valuemax="Math.round(maxWidth())"
          :aria-valuenow="width ?? undefined"
          @pointerdown="grab"
          @pointermove="drag"
          @pointerup="release"
          @pointercancel="release"
          @keydown="nudge"
        />
        <DrawerHandle v-if="props.side === 'bottom'" class="mx-auto mt-[.625em] h-[.3125em] w-[2.75em] shrink-0 rounded-full bg-dash-tint/[.18]" />
        <header class="flex shrink-0 items-center justify-between gap-[.75em] px-[1.25em] pb-[.5em] pt-[1em]">
          <DrawerTitle class="ui-heading flex min-w-0 items-center gap-[.5em] text-[1.0625rem]">
            <slot name="title-icon" />
            <span class="truncate">{{ title }}</span>
          </DrawerTitle>
          <DrawerDescription v-if="description" class="sr-only">{{ description }}</DrawerDescription>
          <DrawerClose
            class="flex size-[2em] shrink-0 items-center justify-center rounded-full bg-dash-tint/[.055] text-dash-500 outline-none transition-colors duration-200 hover:bg-dash-tint/[.09] hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/20"
            :aria-label="__('Close')"
          >
            <span class="lucide-x size-[1em]" aria-hidden="true" />
          </DrawerClose>
        </header>
        <div class="flex min-h-0 flex-1 flex-col">
          <slot />
        </div>
      </DrawerContent>
    </DrawerPortal>
  </DrawerRoot>
</template>
