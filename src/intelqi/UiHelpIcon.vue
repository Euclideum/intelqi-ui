<script setup lang="ts">
// The help mark beside a label (InfoTip): Lucide's circle help, a ring with a
// question mark that wobbles when the control around it is pointed at or
// focused, after lucide-animated. Drawn inline so the mark can move on its
// own; the motion is plain CSS (animatedIcons.css). Its stroke and ring are
// trimmed to the weight and size of the Carbon icons beside it.
</script>

<template>
  <svg
    class="ui-help-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" />
    <g class="ui-help-icon-mark">
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </g>
  </svg>
</template>
