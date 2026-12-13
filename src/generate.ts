import { colors, paletteIds, species } from './catalog.js'
export type Traits = ReturnType<typeof traits>
/** Keep this sequence stable. All choices are derived locally from the seed. */
export function random(s: string) {
  let a = 2166136261
  for (const c of String(s)) a = Math.imul(a ^ c.codePointAt(0)!, 16777619)
  return function (n: number) {
    let t = (a = (a + 0x6d2b79f5) | 0)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n)
  }
}
export function traits(seed: string, forced?: number) {
  const v2 = String(seed).startsWith('2.'),
    r = random(seed),
    // The Mogu "2." prefix maps to the original 48-character Aveltar v1 catalog.
    drawn = r(v2 ? 48 : 24),
    kind = forced ?? drawn,
    pool = paletteIds(kind)
  const pick = (...a: number[]) => a[r(a.length)]
  return {
    seed: String(seed),
    kind,
    palette: pool[r(pool.length)],
    turn: (r(2) ? 1 : -1) * (3 + r(9)),
    flip: r(2),
    offset: r(11) - 5,
    lift: r(9) - 4,
    look: pick(-1, 1, 1, -1, 0),
    eyes: v2
      ? pick(0, 0, 0, 1, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14)
      : pick(0, 0, 0, 1, 1, 2, 3, 4, 5, 6, 7, 8),
    mouth: r(v2 ? 13 : 10),
    mark: r(6),
    extra: r(8),
    shirt: r(v2 ? 8 : 5),
    size: 94 + r(12),
    gap: 20 + r(8),
    variant: r(4),
  }
}
export function fromCode(value: string) {
  const code = String(value),
    match = code.match(/~(\d{1,2})$/)
  if (match) {
    const t = traits(code.slice(0, -match[0].length)),
      palette = Number(match[1])
    if (species[t.kind].includes(palette)) return { ...t, palette }
  }
  return traits(code)
}
const distance = (a: string, b: string) =>
  Math.hypot(...[1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)))
export function batch(key: string, count = 15, avoid: readonly number[] = []) {
  // Greedy sampling without replacement. Give nearby profiles stronger contrast.
  const list: Traits[] = [],
    r = random(key)
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError('Invalid batch size')
  for (let i = 0; i < count; i++) {
    let choice,
      best = -Infinity
    const recent = list.slice(-47),
      used = new Set(recent.map((t) => t.kind))
    for (const k of avoid) used.add(k)
    for (let j = 0; j < 160 || (!choice && j < 4096); j++) {
      const t = traits('2.' + r(4294967296).toString(36).toUpperCase())
      if (used.has(t.kind)) continue
      if (i < 15 && j < 1000 && recent.some((x) => x.palette === t.palette)) continue
      const [bg, a] = colors[t.palette]
      let score = r(65)
      for (let h = Math.max(0, i - 23); h < i; h++) {
        const x = list[h],
          [bg2, a2] = colors[x.palette],
          near = [1, 2, 3, 4, 5, 6].includes(i - h)
        const db = distance(bg, bg2),
          da = distance(a, a2)
        score -= Math.max(0, 95 - db) * (near ? 1.3 : 0.55) + Math.max(0, 90 - da) * (near ? 1 : 0.35)
        if (t.palette === x.palette) score -= 500
        if (near && x.eyes === t.eyes) score -= 30
        if (near && x.mouth === t.mouth) score -= 12
      }
      if (score > best) {
        choice = t
        best = score
      }
    }
    if (!choice) throw new Error('No available character for this batch')
    list.push(choice)
  }
  return list
}
// Retain the selected species and palette while varying the expression and styling.
export function variations(base: Traits, key: string) {
  const r = random(key),
    picks: Traits[] = []
  const pool: Traits[] = []
  for (let i = 0; i < 6000 && pool.length < 48; i++) {
    const t = traits('2.' + r(4294967296).toString(36).toUpperCase())
    if (t.kind === base.kind && t.seed !== base.seed && !pool.some((p) => p.seed === t.seed))
      pool.push({ ...t, palette: base.palette })
  }
  for (let i = 0; i < 4 && pool.length; i++) {
    let best = -Infinity,
      index = 0
    pool.forEach((t, j) => {
      let score = 0
      for (const x of [base, ...picks]) {
        if (t.eyes !== x.eyes) score += 12
        if (t.mouth !== x.mouth) score += 3
        if (t.extra !== x.extra) score += 3
        if (t.variant !== x.variant) score += 5
        if (t.shirt !== x.shirt) score += 2
        score += Math.abs(t.turn - x.turn) * 0.08
      }
      if (score > best) {
        best = score
        index = j
      }
    })
    picks.push(pool.splice(index, 1)[0])
  }
  return picks
}
