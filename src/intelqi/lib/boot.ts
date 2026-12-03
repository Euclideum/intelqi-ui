// What the design system reads from the site: the language, its translations,
// the date format and the site's name. A Frappe page carries them in
// frappe.boot (the desk) or the app passes them with setBoot(); without
// either, the browser's language and plain defaults.
export interface IntelQIBoot {
  lang?: string
  dir?: 'ltr' | 'rtl'
  date_format?: string
  time_zone?: string
  translations?: Record<string, string>
  branding: { site_name: string }
  [key: string]: unknown
}

function fromPage(): Partial<IntelQIBoot> {
  if (typeof window === 'undefined') return {}
  const w = window as any
  const b = w.frappe?.boot || {}
  return {
    lang: b.lang,
    date_format: b.sysdefaults?.date_format,
    time_zone: b.time_zone?.system || b.time_zone,
    translations: w.frappe?._messages || b.__messages,
    branding: { site_name: b.sitename || b.website_settings?.app_name || (typeof document !== 'undefined' ? document.title : '') || '' },
  }
}

/** The site's settings as the design system sees them; change them with setBoot(). */
export const boot: IntelQIBoot = { branding: { site_name: '' }, ...fromPage() } as IntelQIBoot

/** Hands the design system the app's own boot (language, date format, site name, translations). */
export function setBoot(value: Partial<IntelQIBoot>): void {
  Object.assign(boot, value, { branding: { ...boot.branding, ...(value.branding || {}) } })
}
