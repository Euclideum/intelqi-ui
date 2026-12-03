# Project setup

## Versions to pin

`npm create vite@latest` currently scaffolds Tailwind v4, which intelqi-ui 1.0.x does not support. After scaffolding, uninstall the Tailwind defaults and pin what intelqi-ui expects:

```bash
npm uninstall tailwindcss @tailwindcss/vite
npm install -D tailwindcss@^3.4 postcss autoprefixer vite@^7 @vitejs/plugin-vue@^6
npm install intelqi-ui vue-router@^4
```

- **Tailwind v3.** intelqi-ui ships a Tailwind v3 preset (`darkMode`, `theme`, `plugins`, `safelist`). Tailwind v4 ignores that shape and the design tokens never load.
- **Vite 7, Node `>=20.19.0`.** intelqi-ui builds and tests against `vite@^7.3.2` (`package.json` `engines`, `devDependencies`).
- **`vue-router`.** It is a peer dependency (`vue-router@^4.1.6`). `<Button :route>`, `Breadcrumbs`, `SidebarItem`, `Tabs` and `PageHeaderBackButton` render `RouterLink` or call `useRouter()`, and warn without a router instance.
- **Icons need no plugin.** intelqi-ui draws icons from `lucide-<name>` class names, which the Tailwind plugin generates as CSS masks. The `lucideIcons` Vite sub-plugin is **off by default**; pass `lucideIcons: true` only if the app itself imports `~icons/lucide/*` or writes `<LucideX />` tags. `unplugin-icons`, `unplugin-auto-import`, `unplugin-vue-components` and `lucide-static` are already intelqi-ui dependencies, so install none of them yourself.
- **Tailwind is a peer dependency** (`tailwindcss@>=3.4.2 <4`), and so are `vite` and `vitepress` (both optional). Install Tailwind in the app.

## Import from the package `exports` subpaths

The exported subpaths are `intelqi-ui`, `intelqi-ui/list`, `intelqi-ui/editor`, `intelqi-ui/charts`, `intelqi-ui/icons`, `intelqi-ui/experimental`, `intelqi-ui/tailwind`, `intelqi-ui/vite`, `intelqi-ui/vite/lucideIconsPlugin`, `intelqi-ui/vitepress`, `intelqi-ui/style.css` and `intelqi-ui/tsconfig.base.json`. The two most common mistakes:

| Mistake | Use this instead |
|---|---|
| `import frappeUIPreset from 'intelqi-ui/tailwind/preset'` | `import preset from 'intelqi-ui/tailwind'` |
| `@import 'intelqi-ui/src/style.css'` | `@import 'intelqi-ui/style.css'` |

Anything outside the `exports` map (like `intelqi-ui/src/*`) fails with `Package subpath '…' is not defined by "exports"`.

## `vite.config.js`

```js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import frappeui from 'intelqi-ui/vite'

export default defineConfig({
  plugins: [
    frappeui({ frontendRoute: '/todo' }),
    vue(),
  ],
})
```

Every `frappeui()` sub-plugin except `lucideIcons` and `frappeTypes` is on by default; pass `false` to turn one off, or an options object to configure it. `frontendRoute` is the route the app is served on. It drives the dev-server site banner and the inferred production `indexHtmlPath`.

`frappeProxy`, `jinjaBootData` and `buildConfig` assume a Frappe site around the app. For a prototype that has no Frappe backend, turn those three off:

```js
frappeui({ frappeProxy: false, jinjaBootData: false, buildConfig: false })
```

Leave `optimizeDeps` alone. The plugin declares its own `optimizeDeps.include` (`highlight.js/lib/core`, `reka-ui`, `vue-sonner`, `dompurify`) and its own `optimizeDeps.esbuildOptions.plugins` entry (`optimizeDeps.rolldownOptions.plugins` on Vite 8), which is how `codeLanguages` stubs a `@codemirror/lang-*` package the app did not install. Its `barrelImports` sub-plugin also expects Vite to pre-bundle an installed intelqi-ui as one chunk. Your own `plugins` entries there survive: `mergeConfig` concatenates that array.

### Prototyping against a non-Frappe backend

`useCall` expects Frappe's response envelope (`{ data: T }`); against a generic REST API `.data` stays `null`. Use `useFetch` from `@vueuse/core` for such prototypes — intelqi-ui's fetch layer is built on the same `createFetch`. Moving to a Frappe backend is then `useFetch(url).json()` → `useCall({ url })`.

## `tailwind.config.js`

```js
import preset, { content } from 'intelqi-ui/tailwind'

/** @type {import('tailwindcss').Config} */
export default {
  presets: [preset],
  content: [...content, './index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
}
```

Spread the exported `content`. Tailwind v3 does not merge a preset's `content` into the app config, so intelqi-ui's own source globs have to be listed by the app. A hand-copied `node_modules/intelqi-ui/src/**` glob drops `icons/**` and the parked families, and their utility classes then never compile.

## `postcss.config.js`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

## CSS entry (`src/style.css`)

```css
@import 'intelqi-ui/style.css';
```

That one file emits `@tailwind base`, `@tailwind components`, `@tailwind utilities` and the Inter font import. Adding the directives again emits every Tailwind layer twice.

## App entry (`src/main.js`)

```js
import { createApp } from 'vue'
import { router } from './router'
import './style.css'
import App from './App.vue'

const app = createApp(App)
app.use(router)
app.mount('#app')
```

`app.use(FrappeUI)` is optional for a new app: the plugin provides no injections. It installs the v1 resources Options API (`this.$resources`) when called as `app.use(FrappeUI, { resources: true })`, and otherwise only adds dev-mode guards for the removed `$socket` / `$call` / `$resources` globals.

## App root (`src/App.vue`)

`<FrappeUIProvider>` is the one to mount. It renders the `dialog.*` and `toast.*` portals, wraps the app once at the root, and adds no element of its own.

```vue
<script setup>
import { FrappeUIProvider } from 'intelqi-ui'
</script>

<template>
  <FrappeUIProvider>
    <router-view />
  </FrappeUIProvider>
</template>
```

Mount exactly one. `<ToastProvider>` has no dedup guard, so a second provider renders every toast twice.

## Router stub (`src/router.js`)

```js
import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: () => import('./pages/HomeScreen.vue') },
  ],
})
```

## Sanity check

After `npm run dev`:

- The page renders in the Inter font, on semantic surface colors.
- The DevTools console is empty — no `Package subpath '…' is not defined`, no `Could not resolve '~icons/lucide/…'`, no `injection "Symbol(router)" not found`.
- `<Button icon-left="lucide-plus" label="New" />` renders a button with a plus icon. It is a `<span>` painted with a CSS mask, not an `<svg>`. An empty square means Tailwind did not scan intelqi-ui's source — check the `content` array.
