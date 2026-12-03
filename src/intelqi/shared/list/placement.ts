// Where the list toolbar is drawn: in a row of its own above the list, or
// in the top bar beside the page's trail, where its parts are more compact.
import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'

export type ToolbarPlacement = 'row' | 'bar'

export const toolbarPlacementKey: InjectionKey<ComputedRef<ToolbarPlacement>> = Symbol('toolbar-placement')

export function useToolbarPlacement(): ComputedRef<ToolbarPlacement> {
  return inject(
    toolbarPlacementKey,
    computed(() => 'row'),
  )
}
