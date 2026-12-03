<script setup lang="ts">
// Time left on a clock ("4:05", "1:02:09"): hours when there are any, then
// minutes and seconds, each a rolling number (UiNumber's, in one group so
// they turn together), seconds and, under hours, minutes always two digits.
// Written out plainly for screen readers and the page's text, as UiNumber is.
import { computed } from 'vue'
import NumberFlow, { NumberFlowGroup } from '@number-flow/vue'
import { language } from './lib/format'
import { motionReduced } from './motion'

const props = defineProps<{ seconds: number }>()

const parts = computed(() => {
  const total = Math.max(0, Math.floor(props.seconds))
  return { h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 }
})
const two = { minimumIntegerDigits: 2 } as const
const text = computed(() => {
  const { h, m, s } = parts.value
  const pad = (value: number) => String(value).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
})
</script>

<template>
  <span class="ui-number" data-number>
    <span class="sr-only">{{ text }}</span>
    <NumberFlowGroup>
      <span aria-hidden="true" class="inline-flex items-baseline">
        <NumberFlow v-if="parts.h" :value="parts.h" :locales="language()" :animated="!motionReduced" :trend="-1" suffix=":" />
        <NumberFlow :value="parts.m" :locales="language()" :format="parts.h ? two : undefined" :animated="!motionReduced" :trend="-1" suffix=":" />
        <NumberFlow :value="parts.s" :locales="language()" :format="two" :animated="!motionReduced" :trend="-1" />
      </span>
    </NumberFlowGroup>
  </span>
</template>
