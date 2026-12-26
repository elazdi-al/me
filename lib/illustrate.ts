import { clamp, hash } from '@/lib/math'
import type { Stage } from '@/lib/stage'
import { rgb } from '@/lib/stage'

const SUB_X = 3
const SUB_Y = 5
const SAMPLES = SUB_X * SUB_Y
const RAMP = '.:+*ox%#@'

/**
 * Turns a drawing into characters. `paint` draws ordinary canvas shapes in
 * `width` by `height` units; each cell takes the mean color of what covers it,
 * and a denser glyph where the drawing is darker. `fill` is the opacity of the
 * tint behind the glyphs.
 */
export function illustrator(stage: Stage, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = stage.cols * SUB_X
  canvas.height = stage.rows * SUB_Y
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!

  return (paint: (ctx: CanvasRenderingContext2D) => void, fill = 0.16) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    paint(ctx)
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)

    for (let y = 0; y < stage.rows; y++) {
      for (let x = 0; x < stage.cols; x++) {
        let r = 0
        let g = 0
        let b = 0
        let a = 0
        let right = 0
        let down = 0
        for (let j = 0; j < SUB_Y; j++) {
          for (let i = 0; i < SUB_X; i++) {
            const at = ((y * SUB_Y + j) * canvas.width + x * SUB_X + i) * 4
            const alpha = data[at + 3] / 255
            r += data[at] * alpha
            g += data[at + 1] * alpha
            b += data[at + 2] * alpha
            a += alpha
            right += alpha * (i - 1)
            down += alpha * (j - 2)
          }
        }
        const cover = a / SAMPLES
        if (cover < 0.16) continue
        r /= a
        g /= a
        b /= a
        const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255
        const seed = hash(x, y)
        const weight = clamp(cover * (1.12 - luma * 0.95) + (seed - 0.5) * 0.3)
        const edge = cover < 0.62 && Math.hypot(right, down) > 2.2
        const glyph =
          edge && seed > 0.45
            ? outline(right, down)
            : RAMP[Math.floor(weight * 8.99)]
        stage.put(x, y, glyph, rgb(r, g, b), rgb(r, g, b, fill))
      }
    }
  }
}

/** The stroke that runs along an edge whose filled side is at (right, down). */
function outline(right: number, down: number) {
  const x = Math.abs(right)
  const y = Math.abs(down) * 0.6
  if (x > y * 2.2) return '|'
  if (y > x * 2.2) return down > 0 ? '_' : '-'
  return right * down > 0 ? '/' : '\\'
}
