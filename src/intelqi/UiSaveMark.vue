<script setup lang="ts">
// Whether what is being typed has been saved, as one small mark in place of
// a line of text (the test player, beside the test's name). While saving,
// Lucide's dashed circle turns slowly with an arrow rising through it, as
// something being sent; once saved, the circle settles into the fading one
// and a check draws itself in its middle; if saving failed, the dashed circle
// holds still around a warning mark, in the warning colour. Drawn inline, in
// lines, so each part can move on its own; the motion is plain CSS
// (animatedIcons.css), after lucide-animated. The stroke is trimmed to the
// weight of the Carbon icons beside it.
//
// What it means is always said in words too: as the mark's tip, and to
// screen readers each time it changes.
defineProps<{
  state: 'saved' | 'saving' | 'failed'
  /** The state in words: `All answers saved`. */
  label: string
}>()

// The dashed circle: eight short arcs.
const DASHES = [
  'M10.1 2.182a10 10 0 0 1 3.8 0',
  'M17.609 3.721a10 10 0 0 1 2.69 2.7',
  'M21.818 10.1a10 10 0 0 1 0 3.8',
  'M20.279 17.609a10 10 0 0 1-2.7 2.69',
  'M13.9 21.818a10 10 0 0 1-3.8 0',
  'M6.391 20.279a10 10 0 0 1-2.69-2.7',
  'M2.182 13.9a10 10 0 0 1 0-3.8',
  'M3.721 6.391a10 10 0 0 1 2.7-2.69',
]
// The fading circle: one long arc from the top, then shorter and shorter ones.
const FADING = ['M12 2a10 10 0 0 1 7.38 16.75', 'M8.644 21.42a10 10 0 0 0 7.631-.38', 'M2.83 16a10 10 0 0 0 2.43 3.4', 'M2.5 8.875a10 10 0 0 0-.5 3', 'M4.636 5.235a10 10 0 0 1 .891-.857']
</script>

<template>
  <span class="ui-save-mark" :data-state="state" :title="label" data-save-mark>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <g class="ui-save-dashed"><path v-for="arc in DASHES" :key="arc" :d="arc" /></g>
      <g class="ui-save-fading"><path v-for="arc in FADING" :key="arc" :d="arc" /></g>
      <g class="ui-save-arrow">
        <path d="m16 12-4-4-4 4" />
        <path d="M12 16V8" />
      </g>
      <path class="ui-save-check" d="m9 12 2 2 4-4" pathLength="1" />
      <g class="ui-save-alert">
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </g>
    </svg>
    <span class="sr-only" role="status" aria-live="polite">{{ label }}</span>
  </span>
</template>
