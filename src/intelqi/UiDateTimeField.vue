<script setup lang="ts">
// A day and a time of day as one field, in the app's own pickers: the date
// opens the calendar, the time its list, side by side under one label. It
// stands in for the browser's own date-and-time field and speaks the same
// way: the value is `YYYY-MM-DDTHH:mm`, or empty, exactly as written on the
// clock where the screen says it applies. Nothing is converted between time
// zones here.
//
// A day picked before any time starts at midnight; clearing the day clears
// the whole value.
import { computed, ref, watch } from 'vue'
import { DatePicker } from '../components/DatePicker'
import { TimePicker } from '../components/TimePicker'
import { __ } from './lib/i18n'

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    label?: string
    description?: string
    error?: string | null
    required?: boolean
    disabled?: boolean
    /** Minutes between the times offered in the list. */
    interval?: number
  }>(),
  { modelValue: '', label: '', description: '', error: null, interval: 15 },
)
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const split = (value: string | null | undefined): [string, string] => {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/.exec(value ?? '')
  return match ? [match[1], match[2] ?? '00:00'] : ['', '']
}
const day = computed(() => split(props.modelValue)[0])
// A time chosen before the day waits here until there is a day to go with it.
const held = ref('')
const time = computed(() => (day.value ? split(props.modelValue)[1] : held.value))
watch(day, (now) => now && (held.value = ''))

function setDay(value: string | null | undefined) {
  const picked = /^\d{4}-\d{2}-\d{2}/.exec(String(value ?? ''))?.[0] ?? ''
  emit('update:modelValue', picked ? `${picked}T${time.value || '00:00'}` : '')
}
function setTime(value: string | null | undefined) {
  const picked = /^\d{2}:\d{2}/.exec(String(value ?? ''))?.[0] ?? ''
  if (day.value) emit('update:modelValue', `${day.value}T${picked || '00:00'}`)
  else held.value = picked
}
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start gap-2" data-ui-date-time>
    <DatePicker
      :model-value="day"
      :label="label"
      :description="description || undefined"
      :error="error || undefined"
      :required="required"
      :disabled="disabled"
      :placeholder="__('Date')"
      @update:model-value="setDay"
    />
    <TimePicker :model-value="time" :label="__('Time')" :interval="interval" :disabled="disabled" :placeholder="__('Time')" @update:model-value="setTime" />
  </div>
</template>
