<script setup lang="ts">
// One section of the sidebar: an icon, the name, an
// optional badge, and a chevron that slides in from behind a little disc on
// hover and on the open row. The open row is a filled button: a tinted
// rounded row, its icon in the accent colour and its chevron showing. Narrow, only the icon shows and the name comes up in
// a tooltip beside it. A row with sub-items (the `items` slot) opens them as
// a ruler below it while it is open.
import { computed, getCurrentInstance, inject, ref } from 'vue'
import { useRoute, type RouteLocationRaw } from 'vue-router'
import UiArrow from '../UiArrow.vue'
import UiNumber from '../UiNumber.vue'
import { vMagnetic } from '../magnetic'
import { shellKey } from './context'

const props = withDefaults(
  defineProps<{
    label: string
    /** A Lucide icon class, for example `lucide-house`. */
    icon: string
    route?: RouteLocationRaw
    href?: string
    /** Whether the row is the open one. Left unset, it follows the route. */
    active?: boolean
    /** A short pill after the name: `New`, or a count. */
    badge?: string | number | null
    /** Whether the sub-items are shown (rows with the `items` slot). */
    open?: boolean
    ariaLabel?: string
  }>(),
  { route: undefined, href: undefined, active: undefined, badge: null, open: undefined, ariaLabel: undefined },
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ items?: () => unknown }>()

const shell = inject(shellKey, null)
const currentRoute = useRoute()
const router = getCurrentInstance()?.appContext.config.globalProperties.$router

const isActive = computed(() => {
  if (props.active !== undefined) return props.active
  if (!props.route || !router) return false
  const target = router.resolve(props.route)
  return target.name ? currentRoute.name === target.name : currentRoute.path === target.path
})
const isOpen = computed(() => props.open ?? isActive.value)

// Where the name stands when the sidebar is narrow: half an em beside the
// row, level with its middle.
const tip = ref<Record<string, string>>({})
function placeTip(event: Event) {
  if (!shell?.collapsed.value) return
  const row = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const gap = parseFloat(getComputedStyle(event.currentTarget as HTMLElement).fontSize) * 0.5
  const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl'
  tip.value = rtl
    ? { top: `${row.top + row.height / 2}px`, right: `${window.innerWidth - row.left + gap}px` }
    : { top: `${row.top + row.height / 2}px`, left: `${row.right + gap}px` }
}

function onClick(event: MouseEvent) {
  emit('click', event)
  if (props.route || props.href) shell?.closeNav()
}
</script>

<template>
  <li class="group/cat relative flex flex-col" :data-open="isOpen">
    <div class="relative z-[1]">
      <component
        v-magnetic="1.5"
        :is="route ? 'RouterLink' : href ? 'a' : 'button'"
        :to="route"
        :href="href"
        :type="route || href ? undefined : 'button'"
        data-glide
        :data-active="isActive"
        :aria-current="isActive && route ? 'page' : undefined"
        :aria-expanded="$slots.items ? isOpen : undefined"
        :aria-label="ariaLabel"
        class="group/type peer relative block w-full overflow-hidden rounded-[.625em] text-start text-dash-800 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-dash-800/25 data-[active=true]:bg-dash-tint/[.08] dark:data-[active=true]:bg-dash-tint/[.1]"
        @click="onClick"
        @pointerenter="placeTip"
        @focus="placeTip"
      >
        <div class="relative flex w-[16em] items-center justify-between px-[.75em] py-[calc(.7em-1px)] transition-[padding] duration-600 ease-dash max-dash:w-full dash-collapsed:py-[calc(.55em-1px)]">
          <div class="relative flex grow items-center justify-start gap-[.75em] overflow-hidden">
            <span
              class="flex size-[1.5em] shrink-0 select-none items-center justify-center text-dash-500 transition-colors duration-200"
            >
              <span :class="[icon, 'size-[1.25em]', isActive && 'ui-icon-gradient']" aria-hidden="true" />
            </span>
            <span
              class="whitespace-nowrap font-medium transition-opacity duration-300 ease-dash dash-collapsed:opacity-0 dash-collapsed:delay-300"
              :class="isActive && 'text-dash-accent'"
            >
              {{ label }}
            </span>
            <span
              v-if="badge !== null && badge !== ''"
              class="-ms-[.375em] flex h-[1.25em] items-center justify-center rounded-full bg-dash-800/[.06] px-[.5em] transition-opacity duration-300 ease-dash dash-collapsed:opacity-0"
              data-nav-badge
            >
              <span class="text-[.75rem] text-dash-500 [font-variation-settings:'wght'_500]">
                <UiNumber v-if="typeof badge === 'number'" :value="badge" />
                <template v-else>{{ badge }}</template>
              </span>
            </span>
          </div>
          <div class="relative flex items-stretch justify-end">
            <div
              class="relative flex size-[1.5em] items-center justify-center overflow-hidden transition-[clip-path] duration-200 [clip-path:circle(0%_at_50%_50%)] group-hover/type:[clip-path:circle(50%_at_50%_50%)] group-data-[active=true]/type:[clip-path:circle(50%_at_50%_50%)]"
            >
              <div class="absolute size-full rounded-full bg-dash-shell" />
              <UiArrow
                class="relative w-3/4 -translate-x-3/4 text-dash-800 transition-transform duration-300 ease-dash group-hover/type:translate-x-0 group-data-[active=true]/type:translate-x-0 rtl:translate-x-3/4"
              />
            </div>
          </div>
        </div>
      </component>
      <!-- Narrow, the name comes up beside the icon. It stands fixed on the
           page, placed beside the row as the pointer or focus reaches it, so
           the sidebar's scrolling list does not cut it off. -->
      <div
        aria-hidden="true"
        :style="tip"
        class="pointer-events-none invisible fixed z-50 flex -translate-y-1/2 translate-x-[.25em] items-center rounded-[.25em] bg-dash-700 px-[.5em] py-[.35em] text-dash-300 opacity-0 transition-[transform,opacity,visibility] duration-300 ease-dash rtl:-translate-x-[.25em] dash-collapsed:peer-hover:visible dash-collapsed:peer-hover:translate-x-0 dash-collapsed:peer-hover:opacity-100 dash-collapsed:peer-hover:transition-none dash-collapsed:peer-focus-visible:visible dash-collapsed:peer-focus-visible:translate-x-0 dash-collapsed:peer-focus-visible:opacity-100"
      >
        <span class="whitespace-nowrap text-[.875rem]">{{ label }}</span>
      </div>
    </div>
    <div
      v-if="$slots.items"
      class="grid grid-rows-[0fr] items-start overflow-hidden transition-[grid-template-rows] duration-600 ease-dash group-data-[open=true]/cat:grid-rows-[1fr] dash-collapsed:!grid-rows-[0fr]"
    >
      <div class="relative flex flex-col overflow-hidden">
        <div
          class="dash-scrollbar ui-scroll-fade relative my-[.75em] max-h-[min(calc(100vh-32em),18.125em)] w-[16.25em] max-w-full overflow-y-hidden pe-[.5em] ps-[.4em] group-data-[open=true]/cat:overflow-y-auto max-dash:max-h-[min(calc(100vh-30em),12.125em)] max-dash:w-full max-dash:overflow-x-hidden dash-collapsed:!overflow-y-hidden"
        >
          <div class="flex flex-col pb-[.875em] pt-[.375em]"><slot name="items" /></div>
        </div>
        <div class="absolute bottom-0 flex h-[.75em] w-full justify-center bg-dash-shell">
          <div
            class="absolute top-0 h-px w-[calc(100%-1.25em)] bg-dash-800/[.12] opacity-0 transition-opacity delay-150 duration-300 ease-dash group-data-[open=true]/cat:opacity-100 dash-collapsed:!opacity-0"
          />
        </div>
      </div>
    </div>
  </li>
</template>
