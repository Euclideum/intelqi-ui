// Where a page was opened from, for pages reached from many places (a
// person's profile): the page before it in this tab, and that page's title
// as the browser tab showed it, so its breadcrumb can lead back there.
import type { RouteLocationRaw, Router } from 'vue-router'
import { boot } from './boot'

export interface Origin {
  label: string
  route: RouteLocationRaw
}

const origins = new Map<string, Origin>()
let leaving: Origin | null = null

/** The page's own title, without the site's name after it. */
function titleNow(): string {
  const site = boot.branding.site_name
  const title = document.title.trim()
  const suffix = ` | ${site}`
  const label = title.endsWith(suffix) ? title.slice(0, -suffix.length) : title
  return label === site ? '' : label
}

/** Remembers, on every move to a new page, the page it was opened from. */
export function trackOrigins(router: Router) {
  router.beforeEach((to, from) => {
    leaving = from.matched.length && to.path !== from.path ? { label: titleNow(), route: from.fullPath } : null
  })
  router.afterEach((to, _from, failure) => {
    if (!failure && leaving?.label) origins.set(to.path, leaving)
    leaving = null
  })
}

/** The page the given address was opened from in this tab, if known. */
export function originOf(path: string): Origin | null {
  return origins.get(path) ?? null
}

/** The learner page an address was opened from (Learners), if it was: the
 * pages a learner's rows lead to then trail back to that learner instead of
 * to the course or list they belong to. */
export function learnerOrigin(path: string): Origin | null {
  const origin = originOf(path)
  return origin && typeof origin.route === 'string' && origin.route.startsWith('/learners/') ? origin : null
}
