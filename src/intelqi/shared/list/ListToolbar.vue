<script setup lang="ts">
// The toolbar of every list and catalogue, drawn in the
// top bar: the scope and a Filters tab on the left; on the right the
// screen's own controls, the sort pill and the layout button. Active filters
// follow as dark pills with a cross, and Clear. Screens own their filter
// state; the toolbar only lays it out.
//
// `part` says what to draw and where:
// - `all` (default): one row above the list, with the search pill in it,
//   and the chips under it. Phones: the scope on its own row, then search
//   and a square Filters button opening a bottom sheet with the filters and
//   the sort.
// - `bar`: the same controls as the page's top bar, around the page's trail
//   (`lead`) and actions (`trail`); the scope is one tab with a chevron, and
//   the search is lent to the bar's search slot (topSearch).
// - `chips`: only the active filters, under a toolbar drawn in the bar.
import { computed, onBeforeUnmount, onMounted, provide, ref, useSlots, watch } from 'vue'
import { BottomSheet } from '../../../components/BottomSheet'
import { Button } from '../../../components/Button'
import { Popover } from '../../../components/Popover'
import UiSelect from '../../UiSelect.vue'
import UiNumber from '../../UiNumber.vue'
import { __ } from '../../lib/i18n'
import { useScreenSize } from '../../lib/useScreenSize'
import { BAR_PILL, BAR_PILL_ON, FILTER, FILTER_ON, PILL, SQUARE } from '../../classes'
import { vMagnetic } from '../../magnetic'
import { lendTopSearch } from '../../topSearch'
import { toolbarPlacementKey } from './placement'
import type { FilterChip, ListLayout, ListOption } from './types'

const props = withDefaults(
  defineProps<{
    searchPlaceholder?: string
    /** Active filters, shown as chips with a Clear action. */
    chips?: FilterChip[]
    /** Count on the Filters button; defaults to the number of chips. */
    filterCount?: number
    sortOptions?: ListOption[]
    /** Offer the table or card switch when two layouts are given. */
    layouts?: ListLayout[]
    searchable?: boolean
    part?: 'all' | 'bar' | 'chips'
  }>(),
  { searchPlaceholder: undefined, chips: () => [], filterCount: undefined, sortOptions: () => [], layouts: () => [], searchable: true, part: 'all' },
)
const emit = defineEmits<{ remove: [key: string]; clear: [] }>()

// The Filters panel takes the focus itself as it opens, so keyboard users
// land in it, without ringing its first choice for everyone else.
const vFocusOnOpen = { mounted: (element: HTMLElement) => requestAnimationFrame(() => element.focus({ preventScroll: true })) }
/** Trimmed search text, updated after a short pause in typing. */
const search = defineModel<string>('search', { default: '' })
const sort = defineModel<string>('sort')
const layout = defineModel<ListLayout>('layout')

const slots = useSlots()
const { isSmallScreen } = useScreenSize()
const placeholder = computed(() => props.searchPlaceholder ?? __('Search'))
const count = computed(() => props.filterCount ?? props.chips.length)
// Read at render time: slots are not reactive, so a computed would keep the
// first answer when a screen adds its filter panel later.
const hasFilters = () => Boolean(slots.filters)
// Sorting sits in the same panel as the filters, at its top.
const sortable = computed(() => props.sortOptions.length > 0 && sort.value !== undefined)
const sheetOpen = ref(false)
const phone = computed(() => isSmallScreen.value && props.part === 'all')

provide(
  toolbarPlacementKey,
  computed(() => (props.part === 'bar' ? 'bar' : 'row')),
)

// Search waits for a pause in typing; a value set from outside (Clear) shows at once.
const typed = ref(search.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  if (value !== typed.value.replace(/\s+/g, ' ').trim()) typed.value = value
})
watch(typed, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    const trimmed = value.replace(/\s+/g, ' ').trim()
    if (trimmed !== search.value) search.value = trimmed
  }, 300)
})

// In the top bar, the list's search takes the bar's search slot.
let giveBack: (() => void) | null = null
onMounted(() => {
  if (props.part === 'bar' && props.searchable) {
    giveBack = lendTopSearch({
      get placeholder() {
        return placeholder.value
      },
      text: typed,
    })
  }
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  giveBack?.()
})

const layoutOptions = computed(() =>
  props.layouts.map((value) =>
    value === 'cards'
      ? { value, label: __('Cards'), icon: 'lucide-layout-grid' }
      : { value, label: __('Table'), icon: 'lucide-list' },
  ),
)
// The view the layout button switches to.
const otherLayout = computed(() => layoutOptions.value.find((option) => option.value !== layout.value))
const sortModel = computed({
  get: () => sort.value ?? '',
  set: (value: string) => (sort.value = value),
})
</script>

<template>
  <div
    v-if="part !== 'chips' || chips.length"
    :class="
      part === 'bar'
        ? 'ui-type relative z-[3] w-full min-w-0'
        : phone
          ? 'sticky top-0 z-[30] -mx-[1em] space-y-[.75em] bg-dash-shell px-[1em] pb-[.75em] pt-[.5em]'
          : 'relative z-[3] space-y-[.75em]'
    "
    :data-list-toolbar="part === 'chips' ? undefined : ''"
  >
    <template v-if="part !== 'chips'">
      <!-- Phones: scope, then search and the Filters button. -->
      <template v-if="phone">
        <div v-if="slots.scope" class="flex min-w-0">
          <slot name="scope" />
        </div>
        <div class="flex min-w-0 items-center gap-[.375em]">
          <label v-if="searchable" :class="PILL" class="!min-w-0 flex-1 cursor-text !justify-start !ps-[.75em] focus-within:!rounded-[.4em]">
            <span class="lucide-search size-[1.5em] shrink-0 text-dash-500" aria-hidden="true" />
            <input
              v-model="typed"
              type="search"
              :placeholder="placeholder"
              :aria-label="placeholder"
              class="h-full w-full min-w-0 border-0 bg-transparent p-0 text-dash-800 shadow-none outline-none placeholder:text-dash-500 focus:ring-0"
              data-list-search
            />
          </label>
          <slot name="start" />
          <slot name="end" />
          <span v-if="hasFilters() || sortOptions.length" class="relative shrink-0">
            <button type="button" :class="SQUARE" :aria-label="__('Filters')" data-list-filters @click="sheetOpen = true">
              <span class="lucide-list-filter size-[1.5em]" aria-hidden="true" />
            </button>
            <span
              v-if="count"
              class="pointer-events-none absolute -end-[.25em] -top-[.25em] flex size-[1.25em] items-center justify-center rounded-full bg-dash-800 text-[.75rem] text-dash-200"
              aria-hidden="true"
            >
              <UiNumber :value="count" />
            </span>
          </span>
        </div>
      </template>

      <!-- Wide screens, and the top bar: one row. -->
      <div v-else class="flex min-w-0 flex-wrap items-center justify-between gap-x-[.75em] gap-y-[1em]">
        <div class="flex min-w-0 flex-wrap items-center gap-[.4375em]">
          <slot name="lead" />
          <slot name="scope" />
          <Popover v-if="hasFilters() || sortable" align="start" bare :auto-focus="false">
            <template #trigger="{ open }">
              <button type="button" :class="open || count ? BAR_PILL_ON : BAR_PILL" :data-active="open" data-list-filters>
                <span class="lucide-list-filter size-[1em]" aria-hidden="true" />
                <span class="whitespace-nowrap text-[.875rem]">{{ hasFilters() ? __('Filters') : __('Sort') }}</span>
                <span v-if="count" class="flex h-[1.25em] min-w-[1.25em] items-center justify-center rounded-full bg-dash-tint/[.08] px-[.3em] text-[.75rem] text-dash-800">
                  <UiNumber :value="count" />
                </span>
              </button>
            </template>
            <template #default="{ close }">
              <div v-focus-on-open tabindex="-1" class="ui-type dash-rim dash-wash dash-panel-shadow relative mt-[.5em] w-[22em] outline-none space-y-[1rem] rounded-[.875em] bg-dash-100 p-[1em] dark:bg-dash-200" data-list-filter-panel>
                <!-- Sort by: the choices as pills, the current one dark. -->
                <div v-if="sortable" class="space-y-[.5rem]" data-list-sort>
                  <p class="ui-label">{{ __('Sort by') }}</p>
                  <div class="flex flex-wrap gap-[.25rem]" role="radiogroup" :aria-label="__('Sort by')">
                    <button
                      v-for="option in sortOptions"
                      :key="option.value"
                      v-magnetic
                      type="button"
                      role="radio"
                      :aria-checked="sortModel === option.value"
                      :class="sortModel === option.value ? FILTER_ON : FILTER"
                      @click="sortModel = option.value"
                    >
                      <span class="whitespace-nowrap text-[.8125rem]">{{ option.label }}</span>
                    </button>
                  </div>
                </div>
                <div v-if="hasFilters()" class="space-y-3" :class="sortable && 'border-t border-dash-800/10 pt-[1rem]'">
                  <p v-if="sortable" class="ui-label">{{ __('Filter') }}</p>
                  <slot name="filters" />
                </div>
                <div class="flex items-center justify-between border-t border-dash-800/10 pt-3">
                  <Button variant="ghost" :label="__('Clear')" :disabled="!count" @click="emit('clear')" />
                  <Button variant="solid" :label="__('Done')" @click="close()" />
                </div>
              </div>
            </template>
          </Popover>
          <slot name="start" />
        </div>
        <!-- On a line of its own when it does not fit, it stays at the end. -->
        <div class="ms-auto flex shrink-0 flex-wrap items-center justify-end gap-[.375em]">
          <slot name="end" />
          <label
            v-if="searchable && part === 'all'"
            :class="PILL"
            class="dash-morph w-[14em] cursor-text !justify-start !gap-[.5em] !ps-[.75em] focus-within:!rounded-[.4em] focus-within:bg-dash-tint/[.09]"
          >
            <span class="lucide-search size-[1.5em] shrink-0 text-dash-500" aria-hidden="true" />
            <input
              v-model="typed"
              type="search"
              :placeholder="placeholder"
              :aria-label="placeholder"
              class="h-full w-full min-w-0 border-0 bg-transparent p-0 text-dash-800 shadow-none outline-none placeholder:text-dash-500 focus:ring-0"
              data-list-search
            />
          </label>
          <!-- Cards or table: one square button that shows the other view. -->
          <button
            v-if="layoutOptions.length > 1 && layout && otherLayout"
            v-magnetic
            type="button"
            :class="SQUARE"
            :aria-label="otherLayout.value === 'table' ? __('Show as table') : __('Show as cards')"
            :title="otherLayout.value === 'table' ? __('Show as table') : __('Show as cards')"
            data-list-layout
            @click="layout = otherLayout.value"
          >
            <span :class="otherLayout.icon" class="size-[1.375em]" aria-hidden="true" />
          </button>
          <slot name="trail" />
        </div>
      </div>
    </template>

    <div v-if="part !== 'bar' && chips.length" class="flex flex-wrap items-center gap-[.25em]" data-active-filters>
      <button
        v-for="chip in chips"
        :key="chip.key"
        type="button"
        :class="FILTER_ON"
        :aria-label="__('Remove filter: {0}', [chip.label])"
        data-filter-chip
        @click="emit('remove', chip.key)"
      >
        <span class="lucide-x size-[.875em]" aria-hidden="true" />
        <span class="text-[.875rem]">{{ chip.label }}</span>
      </button>
      <button type="button" :class="FILTER" data-clear-filters @click="emit('clear')">
        <span class="text-[.875rem]">{{ __('Clear') }}</span>
      </button>
    </div>

    <BottomSheet v-if="phone" v-model:open="sheetOpen" :title="__('Filters')">
      <div class="space-y-4 px-4 pb-4" data-list-filter-panel>
        <slot name="filters" />
        <UiSelect v-if="sortOptions.length && sort !== undefined" v-model="sort" :label="__('Sort')" :options="sortOptions" />
        <div class="flex gap-2 pt-1">
          <Button class="flex-1" :label="__('Clear')" :disabled="!count" @click="emit('clear')" />
          <Button class="flex-1" variant="solid" :label="__('Done')" @click="sheetOpen = false" />
        </div>
      </div>
    </BottomSheet>
  </div>
</template>
