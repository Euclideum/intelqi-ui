// Shared shapes of the list and catalogue pattern (docs/ui-guidelines.md).
import type { RouteLocationRaw } from 'vue-router'

/** One active filter, shown as a removable chip under the toolbar. */
export interface FilterChip {
  /** Passed back in the toolbar's `remove` event. */
  key: string
  /** Short text, for example "Category: Business" or "Certification". */
  label: string
}

export interface ListOption<T extends string = string> {
  label: string
  value: T
}

/** Table rows or a card grid. */
export type ListLayout = 'table' | 'cards'

/** One entry of a row's trailing "..." menu (a Dropdown option). */
export interface RowAction {
  label: string
  icon?: string
  theme?: 'gray' | 'red'
  route?: RouteLocationRaw
  onClick?: () => void
  /** Shown but unavailable, with the reason in `description`. */
  disabled?: boolean
  /** A short line under the label, for example why it is unavailable. */
  description?: string
}
