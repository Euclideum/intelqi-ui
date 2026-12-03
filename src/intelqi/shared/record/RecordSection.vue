<script setup lang="ts">
// One section of a record editor tab: a panel framed as the homes' are, its
// title over a rule and the fields under it.
// `help` puts the explanation in an info tip beside the title instead of a
// paragraph under it (docs/ui-guidelines.md).
import { __ } from '../../lib/i18n'
import InfoTip from '../../UiInfoTip.vue'

defineProps<{ id: string; title: string; description?: string; help?: string; hasError?: boolean }>()
</script>

<template>
  <!-- One of the app's panels, framed as the homes' are: the title and its
       info tip over a rule, then the fields (ui.css, .ui-record-section
       tints the fields). -->
  <section
    :id="id"
    :aria-labelledby="`${id}-title`"
    data-squeeze
    class="dash-squeeze ui-record-section scroll-mt-24 ui-frame rounded-[1em] bg-dash-200 p-[.5em]"
    data-record-section
  >
    <div class="rounded-[.5em] bg-dash-300 px-[1.75em] pb-[1.75em] pt-[1.5em] max-md:px-[1em] dark:bg-dash-100">
      <header class="mb-[1.5em] border-b border-dash-800/[.12] pb-[1.25em]">
        <div class="flex min-h-[2.25em] items-center gap-[.5em]">
          <h2 :id="`${id}-title`" class="ui-title-ml flex items-center gap-[.5em] !leading-[1.3] text-dash-800">
            {{ title }}
            <span v-if="hasError" class="lucide-circle-alert size-[.875em] text-ink-red-4" role="img" :aria-label="__('Needs attention')" />
          </h2>
          <InfoTip v-if="help" :text="help" :label="title" />
        </div>
        <p v-if="description" class="mt-[.375em] max-w-[40rem] text-[.875rem] leading-[1.45] text-dash-500">{{ description }}</p>
      </header>
      <div class="min-w-0 space-y-5">
        <slot />
      </div>
    </div>
  </section>
</template>
