<script setup lang="ts">
// A rule between groups of menu rows. A list item in a list.
withDefaults(defineProps<{ as?: 'div' | 'li' }>(), { as: 'div' })
</script>

<template>
  <component :is="as" role="separator" class="mx-[.375em] my-[.25em] h-px shrink-0 bg-dash-800/10" />
</template>
