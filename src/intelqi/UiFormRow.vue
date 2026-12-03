<script setup lang="ts">
// One settings or form row: the label and its info tip on the left, the
// control on the right. `stacked` puts a wide control (text area, rich text,
// a list) under the label instead. Help text goes in `help` (shown in the
// tooltip), never under the label. `note` is a short state fragment shown
// under the label, for example "Requires self sign-up".
import { computed, onMounted, onUpdated, ref } from 'vue'
import InfoTip from './UiInfoTip.vue'

const props = defineProps<{
  label: string
  help?: string
  note?: string | null
  stacked?: boolean
  /** Id of the control the label names; found automatically when omitted. */
  labelFor?: string
}>()

const CONTROL = '[data-slot="control"], [role="switch"], [role="checkbox"], input, select, textarea, [role="combobox"]'
const control = ref<HTMLElement | null>(null)
const found = ref<string | undefined>()
const target = computed(() => props.labelFor ?? found.value)
function detect() {
  if (!props.labelFor) found.value = control.value?.querySelector<HTMLElement>(CONTROL)?.id || undefined
}
onMounted(detect)
onUpdated(detect)
</script>

<template>
  <div :class="stacked ? 'space-y-2 py-3' : 'flex items-center justify-between gap-6 py-3'" data-form-row>
    <div class="min-w-0" :class="stacked ? '' : 'flex-1'">
      <div class="flex min-h-5 items-center gap-1">
        <component :is="target ? 'label' : 'span'" :for="target" class="text-base-medium text-ink-gray-8" :class="{ 'cursor-pointer': target }" data-form-row-label>
          {{ label }}
        </component>
        <InfoTip v-if="help" :text="help" :label="label" />
      </div>
      <p v-if="note" class="mt-0.5 text-p-sm text-ink-gray-5" data-form-row-note>{{ note }}</p>
    </div>
    <div ref="control" :class="stacked ? 'w-full' : 'flex shrink-0 items-center justify-end'">
      <slot />
    </div>
  </div>
</template>
