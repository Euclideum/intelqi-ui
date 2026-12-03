// Loading signs drawn as an icon turning (lucide-loader-circle with
// animate-spin), the framework's own included, show the app's loading
// indicator instead (UiLoadingIndicator.vue): the icon's mask becomes the
// indicator as an SVG that runs by itself. The styles use it (motion.css,
// Loading icons); here it is put on the page's root, once.
import { indicatorSvg } from './loadingShapes'

function asUrl(svg: string): string {
  return `url("data:image/svg+xml,${svg.replace(/[<>#%{}"]/g, encodeURIComponent)}")`
}

export function installLoadingMask() {
  const root = document.documentElement.style
  root.setProperty('--ui-loading-mask', asUrl(indicatorSvg()))
  root.setProperty('--ui-loading-mask-still', asUrl(indicatorSvg(true)))
}
