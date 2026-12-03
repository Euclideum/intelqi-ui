// Search across settings: the areas by name, group and description, and the
// options inside them by label, section and help text. Every word typed must
// appear in an entry (an option may borrow words from its area's name, as in
// "site language", but must match at least one itself). Names that match the
// words as typed come first, then names starting a word with them, then
// names holding every word, then matches in the descriptions only; areas
// before options on a tie. The learning app's settings and the desk's
// settings dialogs both search with it, each telling it its own options.

export interface SearchableArea {
  key: string
  label: string
  description: string
}

/** One option inside an area; `section` is set on the first option of a section (empty for one without a name). */
export interface SearchableOption {
  key: string
  label: string
  section?: string
  help?: string
}

export interface SearchableGroup<A extends SearchableArea = SearchableArea> {
  label: string
  areas: A[]
}

export interface SettingsHit<A extends SearchableArea = SearchableArea> {
  /** Unique within the results. */
  id: string
  area: A
  /** For a hit on one option: its key. */
  option?: string
  title: string
  /** For an option, where it sits; for an area, what it holds. */
  context: string
}

const LIMIT = 40

/** Lower case, without accents, words separated by single spaces. */
function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

/** The words of a query, as they are compared. */
export function queryWords(query: string): string[] {
  return fold(query).split(' ').filter(Boolean)
}

function rank(title: string, words: string[]): number {
  const name = fold(title)
  const phrase = words.join(' ')
  if (name === phrase) return 5
  if (name.startsWith(phrase)) return 4
  if (` ${name}`.includes(` ${phrase}`)) return 3
  if (words.every((word) => name.includes(word))) return 2
  return 1
}

export function searchSettings<A extends SearchableArea>(
  query: string,
  groups: SearchableGroup<A>[],
  optionsOf: (area: A) => Iterable<SearchableOption>,
): SettingsHit<A>[] {
  const words = queryWords(query)
  if (!words.length) return []
  const found: { hit: SettingsHit<A>; score: number; order: number }[] = []
  const keep = (hit: SettingsHit<A>, score: number) => found.push({ hit, score, order: found.length })

  for (const group of groups) {
    for (const area of group.areas) {
      const areaText = fold(`${area.label} ${group.label} ${area.description}`)
      if (words.every((word) => areaText.includes(word))) {
        keep({ id: area.key, area, title: area.label, context: area.description }, rank(area.label, words) * 2 + 1)
      }
      let section = ''
      for (const option of optionsOf(area)) {
        if (option.section !== undefined) section = option.section
        const own = fold(`${option.label} ${section} ${option.help ?? ''}`)
        const borrowed = fold(`${area.label} ${group.label}`)
        if (!words.some((word) => own.includes(word))) continue
        if (!words.every((word) => own.includes(word) || borrowed.includes(word))) continue
        keep(
          { id: `${area.key}:${option.key}`, area, option: option.key, title: option.label, context: section ? `${area.label} · ${section}` : area.label },
          rank(option.label, words) * 2,
        )
      }
    }
  }
  return found
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, LIMIT)
    .map((entry) => entry.hit)
}

/** A title cut into the stretches that match one of the words and those that do not. */
export function matchParts(text: string, words: string[]): { text: string; match: boolean }[] {
  const lower = text.toLowerCase()
  const marked = new Array<boolean>(text.length).fill(false)
  for (const word of words) {
    for (let at = lower.indexOf(word); at !== -1; at = lower.indexOf(word, at + word.length)) {
      marked.fill(true, at, at + word.length)
    }
  }
  const parts: { text: string; match: boolean }[] = []
  for (let index = 0; index < text.length; index++) {
    const last = parts[parts.length - 1]
    if (last && last.match === marked[index]) last.text += text[index]
    else parts.push({ text: text[index], match: marked[index] })
  }
  return parts
}

/** The result the arrow keys move to from `active`, wrapping at either end. */
export function stepHit(active: number, count: number, key: 'ArrowDown' | 'ArrowUp'): number {
  return (active + (key === 'ArrowDown' ? 1 : -1) + count) % count
}
