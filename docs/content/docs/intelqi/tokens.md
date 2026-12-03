<script setup>
import Palette from '@/components/intelqi/Palette.vue'
</script>

# Tokens

The palette is a set of RGB channels in CSS variables (`--dash-*`), so the
theme, the finish and the person's grey depth can each change them, and a
tint is one rule: `rgb(var(--dash-800) / 0.08)`. Tailwind has them as
`dash-*` colours, opacity included: `bg-dash-tint/[.055]`.

Each token is one role, the same in both themes: the surfaces step away from
the page, the text steps from quiet to strong, and the colours keep their hue,
a step lighter in dark so they read on near black.

<Palette />

## Using them

| Need | Class | Variable |
| --- | --- | --- |
| Text | `text-dash-800` | `rgb(var(--dash-800))` |
| Muted text | `text-dash-500` | `rgb(var(--dash-500))` |
| A tile | `bg-dash-200` | `rgb(var(--dash-200))` |
| The quiet hover | `bg-dash-tint/[.055]` | `rgb(var(--dash-tint) / 0.055)` |
| A field | `bg-dash-tint/[.06]` | `rgb(var(--dash-tint) / 0.06)` |
| The accent | `text-dash-accent` | `rgb(var(--dash-accent))` |
| Danger | `text-dash-coral` | `rgb(var(--dash-coral))` |

The framework's semantic colours (`surface-*`, `ink-*`, `outline-*`, see
[Colors](../foundations/colors.md)) are set on the same scale, so a framework
component and an IntelQI one sit on the same near-black in dark.

## The accent and its gradient

The accent is `--dash-accent` (`0 113 227` in light, `41 151 255` in dark).
Primary actions wear it as a soft wash with the label in the text colour;
a sign-in screen's one action wears it solid. The gradient (aqua turning to
blue, `--dash-grad-a` to `--dash-grad-b`) is on chips that are on, the chosen
side of a switch and the logo's glow.

A site sets its own accent and gradient in IntelQI Theme Settings; apps on
the site take them ([With IntelQI Theme](./intelqi-theme.md)).

## Type

Inter, at a regular weight of 460 and tracked a little tight (−0.01em), on
the 14px body size. Titles are 600, tighter again: `ui-title-xl` (40px),
`ui-title-l` (28px), `ui-title-ml` (20px), stepping down on phones.

## Radii

| Use | Radius |
| --- | --- |
| Buttons and pills | half their height (a full pill) |
| Fields | 8px (12px on sign-in screens) |
| Menu rows | the panel's radius less its padding |
| Menus | 0.875em (about 12px) |
| Dialogs | the framework's, 16px |
| Tiles and record sections | 1.5em (21px at 14px) |

## Motion

| Name | Value | Use |
| --- | --- | --- |
| `--dash-ease` | `cubic-bezier(.625, .05, 0, 1)` | Most transitions |
| `--dash-spring` | a calm spring, 0.62s | Rows inserted, panels settling |
| `--dash-bounce` | a bouncy spring, 0.76s | Ticks, marks springing in |
| The press | 0.18s in 6 steps | A pill's corners tucking square while held |

Everything follows the device's reduce-motion setting and the person's own
(Custom corner).

## For the desk

`intelqi-ui/tokens/desk.scss` is the palette at the standard look, generated
from these files for the IntelQI Theme app, so the desk and the apps draw from
one palette ([With IntelQI Theme](./intelqi-theme.md#one-palette)).
