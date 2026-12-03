<script setup lang="ts">
// A soft glow inside the edge of the control it is placed in
// (styles/glow.css): pointed at, focused or open (aria-expanded), light comes
// up along the inside of the edge, fading softly inwards, and its brightest
// part drifts slowly round. Place it as the first child of a positioned,
// rounded button or link (the sign and words after it, positioned, stay on
// top); it takes the control's corners. A sign marked ui-glow-mark takes the
// hero's gradient at the same time.
</script>

<template>
  <span class="ui-glow" aria-hidden="true">
    <span class="ui-glow-wash">
      <span class="ui-glow-band"><span class="ui-glow-spin" /></span>
    </span>
  </span>
</template>
