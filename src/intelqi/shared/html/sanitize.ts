// Display-time cleaning of HTML (P-015 section 2, R-13). Every piece of HTML
// is cleaned with an explicit profile before it is inserted; an unknown
// profile means the most restrictive one.
import DOMPurify from 'dompurify'
import { safeUrl } from './safeUrl'

export type HtmlProfile = 'full' | 'short' | 'personal'

// Removed with their text kept; identical to the server list (P-015 R-15).
export const FORM_CONTROL_TAGS = [
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'optgroup',
  'label',
  'fieldset',
  'legend',
  'datalist',
  'output',
]

const INLINE = ['b', 'strong', 'i', 'em', 'u', 's', 'del', 'mark', 'code', 'sub', 'sup', 'br', 'span', 'a']
const BLOCK_BASIC = ['p', 'ul', 'ol', 'li', 'blockquote']

const PROFILES: Record<HtmlProfile, string[]> = {
  personal: [...INLINE, ...BLOCK_BASIC, 'img'],
  short: [...INLINE, ...BLOCK_BASIC, 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'hr'],
  full: [
    ...INLINE,
    ...BLOCK_BASIC,
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
    'img', 'figure', 'figcaption', 'hr', 'pre', 'div', 'audio', 'video', 'source', 'track',
  ],
}

const ATTRIBUTES = ['href', 'src', 'alt', 'title', 'lang', 'dir', 'colspan', 'rowspan', 'controls', 'kind', 'srclang', 'label', 'class', 'style']

let hooked = false
function installHooks() {
  if (hooked) return
  hooked = true
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    const element = node as Element
    if (element.hasAttribute?.('href')) {
      const url = safeUrl(element.getAttribute('href'))
      if (!url) element.removeAttribute('href')
      else if (!url.startsWith('/') && !url.startsWith('#')) {
        element.setAttribute('target', '_blank')
        element.setAttribute('rel', 'noopener noreferrer')
      }
    }
    if (element.hasAttribute?.('src')) {
      const url = safeUrl(element.getAttribute('src'), 'media')
      if (!url) element.removeAttribute('src')
    }
    if (element.hasAttribute?.('style')) {
      // Only text alignment survives (C-013 R-1).
      const align = /text-align\s*:\s*(left|right|center|start|end)/i.exec(element.getAttribute('style') ?? '')
      if (align) element.setAttribute('style', `text-align: ${align[1].toLowerCase()}`)
      else element.removeAttribute('style')
    }
  })
}

export function sanitizeHtml(html: string | null | undefined, profile?: HtmlProfile): string {
  if (!html) return ''
  installHooks()
  const allowed = PROFILES[profile ?? 'personal'] ?? PROFILES.personal
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: allowed,
    // Form controls are removed and their text kept (KEEP_CONTENT).
    FORBID_TAGS: FORM_CONTROL_TAGS,
    ALLOWED_ATTR: ATTRIBUTES,
    ALLOW_DATA_ATTR: false,
    KEEP_CONTENT: true,
  }) as string
}
