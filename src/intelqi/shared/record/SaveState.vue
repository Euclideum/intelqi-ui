<script setup lang="ts">
// The save state of a record editor, worded the same on every editor.
import { computed } from 'vue'
import { Badge } from '../../../components/Badge'
import { __ } from '../../lib/i18n'

export type SaveStateValue = 'clean' | 'unsaved' | 'saving' | 'saved' | 'failed' | 'conflict' | null

const props = defineProps<{ state: SaveStateValue }>()

const shown = computed(() => {
  switch (props.state) {
    case 'unsaved':
      return { label: __('Unsaved'), theme: 'amber' as const }
    case 'saving':
      return { label: __('Saving'), theme: 'blue' as const }
    case 'saved':
      return { label: __('Saved'), theme: 'green' as const }
    case 'failed':
      return { label: __('Save failed'), theme: 'red' as const }
    case 'conflict':
      return { label: __('Conflict'), theme: 'red' as const }
    default:
      return null
  }
})
</script>

<template>
  <Badge v-if="shown" :theme="shown.theme" variant="subtle" :label="shown.label" data-save-status />
</template>
