<script setup lang="ts">
// The body of one record editor tab that holds a list or a dashboard rather
// than a form (cohort workspace sections, attendance, applications): the same
// width and edges as the editor's tab bar, a level-two heading for assistive
// technology (the tab already names the section), and one toolbar row with
// the section's controls on the left and its primary action on the right.
// Tables inside it use PaneTable (docs/ui-guidelines.md).
defineProps<{ title: string }>()
</script>

<template>
  <section class="px-4 py-5 sm:px-6" :aria-label="title" data-tab-pane>
    <div class="mx-auto max-w-5xl space-y-4">
      <h2 class="sr-only">{{ title }}</h2>
      <div v-if="$slots.toolbar || $slots.actions" class="flex min-h-8 flex-wrap items-center gap-2" data-pane-toolbar>
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2"><slot name="toolbar" /></div>
        <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center justify-end gap-2"><slot name="actions" /></div>
      </div>
      <slot />
    </div>
  </section>
</template>
