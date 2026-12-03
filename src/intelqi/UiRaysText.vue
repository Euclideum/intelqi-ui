<script setup lang="ts">
// A headline that arrives with a light sweep (rays.ts). The real text stays
// in the page, hidden while the canvas draws the same glyphs over it, and
// takes over once the sweep has played. Each headline plays once per visit
// to the site (this tab): coming back to its page shows it plain. The light
// takes the colours of --ui-rays-inner and --ui-rays-outer.
//
//   <h1 class="ui-title-xl"><UiRaysText>{{ greeting }}</UiRaysText></h1>
//
// Text that is not on screen, readers who ask for less motion, and devices
// that cannot draw the light on their graphics chip get the plain text
// straight away. Until the page's scripts run it waits hidden, fading in
// after a few seconds if they never do. Its spans take the variation settings
// of the heading they sit in, which the framework would otherwise reset on
// every span (and a canvas could not follow).
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { pageKey } from './lib/pageKey'
import { canRevealText, channels, revealText } from './rays'
import { prefersReducedMotion } from './spring'

const props = withDefaults(
  defineProps<{
    /** Play once the text is well into view rather than straight away. */
    onView?: boolean
    /** How bright the light gets, from 0 to 1. */
    strength?: number
  }>(),
  { onView: false, strength: 1 },
)
const emit = defineEmits<{ revealed: [] }>()

type Phase = 'pending' | 'waiting' | 'playing' | 'settling' | 'done'
const phase = ref<Phase>('pending')
const text = ref<HTMLElement>()
const wrap = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const drawing = computed(() => phase.value === 'playing' || phase.value === 'settling')

let stop: (() => void) | null = null
let observer: IntersectionObserver | null = null
let settle = 0
let revealed = false
// Set once the page is on its way out: no light starts after that.
let leaving = false

// The headlines whose light has played in this tab, by their text.
const PLAYED = 'ui-rays-played'
function playedList(): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(PLAYED) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}
function markPlayed(key: string) {
  try {
    sessionStorage.setItem(PLAYED, JSON.stringify([...new Set([...playedList(), key])]))
  } catch {
    // Without storage the light may play again on the next visit.
  }
}

function halt() {
  stop?.()
  stop = null
}

/** Resolves once the page holding the text has finished rising in (App.vue), so the light plays on a still page. */
function landed(el: HTMLElement): Promise<void> {
  const page = el.closest<HTMLElement>('.ui-route-enter-active, .ui-route-enter-from')
  if (!page) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => {
      page.removeEventListener('transitionend', onEnd)
      window.clearTimeout(timer)
      resolve()
    }
    const onEnd = (event: TransitionEvent) => event.target === page && event.propertyName === 'translate' && done()
    page.addEventListener('transitionend', onEnd)
    const timer = window.setTimeout(done, 800)
  })
}

async function begin() {
  const el = text.value
  const key = el?.textContent?.trim() ?? ''
  if (!el || !el.offsetParent || prefersReducedMotion() || !canRevealText() || playedList().includes(key)) {
    phase.value = 'done'
    return
  }
  await landed(el)
  if (leaving || !text.value) return
  markPlayed(key)
  if (!props.onView) {
    phase.value = 'playing'
    return
  }
  phase.value = 'waiting'
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      phase.value = 'playing'
    },
    { threshold: 0.6 },
  )
  observer.observe(el)
}

watch(phase, async (now) => {
  if (now === 'playing') {
    await nextTick()
    if (!wrap.value || !canvas.value || !text.value) return
    halt()
    const style = getComputedStyle(text.value)
    stop = revealText({
      wrap: wrap.value,
      canvas: canvas.value,
      target: text.value,
      inner: channels(style.getPropertyValue('--ui-rays-inner'), [0.16, 0.94, 0.82]),
      outer: channels(style.getPropertyValue('--ui-rays-outer'), [0, 0.65, 1]),
      strength: props.strength,
      onDone: () => (phase.value = 'settling'),
    })
  } else if (now === 'settling') {
    settle = window.setTimeout(() => (phase.value = 'done'), 400)
  } else if (now === 'done') {
    halt()
  }
  // What follows the headline can come in once its light is on the way out.
  if ((now === 'settling' || now === 'done') && !revealed) {
    revealed = true
    emit('revealed')
  }
})

// Leaving the page puts the light out at once and shows the text, so none of
// the light goes along with the page as it fades away.
const route = useRoute()
watch(
  () => (route ? pageKey(route) : ''),
  () => {
    leaving = true
    observer?.disconnect()
    window.clearTimeout(settle)
    phase.value = 'done'
  },
)

onMounted(begin)
onBeforeUnmount(() => {
  observer?.disconnect()
  window.clearTimeout(settle)
  halt()
})
</script>

<template>
  <span class="relative block [font-variation-settings:inherit]">
    <span
      ref="text"
      class="block [font-variation-settings:inherit]"
      :class="{ 'ui-rays-pending': phase === 'pending', 'opacity-0': phase === 'playing' || phase === 'waiting' }"
    >
      <slot />
    </span>
    <span
      v-if="drawing"
      ref="wrap"
      aria-hidden="true"
      class="ui-rays pointer-events-none absolute -inset-x-[3.2em] -inset-y-[1.6em] overflow-hidden transition-opacity duration-300"
      :class="{ 'opacity-0': phase === 'settling' }"
    >
      <canvas ref="canvas" class="absolute inset-0 size-full" />
    </span>
  </span>
</template>
