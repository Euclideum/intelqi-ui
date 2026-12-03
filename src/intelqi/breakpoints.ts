// The window widths the layout changes at, for scripts. The same values are
// written into tailwind.config.js and ui.css, which cannot import this file.

/** The sidebar stands beside the page from here; below it, a full screen menu. */
export const WIDE = '(min-width: 62rem)'

/** Phones: the small screen shell is used below this. */
export const SMALL = '(max-width: 639.98px)'

/** Between phones and the sidebar beside the page: the logo bar is at the
 * top and has room in its middle for a page's switch. */
export const MIDDLE = '(min-width: 640px) and (max-width: 61.99rem)'

/** Room for a side column beside the page's own (Tailwind's xl). */
export const ROOMY = '(min-width: 80rem)'
