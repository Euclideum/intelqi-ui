<script setup lang="ts">
// The site's logo + name, linking home. Read from themeConfig, so any consumer
// gets it for free; renders nothing when neither is configured. The logo is one
// picture, or one for each theme ({ light, dark }).
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { theme } = useData()
const name = computed(() => theme.value.name ?? '')
const logo = computed<{ light: string; dark: string } | null>(() => {
  const value = theme.value.logo
  if (!value) return null
  return typeof value === 'string' ? { light: value, dark: value } : value
})
</script>

<template>
  <a
    v-if="logo || name"
    :href="withBase('/')"
    class="flex items-center gap-2 min-w-0"
  >
    <template v-if="logo">
      <img :src="withBase(logo.light)" class="w-6 shrink-0 dark:hidden" :alt="name" />
      <img :src="withBase(logo.dark)" class="hidden w-6 shrink-0 dark:block" :alt="name" />
    </template>
    <span
      v-if="name"
      class="ui-wordmark text-[17px] text-ink-gray-9 truncate"
    >
      {{ name }}
    </span>
  </a>
</template>
