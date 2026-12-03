<script setup lang="ts">
// A person's (or a record's) avatar: their picture when there is one, and
// otherwise their initials on a soft colour of their own. The colour follows
// from the name (or `value`), so the same person looks the same everywhere
// and nobody needs a picture to be told apart (styles/avatar.css). A picture that fails to
// load falls back to the same. Sizes, corners and slots as the framework's
// avatar, which it stands in for: `size`, `shape`, a default slot for a sign
// of its own and an `indicator` slot for a mark at its foot; a sizing class
// passed in (size-*, w-*, h-*) wins over `size`.
import { computed, ref, useAttrs, watch } from 'vue'


type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'

const props = withDefaults(
  defineProps<{
    /** The name shown as initials and read as the picture's alternative. */
    label?: string
    image?: string | null
    size?: Size
    shape?: 'circle' | 'square'
    /** What picks the colour (an email or id); the label otherwise. */
    value?: string
    alt?: string
  }>(),
  { label: '', image: null, size: 'md', shape: 'circle', value: undefined, alt: undefined },
)

const failed = ref(false)
watch(
  () => props.image,
  () => (failed.value = false),
)

// One number from the name, the same every time: FNV-1a.
function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
const seed = computed(() => hash((props.value ?? props.label ?? '').trim().toLowerCase()))
const tone = computed(() => seed.value % 20)

// The first letters of the first and last words (one word gives one
// letter); the second shows only on an avatar large enough for two
// (avatar.css).
const letters = computed(() => {
  const words = (props.label ?? '').trim().split(/\s+/).filter(Boolean)
  if (!words.length) return ['', '']
  const first = (Array.from(words[0])[0] ?? '').toUpperCase()
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '').toUpperCase() : ''
  return [first, last]
})

const attrs = useAttrs()
const sized = computed(() => {
  const value = attrs.class
  const text = Array.isArray(value) ? value.join(' ') : typeof value === 'string' ? value : ''
  return text.split(/\s+/).some((token) => !token.includes(':') && /^!?-?(size|w|h|min-w|max-w|min-h|max-h)-/.test(token))
})
const SIZES: Record<Size, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-7 h-7',
  xl: 'w-8 h-8',
  '2xl': 'w-10 h-10',
  '3xl': 'w-11.5 h-11.5',
}
const SQUARE: Record<Size, string> = {
  xs: 'rounded-[4px]',
  sm: 'rounded-[5px]',
  md: 'rounded-[5px]',
  lg: 'rounded-[6px]',
  xl: 'rounded-[6px]',
  '2xl': 'rounded-[8px]',
  '3xl': 'rounded-[10px]',
}
const MARK: Record<Size, string> = {
  xs: 'h-2 w-2',
  sm: 'h-[9px] w-[9px]',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
  xl: 'h-3 w-3',
  '2xl': 'h-3.5 w-3.5',
  '3xl': 'h-4 w-4',
}
const corners = computed(() => (props.shape === 'square' ? SQUARE[props.size] : 'rounded-full'))
</script>

<template>
  <div class="ui-avatar relative inline-block shrink-0" :class="[sized ? '' : SIZES[size], corners]" :data-tone="tone">
    <img v-if="image && !failed" :src="image" :alt="alt ?? label" :class="corners" class="h-full w-full object-cover" @error="failed = true" />
    <div v-else class="ui-avatar-face flex h-full w-full select-none items-center justify-center overflow-hidden uppercase" :class="corners">
      <slot v-if="$slots.default" />
      <template v-else>{{ letters[0] }}<span v-if="letters[1]" class="ui-avatar-second">{{ letters[1] }}</span></template>
    </div>
    <div v-if="$slots.indicator" class="absolute bottom-0 end-0 -mb-[.1rem] -me-[.1rem] grid place-items-center rounded-full bg-surface-base" :class="MARK[size]">
      <slot name="indicator" />
    </div>
  </div>
</template>
