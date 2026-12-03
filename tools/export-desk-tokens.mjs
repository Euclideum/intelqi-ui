#!/usr/bin/env node
// Writes tokens/desk.scss: the IntelQI palette as the desk draws it, for the
// intelqi_theme app. intelqi-ui is where the palette lives
// (src/intelqi/styles/tokens.css and corner.css); the desk takes it from
// here rather than keeping a copy of its own.
//
// The desk is drawn at the design system's standard look before any script
// runs: the tiles finish, with the greys at 70% depth and neutral warmth, as
// greys.ts would set them. So the values written are the ones greys.ts
// computes for that look, and the desk's first frame is already right.
//
//   node tools/export-desk-tokens.mjs           writes tokens/desk.scss
//   node tools/export-desk-tokens.mjs --check   fails when it is out of date
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const styles = path.join(root, 'src/intelqi/styles')
const OUT = path.join(root, 'tokens/desk.scss')
const PALETTE_OUT = path.join(root, 'tokens/palette.json')

// The standard look (customCorner.ts, greys.ts).
const DEPTH = 0.7
const SURFACES = ['--dash-200', '--dash-300', '--dash-400', '--dash-frame', '--dash-shell', '--dash-side']

// What the desk takes from the palette, in the order it is written.
const TOKENS = [
  '--dash-100',
  '--dash-200',
  '--dash-300',
  '--dash-400',
  '--dash-475',
  '--dash-500',
  '--dash-700',
  '--dash-800',
  '--dash-tint',
  '--dash-frame',
  '--dash-shell',
  '--dash-side',
  '--dash-coral',
  '--dash-accent',
  '--dash-accent-hover',
  '--dash-grad-a-strong',
  '--dash-grad-b-strong',
  '--dash-rim',
  '--dash-wash',
  '--dash-key',
  '--raised-bg',
  '--raised-bg-hover',
  '--raised-shadow',
  '--raised-shadow-hover',
]

// The palette the docs show, light and dark side by side (tokens/palette.json).
const PALETTE = [
  '--dash-100', '--dash-200', '--dash-300', '--dash-400', '--dash-475', '--dash-500', '--dash-700', '--dash-800',
  '--dash-shell', '--dash-side', '--dash-frame', '--dash-tint',
  '--dash-accent', '--dash-accent-hover', '--dash-coral', '--dash-electric', '--dash-purple',
]

const LIGHT = [':root', ":root[data-finish='tiles']:not([data-theme='dark'])"]
const DARK = [':root', "[data-theme='dark']", ":root[data-finish='tiles'][data-theme='dark']"]

function declarations(files) {
  const bySelector = new Map()
  for (const file of files) {
    const css = fs.readFileSync(path.join(styles, file), 'utf8')
    postcss.parse(css).walkRules((rule) => {
      if (rule.parent.type !== 'root') return
      for (const selector of rule.selectors) {
        const decls = bySelector.get(selector) || new Map()
        rule.each((node) => {
          if (node.type === 'decl' && node.prop.startsWith('--')) decls.set(node.prop, node.value.replace(/\s+/g, ' ').trim())
        })
        bySelector.set(selector, decls)
      }
    })
  }
  return bySelector
}

/** The variables in force for a theme: each selector's in turn, later ones winning. */
function resolve(bySelector, selectors) {
  const values = new Map()
  for (const selector of selectors) for (const [prop, value] of bySelector.get(selector) || []) values.set(prop, value)
  // `var(--x)` written for a token is followed to its value, so the desk gets channels.
  const follow = (value, seen = new Set()) => {
    const match = /^var\((--[\w-]+)\)$/.exec(value)
    if (!match || seen.has(match[1]) || !values.has(match[1])) return value
    seen.add(match[1])
    return follow(values.get(match[1]), seen)
  }
  for (const [prop, value] of values) values.set(prop, follow(value))
  return values
}

const channels = (value) => {
  const parts = String(value).trim().split(/\s+/).map(Number)
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : null
}
const written = (rgb) => rgb.map((part) => Math.round(Math.min(255, Math.max(0, part)) * 10) / 10).join(' ')

/** greys.ts, at the standard depth and neutral warmth. */
function standardLook(values, dark) {
  const page = channels(values.get('--dash-100'))
  for (const name of SURFACES) {
    const base = channels(values.get(name))
    if (!base) continue
    values.set(name, written(base.map((part, index) => page[index] + DEPTH * (part - page[index]))))
  }
  if (!dark) {
    const tint = channels(values.get('--dash-tint'))
    if (tint) values.set('--dash-tint', written(tint.map((part) => 255 - DEPTH * (255 - part))))
  }
  return values
}

function block(selector, values) {
  const lines = TOKENS.filter((name) => values.has(name)).map((name) => `  ${name}: ${values.get(name)};`)
  return `${selector} {\n${lines.join('\n')}\n}\n`
}

const bySelector = declarations(['tokens.css', 'corner.css'])
const light = standardLook(resolve(bySelector, LIGHT), false)
const dark = standardLook(resolve(bySelector, DARK), true)
for (const [name, values] of [
  ['light', light],
  ['dark', dark],
]) {
  const missing = TOKENS.filter((token) => !values.has(token))
  if (missing.length) {
    console.error(`export-desk-tokens: ${name} has no value for ${missing.join(', ')}`)
    process.exit(1)
  }
}

const output = `/* Generated by intelqi-ui (tools/export-desk-tokens.mjs) from
   src/intelqi/styles/tokens.css and corner.css. Do not edit: change the
   palette there and run \`yarn tokens:desk\`.

   The IntelQI palette at the design system's standard look (the tiles
   finish, greys at 70% depth, neutral warmth), in light and dark, as RGB
   channels: rgb(var(--dash-800) / 0.08) is a tint. */
${block(':root:not([data-theme="dark"])', light)}
${block('[data-theme="dark"]', dark)}`

const pick = (values) => Object.fromEntries(PALETTE.map((name) => [name, values.get(name)]))
const palette = JSON.stringify({ light: pick(light), dark: pick(dark) }, null, 2) + '\n'

const files = [
  [OUT, output],
  [PALETTE_OUT, palette],
]
if (process.argv.includes('--check')) {
  for (const [file, content] of files) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
    if (current !== content) {
      console.error(`${path.relative(root, file)} is out of date: run \`yarn tokens:desk\``)
      process.exit(1)
    }
  }
  console.log('tokens/desk.scss and tokens/palette.json are up to date')
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  for (const [file, content] of files) {
    fs.writeFileSync(file, content)
    console.log(`wrote ${path.relative(root, file)}`)
  }
}
