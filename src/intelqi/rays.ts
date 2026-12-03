// The light sweep that reveals a headline: a feathered wipe uncovers the
// text from the top while a glow sits behind it and rays stream away from a
// light centre below it. It is drawn with WebGL 2 on a transparent canvas laid over the
// real text, composited as ordinary colour and alpha (so it shows the same
// inside a fading page as anywhere else), and the canvas mirrors that text's font, size, tracking, colour and line breaks; the
// real text stays in the page, hidden until the sweep has played.
//
// The timings are keyframed at 30 fps for a 140px cap line and scale with the
// font size.

// ---------------------------------------------------------------------------- measured data
const REF = 140 // font size (px) the measurements were taken at
const WIPE: [number, number][] = [
  [0, 12.77], [1, 27.34], [2, 42.43], [3, 58.07], [4, 73.91], [5, 89.97],
  [6, 105.84], [7, 121.7], [8, 137.6], [9, 153.5], [14, 234],
] // text wipe edge, px below the top of the ink, per frame
const GLOW_WIPE: [number, number][] = [
  [0, -37.5], [1, -19.9], [2, -1.7], [3, 17.3], [4, 36.5], [5, 56.7], [6, 77.0],
  [7, 98.7], [8, 119.2], [9, 140.2], [10, 164.0], [11, 193.2], [19, 426.8],
] // the glow's own, softer wipe
const GAIN = [
  0.8343, 0.8149, 0.7923, 0.7652, 0.7361, 0.7004, 0.6716, 0.6307, 0.5983, 0.564, 0.5305, 0.4955, 0.4577, 0.4242,
  0.3907, 0.3483, 0.3063, 0.2668, 0.2299, 0.1971, 0.1634, 0.1398, 0.1158, 0.094, 0.0748, 0.0603, 0.0463, 0.0331,
  0.0203, 0.0134, 0,
] // glow strength from its peak (frame 10) to gone (frame 40)
const LOOK = {
  wipeSigma: 13.6, glowSigma: 41.8,
  s1: 2.6545, k1: 2.5227, s2: 14.4021, k2: 1.7695, sr: 1.7546, kr: 1.6799, L: 0.5, tau: 0.0821,
  light: [-33.3, 102.8], // light centre, relative to the centre of the ink
  ramp: { center: [118.5, 122.5], sy: 2.15, r0: 20, r1: 760, inner: 0.81, outer: 0.11 },
  pad: [420, 150], // glow working area around the ink
  streak: { freq: 95, amt: 0.3 },
}
const FPS = 30
const LAST_FRAME = 40
const REF_INK = 100 // ink height (px) of the measured cap line; taller ink (several lines) stretches the wipes
const GLOW_BUDGET = 1920 * 1080 // the soft passes run at about this many pixels and are scaled up

// ---------------------------------------------------------------------------- shaders
const VS = `#version 300 es
in vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }`

const COMMON = `#version 300 es
precision highp float;
precision highp sampler2D;
float erf_(float x){ float s = sign(x); x = abs(x); float t = 1.0/(1.0+0.3275911*x);
  float y = 1.0-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*exp(-x*x);
  return s*y; }
float Phi(float z){ return 0.5*(1.0+erf_(z*0.70710678)); }
`

// glow source: matte x soft wipe, in box space (FBO rows == image rows, top-down)
const FS_SRC = `${COMMON}
uniform sampler2D u_matte; uniform vec2 u_canvas; uniform vec2 u_origin; uniform float u_yg; uniform float u_sg; uniform float u_g;
out vec4 o;
void main(){ vec2 p = u_origin + gl_FragCoord.xy/u_g;
  o = vec4(texture(u_matte, p/u_canvas).r * Phi((u_yg - p.y)/u_sg), 0.0, 0.0, 1.0); }`

const FS_BLUR = `${COMMON}
uniform sampler2D u_tex; uniform vec2 u_texel; uniform vec2 u_dir; uniform float u_sigma;
out vec4 o;
void main(){ vec2 uv = gl_FragCoord.xy*u_texel; int R = int(ceil(3.0*u_sigma)); float acc = 0.0, ws = 0.0;
  float inv = 1.0/(2.0*u_sigma*u_sigma);
  for (int i = -R; i <= R; i++){ float fi = float(i); float w = exp(-fi*fi*inv);
    acc += w*texture(u_tex, uv + u_dir*u_texel*fi).r; ws += w; }
  o = vec4(acc/ws, 0.0, 0.0, 1.0); }`

const FS_DOWN = `${COMMON}
uniform sampler2D u_tex; uniform vec2 u_srcTexel;
out vec4 o;
void main(){ o = vec4(texture(u_tex, gl_FragCoord.xy*2.0*u_srcTexel).r, 0.0, 0.0, 1.0); }`

// god rays: gather toward the light centre with an exponential falloff
const FS_ZOOM = `${COMMON}
uniform sampler2D u_tex; uniform vec2 u_origin; uniform vec2 u_size; uniform float u_scale;
uniform vec2 u_P; uniform float u_L; uniform float u_tau; uniform float u_norm;
out vec4 o;
const int NS = 128;
void main(){ vec2 X = u_origin + gl_FragCoord.xy*u_scale; float acc = 0.0;
  for (int i = 0; i < NS; i++){ float s = (float(i)+0.5)/float(NS); float w = exp(-s/u_tau);
    if (w < 1e-4) break;
    vec2 uv = (u_P + (X-u_P)*(1.0-u_L*s) - u_origin)/u_size;
    if (uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0) acc += w*texture(u_tex, uv).r; }
  o = vec4(acc*u_norm, 0.0, 0.0, 1.0); }`

// glow composite: the light's colour at its strength, premultiplied
const FS_GLOW = `${COMMON}
uniform sampler2D u_core; uniform sampler2D u_mid; uniform sampler2D u_rays;
uniform vec2 u_origin; uniform vec2 u_size; uniform vec3 u_k; uniform float u_gain; uniform float u_H;
uniform vec2 u_P; uniform vec2 u_streak; uniform vec4 u_ramp; uniform vec3 u_ramp2;
uniform vec3 u_cOuter; uniform vec3 u_cInner;
out vec4 o;
float h1(float n){ return fract(sin(n*127.1)*43758.5453123); }
float vn(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(h1(i), h1(i+1.0), f); }
float streak(vec2 d){ float t = (atan(d.y, d.x)+3.14159265)*u_streak.x;
  float n = 0.55*vn(t+3.1) + 0.30*vn(t*2.13+16.3) + 0.15*vn(t*4.7+44.1);
  return max(0.0, 1.0 + u_streak.y*(n-0.5)*2.0); }
void main(){ vec2 p = vec2(gl_FragCoord.x, u_H - gl_FragCoord.y); vec2 uv = (p-u_origin)/u_size;
  float A = u_k.x*texture(u_core, uv).r + u_k.y*texture(u_mid, uv).r + u_k.z*texture(u_rays, uv).r*streak(p-u_P);
  float F = tanh(u_gain*A);
  vec2 d = (p-u_ramp.xy)*vec2(1.0, u_ramp.z);
  float u = mix(u_ramp2.y, u_ramp2.z, smoothstep(u_ramp.w, u_ramp2.x, length(d)));
  vec3 c = mix(u_cOuter, u_cInner, u);
  o = vec4(c*F, F); }`

// the text, revealed by the feathered wipe
const FS_ART = `${COMMON}
uniform sampler2D u_matte; uniform vec2 u_canvas; uniform float u_yt; uniform float u_st; uniform float u_H;
uniform vec3 u_cText;
out vec4 o;
void main(){ vec2 p = vec2(gl_FragCoord.x, u_H - gl_FragCoord.y);
  float a = texture(u_matte, p/u_canvas).r*Phi((u_yt - p.y)/u_st);
  o = vec4(u_cText*a, a); }`

// ---------------------------------------------------------------------------- helpers
type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }
type Run = { text: string; x: number; baseline: number } // one line of text, in canvas pixels
type Colour = [number, number, number]
type Colours = { text: Colour; outer: Colour; inner: Colour }

/**
 * A colour as 0–1 channels, from a computed colour or from the space
 * separated channels the theme keeps in its custom properties ("42 240 210").
 */
export function channels(value: string, fallback: Colour): Colour {
  const parts = value.match(/[\d.]+/g)
  if (!parts || parts.length < 3) return fallback
  return [+parts[0] / 255, +parts[1] / 255, +parts[2] / 255]
}

function keys(table: [number, number][], x: number) {
  if (x <= table[0][0]) return table[0][1]
  for (let i = 1; i < table.length; i++) {
    if (x <= table[i][0]) {
      const [x0, y0] = table[i - 1]
      const [x1, y1] = table[i]
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return table[table.length - 1][1]
}

function gainAt(k: number) {
  const x = k - 10
  if (x <= 0) return GAIN[0]
  const i = Math.floor(x)
  if (i >= GAIN.length - 1) return 0
  return GAIN[i] + (GAIN[i + 1] - GAIN[i]) * (x - i)
}

/** Reads an element's text as the browser laid it out: one run per line, placed relative to `wrap`. */
function mirrorText(el: HTMLElement, wrap: HTMLElement, scale: number) {
  const cs = getComputedStyle(el)
  const origin = wrap.getBoundingClientRect()
  const words: { text: string; rect: DOMRect }[] = []
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const m of (node.nodeValue ?? '').matchAll(/\S+/g)) {
      range.setStart(node, m.index ?? 0)
      range.setEnd(node, (m.index ?? 0) + m[0].length)
      const rect = range.getClientRects()[0]
      if (rect) words.push({ text: m[0], rect })
    }
  }
  // A zero-size inline box at the start of the text sits on the first line's baseline.
  const probe = document.createElement('span')
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'
  el.prepend(probe)
  const firstBaseline = probe.getBoundingClientRect().top
  probe.remove()

  const lines: { top: number; words: typeof words }[] = []
  for (const word of words) {
    const line = lines.find((l) => Math.abs(l.top - word.rect.top) < word.rect.height / 2)
    if (line) line.words.push(word)
    else lines.push({ top: word.rect.top, words: [word] })
  }
  const runs: Run[] = lines.map((line) => ({
    text: line.words.map((w) => w.text).join(' '),
    x: (Math.min(...line.words.map((w) => w.rect.left)) - origin.left) * scale,
    baseline: (firstBaseline + (line.top - lines[0].top) - origin.top) * scale,
  }))
  return {
    runs,
    family: cs.fontFamily,
    fontSize: parseFloat(cs.fontSize) * scale,
    letterSpacing: (parseFloat(cs.letterSpacing) || 0) * scale,
    weight: weightOf(cs),
    fontStyle: cs.fontStyle,
  }
}

/**
 * The weight the text is drawn at. The titles (.ui-title-*) set it on the
 * variable font's axis, which a canvas cannot read, so that wins.
 */
function weightOf(cs: CSSStyleDeclaration): string {
  return /["']wght["']\s+([\d.]+)/.exec(cs.fontVariationSettings)?.[1] ?? cs.fontWeight
}

// ---------------------------------------------------------------------------- renderer
function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true })
  if (!context) return null
  const gl: WebGL2RenderingContext = context
  const floatOK = !!gl.getExtension('EXT_color_buffer_float')

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error')
    return s
  }
  const program = (fs: string): Program => {
    const p = gl.createProgram()!
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VS))
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs))
    gl.bindAttribLocation(p, 0, 'a_pos')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link error')
    const u: Program['u'] = {}
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i)!
      u[info.name] = gl.getUniformLocation(p, info.name)
    }
    return { p, u }
  }
  const P = {
    src: program(FS_SRC), blur: program(FS_BLUR), down: program(FS_DOWN),
    zoom: program(FS_ZOOM), glow: program(FS_GLOW), art: program(FS_ART),
  }

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

  const params = () => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  const target = (w: number, h: number): Target => {
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    if (floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.HALF_FLOAT, null)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, null)
    params()
    const fbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return { tex, fbo, w, h }
  }
  const free = (t: Target) => {
    gl.deleteTexture(t.tex)
    gl.deleteFramebuffer(t.fbo)
  }
  const bind = (unit: number, tex: WebGLTexture, loc: WebGLUniformLocation | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.uniform1i(loc, unit)
  }
  const into = (t: Target) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo)
    gl.viewport(0, 0, t.w, t.h)
    gl.disable(gl.BLEND)
  }
  const blur = (src: Target, tmp: Target, dst: Target, sigma: number) => {
    const { p, u } = P.blur
    gl.useProgram(p)
    gl.uniform2f(u.u_texel, 1 / src.w, 1 / src.h)
    gl.uniform1f(u.u_sigma, Math.max(sigma, 0.3))
    into(tmp); bind(0, src.tex, u.u_tex); gl.uniform2f(u.u_dir, 1, 0); draw()
    into(dst); bind(0, tmp.tex, u.u_tex); gl.uniform2f(u.u_dir, 0, 1); draw()
  }

  // per-layout state
  let W = 0, H = 0, S = 1
  let matte: WebGLTexture | null = null
  let ink = [0, 0, 0, 0]
  let box = [0, 0, 4, 4]
  let span = 1 // how much taller the ink is than the measured cap line; stretches both wipes to cover it
  let T: Record<string, Target> = {}
  let colours: Colours = { text: [1, 1, 1], outer: [1, 0.56, 0], inner: [1, 0, 1] }
  const rayNorm = 1 / Array.from({ length: 128 }, (_, i) => Math.exp(-((i + 0.5) / 128) / LOOK.tau)).reduce((a, b) => a + b, 0)

  function layout(opts: {
    width: number; height: number; runs: Run[]; font: string; fontSize: number; weight: string; fontStyle: string
    letterSpacing: number; colours: Colours; glowScale: number
  }) {
    W = opts.width; H = opts.height; colours = opts.colours
    const G = Math.min(1, opts.glowScale)
    S = opts.fontSize / REF
    canvas.width = W; canvas.height = H

    // Rasterise the text (white on black) at canvas resolution.
    const c = document.createElement('canvas')
    c.width = W; c.height = H
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.fillStyle = 'black'; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'white'
    ctx.font = `${opts.fontStyle} ${opts.weight} ${opts.fontSize}px ${opts.font}`
    ctx.letterSpacing = `${opts.letterSpacing}px`
    ctx.textBaseline = 'alphabetic'
    ink = [Infinity, Infinity, -Infinity, -Infinity]
    for (const run of opts.runs) {
      const m = ctx.measureText(run.text)
      ctx.fillText(run.text, run.x, run.baseline)
      ink = [
        Math.min(ink[0], run.x), Math.min(ink[1], run.baseline - m.actualBoundingBoxAscent),
        Math.max(ink[2], run.x + m.width - opts.letterSpacing), Math.max(ink[3], run.baseline + m.actualBoundingBoxDescent),
      ]
    }
    if (ink[0] === Infinity) ink = [0, 0, 0, 0]
    span = Math.max(1, (ink[3] - ink[1]) / (REF_INK * S))

    if (matte) gl.deleteTexture(matte)
    matte = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, matte)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c)
    params()
    gl.generateMipmap(gl.TEXTURE_2D) // clean downsampled reads for the reduced-resolution glow
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)

    // the glow's working area
    const up4 = (n: number) => Math.ceil(n / 4) * 4
    const x0 = Math.max(0, Math.floor(ink[0] - LOOK.pad[0] * S)), y0 = Math.max(0, Math.floor(ink[1] - LOOK.pad[1] * S))
    const x1 = Math.min(W, Math.ceil(ink[2] + LOOK.pad[0] * S)), y1 = Math.min(H, Math.ceil(ink[3] + LOOK.pad[1] * S))
    box = [x0, y0, up4(Math.max(4, x1 - x0)), up4(Math.max(4, y1 - y0))]
    Object.values(T).forEach(free)
    const bw = up4(Math.max(4, Math.round(box[2] * G))), bh = up4(Math.max(4, Math.round(box[3] * G)))
    T = {
      src: target(bw, bh), tmp: target(bw, bh), core: target(bw, bh),
      h0: target(bw / 2, bh / 2), h1: target(bw / 2, bh / 2), mid: target(bw / 2, bh / 2),
      raySrc: target(bw / 2, bh / 2), rays: target(bw / 2, bh / 2),
    }
  }

  function renderGlow(yg: number, gain: number) {
    const [ox, oy, bw, bh] = box
    const cx = (ink[0] + ink[2]) / 2, cy = (ink[1] + ink[3]) / 2
    const Px = cx + LOOK.light[0] * S, Py = cy + LOOK.light[1] * S
    let { p, u } = P.src
    gl.useProgram(p); into(T.src); bind(0, matte!, u.u_matte)
    gl.uniform2f(u.u_canvas, W, H); gl.uniform2f(u.u_origin, ox, oy)
    gl.uniform1f(u.u_yg, yg); gl.uniform1f(u.u_sg, LOOK.glowSigma * S); gl.uniform1f(u.u_g, T.src.w / bw); draw()
    const g = T.src.w / bw // blur radii are in glow-target pixels
    blur(T.src, T.tmp, T.core, LOOK.s1 * S * g)
    ;({ p, u } = P.down)
    gl.useProgram(p); into(T.h0); bind(0, T.src.tex, u.u_tex); gl.uniform2f(u.u_srcTexel, 1 / T.src.w, 1 / T.src.h); draw()
    blur(T.h0, T.h1, T.mid, (LOOK.s2 * S * g) / 2)
    blur(T.h0, T.h1, T.raySrc, (LOOK.sr * S * g) / 2)
    ;({ p, u } = P.zoom)
    gl.useProgram(p); into(T.rays); bind(0, T.raySrc.tex, u.u_tex)
    gl.uniform2f(u.u_origin, ox, oy); gl.uniform2f(u.u_size, bw, bh); gl.uniform1f(u.u_scale, 2 / g)
    gl.uniform2f(u.u_P, Px, Py); gl.uniform1f(u.u_L, LOOK.L); gl.uniform1f(u.u_tau, LOOK.tau); gl.uniform1f(u.u_norm, rayNorm); draw()
    // Composite onto the canvas, within the working area.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(ox, H - (oy + bh), bw, bh)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    ;({ p, u } = P.glow)
    gl.useProgram(p)
    bind(0, T.core.tex, u.u_core); bind(1, T.mid.tex, u.u_mid); bind(2, T.rays.tex, u.u_rays)
    gl.uniform2f(u.u_origin, ox, oy); gl.uniform2f(u.u_size, bw, bh); gl.uniform1f(u.u_H, H)
    gl.uniform3f(u.u_k, LOOK.k1, LOOK.k2, LOOK.kr); gl.uniform1f(u.u_gain, gain)
    gl.uniform2f(u.u_P, Px, Py); gl.uniform2f(u.u_streak, LOOK.streak.freq, LOOK.streak.amt)
    const r = LOOK.ramp
    gl.uniform4f(u.u_ramp, cx + r.center[0] * S, cy + r.center[1] * S, r.sy, r.r0 * S)
    gl.uniform3f(u.u_ramp2, r.r1 * S, r.inner, r.outer)
    gl.uniform3fv(u.u_cOuter, colours.outer); gl.uniform3fv(u.u_cInner, colours.inner)
    draw()
  }

  function renderArt(yt: number) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, W, H)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const { p, u } = P.art
    gl.useProgram(p); bind(0, matte!, u.u_matte)
    gl.uniform2f(u.u_canvas, W, H); gl.uniform1f(u.u_yt, yt); gl.uniform1f(u.u_st, LOOK.wipeSigma * S)
    gl.uniform1f(u.u_H, H)
    gl.uniform3fv(u.u_cText, colours.text)
    draw()
  }

  /** Draws frame k (frames since the text first appears; negative: nothing yet), its light `strength` strong. */
  function frame(k: number, strength: number) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, W, H)
    gl.disable(gl.BLEND)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (!matte || k < 0) return
    const top = ink[1]
    const gain = gainAt(k) * strength
    if (gain > 0.0005) renderGlow(top + keys(GLOW_WIPE, k) * S * span, gain)
    renderArt(top + keys(WIPE, k) * S * span)
  }

  function dispose() {
    Object.values(T).forEach(free)
    if (matte) gl.deleteTexture(matte)
    Object.values(P).forEach(({ p }) => gl.deleteProgram(p))
    gl.deleteBuffer(quad)
  }

  /** Browsers cap live WebGL contexts; give this one back straight away rather than waiting for the collector. */
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext()

  const maxSize = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number)
  return { layout, frame, dispose, release, maxSize }
}

// ---------------------------------------------------------------------------- the reveal
let supported: boolean | null = null

/**
 * Whether this device can draw the sweep: WebGL 2 on its graphics chip. With
 * no WebGL 2, or only a software stand-in that would stutter, the text is
 * shown plainly instead. Asked once, then remembered.
 */
export function canRevealText(): boolean {
  if (supported !== null) return supported
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    supported = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    supported = false
  }
  return supported
}

export interface RaysOptions {
  /** The element the canvas fills, laid over `target` with room around it for the light. */
  wrap: HTMLElement
  canvas: HTMLCanvasElement
  /** The text to reveal; keep it hidden until `onDone`. */
  target: HTMLElement
  /** The glow's colours, near the light centre and further out. */
  inner: Colour
  outer: Colour
  /** How bright the light gets, from 0 to 1 (1 as measured). */
  strength?: number
  /** Seconds before the reveal starts. */
  delay?: number
  /** Called once the reveal has finished, or straight away when it cannot run. */
  onDone: () => void
}

/** Plays the reveal over `target` and returns a function that stops it and frees the canvas. */
export function revealText(options: RaysOptions): () => void {
  const { wrap, canvas, target, strength = 1, delay = 0.25, onDone } = options
  let renderer: ReturnType<typeof createRenderer> = null
  try {
    renderer = createRenderer(canvas)
  } catch {
    // no usable WebGL: treated as unsupported below
  }
  if (!renderer) {
    onDone()
    return () => {}
  }
  const r = renderer
  const colours: Colours = {
    text: channels(getComputedStyle(target).color, [0.5, 0.5, 0.5]),
    outer: options.outer,
    inner: options.inner,
  }
  let raf = 0
  let last = 0
  let k = -delay * FPS
  let drawn = NaN
  let cancelled = false
  let done = false

  // Drawn at the true pixel density (device pixels times pinch zoom), limited
  // only by the GPU's largest texture; the soft passes keep to a fixed budget.
  let scale = 0
  const pixelScale = () => {
    const pinch = window.visualViewport?.scale ?? 1
    const cw = Math.max(1, wrap.clientWidth), ch = Math.max(1, wrap.clientHeight)
    const s = (window.devicePixelRatio || 1) * Math.max(1, pinch)
    return Math.max(0.5, Math.min(s, r.maxSize / Math.max(cw, ch)))
  }
  const relayout = () => {
    scale = pixelScale()
    const w = Math.max(1, Math.round(wrap.clientWidth * scale)), h = Math.max(1, Math.round(wrap.clientHeight * scale))
    const m = mirrorText(target, wrap, scale)
    r.layout({
      width: w, height: h, runs: m.runs, font: m.family, fontSize: m.fontSize, weight: m.weight, fontStyle: m.fontStyle,
      letterSpacing: m.letterSpacing, colours, glowScale: Math.min(1, Math.sqrt(GLOW_BUDGET / (w * h))),
    })
  }
  const tick = (now: number) => {
    if (cancelled) return
    const step = last ? ((now - last) / 1000) * FPS : 0
    last = now
    k += step
    if (k !== drawn) r.frame(Math.min(k, LAST_FRAME), strength)
    drawn = k
    if (k < LAST_FRAME) raf = requestAnimationFrame(tick)
    else {
      done = true
      onDone()
    }
  }

  // A graphics chip that drops the canvas mid-reveal (a driver reset, say)
  // ends it there, with the text shown.
  const onLost = () => {
    if (cancelled || done) return
    cancelled = true
    cancelAnimationFrame(raf)
    done = true
    onDone()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  // On resize the text is rasterised again; a finished reveal is redrawn at its last frame.
  const refresh = () => {
    relayout()
    if (done) r.frame(LAST_FRAME, strength)
    else drawn = NaN
  }
  const ro = new ResizeObserver(refresh)

  // The font has to be loaded before the text is rasterised.
  const face = getComputedStyle(target)
  const family = face.fontFamily.split(',')[0].trim()
  document.fonts
    .load(`${weightOf(face)} 100px ${family}`)
    .catch(() => undefined)
    .then(() => {
      if (cancelled) return
      relayout()
      ro.observe(wrap)
      ro.observe(target) // its line breaks can change without the canvas resizing
      raf = requestAnimationFrame(tick)
    })

  return () => {
    cancelled = true
    cancelAnimationFrame(raf)
    ro.disconnect()
    canvas.removeEventListener('webglcontextlost', onLost)
    r.dispose()
    r.release()
  }
}
