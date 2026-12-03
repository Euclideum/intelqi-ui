<script setup lang="ts">
// A group of sidebar sections under a small heading, in the dashboard's
// label type (the search dialog's group titles). Narrow, the heading gives
// way to a short rule.
defineProps<{ label?: string }>()
</script>

<template>
  <li class="ui-nav-group flex flex-col" role="none">
    <div v-if="label" class="ui-nav-head relative mb-[.25em] mt-[.75em] flex h-[1.5em] items-center px-[.75em]" aria-hidden="true">
      <span
        class="ui-label whitespace-nowrap transition-opacity duration-300 ease-dash dash-collapsed:opacity-0"
      >
        {{ label }}
      </span>
      <span
        class="ui-nav-rule absolute start-[.5em] top-1/2 h-px w-[2em] bg-dash-800/[.12] opacity-0 transition-opacity duration-300 ease-dash dash-collapsed:opacity-100 dash-collapsed:delay-300"
      />
    </div>
    <ul class="flex flex-col gap-[.25em]" :aria-label="label">
      <slot />
    </ul>
  </li>
</template>
