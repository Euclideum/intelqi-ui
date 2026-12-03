<script setup lang="ts">
// A dialog shown as a full screen page on phones. It takes the same `open`
// model and the same default and actions slots as the framework's Dialog, so a
// screen can pick either by viewport without repeating its content (P-013).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Button } from '../../components/Button'
import { usePortalTarget } from '../../composables/usePortalTarget'
import { __ } from '../lib/i18n'

defineProps<{ title: string }>()
const open = defineModel<boolean>('open', { default: true })
const root = ref<HTMLElement | null>(null)
let previous: Element | null = null

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.defaultPrevented && root.value?.contains(document.activeElement)) open.value = false
}
onMounted(() => {
  previous = document.activeElement
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  if (previous instanceof HTMLElement) previous.focus()
})

// Into the host's portal target when the page is embedded, else the body.
const portal = usePortalTarget()
</script>

<template>
  <Teleport :to="portal ?? 'body'">
    <div
      v-if="open"
      ref="root"
      class="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface-base"
      role="dialog"
      aria-modal="true"
      aria-labelledby="full-screen-page-title"
    >
      <header class="sticky top-0 z-10 flex min-h-[52px] items-center gap-2 border-b border-outline-gray-1 bg-surface-base px-2 py-2">
        <Button variant="ghost" icon="lucide-arrow-left" :label="__('Back')" @click="open = false" />
        <h2 id="full-screen-page-title" class="flex-1 truncate text-base-semibold text-ink-gray-9">{{ title }}</h2>
      </header>
      <div class="flex-1 p-4">
        <slot />
      </div>
      <footer v-if="$slots.actions" class="sticky bottom-0 border-t border-outline-gray-1 bg-surface-base p-3">
        <slot name="actions" />
      </footer>
    </div>
  </Teleport>
</template>
