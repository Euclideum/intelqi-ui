<script setup lang="ts">
// A radio for a choice of one (the quiz and test players' options), the
// partner of UiCheck: a circle whose edge is drawn by one line. Chosen, the
// line runs round the circle, the circle fills with the accent and a white
// dot springs up in its middle; when another is chosen, it unwinds
// (styles/pages.css, .ui-radio). The real radio lies over the circle, unseen,
// so the keyboard, screen readers and a label around it all work as with any
// radio.
//
// It moves only when the choice changes: a radio that arrives already chosen
// (coming back to a question) is simply drawn chosen.
import { ref, watch } from 'vue'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ checked: boolean; name?: string; value?: string; disabled?: boolean }>()
const emit = defineEmits<{ change: [] }>()

// The one losing the choice gets no event of its own, so follow the prop.
const moved = ref(false)
watch(
  () => props.checked,
  () => (moved.value = true),
)
</script>

<template>
  <span class="ui-radio" :class="$attrs.class" :data-moved="moved || undefined">
    <input type="radio" :name="name" :value="value" :checked="checked" :disabled="disabled" @change="emit('change')" />
    <!-- One drawing, so the track and the line that runs over it are the
         same circle: the face with its track, the line, the dot. -->
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle class="ui-radio-face" cx="10" cy="10" r="9" />
      <circle class="ui-radio-line" cx="10" cy="10" r="9" pathLength="100" />
      <circle class="ui-radio-dot" cx="10" cy="10" r="3.5" />
    </svg>
  </span>
</template>
