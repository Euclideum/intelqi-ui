// The table or card layout a person last chose for one list, remembered in
// this browser only. Storage can be blocked (private windows), so every read
// and write is guarded and the default applies.
import { ref, watch, type Ref } from 'vue'
import type { ListLayout } from './types'

const PREFIX = 'successlms:layout:'

function read(key: string): ListLayout | null {
  try {
    const value = window.localStorage.getItem(PREFIX + key)
    return value === 'table' || value === 'cards' ? value : null
  } catch {
    return null
  }
}

export function useListLayout(key: string, fallback: ListLayout): Ref<ListLayout> {
  const layout = ref<ListLayout>(read(key) ?? fallback)
  watch(layout, (value) => {
    try {
      window.localStorage.setItem(PREFIX + key, value)
    } catch {
      // Not remembered; the choice still applies on this page.
    }
  })
  return layout
}
