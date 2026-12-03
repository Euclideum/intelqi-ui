// IBM Carbon icons in place of Lucide's, everywhere (@carbon/icons, Apache
// 2.0). The app and the framework name icons as `lucide-<name>` classes;
// this plugin answers those same classes with the Carbon icon of the same
// meaning, so every screen and every framework component changes at once and
// nothing is renamed. Its rules come after the framework's lucide pack in the
// stylesheet, so a mapped name shows Carbon; a name with no fitting Carbon
// icon (the editor's heading levels, the Option key, the spinning loader,
// the magnet)
// keeps Lucide's. The SVGs are Carbon's 32px artwork, drawn as a mask in the
// text colour exactly as the framework draws Lucide's.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import plugin from 'tailwindcss/plugin'
import { CARBON } from './carbonMap.js'

export { CARBON }

const nodeRequire = createRequire(import.meta.url)
const ICONS_DIR = path.join(path.dirname(nodeRequire.resolve('@carbon/icons/package.json')), 'svg', '32')

function dataUri(name) {
  const file = path.join(ICONS_DIR, `${name}.svg`)
  if (!fs.existsSync(file)) return null
  // Carbon's artwork carries a transparent sizing rect; only the shapes paint.
  const svg = fs.readFileSync(file, 'utf8').replace(/\s+/g, ' ').trim()
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export default plugin(({ matchComponents }) => {
  const values = Object.fromEntries(Object.keys(CARBON).filter((name) => dataUri(CARBON[name])).map((name) => [name, name]))
  matchComponents(
    {
      lucide: (value) => {
        const uri = dataUri(CARBON[value])
        if (!uri) return {}
        // The same box as the framework's lucide pack (intelqi-ui
        // tailwind/iconPackPlugin.js), so sizes and colours carry over.
        return {
          '&:where(:not(svg))': {
            display: 'block',
            width: '1em',
            height: '1em',
            'background-color': 'currentColor',
            '-webkit-mask-image': `url("${uri}")`,
            'mask-image': `url("${uri}")`,
            '-webkit-mask-repeat': 'no-repeat',
            'mask-repeat': 'no-repeat',
            '-webkit-mask-position': 'center',
            'mask-position': 'center',
            '-webkit-mask-size': 'contain',
            'mask-size': 'contain',
            'flex-shrink': '0',
          },
        }
      },
    },
    { values, type: 'any' },
  )
})
