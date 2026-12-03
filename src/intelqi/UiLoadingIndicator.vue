<script lang="ts">
// Every indicator on the page shares one clock and one frame loop, so they
// move together and cost one path a frame however many are shown.
import { motionReduced } from './motion'
import { indicatorFrame } from './loadingShapes'

// Material's 38 dp shape in its 48 dp box (the view box is 48 across).
const RADIUS = 19
const painters = new Set<(d: string) => void>()
const began = typeof performance === 'undefined' ? 0 : performance.now()
let frame = 0
let deviceAsks: MediaQueryList | undefined

function still(): boolean {
  if (typeof window !== 'undefined' && window.matchMedia) {
    deviceAsks ??= window.matchMedia('(prefers-reduced-motion: reduce)')
  }
  return motionReduced.value || Boolean(deviceAsks?.matches)
}

function paint(now: number) {
  const d = indicatorFrame(now - began, RADIUS, still())
  for (const painter of painters) painter(d)
  if (painters.size) schedule()
  else frame = 0
}

// A frame that comes at once rather than on the next frame (a test's) ends
// the loop instead of drawing again within itself.
function schedule() {
  let waiting = true
  frame = requestAnimationFrame((now) => {
    if (waiting) frame = 0
    else paint(now)
  })
  waiting = false
}

function follow(painter: (d: string) => void): () => void {
  painters.add(painter)
  painter(indicatorFrame(performance.now() - began, RADIUS, still()))
  if (!frame && typeof requestAnimationFrame === 'function') schedule()
  return () => painters.delete(painter)
}
</script>

<script setup lang="ts">
// The loading indicator, after Material 3's expressive one: a filled shape
// that turns as it changes from one shape to the next (loadingShapes.ts). It
// stands in for intelqi-ui's spinner everywhere (vite.config.ts), buttons
// included, so it takes the same props: a fixed size, or any size class
// (16px without either); the text colour, or a theme; and `track`, which sets
// it in a faint round container. It takes the text colour.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { __ } from './lib/i18n'

const props = defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg'
  theme?: 'gray' | 'red'
  track?: boolean
}>()

const SIZES = { xs: '.75rem', sm: '.875rem', md: '1rem', lg: '1.25rem' }

const box = computed(() => {
  const size = props.size ? SIZES[props.size] : undefined
  return size ? { width: size, height: size } : undefined
})
const tone = computed(() => (props.theme ? { gray: 'text-ink-gray-8', red: 'text-ink-red-7' }[props.theme] : undefined))

const shape = ref<SVGPathElement>()
let leave: (() => void) | undefined
onMounted(() => {
  leave = follow((d) => shape.value?.setAttribute('d', d))
})
onBeforeUnmount(() => leave?.())
</script>

<template>
  <svg
    class="inline-block shrink-0"
    :class="tone"
    :style="box"
    width="16"
    height="16"
    viewBox="-24 -24 48 48"
    role="status"
    :aria-label="__('Loading')"
    data-loading-indicator
  >
    <circle v-if="track" r="24" fill="currentColor" fill-opacity=".15" />
    <path ref="shape" fill="currentColor" />
  </svg>
</template>
