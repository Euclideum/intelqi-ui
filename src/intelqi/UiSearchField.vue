<script setup lang="ts">
// A page's own search in the top bar: the search pill as a field. Focused,
// it takes the pressed, squarer corners and a stronger fill. When the bar is
// short of room (searchCompact) it waits as a round search button, with a
// dot while it holds text; pressed, the field drops open under it, and it
// closes when it is left or the button is pressed again. While the field
// has focus and is empty, a chevron at its end opens quick search instead
// (`palette`); it goes as soon as anything is typed.
import { nextTick, ref, watch } from 'vue'
import { __ } from './lib/i18n'
import { PILL } from './classes'
import { vMagnetic } from './magnetic'
import { searchCompact, type TopSearch } from './topSearch'

const props = defineProps<{ search: TopSearch; palette?: boolean }>()
const emit = defineEmits<{ palette: [] }>()

const open = ref(false)
const host = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)

async function toggle() {
  open.value = !open.value
  if (!open.value) return
  await nextTick()
  input.value?.focus()
}
function fold(event: FocusEvent) {
  // Moving to the button closes it there (its press toggles).
  const next = event.relatedTarget instanceof Node ? event.relatedTarget : null
  if (next && host.value?.contains(next)) return
  open.value = false
}
function clear() {
  props.search.text.value = ''
  open.value = false
}
watch(searchCompact, (compact) => !compact && (open.value = false))
</script>

<template>
  <div ref="host" class="relative flex">
    <button
      v-if="searchCompact"
      v-magnetic
      type="button"
      :class="PILL"
      class="!size-[3em] !justify-center !p-0"
      :data-active="open"
      :aria-expanded="open"
      :aria-label="search.placeholder"
      data-face-pill
      data-list-search-open
      @click="toggle"
    >
      <span class="lucide-search size-[1.5em]" aria-hidden="true" />
      <span v-if="search.text.value && !open" class="absolute end-[.75em] top-[.75em] size-[.4375em] rounded-full bg-dash-800" aria-hidden="true" />
    </button>
    <Transition name="ui-search-drop">
      <label
        v-if="!searchCompact || open"
        :data-face-pill="!searchCompact || undefined"
        v-magnetic
        :class="[PILL, searchCompact ? 'ui-search-overlay !absolute end-0 top-[calc(100%+.5em)] z-[2] w-[var(--ui-search-full,14em)]' : 'w-[var(--ui-search-w,14em)]']"
        class="group/search dash-morph cursor-text !justify-start !gap-[.5em] !pe-[.5em] !ps-[.75em] focus-within:!rounded-[.4em] focus-within:bg-dash-tint/[.09]"
        @focusout="searchCompact && fold($event)"
      >
        <span class="lucide-search size-[1.5em] shrink-0" aria-hidden="true" />
        <!-- A new list's search blurs out the old one's words and in its own (ui-face). -->
        <Transition name="ui-face" mode="out-in" :duration="{ enter: 340, leave: 140 }">
          <input
            :key="search.placeholder"
            ref="input"
            v-model="search.text.value"
            type="search"
            :placeholder="search.placeholder"
            :aria-label="search.placeholder"
            class="h-full w-full min-w-0 text-ellipsis border-0 bg-transparent p-0 text-[1em] leading-[inherit] text-dash-800 shadow-none outline-none placeholder:text-dash-500 focus:ring-0"
            data-face
            data-list-search
            @keydown.esc="searchCompact && clear()"
          />
        </Transition>
        <button
          v-if="palette && !search.text.value"
          type="button"
          class="pointer-events-none flex size-[1.75em] shrink-0 items-center justify-center rounded-full text-dash-500 opacity-0 outline-none transition-[opacity,background-color,color] duration-200 hover:bg-dash-800/[.06] hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/20 group-focus-within/search:pointer-events-auto group-focus-within/search:opacity-100"
          :aria-label="__('Quick search')"
          data-open-palette
          @mousedown.prevent
          @click="emit('palette')"
        >
          <span class="lucide-chevron-down size-[1em]" aria-hidden="true" />
        </button>
      </label>
    </Transition>
  </div>
</template>
