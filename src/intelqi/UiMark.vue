<script setup lang="ts">
// The product's mark (brand.ts). Size it by its width or its height; it keeps
// its own proportions.
//
// The IntelQI logo (markStyle 'tile') is the four-point star on a rounded
// square, as the IntelQI website draws it: a white star on a near-black square
// in light, a near-black star on a white square in dark, the star at 84% on
// the dark square, where a light shape reads larger.
//
// A product's own mark (markStyle 'glyph') is drawn in the text colour; inside
// a .ui-logo (the sidebar's link), pointing at it fills it with the accent
// colours, lighter at its heart like a glow from within (ui.css).
import { computed, useId } from 'vue'
import { brand, MARK_PATH, MARK_RADIUS } from './brand'

const glow = `ui-mark-glow-${useId()}`
const ratio = computed(() => {
  const box = brand.markViewBox.split(/\s+/).map(Number)
  return box.length === 4 ? `${box[2]} / ${box[3]}` : undefined
})
</script>

<template>
  <svg v-if="brand.markStyle === 'tile'" viewBox="0 0 24 24" aria-hidden="true" class="ui-mark-tile aspect-square shrink-0" data-mark="tile">
    <rect width="24" height="24" :rx="MARK_RADIUS" class="fill-[#111111] dark:fill-white" />
    <path :d="MARK_PATH" class="origin-[12px_12px] scale-[0.84] fill-white dark:scale-100 dark:fill-[#111111]" />
  </svg>
  <svg v-else :viewBox="brand.markViewBox" fill="currentColor" aria-hidden="true" class="shrink-0" :style="{ aspectRatio: ratio }">
    <defs>
      <radialGradient :id="glow" cx="50%" cy="45%" r="70%">
        <stop offset="0%" class="ui-glow-from" />
        <stop offset="55%" class="ui-glow-mid" />
        <stop offset="100%" class="ui-glow-to" />
      </radialGradient>
    </defs>
    <path :d="brand.markPath" :fill="`url(#${glow})`" />
  </svg>
</template>
