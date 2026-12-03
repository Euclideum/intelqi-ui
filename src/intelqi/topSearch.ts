// The search in the top bar. On most pages it is the quick search pill; a
// list page lends it its own search instead ("Search courses"), so the bar
// holds only one search. Quick search stays on its
// shortcut.
import { ref, shallowRef, type Ref } from 'vue'

export interface TopSearch {
  readonly placeholder: string
  /** The text as typed; the list waits for a pause before it searches. */
  text: Ref<string>
}

export const topSearch = shallowRef<TopSearch | null>(null)

/** Whether the bar is short of room, so the search waits as a round button
 * (set by the bar, useTopBar.ts). */
export const searchCompact = ref(false)

/** Whether the Qiva AI pill waits as its sign alone: the bar's first step
 * when short of room, before the search folds (useTopBar.ts). */
export const aiCompact = ref(false)

/** Whether the page's New button says only "New": the bar's last step when
 * short of room, after the search has folded (useTopBar.ts). */
export const labelsCompact = ref(false)

/** Lends the bar a page's search; returns the way to take it back. */
export function lendTopSearch(search: TopSearch): () => void {
  topSearch.value = search
  return () => {
    if (topSearch.value === search) topSearch.value = null
  }
}
