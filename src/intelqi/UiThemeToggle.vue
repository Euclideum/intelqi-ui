<script setup lang="ts">
// The colour mode as one round button, for a page drawn without the shell
// (the test player), where the account menu's switch is out of reach. It
// shows what is on: Lucide's sun while the page is light, its moon while it
// is dark; a press switches to the other, one turning away as the other
// turns in. Pointed at or focused, the sun's rays come out one after another
// and the moon rocks, after lucide-animated. Both are drawn inline, in
// lines, so their parts can move on their own; the motion is plain CSS
// (animatedIcons.css). Their stroke is trimmed to the weight of the Carbon
// icons beside them.
import { __ } from './lib/i18n'
import { useTheme } from './lib/theme'

const theme = useTheme()

// The sun's rays, clockwise from the top.
const RAYS = ['M12 2v2', 'm19.07 4.93-1.41 1.41', 'M20 12h2', 'm17.66 17.66 1.41 1.41', 'M12 20v2', 'm6.34 17.66-1.41 1.41', 'M2 12h2', 'm4.93 4.93 1.41 1.41']
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="theme.dark.value"
    :aria-label="__('Dark mode')"
    class="ui-theme-toggle relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-dash-tint/[.055] text-dash-800 outline-none transition-colors duration-200 hover:bg-dash-tint/[.09] focus-visible:ring-2 focus-visible:ring-dash-800/25"
    :data-dark="theme.dark.value"
    data-theme-toggle
    @click="theme.toggle()"
  >
    <svg class="ui-theme-sun" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path v-for="(ray, index) in RAYS" :key="ray" :d="ray" class="ui-theme-ray" :style="{ '--ray': index }" />
    </svg>
    <svg class="ui-theme-moon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  </button>
</template>
