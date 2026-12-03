<script setup lang="ts">
// A choice of one from a list, in the app's own look: the field reads like
// the other form fields (a quiet filled box with a chevron), and the list
// opens under it as the account menu's panel (UiMenuPanel), one highlight
// gliding behind the rows and the chosen row marked with a tick. Keyboard,
// typing to jump, screen readers and stacking over dialogs come from the
// headless select underneath. It takes the props of the framework's Select
// it replaces: options as strings or { label, value, disabled, icon,
// description }, a label, a placeholder, and a description or an error under
// the field. The field is as wide as its longest option unless sized.
import { computed, useAttrs, useId } from 'vue'
import { SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectPortal, SelectRoot, SelectTrigger, SelectValue, SelectViewport } from 'reka-ui'
import { usePortalTarget } from '../composables/usePortalTarget'
import { __ } from './lib/i18n'
import GlideList from './GlideList.vue'

defineOptions({ inheritAttrs: false })

type Value = string | number | boolean
export type UiSelectOption =
  | string
  | { label: string; value: Value | null | undefined; disabled?: boolean; icon?: string; description?: string }

const props = withDefaults(
  defineProps<{
    modelValue?: Value | null
    options?: UiSelectOption[]
    label?: string
    placeholder?: string
    description?: string
    error?: string | boolean | null
    disabled?: boolean
    required?: boolean
    size?: 'xs' | 'sm' | 'md' | 'lg'
    /** A form field (the default), or a pill like the top bar's controls. */
    variant?: 'field' | 'pill'
  }>(),
  { modelValue: undefined, options: () => [], label: '', placeholder: '', description: '', error: null, size: 'sm', variant: 'field' },
)
const emit = defineEmits<{ 'update:modelValue': [value: Value] }>()

const attrs = useAttrs()
const id = `ui-select-${useId()}`
const triggerAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const errorText = computed(() => (typeof props.error === 'string' ? props.error : ''))
const invalid = computed(() => Boolean(props.error))
const labelled = computed(() => Boolean(props.label || props.description || errorText.value))
const describedBy = computed(() => [props.description && `${id}-description`, errorText.value && `${id}-error`].filter(Boolean).join(' ') || undefined)

// Options without a value are left out, as the framework's select does.
const choices = computed(() =>
  props.options
    .map((option) => (typeof option === 'string' ? { label: option, value: option as Value } : option))
    .filter((option): option is Exclude<UiSelectOption, string> & { value: Value } => option.value !== null && option.value !== undefined),
)
const same = (a: unknown, b: unknown) => a === b || (a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b))
// The headless select keys rows by text, and refuses an empty one; rows are
// keyed by their place instead, and the value given back is the option's own.
const chosenKey = computed(() => {
  const index = choices.value.findIndex((option) => same(option.value, props.modelValue))
  return index < 0 ? '' : String(index)
})
const chosen = computed(() => (chosenKey.value ? choices.value[Number(chosenKey.value)] : null))
function choose(key: unknown) {
  const option = choices.value[Number(key)]
  if (option && !same(option.value, props.modelValue)) emit('update:modelValue', option.value)
}
const longest = computed(() => [props.placeholder, ...choices.value.map((option) => option.label)].reduce((a, b) => (b.length > a.length ? b : a), ''))

const portal = usePortalTarget()

const FIELD = 'border border-transparent bg-surface-gray-2 text-ink-gray-8 hover:bg-surface-gray-3 focus-visible:ring-outline-gray-3 data-[state=open]:bg-surface-gray-3'
const PILL = 'dash-morph h-[3em] rounded-[1.5em] bg-dash-tint/[.055] pe-[.875em] ps-[1.125em] text-[.875rem] text-dash-800 hover:bg-dash-tint/[.09] focus-visible:ring-dash-800/20 data-[state=open]:rounded-[.4em] data-[state=open]:bg-dash-tint/[.09]'
const SIZE = {
  xs: 'min-h-6 rounded-[.375rem] px-1.5 text-xs',
  sm: 'min-h-7 rounded-[.5rem] px-2 text-base',
  md: 'min-h-8 rounded-[.5rem] px-2.5 text-base',
  lg: 'min-h-10 rounded-[.625rem] px-3 text-lg',
}
</script>

<template>
  <div
    :class="[labelled ? 'flex flex-col gap-1.5' : 'inline-flex', attrs.class]"
    :style="attrs.style as never"
    data-ui-select
  >
    <label v-if="label" :for="id" class="block text-sm leading-tighter" :class="disabled ? 'text-ink-gray-4' : 'text-ink-gray-6'">
      {{ label }}<span v-if="required" class="text-ink-red-3" aria-hidden="true"> *</span>
    </label>
    <SelectRoot :model-value="chosenKey" :disabled="disabled" :required="required" @update:model-value="choose">
      <SelectTrigger
        :id="id"
        v-bind="triggerAttrs"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        class="group/trigger relative flex w-full items-center gap-2 text-start outline-none transition-[background-color,border-color,box-shadow,border-radius] duration-150 ease-dash focus-visible:ring-2 data-[disabled]:cursor-not-allowed data-[placeholder]:text-ink-gray-4 data-[disabled]:text-ink-gray-4"
        :class="[variant === 'pill' ? PILL : [FIELD, SIZE[size]], invalid ? '!border !border-outline-red-3' : '']"
      >
        <span v-if="chosen?.icon" :class="chosen.icon" class="size-4 shrink-0 text-ink-gray-6" aria-hidden="true" />
        <span class="grid min-w-0 flex-1">
          <SelectValue :placeholder="placeholder" class="col-start-1 row-start-1 truncate leading-tighter">
            <template v-if="chosen">{{ chosen.label }}</template>
            <template v-else>{{ placeholder }}</template>
          </SelectValue>
          <!-- Keeps the field as wide as its longest option, so it does not jump. -->
          <span class="invisible col-start-1 row-start-1 h-0 overflow-hidden whitespace-nowrap" aria-hidden="true">{{ longest }}</span>
        </span>
        <span class="lucide-chevron-down size-4 shrink-0 text-ink-gray-4 transition-transform duration-200 ease-dash group-data-[state=open]/trigger:rotate-180" aria-hidden="true" />
      </SelectTrigger>

      <SelectPortal :to="portal">
        <SelectContent
          position="popper"
          side="bottom"
          align="start"
          :side-offset="6"
          :collision-padding="12"
          :body-lock="false"
          class="ui-select-content dash-rim dash-wash dash-panel-shadow z-[100] flex max-h-[min(22rem,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)] max-w-[min(28rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[.875rem] bg-dash-100 dark:bg-dash-200"
        >
          <SelectViewport class="min-h-0 p-[.375rem]">
            <p v-if="!choices.length" class="px-[.625rem] py-[.5rem] text-[.875rem] text-dash-500">{{ __('No options') }}</p>
            <GlideList v-else mark-class="bg-dash-tint/[.06]" class="flex flex-col gap-[2px]">
              <SelectItem
                v-for="(option, index) in choices"
                :key="index"
                :value="String(index)"
                :disabled="option.disabled"
                :text-value="option.label"
                data-glide
                class="relative flex min-h-[2.25rem] w-full cursor-pointer select-none items-center gap-[.625rem] rounded-[.5rem] px-[.625rem] py-[.375rem] text-start text-[.875rem] text-dash-700 outline-none data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[state=checked]:text-dash-800"
              >
                <span v-if="option.icon" :class="option.icon" class="size-[1.125rem] shrink-0 text-dash-500" aria-hidden="true" />
                <span class="min-w-0 flex-1">
                  <SelectItemText class="block truncate">{{ option.label }}</SelectItemText>
                  <span v-if="option.description" class="mt-[.125rem] block text-[.75rem] leading-[1.35] text-dash-500">{{ option.description }}</span>
                </span>
                <SelectItemIndicator class="flex shrink-0">
                  <span class="lucide-check size-[1rem] text-dash-800" aria-hidden="true" />
                </SelectItemIndicator>
              </SelectItem>
            </GlideList>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
    <p v-if="description" :id="`${id}-description`" class="text-xs leading-[1.4] text-ink-gray-5">{{ description }}</p>
    <p v-if="errorText" :id="`${id}-error`" class="text-xs leading-[1.4] text-ink-red-4" role="alert">{{ errorText }}</p>
  </div>
</template>
