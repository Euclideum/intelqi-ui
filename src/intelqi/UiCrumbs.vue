<script setup lang="ts">
// The trail at the top of a page, as plain text so it reads as where you
// are rather than as a control (the bar's buttons and selects are pills):
// the steps back in the muted colour, brightening under the pointer, the
// current page in the text colour, a faint chevron between them. Takes the framework Breadcrumbs' items ({ label,
// route }), so a screen swaps one for the other by its import alone. The
// trail is as wide as its steps, wherever the bar's layout puts it.
import type { RouteLocationRaw } from 'vue-router'
import { __ } from './lib/i18n'

defineProps<{
  items: { label: string; route?: RouteLocationRaw; href?: string; onClick?: () => void }[]
}>()

const STEP =
  'flex h-[2.125em] min-w-0 items-center rounded-[.25em] text-dash-500 outline-none transition-colors duration-200 hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/25'
const CURRENT = 'flex h-[2.125em] min-w-0 items-center font-medium text-dash-800'
</script>

<template>
  <nav
    :aria-label="__('Breadcrumb')"
    class="ui-type flex w-fit min-w-0 max-w-full items-center gap-[.5em] justify-self-start"
    data-crumbs
  >
    <template v-for="(item, index) in items" :key="`${index}:${item.label}`">
      <span v-if="index > 0" aria-hidden="true" class="flex items-center text-dash-500/50">
        <span class="lucide-chevron-right size-[.75em] rtl:-scale-x-100" />
      </span>
      <RouterLink v-if="item.route && index < items.length - 1" :to="item.route" :class="STEP">
        <span class="truncate whitespace-nowrap text-[.8125rem] leading-[1.4]">{{ item.label }}</span>
      </RouterLink>
      <a v-else-if="item.href && index < items.length - 1" :href="item.href" :class="STEP">
        <span class="truncate whitespace-nowrap text-[.8125rem] leading-[1.4]">{{ item.label }}</span>
      </a>
      <button v-else-if="item.onClick && index < items.length - 1" type="button" :class="STEP" @click="item.onClick">
        <span class="truncate whitespace-nowrap text-[.8125rem] leading-[1.4]">{{ item.label }}</span>
      </button>
      <span v-else :class="index === items.length - 1 ? CURRENT : STEP" :aria-current="index === items.length - 1 ? 'page' : undefined">
        <span class="truncate whitespace-nowrap text-[.8125rem] leading-[1.4]">{{ item.label }}</span>
      </span>
    </template>
  </nav>
</template>
