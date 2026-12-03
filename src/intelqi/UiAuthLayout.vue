<script setup lang="ts">
// The frame of sign-in, sign-up and password screens, no navigation shell: two sides on wide screens,
// the form's first and the site's own after it. The form's side holds the way
// back to the site, then the heading, a line under it and the form in a
// narrow column at its middle, all set to the start edge, straight on the
// shell's colour, its fields tinted as a record section's and roomier than an
// editor's. A line under the form (the `footer` slot) offers the other way
// in. The site's side is its mark and name over the field of dots, drawn
// here as a fine halftone: small dots on an even grid, gathered in two
// corners and thinning away between them, swelling slowly by themselves; the
// pointer does not touch it. One line says what the place is for. On a narrow screen the site's
// side folds away and the mark sits over the heading.
//
// Nothing here moves when a view changes. The column starts at a height set
// by the window alone, not by how tall the form is, so the heading stays
// where it is. The heading and its line keep their room while their words
// are swapped. The form's own area keeps the tallest height it has had, so
// what is under it does not rise and fall with each view.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { boot } from './lib/boot'
import { __ } from './lib/i18n'
import UiDots from './UiDots.vue'
import UiLogo from './UiLogo.vue'
import { AUTH_LINK } from './classes'

defineProps<{
  heading: string
  intro?: string
  /** The line on the site's side: what the place is for. */
  tagline?: string
  /** The site's own logo; the product's mark when left out. */
  logo?: string | null
  /** The site's name; the boot's when left out. */
  siteName?: string
  /** Where the way back to the site leads; no link when left out. */
  homeRoute?: RouteLocationRaw
}>()

// The form's area never gets shorter than it has been at this width.
const area = ref<HTMLElement | null>(null)
const tallest = ref(0)
let measured = 0
let watcher: ResizeObserver | null = null
onMounted(() => {
  if (!area.value || typeof ResizeObserver === 'undefined') return
  watcher = new ResizeObserver(([entry]) => {
    if (!entry) return
    const width = Math.round(entry.contentRect.width)
    // A new width lays the form out afresh: what it measured before no longer holds.
    const height = Math.ceil(entry.contentRect.height)
    if (width !== measured) {
      measured = width
      tallest.value = height
      return
    }
    tallest.value = Math.max(tallest.value, height)
  })
  watcher.observe(area.value)
})
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <main id="main" tabindex="-1" class="ui-type grid min-h-dvh bg-dash-shell text-dash-800 outline-none lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
    <!-- The site's side, drawn after the form's on wide screens. -->
    <aside class="relative hidden overflow-hidden border-s border-dash-tint/[.08] bg-dash-200 lg:order-last lg:flex lg:flex-col lg:items-center lg:justify-center dark:bg-dash-100" data-auth-brand>
      <UiDots class="ui-dots-tone inset-0" :cell="14" halftone />
      <div class="relative flex max-w-[22rem] flex-col items-center gap-[1.75em] px-[2em] text-center">
        <UiLogo :logo="logo" :name="siteName ?? boot.branding.site_name" stacked class="text-[2rem] text-dash-800" data-dots-avoid />
        <p v-if="tagline" class="ui-title-xl text-balance text-dash-800" data-dots-avoid>{{ tagline }}</p>
      </div>
    </aside>

    <!-- The form's side. -->
    <div class="relative flex min-w-0 flex-col px-4 pb-10 pt-6 sm:px-8">
      <div class="flex h-[2em] shrink-0 items-center">
        <RouterLink v-if="homeRoute" :class="AUTH_LINK" class="gap-[.5em] text-[.9375em]" :to="homeRoute" data-auth-home>
          <span class="lucide-arrow-left size-[1.125em] rtl:rotate-180" aria-hidden="true" />
          {{ __('Home') }}
        </RouterLink>
      </div>
      <div class="flex flex-1 items-start justify-center pb-8 pt-[max(2rem,calc(50dvh-19rem))]">
        <div class="w-full max-w-[23.5rem]">
          <div class="mb-[2.5em] flex lg:hidden">
            <UiLogo :logo="logo" :name="siteName ?? boot.branding.site_name" class="text-[1.25rem] text-dash-800" />
          </div>
          <section class="ui-record-section ui-auth-form" aria-labelledby="auth-heading">
            <header class="mb-[2em] space-y-[.625em]">
              <!-- The heading and its line change with the view: the old words blur out, the new blur in (ui-face). -->
              <h1 id="auth-heading" class="ui-title-xl min-h-[1lh] text-dash-800" tabindex="-1" data-autofocus-heading>
                <Transition name="ui-face" mode="out-in" :duration="{ enter: 340, leave: 140 }">
                  <span :key="heading" class="inline-block origin-[0%_60%] rtl:origin-[100%_60%]" data-face>{{ heading }}</span>
                </Transition>
              </h1>
              <!-- Room for two lines, so a longer or shorter line does not move the form. -->
              <div v-if="intro !== undefined" class="min-h-[2.9em]">
                <Transition name="ui-face" mode="out-in" :duration="{ enter: 340, leave: 140 }">
                  <p v-if="intro" :key="intro" class="origin-[0%_50%] text-pretty text-[.9375em] leading-[1.55] text-dash-500 rtl:origin-[100%_50%]" data-face>{{ intro }}</p>
                </Transition>
              </div>
            </header>
            <div ref="area" class="space-y-[1.25em]" :style="tallest ? { minHeight: `${tallest}px` } : undefined">
              <slot />
            </div>
          </section>
          <div v-if="$slots.footer" class="mt-[2em] text-[.875em] text-dash-500">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
