<script setup lang="ts">
// Marks what it holds as embedded in another surface (shared/record/
// embedding.ts), so list pages placed inside a record's tab draw their header
// and filters in the tab instead of sending them up into the page's top bar.
import { provide } from 'vue'
import { RECORD_EMBEDDED } from './embedding'

provide(RECORD_EMBEDDED, true)
</script>

<template>
  <slot />
</template>
