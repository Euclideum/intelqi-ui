---
description: "IntelQI UI is the design system of IntelQI as a Vue 3 component library, with components, page patterns, design tokens, motion and data composables."
faq:
  - q: "What is IntelQI UI?"
    a: "IntelQI UI is the design system of IntelQI, published as a Vue 3 component library (npm: intelqi-ui). It gives every IntelQI product the same look: components, page patterns, design tokens in light and dark, motion and data composables."
  - q: "Who makes IntelQI UI?"
    a: "Euclideum Solutions Private Limited, the company behind the IntelQI education ERP."
  - q: "Is IntelQI UI open source?"
    a: "No. IntelQI UI is proprietary software of Euclideum Solutions Private Limited. Its source is public so IntelQI applications can install it, but using, copying or distributing it needs a written agreement with Euclideum."
  - q: "What does IntelQI UI work with?"
    a: "Vue 3.5 or later, Vite, Tailwind CSS 3.4 and TypeScript. Its data composables read and write documents on the IntelQI server, and the IntelQI Theme app draws the desk and portal pages in the same design system."
  - q: "How do I install IntelQI UI?"
    a: "Run npm install intelqi-ui, add the intelqi-ui/vite plugin, the intelqi-ui/tailwind preset and the intelqi-ui/postcss plugin, import intelqi-ui/style.css, and wrap the app in IntelQIProvider. The Installation page has every step."
---

# Introduction

IntelQI UI is the design system of every IntelQI product, as a Vue 3 library
for apps on the [Frappe Framework](https://frappeframework.com). It is the
look SuccessLMS is drawn in (the palette, type, pill controls, menus,
motion and Carbon icons), with the components, tokens and data fetching
to build with it.

It goes hand in hand with **IntelQI Theme**, the Frappe app that draws the
desk in the same design system. On a site with both, the desk, the portal
pages and your apps look and behave as one: they share the site's brand
(IntelQI Theme Settings) and each person's own look (the Custom corner).

```vue
<script setup>
import { Button, LoadingText, useList } from 'intelqi-ui'

const todos = useList({
  doctype: 'ToDo',
  fields: ['name', 'description'],
})
</script>

<template>
  <LoadingText v-if="todos.loading" />
  <ul v-else class="text-base text-ink-gray-8">
    <li v-for="todo in todos.data" :key="todo.name">
      {{ todo.description }}
    </li>
  </ul>
  <Button
    variant="solid"
    @click="todos.insert.submit({ description: 'New to-do' })"
  >
    Add to-do
  </Button>
</template>
```

## What's included

- **[Components](./components/button.md):** buttons, inputs, dialogs, menus,
  tables and more, built on [Reka UI](https://reka-ui.com) for keyboard and
  screen reader support.
- **[Foundations](./foundations/colors.md):** the colors, type scale, radius and
  shadows, as Tailwind classes that switch with dark mode.
- **[Data fetching](./data-fetching/use-list.md):** `useList`, `useDoc`,
  `useCall` and friends, which read and write Frappe documents and keep them in
  sync across the page.
- **[Charts](./charts/overview.md)** and the
  **[Editor](./molecules/editor.md):** larger pieces for dashboards and rich
  text.

It also works without a Frappe server. The components and styles don't need
one.

## Built on

[Vue 3](https://vuejs.org), [Tailwind CSS](https://tailwindcss.com),
[Reka UI](https://reka-ui.com), [TipTap](https://tiptap.dev) and
[IBM Carbon](https://carbondesignsystem.com/elements/icons/library/) icons
(with [Lucide](https://lucide.dev) for any name Carbon has no icon for).

## The design system

The [IntelQI section](./intelqi/overview.md) covers what IntelQI adds: the
palette and tokens, the `Ui*` components, the app shell, the behaviours
(the gliding highlight, magnetic buttons, the press), the Custom corner and
how a site's brand reaches your app.

## Questions

### What is IntelQI UI?

IntelQI UI is the design system of IntelQI, published as a Vue 3 component library (npm: intelqi-ui). It gives every IntelQI product the same look: components, page patterns, design tokens in light and dark, motion and data composables.

### Who makes IntelQI UI?

Euclideum Solutions Private Limited, the company behind the IntelQI education ERP.

### Is IntelQI UI open source?

No. IntelQI UI is proprietary software of Euclideum Solutions Private Limited. Its source is public so IntelQI applications can install it, but using, copying or distributing it needs a written agreement with Euclideum.

### What does IntelQI UI work with?

Vue 3.5 or later, Vite, Tailwind CSS 3.4 and TypeScript. Its data composables read and write documents on the IntelQI server, and the IntelQI Theme app draws the desk and portal pages in the same design system.

### How do I install IntelQI UI?

Run npm install intelqi-ui, add the intelqi-ui/vite plugin, the intelqi-ui/tailwind preset and the intelqi-ui/postcss plugin, import intelqi-ui/style.css, and wrap the app in IntelQIProvider. The Installation page has every step.

## Next steps

[Install intelqi-ui](./getting-started.md) in a new or existing app.

## Licence

Proprietary software of Euclideum Solutions Private Limited; not open
source. Using, copying or distributing IntelQI UI needs a written agreement
with Euclideum. Third-party components keep their own licences.
