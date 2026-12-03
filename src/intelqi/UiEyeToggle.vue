<script setup lang="ts">
// The button at the end of a password field that shows or hides what was
// typed. One eye, drawn inline in lines so its parts can move on their own:
// showing the password, a stroke draws itself across the eye and the pupil
// draws in; hiding it again, the stroke runs back and the pupil opens. The
// eye blinks while the button is pressed, and glances to one side and the
// other when pointed at or focused. The motion is plain CSS
// (animatedIcons.css).
import { __ } from './lib/i18n'

defineProps<{
  /** The password is readable right now. */
  shown: boolean
}>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="ui-eye-toggle grid size-[1.875rem] place-items-center rounded-full text-dash-500 outline-none transition-colors duration-200 hover:bg-dash-tint/[.06] hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/20"
    :aria-label="shown ? __('Hide password') : __('Show password')"
    :aria-pressed="shown"
    :data-shown="shown"
    @click="$emit('toggle')"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <g class="ui-eye-lids">
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <circle class="ui-eye-pupil" cx="12" cy="12" r="3" />
      </g>
      <path class="ui-eye-strike" d="m3.5 3.5 17 17" pathLength="100" />
    </svg>
  </button>
</template>
