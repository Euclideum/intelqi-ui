// A field of dots behind a hero: dots take colour where the
// pointer passes and let it go a moment later, with a few lighting on their
// own so the field is never dead. A field can instead be a halftone
// (`halftone`): small dots on a fine even grid, each as large as the light
// falling on its place, gathered in two opposite corners and thinning to
// nothing between them, with a slow swell passing through. It keeps to
// itself: the pointer does not touch it. The hue turns down the field like a
// printed colour chart, so a sweep shows one band of colour rather than
// confetti, and the dots go faint behind lines of text instead of fighting
// them.
//
// It is decoration only: drawn on one canvas that sleeps whenever nothing is
// lit, paused off screen, and left out for readers who ask for less motion.
// Its hues come from --ui-dots-hue (at the top) and --ui-dots-turn (how far
// the hue turns by the bottom), both in degrees.
import { prefersReducedMotion } from './spring'

export interface DotsOptions {
  /** Distance between dot centres, in px; 1.5 times the base size unless given. */
  cell?: number
  /** How far from the pointer a dot can still catch light, in cells. */
  reach?: number
  /** How many dots light on their own each beat. */
  ambient?: number
  /** A lid, so a fast sweep cannot light the whole field at once. */
  maxLit?: number
  /** Elements whose lines of text the light holds back from, looked up inside the field's parent. */
  avoid?: string
  /** Draws the field as a halftone that moves by itself, and takes no light from the pointer. */
  halftone?: boolean
}

/**
 * Each dot takes one of these lightnesses, so a sweep reads as a field of
 * tints rather than one flat colour. On a dark ground the pale end would fade
 * through grey, so it starts deeper there.
 */
const TINTS = [88, 80, 72, 64, 56]
const TINTS_DARK = [72, 65, 58, 51, 44]
const SATURATION = 0.94
/** How faint a dot goes right behind a line of text. */
const FAINT = 0.13
/** How many cells it takes to come back up to full strength. */
const FADE = 2.2
/** Clearing kept around each line of text, in px. */
const PAD = 5
const FADE_IN = 160
const FADE_OUT = 750

type Dot = {
  col: number
  row: number
  colour: string
  /** How much of its colour the dot is allowed, 0 to 1. */
  dim: number
  born: number
  /** When it starts to fade out. */
  until: number
}

const easeOut = (t: number) => 1 - (1 - t) ** 2
const easeIn = (t: number) => t * t

/** A hue (degrees), saturation and lightness (0 to 1) as a colour the canvas takes. */
function hslColour(hue: number, saturation: number, lightness: number): string {
  const a = saturation * Math.min(lightness, 1 - lightness)
  const f = (n: number) => {
    const k = (n + hue / 30) % 12
    return lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return `color(srgb ${f(0).toFixed(3)} ${f(8).toFixed(3)} ${f(4).toFixed(3)})`
}

/**
 * Fills `el` (positioned, under the content) with the field and returns a
 * function that takes it down again.
 */
export function installDots(el: HTMLElement, canvas: HTMLCanvasElement, options: DotsOptions = {}): () => void {
  const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  const { cell = Math.round(rootSize * 1.5), reach = 2.6, ambient = 2, maxLit = 180, avoid = '[data-dots-avoid]', halftone = false } = options
  const ctx = canvas.getContext('2d')
  if (!ctx || prefersReducedMotion()) return () => {}
  const radius = cell / 2

  let cols = 1
  let rows = 1
  let width = 0
  let height = 0
  let clear: DOMRect[] = []
  let tints = TINTS
  let hueTop = 171
  let hueTurn = -50
  const dots = new Map<string, Dot>()

  // Light or dark ground, from the text colour the field inherits, so it
  // follows the theme; resolved through a pixel, since computed colours may
  // be in any space. The hues are read at the same time.
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const readTheme = () => {
    const style = getComputedStyle(el)
    hueTop = parseFloat(style.getPropertyValue('--ui-dots-hue')) || hueTop
    hueTurn = parseFloat(style.getPropertyValue('--ui-dots-turn')) || hueTurn
    if (!probe) return
    probe.clearRect(0, 0, 1, 1)
    probe.fillStyle = style.color
    probe.fillRect(0, 0, 1, 1)
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
    const lightText = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.5
    tints = lightText ? TINTS_DARK : TINTS
  }

  // Hold back from the lines of text, not the boxes that hold them: a short
  // last line would otherwise keep a band of dots dark where nothing is.
  const measureText = () => {
    const bounds = el.getBoundingClientRect()
    const scope = el.parentElement ?? document
    clear = Array.from(scope.querySelectorAll(avoid)).flatMap((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      const lines = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0)
      const boxes = lines.length > 0 ? lines : [node.getBoundingClientRect()]
      return boxes.map(
        (r) => new DOMRect(r.left - bounds.left - PAD, r.top - bounds.top - PAD, r.width + PAD * 2, r.height + PAD * 2),
      )
    })
  }

  const measure = () => {
    width = el.clientWidth
    height = el.clientHeight
    cols = Math.max(1, Math.ceil(width / cell))
    rows = Math.max(1, Math.ceil(height / cell))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    readTheme()
    measureText()
    prepare()
    wake()
  }

  /**
   * How bright a dot may be, by its distance from the nearest line of text.
   * Dots behind the words go faint rather than out: a hole reads as a fault,
   * a dip in brightness reads as depth.
   */
  const brightness = (col: number, row: number) => {
    const x = col * cell + cell / 2
    const y = row * cell + cell / 2
    let nearest = Number.POSITIVE_INFINITY
    for (const r of clear) {
      const dx = Math.max(r.left - x, 0, x - r.right)
      const dy = Math.max(r.top - y, 0, y - r.bottom)
      nearest = Math.min(nearest, Math.hypot(dx, dy))
      if (nearest === 0) break
    }
    if (nearest === Number.POSITIVE_INFINITY) return 1
    return FAINT + (1 - FAINT) * Math.min(1, nearest / (FADE * cell))
  }

  /** A dot's colour: the hue of its row, in a tint picked at random or, given `step`, in turn. */
  const ink = (row: number, step?: number) => {
    const t = rows > 1 ? Math.min(1, row / (rows - 1)) : 0
    const hue = (((hueTop - t * hueTurn) % 360) + 360) % 360
    const tint = tints[step === undefined ? Math.floor(Math.random() * tints.length) : ((step % tints.length) + tints.length) % tints.length]
    return hslColour(hue, SATURATION, tint / 100)
  }

  // The halftone. What does not change from frame to frame is worked out
  // once (`prepare`): each row's colour, and for each dot how much light its
  // place gets: most in the first and the last corner, none in the band
  // between them, less behind the text.
  let rowInk: string[] = []
  let share = new Float32Array(0)
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const prepare = () => {
    if (!halftone || !width || !height) return
    rowInk = Array.from({ length: rows }, (_, row) => ink(row, 4))
    share = new Float32Array(cols * rows)
    const across = Math.hypot(width, height)
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cell + cell / 2
        const y = row * cell + cell / 2
        const near = Math.min(Math.hypot(width - x, y), Math.hypot(x, height - y)) / across
        share[row * cols + col] = smooth(Math.max(0, 1 - near / 0.58)) * brightness(col, row)
      }
    }
  }
  const TONE_FRAME = 1000 / 24
  let toned = 0
  const tone = (now: number) => {
    frame = requestAnimationFrame(tone)
    if (!visible || document.hidden || now - toned < TONE_FRAME) return
    toned = now
    const seconds = now / 1000
    const largest = cell * 0.36
    ctx.clearRect(0, 0, width, height)
    for (let row = 0; row < rows; row++) {
      ctx.fillStyle = rowInk[row] ?? ''
      const y = row * cell + cell / 2
      for (let col = 0; col < cols; col++) {
        const lit = share[row * cols + col]
        if (lit < 0.03) continue
        const x = col * cell + cell / 2
        // Two slow swells crossing each other, so the corners breathe without a beat.
        const swell = 0.62 + 0.26 * Math.sin((x - y) * 0.011 - seconds * 0.5) + 0.12 * Math.sin((x + y) * 0.007 + seconds * 0.21)
        const size = largest * lit * swell
        if (size < 0.35) continue
        ctx.globalAlpha = Math.min(1, 0.35 + lit * 0.65)
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }

  // One loop draws every dot; it runs only while something is lit.
  let frame = 0
  const draw = (now: number) => {
    frame = 0
    ctx.clearRect(0, 0, width, height)
    for (const [key, d] of dots) {
      let alpha: number
      if (now < d.until) {
        alpha = easeOut(Math.min(1, (now - d.born) / FADE_IN))
      } else {
        const t = (now - d.until) / FADE_OUT
        if (t >= 1) {
          dots.delete(key)
          continue
        }
        alpha = 1 - easeIn(t)
      }
      ctx.globalAlpha = alpha * d.dim
      ctx.fillStyle = d.colour
      ctx.beginPath()
      ctx.roundRect(d.col * cell + 1, d.row * cell + 1, cell - 1, cell - 1, radius)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    if (dots.size > 0) frame = requestAnimationFrame(draw)
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(halftone ? tone : draw)
  }

  /** Lights one dot, unless it is off the field or already lit. */
  const light = (col: number, row: number, hold: number) => {
    if (col < 0 || row < 0 || col >= cols || row >= rows) return
    if (dots.size >= maxLit) return
    const key = `${col},${row}`
    const now = performance.now()
    const lit = dots.get(key)
    if (lit && now < lit.until) return
    // A dot caught again while fading picks up from where it had got to,
    // instead of blinking out and back in.
    let born = now
    if (lit) {
      const faded = 1 - easeIn(Math.min(1, (now - lit.until) / FADE_OUT))
      born = now - (1 - Math.sqrt(1 - faded)) * FADE_IN
    }
    dots.set(key, { col, row, colour: lit?.colour ?? ink(row), dim: brightness(col, row), born, until: now + hold })
    wake()
  }

  // The pointer paints. Dots further from it catch light less often, so the
  // edge of the trail breaks up instead of moving as a block.
  let pending = 0
  let at: { x: number; y: number } | null = null
  const paint = () => {
    pending = 0
    if (at) paintAt(at.x, at.y)
  }
  const paintAt = (x: number, y: number) => {
    const cx = Math.floor(x / cell)
    const cy = Math.floor(y / cell)
    const span = Math.ceil(reach)
    for (let dy = -span; dy <= span; dy++) {
      for (let dx = -span; dx <= span; dx++) {
        const away = Math.hypot(dx, dy)
        if (away > reach) continue
        if (Math.random() > 1 - away / (reach + 0.6)) continue
        light(cx + dx, cy + dy, 260 + Math.random() * 900)
      }
    }
  }
  // Listened for on the window, as the field sits under the content and
  // never receives the pointer itself.
  const onMove = (event: PointerEvent) => {
    if (halftone || event.pointerType === 'touch') return
    const bounds = el.getBoundingClientRect()
    at = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    if (!pending) pending = requestAnimationFrame(paint)
  }

  // A few dots find their own way on, so the field is alive on arrival and
  // on a screen with no pointer at all. Paused while out of sight.
  let visible = true
  let beat = 0
  const drift = () => {
    beat = window.setTimeout(drift, 1400 + Math.random() * 1800)
    if (halftone || !visible || document.hidden) return
    for (let i = 0; i < ambient; i++) {
      light(Math.floor(Math.random() * cols), Math.floor(Math.random() * rows), 900 + Math.random() * 1600)
    }
  }
  beat = window.setTimeout(drift, 500)

  const sight = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
  })
  sight.observe(el)
  const resize = new ResizeObserver(measure)
  resize.observe(el)
  // Text added, removed or rewritten moves the lines to hold back from.
  let recheck = 0
  const copy = new MutationObserver(() => {
    if (!recheck) {
      recheck = requestAnimationFrame(() => {
        recheck = 0
        measureText()
        prepare()
      })
    }
  })
  copy.observe(el.parentElement ?? document.body, { childList: true, subtree: true, characterData: true })
  const theme = new MutationObserver(() => {
    readTheme()
    prepare()
  })
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] })
  measure()
  // Lines of text move once the web fonts arrive.
  document.fonts?.ready
    .then(() => {
      measureText()
      prepare()
    })
    .catch(() => {})
  window.addEventListener('pointermove', onMove, { passive: true })

  return () => {
    sight.disconnect()
    resize.disconnect()
    copy.disconnect()
    cancelAnimationFrame(recheck)
    theme.disconnect()
    cancelAnimationFrame(frame)
    cancelAnimationFrame(pending)
    clearTimeout(beat)
    window.removeEventListener('pointermove', onMove)
  }
}
