// The site's own choices for the IntelQI look, as the intelqi_theme app keeps
// them (IntelQI Theme Settings): the brand (accent, gradient, logo, font), the
// parts switched on, the look each person starts with, and where a person's
// own choices are kept in the browser. The desk reads the same settings from
// its boot, so an app on a site with intelqi_theme looks as that site's desk
// does, and a person's Custom corner is one across both.
//
// Where they come from, first found wins:
//   1. window.intelqi_theme_settings (a page can write it in before any script)
//   2. window.frappe.boot.intelqi_theme_settings (the desk, and apps that pass
//      the desk's boot on)
//   3. loadSiteLook(), which asks the site (intelqi_theme.boot.site_look)
// With none of them (no site, or a site without intelqi_theme), everything is
// the design system's own standard.

export interface SiteLook {
  on?: 0 | 1
  standby?: string
  logo?: 'mark' | 'custom' | 'site'
  font?: 'inter' | 'system'
  /** Rules that put the site's brand over the design system's own (colour variables). */
  css?: string
  features?: Record<string, 0 | 1 | boolean>
  look?: Record<string, unknown>
  prefix?: string
}

const DEFAULT_PREFIX = 'intelqi-theme:'

function fromPage(): SiteLook {
  if (typeof window === 'undefined') return {}
  const w = window as any
  return w.intelqi_theme_settings ?? w.frappe?.boot?.intelqi_theme_settings ?? {}
}

let site: SiteLook = fromPage()

/** The site's choices as they stand now. */
export function siteLook(): SiteLook {
  return site
}

/** Whether a part of the look (by its short name: glide, corner…) is on; on unless the site turned it off. */
export function feature(name: string): boolean {
  const value = site.features?.[name]
  return value !== 0 && value !== false
}

/** The site's standard for one of the look's choices, or `fallback` where the site sets none. */
export function look<T>(key: string, fallback: T): T {
  const choices = site.look
  return choices && Object.prototype.hasOwnProperty.call(choices, key) ? (choices[key] as T) : fallback
}

/** Where a person's own choices are kept in the browser: the same place the desk keeps them. */
export function preferencePrefix(): string {
  return typeof site.prefix === 'string' && site.prefix ? site.prefix : DEFAULT_PREFIX
}

const STYLE_ID = 'intelqi-site-look'

/** Puts the site's brand rules on the page (or takes them away when there are none). */
export function applySiteLook(): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const on = Boolean(site.on) && !site.standby
  if (on && site.logo) root.dataset.dtLogo = site.logo
  else delete root.dataset.dtLogo
  if (on && site.font) root.dataset.dtFont = site.font
  else delete root.dataset.dtFont
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  const css = on ? site.css || '' : ''
  if (!css) {
    style?.remove()
    return
  }
  if (!style) {
    style = document.createElement('style')
    style.id = STYLE_ID
    document.head.appendChild(style)
  }
  if (style.textContent !== css) style.textContent = css
}

/** Takes the site's choices as given (for apps that fetch them their own way), and applies them. */
export function setSiteLook(value: SiteLook | null | undefined): void {
  site = value ?? {}
  applySiteLook()
}

/**
 * Asks the site for its choices (intelqi_theme.boot.site_look) and applies
 * them. Quietly does nothing where there is no Frappe site or no intelqi_theme.
 * Resolves to true when the site answered.
 */
export async function loadSiteLook(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return false
  try {
    const response = await fetch('/api/method/intelqi_theme.boot.site_look', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) return false
    const body = await response.json()
    if (!body || typeof body.message !== 'object') return false
    setSiteLook(body.message)
    return true
  } catch {
    return false
  }
}
