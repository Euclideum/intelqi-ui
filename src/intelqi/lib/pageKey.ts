// What makes a page a page, for bringing pages in and out (App.vue) and for
// the parts that start over on a new page (the top bar, the greeting's
// light): the screen shown. Everything else a route carries stays on the
// same page, which keeps its state: a dialog over the same screen (a course
// import over the catalogue), an editor's tab or lesson, another record on
// the same screen, filters and sorting in the query. Screens follow their
// own params, as they would without the transition.
import type { RouteLocationNormalizedLoaded } from 'vue-router'

const ids = new WeakMap<object, number>()
let next = 0

function idOf(screen: unknown): number | null {
  if (!screen || (typeof screen !== 'object' && typeof screen !== 'function')) return null
  let id = ids.get(screen)
  if (id === undefined) {
    id = ++next
    ids.set(screen, id)
  }
  return id
}

/**
 * The page a route shows. `screen` is the component being rendered when the
 * caller has it; otherwise the route's own, which the router fills in with
 * the loaded component once it has been loaded.
 */
export function pageKey(route: RouteLocationNormalizedLoaded, screen?: unknown): string {
  const id = idOf(screen ?? route.matched[route.matched.length - 1]?.components?.default)
  return id === null ? route.path : String(id)
}
