import { illustrator } from '@/lib/illustrate'
import { clamp, hash, mix } from '@/lib/math'
import type { Scene } from '@/lib/stage'
import type { Theme } from '@/lib/theme'

type Ctx = CanvasRenderingContext2D
type Hide = Record<
  'line' | 'deep' | 'shade' | 'body' | 'lit' | 'bone' | 'ember',
  string
>
type Joint = [x: number, y: number, girth: number]

const WIDTH = 1000
const HEIGHT = 500
/** Moves the drawing left, so its outline sits in the middle. */
const SHIFT = 60
const BREATH = 5200

const HIDE: Record<Theme, Hide> = {
  light: {
    line: 'oklch(0.3 0.12 282)',
    deep: 'oklch(0.46 0.13 282)',
    shade: 'oklch(0.6 0.14 284)',
    body: 'oklch(0.72 0.12 286)',
    lit: 'oklch(0.86 0.06 290)',
    bone: 'oklch(0.72 0.08 78)',
    ember: 'oklch(0.7 0.2 45)',
  },
  dark: {
    line: 'oklch(0.23 0.07 282)',
    deep: 'oklch(0.31 0.1 282)',
    shade: 'oklch(0.42 0.13 283)',
    body: 'oklch(0.55 0.15 284)',
    lit: 'oklch(0.74 0.12 288)',
    bone: 'oklch(0.91 0.05 88)',
    ember: 'oklch(0.82 0.18 60)',
  },
}

/** Samples a smooth line through the joints. */
function limb(joints: Joint[], count: number): Joint[] {
  const joint = (n: number) =>
    joints[Math.max(0, Math.min(joints.length - 1, n))]
  return Array.from({ length: count }, (_, i) => {
    const at = (i / (count - 1)) * (joints.length - 1)
    const k = Math.min(joints.length - 2, Math.floor(at))
    const t = at - k
    const [a, b, c, d] = [joint(k - 1), joint(k), joint(k + 1), joint(k + 2)]
    const on = (n: 0 | 1 | 2) =>
      0.5 *
      (2 * b[n] +
        (c[n] - a[n]) * t +
        (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
        (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)
    return [on(0), on(1), Math.max(2, on(2))]
  })
}

const BACK = limb(
  [
    [800, 330, 96],
    [690, 250, 104],
    [560, 205, 92],
    [430, 190, 78],
    [322, 230, 64],
    [262, 306, 53],
    [282, 382, 46],
    [350, 404, 42],
  ],
  120,
)
const TAIL = limb(
  [
    [850, 320, 54],
    [892, 392, 50],
    [830, 438, 43],
    [710, 450, 37],
    [590, 455, 31],
    [470, 460, 25],
    [360, 466, 18],
    [270, 470, 11],
    [215, 468, 5],
  ],
  120,
)
const FORELEG = limb(
  [
    [282, 372, 34],
    [214, 400, 30],
    [168, 440, 24],
  ],
  24,
)

const HEAD = [366, 392]
const WRIST = [452, 236]
/** Each finger of the wing: the bend it leaves the wrist with, and its tip. */
const FINGERS = [
  [520, 108, 716, 84],
  [610, 138, 862, 160],
  [660, 196, 944, 274],
  [690, 262, 978, 400],
]

const fill = (ctx: Ctx, color: string, path: string) => {
  ctx.fillStyle = color
  ctx.fill(new Path2D(path))
}
const stroke = (ctx: Ctx, color: string, width: number, path: string) => {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke(new Path2D(path))
}

/** A round limb lit from the upper left, with bands of scales across it. */
function flesh(ctx: Ctx, hide: Hide, line: Joint[], band = 7) {
  for (const [color, grow, dx, dy] of [
    [hide.line, 1, 0, 0],
    [hide.shade, 0.88, 0, 0],
    [hide.body, 0.66, -0.12, -0.16],
    [hide.lit, 0.26, -0.3, -0.42],
  ] as const) {
    ctx.fillStyle = color
    for (const [x, y, r] of line) {
      ctx.beginPath()
      ctx.arc(x + r * dx, y + r * dy, r * grow, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.strokeStyle = hide.deep
  ctx.globalAlpha = 0.6
  for (let i = band; i < line.length - 4; i += band) {
    const [x, y, r] = line[i]
    const angle = Math.atan2(line[i + 1][1] - y, line[i + 1][0] - x)
    ctx.lineWidth = Math.min(6, r * 0.16)
    ctx.beginPath()
    ctx.arc(
      x - Math.cos(angle) * r,
      y - Math.sin(angle) * r,
      r * 1.25,
      angle - 0.7,
      angle + 0.7,
    )
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

/** Spines along the outside of the back, leaning towards the tail. */
function spines(ctx: Ctx, color: string, line: Joint[], side: number) {
  ctx.fillStyle = color
  for (let i = 6; i < line.length - 8; i += 6) {
    const [x, y, r] = line[i]
    const [nx, ny] = line[i + 1]
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(ny - y, nx - x))
    ctx.scale(1, side)
    ctx.beginPath()
    ctx.moveTo(-10, r * 0.9)
    ctx.quadraticCurveTo(-14, r + 8, -26, r + 20)
    ctx.quadraticCurveTo(2, r + 14, 12, r * 0.9)
    ctx.fill()
    ctx.restore()
  }
}

function farWing(ctx: Ctx, hide: Hide) {
  fill(
    ctx,
    hide.line,
    'M640 210 C520 158 330 168 150 190 L138 168 C250 92 400 40 540 34 Q600 58 660 56 Q720 84 790 104 L760 220 Z',
  )
  fill(
    ctx,
    hide.deep,
    'M630 196 C520 146 330 154 166 174 C270 104 410 52 536 46 Q600 70 656 68 Q716 96 772 114 L746 206 Z',
  )
  for (const path of [
    'M160 176 C300 104 430 62 540 40',
    'M160 178 C330 118 500 86 660 62',
    'M160 180 C340 140 560 116 780 110',
  ])
    stroke(ctx, hide.shade, 9, path)
  fill(ctx, hide.bone, 'M168 162 L112 178 Q132 192 166 190 Z')
}

function nearWing(ctx: Ctx, hide: Hide) {
  const [wx, wy] = WRIST
  const rib = ([bx, by, x, y]: number[]) =>
    `M${wx} ${wy} Q${bx} ${by} ${x} ${y}`
  const tones = [hide.body, hide.shade, hide.deep]
  for (let i = 0; i < 3; i++) {
    const [bx, by, x, y] = FINGERS[i]
    const [cx, cy, tx, ty] = FINGERS[i + 1]
    const sag = `Q${(x + tx) / 2 - 34} ${(y + ty) / 2 + 10}`
    const skin = `M${wx} ${wy} Q${bx} ${by} ${x} ${y} ${sag} ${tx} ${ty} Q${cx} ${cy} ${wx} ${wy} Z`
    const shine = ctx.createLinearGradient(wx, wy, tx, ty)
    shine.addColorStop(0, i ? tones[i - 1] : hide.lit)
    shine.addColorStop(0.45, tones[i])
    shine.addColorStop(1, tones[Math.min(2, i + 1)])
    ctx.fillStyle = shine
    ctx.fill(new Path2D(skin))
    stroke(ctx, hide.line, 7, skin)
  }
  for (const finger of FINGERS) {
    ctx.save()
    ctx.translate(0, 6)
    stroke(ctx, hide.line, 15, rib(finger))
    ctx.restore()
    stroke(ctx, hide.lit, 9, rib(finger))
    const [bx, by, x, y] = finger
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(y - by, x - bx))
    fill(ctx, hide.bone, 'M-8 -9 Q18 -8 34 8 Q12 8 -8 9 Z')
    ctx.restore()
  }
  fill(ctx, hide.line, 'M420 236 a32 30 0 1 0 64 0 a32 30 0 1 0 -64 0')
  fill(ctx, hide.body, 'M428 234 a24 22 0 1 0 48 0 a24 22 0 1 0 -48 0')
  fill(ctx, hide.lit, 'M432 228 a13 10 0 1 0 26 0 a13 10 0 1 0 -26 0')
  fill(ctx, hide.bone, 'M432 254 Q418 274 428 298 Q444 280 450 258 Z')
  fill(ctx, hide.bone, 'M460 258 Q462 280 480 292 Q486 270 476 250 Z')
}

/** Claws of a paw whose knuckles start at the origin. */
function talons(ctx: Ctx, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    ctx.save()
    ctx.translate(i * 21, i * 3)
    fill(ctx, color, 'M-9 -8 Q-22 8 -20 32 Q-2 20 9 -4 Z')
    ctx.restore()
  }
}

/** Faces right, chin down. The skull meets the neck at the origin. */
function head(
  ctx: Ctx,
  hide: Hide,
  breath: number,
  awake: number,
  gaze: number[],
) {
  const { line, shade, body, lit, bone, ember } = hide
  fill(ctx, line, 'M70 -48 C50 -92 -6 -112 -70 -104 C-28 -88 -4 -70 18 -36 Z')
  fill(ctx, bone, 'M62 -50 C44 -84 -4 -102 -56 -99 C-18 -84 2 -68 22 -42 Z')

  fill(
    ctx,
    line,
    'M-44 22 L56 24 L224 18 C226 46 204 58 164 60 C96 70 20 74 -44 60 Z',
  )
  fill(
    ctx,
    shade,
    'M-40 34 L60 38 L212 32 C206 46 190 50 160 52 C96 60 20 64 -40 52 Z',
  )

  const skull =
    'M-52 -14 C-30 -58 24 -72 72 -56 C104 -42 132 -28 168 -28 C204 -32 232 -14 234 8 C236 24 224 30 206 28 C150 24 100 32 56 38 L-48 42 Z'
  stroke(ctx, line, 14, skull)
  fill(ctx, body, skull)
  fill(
    ctx,
    shade,
    'M-48 42 L-50 16 C20 28 80 6 120 2 C160 4 200 4 234 10 C236 24 224 30 206 28 C150 24 100 32 56 38 Z',
  )
  fill(
    ctx,
    lit,
    'M-30 -32 C-6 -58 32 -62 68 -50 C104 -34 134 -20 170 -20 C196 -22 216 -12 222 -4 C190 -10 160 -8 130 -10 C100 -18 60 -36 -30 -32 Z',
  )
  stroke(ctx, line, 7, 'M222 26 C150 22 100 32 56 38 Q30 38 14 22')
  for (const [x, long] of [
    [206, 24],
    [184, 14],
    [162, 19],
    [140, 13],
    [118, 16],
    [96, 11],
  ])
    fill(
      ctx,
      bone,
      `M${x - 8} 25 L${x + 8} 25 Q${x + 5} ${27 + long * 0.6} ${x} ${28 + long} Q${x - 5} ${27 + long * 0.6} ${x - 8} 25 Z`,
    )

  fill(
    ctx,
    line,
    'M-22 -44 C-70 -86 -150 -92 -232 -48 C-150 -58 -84 -32 -40 12 Z',
  )
  fill(
    ctx,
    bone,
    'M-26 -38 C-72 -76 -146 -82 -214 -52 C-146 -58 -84 -36 -44 0 Z',
  )
  fill(ctx, bone, 'M-30 22 C-64 20 -98 32 -122 58 C-84 52 -52 50 -22 46 Z')

  fill(ctx, line, 'M192 -6 a12 8 0 1 0 24 0 a12 8 0 1 0 -24 0')
  ctx.globalAlpha = breath
  fill(ctx, ember, 'M196 -6 a8 5 0 1 0 16 0 a8 5 0 1 0 -16 0')
  ctx.globalAlpha = 1

  fill(ctx, line, 'M22 -30 Q70 -52 122 -10 Q74 24 22 -10 Z')
  if (awake > 0.1) {
    const up = -8 - 34 * awake
    const eye = new Path2D(
      `M32 -12 Q70 ${up} 112 -8 Q72 ${-8 + 26 * awake} 32 -12 Z`,
    )
    ctx.save()
    ctx.fillStyle = ember
    ctx.fill(eye)
    ctx.clip(eye)
    ctx.fillStyle = line
    ctx.beginPath()
    ctx.ellipse(70 + gaze[0] * 20, -12 + gaze[1] * 5, 6, 22, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  } else {
    fill(ctx, lit, 'M28 -30 Q70 -48 114 -10 Q70 4 28 -14 Z')
    stroke(ctx, shade, 5, 'M36 -24 Q70 -36 100 -14')
    stroke(ctx, line, 9, 'M28 -14 Q70 10 114 -8')
  }
  fill(ctx, line, 'M10 -44 C50 -64 96 -48 128 -14 C94 -32 54 -38 14 -28 Z')
}

/**
 * rêve's dragon, curled up asleep with its head on its tail. Come close and it
 * opens an eye to see what you are doing.
 */
export const dragon: Scene = {
  rows: 52,
  fps: 20,
  create(stage) {
    const illustrate = illustrator(stage, WIDTH, HEIGHT)
    let awake = 0
    let watching = 0
    let gaze = [0, 0]
    let target = [0, 0]

    const watch = (x: number, y: number, now: number) => {
      const dx = (x / stage.cols) * WIDTH + SHIFT - HEAD[0] - 70
      const dy = (y / stage.rows) * HEIGHT - HEAD[1]
      target = [clamp(dx / 400 + 0.5) * 2 - 1, clamp(dy / 300 + 0.5) * 2 - 1]
      watching = now
    }

    return {
      draw(now) {
        const hide = HIDE[stage.theme]
        const swell = stage.still
          ? 0
          : 0.5 - 0.5 * Math.cos((now / BREATH) * Math.PI * 2)
        const open = now < watching && now % 3700 > 150
        awake = mix(awake, open ? 1 : 0, open ? 0.3 : 0.22)
        gaze = gaze.map((at, i) => mix(at, target[i], 0.25))

        illustrate((ctx) => {
          ctx.lineCap = ctx.lineJoin = 'round'
          ctx.translate(-SHIFT, 0)
          ctx.save()
          ctx.translate(0, -swell * 5)
          farWing(ctx, hide)
          ctx.restore()

          const back = BACK.map(([x, y, r], i): Joint => {
            const chest = Math.exp(-(((i - 34) / 26) ** 2)) * swell
            return [x, y - chest * 5, r * (1 + chest * 0.03)]
          })
          fill(ctx, hide.line, 'M300 230 L700 240 L880 446 L290 440 Z')
          spines(ctx, hide.lit, back, 1)
          flesh(ctx, hide, back)
          fill(
            ctx,
            hide.line,
            'M440 292 C640 300 860 340 960 400 L900 446 L470 452 C400 420 400 340 440 292 Z',
          )
          fill(
            ctx,
            hide.deep,
            'M640 440 C620 350 700 316 780 344 C850 370 850 430 800 446 Z',
          )
          stroke(ctx, hide.shade, 10, 'M652 420 C640 360 700 330 768 350')
          ctx.save()
          ctx.translate(602, 416)
          talons(ctx, hide.bone, 3)
          ctx.restore()

          ctx.save()
          ctx.translate(452, 236)
          ctx.rotate(-swell * 0.014)
          ctx.translate(-452, -236 - swell * 5)
          nearWing(ctx, hide)
          ctx.restore()

          flesh(ctx, hide, TAIL)
          fill(ctx, hide.bone, 'M232 462 Q196 440 150 474 Q196 488 232 476 Z')
          flesh(ctx, hide, FORELEG, 5)
          ctx.save()
          ctx.translate(142, 446)
          talons(ctx, hide.bone, 4)
          ctx.restore()

          ctx.save()
          ctx.translate(HEAD[0], HEAD[1] - swell * 3 - awake * 4)
          ctx.rotate(0.08 - awake * 0.03)
          ctx.scale(1.14, 1.14)
          head(ctx, hide, 1 - swell, awake, gaze)
          ctx.restore()
        }, 0.45)

        if (stage.still) return
        const shown = (now - stage.born - 150) / 1100
        if (shown >= 1) return
        for (let y = 0; y < stage.rows; y++)
          for (let x = 0; x < stage.cols; x++)
            if (hash(x, y) > shown) stage.put(x, y, ' ', 0, 0)
      },
      move: (x, y) => watch(x, y, performance.now() + 60_000),
      press: (x, y) => watch(x, y, performance.now() + 3000),
      leave() {
        watching = performance.now() + 500
      },
    }
  },
}
