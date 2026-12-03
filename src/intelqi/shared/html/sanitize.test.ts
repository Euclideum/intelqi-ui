// @vitest-environment jsdom
// P-015 section 2: display-time cleaning (R-13, R-17, AC-9, AC-13).
import { describe, expect, it } from 'vitest'
import { sanitizeHtml } from './sanitize'

describe('sanitizeHtml', () => {
  it('removes scripts, handlers and form controls but keeps their text', () => {
    const result = sanitizeHtml(
      '<p onclick="steal()">Hello <script>alert(1)</script><b>world</b></p><form><label>Name</label><input><button>Send</button></form>',
      'full',
    )
    expect(result).not.toMatch(/script|onclick|<form|<input|<button|<label/)
    expect(result).toContain('<b>world</b>')
    expect(result).toContain('Name')
    expect(result).toContain('Send')
  })

  it('removes unsafe addresses and opens outside links safely', () => {
    const result = sanitizeHtml('<a href="javascript:alert(1)">a</a><a href="https://ok.example">c</a>')
    expect(result).not.toContain('javascript')
    expect(result).toContain('rel="noopener noreferrer"')
  })

  it('keeps language and direction markers', () => {
    const result = sanitizeHtml('<p lang="ar" dir="rtl">x</p>', 'full')
    expect(result).toContain('lang="ar"')
    expect(result).toContain('dir="rtl"')
  })

  it('keeps only text alignment from styles', () => {
    expect(sanitizeHtml('<p style="color: red; text-align: center">x</p>')).toContain('style="text-align: center"')
  })

  it('treats an unknown profile as the most restrictive', () => {
    expect(sanitizeHtml('<table><tr><td>x</td></tr></table>', 'nope' as never)).not.toContain('<table')
  })
})
