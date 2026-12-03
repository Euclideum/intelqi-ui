<script setup lang="ts">
// The bar at the top on phones: the mark and the name, then round and square
// buttons, and the menu button. Its icon is one drawn line: three strokes
// whose top and bottom slide along the line into the arms of an X as the
// whole turns a quarter, while the menu is open, and back when it closes.
// Both bars (the one inside the open menu and the one underneath) follow the
// menu, so the X draws itself as the menu comes in and undoes as it goes.
import { ref, watch } from 'vue'
import { __ } from '../lib/i18n'
import { vMagnetic } from '../magnetic'
import UiLogo from '../UiLogo.vue'

const props = withDefaults(
  defineProps<{
    name: string
    logo: string
    /** Whether this button closes the menu (it sits in the open menu). */
    open: boolean
    /** Whether the icon shows the X: the menu's state. */
    crossed?: boolean
  }>(),
  { crossed: undefined },
)
defineEmits<{ toggle: [] }>()

const wanted = () => props.crossed ?? props.open
const cross = ref(wanted())
watch(wanted, (value) => (cross.value = value))
</script>

<template>
  <div class="relative flex w-full items-center justify-between gap-[.5em] py-[1.25em] ps-[.125em]" :class="open && 'border-b border-dash-800/[.12]'">
    <!-- In the open menu a line parts the bar from the menu; on the page the
         line stands under the page's own controls instead (shell.css). -->
    <RouterLink to="/" :aria-label="__('Home')" class="relative flex min-w-0 items-center text-dash-800 max-md:text-[1.0625em]">
      <UiLogo :logo="logo" :name="name" class="min-w-0 text-[.875em]" />
    </RouterLink>
    <!-- The middle of the bar, where a page can put its own switch when the
         window has room for it (Home's Teaching and Learning). -->
    <div v-if="!open" id="ui-bar-centre" class="absolute start-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2" />
    <div class="ms-auto flex items-center gap-[.5em]">
      <slot name="actions" />
    </div>
    <button
      v-magnetic
      type="button"
      :aria-label="open ? __('Close menu') : __('Open menu')"
      :aria-expanded="open"
      class="relative -ms-[.25em] flex size-[3em] cursor-pointer items-center justify-center p-[.5em] text-dash-800 max-md:px-0"
      data-mobile-menu-toggle
      @click="$emit('toggle')"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        stroke-width="2.25"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-[1.625em] transition-transform duration-600 ease-dash motion-reduce:transition-none"
        :class="cross && '-rotate-45'"
        aria-hidden="true"
      >
        <path
          class="transition-[stroke-dasharray,stroke-dashoffset] duration-600 ease-dash motion-reduce:transition-none"
          :class="cross ? '[stroke-dasharray:20_300] [stroke-dashoffset:-32.42px]' : '[stroke-dasharray:12_63]'"
          d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
        />
        <path d="M7 16 27 16" />
      </svg>
    </button>
  </div>
</template>
