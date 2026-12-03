<script setup lang="ts">
// The product's wordmark (brand.ts, setBrand), in the text colour. Size it by
// its height, about 0.4 of the mark's beside it; it keeps its own proportions.
// With no wordmark set it draws the product's name as a heading.
import { computed } from 'vue'
import { brand } from './brand'

const ratio = computed(() => {
  const box = brand.wordmarkViewBox?.split(/\s+/).map(Number)
  return box && box.length === 4 ? `${box[2]} / ${box[3]}` : undefined
})
</script>

<template>
  <svg
    v-if="brand.wordmarkPath && brand.wordmarkViewBox"
    :viewBox="brand.wordmarkViewBox"
    fill="currentColor"
    aria-hidden="true"
    class="shrink-0"
    :style="{ aspectRatio: ratio }"
  >
    <path :d="brand.wordmarkPath" />
  </svg>
  <span v-else class="ui-wordmark whitespace-nowrap">{{ brand.productName }}</span>
</template>
