<script setup lang="ts">
// A burst of coloured light that runs once around the edge of the box it is
// placed in (position the box, and give it a radius: the burst takes it).
// Two ribbons of a colour wheel, each a short bright arc cut out by turning
// masks, sweep along the edge as the light fades in, blurs and fades out
// again (styles/aurora.css). Change `burst` to play it again. Still for
// anyone who asks for less motion.
defineProps<{
  /** Each new value plays the burst once more. */
  burst: number
}>()
</script>

<template>
  <span v-if="burst > 0" :key="burst" class="ui-aurora" aria-hidden="true">
    <span class="ui-aurora-ribbon">
      <span class="ui-aurora-band ui-aurora-band-wide"><span class="ui-aurora-wheel" /></span>
    </span>
    <span class="ui-aurora-ribbon">
      <span class="ui-aurora-band ui-aurora-band-narrow"><span class="ui-aurora-wheel" /></span>
    </span>
  </span>
</template>
