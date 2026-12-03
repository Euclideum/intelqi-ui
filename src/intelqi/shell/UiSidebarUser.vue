<script setup lang="ts">
// The account row at the foot of the sidebar: the initial and the
// name, and at the end the sidebar's toggle, which shows what it will do
// (close the panel or open it) and leans to the pointer. Pointing at the
// initial or the name (the account button ends before the toggle, so
// reaching for the toggle never opens the menu), focusing it or tapping it
// brings up the menu above it: the theme
// switch first, then the entries,
// the last of them (Sign out) in the accent colour. Narrow, only the initial
// shows, and the toggle takes its place while the pointer is over the
// sidebar, once the sidebar has settled; the
// menu does not open until the sidebar is widened again. The row stands
// above the list's scroll fades, so its menu opens over them.
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { __ } from '../lib/i18n'
import { vMagnetic } from '../magnetic'
import UiMenuPanel from '../UiMenuPanel.vue'
import UiAvatar from '../UiAvatar.vue'
import UiMenuItem from '../UiMenuItem.vue'
import UiMenuDivider from '../UiMenuDivider.vue'
import { shellKey } from './context'

export interface UiUserEntry {
  key: string
  label: string
  icon: string
  route?: RouteLocationRaw
  onClick?: () => void
  danger?: boolean
}

defineProps<{
  firstName: string
  lastName?: string
  image?: string | null
  entries: UiUserEntry[]
  dark: boolean
}>()
const emit = defineEmits<{ 'toggle-theme': []; select: [entry: UiUserEntry] }>()

const shell = inject(shellKey, null)
const narrow = computed(() => shell?.collapsed.value ?? false)

// Tapped on a touch screen, which has no hover, the menu stays until a tap
// lands outside it.
const open = ref(false)
const root = ref<HTMLElement | null>(null)
// Widening the sidebar with the pointer slides the toggle out from under it
// and leaves it on the name, which would open the menu by itself. Pointing
// opens nothing until the pointer has left the row once.
const held = ref(false)
function toggleSidebar(event: MouseEvent) {
  if (narrow.value && event.detail > 0) held.value = true
  shell?.toggle()
}
function onOutside(event: PointerEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('pointerdown', onOutside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside))
watch(narrow, (now) => now && (open.value = false))

function choose(entry: UiUserEntry) {
  open.value = false
  entry.onClick?.()
  emit('select', entry)
}
</script>

<template>
  <div class="relative z-[5] flex flex-col py-[.75em] max-md:py-[1em]">
    <div ref="root" class="relative px-[1em]" @keydown.esc="open = false" @pointerleave="held = false">
      <button
        type="button"
        :aria-label="__('Account menu')"
        :aria-expanded="narrow ? undefined : open"
        :disabled="narrow"
        :class="!held && 'peer'"
        class="relative block w-full cursor-pointer overflow-hidden disabled:cursor-default dash:enabled:w-[calc(100%-3.25em)] rounded-[.25em] text-start text-dash-800 outline-none focus-visible:ring-2 focus-visible:ring-dash-800/25"
        data-account-menu
        @click="open = !open"
      >
        <div class="relative flex w-[16.5em] items-center justify-between gap-[.75em] py-[calc(.7em-1px)] pe-[2.75em] ps-[.65em] max-dash:pe-[1em] max-md:w-full">
          <div class="relative flex grow items-center justify-start gap-[.65em] overflow-hidden">
            <!-- The person's avatar, as everywhere else: their picture, or their
                 initials or pattern on their own colour. -->
            <UiAvatar
              :label="[firstName, lastName].filter(Boolean).join(' ')"
              :image="image || null"
              class="size-[1.7em] transition-[opacity,transform] duration-200 ease-dash dash-collapsed:pointer-coarse:opacity-0 dash-collapsed-hover:scale-75 dash-collapsed-hover:opacity-0"
            />
            <div class="flex grow gap-[.25em] whitespace-nowrap">
              <span>{{ firstName }}</span>
              <span v-if="lastName">{{ lastName }}</span>
            </div>
            <div class="absolute end-0 top-0 h-full w-[1em] bg-gradient-to-l from-dash-shell to-transparent rtl:bg-gradient-to-r" />
          </div>
        </div>
      </button>
      <button
        v-if="shell"
        v-magnetic
        type="button"
        :aria-label="narrow ? __('Expand sidebar') : __('Collapse sidebar')"
        :aria-expanded="!narrow"
        class="absolute start-[calc(100%-2.875em)] top-1/2 z-[2] flex size-[1.5em] -translate-y-1/2 cursor-pointer items-center justify-center rounded-[.25em] bg-dash-shell text-dash-500 outline-none [transition:inset-inline-start_.6s_var(--dash-ease),opacity_.2s_var(--dash-ease),transform_.2s_var(--dash-ease),color_.2s] hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/25 max-dash:hidden dash-collapsed:start-[1.75em] dash-collapsed:scale-75 dash-collapsed:opacity-0 dash-collapsed:focus-visible:scale-100 dash-collapsed:focus-visible:opacity-100 dash-collapsed:pointer-coarse:scale-100 dash-collapsed:pointer-coarse:opacity-100 dash-collapsed-hover:scale-100 dash-collapsed-hover:opacity-100"
        data-sidebar-toggle
        @click="toggleSidebar"
      >
        <span :class="narrow ? 'lucide-panel-left-open' : 'lucide-panel-left-close'" class="pointer-events-none size-[1.25em]" aria-hidden="true" />
      </button>
      <div
        v-if="!narrow"
        class="ui-hover-margin invisible absolute bottom-full start-0 flex w-[18.5em] translate-y-[4px] will-change-[transform,opacity] flex-col gap-[.75em] px-[1.25em] pb-[.25em] opacity-0 transition-[transform,opacity,visibility] delay-150 duration-300 ease-dash focus-within:visible focus-within:translate-y-0 focus-within:opacity-100 focus-within:delay-0 hover:visible hover:translate-y-0 hover:opacity-100 hover:delay-0 max-md:w-full pointer-fine:peer-hover:visible pointer-fine:peer-hover:translate-y-0 pointer-fine:peer-hover:opacity-100 pointer-fine:peer-hover:delay-0"
        :class="open && '!visible !translate-y-0 !opacity-100 !delay-0'"
        data-account-panel
      >
        <UiMenuPanel as="ul">
          <li class="relative flex flex-col">
            <UiMenuItem :icon="dark ? 'lucide-moon' : 'lucide-sun'" role="switch" :aria-checked="dark" @click="emit('toggle-theme')">
              {{ dark ? __('Dark mode') : __('Light mode') }}
              <template #end>
                <span class="h-[1.25em] w-[2em] shrink-0 rounded-[2em] bg-dash-800/10">
                  <span
                    class="ms-[.125em] mt-[.125em] block size-[1em] rounded-full bg-dash-200 transition-transform duration-300 ease-dash"
                    :class="dark && 'translate-x-[.75em] rtl:-translate-x-[.75em]'"
                  />
                </span>
              </template>
            </UiMenuItem>
          </li>
          <UiMenuDivider v-if="entries.length" as="li" />
          <li v-for="entry in entries" :key="entry.key" class="relative flex flex-col">
            <UiMenuItem :icon="entry.icon" :route="entry.route" :danger="entry.danger" @click="choose(entry)">
              {{ entry.label }}
            </UiMenuItem>
          </li>
        </UiMenuPanel>
      </div>
    </div>
  </div>
</template>
