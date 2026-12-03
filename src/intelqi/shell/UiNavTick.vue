<script setup lang="ts">
// The ruler under an open section: a tick for each
// sub-item, with two blank ticks between. A tick reaches out under the
// pointer; a sub-item's tick also turns to the accent colour, with its name,
// under the pointer and while it is the page being viewed. The row is only as
// tall as a blank tick, so the name overflows it and the ticks stay evenly
// spaced; the space around it still takes the click.
import { computed, getCurrentInstance, inject } from 'vue'
import { useRoute, type RouteLocationRaw } from 'vue-router'
import UiNumber from '../UiNumber.vue'
import { shellKey } from './context'

const props = withDefaults(
  defineProps<{
    /** Without a label it is a blank tick. */
    label?: string
    route?: RouteLocationRaw
    href?: string
    target?: string
    count?: number | null
    active?: boolean
  }>(),
  { label: undefined, route: undefined, href: undefined, target: undefined, count: null, active: undefined },
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()

const shell = inject(shellKey, null)
const currentRoute = useRoute()
const router = getCurrentInstance()?.appContext.config.globalProperties.$router
const isActive = computed(() => {
  if (props.active !== undefined) return props.active
  if (!props.route || !router) return false
  return router.resolve(props.route).fullPath === currentRoute.fullPath
})

const TICK = 'block h-px w-[2em] shrink-0 bg-dash-800/[.15] transition-[width,background-color] duration-500 ease-glide'

function onClick(event: MouseEvent) {
  emit('click', event)
  shell?.closeNav()
}
</script>

<template>
  <div v-if="!label" aria-hidden="true" class="group/tick flex h-[.625em] items-center">
    <span :class="[TICK, 'group-hover/tick:w-[3em]']" />
  </div>
  <component
    :is="route ? 'RouterLink' : href ? 'a' : 'button'"
    v-else
    :to="route"
    :href="href"
    :target="target"
    :type="route || href ? undefined : 'button'"
    :data-active="isActive"
    :aria-current="isActive ? 'page' : undefined"
    class="group/item relative flex h-[.625em] items-center text-start outline-none after:absolute after:-inset-y-[.5em] after:inset-x-0 after:rounded-[.25em] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-dash-800/40"
    @click="onClick"
  >
    <span
      :class="[
        TICK,
        'group-hover/item:w-[3em] group-hover/item:[background-image:linear-gradient(90deg,var(--dash-grad-a-strong),var(--dash-grad-b-strong))] group-data-[active=true]/item:w-[3em] group-data-[active=true]/item:[background-image:linear-gradient(90deg,var(--dash-grad-a-strong),var(--dash-grad-b-strong))]',
      ]"
    />
    <span
      class="ms-[.625em] flex min-w-0 items-baseline gap-[.5em] text-dash-500 transition-colors duration-100 ease-out group-hover/item:text-dash-800 group-data-[active=true]/item:text-dash-800 group-data-[active=true]/item:[font-variation-settings:'wght'_600]"
    >
      <span class="truncate text-[.875rem] leading-[1.2] tracking-[-.015em]">{{ label }}</span>
      <span v-if="count !== null" class="text-[.75rem] leading-[1.2] text-dash-475"><UiNumber :value="count" /></span>
    </span>
  </component>
</template>
