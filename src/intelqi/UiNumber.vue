<script setup lang="ts">
// A number on the page: formatted in the person's language (formatNumber),
// and when it changes its digits roll to the new value rather than swap
// (each digit turning on its own, the number's width easing to fit). The
// first value is simply there. Still for anyone who asks for less motion,
// on the device or in Settings (Custom corner, motion.ts).
//
// The rolling digits are drawn apart from the page's text, so the number is
// also written out plainly for screen readers and for reading the page's
// text (tests, copying); the drawing itself is hidden from screen readers so
// the number is read once.
//
//   <UiNumber :value="count" />
//   <UiNumber :value="score" :format="{ maximumFractionDigits: 1 }" suffix="%" />
//   <UiNumber :value="price" :format="{ style: 'currency', currency }" />
import { computed } from 'vue'
import NumberFlow, { type Format } from '@number-flow/vue'
import { formatNumber, language } from './lib/format'
import { motionReduced } from './motion'

const props = defineProps<{
  value: number | null | undefined
  /** How to write it (Intl.NumberFormat options), as formatNumber takes them. */
  format?: Format
  /** Text before and after the number that is part of it ("+", "%", "k"). */
  prefix?: string
  suffix?: string
}>()

const known = computed(() => props.value !== null && props.value !== undefined && !Number.isNaN(props.value))
// A format the browser cannot write (a currency code it does not know) is
// written plainly instead, the number then the code, as formatCurrency does.
const writable = computed(() => {
  try {
    new Intl.NumberFormat(language(), props.format)
    return true
  } catch {
    return false
  }
})
const text = computed(() => {
  if (!known.value) return ''
  if (!writable.value) return `${props.prefix ?? ''}${formatNumber(props.value)} ${props.format?.currency ?? ''}`.trim() + (props.suffix ?? '')
  return `${props.prefix ?? ''}${formatNumber(props.value, props.format)}${props.suffix ?? ''}`
})
</script>

<template>
  <span v-if="known && !writable" class="ui-number" data-number>{{ text }}</span>
  <span v-else-if="known" class="ui-number" data-number>
    <span class="sr-only">{{ text }}</span>
    <NumberFlow
      :value="value as number"
      :locales="language()"
      :format="format"
      :prefix="prefix"
      :suffix="suffix"
      :animated="!motionReduced"
      aria-hidden="true"
    />
  </span>
</template>
