// A damped spring, stepped on animation frames, with the physics of the
// usual motion libraries' springs but no library. It
// follows a target set at any time, carrying its velocity through changes of
// target, and stops once it is within restDelta of rest.
export interface SpringOptions {
  stiffness: number
  damping: number
  mass?: number
  restDelta?: number
}

export interface Spring {
  /** Moves towards a new target from wherever it is, at whatever speed. */
  set(target: number): void
  /** Puts it at a value at once, at rest. */
  jump(value: number): void
  stop(): void
  get(): number
}

// Small fixed steps keep a stiff spring stable on a slow frame.
const STEP = 1 / 240

export function createSpring(onUpdate: (value: number) => void, options: SpringOptions, initial = 0): Spring {
  const { stiffness, damping, mass = 1, restDelta = 0.005 } = options
  let value = initial
  let velocity = 0
  let target = initial
  let frame = 0
  let last = 0

  const tick = (now: number) => {
    let elapsed = Math.min((now - last) / 1000, 0.064)
    last = now
    while (elapsed > 0) {
      const dt = Math.min(STEP, elapsed)
      const force = -stiffness * (value - target) - damping * velocity
      velocity += (force / mass) * dt
      value += velocity * dt
      elapsed -= dt
    }
    if (Math.abs(velocity) < restDelta && Math.abs(value - target) < restDelta) {
      value = target
      velocity = 0
      frame = 0
      onUpdate(value)
      return
    }
    onUpdate(value)
    frame = requestAnimationFrame(tick)
  }

  return {
    set(next) {
      target = next
      if (!frame && next !== value) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    },
    jump(next) {
      cancelAnimationFrame(frame)
      frame = 0
      value = target = next
      velocity = 0
      onUpdate(next)
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = 0
    },
    get: () => value,
  }
}

/** Whether to keep still: the device asks for less motion, or the person
 * turned on Reduce motion (motion.ts). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced'
}
