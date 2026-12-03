<script setup lang="ts">
// A row of a menu: an icon, the label and anything that belongs at
// the far end (a switch, a check). Every row is the same height, with its
// parts in the same places and colours. A link when given a route or an
// address, a button otherwise; either way it leans to the pointer.
import type { RouteLocationRaw } from 'vue-router'
import { vMagnetic } from './magnetic'

defineProps<{
  /** A Lucide icon class, for example `lucide-sun`. */
  icon?: string
  route?: RouteLocationRaw
  href?: string
  /** Marks the row as the current choice (listbox options). */
  selected?: boolean
  danger?: boolean
}>()
defineEmits<{ click: [event: MouseEvent] }>()

const ROW =
  'relative flex h-[2.25em] w-full shrink-0 cursor-pointer items-center gap-[.625em] rounded-[.5em] px-[.625em] text-start text-dash-700 outline-none focus-visible:ring-2 focus-visible:ring-dash-800/20'
</script>

<template>
  <component
    :is="route ? 'RouterLink' : href ? 'a' : 'button'"
    v-magnetic
    :to="route"
    :href="href"
    :type="route || href ? undefined : 'button'"
    data-glide
    :class="[ROW, danger && 'text-dash-coral', selected && 'text-dash-800']"
    @click="$emit('click', $event)"
  >
    <span v-if="icon || $slots.icon" class="flex size-[1.25em] shrink-0 items-center justify-center text-dash-500">
      <slot name="icon"><span :class="[icon, 'size-full', danger && 'text-dash-coral']" aria-hidden="true" /></slot>
    </span>
    <span class="grow whitespace-nowrap text-[.875rem]"><slot /></span>
    <span v-if="$slots.end" class="flex shrink-0 items-center text-dash-500"><slot name="end" /></span>
  </component>
</template>
