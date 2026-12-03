<script setup lang="ts" generic="T extends string">
// The scope of a list (for example Available, My courses, Drafts), drawn as
// the listing's filters: quiet square-cornered tabs, the current
// one a dark pill. In the top bar, beside the page's trail, it is one tab
// with the current scope and a chevron, opening the list of scopes. Put it in
// the toolbar's `scope` slot. Hidden when only one scope is offered.
import { FILTER, FILTER_ON } from '../../classes'
import UiSort from '../../UiSort.vue'
import { useToolbarPlacement } from './placement'
import type { ListOption } from './types'

defineProps<{ options: ListOption<T>[]; label: string }>()
const model = defineModel<T>({ required: true })
const placement = useToolbarPlacement()
</script>

<template>
  <template v-if="options.length > 1">
    <UiSort v-if="placement === 'bar'" v-model="model" :options="options" variant="tab" :label="`${label}: {0}`" :list-label="label" data-list-scope />
    <div v-else role="radiogroup" :aria-label="label" class="flex flex-wrap gap-[.25em]" data-list-scope>
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        role="radio"
        :aria-checked="option.value === model"
        :class="option.value === model ? FILTER_ON : FILTER"
        @click="model = option.value"
      >
        <span class="whitespace-nowrap text-[.875rem]">{{ option.label }}</span>
      </button>
    </div>
  </template>
</template>
