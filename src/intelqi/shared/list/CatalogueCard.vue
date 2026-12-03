<script setup lang="ts">
// One catalogue card: a tile with the picture, or the record's artwork when
// it has none (a vivid gradient in its colour, like the course pictures),
// and only the title on a frosted band along its foot, with the chevron
// that leads in at its end, frosted too; statuses sit frosted
// in the tile's top end corner, anything the screen puts in `#corner` (a
// cohort's date) in the top start one. The details follow under the tile, on
// the page: the meta line (figures, dates), the screen's own lines (the
// summary, the people, progress), and the footer (the price). The chevron
// comes in on hover as the sidebar's do. Cards in a row stretch to the same height with the
// footer at the bottom, so footers line up whatever the details hold. The
// tile's corners round out near the edges of the view as the page scrolls,
// as every card does (data-squeeze), and the picture draws a little closer
// on hover.
//
// The title is the link; a layer over the whole card leads to the same
// place, so a click anywhere opens it. Inner links (a profile) need
// `relative z-10` to sit above that layer. An image that fails to load
// falls back to the artwork. `#media` replaces the picture.
import { computed, ref, watch } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import UiArrow from '../../UiArrow.vue'
import { artClass } from './colours'

type Theme = 'gray' | 'blue' | 'green' | 'amber' | 'red' | 'violet'

const props = defineProps<{
  title: string
  to: RouteLocationRaw
  image?: string | null
  /** The record's colour name (shared/list/colours.ts) for its artwork. */
  art?: string | null
  /** One short line under the tile, for example "Business · 8 lessons". */
  meta?: string
  badge?: { label: string; theme?: Theme } | null
}>()
defineSlots<{
  media?: () => unknown
  corner?: () => unknown
  overlay?: () => unknown
  meta?: () => unknown
  default?: () => unknown
  footer?: () => unknown
  badge?: () => unknown
}>()

const failed = ref(false)
watch(
  () => props.image,
  () => (failed.value = false),
)
const showImage = computed(() => Boolean(props.image) && !failed.value)
const artwork = computed(() => artClass(props.art, props.title))

const link = ref<{ $el: HTMLElement } | null>(null)
defineExpose({ focus: () => link.value?.$el.focus() })
</script>

<template>
  <article
    class="group/today relative flex h-full w-full cursor-pointer flex-col rounded-[1rem] has-[a.card-link:focus-visible]:ring-2 has-[a.card-link:focus-visible]:ring-dash-800/50 has-[a.card-link:focus-visible]:ring-offset-2"
    data-catalogue-card
  >
    <div data-squeeze class="ui-story dash-squeeze relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden">
      <div class="ui-story-media absolute inset-0" aria-hidden="true">
        <slot name="media">
          <img v-if="showImage" :src="image ?? ''" alt="" class="size-full object-cover" loading="lazy" @error="failed = true" />
          <div v-else class="size-full" :class="artwork" />
        </slot>
      </div>

      <div class="pointer-events-none absolute inset-x-0 top-0 z-[4] flex items-start justify-between gap-[.75em] p-[1.25em]">
        <div class="ui-story-corner min-w-0"><slot name="corner" /></div>
        <div class="flex flex-wrap justify-end gap-[.25em]">
          <slot name="overlay" />
          <slot name="badge">
            <span v-if="badge" class="ui-story-chip" data-card-badge>{{ badge.label }}</span>
          </slot>
        </div>
      </div>

      <div class="relative">
        <div class="ui-story-protection" aria-hidden="true" />
        <div class="relative flex items-end gap-[.75rem] px-[1.25rem] pb-[1.125rem] pt-[1.5rem]">
          <!-- At least the chevron's height, so a one-line title centres on
               it; two lines stand taller and meet it at the last line. -->
          <div class="flex min-h-[2rem] min-w-0 flex-1 items-center">
            <h3 class="ui-story-title line-clamp-2 min-w-0">
              <RouterLink ref="link" :to="to" class="card-link outline-none">
                {{ title }}
              </RouterLink>
            </h3>
          </div>
          <!-- As on the sidebar's rows: a disc opens from its middle and the
               arrow slides in from behind it while the card is pointed at or
               focused; touch screens, with no pointing, always show it. -->
          <span
            class="relative flex size-[2rem] shrink-0 items-center justify-center overflow-hidden transition-[clip-path] duration-200 [clip-path:circle(0%_at_50%_50%)] group-hover/today:[clip-path:circle(50%_at_50%_50%)] group-has-[a.card-link:focus-visible]/today:[clip-path:circle(50%_at_50%_50%)] pointer-coarse:[clip-path:circle(50%_at_50%_50%)]"
            aria-hidden="true"
          >
            <span class="ui-story-step absolute size-full rounded-full" />
            <UiArrow
              class="relative w-[1.125rem] -translate-x-3/4 transition-transform duration-300 ease-dash group-hover/today:translate-x-0 group-has-[a.card-link:focus-visible]/today:translate-x-0 pointer-coarse:translate-x-0 rtl:translate-x-3/4"
            />
          </span>
        </div>
      </div>
    </div>

    <div class="ui-card-details flex flex-1 flex-col px-[.25rem] pt-[.875rem]">
      <div class="ui-card-meta flex min-w-0 items-center gap-1 truncate" data-card-meta>
        <slot name="meta">{{ meta }}</slot>
      </div>
      <div class="ui-card-body flex flex-col gap-[.25rem]">
        <slot />
      </div>
      <div v-if="$slots.footer" class="ui-card-foot mt-auto flex min-w-0 items-center gap-2 pt-[.875rem]">
        <slot name="footer" />
      </div>
    </div>
    <!-- The whole card leads in, as the title does; the title is the link
         the keyboard and assistive technology use. -->
    <RouterLink :to="to" tabindex="-1" aria-hidden="true" class="absolute inset-0 z-[3] rounded-[inherit]" />
  </article>
</template>
