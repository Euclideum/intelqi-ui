<script setup lang="ts">
// The search in the top bar: a wide pill with
// the search sign, the word, and the shortcut on a small key at its end.
// While the search is open it holds the pressed, squarer corners.
import { searchCompact } from './topSearch'
import { __ } from './lib/i18n'
import { PILL } from './classes'
import { vMagnetic } from './magnetic'

defineProps<{ open?: boolean }>()
defineEmits<{ open: [] }>()

const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
</script>

<template>
  <button
    v-magnetic
    type="button"
    :aria-expanded="open"
    :aria-label="__('Quick search')"
    :data-active="open"
    :class="[PILL, searchCompact ? '!size-[3em] !justify-center !p-0' : 'w-[var(--ui-search-w,14em)] !justify-between !gap-[.5em] !pe-[1em] !ps-[.75em]']"
    data-face-pill
    data-quick-search-entry
    @click="$emit('open')"
  >
    <span class="flex items-center gap-[.5em]">
      <span class="lucide-search size-[1.5em] shrink-0" aria-hidden="true" />
      <span v-if="!searchCompact" class="select-none" data-face>{{ __('Search') }}</span>
    </span>
    <span v-if="!searchCompact" data-face class="dash-key flex h-[1.5em] items-center justify-center gap-[.125em] rounded-[.25em] px-[.375em]" aria-hidden="true">
      <span v-if="mac" class="lucide-command -me-[.0625em] size-[.6em]" />
      <span class="whitespace-nowrap text-[.8125rem] [font-variation-settings:'wght'_500]">{{ mac ? 'K' : 'Ctrl K' }}</span>
    </span>
  </button>
</template>
