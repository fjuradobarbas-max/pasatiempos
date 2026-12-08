import { createRng, type Rng } from '../../lib/random'
import type { Difficulty } from '../../lib/storage'

export const W = 400
export const H = 300

export type Kind =
  | 'sun'
  | 'moon'
  | 'cloud'
  | 'star'
  | 'mountain'
  | 'house'
  | 'building'
  | 'tree'
  | 'pine'
  | 'palm'
  | 'flower'
  | 'bird'
  | 'balloon'
  | 'car'
  | 'boat'
  | 'umbrella'
  | 'ball'
  | 'rock'
  | 'fish'
  | 'lamp'

export interface Item {
  id: number
  kind: Kind
  x: number
  y: number
  s: number
  c: string
  c2: string
  /** Detalle variable (ventanas, frutas, rayas…). */
  d: number
  flip?: boolean
  hidden?: boolean
}

export type Theme = 'campo' | 'playa' | 'noche'

export interface Scene {
  theme: Theme
  items: Item[]
}

export interface Difference {
  id: number
  cx: number
  cy: number
  r: number
}

const BRIGHT = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#ffffff', '#1f2937']
const WALLS = ['#fde68a', '#fecaca', '#bfdbfe', '#ddd6fe', '#fed7aa', '#bbf7d0', '#f5f5f4']
const ROOFS = ['#b91c1c', '#7c2d12', '#1e3a8a', '#065f46', '#6b21a8']
const LEAVES = ['#16a34a', '#15803d', '#65a30d', '#059669']

/** Colores alternativos creíbles para cada tipo de elemento. */
function colorsFor(kind: Kind): string[] {
  switch (kind) {
    case 'house':
      return ROOFS
    case 'tree':
    case 'pine':
    case 'palm':
      return ['#a3e635', '#ca8a04', '#0f766e', '#4d7c0f']
    case 'mountain':
      return ['#64748b', '#78716c', '#6b7280', '#a1a1aa', '#57534e']
    case 'cloud':
      return ['#ffffff', '#cbd5e1', '#94a3b8', '#fbcfe8']
    case 'sun':
      return ['#facc15', '#fb923c', '#f87171']
    case 'moon':
      return ['#fef9c3', '#fde68a', '#e5e7eb']
    case 'star':
      return ['#fde68a', '#ffffff', '#fca5a5']
    case 'building':
      return ['#334155', '#3f3f46', '#1e293b', '#44403c', '#312e81', '#7f1d1d']
    case 'rock':
      return ['#78716c', '#57534e', '#a8a29e']
    case 'lamp':
      return ['#9ca3af', '#1f2937', '#a16207']
    default:
      return BRIGHT
  }
}

const pick = <T,>(arr: T[], rng: Rng): T => arr[Math.floor(rng() * arr.length)]
const range = (rng: Rng, a: number, b: number) => a + rng() * (b - a)

export function generateScene(seed: number): Scene {
  const rng = createRng(seed)
  const theme: Theme = pick(['campo', 'playa', 'noche'] as Theme[], rng)
  const items: Item[] = []
  let id = 0
  const add = (kind: Kind, x: number, y: number, s: number, c: string, c2 = '#000', d = 0) =>
    items.push({ id: id++, kind, x, y, s, c, c2, d, flip: rng() < 0.5 })

  if (theme === 'campo') {
    add('sun', range(rng, 40, 360), range(rng, 30, 60), range(rng, 0.8, 1.2), '#facc15', '#fde047', Math.floor(range(rng, 6, 10)))
    for (let i = 0; i < 3; i++) add('cloud', range(rng, 30, 370), range(rng, 25, 80), range(rng, 0.7, 1.2), '#ffffff')
    for (let i = 0; i < 3; i++) add('mountain', 60 + i * 140 + range(rng, -30, 30), 180, range(rng, 0.8, 1.2), pick(['#94a3b8', '#a8a29e', '#9ca3af'], rng), '#ffffff')
    const houses = 1 + Math.floor(rng() * 2)
    for (let i = 0; i < houses; i++) add('house', 70 + i * 180 + range(rng, -20, 40), 215, range(rng, 0.9, 1.1), pick(WALLS, rng), pick(ROOFS, rng), 2)
    for (let i = 0; i < 4; i++) add(rng() < 0.5 ? 'tree' : 'pine', range(rng, 20, 380), range(rng, 215, 240), range(rng, 0.7, 1.1), pick(LEAVES, rng), '#92400e', Math.floor(rng() * 4))
    for (let i = 0; i < 6; i++) add('flower', range(rng, 15, 385), range(rng, 250, 290), range(rng, 0.8, 1.2), pick(BRIGHT.slice(0, 8), rng), '#facc15')
    for (let i = 0; i < 3; i++) add('bird', range(rng, 60, 340), range(rng, 50, 120), range(rng, 0.7, 1.1), '#1f2937')
    add('balloon', range(rng, 40, 360), range(rng, 70, 130), 1, pick(BRIGHT.slice(0, 8), rng), '#ffffff')
    add('car', range(rng, 60, 340), 262, 1, pick(BRIGHT.slice(0, 7), rng), '#1f2937')
  } else if (theme === 'playa') {
    add('sun', range(rng, 40, 360), range(rng, 30, 55), range(rng, 0.8, 1.1), '#fb923c', '#fdba74', Math.floor(range(rng, 6, 10)))
    for (let i = 0; i < 3; i++) add('cloud', range(rng, 30, 370), range(rng, 25, 70), range(rng, 0.6, 1.0), '#ffffff')
    for (let i = 0; i < 2; i++) add('boat', range(rng, 50, 350), range(rng, 140, 160), range(rng, 0.8, 1.1), pick(BRIGHT.slice(0, 7), rng), '#ffffff', Math.floor(rng() * 3))
    for (let i = 0; i < 3; i++) add('fish', range(rng, 30, 370), range(rng, 165, 185), range(rng, 0.7, 1), pick(['#f97316', '#eab308', '#ec4899'], rng), '#000')
    for (let i = 0; i < 2; i++) add('palm', i === 0 ? range(rng, 20, 120) : range(rng, 280, 380), 230, range(rng, 0.9, 1.1), '#16a34a', '#a16207')
    for (let i = 0; i < 3; i++) add('umbrella', range(rng, 80, 320), range(rng, 225, 255), range(rng, 0.9, 1.1), pick(BRIGHT.slice(0, 7), rng), '#ffffff', Math.floor(range(rng, 3, 6)))
    for (let i = 0; i < 2; i++) add('ball', range(rng, 30, 370), range(rng, 265, 285), 1, pick(BRIGHT.slice(0, 6), rng), '#ffffff')
    for (let i = 0; i < 3; i++) add('rock', range(rng, 20, 380), range(rng, 270, 292), range(rng, 0.6, 1.1), '#78716c')
    for (let i = 0; i < 3; i++) add('bird', range(rng, 60, 340), range(rng, 50, 110), range(rng, 0.7, 1.0), '#334155')
  } else {
    add('moon', range(rng, 40, 360), range(rng, 30, 60), range(rng, 0.8, 1.2), '#fef9c3', '#1e1b4b')
    for (let i = 0; i < 12; i++) add('star', range(rng, 10, 390), range(rng, 10, 120), range(rng, 0.6, 1.3), '#fde68a')
    for (let i = 0; i < 2; i++) add('cloud', range(rng, 30, 370), range(rng, 40, 90), range(rng, 0.6, 1.0), '#475569')
    const n = 5
    for (let i = 0; i < n; i++) add('building', 10 + i * 78 + range(rng, -6, 6), 230, range(rng, 0.8, 1.3), pick(['#334155', '#3f3f46', '#1e293b', '#44403c', '#312e81'], rng), '#fde047', Math.floor(rng() * 1000))
    for (let i = 0; i < 3; i++) add('lamp', 40 + i * 140 + range(rng, -20, 20), 255, 1, '#9ca3af', '#fde047')
    for (let i = 0; i < 2; i++) add('car', range(rng, 50, 350), 275, 1, pick(BRIGHT.slice(0, 7), rng), '#fde047')
    for (let i = 0; i < 2; i++) add('pine', range(rng, 20, 380), 250, range(rng, 0.7, 1), '#14532d', '#78350f')
  }
  return { theme, items }
}

/** Centro y radio aproximados de cada elemento, para detectar los toques. */
export function bounds(it: Item): { cx: number; cy: number; r: number } {
  const s = it.s
  switch (it.kind) {
    case 'sun':
      return { cx: it.x, cy: it.y, r: 32 * s }
    case 'moon':
      return { cx: it.x, cy: it.y, r: 24 * s }
    case 'cloud':
      return { cx: it.x, cy: it.y, r: 30 * s }
    case 'star':
      return { cx: it.x, cy: it.y, r: 12 }
    case 'mountain':
      return { cx: it.x, cy: it.y - 40 * s, r: 45 * s }
    case 'house':
      return { cx: it.x, cy: it.y - 30 * s, r: 38 * s }
    case 'building':
      return { cx: it.x + 30, cy: it.y - 60 * s, r: Math.max(32, 45 * s) }
    case 'tree':
    case 'pine':
      return { cx: it.x, cy: it.y - 35 * s, r: 28 * s }
    case 'palm':
      return { cx: it.x, cy: it.y - 60 * s, r: 40 * s }
    case 'flower':
      return { cx: it.x, cy: it.y - 8 * s, r: 14 }
    case 'bird':
      return { cx: it.x, cy: it.y, r: 14 }
    case 'balloon':
      return { cx: it.x, cy: it.y + 6, r: 20 }
    case 'car':
      return { cx: it.x, cy: it.y - 8, r: 26 }
    case 'boat':
      return { cx: it.x, cy: it.y - 14 * s, r: 26 * s }
    case 'umbrella':
      return { cx: it.x, cy: it.y - 24 * s, r: 24 * s }
    case 'ball':
    case 'fish':
      return { cx: it.x, cy: it.y, r: 13 }
    case 'rock':
      return { cx: it.x, cy: it.y, r: 14 * s + 4 }
    case 'lamp':
      return { cx: it.x, cy: it.y - 30, r: 18 }
  }
}

const COUNT: Record<Difficulty, number> = { facil: 5, media: 7, dificil: 9 }

/** Crea la versión modificada de la escena y la lista de diferencias. */
export function makeDifferences(scene: Scene, difficulty: Difficulty, seed: number) {
  const rng = createRng(seed ^ 0x9e3779b9)
  const items = scene.items.map((it) => ({ ...it }))
  const want = COUNT[difficulty]
  const chosen: Difference[] = []
  const order = items
    .map((it) => ({ it, k: rng() + (difficulty === 'dificil' && bounds(it).r < 20 ? -0.4 : 0) + (difficulty === 'facil' && bounds(it).r < 16 ? 0.5 : 0) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.it)

  for (const it of order) {
    if (chosen.length >= want) break
    const b = bounds(it)
    // Que no se solapen con otras diferencias.
    if (chosen.some((c) => Math.hypot(c.cx - b.cx, c.cy - b.cy) < c.r + b.r * 0.8)) continue
    const options = ['color', 'remove', 'scale', 'flip']
    if (['house', 'building', 'tree', 'umbrella', 'boat', 'sun'].includes(it.kind)) options.push('detail', 'detail')
    if (['mountain', 'star', 'rock'].includes(it.kind)) options.splice(options.indexOf('flip'), 1)
    if (it.kind === 'sun' || it.kind === 'moon' || it.kind === 'mountain') options.splice(options.indexOf('remove'), 1)
    const m = pick(options, rng)
    if (m === 'color') {
      const palette = colorsFor(it.kind)
      const opts = palette.filter((c) => c !== it.c)
      if (it.kind === 'house') it.c2 = pick(ROOFS.filter((c) => c !== it.c2), rng)
      else it.c = pick(opts, rng)
    } else if (m === 'remove') {
      it.hidden = true
    } else if (m === 'scale') {
      it.s *= rng() < 0.5 ? 0.6 : 1.45
    } else if (m === 'flip') {
      it.flip = !it.flip
      // Si el elemento es simétrico, cambiar el color.
      if (['ball', 'flower', 'balloon', 'cloud', 'lamp', 'pine', 'tree', 'house', 'building', 'umbrella', 'sun', 'moon'].includes(it.kind)) it.c = pick(colorsFor(it.kind).filter((c) => c !== it.c), rng)
    } else {
      it.d = it.d + 1 + Math.floor(rng() * 2)
    }
    const nb = bounds(it)
    chosen.push({ id: it.id, cx: b.cx, cy: b.cy, r: Math.max(b.r, nb.r, 16) })
  }
  return { modified: { ...scene, items }, differences: chosen }
}
