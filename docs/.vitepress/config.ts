import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import type { HeadConfig } from 'vitepress'
import {
  defineDocsConfig,
  syncColocatedComponentDocs,
  type SidebarSection,
  type PageSeo,
} from 'intelqi-ui/vitepress'
import { meta } from './meta'
import { getComponentItems, getExperimentalItems } from './utils'

const SITE_URL = 'https://ui.intelqi.com'

// Structured data (JSON-LD) for search and answer engines: who publishes the
// site, the site itself, the library on the home page, and each docs page as
// a technical article in its place on the site.
const ORG = {
  '@type': 'Organization',
  '@id': 'https://euclideum.com/#organization',
  name: 'Euclideum Solutions Private Limited',
  brand: { '@type': 'Brand', name: 'IntelQI', url: 'https://intelqi.com' },
  url: 'https://euclideum.com',
  sameAs: ['https://euclideum.com', 'https://intelqi.com', 'https://github.com/Euclideum'],
  logo: `${SITE_URL}/logo-light.svg`,
}
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: 'IntelQI UI',
  description: meta.description,
  inLanguage: 'en',
  publisher: { '@id': ORG['@id'] },
}
const LIBRARY = {
  '@type': 'SoftwareSourceCode',
  '@id': `${SITE_URL}/#software`,
  name: 'IntelQI UI',
  description: meta.description,
  url: SITE_URL,
  codeRepository: 'https://github.com/Euclideum/intelqi-ui',
  sameAs: ['https://www.npmjs.com/package/intelqi-ui', 'https://github.com/Euclideum/intelqi-ui'],
  programmingLanguage: ['TypeScript', 'Vue'],
  runtimePlatform: 'Node.js',
  license: 'https://github.com/Euclideum/intelqi-ui/blob/main/LICENSE',
  author: { '@id': ORG['@id'] },
  publisher: { '@id': ORG['@id'] },
}
function structuredData({ pageData, title, description, url }: PageSeo): HeadConfig[] {
  const graph: object[] = [ORG, WEBSITE]
  if (pageData.relativePath === 'index.md') {
    graph.push(LIBRARY)
  } else if (url && !pageData.relativePath.startsWith('recipes/demo/')) {
    graph.push({
      '@type': 'TechArticle',
      headline: pageData.title || title,
      description,
      url,
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE['@id'] },
      about: { '@id': LIBRARY['@id'] },
      publisher: { '@id': ORG['@id'] },
      ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'IntelQI UI', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: pageData.title || title, item: url },
      ],
    })
    const faq = pageData.frontmatter.faq as { q: string; a: string }[] | undefined
    if (faq?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      })
    }
  }
  return [['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })]]
}

// What llms-full.txt opens with: a quotable definition and where to go next.
const LLMS_INTRO = `IntelQI UI (npm: intelqi-ui) is the design system of IntelQI, the education ERP made by Euclideum Solutions Private Limited, published as a Vue 3 component library. It gives every IntelQI product one look: core components, IntelQI components (UiSelect, UiMenuPanel, UiAvatar and more), page patterns (UiShell, RecordEditor, RecordListPage, UiAuthLayout), design tokens in light and dark, motion, and data composables (useList, useDoc, useCall). It is proprietary software of Euclideum Solutions Private Limited. Documentation: ${SITE_URL}. Source: https://github.com/Euclideum/intelqi-ui. IntelQI: https://intelqi.com. Euclideum: https://euclideum.com.`

const configDir = path.dirname(fileURLToPath(import.meta.url))
// rootDir is the docs dir (defineDocsConfig sets srcDir: 'content' under it).
const rootDir = path.resolve(configDir, '..')
// intelqi-ui package root — drives source-root + alias math.
const repoRoot = path.resolve(rootDir, '..')

// Component story/types snippet roots, in lookup order, for the markdown
// componentTransformer (<ComponentPreview> / <PropsTable>).
const sourceRoots = [
  path.resolve(repoRoot, 'src/components'),
  path.resolve(repoRoot, 'src/molecules'),
  path.resolve(repoRoot, 'experimental'),
  // `src` itself, for families that sit directly under it (src/charts).
  path.resolve(repoRoot, 'src'),
]

// intelqi-ui's information architecture. The shared Sidebar is data-driven —
// it renders whatever tree we hand defineDocsConfig({ sidebar }). Component /
// Frappe Control entries are generated from the folders that ship stories.
function buildSidebar(): SidebarSection[] {
  const componentItems = [
    ...getComponentItems().map((name) => ({
      text: name,
      link: `/docs/components/${name.toLowerCase()}`,
    })),
  ]

  const experimentalItems = [
    { text: 'Overview', link: '/docs/experimental' },
    ...getExperimentalItems().map((name) => ({
      text: name,
      link: `/docs/experimental/${name.toLowerCase()}`,
    })),
  ]

  return [
    {
      text: 'Getting Started',
      items: [
        { text: 'Introduction', link: '/docs/introduction' },
        { text: 'Installation', link: '/docs/getting-started' },
        {
          text: 'Frappe app',
          link: '/docs/getting-started/frappe',
        },
        {
          text: 'Standalone app',
          link: '/docs/getting-started/standalone',
        },
        { text: 'Tailwind Setup', link: '/docs/getting-started/tailwind' },
      ],
    },
    {
      text: 'IntelQI',
      items: [
        { text: 'Overview', link: '/docs/intelqi/overview' },
        { text: 'Tokens', link: '/docs/intelqi/tokens' },
        { text: 'Components', link: '/docs/intelqi/components' },
        { text: 'Page patterns', link: '/docs/intelqi/pages' },
        { text: 'Behaviours', link: '/docs/intelqi/behaviours' },
        { text: 'Custom corner', link: '/docs/intelqi/custom-corner' },
        { text: 'With IntelQI Theme', link: '/docs/intelqi/intelqi-theme' },
      ],
    },
    {
      text: 'Foundations',
      items: [
        { text: 'Colors', link: '/docs/foundations/colors' },
        { text: 'Typography', link: '/docs/foundations/typography' },
        { text: 'Radius', link: '/docs/foundations/radius' },
        { text: 'Shadows', link: '/docs/foundations/shadows' },
        { text: 'Focus ring', link: '/docs/foundations/focus-ring' },
      ],
    },
    { text: 'Components', items: componentItems },
    {
      text: 'Charts',
      items: [
        { text: 'Overview', link: '/docs/charts/overview' },
        { text: 'Colors', link: '/docs/charts/colors' },
        { text: 'BarChart', link: '/docs/charts/barchart' },
        { text: 'LineChart', link: '/docs/charts/linechart' },
        { text: 'AreaChart', link: '/docs/charts/areachart' },
        { text: 'DonutChart', link: '/docs/charts/donutchart' },
        { text: 'PercentageBarChart', link: '/docs/charts/percentagebarchart' },
        { text: 'FunnelChart', link: '/docs/charts/funnelchart' },
        { text: 'HeatmapChart', link: '/docs/charts/heatmapchart' },
        {
          text: 'CalendarHeatmapChart',
          link: '/docs/charts/calendarheatmapchart',
        },
        { text: 'ScatterChart', link: '/docs/charts/scatterchart' },
        { text: 'SankeyChart', link: '/docs/charts/sankeychart' },
        { text: 'NumberCard', link: '/docs/charts/numbercard' },
        { text: 'ChartCard', link: '/docs/charts/chartcard' },
        { text: 'ChartContainer', link: '/docs/charts/chartcontainer' },
        { text: 'ChartLegend', link: '/docs/charts/chartlegend' },
        { text: 'ChartTooltip', link: '/docs/charts/charttooltip' },
        { text: 'States', link: '/docs/charts/states' },
        { text: 'Dashboard', link: '/docs/charts/dashboard' },
      ],
    },
    {
      text: 'Molecules',
      items: [
        { text: 'Editor', link: '/docs/molecules/editor' },
        { text: 'CodeEditor', link: '/docs/molecules/code-editor' },
        { text: 'List', link: '/docs/molecules/list' },
      ],
    },
    {
      text: 'Data Fetching',
      items: [
        { text: 'useCall', link: '/docs/data-fetching/use-call' },
        { text: 'useDoc', link: '/docs/data-fetching/use-doc' },
        { text: 'useList', link: '/docs/data-fetching/use-list' },
        { text: 'useDoctype', link: '/docs/data-fetching/use-doctype' },
        { text: 'useNewDoc', link: '/docs/data-fetching/use-new-doc' },
      ],
    },
    {
      text: 'Resources',
      items: [
        { text: 'Resource', link: '/docs/data-fetching/resource' },
        { text: 'List Resource', link: '/docs/data-fetching/list-resource' },
        {
          text: 'Document Resource',
          link: '/docs/data-fetching/document-resource',
        },
      ],
    },
    {
      text: 'Other',
      items: [
        { text: 'Icons', link: '/docs/other/icons' },
        { text: 'Utilities', link: '/docs/other/utilities' },
        { text: 'Composables', link: '/docs/other/composables' },
        { text: 'Directives', link: '/docs/other/directives' },
        { text: 'Vite Plugin', link: '/docs/other/vite' },
        { text: 'VitePress theme', link: '/docs/other/vitepress-theme' },
      ],
    },
    { text: 'Experimental', items: experimentalItems },
  ]
}

const base = process.env.VITEPRESS_BASE || '/'
const isDev = process.env.NODE_ENV !== 'production'

// Dev-only branch badge — shown in the Navbar via the __DEV_BRANCH__ define.
let devBranch = ''
if (isDev) {
  try {
    devBranch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: repoRoot })
      .toString()
      .trim()
  } catch {}
}
const devTitle = devBranch ? `[${devBranch}] ${meta.name}` : meta.name

// Colocated component docs live next to their source; molecules (lowercase
// folders like list/) proxy into /docs/molecules alongside the hand-written
// editor page.
const colocatedRoots = [
  {
    sourceDir: path.resolve(repoRoot, 'src/components'),
    proxyDir: path.resolve(rootDir, 'content/docs/components'),
  },
  {
    sourceDir: path.resolve(repoRoot, 'src/molecules'),
    proxyDir: path.resolve(rootDir, 'content/docs/molecules'),
  },
  // Experimental exports with a colocated page get one under /docs/experimental,
  // next to the hand-written overview page.
  {
    sourceDir: path.resolve(repoRoot, 'experimental'),
    proxyDir: path.resolve(rootDir, 'content/docs/experimental'),
  },
  // Charts keep one page per component under `src/charts/docs`.
  {
    sourceDir: path.resolve(repoRoot, 'src/charts'),
    proxyDir: path.resolve(rootDir, 'content/docs/charts'),
  },
]

// Generate the @include proxy pages for colocated component docs before
// VitePress scans srcDir. The colocatedDocs vite plugin (below) keeps them in
// sync during dev; this eager call seeds them for the initial route scan.
syncColocatedComponentDocs({ sourceRoots: colocatedRoots })

const config = defineDocsConfig({
  rootDir,
  siteUrl: SITE_URL,
  pageHead: structuredData,
  llmsFull: LLMS_INTRO,
  base,
  name: meta.name,
  description: meta.description,
  githubUrl: meta.github,
  logo: { light: '/logo-light.svg', dark: '/logo-dark.svg' },
  sidebar: buildSidebar(),
  sourceRoots,
  // Dev watcher for colocated component .md changes (initial seed above).
  colocatedDocs: { sourceRoots: colocatedRoots },
  // Showcase-only head extras (defineDocsConfig already adds the generic
  // OG/Twitter title/description tags).
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    [
      'meta',
      {
        name: 'keywords',
        content:
          'IntelQI, IntelQI UI, design system, Vue 3 components, UI library, component library, Tailwind CSS, design tokens, dark mode, app shell',
      },
    ],
    // LLM-friendly docs index — https://llmstxt.org
    ['link', { rel: 'alternate', type: 'text/markdown', href: '/llms.txt' }],
    ['link', { rel: 'alternate', type: 'text/plain', href: '/llms-full.txt', title: 'IntelQI UI documentation, full text' }],
    // Newsreader font (used by the marketing Home / prose accents).
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    [
      'link',
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    ],
    [
      'link',
      {
        href: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400;1,6..72,500&display=swap',
        rel: 'stylesheet',
      },
    ],
    // Bootstrap data-theme before paint (VitePress only toggles the dark class).
    // `system` is a stored preference, not a paintable value: stamping it raw
    // matches no `[data-theme]` rule, so the page paints light while anything
    // reading the OS setting sees dark. Resolve it here and store nothing: a
    // first visit that wrote back the resolved value would pin the reader to
    // that scheme, and this runs on every load anyway.
    [
      'script',
      {},
      `;(() => {
      const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      const stored = localStorage.getItem('theme')
      const theme = stored === 'light' || stored === 'dark' ? stored : preferredTheme
      document.documentElement.setAttribute('data-theme', theme)
    })()`,
    ],
    // The social card (each page adds its own og:url and canonical URL).
    ['meta', { property: 'og:image', content: `${SITE_URL}/og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: meta.description }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/og-image.png` }],
    ['meta', { name: 'author', content: 'Euclideum Solutions Private Limited' }],
  ],
  // Live intelqi-ui source aliases (defineDocsConfig keeps its own
  // `@/components` -> rootDir/components default + the `intelqi-ui/vitepress`
  // -> browser-barrel alias, and merges these over them).
  //
  // Order matters: the bare `intelqi-ui` -> src alias is prefix-matched. The
  // more-specific `intelqi-ui/vitepress` alias is injected by defineDocsConfig
  // ahead of this `...alias` spread, so it still wins over `intelqi-ui`.
  alias: {
    '@components': path.resolve(repoRoot, 'src/components'),
    '@molecules': path.resolve(repoRoot, 'src/molecules'),
    '@utils': path.resolve(repoRoot, 'src/utils'),
    '@composables': path.resolve(repoRoot, 'src/composables'),
    'intelqi-ui/editor': path.resolve(repoRoot, 'src/molecules/editor'),
    'intelqi-ui/code-editor': path.resolve(
      repoRoot,
      'src/molecules/code-editor',
    ),
    'intelqi-ui/list': path.resolve(repoRoot, 'src/molecules/list'),
    'intelqi-ui': path.resolve(repoRoot, 'src'),
    'dayjs/esm': 'dayjs',
  },
})

// Dev-branch title + the __DEV_BRANCH__ define the Navbar badge reads.
config.title = devTitle
config.titleTemplate = `:title | ${devTitle}`
config.themeConfig!.outline = [2, 3]
config.vite!.define = { __DEV_BRANCH__: JSON.stringify(devBranch) }

export default config
