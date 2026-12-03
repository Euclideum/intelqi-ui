<script setup lang="ts">
// A site's logo with its name: the site's own picture when it has one, else
// the product's mark; the product's wordmark while the site goes by the
// product's name, else the name as text. Sized from the font size: the mark
// is 2em tall. `stacked` puts the name under the picture.
import { isProductName } from './brand'
import UiMark from './UiMark.vue'
import UiWordmark from './UiWordmark.vue'

defineProps<{ logo?: string | null; name?: string | null; stacked?: boolean }>()
</script>

<template>
  <span class="inline-flex items-center" :class="stacked ? 'flex-col gap-[.75em]' : 'gap-[.625em]'">
    <img v-if="logo" :src="logo" alt="" class="h-[2em] w-auto max-w-[6em] shrink-0 object-contain" />
    <UiMark v-else class="h-[2em]" />
    <UiWordmark v-if="!logo && isProductName(name)" class="h-[.8em]" />
    <span v-else-if="name" class="ui-heading whitespace-nowrap text-[1.125em]">{{ name }}</span>
  </span>
</template>
