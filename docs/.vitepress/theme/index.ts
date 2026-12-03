import type { Theme } from 'vitepress'
import { createMemoryHistory, createRouter } from 'vue-router'
import { h } from 'vue'
import { theme as DocsTheme } from 'intelqi-ui/vitepress'
// Apps get these tokens from the `intelqi-ui/charts` barrel. The docs alias
// `intelqi-ui` at src and render some charts without importing the barrel, so
// pull the stylesheet in by path here.
import 'intelqi-ui/charts/style.css'
// The IntelQI design system over the docs theme, as apps get it from
// intelqi-ui/style.css (the docs theme brings its own base sheet).
import '../../../src/intelqi/ui.css'
import '../../../src/intelqi/animatedIcons.css'
import { installIntelQI } from '../../../src/intelqi/install'
import Layout from './Layout.vue'

// VitePress runs its own routing, but intelqi-ui components like Breadcrumbs,
// Sidebar and SidebarRail render `<router-link>` and call `useRouter()`.
// Recipes are standalone app screens, so give the app a real (in-memory)
// vue-router: links resolve to `<a>` and no injection warnings fire. It never
// drives the URL.
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: { render: () => h('div') } }],
})

// Reuse the shared prose theme (ComponentPreview, Props/Slots/EmitsTable,
// shared Layout). Swap in a intelqi-ui Layout that adds the marketing Home +
// showcase Navbar. Each component's `<Name>.playground.vue` is imported by
// its own page — see transformPlayground in componentTransformer.
export default {
  ...DocsTheme,
  Layout,
  enhanceApp(ctx) {
    DocsTheme.enhanceApp?.(ctx)
    ctx.app.use(router)
    // The behaviours and the reader's own look, in the browser only.
    if (!import.meta.env.SSR) installIntelQI({ siteLook: false })

    // A demo whose component throws in setup() (e.g. a `<router-link>` pointing at
    // a named route this stub router doesn't register) must not blank the whole
    // page. Log it and let VitePress render the rest — the broken demo is the
    // only casualty. `info` is a bare docs URL in production builds, so name the
    // component too: without it every failure logs an identical, untraceable line.
    ctx.app.config.errorHandler = (err, instance, info) => {
      const type = instance?.$?.type as { __file?: string; __name?: string }
      const where = type?.__file ?? type?.__name ?? 'unknown component'
      console.error(`[docs] demo render error in ${where} (${info}):`, err)
    }
  },
} satisfies Theme
