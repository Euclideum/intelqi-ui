<script setup lang="ts">
// Text that comes in a piece at a time instead of all at once: split into
// words (or characters, or kept whole), each piece fades up out of a soft
// blur a beat after the one before it (ui.css, .ui-text-*). When the text
// changes it comes in again. The pieces add up to the text exactly, spaces
// and all, so it reads and announces as one sentence; readers who ask for
// less motion get it straight away.
//
//   <p aria-live="polite"><UiTextAnimate :text="readout" /></p>
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    /** How to split the text. */
    by?: 'word' | 'character' | 'text'
    /** How each piece comes in. */
    animation?: 'blurInUp' | 'blurIn' | 'fadeUp'
    /** Seconds across which the pieces start, first to last. */
    duration?: number
    /** Seconds before the first piece starts. */
    delay?: number
  }>(),
  { by: 'word', animation: 'blurInUp', duration: 0.3, delay: 0 },
)

const pieces = computed(() => {
  if (!props.text) return []
  if (props.by === 'character') return Array.from(props.text)
  if (props.by === 'word') return props.text.split(/(\s+)/).filter(Boolean)
  return [props.text]
})
// Each piece starts this long after the one before; a long text still
// finishes coming in within the duration.
const step = computed(() => props.duration / Math.max(1, pieces.value.length))
</script>

<template>
  <span :key="text" class="ui-text" :data-animation="animation">
    <span
      v-for="(piece, index) in pieces"
      :key="index"
      class="ui-text-piece"
      :style="{ animationDelay: `${delay + index * step}s` }"
      >{{ piece }}</span
    >
  </span>
</template>
