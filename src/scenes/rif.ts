import { blend, clamp, hash, mix, noise, smooth } from '@/lib/math'
import { ink, type Oklch, type Scene } from '@/lib/stage'
import type { Theme } from '@/lib/theme'
import { FIRST, HAZES, LIGHTS, RELIEF } from '@/scenes/relief'

const ROWS = RELIEF.length
const COLS = RELIEF[0].length
/** Row where the lowest sky meets the slopes. */
const HORIZON = 30
/** Narrow screens still show both peaks. */
const MIN_COLS = 250

const LOOK: Record<
  Theme,
  {
    sky: [Oklch, Oklch, Oklch]
    shade: Oklch
    lit: Oklch
    haze: Oklch
    glow: Oklch
  }
> = {
  dark: {
    sky: [
      [0.2, 0.05, 275],
      [0.36, 0.1, 310],
      [0.68, 0.13, 400],
    ],
    shade: [0.25, 0.07, 282],
    lit: [0.72, 0.12, 402],
    haze: [0.52, 0.11, 325],
    glow: [0.88, 0.12, 430],
  },
  light: {
    sky: [
      [0.88, 0.05, 245],
      [0.93, 0.035, 300],
      [0.95, 0.05, 415],
    ],
    shade: [0.6, 0.08, 275],
    lit: [0.9, 0.07, 415],
    haze: [0.85, 0.05, 290],
    glow: [0.95, 0.09, 445],
  },
}

/**
 * The two peaks of the Rif above Chefchaouen, at dusk. Clouds shade them as they
 * pass, and the pointer lights them.
 */
export const rif: Scene = {
  rows: ROWS,
  maxCols: COLS,
  create(stage) {
    const stride = Math.max(1, MIN_COLS / stage.cols)
    let pointer = { x: 0, y: 0 }
    let hovered = false
    let near = 0

    const sky = (x: number, y: number, now: number) => {
      const { sky } = LOOK[stage.theme]
      const [high, middle, low] = sky
      const depth = y / HORIZON
      const color =
        depth < 0.55
          ? blend(high, middle, depth / 0.55)
          : blend(middle, low, clamp((depth - 0.55) / 0.45))
      const seed = hash(x, y)
      const tint = ink(color, 0.4)
      if (stage.theme === 'dark' && seed > 0.985 && depth < 0.75) {
        const pulse = 0.6 + 0.4 * Math.sin(now / 900 + seed * 9000)
        const star = blend(color, [0.95, 0.03, 90], pulse * (1 - depth))
        stage.put(x, y, seed > 0.995 ? '+' : '·', ink(star), tint)
      } else stage.put(x, y, seed > 0.5 ? ':' : '·', ink(color), tint)
    }

    return {
      draw(now) {
        const { shade, lit, haze, glow } = LOOK[stage.theme]
        const clock = stage.still ? 0 : now
        const since = stage.still ? Infinity : now - stage.born
        near = mix(near, hovered ? 1 : 0, 0.12)
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < stage.cols; x++) {
            const at = Math.round((x - stage.cols / 2) * stride + COLS / 2)
            const code =
              RELIEF[y].charCodeAt(clamp(at / COLS) * (COLS - 1)) - FIRST
            if (code < 0) {
              sky(x, y, clock)
              continue
            }
            const far = Math.floor(code / LIGHTS) / (HAZES - 1)
            const cloud = smooth(
              noise(at / 46 - clock / 9000, y / 15 + far * 9) * 2.4 - 0.7,
            )
            const dawn = smooth(since / 1300 - (x / stage.cols) * 0.7)
            const sun = ((code % LIGHTS) / (LIGHTS - 1)) * dawn
            const spot =
              near *
              Math.exp(
                -((x - pointer.x) ** 2 / 500 + (y - pointer.y) ** 2 / 90),
              )
            const light = sun * mix(0.5 + 0.5 * cloud, 1.15, spot)
            const color = blend(
              blend(blend(shade, lit, light), glow, spot * sun * 0.8),
              haze,
              far * 0.72,
            )
            const glyph = '@%#xo*+:.'[
              Math.floor(clamp(light * 0.8 + far * 0.2) * 6 + hash(x, y) * 2.9)
            ]
            stage.put(x, y, glyph, ink(color), ink(color, 0.45))
          }
        }
      },
      move(x, y) {
        pointer = { x, y }
        hovered = true
      },
      leave() {
        hovered = false
      },
    }
  },
}
