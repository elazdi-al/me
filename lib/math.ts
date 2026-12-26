import type { Oklch } from '@/lib/stage'

export const clamp = (t: number) => Math.min(1, Math.max(0, t))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => {
  const s = clamp(t)
  return s * s * (3 - 2 * s)
}
export const blend = (a: Oklch, b: Oklch, t: number): Oklch => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
]

/** Stable pseudo-random number in [0, 1) for a cell. */
export const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

const LATTICE = Float32Array.from({ length: 65536 }, (_, i) =>
  hash(i & 255, i >> 8),
)
const lattice = (x: number, y: number) => LATTICE[((y & 255) << 8) | (x & 255)]

export const noise = (x: number, y: number) => {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const u = smooth(x - x0)
  const v = smooth(y - y0)
  return mix(
    mix(lattice(x0, y0), lattice(x0 + 1, y0), u),
    mix(lattice(x0, y0 + 1), lattice(x0 + 1, y0 + 1), u),
    v,
  )
}
export const cloud = (x: number, y: number) =>
  noise(x, y) * 0.55 +
  noise(x * 2.1 + 19, y * 2.1 + 7) * 0.3 +
  noise(x * 4.3 + 5, y * 4.3 + 31) * 0.15
