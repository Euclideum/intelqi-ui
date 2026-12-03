// Safe address check (P-015 section 3, R-17). Used for every address that
// comes from content or data and is placed in a link, source or frame.

const CONTROL = /[\u0000-\u001F\u007F\s]+/g

export type UrlUse = 'link' | 'media'

export function safeUrl(raw: string | null | undefined, use: UrlUse = 'link'): string | null {
  if (!raw) return null
  const value = String(raw).replace(CONTROL, '')
  if (!value) return null
  // Two slashes or a slash and a backslash lead to another host.
  if (value.startsWith('//') || value.startsWith('/\\')) return null
  if (value.startsWith('/') || value.startsWith('#')) return raw.trim()
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value)?.[1]?.toLowerCase()
  if (!scheme) return null
  if (scheme === 'http' || scheme === 'https') return raw.trim()
  if (use === 'link' && (scheme === 'mailto' || scheme === 'tel')) return raw.trim()
  return null
}

/** Opens an outside address in a new tab without giving it access to this page (P-015 R-18). */
export function openExternal(raw: string): void {
  const url = safeUrl(raw)
  if (!url) return
  const opened = window.open(url, '_blank', 'noopener,noreferrer')
  if (opened) opened.opener = null
}
