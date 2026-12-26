import { illustrator } from '@/lib/illustrate'
import { clamp, hash, mix, smooth } from '@/lib/math'
import type { Scene } from '@/lib/stage'
import type { Theme } from '@/lib/theme'

type Ctx = CanvasRenderingContext2D
type Point = [x: number, y: number]

/** Shadow to light, for the hide and for horn and claw. */
const TONES: Record<Theme, { hide: string[]; bone: string[] }> = {
  dark: {
    hide: [
      'oklch(0.2 0.05 283)',
      'oklch(0.37 0.13 285)',
      'oklch(0.56 0.17 288)',
      'oklch(0.8 0.11 293)',
    ],
    bone: ['oklch(0.42 0.03 50)', 'oklch(0.76 0.04 75)', 'oklch(0.97 0.02 90)'],
  },
  light: {
    hide: [
      'oklch(0.3 0.11 283)',
      'oklch(0.5 0.15 285)',
      'oklch(0.69 0.13 288)',
      'oklch(0.9 0.05 292)',
    ],
    bone: ['oklch(0.55 0.05 60)', 'oklch(0.76 0.07 75)', 'oklch(0.9 0.04 88)'],
  },
}
const EMBER = [
  'oklch(0.96 0.13 100)',
  'oklch(0.82 0.18 70)',
  'oklch(0.6 0.19 40)',
]

const WIDTH = 1000
const HEIGHT = 658
/** Room above the wings for a full breath. */
const TOP = 30
/** The right eye, in picture units; the left one mirrors it. */
const INNER: Point = [573, 481]
const OUTER: Point = [651, 440]
const UPPER: Point = [609, 447]
const LOWER: Point = [653, 492]
const NOSTRIL: Point = [549, 536]

const INHALE = 2600
const BREATH = 7200
/** How often a sleeping lid cracks open, on its own. */
const DREAM = 15000

/** Full lungs are 1. In quickly, a rest, out slowly. */
function lungs(now: number) {
  const at = ((now % BREATH) + BREATH) % BREATH
  return at < INHALE
    ? smooth(at / INHALE)
    : 1 - smooth((at - INHALE - 500) / (BREATH - INHALE - 1300))
}

function ramp(colors: string[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1
  const ctx = canvas.getContext('2d')!
  const shades = ctx.createLinearGradient(0, 0, 256, 0)
  colors.forEach((color, i) =>
    shades.addColorStop(i / (colors.length - 1), color),
  )
  ctx.fillStyle = shades
  ctx.fillRect(0, 0, 256, 1)
  return new Uint32Array(ctx.getImageData(0, 0, 256, 1).data.buffer)
}

/**
 * rêve's dragon, asleep across the end of the page. Come near and the closest
 * eye opens, slowly, and follows you. Press and it opens both.
 */
export const dragon = (picture: HTMLImageElement): Scene => ({
  rows: 76,
  fps: 24,
  create(stage) {
    const illustrate = illustrator(stage, WIDTH, HEIGHT)
    const w = stage.cols * 3
    const h = stage.rows * 5
    const board = document.createElement('canvas')
    board.width = w
    board.height = h
    const brush = board.getContext('2d', { willReadFrequently: true })!
    const top = Math.round((TOP / HEIGHT) * h)
    brush.drawImage(picture, 0, top, w, h - top)
    const source = brush.getImageData(0, 0, w, h).data
    const frame = brush.createImageData(w, h)
    const pixels = new Uint32Array(frame.data.buffer)
    const skin = new Uint32Array(w * h)
    /** How far each pixel follows the lungs, and how far the head. */
    const chest = new Float32Array(w * h)
    const skull = new Float32Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w - 0.5
        const v = y / h
        const face = Math.exp(-((u / 0.2) ** 4) - ((v - 0.72) / 0.3) ** 4)
        chest[y * w + x] = (1 - v) * (1 - face)
        skull[y * w + x] = face * (1 - v * 0.75)
      }
    }

    const FACE =
      Math.round((INNER[1] / HEIGHT) * h) * w +
      Math.round((INNER[0] / WIDTH) * w)

    let theme = ''
    const dye = () => {
      theme = stage.theme
      const hide = ramp(TONES[stage.theme].hide)
      const bone = ramp(TONES[stage.theme].bone)
      for (let i = 0; i < skin.length; i++) {
        const [r, g, b, a] = source.subarray(i * 4, i * 4 + 4)
        const top = Math.max(r, g, b)
        const pale =
          r >= b && top > 60 && (top - Math.min(r, g, b)) / top < 0.38
        const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255
        const shade = pale
          ? bone[Math.round(clamp(luma * 1.15) * 255)]
          : hide[Math.round(clamp(luma * 2.1) ** 0.85 * 255)]
        skin[i] = (shade & 0xffffff) | (a << 24)
      }
    }

    const eye = (ctx: Ctx, side: number, open: number, gaze: Point) => {
      if (open < 0.03) return
      const flip = ([x, y]: Point): Point => [side > 0 ? x : WIDTH - x, y]
      const lid: Point = [
        mix(LOWER[0], UPPER[0], open),
        mix(LOWER[1], UPPER[1], open),
      ]
      const cx = (INNER[0] + OUTER[0]) / 2 + 4
      const cy = (INNER[1] + OUTER[1]) / 2 + 8
      const [ex, ey] = flip([cx, cy])

      const light = ctx.createRadialGradient(ex, ey, 10, ex, ey, 96)
      light.addColorStop(0, `oklch(0.75 0.19 55 / ${0.4 * open})`)
      light.addColorStop(1, 'oklch(0.75 0.19 55 / 0)')
      ctx.globalCompositeOperation = 'source-atop'
      ctx.fillStyle = light
      ctx.fillRect(ex - 96, ey - 96, 192, 192)
      ctx.globalCompositeOperation = 'source-over'

      const shape = new Path2D()
      shape.moveTo(...flip(INNER))
      shape.quadraticCurveTo(...flip(lid), ...flip(OUTER))
      shape.quadraticCurveTo(...flip(LOWER), ...flip(INNER))
      ctx.save()
      ctx.strokeStyle = 'oklch(0.14 0.04 283)'
      ctx.lineWidth = 4 + 5 * open
      ctx.stroke(shape)
      ctx.clip(shape)
      const iris = ctx.createRadialGradient(ex, ey, 4, ex, ey, 52)
      EMBER.forEach((color, i) => iris.addColorStop(i / 2, color))
      ctx.fillStyle = iris
      ctx.fillRect(ex - 80, ey - 60, 160, 120)
      ctx.fillStyle = 'oklch(0.12 0.03 40)'
      ctx.beginPath()
      ctx.ellipse(
        ex + gaze[0] * 17,
        ey + gaze[1] * 5,
        mix(15, 6, smooth(open * 1.6 - 0.6)),
        34,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()
      ctx.restore()
    }

    /** The fire inside shows in the nostrils as it breathes out. */
    const embers = (ctx: Ctx, heat: number) => {
      for (const x of [NOSTRIL[0], WIDTH - NOSTRIL[0]]) {
        const glow = ctx.createRadialGradient(
          x,
          NOSTRIL[1],
          0,
          x,
          NOSTRIL[1],
          22,
        )
        glow.addColorStop(0, `oklch(0.8 0.19 55 / ${heat})`)
        glow.addColorStop(1, 'oklch(0.7 0.2 40 / 0)')
        ctx.fillStyle = glow
        ctx.fillRect(x - 22, NOSTRIL[1] - 22, 44, 44)
      }
    }

    let last = 0
    let near = false
    let left = -Infinity
    let stir = 0
    let side = 1
    let pressed = -Infinity
    let gaze: Point = [0, 0]
    let target: Point = [0, 0]

    return {
      draw(now) {
        if (theme !== stage.theme) dye()
        const since = Math.min(100, now - last)
        last = now
        const hit = (now - pressed) / 2800
        const anger = stage.still ? 0 : smooth(hit * 9) * smooth((1 - hit) * 2)
        const watching =
          !stage.still && (near || now - left < 1500 || anger > 0)
        stir = clamp(stir + (watching ? since / 1500 : -since / 1500))
        const heavy =
          stir < 0.25
            ? 0.22 * smooth(stir / 0.25)
            : mix(0.22, 1, smooth((stir - 0.45) / 0.55))
        const doze = (now % DREAM) / 900
        const dream =
          stage.still || doze > 1 ? 0 : 0.2 * Math.sin(doze * Math.PI)
        const open = Math.max(heavy, dream)
        const both = smooth(anger * 4) * heavy
        gaze = [mix(gaze[0], target[0], 0.14), mix(gaze[1], target[1], 0.14)]

        const air = stage.still ? 0 : lungs(now) + anger * 0.5
        const nod = stage.still ? 0 : lungs(now - 420)
        const lift = air * 0.03 * h
        const raise = (nod * 0.012 + heavy * 0.018) * h
        const shake = anger > 0.55 ? Math.sin(now / 21) * 1.6 : 0
        const spread = air * 0.008
        pixels.fill(0)
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x
            const sy = Math.round(y + lift * chest[i] + raise * skull[i])
            const sx = Math.round(
              x - (x - w / 2) * spread * chest[i] + shake * skull[i],
            )
            if (sy < h && sx >= 0 && sx < w) pixels[i] = skin[sy * w + sx]
          }
        }

        illustrate((ctx) => {
          ctx.putImageData(frame, 0, 0)
          ctx.save()
          ctx.translate(
            0,
            (-(lift * chest[FACE] + raise * skull[FACE]) / h) * HEIGHT,
          )
          eye(ctx, side, open, gaze)
          eye(ctx, -side, both, gaze)
          if (!stage.still)
            embers(
              ctx,
              Math.max(anger * 0.7, 0.55 * (lungs(now - 900) - lungs(now))),
            )
          ctx.restore()
        }, 0.58)

        const shown = (now - stage.born - 100) / 1200
        if (stage.still || shown >= 1) return
        for (let y = 0; y < stage.rows; y++)
          for (let x = 0; x < stage.cols; x++)
            if (hash(x, y) > shown) stage.put(x, y, ' ', 0, 0)
      },
      move(x, y) {
        near = true
        const u = x / stage.cols
        if (stir < 0.05) side = u < 0.5 ? -1 : 1
        const from = 0.5 + side * 0.117
        target = [
          clamp((u - from) * 1.3 + 0.5) * 2 - 1,
          clamp(y / stage.rows) * 2 - 1,
        ]
      },
      press() {
        pressed = performance.now()
      },
      leave() {
        near = false
        left = performance.now()
      },
    }
  },
})
