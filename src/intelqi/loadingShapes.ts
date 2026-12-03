// The loading indicator's shapes and motion, after Material 3's expressive
// loading indicator: a filled shape that turns while it changes from one shape
// to the next. The shapes come in Material's order: soft burst, nine-sided
// cookie, pentagon, pill, sunny, four-sided cookie, oval, then round again.
//
// Each shape is kept as its distance from the centre at SAMPLES evenly spaced
// angles, so two shapes blend by moving every point straight in or out. The
// timing is Material's: a new shape every 650 ms on a spring (damping 0.6,
// stiffness 200) that adds a quarter turn, over a steady turn every 4.666 s.

export const SAMPLES = 144

type Point = [number, number]

const TAU = Math.PI * 2

/** Corners of a star: `tips` points at radius 1 and as many dips at `inner`. */
function star(tips: number, inner: number): Point[] {
  const corners: Point[] = []
  for (let i = 0; i < tips * 2; i++) {
    const angle = (i / (tips * 2)) * TAU - Math.PI / 2
    const radius = i % 2 ? inner : 1
    corners.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
  }
  return corners
}

function polygon(sides: number): Point[] {
  const corners: Point[] = []
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * TAU - Math.PI / 2
    corners.push([Math.cos(angle), Math.sin(angle)])
  }
  return corners
}

/** The outline of a polygon with every corner rounded to a circle of the
 * given radius (taken in turn for alternating corners, so a star's tips and
 * dips can differ), as a dense run of points. Where two corners want more of
 * a side than it has, they share it in proportion, as Material's shapes do. */
function rounded(corners: Point[], rounding: number[]): Point[] {
  const count = corners.length
  const at = (i: number) => corners[(i + count) % count]
  const unit = (from: Point, to: Point): Point => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    return [(to[0] - from[0]) / length, (to[1] - from[1]) / length]
  }
  const halves = corners.map((corner, i) => {
    const u1 = unit(corner, at(i - 1))
    const u2 = unit(corner, at(i + 1))
    return Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2
  })
  const wanted = halves.map((half, i) => rounding[i % rounding.length] / Math.tan(half))
  // How much of the side after each corner the two ends may have.
  const share = corners.map((corner, i) => {
    const next = at(i + 1)
    const side = Math.hypot(next[0] - corner[0], next[1] - corner[1])
    return Math.min(1, side / (wanted[i] + wanted[(i + 1) % count]))
  })
  const outline: Point[] = []
  for (let i = 0; i < count; i++) {
    const [vx, vy] = corners[i]
    const u1 = unit(corners[i], at(i - 1))
    const u2 = unit(corners[i], at(i + 1))
    const half = halves[i]
    const reach = wanted[i] * Math.min(share[i], share[(i + count - 1) % count])
    const radius = reach * Math.tan(half)
    const start: Point = [vx + u1[0] * reach, vy + u1[1] * reach]
    const end: Point = [vx + u2[0] * reach, vy + u2[1] * reach]
    const bx = u1[0] + u2[0]
    const by = u1[1] + u2[1]
    const bisector = Math.hypot(bx, by)
    const away = radius / Math.sin(half)
    const cx = vx + (bx / bisector) * away
    const cy = vy + (by / bisector) * away
    const from = Math.atan2(start[1] - cy, start[0] - cx)
    let sweep = Math.atan2(end[1] - cy, end[0] - cx) - from
    if (sweep > Math.PI) sweep -= TAU
    if (sweep < -Math.PI) sweep += TAU
    const steps = 24
    for (let s = 0; s <= steps; s++) {
      const angle = from + (sweep * s) / steps
      outline.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius])
    }
  }
  return outline
}

/** A capsule `length` long and `width` wide, its long side at `tilt` radians. */
function capsule(length: number, width: number, tilt: number): Point[] {
  const outline: Point[] = []
  const r = width / 2
  const straight = length / 2 - r
  for (const end of [1, -1]) {
    for (let s = 0; s <= 48; s++) {
      const angle = -Math.PI / 2 + (s / 48) * Math.PI + (end < 0 ? Math.PI : 0)
      outline.push(turned([end * straight + Math.cos(angle) * r, Math.sin(angle) * r], tilt))
    }
  }
  return outline
}

function ellipse(across: number, down: number, tilt: number): Point[] {
  const outline: Point[] = []
  for (let s = 0; s < 240; s++) {
    const angle = (s / 240) * TAU
    outline.push(turned([Math.cos(angle) * across, Math.sin(angle) * down], tilt))
  }
  return outline
}

function turned([x, y]: Point, angle: number): Point {
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)]
}

/** How far the outline lies from the centre along each sample angle, the
 * farthest point at 1. The shapes are all star-shaped about their centre, so
 * each ray from it crosses the outline once. */
function radii(outline: Point[]): Float32Array {
  const out = new Float32Array(SAMPLES)
  for (let k = 0; k < SAMPLES; k++) {
    const dx = Math.cos((k / SAMPLES) * TAU)
    const dy = Math.sin((k / SAMPLES) * TAU)
    let best = 0
    for (let i = 0; i < outline.length; i++) {
      const [ax, ay] = outline[i]
      const [bx, by] = outline[(i + 1) % outline.length]
      const ex = bx - ax
      const ey = by - ay
      const cross = dx * ey - dy * ex
      if (Math.abs(cross) < 1e-12) continue
      const along = (ax * dy - ay * dx) / cross
      if (along < -1e-9 || along > 1 + 1e-9) continue
      const distance = (ax * ey - ay * ex) / cross
      if (distance > best) best = distance
    }
    out[k] = best
  }
  let most = 0
  for (const value of out) most = Math.max(most, value)
  for (let k = 0; k < SAMPLES; k++) out[k] /= most
  return out
}

export const SHAPES: Float32Array[] = [
  radii(rounded(star(10, 0.69), [0.1])), // soft burst
  radii(rounded(star(9, 0.8), [0.5])), // nine-sided cookie
  radii(rounded(polygon(5), [0.34])), // pentagon
  radii(capsule(2, 1.15, -Math.PI / 4)), // pill
  radii(rounded(star(8, 0.8), [0.15])), // sunny
  radii(rounded(star(4, 0.4), [0.25, 0.22])), // four-sided cookie
  radii(ellipse(1, 0.64, -Math.PI / 4)), // oval
]

/** A path for the shape part way (`progress`, 0 to 1, a little past 1 on the
 * spring's overshoot) from one shape to another, turned by `turn` degrees,
 * reaching `radius` from the centre (0, 0). */
export function shapePath(from: Float32Array, to: Float32Array, progress: number, turn: number, radius: number): string {
  const offset = (turn * Math.PI) / 180
  let d = ''
  for (let k = 0; k < SAMPLES; k++) {
    const r = Math.max(0, from[k] + (to[k] - from[k]) * progress) * radius
    const angle = (k / SAMPLES) * TAU + offset
    d += `${k ? 'L' : 'M'}${(Math.cos(angle) * r).toFixed(2)} ${(Math.sin(angle) * r).toFixed(2)}`
  }
  return `${d}Z`
}

const MORPH_MS = 650
const TURN_MS = 4666
const STIFFNESS = 200
const DAMPING_RATIO = 0.6
const NATURAL = Math.sqrt(STIFFNESS)
const DAMPED = NATURAL * Math.sqrt(1 - DAMPING_RATIO * DAMPING_RATIO)

/** Where a spring from 0 to 1, starting at rest, stands `seconds` in. */
function spring(seconds: number): number {
  const decay = Math.exp(-DAMPING_RATIO * NATURAL * seconds)
  return 1 - decay * (Math.cos(DAMPED * seconds) + ((DAMPING_RATIO * NATURAL) / DAMPED) * Math.sin(DAMPED * seconds))
}

/** The indicator as an SVG that runs by itself (SMIL), for loading signs only
 * a style can reach: an icon turning as a loading sign (loadingMask.ts). Every
 * other sample point keeps it small. It eases into each shape rather than
 * springing past it; `still` keeps one shape, turning. */
export function indicatorSvg(still = false): string {
  const radius = 19
  const outline = (shape: Float32Array) => {
    let d = ''
    for (let k = 0; k < SAMPLES; k += 2) {
      const angle = (k / SAMPLES) * TAU
      d += `${k ? 'L' : 'M'}${(Math.cos(angle) * shape[k] * radius).toFixed(1)} ${(Math.sin(angle) * shape[k] * radius).toFixed(1)}`
    }
    return `${d}Z`
  }
  const turn = (values: string, seconds: number, splines?: { count: number; ease: string }) =>
    `<animateTransform attributeName='transform' type='rotate' values='${values}' dur='${seconds}s' repeatCount='indefinite'${
      splines ? ` calcMode='spline' keyTimes='${times(splines.count)}' keySplines='${Array(splines.count).fill(splines.ease).join(';')}'` : ''
    }/>`
  const times = (count: number) => Array.from({ length: count + 1 }, (_, i) => +(i / count).toFixed(4)).join(';')
  const steady = turn('0;360', TURN_MS / 1000)
  const open = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-24 -24 48 48'><g>${steady}`
  if (still) return `${open}<path d='${outline(SHAPES[1])}'/></g></svg>`
  // A spring can overshoot, a spline cannot: this one is quick off the mark
  // and settles early, as the spring does.
  const ease = '0.3 0.9 0.1 1'
  const count = SHAPES.length
  const shapes = [...SHAPES, SHAPES[0]].map(outline).join(';')
  // Four rounds of the shapes bring the quarter turns back to a whole turn.
  const quarters = Array.from({ length: count * 4 + 1 }, (_, i) => i * 90).join(';')
  return (
    `${open}<g>${turn(quarters, (MORPH_MS * count * 4) / 1000, { count: count * 4, ease })}` +
    `<path d='${outline(SHAPES[0])}'><animate attributeName='d' values='${shapes}' dur='${(MORPH_MS * count) / 1000}s' repeatCount='indefinite' calcMode='spline' keyTimes='${times(count)}' keySplines='${Array(count).fill(ease).join(';')}'/></path>` +
    `</g></g></svg>`
  )
}

/** The indicator `elapsed` milliseconds in. With less motion it keeps one
 * shape and only turns, so a wait still shows. */
export function indicatorFrame(since: number, radius: number, still = false): string {
  // A clock that reads earlier than the start (a test's fake one) starts it.
  const elapsed = Math.max(0, since) || 0
  const steady = (elapsed / TURN_MS) * 360
  if (still) return shapePath(SHAPES[1], SHAPES[1], 0, steady, radius)
  const step = Math.floor(elapsed / MORPH_MS)
  const progress = spring((elapsed - step * MORPH_MS) / 1000)
  const from = SHAPES[step % SHAPES.length]
  const to = SHAPES[(step + 1) % SHAPES.length]
  return shapePath(from, to, progress, steady + ((step % 4) + progress) * 90, radius)
}
