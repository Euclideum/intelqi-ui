<script setup lang="ts">
// A glow rising from the bottom edge of what it is placed in, always on the
// move as if it were listening (styles/voiceglow.css): five soft lobes of
// colour, side by side, each rising and blooming with a level of its own and
// blurred into one light. With nothing to listen to, each level is made up:
// slow wandering waves, a new target every so often, reached quickly and
// let go slowly, as a voice's loudness rises and falls. Only each lobe's
// size and opacity change, frame by frame, which the graphics card moves
// without repainting. Place it inside a positioned box, which clips it; it
// pauses while the page is hidden and stays still for anyone who asks for
// less motion.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersReducedMotion } from './spring'

const lobes = ref<HTMLElement[]>([])
const COUNT = 5

interface Lobe {
  level: number
  target: number
  next: number
  phase: number
  speed: number
}

let frame = 0
let last = 0
const state: Lobe[] = Array.from({ length: COUNT }, (_, index) => ({
  level: 0.4,
  target: 0.5,
  next: 0,
  phase: index * 1.7,
  speed: 0.6 + Math.random() * 0.5,
}))

function paint(element: HTMLElement | undefined, level: number, index: number) {
  if (!element) return
  // The middle lobes reach a little higher than the outer ones.
  const reach = 1 - Math.abs(index - (COUNT - 1) / 2) * 0.12
  element.style.transform = `scale(${0.85 + level * 0.3}, ${(0.35 + level * 0.75) * reach})`
  element.style.opacity = String(0.35 + level * 0.6)
}

function tick(now: number) {
  const seconds = Math.min(0.1, (now - (last || now)) / 1000)
  last = now
  state.forEach((lobe, index) => {
    if (now >= lobe.next) {
      lobe.target = 0.15 + Math.random() * 0.85
      lobe.next = now + 280 + Math.random() * 900
    }
    lobe.phase += seconds * lobe.speed * 2.4
    const wave = 0.5 + 0.5 * Math.sin(lobe.phase) * Math.sin(lobe.phase * 0.37 + index)
    const want = Math.min(1, lobe.target * 0.75 + wave * 0.35)
    // Rises quickly, falls slowly.
    const rate = want > lobe.level ? 5 : 1.6
    lobe.level += (want - lobe.level) * Math.min(1, rate * seconds)
    paint(lobes.value[index], lobe.level, index)
  })
  frame = requestAnimationFrame(tick)
}

function start() {
  if (frame || prefersReducedMotion() || document.hidden) return
  last = 0
  frame = requestAnimationFrame(tick)
}
function stop() {
  cancelAnimationFrame(frame)
  frame = 0
}
const onVisibility = () => (document.hidden ? stop() : start())

onMounted(() => {
  state.forEach((lobe, index) => paint(lobes.value[index], 0.45, index))
  start()
  document.addEventListener('visibilitychange', onVisibility)
})
onBeforeUnmount(() => {
  stop()
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<template>
  <span class="ui-voice-glow" aria-hidden="true">
    <span v-for="index in COUNT" :key="index" :ref="(el) => el && (lobes[index - 1] = el as HTMLElement)" class="ui-voice-lobe" :data-lobe="index" />
  </span>
</template>
