<script setup lang="ts">
// The palette in both themes side by side, at the design system's standard
// look (tokens/palette.json, generated with tokens/desk.scss from the styles).
// Each row is one role: the same token means the same thing in light and dark.
import palette from '../../../tokens/palette.json'

type Values = Record<string, string>
const light = palette.light as Values
const dark = palette.dark as Values

const groups: { title: string; note?: string; tokens: [string, string][] }[] = [
  {
    title: 'Surfaces',
    note: 'From the page outwards. Light runs white to a soft grey; dark runs near black to a charcoal, each step a little lighter.',
    tokens: [
      ['--dash-100', 'The page'],
      ['--dash-shell', 'The shell around the view'],
      ['--dash-side', 'The sidebar'],
      ['--dash-frame', "A card's frame"],
      ['--dash-200', 'Panels and tiles'],
      ['--dash-300', "A panel's inside"],
      ['--dash-400', 'Chips and wells'],
    ],
  },
  {
    title: 'Text',
    note: 'From quietest to strongest. Dark on light, light on dark.',
    tokens: [
      ['--dash-475', 'Quiet marks (decorative only)'],
      ['--dash-500', 'Muted text'],
      ['--dash-700', 'Soft text'],
      ['--dash-800', 'Text'],
    ],
  },
  {
    title: 'Colour',
    note: 'The same hues in both themes, a step lighter in dark so they read on near black.',
    tokens: [
      ['--dash-accent', 'The accent: links, the open row, ticks'],
      ['--dash-accent-hover', 'The accent under the pointer'],
      ['--dash-coral', 'Danger: destructive actions, failures'],
      ['--dash-electric', 'Highlight'],
      ['--dash-purple', 'Highlight'],
    ],
  },
]

const rgb = (channels: string, alpha?: number) => (alpha === undefined ? `rgb(${channels})` : `rgb(${channels} / ${alpha})`)
</script>

<template>
  <div class="not-prose my-5 grid gap-8">
    <section v-for="group in groups" :key="group.title">
      <h3 class="text-base-semibold text-ink-gray-9">{{ group.title }}</h3>
      <p v-if="group.note" class="mt-1 text-p-sm text-ink-gray-5">{{ group.note }}</p>
      <div class="mt-3 overflow-hidden rounded-6 bg-surface-gray-1">
        <div class="grid grid-cols-[minmax(0,1fr)_7.5rem_7.5rem] items-center gap-3 px-3 pt-2 pb-1 text-xs text-ink-gray-5">
          <span>Token</span><span class="text-center">Light</span><span class="text-center">Dark</span>
        </div>
        <div v-for="[name, use] in group.tokens" :key="name" class="grid grid-cols-[minmax(0,1fr)_7.5rem_7.5rem] items-center gap-3 px-3 py-2">
          <span class="min-w-0">
            <code class="block text-sm text-ink-gray-8">{{ name }}</code>
            <span class="block text-sm text-ink-gray-5">{{ use }}</span>
          </span>
          <span v-for="[mode, values] in [['light', light], ['dark', dark]] as const" :key="mode" class="flex flex-col items-center gap-1">
            <span
              class="h-9 w-full rounded-4 shadow-[inset_0_0_0_1px_rgb(128_128_128/0.25)]"
              :style="{ background: rgb((values as Values)[name]) }"
            />
            <code class="text-[11px] text-ink-gray-5">{{ (values as Values)[name] }}</code>
          </span>
        </div>
      </div>
    </section>

    <section>
      <h3 class="text-base-semibold text-ink-gray-9">The tint</h3>
      <p class="mt-1 text-p-sm text-ink-gray-5">
        <code>--dash-tint</code> is never used on its own: hovers, fills and fields mix it at a few percent over whatever they sit on, so it is a
        grey in light and white in dark, and in both themes it makes a surface a quiet step away from the page.
      </p>
      <div class="mt-3 grid grid-cols-2 gap-3">
        <div
          v-for="[mode, values] in [['Light', light], ['Dark', dark]] as const"
          :key="mode"
          class="flex flex-wrap items-center gap-2 rounded-6 p-4"
          :style="{ background: rgb((values as Values)['--dash-100']), color: rgb((values as Values)['--dash-800']) }"
        >
          <span class="w-full text-xs opacity-70">{{ mode }}</span>
          <span
            v-for="alpha in [0.055, 0.07, 0.12]"
            :key="alpha"
            class="rounded-full px-3 py-1.5 text-sm"
            :style="{ background: rgb((values as Values)['--dash-tint'], alpha) }"
          >
            {{ Math.round(alpha * 1000) / 10 }}%
          </span>
          <span class="w-full text-xs opacity-60">The quiet hover, a fill, a pressed fill</span>
        </div>
      </div>
    </section>
  </div>
</template>
