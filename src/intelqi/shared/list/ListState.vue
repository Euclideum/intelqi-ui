<script setup lang="ts">
// The compact, centred state of a list area: empty (an icon, one short line
// and the primary action in the slot) or error (the reason and Retry).
// Loading placeholders belong to the table and the card grid themselves.
import { Button } from '../../../components/Button'
import { __ } from '../../lib/i18n'

withDefaults(
  defineProps<{
    /** One short line, for example "No assignments." */
    text: string
    kind?: 'empty' | 'error'
    icon?: string
  }>(),
  { kind: 'empty', icon: undefined },
)
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 px-4 py-14 text-center"
    :role="kind === 'error' ? 'alert' : undefined"
    :data-list-state="kind"
  >
    <span
      class="size-6"
      :class="[icon ?? (kind === 'error' ? 'lucide-circle-alert' : 'lucide-inbox'), kind === 'error' ? 'text-ink-red-4' : 'text-ink-gray-4']"
      aria-hidden="true"
    />
    <p class="max-w-sm text-base text-ink-gray-7">{{ text }}</p>
    <div v-if="kind === 'error' || $slots.default" class="flex flex-wrap justify-center gap-2">
      <slot />
      <Button v-if="kind === 'error'" icon-left="lucide-rotate-cw" :label="__('Retry')" @click="emit('retry')" />
    </div>
  </div>
</template>
