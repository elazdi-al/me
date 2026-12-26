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

/** The picture is 1000 by 492. The rest is room above it for a full breath. */
const WIDTH = 1000
const HEIGHT = 516
const TOP = HEIGHT - 492

/** The eye: its corners, the line of the closed lid, and both lids when open. */
const INNER: Point = [685, 325]
const OUTER: Point = [770, 291]
const CLOSED: Point = [746, 321]
const UPPER: Point = [726, 278]
const LOWER: Point = [722, 341]
const EYE: Point = [727, 308]
const NOSTRIL: Point = [597, 357]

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

/** 1 at `middle`, easing to 0 at `reach` on either side. */
const swell = (at: number, middle: number, reach: number) =>
  smooth(1 - Math.abs(at - middle) / reach)

/**
 * rêve's dragon, curled up asleep at the end of the page. Come near and it
 * opens an eye, slowly, and follows you. Press and it blinks back, slowly.
 */
export const dragon = (picture: HTMLImageElement): Scene => ({
  rows: 66,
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

    /** How far a point follows the lungs, and how far the head. The tail lies
     * on the ground and follows neither. */
    const chest = (x: number, y: number) =>
      smooth(1 - y / 400) * swell(x, 420, 640)
    const skull = (x: number, y: number) =>
      swell(x, 730, 260) * swell(y, 250, 165)
    const chests = new Float32Array(w * h)
    const skulls = new Float32Array(w * h)
    for (let i = 0; i < chests.length; i++) {
      const x = ((i % w) / w) * WIDTH
      const y = (Math.floor(i / w) / h) * HEIGHT
      chests[i] = chest(x, y)
      skulls[i] = skull(x, y)
    }

    let theme = ''
    const dye = () => {
      theme = stage.theme
      const hide = ramp(TONES[stage.theme].hide)
      const bone = ramp(TONES[stage.theme].bone)
      for (let i = 0; i < skin.length; i++) {
        const [r, g, b, a] = source.subarray(i * 4, i * 4 + 4)
        const most = Math.max(r, g, b)
        const pale = r >= b && most > 60 && Math.min(r, g, b) / most > 0.62
        const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255
        const shade = pale
          ? bone[Math.round(clamp(luma * 1.15) * 255)]
          : hide[Math.round(clamp(luma * 2) ** 0.85 * 255)]
        skin[i] = (shade & 0xffffff) | (a << 24)
      }
    }

    const glow = (ctx: Ctx, [x, y]: Point, size: number, heat: number) => {
      const light = ctx.createRadialGradient(x, y, 0, x, y, size)
      light.addColorStop(0, `oklch(0.77 0.19 55 / ${heat})`)
      light.addColorStop(1, 'oklch(0.77 0.19 55 / 0)')
      ctx.fillStyle = light
      ctx.fillRect(x - size, y - size, size * 2, size * 2)
    }

    const eye = (ctx: Ctx, open: number, gaze: Point) => {
      const lid = (to: Point): Point => [
        mix(CLOSED[0], to[0], open),
        mix(CLOSED[1], to[1], open),
      ]
      const [x, y] = EYE
      glow(ctx, EYE, 90, 0.35 * open)

      const shape = new Path2D()
      shape.moveTo(...INNER)
      shape.quadraticCurveTo(...lid(UPPER), ...OUTER)
      shape.quadraticCurveTo(...lid(LOWER), ...INNER)
      ctx.save()
      ctx.strokeStyle = 'oklch(0.14 0.04 283)'
      ctx.lineWidth = 7
      ctx.stroke(shape)
      ctx.clip(shape)
      const iris = ctx.createRadialGradient(x, y, 4, x, y, 50)
      EMBER.forEach((color, i) => iris.addColorStop(i / 2, color))
      ctx.fillStyle = iris
      ctx.fillRect(x - 60, y - 50, 120, 100)
      ctx.fillStyle = 'oklch(0.12 0.03 40)'
      ctx.beginPath()
      ctx.ellipse(
        x + gaze[0] * 19,
        y + gaze[1] * 5,
        mix(14, 5.5, smooth(open * 1.6 - 0.6)),
        30,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()
      ctx.restore()
    }

    let last = 0
    let near = false
    let left = -Infinity
    let stir = 0
    let pressed = -Infinity
    let gaze: Point = [0, 0]
    let target: Point = [0, 0]

    /** 0 asleep, 1 awake: a crack, a pause, then the whole eye. */
    const lids = (now: number) => {
      const doze = (now % DREAM) / 900
      const dream = doze > 1 ? 0 : 0.2 * Math.sin(doze * Math.PI)
      const awake =
        stir < 0.25
          ? 0.22 * smooth(stir / 0.25)
          : mix(0.22, 1, smooth((stir - 0.45) / 0.55))
      const blink = swell(now, pressed + 550, 550)
      return Math.max(awake * (1 - blink), dream)
    }

    return {
      draw(now) {
        if (theme !== stage.theme) dye()
        const since = Math.min(100, now - last)
        last = now
        const watching = near || now - left < 1500
        stir = clamp(stir + (watching ? since : -since) / 1500)
        gaze = [mix(gaze[0], target[0], 0.14), mix(gaze[1], target[1], 0.14)]

        const open = stage.still ? 0 : lids(now)
        const air = stage.still ? 0 : lungs(now)
        const lift = air * 17
        const raise = stage.still ? 0 : lungs(now - 420) * 5 + stir * 7
        const spread = air * 0.008
        pixels.fill(0)
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x
            const rise = lift * chests[i] + raise * skulls[i]
            const sy = Math.round(y + (rise / HEIGHT) * h)
            const sx = Math.round(x - (x - w * 0.42) * spread * chests[i])
            if (sy < h && sx >= 0 && sx < w) pixels[i] = skin[sy * w + sx]
          }
        }

        illustrate((ctx) => {
          ctx.putImageData(frame, 0, 0)
          ctx.globalCompositeOperation = 'source-atop'
          ctx.translate(0, -lift * chest(...EYE) - raise * skull(...EYE))
          eye(ctx, open, gaze)
          // The fire inside shows in the nostril as it breathes out.
          if (!stage.still)
            glow(ctx, NOSTRIL, 24, clamp(0.6 * (lungs(now - 900) - air)))
          ctx.globalCompositeOperation = 'source-over'
        }, 0.58)

        const shown = (now - stage.born - 100) / 1200
        if (stage.still || shown >= 1) return
        for (let y = 0; y < stage.rows; y++)
          for (let x = 0; x < stage.cols; x++)
            if (hash(x, y) > shown) stage.put(x, y, ' ', 0, 0)
      },
      move(x, y) {
        near = true
        target = [
          clamp(((x / stage.cols) * WIDTH - EYE[0]) / 700 + 0.5) * 2 - 1,
          clamp(y / stage.rows) * 2 - 1,
        ]
      },
      press() {
        if (stir === 1) pressed = performance.now()
      },
      leave() {
        near = false
        left = performance.now()
      },
    }
  },
})
