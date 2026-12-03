// Search and answer-engine metadata for a docs site: each page's own
// description (from its first paragraph unless its frontmatter sets one), its
// title, canonical address and Open Graph / Twitter tags, and the whole site as
// one plain-text file (llms-full.txt) for assistants that read it.
import fs from 'node:fs'
import path from 'node:path'
import type { HeadConfig, PageData, SiteConfig } from 'vitepress'

const INCLUDE = /<!--\s*@include:\s*(.+?)\s*-->/

/** A page's markdown with its includes followed (colocated component docs are one include). */
export function pageSource(file: string, depth = 0): string {
  if (depth > 4 || !fs.existsSync(file)) return ''
  const text = fs.readFileSync(file, 'utf8')
  return text.replace(new RegExp(INCLUDE, 'g'), (_, target: string) =>
    pageSource(path.resolve(path.dirname(file), target.trim()), depth + 1),
  )
}

/** The markdown as reading text: no frontmatter, scripts, styles, components or code. */
export function readingText(markdown: string): string {
  return markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*<[^>\n]+\/?>\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const plain = (text: string) =>
  text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|\s)_([^_]+)_/g, '$1$2')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** The first paragraph of reading text after the title, cut to about 160 characters. */
export function describe(markdown: string, limit = 160): string {
  const text = readingText(markdown).replace(/```[\s\S]*?```/g, '')
  for (const block of text.split(/\n\s*\n/)) {
    const first = block.trimStart()
    if (!first || /^(#|\||-|\*|>|:::|\d+\.|<)/.test(first)) continue
    const sentence = plain(block)
    if (sentence.length < 30) continue
    if (sentence.length <= limit) return sentence
    const cut = sentence.slice(0, limit - 1)
    return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'
  }
  return ''
}

/** A page's address on the site, with clean URLs. */
export function pageUrl(relativePath: string, siteUrl: string, base = '/'): string {
  const route = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  return new URL(base.replace(/\/?$/, '/') + route, siteUrl).href
}

export interface SeoOptions {
  /** The site's name, as page titles end with it. */
  name: string
  /** The description of the site, for pages with none of their own. */
  description: string
  /** The site's address (https://ui.intelqi.com); without it no canonical URLs or sitemap. */
  siteUrl?: string
  base?: string
  /** More head tags for a page (structured data), given the page's resolved metadata. */
  pageHead?: (page: PageSeo) => HeadConfig[]
}

export interface PageSeo {
  pageData: PageData
  title: string
  description: string
  url?: string
}

/** Sets a page's description and adds its own title, address and social tags. */
export function applyPageSeo(pageData: PageData, siteConfig: SiteConfig, options: SeoOptions): void {
  const file = path.join(siteConfig.srcDir, pageData.relativePath)
  const description =
    (pageData.frontmatter.description as string | undefined) ||
    describe(pageSource(file)) ||
    options.description
  pageData.description = description
  const title = pageData.title ? `${pageData.title} | ${options.name}` : `${options.name}: ${options.description}`
  const url = options.siteUrl ? pageUrl(pageData.relativePath, options.siteUrl, options.base) : undefined

  const head: HeadConfig[] = [
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }],
  ]
  if (url) {
    head.push(['link', { rel: 'canonical', href: url }], ['meta', { property: 'og:url', content: url }])
  }
  head.push(...(options.pageHead?.({ pageData, title, description, url }) ?? []))
  pageData.frontmatter.head = [...((pageData.frontmatter.head as HeadConfig[]) ?? []), ...head]
}

/** Writes llms-full.txt: every page's reading text, under its address, in sidebar-free order. */
export function writeLlmsFull(siteConfig: SiteConfig, options: SeoOptions & { intro?: string }): void {
  const parts: string[] = [`# ${options.name}`, '', `> ${options.description}`, '']
  if (options.intro) parts.push(options.intro.trim(), '')
  const pages = [...siteConfig.pages].filter((p) => !p.startsWith('recipes/demo/')).sort()
  for (const relativePath of pages) {
    const text = readingText(pageSource(path.join(siteConfig.srcDir, relativePath)))
    if (!text) continue
    const url = options.siteUrl ? pageUrl(relativePath, options.siteUrl, options.base) : relativePath
    parts.push('---', '', `Source: ${url}`, '', text, '')
  }
  fs.writeFileSync(path.join(siteConfig.outDir, 'llms-full.txt'), parts.join('\n'))
}
