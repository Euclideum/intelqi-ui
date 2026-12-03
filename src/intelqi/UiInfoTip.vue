<script setup lang="ts">
// The (i) beside a label. Help text lives here, never as an inline paragraph.
// Hover or focus shows a tooltip; on phones a tap opens a small popover.
import { Popover } from '../components/Popover'
import { Tooltip } from '../components/Tooltip'
import { __ } from './lib/i18n'
import { useScreenSize } from './lib/useScreenSize'
import UiHelpIcon from './UiHelpIcon.vue'

defineProps<{
  text: string
  /** The label this explains, for the button's accessible name. */
  label: string
}>()
const { isSmallScreen } = useScreenSize()
</script>

<template>
  <Popover v-if="isSmallScreen" side="top" arrow>
    <template #trigger>
      <button
        type="button"
        class="inline-flex size-6 shrink-0 items-center justify-center rounded-3 text-ink-gray-5 hover:text-ink-gray-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-outline-gray-4"
        :aria-label="__('About {0}', [label])"
        data-info-tip
      >
        <UiHelpIcon class="size-4" />
      </button>
    </template>
    <p class="max-w-64 p-2 text-p-sm text-ink-gray-8">{{ text }}</p>
  </Popover>
  <Tooltip v-else :hover-delay="150">
    <template #content><span class="block max-w-72 text-p-sm">{{ text }}</span></template>
    <button
      type="button"
      class="inline-flex size-6 shrink-0 items-center justify-center rounded-3 text-ink-gray-5 hover:text-ink-gray-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-outline-gray-4"
      :aria-label="__('About {0}', [label])"
      data-info-tip
    >
      <UiHelpIcon class="size-4" />
    </button>
  </Tooltip>
  <span class="sr-only">{{ text }}</span>
</template>
