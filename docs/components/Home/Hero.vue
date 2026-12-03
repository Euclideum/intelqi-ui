<script setup lang="ts">
import LucideRight from '~icons/lucide/arrow-right'
import { withBase } from 'vitepress'
import UiMark from '../../../src/intelqi/UiMark.vue'
</script>

<template>
  <div class="grid gap-5 max-w-7xl mx-auto w-full">
    <div class="my-12 px-4 sm:px-5 flex flex-col items-center text-center mx-auto">
      <UiMark class="h-12 text-ink-gray-9 mb-6" />
      <h1 class="ui-title-xl text-ink-gray-9">The IntelQI design system</h1>

      <p class="mt-4 text-p-base sm:text-p-lg text-ink-gray-6 mx-auto max-w-xl">
        One look across every IntelQI product: the desk, portals and apps.
        Components, page patterns, tokens and data composables for Vue.
      </p>

      <div class="flex gap-3 mt-7 mx-auto">
        <a
          :href="withBase('/docs/getting-started')"
          class="inline-flex items-center gap-2 h-9 px-4 rounded-full text-base font-medium text-ink-base bg-surface-gray-10 hover:bg-surface-gray-9 active:bg-surface-gray-8 transition-colors focus:outline-none focus-visible:ring focus-visible:ring-outline-gray-3"
        >
          Get started
          <LucideRight class="h-4 w-4" />
        </a>
        <a
          :href="withBase('/docs/intelqi/overview')"
          class="inline-flex items-center gap-2 h-9 px-4 rounded-full text-base font-medium text-ink-gray-8 bg-surface-gray-2 hover:bg-surface-gray-3 transition-colors focus:outline-none focus-visible:ring focus-visible:ring-outline-gray-3"
        >
          The design system
        </a>
      </div>
    </div>
  </div>
</template>
