<script setup lang="ts">
// A wait with nothing to show yet: the loading indicator on its own, in the
// accent, in the middle of the space it is given. No word is shown; a screen
// reader hears "Loading", or `label` where the wait has a name of its own.
import UiLoadingIndicator from './UiLoadingIndicator.vue'

defineProps<{ label?: string }>()
</script>

<template>
  <div class="flex items-center justify-center text-dash-accent" data-loading>
    <UiLoadingIndicator class="size-[1.75rem]" v-bind="label ? { 'aria-label': label } : {}" />
  </div>
</template>
