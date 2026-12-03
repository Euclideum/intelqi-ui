<script setup lang="ts">
// A field of dots (dots.ts) as a layer: place it inside
// a positioned container, under the content. Mark the lines of text it should
// go faint behind with data-dots-avoid. It fades out towards its edges, so
// whatever is around it carries on without a seam.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { installDots, type DotsOptions } from './dots'

const props = defineProps<DotsOptions>()
const box = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
let stop: (() => void) | null = null

onMounted(() => {
  if (box.value && canvas.value) stop = installDots(box.value, canvas.value, props)
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div ref="box" aria-hidden="true" class="ui-dots pointer-events-none absolute overflow-hidden" data-slot="dots">
    <canvas ref="canvas" class="absolute inset-0 size-full" />
  </div>
</template>
