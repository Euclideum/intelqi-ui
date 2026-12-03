<script setup lang="ts" generic="T extends string">
// A choice from a short list: the current choice and a
// chevron; pressed, it holds its tighter radius until the list closes. The
// list is a menu panel with a check beside the current choice.
//
// `pill` is the sort's round pill on the right of the top bar; `tab` the
// quieter square-cornered tab of the filters, for a choice beside the trail
// (a list's scope).
import { computed, ref } from 'vue'
import { __ } from './lib/i18n'
import { BAR_PILL, PILL } from './classes'
import { vMagnetic } from './magnetic'
import UiMenuPanel from './UiMenuPanel.vue'
import UiMenuItem from './UiMenuItem.vue'

// Attributes (data-*, classes) belong to the trigger, not the wrapper.
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    options: { label: string; value: T }[]
    variant?: 'pill' | 'tab'
    /** The trigger's accessible name; `{0}` is the current choice. */
    label?: string
    /** The list's accessible name. */
    listLabel?: string
  }>(),
  { variant: 'pill', label: undefined, listLabel: undefined },
)
const model = defineModel<T>({ required: true })
const open = ref(false)
const current = computed(() => props.options.find((option) => option.value === model.value)?.label ?? '')
const triggerLabel = computed(() => (props.label ? props.label.replace('{0}', current.value) : __('Sort: {0}', [current.value])))

function onFocusOut(event: FocusEvent) {
  const root = event.currentTarget as HTMLElement
  if (!root.contains(event.relatedTarget as Node | null)) open.value = false
}

function choose(value: T) {
  model.value = value
  open.value = false
}
</script>

<template>
  <div class="relative" @focusout="onFocusOut" @keydown.esc="open = false">
    <button
      v-magnetic
      type="button"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-label="triggerLabel"
      :data-active="open"
      :class="variant === 'tab' ? [BAR_PILL, open && '!bg-dash-tint/[.09] !text-dash-800'] : PILL"
      v-bind="$attrs"
      @click="open = !open"
    >
      <span class="select-none whitespace-nowrap" :class="variant === 'tab' && 'text-[.875rem] text-dash-800'">{{ current }}</span>
      <span class="lucide-chevron-down size-[1em] transition-transform duration-200" :class="open && 'rotate-180'" aria-hidden="true" />
    </button>
    <div
      class="invisible absolute top-full z-20 pt-[.5em] opacity-0 transition-[opacity,visibility] duration-200"
      :class="[variant === 'tab' ? 'start-0' : 'end-0', open && '!visible !opacity-100 !transition-none']"
    >
      <UiMenuPanel role="listbox" :aria-label="listLabel ?? __('Sort by')" class="min-w-[11em]">
        <UiMenuItem
          v-for="option in options"
          :key="option.value"
          role="option"
          :aria-selected="option.value === model"
          :selected="option.value === model"
          @click="choose(option.value)"
        >
          {{ option.label }}
          <template #end>
            <span class="lucide-check size-[1em]" :class="option.value === model ? 'opacity-100' : 'opacity-0'" aria-hidden="true" />
          </template>
        </UiMenuItem>
      </UiMenuPanel>
    </div>
  </div>
</template>
