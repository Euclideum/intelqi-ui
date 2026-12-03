#!/usr/bin/env node
// Renames Frappe UI to IntelQI UI across the repository. Safe to run again:
// it only rewrites what still carries the old names.
//
// After merging a new Frappe UI release (git merge upstream/main), run
//   node tools/rebrand.mjs
// then review the diff and commit. The merge brings their new code, this
// brings it under our name.
//
// What it changes:
//   - the package name in imports and docs: frappe-ui → intelqi-ui
//     (frappe-ui/vite, frappe-ui/tailwind, … follow)
//   - links: github.com/frappe/frappe-ui → github.com/Euclideum/intelqi-ui,
//     ui.frappe.io → ui.intelqi.com
//   - the product name in the docs site and readme: "Frappe UI" → "IntelQI UI"
//   - the scaffolder: create-frappe-ui → create-intelqi-ui
// What it leaves:
//   - component and API names (FrappeUIProvider, FrappeUI plugin), so code
//     written for Frappe UI keeps working
//   - "Frappe" on its own: the framework the library works with
//   - the upstream history (CHANGELOG.md, .changeset, v1-release, spec,
//     the docs' changelog pages)
//   - what we write about Frappe UI on purpose: a line marked `rebrand:keep`,
//     or everything between `rebrand:off` and `rebrand:on` (in an HTML or
//     code comment)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'cache',
  '.changeset',
  'v1-release',
  'spec',
  'coverage',
  '.nyc_output',
])
const SKIP_FILES = new Set(['yarn.lock', 'CHANGELOG.md', 'rebrand.mjs', 'THIRD_PARTY.md', 'LICENSE'])
const SKIP_PATHS = ['docs/content/docs/changelog', 'docs/content/docs/changelog.md']
const TEXT = /\.(ts|tsx|js|mjs|cjs|vue|md|json|html|txt|yml|yaml|css)$/

// Where the product's name is shown to people (as opposed to code comments).
const DISPLAY = [/^docs\//, /^vitepress\//, /^readme\.md$/, /^skills\//, /^packages\//, /^AGENTS\.md$/, /^index\.html$/, /^public\//, /^docs\/content\/public\/llms\.txt$/]

const rules = [
  [/https:\/\/github\.com\/frappe\/frappe-ui/g, 'https://github.com/Euclideum/intelqi-ui'],
  [/github\.com\/frappe\/frappe-ui/g, 'github.com/Euclideum/intelqi-ui'],
  [/raw\.githubusercontent\.com\/frappe\/frappe-ui\//g, 'raw.githubusercontent.com/Euclideum/intelqi-ui/'],
  [/ui\.frappe\.io/g, 'ui.intelqi.com'],
  [/create-frappe-ui/g, 'create-intelqi-ui'],
  // Tests that pick out the library's own console messages by their prefix.
  [/startsWith\('\[frappe'\)/g, "startsWith('[intelqi')"],
  // The package name, wherever it stands alone or starts a subpath; not
  // inside longer names (frappe-ui-lucide, data-frappe-ui) or ids (frappe-ui:…).
  [/(?<![\w\-/\\.])frappe-ui(?![\w\-:])/g, 'intelqi-ui'],
  // A path into the package (skills/frappe-ui, node_modules/frappe-ui/…).
  [/(?<=(?:skills|node_modules)\/)frappe-ui(?=[/'"`\s)]|$)/gm, 'intelqi-ui'],
]
const displayRules = [
  [/Frappe UI/g, 'IntelQI UI'],
  [/FrappeUI(?=\s(?:docs|site|documentation))/g, 'IntelQI UI'],
]

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    const rel = path.relative(root, full).split(path.sep).join('/')
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      if (SKIP_PATHS.some((p) => rel === p || rel.startsWith(p + '/'))) continue
      walk(full, out)
    } else if (TEXT.test(entry.name) && !SKIP_FILES.has(entry.name)) {
      if (SKIP_PATHS.includes(rel)) continue
      out.push(rel)
    }
  }
  return out
}

let changed = 0
for (const rel of walk(root, [])) {
  const file = path.join(root, rel)
  const before = fs.readFileSync(file, 'utf8')
  const display = DISPLAY.some((re) => re.test(rel))
  const rewrite = (text) => {
    for (const [from, to] of rules) text = text.replace(from, to)
    if (display) for (const [from, to] of displayRules) text = text.replace(from, to)
    return text
  }
  // Kept regions and kept lines pass through as they are.
  let after = ''
  let keeping = false
  for (const line of before.split(/(?<=\n)/)) {
    if (/rebrand:off/.test(line)) keeping = true
    after += keeping || /rebrand:keep/.test(line) ? line : rewrite(line)
    if (/rebrand:on/.test(line)) keeping = false
  }
  if (after !== before) {
    fs.writeFileSync(file, after)
    changed++
  }
}

// Folders named after the package.
for (const [from, to] of [
  ['skills/frappe-ui', 'skills/intelqi-ui'],
  ['packages/create-frappe-ui', 'packages/create-intelqi-ui'],
]) {
  const a = path.join(root, from)
  const b = path.join(root, to)
  if (fs.existsSync(a) && !fs.existsSync(b)) {
    fs.renameSync(a, b)
    changed++
  }
}

// Upstream's own automation: it publishes to Frappe's npm package and docs
// site and runs Frappe's bots, so it stays out of this repository. Only the
// test workflow is kept.
const UPSTREAM_WORKFLOWS = [
  'auto-release', 'barista-fix', 'barista-review', 'barista-scripts-test', 'claude',
  'coverage-pr-comment', 'docs-preview-cleanup', 'docs-preview-publish', 'docs-preview',
  'publish', 'release-pr', 'site-deploy', 'verify-changesets',
]
for (const name of UPSTREAM_WORKFLOWS) {
  const file = path.join(root, '.github', 'workflows', `${name}.yml`)
  if (fs.existsSync(file)) {
    fs.rmSync(file)
    changed++
  }
}

console.log(`rebrand: ${changed} file(s) or folder(s) updated`)
