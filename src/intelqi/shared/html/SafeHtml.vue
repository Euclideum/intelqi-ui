<script setup lang="ts">
// The only place where HTML is inserted into a page (P-015 R-13).
import { computed } from 'vue'
import { sanitizeHtml, type HtmlProfile } from './sanitize'

const props = defineProps<{ html: string | null | undefined; profile?: HtmlProfile; tag?: string }>()
const clean = computed(() => sanitizeHtml(props.html, props.profile))
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- cleaned by sanitizeHtml above -->
  <component :is="tag ?? 'div'" v-html="clean" />
</template>
