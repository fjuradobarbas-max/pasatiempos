import { createRng, shuffle, type Rng } from '../../lib/random'
import type { Difficulty } from '../../lib/storage'
import { D1 } from './definiciones1'
import { D2 } from './definiciones2'
import { D3 } from './definiciones3'
import { D4 } from './definiciones4'

/** Mayúsculas sin tildes, conservando la Ñ. */
export function clean(text: string): string {
  return text
    .toUpperCase()
    .replace(/Ñ/g, '\0')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\0/g, 'Ñ')
}

export interface Entry {
  word: string
  clues: string[]
}

export const ENTRIES: Entry[] = (() => {
  const map = new Map<string, Entry>()
  for (const line of [D1, D2, D3, D4].join('\n').split('\n')) {
    const [w, c] = line.split('|')
    if (!w || !c) continue
    const word = clean(w.trim())
    if (!/^[A-ZÑ]{2,9}$/.test(word)) continue
    const e = map.get(word) ?? { word, clues: [] }
    if (!e.clues.includes(c.trim())) e.clues.push(c.trim())
    map.set(word, e)
  }
  return [...map.values()]
})()

export interface PlacedWord {
  word: string
  clue: string
  row: number
  col: number
  across: boolean
  number?: number
}

export interface Puzzle {
  rows: number
  cols: number
  /** Letra por casilla o '' si no es casilla de letra. */
  grid: string[]
  words: PlacedWord[]
}

export type Variant = 'crucigrama' | 'autodefinido'

const SIZES: Record<Variant, Record<Difficulty, { rows: number; cols: number; words: number }>> = {
  crucigrama: {
    facil: { rows: 9, cols: 9, words: 12 },
    media: { rows: 11, cols: 11, words: 18 },
    dificil: { rows: 13, cols: 13, words: 26 },
  },
  autodefinido: {
    facil: { rows: 8, cols: 7, words: 11 },
    media: { rows: 10, cols: 8, words: 16 },
    dificil: { rows: 12, cols: 9, words: 22 },
  },
}

/**
 * Generador de crucigrama libre: coloca palabras cruzándolas con las ya puestas.
 * La fila 0 y la columna 0 se reservan para que siempre haya hueco para la casilla
 * de definición antes de cada palabra (necesario en los autodefinidos).
 */
export function generate(seed: number, variant: Variant, difficulty: Difficulty): Puzzle {
  const rng = createRng(seed)
  const { rows, cols, words: target } = SIZES[variant][difficulty]
  let best: Puzzle | null = null
  for (let attempt = 0; attempt < 6; attempt++) {
    const p = tryGenerate(rng, rows, cols, target)
    if (!best || p.words.length > best.words.length) best = p
    if (p.words.length >= target) break
  }
  return number(best!)
}

function tryGenerate(rng: Rng, rows: number, cols: number, target: number): Puzzle {
  const grid: string[] = new Array(rows * cols).fill('')
  /** Casillas reservadas para definiciones: nunca llevarán letra. */
  const clueCells = new Map<number, Set<'a' | 'd'>>()
  const placed: PlacedWord[] = []
  const used = new Set<string>()
  const idx = (r: number, c: number) => r * cols + c
  const inside = (r: number, c: number) => r >= 0 && c >= 0 && r < rows && c < cols

  const canPlace = (word: string, r0: number, c0: number, across: boolean): number => {
    const dr = across ? 0 : 1
    const dc = across ? 1 : 0
    const rEnd = r0 + dr * (word.length - 1)
    const cEnd = c0 + dc * (word.length - 1)
    if (r0 < 1 || c0 < 1 || !inside(rEnd, cEnd)) return -1
    // Casilla de la definición (antes de la palabra).
    const before = idx(r0 - dr, c0 - dc)
    if (grid[before]) return -1
    const cc = clueCells.get(before)
    if (cc && (cc.has(across ? 'a' : 'd') || cc.size >= 2)) return -1
    // Casilla después: vacía y sin letra.
    if (inside(rEnd + dr, cEnd + dc) && grid[idx(rEnd + dr, cEnd + dc)]) return -1
    let crossings = 0
    for (let k = 0; k < word.length; k++) {
      const r = r0 + dr * k
      const c = c0 + dc * k
      const i = idx(r, c)
      if (clueCells.has(i)) return -1
      if (grid[i]) {
        if (grid[i] !== word[k]) return -1
        crossings++
        continue
      }
      // Las casillas laterales de una letra nueva deben estar vacías.
      const sides = across
        ? [
            [r - 1, c],
            [r + 1, c],
          ]
        : [
            [r, c - 1],
            [r, c + 1],
          ]
      for (const [sr, sc] of sides) if (inside(sr, sc) && grid[idx(sr, sc)]) return -1
    }
    if (crossings === word.length) return -1
    return crossings
  }

  const place = (entry: Entry, r0: number, c0: number, across: boolean) => {
    const dr = across ? 0 : 1
    const dc = across ? 1 : 0
    for (let k = 0; k < entry.word.length; k++) grid[idx(r0 + dr * k, c0 + dc * k)] = entry.word[k]
    const before = idx(r0 - dr, c0 - dc)
    const set = clueCells.get(before) ?? new Set()
    set.add(across ? 'a' : 'd')
    clueCells.set(before, set)
    used.add(entry.word)
    placed.push({ word: entry.word, clue: entry.clues[Math.floor(rng() * entry.clues.length)], row: r0, col: c0, across })
  }

  // Primera palabra: larga, en horizontal, cerca del centro.
  const pool = shuffle(ENTRIES, rng)
  const first = pool.find((e) => e.word.length >= Math.min(6, cols - 2) && e.word.length <= cols - 1)!
  place(first, 1 + Math.floor((rows - 1) / 2), 1 + Math.floor(rng() * (cols - first.word.length)), true)

  for (let round = 0; round < 40 && placed.length < target; round++) {
    let progress = false
    for (const entry of shuffle(pool, rng)) {
      if (placed.length >= target) break
      if (used.has(entry.word) || entry.word.length > Math.max(rows, cols) - 1) continue
      let bestSpot: [number, number, boolean, number] | null = null
      for (let i = 0; i < grid.length; i++) {
        if (!grid[i]) continue
        const r = Math.floor(i / cols)
        const c = i % cols
        for (let k = 0; k < entry.word.length; k++) {
          if (entry.word[k] !== grid[i]) continue
          for (const across of [true, false]) {
            const r0 = across ? r : r - k
            const c0 = across ? c - k : c
            const x = canPlace(entry.word, r0, c0, across)
            if (x > 0) {
              const score = x * 10 + rng() * 5
              if (!bestSpot || score > bestSpot[3]) bestSpot = [r0, c0, across, score]
            }
          }
        }
      }
      if (bestSpot) {
        place(entry, bestSpot[0], bestSpot[1], bestSpot[2])
        progress = true
      }
    }
    if (!progress) break
  }
  return { rows, cols, grid, words: placed }
}

/** Numera las palabras en orden de lectura (para el crucigrama clásico). */
function number(p: Puzzle): Puzzle {
  const starts = [...new Set(p.words.map((w) => w.row * p.cols + w.col))].sort((a, b) => a - b)
  const words = p.words.map((w) => ({ ...w, number: starts.indexOf(w.row * p.cols + w.col) + 1 }))
  words.sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
  return { ...p, words }
}

/** Casillas (índices) que ocupa una palabra. */
export function cellsOf(w: PlacedWord, cols: number): number[] {
  return Array.from({ length: w.word.length }, (_, k) =>
    w.across ? w.row * cols + w.col + k : (w.row + k) * cols + w.col,
  )
}
