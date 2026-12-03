// Switches the IntelQI look on for the whole page, as SuccessLMS does as it
// starts: the person's own look (Custom corner), the loading shapes, and the
// behaviours every screen shares: buttons lean to the pointer, lists glide one
// highlight between rows, buttons that come and go do so through a blur, each
// gradient pill wears the accent a little differently, cut-off text shows in
// full on hover, and D switches between light and dark.
//
// FrappeUIProvider calls it, so an app that wraps itself in the provider has
// nothing to do. Calling it again does nothing. On the server (SSR) it does
// nothing.
import { applyCustomCorner, followCustomCorner, reloadCustomCorner } from './customCorner'
import { installLoadingMask } from './loadingMask'
import { installMagnetic } from './magnetic'
import { installAppear } from './appear'
import { installGlide } from './glide'
import { installGradients } from './gradient'
import { installOverflowTips } from './overflowTip'
import { installThemeShortcut } from './lib/theme'
import { applySiteLook, feature, loadSiteLook, siteLook } from './lib/site'

export interface IntelQIOptions {
  /** Ask the Frappe site for its IntelQI Theme Settings (brand, default look). Default: on a Frappe page. */
  siteLook?: boolean
  /** D switches between light and dark from anywhere (not while typing). Default: true. */
  themeShortcut?: boolean
  /** Buttons lean to the pointer. Default: true (each person can still turn it off in their Custom corner). */
  magnetic?: boolean
  /** One highlight glides between a list's rows. Default: true, unless the site turned it off. */
  glide?: boolean
}

let installed = false

function onFrappePage(): boolean {
  const w = window as any
  return typeof w.csrf_token === 'string' || Boolean(w.frappe)
}

export function installIntelQI(options: IntelQIOptions = {}): void {
  if (installed || typeof window === 'undefined' || typeof document === 'undefined') return
  installed = true

  applySiteLook()
  // The design system's type on the whole page (14px at its regular weight,
  // tracked a little tight), as SuccessLMS sets it inside its shell, so
  // screens, dialogs and menus outside a UiShell read the same.
  const typed = () => document.body?.classList.add('ui-type')
  if (document.body) typed()
  else document.addEventListener('DOMContentLoaded', typed, { once: true })
  // The person's own look before anything is drawn, and again whenever it
  // changes in another tab (the desk's Settings too).
  applyCustomCorner()
  followCustomCorner()
  // Loading icons turning show the loading indicator's shapes instead.
  installLoadingMask()

  const start = () => {
    if (options.themeShortcut !== false) installThemeShortcut()
    if (options.magnetic !== false) installMagnetic()
    installAppear()
    if (options.glide !== false && feature('glide')) installGlide()
    installGradients()
    installOverflowTips()
  }
  if (document.body) start()
  else document.addEventListener('DOMContentLoaded', start, { once: true })

  // The site's brand and standard look, where the page did not carry them.
  const ask = options.siteLook ?? (onFrappePage() && !siteLook().on)
  if (ask) {
    loadSiteLook().then((answered) => {
      if (answered) reloadCustomCorner()
    })
  }
}
