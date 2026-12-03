// The controls' looks (the top bar's and the listing's), shared by every
// screen that draws one.

/** A round pill (sort, search, filters): pressed or open, it tucks square. */
export const PILL =
  'relative flex h-[3em] shrink-0 cursor-pointer items-center justify-center gap-[.375em] dash-press rounded-[1.5em] bg-dash-tint/[.055] ui-glass pe-[.875em] ps-[1.125em] text-dash-500 outline-none transition-colors duration-200 [--dash-press:.4em] hover:bg-dash-tint/[.09] focus-visible:ring-2 focus-visible:ring-dash-800/20 data-[active=true]:rounded-[.4em] disabled:cursor-default disabled:opacity-50'

/** A square button beside the pills (saved, layout); pressed, it rounds out. */
export const SQUARE =
  'relative flex size-[3em] shrink-0 cursor-pointer items-center justify-center dash-press rounded-[.25em] bg-dash-tint/[.055] ui-glass text-dash-tint/70 outline-none transition-colors duration-200 hover:bg-dash-tint/[.09] focus-visible:ring-2 focus-visible:ring-dash-800/20 dark:bg-dash-300 dark:hover:bg-dash-400'

/** The primary action: a pill in a soft wash of the accent, its icon in the accent gradient. */
export const PRIMARY =
  'relative flex h-[3em] shrink-0 cursor-pointer items-center justify-center gap-[.375em] dash-press rounded-[1.5em] ui-primary ui-glass pe-[1.25em] ps-[1em] outline-none transition-colors duration-200 [--dash-press:.4em] focus-visible:ring-2 focus-visible:ring-dash-800/30'

/** A filter or scope: a quiet square-cornered tab, or when on a round pill in
 * the primary action's soft accent wash (no shadow, so it shows on a white
 * panel as well as on the page). */
export const FILTER =
  'flex h-[2.125em] shrink-0 cursor-pointer items-center justify-center gap-[.25em] dash-morph rounded-[.25em] bg-dash-tint/[.055] ui-glass px-[.75em] text-dash-500 outline-none transition-colors duration-200 hover:bg-dash-tint/[.09] focus-visible:ring-2 focus-visible:ring-dash-800/20 dark:bg-dash-300 dark:hover:bg-dash-400'
export const FILTER_ON =
  'flex h-[2.125em] shrink-0 cursor-pointer items-center justify-center gap-[.25em] dash-morph rounded-[1.0625em] ui-primary ui-glass px-[.75em] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-dash-800/30'

/** A state beside a row (Upcoming, Draft, a role): a quiet square-cornered
 * tag that is not a control; STATUS_ON for the state that is live (Running,
 * Published), a round pill in the primary action's soft accent wash, with
 * no shadow. */
export const STATUS = 'inline-flex h-[1.75em] shrink-0 items-center rounded-[.25em] bg-dash-tint/[.055] px-[.625em] text-dash-500'
export const STATUS_ON = 'inline-flex h-[1.75em] shrink-0 items-center rounded-[.875em] ui-primary px-[.625em]'

/** A page's name at the start of its top bar (list pages, notifications):
 * plain text in the text colour, as the breadcrumb's current page, so it
 * reads as a heading and not as one of the bar's controls. */
export const CRUMB_CURRENT = 'flex h-[2.125em] items-center font-medium text-dash-800'

/** A control in a list's top bar (the scope, Filters): a quiet pill, its
 * label muted until pointed at. */
export const BAR_PILL =
  'flex h-[2.125em] shrink-0 cursor-pointer items-center justify-center gap-[.375em] rounded-full bg-dash-tint/[.055] ui-glass px-[.875em] text-dash-500 outline-none transition-colors duration-200 hover:bg-dash-tint/[.08] hover:text-dash-800 focus-visible:ring-2 focus-visible:ring-dash-800/20'
/** The same pill on (Filters open, or filters applied): only its colour
 * changes, to the primary action's soft accent wash, so nothing moves. */
export const BAR_PILL_ON =
  'flex h-[2.125em] shrink-0 cursor-pointer items-center justify-center gap-[.375em] rounded-full ui-primary ui-glass px-[.875em] text-dash-800 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-dash-800/20'

// The links of the sign-in screens (UiAuthLayout): quiet text in the shell's
// colours, as the rest of the app's text links, never the framework's blue.

/** A link beside the form (forgot password, back to sign in). */
export const AUTH_LINK =
  'inline-flex min-h-6 items-center rounded-[.25em] text-dash-500 underline-offset-[.2em] outline-none transition-colors duration-200 hover:text-dash-800 hover:underline focus-visible:ring-2 focus-visible:ring-dash-800/20'

/** The action inside a sentence (Create account, Sign in). */
export const AUTH_LINK_STRONG =
  "rounded-[.25em] text-dash-800 underline-offset-[.2em] outline-none [font-variation-settings:'wght'_560] hover:underline focus-visible:ring-2 focus-visible:ring-dash-800/20"
