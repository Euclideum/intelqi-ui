<script setup lang="ts">
import { ref } from 'vue'
import { Button, UiNumber, UiClock, UiTextAnimate, UiLoadingIndicator, UiAurora, UiGlow } from 'intelqi-ui'
import Stage from './Stage.vue'

const count = ref(1280)
const burst = ref(0)
const text = ref('Learn, teach and grow in one place.')
</script>

<template>
  <Stage>
    <div class="grid w-full max-w-xl gap-6">
      <div class="flex flex-wrap items-center gap-4">
        <span class="ui-title-l text-ink-gray-9"><UiNumber :value="count" /></span>
        <Button label="Add 37" @click="count += 37" />
        <span class="text-lg text-ink-gray-7"><UiClock :seconds="3725" /></span>
        <UiLoadingIndicator size="md" />
      </div>
      <div class="flex flex-wrap items-center gap-4">
        <UiTextAnimate :key="text" :text="text" class="text-lg text-ink-gray-8" />
        <Button label="Again" @click="text = text.endsWith('.') ? text.slice(0, -1) : text + '.'" />
      </div>
      <div class="flex flex-wrap items-center gap-4">
        <div class="relative rounded-6 bg-surface-gray-2 px-6 py-4 text-base text-ink-gray-8">
          <UiAurora :burst="burst" />
          A burst of light around the edge
        </div>
        <Button label="Play" @click="burst++" />
        <button class="relative overflow-hidden rounded-full bg-surface-gray-2 px-5 py-2.5 text-base text-ink-gray-8">
          <UiGlow />
          Point at me
        </button>
      </div>
    </div>
  </Stage>
</template>
