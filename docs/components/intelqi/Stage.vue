<script setup lang="ts">
// A framed stage for a live example on the IntelQI pages.
withDefaults(defineProps<{ padded?: boolean; tall?: boolean }>(), { padded: true })
</script>

<template>
  <div
    class="not-prose my-5 flex flex-wrap items-center justify-center gap-4 overflow-hidden rounded-7 border border-outline-gray-1 bg-surface-gray-1"
    :class="[padded ? 'p-8' : '', tall ? 'min-h-[22rem]' : '']"
  >
    <slot />
  </div>
</template>
