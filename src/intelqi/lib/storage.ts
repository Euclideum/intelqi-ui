// Device preferences in browser storage. Every access is wrapped so blocked
// storage never breaks the page.
//
// A person's choices stand on the site's: where they have made none, the
// site's standard (IntelQI Theme Settings, site.ts) is theirs, and with the
// Custom corner turned off for the site their stored choices are set aside
// (kept, not deleted) and nothing new is kept. The keys are the desk's, so
// a choice made in an app is the desk's too, and the other way round.
import { feature, look, preferencePrefix } from './site'

export function readPreference<T>(key: string, fallback: T): T {
  const base = look<T>(key, fallback)
  if (!feature('corner')) return base
  try {
    const raw = window.localStorage.getItem(preferencePrefix() + key)
    return raw === null ? base : (JSON.parse(raw) as T)
  } catch {
    return base
  }
}

/**
 * Whether a storage key (from a storage event) is one of these preferences;
 * no key at all means the whole storage was cleared, which counts too.
 */
export function isPreferenceKey(key: string | null): boolean {
  return key === null || key.startsWith(preferencePrefix())
}

export function writePreference(key: string, value: unknown): void {
  if (!feature('corner')) return
  try {
    window.localStorage.setItem(preferencePrefix() + key, JSON.stringify(value))
  } catch {
    // Storage blocked: the choice lasts only for this page.
  }
}
