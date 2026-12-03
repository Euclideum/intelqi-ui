<script setup lang="ts">
// One look for every menu and dropdown: a
// raised panel, lit from above, with one hover highlight gliding behind its
// rows. A row's corners are the panel's less its padding, so the two curves
// run parallel.
import GlideList from './GlideList.vue'

withDefaults(defineProps<{ as?: 'div' | 'ul' }>(), { as: 'div' })
</script>

<template>
  <GlideList
    :as="as"
    mark-class="bg-dash-tint/[.06]"
    class="ui-menu-panel dash-rim dash-wash flex flex-col gap-[2px] rounded-[.875em] dash-panel-shadow bg-dash-100 p-[.375em] dark:bg-dash-200"
  >
    <slot />
  </GlideList>
</template>
