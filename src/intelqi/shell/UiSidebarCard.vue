<script setup lang="ts">
// A card at the foot of the sidebar (setup progress, the profile prompt): one
// quiet tinted row holding a mark, a name with a short figure at the end of
// its line, and one line under it saying what to do next. The whole card is
// one button. Narrow, only the mark shows, standing where the rows' icons do,
// and what the card says comes up in a tip beside it, as a row's name does.
// It can carry a small close button at its end.
import { inject, ref } from 'vue'
import { __ } from '../lib/i18n'
import { shellKey } from './context'

defineProps<{
  title: string
  /** A short figure at the end of the title's line: `3 of 8`; the `meta` slot replaces it. */
  meta?: string
  /** One line under the title: the next thing to do. */
  detail?: string
  /** A Lucide icon class, for example `lucide-user`; the `mark` slot replaces it. */
  icon?: string
  /** What the tip says while the sidebar is narrow. Left unset, the title. */
  tip?: string
  /** Whether the card carries a close button. */
  dismissible?: boolean
}>()
const emit = defineEmits<{ click: [event: MouseEvent]; dismiss: [] }>()
defineSlots<{ mark?: () => unknown; meta?: () => unknown }>()

const shell = inject(shellKey, null)

// Where the tip stands when the sidebar is narrow: half an em beside the
// card, level with its middle (as UiNavRow's).
const tipPlace = ref<Record<string, string>>({})
function placeTip(event: Event) {
  if (!shell?.collapsed.value) return
  const target = event.currentTarget as HTMLElement
  const box = target.getBoundingClientRect()
  const style = getComputedStyle(target)
  const gap = parseFloat(style.fontSize) * 0.5
  tipPlace.value =
    style.direction === 'rtl'
      ? { top: `${box.top + box.height / 2}px`, right: `${window.innerWidth - box.left + gap}px` }
      : { top: `${box.top + box.height / 2}px`, left: `${box.right + gap}px` }
}

function onClick(event: MouseEvent) {
  emit('click', event)
  shell?.closeNav()
}
</script>

<template>
  <div class="relative" data-sidebar-card>
    <button
      type="button"
      class="peer relative block w-full overflow-hidden rounded-[.75em] bg-dash-tint/[.045] text-start text-dash-800 outline-none transition-colors duration-200 hover:bg-dash-tint/[.08] focus-visible:ring-2 focus-visible:ring-dash-800/25 dash-collapsed:bg-transparent dash-collapsed:hover:bg-dash-tint/[.06]"
      @click="onClick"
      @pointerenter="placeTip"
      @focus="placeTip"
    >
      <!-- As wide as a row of the open sidebar, whatever the sidebar's width
           at the moment, so nothing wraps or moves while it narrows. -->
      <span class="flex w-[16em] items-center gap-[.75em] px-[.75em] py-[.7em] max-dash:w-full">
        <span class="flex size-[1.5em] shrink-0 items-center justify-center text-dash-500">
          <slot name="mark"><span v-if="icon" :class="[icon, 'size-[1.25em]']" aria-hidden="true" /></slot>
        </span>
        <span
          class="flex min-w-0 grow flex-col gap-[.3em] transition-opacity duration-300 ease-dash dash-collapsed:opacity-0 dash-collapsed:delay-300"
          :class="dismissible && 'pe-[1.5em]'"
        >
          <span class="flex items-baseline gap-[.5em]">
            <span class="min-w-0 grow truncate font-medium leading-[1.25]">{{ title }}</span>
            <span v-if="meta || $slots.meta" class="shrink-0 whitespace-nowrap text-[.75rem] text-dash-500"><slot name="meta">{{ meta }}</slot></span>
          </span>
          <span v-if="detail" class="truncate text-[.8125rem] leading-[1.25] text-dash-500">{{ detail }}</span>
        </span>
      </span>
    </button>
    <div
      aria-hidden="true"
      :style="tipPlace"
      class="pointer-events-none invisible fixed z-50 flex -translate-y-1/2 translate-x-[.25em] items-center rounded-[.25em] bg-dash-700 px-[.5em] py-[.35em] text-dash-300 opacity-0 transition-[transform,opacity,visibility] duration-300 ease-dash rtl:-translate-x-[.25em] dash-collapsed:peer-hover:visible dash-collapsed:peer-hover:translate-x-0 dash-collapsed:peer-hover:opacity-100 dash-collapsed:peer-hover:transition-none dash-collapsed:peer-focus-visible:visible dash-collapsed:peer-focus-visible:translate-x-0 dash-collapsed:peer-focus-visible:opacity-100"
    >
      <span class="whitespace-nowrap text-[.875rem]">{{ tip ?? title }}</span>
    </div>
    <button
      v-if="dismissible"
      type="button"
      :aria-label="__('Dismiss')"
      class="absolute end-[.625em] top-1/2 flex size-[1.5em] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-dash-500 outline-none transition-[opacity,visibility,color,background-color] duration-200 hover:bg-dash-tint/[.08] hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/25 dash-collapsed:invisible dash-collapsed:opacity-0"
      data-sidebar-card-dismiss
      @click="emit('dismiss')"
    >
      <span class="lucide-x size-[1em]" aria-hidden="true" />
    </button>
  </div>
</template>
