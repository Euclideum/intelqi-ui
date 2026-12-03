<script setup lang="ts">
// A checkbox for a choice of several (the test player's options): a square
// whose edge is drawn by one line. Ticked, the line runs round the square and
// into the tick, the square fills with the accent and the tick turns white;
// unticked, it unwinds (styles/pages.css, .ui-check). The real checkbox lies
// over the square, unseen, so the keyboard, screen readers and a label around
// it all work as with any checkbox.
//
// It moves only when the person ticks or unticks it: a box that arrives
// already ticked (coming back to a question) is simply drawn ticked.
import { ref } from 'vue'

defineOptions({ inheritAttrs: false })
defineProps<{ checked: boolean; name?: string; disabled?: boolean }>()
const emit = defineEmits<{ change: [checked: boolean] }>()

const moved = ref(false)
function onChange(event: Event) {
  moved.value = true
  emit('change', (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <span class="ui-check" :class="$attrs.class" :data-moved="moved || undefined">
    <input type="checkbox" :name="name" :checked="checked" :disabled="disabled" @change="onChange" />
    <span class="ui-check-box" aria-hidden="true">
      <svg viewBox="0 0 21 21">
        <!-- One line: the tick first, then on round the square. -->
        <path d="M5,10.75 L8.5,14.25 L19.4,2.3 C18.8333333,1.43333333 18.0333333,1 17,1 L4,1 C2.35,1 1,2.35 1,4 L1,17 C1,18.65 2.35,20 4,20 L17,20 C18.65,20 20,18.65 20,17 L20,7.99769186" />
      </svg>
    </span>
  </span>
</template>
