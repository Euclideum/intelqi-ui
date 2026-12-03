// Translation helper. Every interface string goes through `__` with a
// literal message, so Frappe's extractor can collect it. The dictionary is
// the one the page already has (the desk's, or a Frappe app's boot), or one
// the app hands over with setTranslations().
type Dictionary = Record<string, string>

let own: Dictionary | null = null

/** Hands the design system the app's translations (message → translated). */
export function setTranslations(dictionary: Dictionary | null): void {
  own = dictionary
}

function dictionary(): Dictionary {
  if (own) return own
  if (typeof window === 'undefined') return {}
  const w = window as any
  return w.frappe?._messages || w.frappe?.boot?.__messages || w.translatedMessages || {}
}

export function __(message: string, replace?: (string | number)[], context?: string): string {
  const words = dictionary()
  let text = (context && words[`${message}:${context}`]) || words[message] || message
  if (replace?.length) {
    // Placeholders are filled after translation, in translated and source text.
    text = text.replace(/\{(\d+)\}/g, (match, index) => {
      const value = replace[Number(index)]
      return value === undefined ? match : String(value)
    })
  }
  return text
}
