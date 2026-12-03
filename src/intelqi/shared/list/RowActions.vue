<script setup lang="ts">
// The trailing "..." menu of a table row. It sits above the row's stretched
// link (`relative z-10`), so opening the menu never opens the row.
import { computed } from 'vue'
import { Button } from '../../../components/Button'
import { Dropdown } from '../../../components/Dropdown'
import { __ } from '../../lib/i18n'
import type { RowAction } from './types'

const props = defineProps<{
  actions: RowAction[]
  /** Names the row in the button's accessible name, for example the title. */
  label: string
}>()
const options = computed(() => props.actions.map((action) => ({ ...action })))
</script>

<template>
  <div class="relative z-10 flex justify-end" data-row-actions>
    <Dropdown v-if="actions.length" :options="options" align="end">
      <Button variant="ghost" icon="lucide-ellipsis" :aria-label="__('Actions for {0}', [label])" />
    </Dropdown>
  </div>
</template>
