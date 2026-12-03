# The IntelQI design system

IntelQI UI draws every IntelQI product in one design system: the look
SuccessLMS was built in, as a library. This section covers what IntelQI adds
on top of the framework components (Button, Dialog, TextInput and the rest),
which take the same look from the stylesheet with no change to how they are
used.

## What it is made of

- **[Tokens](./tokens.md):** the `dash` palette in light and dark, the accent
  and its gradient, the type ramp, radii and motion curves.
- **[Components](./components.md):** the `Ui*` components: the select, sort,
  checks and radios, menus, avatars, rolling numbers, loading shapes, glows.
- **[Page patterns](./pages.md):** the app shell with its floating sidebar,
  the record editor with its tab rail and sections, record lists, and the
  sign-in screens.
- **[Behaviours](./behaviours.md):** what every screen shares: one highlight
  gliding between rows, buttons that lean to the pointer, the press that tucks
  a pill's corners, text and panels that come out of a blur.
- **[Custom corner](./custom-corner.md):** each person's own look (finish,
  sidebar, headings, grey depth and warmth, motion), kept in their browser.
- **[With IntelQI Theme](./intelqi-theme.md):** the Frappe app that draws the
  desk and portal pages in the same design system, and how an app shares the
  site's brand and each person's look with it.

## How it is switched on

Two lines, both in every app's setup ([Installation](../getting-started.md)):

```css
/* src/style.css */
@import 'intelqi-ui/style.css';
```

```vue
<!-- src/App.vue -->
<IntelQIProvider>
  <RouterView />
</IntelQIProvider>
```

The stylesheet draws the framework components in the design system. The
provider switches the rest on for the page: the person's own look, the site's
brand, the type, and the behaviours. Nothing else is needed: a `Button` is an
IntelQI button.

## The scale

One short type ramp, the same on every window; a wide screen gets more room,
not larger content.

| Step | Size | Use |
| --- | --- | --- |
| Caption | 12px | Eyebrows, chips, column and group labels |
| Small | 13px | Secondary text, meta, timestamps |
| Body | 14px | All interface text: navigation, buttons, tabs, rows, fields |
| Large | 16px | Emphasis, the search field |
| Title S | 20px | Panel and section titles (`ui-title-ml`) |
| Title M | 28px | Page titles (`ui-title-l`) |
| Display | 40px | A page's big centred title (`ui-title-xl`) |

| Control | Height | Text |
| --- | --- | --- |
| Button, small (`size="xs"`) | 28px | 13px |
| Button (`size="sm"`, the default) | 32px | 14px |
| Button in a page's top bar | 42px | 14px |
| Button on a sign-in screen | 44px | 15px |
| Tabs | 34px in a 42px rail | 14px |
| Field in a record section | 28px | 14px |
| Field on a sign-in screen | 44px | 15px |
