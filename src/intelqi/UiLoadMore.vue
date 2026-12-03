<script setup lang="ts">
// The end of a list that loads the next page by itself: a marker under the
// last row asks for more a screen ahead of the reader reaching it, so the
// rows are usually there before they are looked for. It is careful about it:
//
// - one request at a time, and again straight after while the marker is
//   still in view (a tall screen, a short page), until the list is full;
// - if a page brings nothing new it stops asking and offers a button,
//   rather than asking forever;
// - a failed page shows Retry instead of trying again on its own;
// - while it loads, a quiet row says so, and the change is announced.
//
//   <UiLoadMore :has-more="hasMore" :loading="loadingMore" :count="rows.length" :failed="Boolean(error)" @more="load(true)" />
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Button } from '../components/Button'
import { __ } from './lib/i18n'
import UiLoadingIndicator from './UiLoadingIndicator.vue'

const props = withDefaults(
  defineProps<{
    hasMore: boolean
    loading?: boolean
    /** How many rows are shown, to tell whether a page brought anything. */
    count?: number
    failed?: boolean
  }>(),
  { loading: false, count: undefined, failed: false },
)
const emit = defineEmits<{ more: [] }>()

const marker = ref<HTMLElement | null>(null)
// Set when a page came back with nothing new: asking again would loop.
const stalled = ref(false)
let countAtAsk: number | undefined
// Whether the page now loading is one this asked for.
let asked = false
let observer: IntersectionObserver | null = null

function ask() {
  if (!props.hasMore || props.loading || props.failed || stalled.value) return
  countAtAsk = props.count
  asked = true
  emit('more')
}

/** The nearest ancestor that scrolls, so the look-ahead is measured in it. */
function scroller(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node
  }
  return null
}

function observe() {
  observer?.disconnect()
  const el = marker.value
  if (!el) return
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) ask()
    },
    { root: scroller(el), rootMargin: '0px 0px 100% 0px' },
  )
  observer.observe(el)
}

// A page has come back. Watching afresh measures against the scroller the
// list now has, and a marker still in view asks again: the list is not full.
watch(
  () => props.loading,
  (now, before) => {
    if (now || !before) return
    if (asked && props.count !== undefined && countAtAsk !== undefined && props.count <= countAtAsk) stalled.value = true
    asked = false
    requestAnimationFrame(observe)
  },
)
// A new search or filter starts the list again.
watch(
  () => props.count,
  (now, before) => {
    if (now === undefined || before === undefined || now >= before) return
    stalled.value = false
    asked = false
  },
)
watch(
  () => props.hasMore,
  (more) => {
    if (!more) return
    stalled.value = false
    requestAnimationFrame(observe)
  },
)

function retry() {
  stalled.value = false
  countAtAsk = props.count
  asked = true
  emit('more')
}

onMounted(observe)
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div v-if="hasMore" class="flex min-h-[3rem] flex-col items-center justify-center gap-[.5rem] py-[.75rem]" data-load-more-area>
    <span ref="marker" class="block h-px w-full" aria-hidden="true" />
    <p v-if="loading" class="flex items-center justify-center text-dash-accent" data-loading-more>
      <UiLoadingIndicator class="size-[1.5rem]" aria-hidden="true" />
    </p>
    <Button v-else-if="failed || stalled" :label="failed ? __('Retry') : __('Load more')" data-load-more @click="retry" />
    <span class="sr-only" role="status" aria-live="polite">{{ loading ? __('Loading more') : '' }}</span>
  </div>
</template>
