// The IntelQI design system in Tailwind, as SuccessLMS configures it
// (frontend/tailwind.config.js): the palette as `dash-*` colours, its motion
// curves and durations, the shell's breakpoints as variants, and IBM Carbon's
// icons answering the `lucide-*` classes. The preset (../preset.js) adds it,
// so an app that uses the preset has all of it.
import plugin from 'tailwindcss/plugin'
import carbonIcons from './carbonIcons.js'

// The palette (src/intelqi/styles/tokens.css): each colour is a set of RGB
// channels in a CSS variable, so the theme can swap it and opacity modifiers
// such as bg-dash-tint/[.055] still work.
const dash = (name) => `rgb(var(--dash-${name}) / <alpha-value>)`

export const theme = {
  colors: {
    dash: {
      100: dash('100'),
      200: dash('200'),
      300: dash('300'),
      400: dash('400'),
      475: dash('475'),
      500: dash('500'),
      700: dash('700'),
      800: dash('800'),
      tint: dash('tint'),
      coral: dash('coral'),
      electric: dash('electric'),
      purple: dash('purple'),
      accent: dash('accent'),
      'accent-hover': dash('accent-hover'),
      frame: dash('frame'),
      shell: dash('shell'),
      side: dash('side'),
    },
  },
  transitionTimingFunction: {
    dash: 'var(--dash-ease)',
    glide: 'cubic-bezier(.22, 1, .36, 1)',
  },
  transitionDuration: {
    180: '180ms',
    450: '450ms',
    600: '600ms',
  },
}

export const variants = plugin(({ addVariant }) => {
  // The shell's breakpoint (src/intelqi/breakpoints.ts, WIDE): the sidebar
  // sits beside the page from 62rem (992px), and becomes a full screen menu below.
  addVariant('dash', '@media (min-width: 62rem)')
  addVariant('max-dash', '@media not all and (min-width: 62rem)')
  addVariant('dash-collapsed', '@media (min-width: 62rem) { [data-dash-collapsed="true"] & }')
  // Narrow, settled, and with the pointer over the sidebar: the shell
  // carries both marks itself, so they are matched together.
  addVariant(
    'dash-collapsed-hover',
    '@media (min-width: 62rem) { [data-dash-collapsed="true"][data-dash-settling="false"] [data-app-sidebar]:hover & }',
  )
  addVariant('pointer-coarse', '@media (pointer: coarse)')
  addVariant('pointer-fine', '@media (pointer: fine)')
})

export { carbonIcons }
