<script setup lang="ts">
// A list of options with one hover highlight behind them, gliding from row
// to row as the pointer moves, instead of each row lighting up on its own.
// Rows are the elements inside
// marked data-glide. The highlight takes each row's size and corners. It
// fades in where it first lands and out over anything that is not a row, or
// off the list, gliding back from where it was if it returns quickly. When
// the rows move, as the list changes size, it moves with them. A row focused
// from the keyboard takes it too. Touch is ignored.
import { onBeforeUnmount, onMounted, ref } from 'vue'

withDefaults(
  defineProps<{
    as?: 'div' | 'ul'
    /** The highlight's colour, and anything else it needs. */
    markClass?: string
  }>(),
  { as: 'div', markClass: 'bg-dash-tint/[.055]' },
)

// How long the highlight may have been gone and still glide back from where
// it was, rather than fade in where it lands.
const RETURN = 250

const list = ref<HTMLElement | null>(null)
const mark = ref<HTMLElement | null>(null)
let row: HTMLElement | null = null
let hiddenAt = -Infinity

// Where a row sits in the list, from its layout rather than from where it is
// drawn, so a row leaning towards the pointer does not drag the highlight.
function offsetIn(target: HTMLElement, parent: HTMLElement) {
  let x = 0
  let y = 0
  let node: HTMLElement | null = target
  while (node && node !== parent) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  if (node === parent) return { x, y }
  const from = parent.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  return { x: to.left - from.left, y: to.top - from.top }
}

function place(glide: boolean) {
  const element = mark.value
  const parent = list.value
  if (!element || !parent || !row) return
  const offset = offsetIn(row, parent)
  const y = offset.y
  // The highlight stands at the list's start: in an RTL layout that
  // is its right edge, so the offset is measured back from there.
  const x =
    getComputedStyle(parent).direction === 'rtl' ? offset.x + row.offsetWidth - parent.clientWidth : offset.x
  if (!glide) element.style.transition = 'none'
  element.style.translate = `${x}px ${y}px`
  element.style.width = `${row.offsetWidth}px`
  element.style.height = `${row.offsetHeight}px`
  element.style.borderRadius = getComputedStyle(row).borderTopLeftRadius
  if (!glide) {
    void element.offsetHeight
    element.style.transition = ''
  }
  element.style.opacity = '1'
}

function show(target: HTMLElement) {
  if (target === row && hiddenAt === 0) return
  const glide = row !== null && (hiddenAt === 0 || performance.now() - hiddenAt < RETURN)
  row = target
  hiddenAt = 0
  place(glide)
}

function hide() {
  if (hiddenAt !== 0 || !mark.value) return
  hiddenAt = performance.now()
  mark.value.style.opacity = '0'
}

function onPointerOver(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  const target = event.target as Element
  const current = event.currentTarget as HTMLElement
  if (target === current) return
  const option = target.closest<HTMLElement>('[data-glide]')
  if (option && current.contains(option)) show(option)
  else hide()
}

function onFocusIn(event: FocusEvent) {
  const target = event.target as HTMLElement
  if (target.matches('[data-glide]:focus-visible')) show(target)
}

let observer: ResizeObserver | null = null
onMounted(() => {
  if (!list.value || typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(() => {
    if (hiddenAt === 0) place(false)
  })
  observer.observe(list.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <component
    :is="as"
    ref="list"
    data-glide-own
    class="relative"
    @pointerover="onPointerOver"
    @pointerleave="hide"
    @focusin="onFocusIn"
    @focusout="hide"
  >
    <component
      :is="as === 'ul' ? 'li' : 'span'"
      ref="mark"
      role="presentation"
      aria-hidden="true"
      class="pointer-events-none absolute start-0 top-0 opacity-0 transition-[translate,width,height,border-radius,opacity] duration-180 ease-glide motion-reduce:transition-none"
      :class="markClass"
    />
    <slot />
  </component>
</template>
