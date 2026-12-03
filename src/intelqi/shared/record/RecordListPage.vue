<script setup lang="ts">
// The list and catalogue page every record type uses (docs/ui-guidelines.md):
// a header with the title, a muted count and the primary action; one toolbar
// row (scope, search, Filters, sort, layout) with active filter chips; then a
// table built with the framework's List, or a card grid; compact empty, loading
// and error states; and "Load more". Each module supplies its own columns,
// row cells, cards and filter controls. Embedded in another surface (the
// settings modal), the page header becomes a compact header in the pane.
//
// The `filters` slot is the earlier inline filter row, kept for screens not
// yet moved to the toolbar; new screens use `filter-panel` instead.
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { Alert } from '../../../components/Alert'
import { Button } from '../../../components/Button'
import { Dropdown } from '../../../components/Dropdown'
import { PageHeader, PageHeaderMobile } from '../../../components/PageHeader'
import { Skeleton } from '../../../components/Skeleton'
import { TextInput } from '../../../components/TextInput'
import { CRUMB_CURRENT, PRIMARY, SQUARE } from '../../classes'
import { vMagnetic } from '../../magnetic'
import { labelsCompact } from '../../topSearch'
import { List, ListHeader, ListHeaderCell, ListRows } from '../../../molecules/list'
import { __ } from '../../lib/i18n'
import { useScreenSize } from '../../lib/useScreenSize'
import CardGrid from '../list/CardGrid.vue'
import ListState from '../list/ListState.vue'
import ListToolbar from '../list/ListToolbar.vue'
import InfoTip from '../../UiInfoTip.vue'
import type { FilterChip, ListLayout, ListOption } from '../list/types'
import { useRecordEmbedded } from './embedding'
import UiLoadMore from '../../UiLoadMore.vue'
import UiNumber from '../../UiNumber.vue'
import { useColumnAlignment } from '../list/columns'

const props = withDefaults(
  defineProps<{
    title: string
    items: Record<string, unknown>[]
    /** Grid template for the table, for example ['minmax(0,1fr)', '8rem']. */
    columns: string[]
    headers: string[]
    loading?: boolean
    /** Loading the next page: only the Load more button shows it. */
    loadingMore?: boolean
    error?: string | null
    newLabel?: string
    /** More ways to add (imports), offered from a chevron beside New. Frappe Dropdown options. */
    newOptions?: { label: string; icon?: string; onClick: () => void }[]
    /** The page's secondary actions, in one menu beside New. Frappe Dropdown options. */
    moreActions?: { label: string; icon?: string; onClick: () => void }[]
    newRoute?: RouteLocationRaw | null
    hasMore?: boolean
    emptyText: string
    emptyIcon?: string
    searchPlaceholder?: string
    keyField?: string
    /** Rows carry a checkbox and a click toggles them (bulk actions). */
    selectable?: boolean
    /** Zero-based columns centred under their label, for a column holding only a count. */
    centered?: number[]
    /** Total matching records, shown muted beside the title. */
    count?: number | null
    /** Active filters as removable chips (emits `remove-filter` and `clear-filters`). */
    chips?: FilterChip[]
    filterCount?: number
    sortOptions?: ListOption[]
    /** Offer a table and card switch; cards use the `card` slot. */
    layouts?: ListLayout[]
    searchable?: boolean
    /** A short description of the list, shown in an info tip beside the title. */
    help?: string
  }>(),
  {
    loading: false,
    loadingMore: false,
    error: null,
    newLabel: undefined,
    newRoute: null,
    hasMore: false,
    emptyIcon: undefined,
    searchPlaceholder: undefined,
    keyField: 'name',
    selectable: false,
    count: null,
    chips: () => [],
    filterCount: undefined,
    sortOptions: () => [],
    layouts: () => [],
    searchable: true,
    help: undefined,
  },
)
const emit = defineEmits<{ search: [text: string]; more: []; retry: []; 'remove-filter': [key: string]; 'clear-filters': [] }>()
const search = defineModel<string>('search', { default: '' })
const selection = defineModel<string[]>('selection', { default: () => [] })
const sort = defineModel<string>('sort')
const layout = defineModel<ListLayout>('layout', { default: 'table' })
const slots = useSlots()
const { isSmallScreen } = useScreenSize()
const listRef = ref<unknown>(null)
const alignment = useColumnAlignment(listRef, () => props.headers, () => props.centered, () => isSmallScreen.value)
const embedded = useRecordEmbedded()
// The selection's actions float at the foot of the page area, once it is
// there to hold them.
const SHELL_CONTENT = "[data-slot='desktop-shell-content']"
const floating = ref(false)
onMounted(() => (floating.value = Boolean(document.querySelector(SHELL_CONTENT))))

const legacy = computed(() => Boolean(slots.filters))
const cards = computed(() => layout.value === 'cards' && Boolean(slots.card))
const hasCount = computed(() => props.count !== null && props.count !== undefined && !Number.isNaN(props.count))
const headerKey = (header: string, index: number) => `${index}:${header}`

// The toolbar debounces search itself; the earlier inline row does it here.
watch(search, (value) => {
  if (!legacy.value) emit('search', value)
})
const typed = ref(search.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  if (legacy.value && value !== typed.value.replace(/\s+/g, ' ').trim()) typed.value = value
})
watch(typed, (value) => {
  if (!legacy.value) return
  clearTimeout(timer)
  timer = setTimeout(() => {
    const trimmed = value.replace(/\s+/g, ' ').trim()
    if (trimmed !== search.value) {
      search.value = trimmed
      emit('search', trimmed)
    }
  }, 300)
})
onBeforeUnmount(() => clearTimeout(timer))
// The split New pill: the outer ends round, the inner ones nearly square.
// The pair's width sizes the gradient both pills share (ui.css, .ui-split-*).
const newGroup = ref<HTMLElement | null>(null)
const splitWidth = ref('')
let groupObserver: ResizeObserver | null = null
watch(newGroup, (element) => {
  groupObserver?.disconnect()
  if (!element) return
  groupObserver = new ResizeObserver(() => (splitWidth.value = `${element.offsetWidth}px`))
  groupObserver.observe(element)
})
onBeforeUnmount(() => groupObserver?.disconnect())
const splitStart = { borderStartEndRadius: '.375em', borderEndEndRadius: '.375em', paddingInlineEnd: '1em' }
const splitEnd = { borderStartStartRadius: '.375em', borderEndStartRadius: '.375em', paddingInline: '.75em' }
</script>

<template>
  <div v-if="embedded" class="flex flex-wrap items-center justify-between gap-2 pb-1" data-record-list-header>
    <div class="flex min-w-0 items-center gap-1.5">
      <h2 class="flex min-w-0 items-baseline gap-2 text-lg-semibold text-ink-gray-9">
        <span class="truncate">{{ title }}</span>
        <span v-if="hasCount" class="text-base text-ink-gray-5" data-record-count><UiNumber :value="count" /></span>
      </h2>
      <InfoTip v-if="help" :text="help" :label="title" />
    </div>
    <div class="flex items-center gap-2">
      <slot name="actions" />
      <Button v-if="newRoute" variant="solid" icon-left="lucide-plus" :label="newLabel ?? __('New')" :route="newRoute" data-new-record />
    </div>
  </div>
  <PageHeaderMobile v-else-if="isSmallScreen" :title="title">
    <template v-if="slots['mobile-actions'] || newRoute" #suffix>
      <slot name="mobile-actions">
        <Button variant="ghost" icon="lucide-plus" :label="newLabel ?? __('New')" :aria-label="newLabel ?? __('New')" :route="newRoute ?? undefined" />
      </slot>
    </template>
  </PageHeaderMobile>
  <PageHeader v-else>
    <!-- The page's top bar: the trail (a pill
         for the current page, the count beside it), the scope and Filters;
         then the sort, the layout switch and the page's actions. The list's
         search takes the bar's search slot. -->
    <ListToolbar
      v-if="!legacy"
      v-model:search="search"
      v-model:sort="sort"
      v-model:layout="layout"
      part="bar"
      :search-placeholder="searchPlaceholder"
      :chips="chips"
      :filter-count="filterCount"
      :sort-options="sortOptions"
      :layouts="layouts"
      :searchable="searchable"
      @remove="(key) => emit('remove-filter', key)"
      @clear="emit('clear-filters')"
    >
      <template #lead>
        <h1 class="flex min-w-0 items-center gap-[.4375em] text-dash-800">
          <span :class="CRUMB_CURRENT" class="min-w-0 gap-[.5em]">
            <span class="truncate whitespace-nowrap text-[.8125rem] leading-[1.4]">{{ title }}</span>
            <span
              v-if="hasCount"
              class="flex h-[1.5em] min-w-[1.5em] shrink-0 items-center justify-center rounded-full bg-dash-800/[.07] px-[.5em] text-[.75rem] font-normal tabular-nums text-dash-500"
              data-record-count
            ><UiNumber :value="count" /></span>
          </span>
        </h1>
        <InfoTip v-if="help" :text="help" :label="title" />
      </template>
      <template v-if="slots.scope" #scope><slot name="scope" /></template>
      <template v-if="slots['filter-panel']" #filters><slot name="filter-panel" /></template>
      <template v-if="slots['toolbar-start']" #start><slot name="toolbar-start" /></template>
      <template v-if="slots['toolbar-end']" #end><slot name="toolbar-end" /></template>
      <template #trail>
        <slot name="actions" />
        <Dropdown v-if="moreActions?.length" :options="moreActions" align="end">
          <button v-magnetic type="button" :class="SQUARE" :aria-label="__('More actions')" :title="__('More actions')" data-more-actions>
            <span class="lucide-ellipsis size-[1.25em]" aria-hidden="true" />
          </button>
        </Dropdown>
        <!-- New, and beside it a chevron for the other ways to add
             (imports): one split pill. -->
        <!-- Split, the two pills share one gradient: it runs across the pair
             (--split-w, measured), each pill showing its own stretch. -->
        <div v-if="newRoute" ref="newGroup" class="flex items-center gap-[2px]" :style="splitWidth ? { '--split-w': splitWidth } : undefined" data-new-group data-gradient-group data-magnetic-group>
          <RouterLink
            v-magnetic
            :to="newRoute"
            :class="[PRIMARY, newOptions?.length ? 'ui-split-start' : '']"
            :style="newOptions?.length ? splitStart : undefined"
            :aria-label="labelsCompact ? (newLabel ?? __('New')) : undefined"
            data-new-record
          >
            <span class="lucide-plus size-[1.125em]" aria-hidden="true" />
            <span class="whitespace-nowrap">{{ labelsCompact ? __('New') : (newLabel ?? __('New')) }}</span>
          </RouterLink>
          <Dropdown v-if="newOptions?.length" :options="[{ group: __('Import'), options: newOptions }]" align="end">
            <button
              v-magnetic
              type="button"
              :class="[PRIMARY, 'ui-split-end']"
              :style="splitEnd"
              :aria-label="__('More ways to add')"
              data-new-more
            >
              <span class="lucide-chevron-down size-[1.125em]" aria-hidden="true" />
            </button>
          </Dropdown>
        </div>
      </template>
    </ListToolbar>
    <template v-else>
      <div class="ui-type flex min-w-0 items-center gap-[.4375em]">
        <h1 class="flex min-w-0 items-center gap-[.4375em] text-dash-800">
          <span :class="CRUMB_CURRENT" class="min-w-0 gap-[.5em]">
            <span class="truncate whitespace-nowrap text-[.8125rem] leading-[1.4]">{{ title }}</span>
            <span
              v-if="hasCount"
              class="flex h-[1.5em] min-w-[1.5em] shrink-0 items-center justify-center rounded-full bg-dash-800/[.07] px-[.5em] text-[.75rem] font-normal tabular-nums text-dash-500"
              data-record-count
            ><UiNumber :value="count" /></span>
          </span>
        </h1>
        <InfoTip v-if="help" :text="help" :label="title" />
      </div>
      <div class="ui-type flex items-center gap-[.375em]">
        <slot name="actions" />
        <RouterLink v-if="newRoute" v-magnetic :to="newRoute" :class="PRIMARY" data-new-record>
          <span class="lucide-plus size-[1.125em]" aria-hidden="true" />
          <span class="whitespace-nowrap">{{ newLabel ?? __('New') }}</span>
        </RouterLink>
      </div>
    </template>
  </PageHeader>

  <div :class="embedded ? 'w-full space-y-3 pt-3' : 'ui-page w-full space-y-[1.25em] pb-[6em] pt-[.75em]'" data-record-list>
    <div v-if="legacy" class="flex flex-wrap items-end gap-3">
      <TextInput
        v-model="typed"
        class="min-w-48 flex-1"
        type="search"
        :placeholder="searchPlaceholder ?? __('Search')"
        :aria-label="searchPlaceholder ?? __('Search')"
      >
        <template #prefix><span class="lucide-search size-4 text-ink-gray-5" aria-hidden="true" /></template>
      </TextInput>
      <slot name="filters" />
    </div>
    <!-- Under the top bar only the active filters; phones and the settings
         modal keep the toolbar in a row of its own. -->
    <ListToolbar
      v-else-if="!embedded && !isSmallScreen"
      part="chips"
      :chips="chips"
      @remove="(key) => emit('remove-filter', key)"
      @clear="emit('clear-filters')"
    />
    <ListToolbar
      v-else
      v-model:search="search"
      v-model:sort="sort"
      v-model:layout="layout"
      :search-placeholder="searchPlaceholder"
      :chips="chips"
      :filter-count="filterCount"
      :sort-options="sortOptions"
      :layouts="layouts"
      :searchable="searchable"
      @remove="(key) => emit('remove-filter', key)"
      @clear="emit('clear-filters')"
    >
      <template v-if="slots.scope" #scope><slot name="scope" /></template>
      <template v-if="slots['filter-panel']" #filters><slot name="filter-panel" /></template>
      <template v-if="slots['toolbar-start']" #start><slot name="toolbar-start" /></template>
      <template v-if="slots['toolbar-end']" #end><slot name="toolbar-end" /></template>
    </ListToolbar>

    <slot name="notice" />

    <Alert v-if="error && items.length" theme="red" :title="error" :primary-action="{ label: __('Retry'), onClick: () => emit('retry') }" />

    <!-- Cards and table swap as pages do: one fades away, the other rises in. -->
    <Transition name="ui-route" mode="out-in">
      <div :key="cards ? 'cards' : 'table'" :class="embedded ? 'space-y-3' : 'space-y-[1.25em]'">
        <template v-if="cards">
          <ListState v-if="error && !items.length" kind="error" :text="error" @retry="emit('retry')" />
          <ListState v-else-if="!loading && !items.length" :text="emptyText" :icon="emptyIcon" data-record-list-empty>
            <slot name="empty-action" />
          </ListState>
          <CardGrid v-else :class="!embedded && 'ui-bleed'" :items="items" :key-field="keyField" :loading="loading" :label="title">
            <template #default="{ item, index }"><slot name="card" :item="item" :index="index" /></template>
          </CardGrid>
        </template>
        <template v-else>
          <div v-if="loading && !items.length" class="space-y-1" aria-busy="true">
            <span class="sr-only" role="status">{{ __('Loading') }}</span>
            <Skeleton v-for="index in 6" :key="index" class="h-10 rounded-4" />
          </div>
          <ListState v-else-if="error && !items.length" kind="error" :text="error" @retry="emit('retry')" />
          <ListState v-else-if="!items.length" :text="emptyText" :icon="emptyIcon" data-record-list-empty>
            <slot name="empty-action" />
          </ListState>
          <template v-else>
            <!-- The selection's actions float at the foot of the page, over the
                 list, so choosing rows never moves them. -->
            <Teleport defer :to="SHELL_CONTENT" :disabled="!floating">
              <Transition name="ui-float">
                <div v-if="selection.length" class="ui-type ui-selection" data-record-selection>
                  <slot name="selection" :selection="selection" />
                </div>
              </Transition>
            </Teleport>
            <List
              v-model:selection="selection"
              :columns="isSmallScreen ? [columns[0]] : columns"
              :selectable="selectable"
              ref="listRef"
              v-bind="alignment"
              class="record-table ui-list -mx-4 list-row-px-4"
              :class="{ 'opacity-60 transition-opacity': loading }"
            >
              <ListHeader v-if="!isSmallScreen">
                <ListHeaderCell v-for="(header, index) in headers" :key="headerKey(header, index)">{{ header }}</ListHeaderCell>
              </ListHeader>
              <ListRows :items="items" :item-key="keyField" v-slot="{ item, value }">
                <slot name="row" :item="item" :value="value" :small="isSmallScreen" />
              </ListRows>
            </List>
          </template>
        </template>
      </div>
    </Transition>

    <!-- The next page loads by itself as the end comes near (UiLoadMore). -->
    <slot name="footer">
      <UiLoadMore :has-more="hasMore" :loading="loadingMore || (loading && items.length > 0)" :count="items.length" :failed="Boolean(error)" @more="emit('more')" />
    </slot>
  </div>
</template>

