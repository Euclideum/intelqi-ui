<script setup lang="ts" generic="T extends Record<string, any>">
// The grid of a catalogue, as many cards to a row as its own width holds
// well (not the window's, which counts the sidebar): one on phones, two on
// large phones and narrow panes, three on tablets and desktops at most (the
// table in the styles below gives the count for every 100px), closer
// together while narrow, 1rem apart and 2rem between rows once three fit
// (each card's details sit under its tile); on a list page they run out to the view's edges. A card comes in
// (dash-appear), a moment after the one before, once: the first time this
// grid shows it. Cards already there as the page arrives come with the page,
// and a reload shows the cards it showed before as they are. Placeholder
// frames while the first page loads. Each screen renders its own card in the default slot, usually
// with CatalogueCard.
import { getCurrentInstance, onMounted, onUpdated, ref } from 'vue'
import { __ } from '../../lib/i18n'

const props = withDefaults(
  defineProps<{
    items: T[]
    keyField?: string
    /** Shows placeholder cards when there are no items yet. */
    loading?: boolean
    /** Whether placeholder cards carry a media block. */
    media?: boolean
    label?: string
  }>(),
  { keyField: 'name', loading: false, media: true, label: undefined },
)

const APPEAR_STEPS = 10

// The cards this grid has brought in, by key; marked a moment after they
// appear, once their entrance has played, so a later redraw leaves them be.
const shownKeys = new Set<string>()
const quiet = ref(false)
const keyOf = (item: T, index: number) => String(item[props.keyField] ?? index)
const fresh = (item: T, index: number) => !quiet.value && !shownKeys.has(keyOf(item, index))
function remember(delay: number) {
  const keys = props.items.map(keyOf)
  window.setTimeout(() => keys.forEach((key) => shownKeys.add(key)), delay)
}
const instance = getCurrentInstance()
onMounted(() => {
  // Arriving with the page: these cards come with it, not on their own.
  const root = instance?.proxy?.$el as Element | null
  if (root?.closest?.('.ui-route-enter-active, .ui-route-enter-from')) {
    props.items.forEach((item, index) => shownKeys.add(keyOf(item, index)))
    quiet.value = true
    window.setTimeout(() => (quiet.value = false), 0)
    return
  }
  remember(900)
})
onUpdated(() => remember(900))
</script>

<template>
  <div class="ui-card-grid-host">
    <div v-if="loading && !items.length" class="ui-card-grid" aria-busy="true" data-card-grid-loading>
      <span class="sr-only" role="status">{{ __('Loading') }}</span>
      <div
        v-for="index in 6"
        :key="index"
        aria-hidden="true"
        class="aspect-[4/5] w-full animate-pulse rounded-[calc(var(--size-font)*1.0625)] bg-dash-frame"
        :class="!media && 'min-h-[8em]'"
      />
    </div>
    <ul v-else class="ui-card-grid" :class="{ 'opacity-60 transition-opacity': loading }" :aria-label="label" data-card-grid>
      <li
        v-for="(item, index) in items"
        :key="String(item[keyField] ?? index)"
        class="min-w-0"
        :class="fresh(item, index) && 'dash-appear'"
        :style="{ '--i': Math.min(index, APPEAR_STEPS) }"
      >
        <slot :item="item" :index="index" />
      </li>
    </ul>
  </div>
</template>

<style>
/* The grid measures itself: its host is the container its columns follow,
   so the sidebar, a side panel or a narrow pane all count, not the window.

   A card is never narrower than about 230px (its title, figures and price
   still read on one line each), and a row holds at most three, so on a
   desktop the cards stay large. Checked every 100px of the grid's own
   width:

     width   300 400 | 500 600 700 | 800 and wider
     cards     1   1 |   2   2   2 |   3

   so phones get one card to a row, large phones and narrow panes two, and
   tablets and desktops three; with four to a row chosen (Custom corner),
   grids from about 82rem hold four. */
.ui-card-grid-host {
  container-type: inline-size;
}
.ui-card-grid {
  --dash-cols: 1;
  /* Cards rise into place as they arrive; clipped, the rise does not lengthen
     the page for a moment and then give the length back. */
  overflow-y: clip;
  overflow-clip-margin: 0.25em;
  display: grid;
  grid-template-columns: repeat(var(--dash-cols), minmax(0, 1fr));
  column-gap: 0.75rem;
  row-gap: 1.5rem;
}
@container (min-width: 30rem) {
  /* 480px: two cards of at least 232px */
  .ui-card-grid {
    --dash-cols: 2;
  }
}
@container (min-width: 45rem) {
  /* 720px: three of at least 232px, with the wider gaps, and no more */
  .ui-card-grid {
    --dash-cols: 3;
    column-gap: 1rem;
    row-gap: 2rem;
  }
}
@container (min-width: 82rem) {
  :root[data-cards='4'] .ui-card-grid {
    --dash-cols: 4;
  }
}
</style>
