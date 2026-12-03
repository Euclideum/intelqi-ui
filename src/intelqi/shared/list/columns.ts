// Where each column's values sit in a table (RecordListPage, PaneTable): the
// last column of values reads from the end of the row, and columns that hold
// only a small mark are centred under their label: those a screen names (a
// score, a count) and, found on their own, those whose every filled cell is
// a single badge or a few characters, or that are empty. The table root
// carries the column numbers; ui.css lines the cells and the labels up.
import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'

/** Attributes for a table's root, from its headers (an empty header is the
 * row actions' column, not a column of values) and the zero-based indexes of
 * its centred columns. */
export function columnAlignment(headers: string[], centered: number[] = []): Record<string, string | undefined> {
  let last = -1
  headers.forEach((header, index) => {
    if (header) last = index
  })
  const middle = [...new Set(centered)].sort((a, b) => a - b)
  return {
    'data-end-column': last > 0 ? String(last + 1) : undefined,
    'data-center-columns': middle.length ? middle.map((index) => index + 1).join(' ') : undefined,
  }
}

// A badge (the framework's, or a count): a pill holding a word or a number.
const BADGE = '.inline-flex.select-none.rounded-full.whitespace-nowrap, .ui-count'
// A value this short (a count, a percentage) reads best centred under its label.
const SHORT = 6

/** Zero-based columns, past the first, whose filled cells each hold only a
 * badge or a few characters, or that are empty throughout. */
export function compactColumns(root: HTMLElement): number[] {
  const verdict = new Map<number, 'compact' | 'wide' | 'empty'>()
  root.querySelectorAll<HTMLElement>("[data-slot='list-row']").forEach((row) => {
    Array.from(row.children).forEach((cell, index) => {
      if (index === 0 || !cell.matches("[data-slot='list-cell']")) return
      const before = verdict.get(index)
      const text = cell.textContent?.trim() ?? ''
      if (!text) {
        if (!before) verdict.set(index, 'empty')
        return
      }
      const badges = cell.querySelectorAll(BADGE)
      const compact = (badges.length === 1 && badges[0].textContent?.trim() === text) || text.length <= SHORT
      if (!compact) verdict.set(index, 'wide')
      else if (before !== 'wide') verdict.set(index, 'compact')
    })
  })
  return [...verdict].filter(([, kind]) => kind !== 'wide').map(([index]) => index)
}

/** The alignment attributes for a table, kept up as its rows change. */
export function useColumnAlignment(list: Ref<unknown>, headers: () => string[], centered: () => number[] | undefined, off: () => boolean) {
  const found = ref<number[]>([])
  const element = computed<HTMLElement | null>(() => {
    const value = list.value as { $el?: unknown } | HTMLElement | null
    if (value instanceof HTMLElement) return value
    return value && value.$el instanceof HTMLElement ? value.$el : null
  })
  let observer: MutationObserver | null = null
  let frame = 0
  function measure() {
    const root = element.value
    const next = root ? compactColumns(root) : []
    if (next.join() !== found.value.join()) found.value = next
  }
  watch(
    element,
    (root) => {
      observer?.disconnect()
      if (!root) return
      observer = new MutationObserver(() => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(measure)
      })
      observer.observe(root, { childList: true, subtree: true, characterData: true })
      measure()
    },
    { immediate: true, flush: 'post' },
  )
  onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
  // The row actions' column (no label) is never centred.
  return computed(() => (off() ? {} : columnAlignment(headers(), [...(centered() ?? []), ...found.value.filter((index) => headers()[index])])))
}
