// Colour blocks of catalogue cards: the twelve framework colour families,
// each a background with a text colour chosen for contrast (P-014). Class
// names are written out in full so the style build keeps them.
const CLASSES: Record<string, string> = {
  Gray: 'bg-surface-gray-3 text-ink-gray-9',
  Blue: 'bg-surface-blue-2 text-ink-gray-9',
  Green: 'bg-surface-green-2 text-ink-gray-9',
  Red: 'bg-surface-red-2 text-ink-gray-9',
  Orange: 'bg-surface-orange-2 text-ink-gray-9',
  Amber: 'bg-surface-amber-2 text-ink-gray-9',
  Yellow: 'bg-surface-yellow-2 text-ink-gray-9',
  Teal: 'bg-surface-teal-2 text-ink-gray-9',
  Cyan: 'bg-surface-cyan-2 text-ink-gray-9',
  Purple: 'bg-surface-purple-2 text-ink-gray-9',
  Pink: 'bg-surface-pink-2 text-ink-gray-9',
  Violet: 'bg-surface-violet-2 text-ink-gray-9',
}

export const COLOURS = Object.keys(CLASSES)

/** Classes of a named colour; gray when the name is unknown or empty. */
export function colourClass(colour: string | null | undefined): string {
  return CLASSES[colour ?? ''] ?? CLASSES.Gray
}

function hashOf(key: string): number {
  let hash = 0
  for (const character of key) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return hash
}

/** A steady colour for a record without one of its own (by its name or title). */
export function colourFor(key: string): string {
  return CLASSES[artFor(key)]
}

/** A steady colour name for a record without one of its own (by its name or title). */
export function artFor(key: string): string {
  const tones = COLOURS.filter((name) => name !== 'Gray')
  return tones[hashOf(key) % tones.length]
}

/**
 * The artwork of a card without a picture: a vivid gradient in the record's
 * colour with soft circles over it (src/ui/ui.css, .ui-art), like
 * the course pictures. An unknown or empty colour takes a steady one from
 * the key; the key also picks one of three layouts of the circles.
 */
export function artClass(colour: string | null | undefined, key: string): string {
  const name = colour && CLASSES[colour] ? colour : artFor(key)
  return `ui-art ui-art-${name.toLowerCase()} ui-art-v${hashOf(key) % 3}`
}
