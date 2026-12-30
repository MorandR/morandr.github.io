import { useEffect, useRef, useState } from 'react'

// 300 dots that rearrange into moving pictures. Each scene gives a dot's
// place at time t (seconds) on a board 1.25 wide by 1 high, and a color.
// The colors are set on ".dots canvas" in styles.css.
const N = 300, BLUE = 0, SKY = 1, GOLD = 2, TAU = Math.PI * 2
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

// A point part of the way (0 to 1) along a line made of several points
const along = (points, u) => {
  const steps = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  let left = u * steps.reduce((a, b) => a + b, 0), i = 0
  while (i < steps.length - 1 && left > steps[i]) left -= steps[i++]
  const k = Math.min(1, left / steps[i]), [p, q] = [points[i], points[i + 1]]
  return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]
}
const outline = (points, n) => Array.from({ length: n }, (_, i) => along([...points, points[0]], i / n))
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]

// ---- Electronics: a chip with signals running along its traces
const chip = box(0.475, 0.35, 0.3, 0.3), core = box(0.555, 0.43, 0.14, 0.14)
const traces = [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([nx, ny]) =>
  [[-0.1, nx ? -0.24 : -0.2], [-0.033, -0.08], [0.033, 0.08], [0.1, nx ? 0.24 : 0.2]].map(([o, wide]) => {
    const inner = Math.abs(o) < 0.05, end = nx ? (inner ? 0.42 : 0.34) : (inner ? 0.29 : 0.21)
    const at = (out, side) => [0.625 + nx * (0.15 + out) + ny * side, 0.5 + ny * (0.15 + out) + nx * side]
    return [at(0, o), at(0.04, o), at(0.04 + Math.abs(wide - o), wide), at(end, wide)]
  })
)
const board = [
  ...outline(chip, 64).map((p) => [...p, BLUE]),
  ...outline(core, 28).map((p) => [...p, BLUE]),
  ...traces.flatMap((t) => Array.from({ length: 7 }, (_, i) => [t[3][0] + Math.cos((i / 7) * TAU) * 0.02, t[3][1] + Math.sin((i / 7) * TAU) * 0.02, SKY])),
]
const chipAt = (i, t) => {
  if (i < board.length) return board[i]
  const n = i - board.length, lane = n % traces.length, u = (Math.floor(n / traces.length) / 6 + lane * 0.137 + t * 0.16) % 1
  return [...along(traces[lane], lane % 3 ? u : 1 - u), GOLD] // some signals go out, some come in
}
const chipLines = (line) => {
  line([...chip, chip[0]], BLUE)
  line([...core, core[0]], BLUE)
  traces.forEach((t) => line(t, SKY))
}

// ---- Machine learning: a neural network with signals passing through
const layers = [4, 6, 6, 3].map((n, l) => Array.from({ length: n }, (_, i) => [0.14 + l * 0.323, 0.5 + (i - (n - 1) / 2) * 0.155]))
const nodes = layers.flatMap((l, n) => l.map(([x, y]) => [x, y, [BLUE, SKY, SKY, GOLD][n]]))
const signals = Array.from({ length: N - nodes.length * 10 }, () => ({ at: rnd(), path: layers.map((l) => l[Math.floor(rnd() * l.length)]) }))
const netAt = (i, t) => {
  if (i < nodes.length * 10) {
    const [x, y, c] = nodes[Math.floor(i / 10)], a = ((i % 10) / 10) * TAU + t * 0.5
    return [x + Math.cos(a) * 0.034, y + Math.sin(a) * 0.034, c]
  }
  const s = signals[i - nodes.length * 10], u = ((s.at + t * 0.14) % 1) * 3, n = Math.floor(u), k = u - n
  const [a, b] = [s.path[n], s.path[n + 1]]
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, n === 2 ? GOLD : BLUE]
}
const netLines = (line) => layers.slice(1).forEach((l, n) => l.forEach((b) => layers[n].forEach((a) => line([a, b], SKY))))

// ---- Computer vision: an eye that looks around, with a tracking frame and a scan line
const CX = 0.625, CY = 0.5, WIDE = 0.52, IRIS = 0.165
const gaze = (t) => [CX + 0.15 * Math.sin(t * 0.55), CY + 0.02 * Math.sin(t * 0.9)]
const openness = (t) => { const k = t % 5.5; return k > 5.1 ? Math.abs(k - 5.3) / 0.2 : 1 } // a quick blink
const lid = (x, t, up) => { const u = (x - CX) / WIDE; return CY + (up ? -0.27 : 0.235) * (1 - u * u) * openness(t) }
const inside = ([x, y], t) => [x, Math.max(lid(x, t, true), Math.min(lid(x, t, false), y))]
const ring = (r, a, t) => { const [x, y] = gaze(t); return inside([x + Math.cos(a) * r, y + Math.sin(a) * r], t) }
const corners = (t) => { // the frame follows a moment behind the eye
  const [x, y] = gaze(t - 0.35), r = 0.215, k = 0.07
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [[x + i * (r - k), y + j * r], [x + i * r, y + j * r], [x + i * r, y + j * (r - k)]])
}
const scanX = (t) => CX + 0.49 * Math.sin(t * 0.8)
const eyeAt = (i, t) => {
  let n = i
  if (n < 104) { const x = CX - WIDE + ((n % 52) / 51) * WIDE * 2; return [x, lid(x, t, n < 52), BLUE] }
  n -= 104
  if (n < 42) return [...ring(IRIS, (n / 42) * TAU + t * 0.2, t), BLUE]
  n -= 42
  if (n < 48) return [...ring(0.09 + (n % 3) * 0.024, (Math.floor(n / 3) / 16) * TAU + t * 0.2, t), SKY]
  n -= 48
  if (n < 24) return [...ring(0.06, (n / 24) * TAU, t), BLUE]
  n -= 24
  if (n < 28) return [...along(corners(t)[Math.floor(n / 7)], (n % 7) / 6), GOLD]
  n -= 28
  const x = scanX(t), top = lid(x, t, true)
  return [x, top + (lid(x, t, false) - top) * (n / (N - 247)), GOLD]
}
const eyeLines = (line, t) => {
  const across = Array.from({ length: 61 }, (_, i) => CX - WIDE + (i / 60) * WIDE * 2)
  line(across.map((x) => [x, lid(x, t, true)]), BLUE)
  line(across.map((x) => [x, lid(x, t, false)]), BLUE)
  line(across.slice(7, -7).map((x) => [x, lid(x, t, true) - 0.055]), SKY)
  ;[IRIS, 0.06].forEach((r) => line(Array.from({ length: 61 }, (_, i) => ring(r, (i / 60) * TAU, t)), BLUE))
  for (let i = 0; i < 16; i++) line([ring(0.075, (i / 16) * TAU + t * 0.2, t), ring(IRIS - 0.01, (i / 16) * TAU + t * 0.2, t)], SKY)
  corners(t).forEach((c) => line(c, GOLD))
}

// ---- Analytics: a magnifying glass gliding over scattered data, revealing the trend inside it
const LENS = 0.17
const pattern = (x) => 0.68 - (x - 0.1) * 0.42 + Math.sin(x * 8.5) * 0.075
const points = Array.from({ length: N - 64 }, (_, i) => {
  const x = 0.13 + ((i + rnd()) / (N - 64)) * 1.05
  return [x, Math.max(0.06, Math.min(0.88, pattern(x) + (rnd() + rnd() - 1) * 0.27))]
})
const glass = (t) => { const x = 0.63 + 0.34 * Math.sin((t * TAU) / 8); return [x, pattern(x)] }
const analyticsAt = (i, t) => {
  const [gx, gy] = glass(t)
  if (i < 48) return [gx + Math.cos((i / 48) * TAU) * LENS, gy + Math.sin((i / 48) * TAU) * LENS, BLUE]
  if (i < 64) { const d = LENS + 0.012 + ((i - 48) % 8) * 0.02, e = i < 56 ? -0.009 : 0.009; return [gx + d * 0.707 + e, gy + d * 0.707 - e, BLUE] }
  const [x, y] = points[i - 64], d = Math.hypot(x - gx, y - gy) / LENS
  if (d >= 0.96) return [x, y, SKY]
  const pull = Math.min(1, (0.96 - d) * 4)
  return [x, y + (pattern(x) - y) * pull, GOLD]
}
const analyticsLines = (line, t) => {
  const [gx, gy] = glass(t)
  line([[0.08, 0.05], [0.08, 0.93], [1.22, 0.93]], SKY)
  line(Array.from({ length: 61 }, (_, i) => [gx + Math.cos((i / 60) * TAU) * LENS, gy + Math.sin((i / 60) * TAU) * LENS]), BLUE)
  line(Array.from({ length: 41 }, (_, i) => gx - LENS + (i / 40) * LENS * 2).map((x) => [x, pattern(x)]).filter(([x, y]) => Math.hypot(x - gx, y - gy) < LENS), GOLD)
}

const scenes = [
  { name: 'Electronics', at: chipAt, lines: chipLines },
  { name: 'Machine Learning', at: netAt, lines: netLines },
  { name: 'Computer Vision', at: eyeAt, lines: eyeLines },
  { name: 'Analytics', at: analyticsAt, lines: analyticsLines },
]
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function DotChart() {
  const canvas = useRef(null)
  const now = useRef(0)
  const [scene, setScene] = useState(0)
  const press = useRef(null)
  const way = useRef(1) // 1 slides in from the right, -1 from the left
  const go = (to) => {
    way.current = to >= scene ? 1 : -1
    setScene((to + scenes.length) % scenes.length)
  }

  // Move on by itself every 7 seconds, counting again after each change
  useEffect(() => {
    now.current = scene
    if (still()) return
    const id = setTimeout(() => go(scene + 1), 7000)
    return () => clearTimeout(id)
  }, [scene])

  // Swipe or drag sideways to change the picture
  const down = (e) => { press.current = e.clientX }
  const up = (e) => {
    const moved = press.current === null ? 0 : e.clientX - press.current
    press.current = null
    if (Math.abs(moved) > 40) go(scene + (moved < 0 ? 1 : -1))
  }

  useEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d')
    const dots = Array.from({ length: N }, () => ({ x: rnd() * 1.25, y: rnd(), speed: 0.03 + rnd() * 0.05 }))
    const show = scenes.map(() => 0) // how visible each scene's lines are
    let frame = 0, w = 0, h = 0, size = 1, seen = true, n = 0, colors = [], last = 0, since = 0, moved = false
    const resize = () => {
      w = el.clientWidth; h = el.clientHeight; size = Math.min(w / 1.25, h)
      const d = Math.min(window.devicePixelRatio || 1, 2)
      el.width = w * d; el.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    const draw = (ms) => {
      const quiet = still(), t = quiet ? 0 : ms / 1000, s = now.current
      if (s !== last) { last = s; since = ms; moved = true }
      if (!since) since = ms
      const k0 = Math.min(1, (ms - since) / 1600), slide = quiet || !moved ? 0 : way.current * 0.4 * (1 - k0) ** 3 // glide in sideways
      const settle = Math.max(0, Math.min(1, (ms - since - 1500) / 1200)) // then follow exactly
      if (n++ % 30 === 0) { const c = getComputedStyle(el); colors = [c.color, c.borderTopColor, c.outlineColor] }
      const X = (x) => (w - size * 1.25) / 2 + x * size, Y = (y) => (h - size) / 2 + y * size
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      scenes.forEach((one, i) => {
        show[i] += ((i === s ? 1 : 0) - show[i]) * (quiet ? 1 : 0.05)
        if (show[i] < 0.02) return
        const off = i === s ? slide : -way.current * 0.4 * (1 - show[i]) // the old picture leaves the other way
        ctx.globalAlpha = show[i] * (i === 1 ? 0.35 : 0.6)
        one.lines((points, c) => {
          ctx.strokeStyle = colors[c]
          ctx.beginPath()
          points.forEach(([x, y], j) => (j ? ctx.lineTo(X(x + off), Y(y)) : ctx.moveTo(X(x + off), Y(y))))
          ctx.stroke()
        }, t)
      })
      ctx.globalAlpha = 1
      const r = Math.max(1.7, size * 0.0072)
      dots.forEach((p, i) => {
        const [x, y, c] = scenes[s].at(i, t), k = quiet ? 1 : p.speed + (1 - p.speed) * settle
        p.x += (x + slide - p.x) * k
        p.y += (y - p.y) * k
        ctx.fillStyle = colors[c]
        ctx.beginPath()
        ctx.arc(X(p.x), Y(p.y), r, 0, TAU)
        ctx.fill()
      })
      if (seen) frame = requestAnimationFrame(draw)
    }
    const sizes = new ResizeObserver(resize)
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      cancelAnimationFrame(frame)
      if (seen) frame = requestAnimationFrame(draw)
    })
    resize(); sizes.observe(el); view.observe(el)
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); view.disconnect() }
  }, [])

  return (
    <div className="dots">
      <canvas ref={canvas} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { press.current = null }} role="img" aria-label="Animated dots that form a circuit board, a neural network, an eye followed by a tracking frame, and a magnifying glass finding a trend in scattered data" />
      <div role="group" aria-label="Choose a picture">
        {scenes.map(({ name }, i) => (
          <button key={name} aria-pressed={scene === i} onClick={() => go(i)}>{name}</button>
        ))}
      </div>
    </div>
  )
}