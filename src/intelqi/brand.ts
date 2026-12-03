// The product's logo (UiMark, UiWordmark, UiLogo). The design system's own
// mark is the IntelQI logo as the IntelQI website draws it: the four-point
// star on a rounded square, white on a near-black square in light, near-black
// on a white square in dark (the star a little smaller on the dark square,
// where a light shape reads larger). A product can set a mark of its own,
// drawn in the text colour, with setBrand(). A product sets its own mark, wordmark and
// name once, before the app mounts, with setBrand().
import { reactive } from 'vue'

export interface Brand {
  /** The product's name, as a site that has not renamed itself goes by. */
  productName: string
  /**
   * `tile`: the IntelQI logo, the star on its rounded square, in light and dark.
   * `glyph`: the mark alone (markPath), in the text colour.
   */
  markStyle: 'tile' | 'glyph'
  /** The mark: one SVG path and its viewBox. */
  markPath: string
  markViewBox: string
  /** The wordmark, set as outlines so no font has to load; none draws the name as text. */
  wordmarkPath: string | null
  wordmarkViewBox: string | null
  /** The picture used where a site has no logo of its own. */
  productIcon: string
}

/** The mark: the IntelQI star, its four points rounded, in its own square box. */
export const MARK_VIEWBOX = '6.3 6.3 11.4 11.4'
export const MARK_PATH =
  'M11.2 6.9A.85 .85 0 0 1 12.8 6.9C13.96 10.1 13.9 10.04 17.1 11.2A.85 .85 0 0 1 17.1 12.8C13.9 13.96 13.96 13.9 12.8 17.1A.85 .85 0 0 1 11.2 17.1C10.04 13.9 10.1 13.96 6.9 12.8A.85 .85 0 0 1 6.9 11.2C10.1 10.04 10.04 10.1 11.2 6.9Z'

/** The corner radius of the IntelQI square, on the star's 24 by 24 grid. */
export const MARK_RADIUS = 5.5

export const brand = reactive<Brand>({
  productName: 'IntelQI',
  markStyle: 'tile',
  markPath: MARK_PATH,
  markViewBox: MARK_VIEWBOX,
  wordmarkPath: null,
  wordmarkViewBox: null,
  productIcon: '/assets/intelqi_theme/images/icon.svg',
})

/**
 * Sets the product's own logo and name (any part left out keeps the design
 * system's). A mark of its own (markPath) is drawn as a glyph unless
 * markStyle says otherwise.
 */
export function setBrand(value: Partial<Brand>): void {
  Object.assign(brand, value.markPath && !value.markStyle ? { ...value, markStyle: 'glyph' } : value)
}

/** Whether a site still goes by the product's name, so the wordmark can stand for it. */
export function isProductName(name: string | null | undefined): boolean {
  if (!brand.wordmarkPath) return false
  const squash = (text: string) => text.replace(/\s+/g, '').toLowerCase()
  return !name || squash(name) === squash(brand.productName)
}
