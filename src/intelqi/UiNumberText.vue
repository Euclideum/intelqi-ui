<script setup lang="ts">
// A translated phrase with numbers in it ("{0} of {1}", "{0} answered"),
// each number a UiNumber that rolls to its new value. Give it the phrase as
// translated, with its places still marked, and the values for them:
//
//   <UiNumberText :text="__('{0} of {1}')" :values="[answered, total]" />
//
// so the words stay in the order the language puts them. A value that is
// not a number (a name, a date) is written as it is.
import { computed } from 'vue'
import type { Format } from '@number-flow/vue'
import UiNumber from './UiNumber.vue'

const props = defineProps<{
  text: string
  values: (number | string | null | undefined)[]
  /** How to write each number, by its place: formats[1] for {1}. */
  formats?: (Format | undefined)[]
}>()

type Part = { place: number } | { words: string }
const parts = computed(() =>
  props.text
    .split(/(\{\d+\})/)
    .filter(Boolean)
    .map((part): Part => {
      const place = /^\{(\d+)\}$/.exec(part)
      return place ? { place: Number(place[1]) } : { words: part }
    }),
)
</script>

<template>
  <span>
    <template v-for="(part, index) in parts" :key="index">
      <template v-if="'place' in part">
        <UiNumber v-if="typeof values[part.place] === 'number'" :value="values[part.place] as number" :format="formats?.[part.place]" />
        <template v-else>{{ values[part.place] ?? '' }}</template>
      </template>
      <template v-else>{{ part.words }}</template>
    </template>
  </span>
</template>
