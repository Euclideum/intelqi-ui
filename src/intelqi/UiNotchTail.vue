<script setup lang="ts">
// The foot of a notch. A notch is a tab standing on a panel's top edge and
// drawn in the panel's own colour, so the two read as one surface; where the
// tab ends it does not turn a corner but comes down to the panel's edge in
// one smooth curve: level out of the tab's top, down a straight slope, level
// again into the edge. This is that curve, filled below, in the text colour
// of whatever it is put in (set the panel's colour with a `text-` class).
//
// Put it at the end of the tab, as tall as the tab: as it stands it comes
// down from the tab towards the end of the line; `flip` turns it round, to
// climb into a tab that starts there. It follows the text direction.
defineProps<{ flip?: boolean }>()
</script>

<template>
  <svg
    viewBox="0 0 60 41"
    preserveAspectRatio="none"
    aria-hidden="true"
    class="pointer-events-none h-full w-[5.125rem] shrink-0 fill-current"
    :class="flip ? '-scale-x-100 rtl:scale-x-100' : 'rtl:-scale-x-100'"
  >
    <path d="M0 0H8.08C15.77 0 22.78 4.41 26.11 11.35L34.89 29.65C38.22 36.59 45.23 41 52.92 41H60V42H0Z" />
  </svg>
</template>
