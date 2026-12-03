<script setup lang="ts">
// The app shell, built on
// the framework's DesktopShell and Sidebar: the shell keeps their scroll
// region, page header target and navigation landmark, and draws the
// dashboard around them.
//
// Wide screens: a 19em sidebar on the shell's colour, narrowing to its icons
// (5.5em) in the sidebar's own time, and the page as a rounded view set into
// the shell, half an em in from its edges. The sidebar's toggle is in the
// account row at its foot (UiSidebarUser). Phones: a bar at the top with the
// mark, the page's buttons and a menu button; the sidebar opens over the
// whole screen.
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { DesktopShell } from '../../components/DesktopShell'
import { Sidebar } from '../../components/Sidebar'
import { shellScrollContainer } from '../../composables/useShellScrolled'
import { __ } from '../lib/i18n'
import GlideList from '../GlideList.vue'
import UiMobileBar from './UiMobileBar.vue'
import UiMark from '../UiMark.vue'
import UiWordmark from '../UiWordmark.vue'
import { isProductName } from '../brand'
import { shellKey } from './context'
import { navCentred } from './navPlacement'
import { useSqueeze } from './useSqueeze'
import { useTopBar } from './useTopBar'
import { vScrollFade } from '../scrollFade'
import { WIDE } from '../breakpoints'

withDefaults(
  defineProps<{
    siteName: string
    logo: string
    /**
     * Whether what the sidebar lists is known (the person's roles). Until then
     * the sidebar shows only its head, and then its sections come in once,
     * fading up, instead of rows appearing and pushing the rest down.
     */
    ready?: boolean
  }>(),
  { ready: true },
)
const collapsed = defineModel<boolean>('collapsed', { default: false })

const shell = ref<HTMLElement | null>(null)
const navOpen = ref(false)
// True while the sidebar is still opening or closing, the length of its
// width transition, so nothing that depends on where the pointer is reacts
// to the sidebar moving under it.
const settling = ref(false)
let settle = 0

const wide = ref(true)
let media: MediaQueryList | null = null
const onMedia = () => (wide.value = Boolean(media?.matches))
onMounted(() => {
  media = window.matchMedia(WIDE)
  onMedia()
  media.addEventListener('change', onMedia)
})

const narrow = computed(() => wide.value && collapsed.value)

function toggleCollapsed() {
  collapsed.value = !collapsed.value
  settling.value = true
  clearTimeout(settle)
  settle = window.setTimeout(() => (settling.value = false), 600)
}

function closeNav() {
  navOpen.value = false
}

const route = useRoute()
watch(() => route.fullPath, closeNav)
watch(wide, (value) => value && closeNav())

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeNav()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  media?.removeEventListener('change', onMedia)
  clearTimeout(settle)
})

provide(shellKey, { collapsed: narrow, closeNav, toggle: toggleCollapsed })
useSqueeze(shell, shellScrollContainer)
const top = useTopBar(shell, shellScrollContainer)
</script>

<template>
  <div
    ref="shell"
    class="ui-shell group/dash relative flex h-full flex-col bg-dash-shell leading-none text-dash-800"
    data-dash-scrolling="false"
    :data-dash-collapsed="narrow"
    :data-dash-settling="settling"
    :data-dash-nav="navOpen ? 'active' : 'not-active'"
    :data-dash-top="top"
  >
    <div class="shrink-0 px-[1em] dash:hidden">
      <UiMobileBar :name="siteName" :logo="logo" :open="false" :crossed="navOpen" @toggle="navOpen = true">
        <template #actions><slot name="mobile-actions" /></template>
      </UiMobileBar>
    </div>
    <DesktopShell class="min-h-0 flex-1">
      <template #sidebar>
        <Sidebar
          :collapsed="narrow"
          width="19em"
          collapsed-width="5.5em"
          :aria-label="__('Main navigation')"
          class="group/side !overflow-visible !bg-transparent py-[.5em] ps-[.5em] dash-collapsed:px-[.25em] dash:after:pointer-events-none dash:after:absolute dash:after:inset-y-0 dash:after:end-0 dash:after:w-px dash:after:bg-dash-800/[.08] !duration-600 !ease-dash dash:relative dash:z-10 max-dash:invisible max-dash:fixed max-dash:inset-0 max-dash:z-50 max-dash:!w-full max-dash:!bg-dash-200 max-dash:p-0 max-dash:[--dash-shell:var(--dash-200)] max-dash:group-data-[dash-nav=active]/dash:visible"
          data-app-sidebar
          @update:collapsed="(value) => (collapsed = Boolean(value))"
        >
          <div class="shrink-0 px-[1em] pb-[.75em] dash:hidden">
            <UiMobileBar :name="siteName" :logo="logo" open :crossed="navOpen" @toggle="closeNav">
              <template #actions><slot name="mobile-actions" /></template>
            </UiMobileBar>
          </div>
          <div class="relative flex min-h-0 flex-1 flex-col justify-between">
            <div class="flex min-h-0 flex-1 flex-col pb-[.75em]">
              <!-- The mark, then the name, centred on the page's top bar
                   beside it: the mark's middle stands 3.625em down, as the bar's
                   controls do, and the list starts just under it. The sidebar's toggle is in the account row at
                   its foot. -->
              <div
                class="relative flex h-[5em] shrink-0 items-start pe-[1.625em] ps-[1.375em] pt-[2em] transition-[padding] duration-600 ease-dash max-dash:hidden dash-collapsed:pe-0"
                data-sidebar-head
              >
                <RouterLink to="/" :aria-label="__('Home')" class="ui-logo relative flex min-w-0 grow items-center gap-[.75em] overflow-hidden text-dash-800 outline-none">
                  <!-- The site's own logo, or the product's mark in the text
                       colour on a 2.25em square, so it stands where the
                       collapsed rows' icons do. -->
                  <img
                    v-if="logo"
                    :src="logo"
                    alt=""
                    class="pointer-events-none size-[2.25em] shrink-0 rounded-[.5625em] object-cover"
                  />
                  <span v-else class="flex size-[2.25em] shrink-0 items-center justify-center"><UiMark class="w-full" /></span>
                  <UiWordmark
                    v-if="!logo && isProductName(siteName)"
                    class="-ms-[.125em] h-[.8em] transition-opacity duration-300 ease-dash dash-collapsed:opacity-0 dash-collapsed:delay-300"
                  />
                  <span
                    v-else
                    class="ui-heading relative block whitespace-nowrap text-[1.25rem] transition-opacity duration-300 ease-dash dash-collapsed:opacity-0 dash-collapsed:delay-300"
                  >
                    {{ siteName }}
                  </span>
                </RouterLink>
              </div>
              <!-- Centred (navPlacement.ts), the list's auto margins share out
                   the free space, and a list taller than the region still
                   scrolls from its top. Collapsed, its rows' tips show beside
                   it, where the soft edges would hide them, so it has none. -->
              <div
                v-scroll-fade
                class="dash-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden dash-collapsed:[-webkit-mask-image:none] dash-collapsed:[mask-image:none]"
              >
                <GlideList
                  v-if="ready"
                  as="ul"
                  mark-class="bg-dash-tint/[.055]"
                  class="ui-fade-in flex flex-col gap-[2px] px-[1em]"
                  :class="navCentred && 'dash:my-auto'"
                  data-nav-list
                >
                  <slot name="nav" />
                </GlideList>
              </div>
            </div>
            <template v-if="ready">
              <!-- Cards above the account row (UiSidebarCard), in line with the list's rows. -->
              <div class="ui-fade-in shrink-0 space-y-[.375em] px-[1em] empty:hidden" data-nav-foot><slot name="footer" /></div>
              <!-- Above the list (its soft edges make it a layer of its own), so the account menu opens over it. -->
              <div class="ui-fade-in relative z-[5]"><slot name="user" /></div>
            </template>
          </div>
        </Sidebar>
      </template>
      <div class="ui-view"><slot /></div>
    </DesktopShell>
    <!-- The shell's own controls at the far end of the top bar, on every page:
         they stand where the bar does and leave and return with it. -->
    <div
      v-if="$slots['top-actions']"
      class="ui-top-actions absolute end-[3em] top-[2.125em] z-[7] flex items-center gap-[.375em] max-dash:hidden"
    >
      <slot name="top-actions" />
    </div>
  </div>
</template>
