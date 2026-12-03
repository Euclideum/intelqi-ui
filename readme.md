<div align="center" markdown="1">

<img src="./assets/branding/intelqi-ui.svg" width="64" />

# IntelQI UI

**The IntelQI design system for Vue 3 apps.**

<a href="https://www.npmjs.com/package/intelqi-ui"><img alt="npm" src="https://img.shields.io/npm/v/intelqi-ui.svg?style=flat&label=npm" /></a>
<img alt="Licence: proprietary" src="https://img.shields.io/badge/licence-proprietary-111111.svg?style=flat" />

[Documentation](https://ui.intelqi.com) ·
[Getting started](https://ui.intelqi.com/docs/getting-started) ·
[The design system](https://ui.intelqi.com/docs/intelqi/overview)

</div>

IntelQI UI draws every IntelQI product in one design system: the look
SuccessLMS was built in, as a library. Its pill buttons, tinted fields, soft
tiles, floating sidebar, gliding highlight, motion and Carbon icons come with
every component, and the record editors, lists and sign-in screens come as
ready page patterns.


## What you get

- **Core components** (Button, Dialog, TextInput, Tabs, List, Charts, the
  rich text Editor and the rest), drawn in the IntelQI design system.
- **IntelQI components:** `UiSelect`, `UiSort`, `UiCheck`, `UiRadio`, menus,
  avatars, rolling numbers, loading shapes, glows.
- **Page patterns:** `UiShell` (the app frame), `RecordEditor` and
  `RecordSection`, `RecordListPage`, `UiAuthLayout`.
- **Tokens:** the `dash-*` palette in light and dark, type, radii, motion,
  as CSS variables and Tailwind colours.
- **Behaviours** every screen shares, and each person's **Custom corner**.
- **Data composables:** `useCall`, `useList`, `useDoc`, `useDoctype`,
  `useNewDoc` read and write documents on the server and keep them in sync.
- **Vite plugins** for the dev-server proxy, boot data, types and builds.

## Quick start

```sh
npm install intelqi-ui
npm install -D tailwindcss@^3.4 postcss autoprefixer
```

```js
// vite.config.js
import vue from '@vitejs/plugin-vue'
import intelqiui from 'intelqi-ui/vite'
export default { plugins: [intelqiui(), vue()] }
```

```js
// tailwind.config.js
import preset, { content } from 'intelqi-ui/tailwind'
export default { presets: [preset], content: [...content, './index.html', './src/**/*.{vue,js,ts}'] }
```

```js
// postcss.config.js
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import fontSizesInRem from 'intelqi-ui/postcss'
export default { plugins: [tailwindcss, fontSizesInRem, autoprefixer] }
```

```css
/* src/style.css */
@import 'intelqi-ui/style.css';
```

```vue
<!-- src/App.vue -->
<script setup>
import { IntelQIProvider } from 'intelqi-ui'
</script>

<template>
  <IntelQIProvider>
    <RouterView />
  </IntelQIProvider>
</template>
```

## With IntelQI Theme

[IntelQI Theme](https://github.com/Euclideum/intelqi_theme) is the server app
that draws the desk and the portal pages in the same design system. On a site
with both, everything looks and behaves as one: the palette is generated here
(`intelqi-ui/tokens/desk.scss`), and apps take the site's brand and each
person's look from the theme's settings.

## Working on it

```sh
yarn                  # install
yarn docs:dev         # the documentation site
yarn test             # vitest
yarn type-check       # vue-tsc
yarn tokens:desk      # regenerate tokens/desk.scss after a palette change
```

The design system lives in `src/intelqi/` (its styles in
`src/intelqi/styles/`, one file per area), in the same layout as SuccessLMS's
`frontend/src/ui/`, so the two can be compared file by file.

### Taking in upstream updates

The library tracks an upstream repository (the `upstream` git remote). To take
in a new release:

```sh
git fetch upstream
git merge upstream/main     # resolve any conflicts
yarn rebrand                # bring the new code under the IntelQI name
yarn test && yarn type-check
```

### Deploying the docs

`ui.intelqi.com` runs on Cloud Run; see [deploy/README.md](./deploy/README.md).

## Licence

**Proprietary. Not open source.** Copyright © 2026 Euclideum Solutions Private
Limited. All rights reserved. The source is public so IntelQI applications can
install it; that grants no licence to use, copy, modify or distribute it. See
[LICENSE](./LICENSE). Third-party components keep their own licences, listed in
[THIRD_PARTY.md](./THIRD_PARTY.md).
