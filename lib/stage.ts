import { currentTheme, onThemeChange, type Theme } from '@/lib/theme'

export type Oklch = [l: number, c: number, h: number]

/** What a scene sees: a grid of character cells, repainted from empty each frame. */
export type Stage = {
  cols: number
  rows: number
  theme: Theme
  /** When the scene first came on screen, in the clock `draw` receives. */
  born: number
  /** The visitor asked for less motion: `draw` runs once and must look finished. */
  still: boolean
  /** Without a tint, the glyph keeps the one already drawn in its cell. */
  put(x: number, y: number, glyph: string, color: number, tint?: number): void
}

export type Actor = {
  draw(now: number): void
  /** Pointer position in cells. */
  move?(x: number, y: number): void
  press?(x: number, y: number): void
  leave?(): void
}

export type Scene = {
  rows: number
  /** Cells never get narrower than this many across the canvas. */
  maxCols?: number
  fps?: number
  create(stage: Stage): Actor
}

const STYLES = ['']
const IDS = new Map<number, number>()

/** Colors are rounded and numbered, so an unchanged cell compares equal. */
export function ink([l, c, h]: Oklch, alpha = 1) {
  const L = Math.round(Math.min(1, Math.max(0, l)) * 60)
  const C = Math.round(Math.max(0, c) * 80)
  const H = Math.round((((h % 360) + 360) % 360) / 6) % 60
  const A = Math.round(alpha * 20)
  const key = ((L * 40 + C) * 60 + H) * 21 + A
  let id = IDS.get(key)
  if (id === undefined) {
    id = STYLES.push(`oklch(${L / 60} ${C / 80} ${H * 6} / ${A / 20})`) - 1
    IDS.set(key, id)
  }
  return id
}

/** The same for a color read back from a canvas, in 0 to 255. */
export function rgb(r: number, g: number, b: number, alpha = 1) {
  const R = Math.round(r / 12)
  const G = Math.round(g / 12)
  const B = Math.round(b / 12)
  const key = -1 - (((R * 32 + G) * 32 + B) * 21 + Math.round(alpha * 20))
  let id = IDS.get(key)
  if (id === undefined) {
    id = STYLES.push(`rgb(${R * 12} ${G * 12} ${B * 12} / ${alpha})`) - 1
    IDS.set(key, id)
  }
  return id
}

const SHIFT = 65536

export function mount(canvas: HTMLCanvasElement, scene: Scene) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const interval = 1000 / (scene.fps ?? 12)
  let cell = { w: 6, h: 10 }
  let scale = 1
  let next = new Float64Array(0)
  let painted = new Float64Array(0)
  let actor: Actor | undefined
  let frame = 0
  let last = 0
  let visible = false

  const stage: Stage = {
    cols: 0,
    rows: scene.rows,
    theme: currentTheme(),
    born: 0,
    still: reduced.matches,
    put(x, y, glyph, color, tint) {
      if (x < 0 || y < 0 || x >= stage.cols || y >= stage.rows) return
      const i = y * stage.cols + x
      const back = tint ?? Math.floor(next[i] / SHIFT / SHIFT)
      next[i] = (back * SHIFT + color) * SHIFT + glyph.charCodeAt(0)
    },
  }

  const render = (now: number) => {
    if (!actor) return
    next.fill(0)
    actor.draw(now)
    const { w, h } = cell
    for (let i = 0; i < next.length; i++) {
      const key = next[i]
      if (key === painted[i]) continue
      const x = (i % stage.cols) * w
      const y = Math.floor(i / stage.cols) * h
      ctx.clearRect(x, y, w, h)
      if (!key) continue
      const styles = Math.floor(key / SHIFT)
      const tint = Math.floor(styles / SHIFT)
      if (tint) {
        ctx.fillStyle = STYLES[tint]
        ctx.fillRect(x, y, w, h)
      }
      ctx.fillStyle = STYLES[styles % SHIFT]
      ctx.fillText(String.fromCharCode(key % SHIFT), x + w / 2, y + h / 2)
    }
    ;[painted, next] = [next, painted]
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    if (now - last < interval - 2) return
    last = now
    render(now)
  }

  const play = () => {
    cancelAnimationFrame(frame)
    stage.still = reduced.matches
    if (stage.still) render(performance.now())
    else if (visible) frame = requestAnimationFrame(tick)
  }

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    // Whole device pixels, or redrawn cells leave seams at their edges.
    const h = Math.round(canvas.height / scene.rows)
    const w = Math.ceil(
      Math.max(h * 0.6, canvas.width / (scene.maxCols ?? Infinity)),
    )
    cell = { w, h }
    stage.cols = Math.ceil(canvas.width / w)
    next = new Float64Array(stage.cols * stage.rows)
    painted = new Float64Array(next.length)
    ctx.font = `600 ${h * 0.92}px ui-monospace, Menlo, Consolas, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    actor = scene.create(stage)
    render(performance.now())
  }

  const at = (event: PointerEvent): [number, number] => {
    const box = canvas.getBoundingClientRect()
    return [
      ((event.clientX - box.left) * scale) / cell.w,
      ((event.clientY - box.top) * scale) / cell.h,
    ]
  }
  const move = (event: PointerEvent) => {
    if (!stage.still) actor?.move?.(...at(event))
  }
  const press = (event: PointerEvent) => {
    if (!stage.still) actor?.press?.(...at(event))
  }
  const leave = () => actor?.leave?.()

  const resizer = new ResizeObserver(resize)
  resizer.observe(canvas)
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !stage.born) stage.born = performance.now()
    play()
  })
  watcher.observe(canvas)
  const unsubscribe = onThemeChange(() => {
    stage.theme = currentTheme()
    render(performance.now())
  })
  reduced.addEventListener('change', play)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointerleave', leave)
  canvas.dataset.ready = ''

  return () => {
    cancelAnimationFrame(frame)
    resizer.disconnect()
    watcher.disconnect()
    unsubscribe()
    reduced.removeEventListener('change', play)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerdown', press)
    canvas.removeEventListener('pointerleave', leave)
  }
}
