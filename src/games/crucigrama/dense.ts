import { createRng, shuffle, type Rng } from '../../lib/random'
import type { Difficulty } from '../../lib/storage'
import { ENTRIES, type Entry, type PlacedWord, type Puzzle } from './engine'

/**
 * Autodefinido compacto, como los de revista: la fila superior y la columna izquierda
 * son casillas de definición, y dentro de la rejilla casi todo son letras.
 */
const SIZES: Record<Difficulty, { rows: number; cols: number }> = {
  facil: { rows: 8, cols: 7 },
  media: { rows: 9, cols: 8 },
  dificil: { rows: 11, cols: 9 },
}

interface Slot {
  cells: number[]
  across: boolean
}

interface Index {
  byLen: Map<number, Entry[]>
  /** byPos[len][pos][letra] = índices (en byLen) de las palabras con esa letra en esa posición. */
  byPos: Map<number, Map<string, number[]>[]>
}

let index: Index | null = null
function getIndex(): Index {
  if (index) return index
  const byLen = new Map<number, Entry[]>()
  for (const e of ENTRIES) byLen.set(e.word.length, [...(byLen.get(e.word.length) ?? []), e])
  const byPos = new Map<number, Map<string, number[]>[]>()
  for (const [len, list] of byLen) {
    const arr = Array.from({ length: len }, () => new Map<string, number[]>())
    list.forEach((e, i) => {
      for (let k = 0; k < len; k++) {
        const m = arr[k]
        m.set(e.word[k], [...(m.get(e.word[k]) ?? []), i])
      }
    })
    byPos.set(len, arr)
  }
  index = { byLen, byPos }
  return index
}

const MAX_LEN = 6

/** Dibuja el patrón de casillas de definición (true) y letras (false). */
function makePattern(rows: number, cols: number, rng: Rng): boolean[] | null {
  const clue = new Array(rows * cols).fill(false)
  for (let c = 0; c < cols; c++) clue[c] = true
  for (let r = 0; r < rows; r++) clue[r * cols] = true
  const at = (r: number, c: number) => r * cols + c
  const isClue = (r: number, c: number) => r < 0 || c < 0 || r >= rows || c >= cols || clue[at(r, c)]

  // Se cortan las filas y columnas demasiado largas con casillas de definición.
  const newLimit = () => 3 + Math.floor(rng() * (MAX_LEN - 2))
  for (let pass = 0; pass < 2; pass++) {
    for (let r = 1; r < rows; r++) {
      let run = 0
      let limit = newLimit()
      for (let c = 1; c < cols; c++) {
        if (clue[at(r, c)]) {
          run = 0
          limit = newLimit()
          continue
        }
        run++
        if (run > limit && c < cols - 1) {
          clue[at(r, c)] = true
          run = 0
          limit = newLimit()
        }
      }
    }
    for (let c = 1; c < cols; c++) {
      let run = 0
      let limit = newLimit()
      for (let r = 1; r < rows; r++) {
        if (clue[at(r, c)]) {
          run = 0
          limit = newLimit()
          continue
        }
        run++
        if (run > limit && r < rows - 1) {
          clue[at(r, c)] = true
          run = 0
          limit = newLimit()
        }
      }
    }
  }
  const runFrom = (r: number, c: number, dr: number, dc: number) => {
    let n = 0
    while (!isClue(r + dr * n, c + dc * n)) n++
    return n
  }

  // Validación.
  for (let r = 1; r < rows; r++)
    for (let c = 1; c < cols; c++) {
      if (clue[at(r, c)]) {
        // Cada definición debe definir algo.
        if (runFrom(r, c + 1, 0, 1) < 2 && runFrom(r + 1, c, 1, 0) < 2) return null
        if (isClue(r - 1, c) && isClue(r, c - 1) && isClue(r - 1, c - 1)) return null
      } else {
        // Ninguna letra suelta en ambas direcciones.
        const h = !isClue(r, c - 1) || !isClue(r, c + 1)
        const v = !isClue(r - 1, c) || !isClue(r + 1, c)
        if (!h && !v) return null
      }
    }
  return clue
}

function slotsOf(clue: boolean[], rows: number, cols: number): Slot[] {
  const slots: Slot[] = []
  for (let r = 0; r < rows; r++) {
    let cur: number[] = []
    for (let c = 0; c <= cols; c++) {
      const i = r * cols + c
      if (c < cols && !clue[i]) cur.push(i)
      else {
        if (cur.length >= 2) slots.push({ cells: cur, across: true })
        cur = []
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    let cur: number[] = []
    for (let r = 0; r <= rows; r++) {
      const i = r * cols + c
      if (r < rows && !clue[i]) cur.push(i)
      else {
        if (cur.length >= 2) slots.push({ cells: cur, across: false })
        cur = []
      }
    }
  }
  return slots
}

function fill(slots: Slot[], size: number, rng: Rng, budget: number) {
  const { byLen, byPos } = getIndex()
  if (slots.some((s) => !byLen.has(s.cells.length))) return null
  const grid: string[] = new Array(size).fill('')
  const assigned: (Entry | null)[] = slots.map(() => null)
  const used = new Set<string>()
  let nodes = 0

  const candidates = (s: Slot): number[] => {
    const len = s.cells.length
    const pos = byPos.get(len)!
    let best: number[] | null = null
    for (let k = 0; k < len; k++) {
      const l = grid[s.cells[k]]
      if (!l) continue
      const list = pos[k].get(l) ?? []
      if (!best || list.length < best.length) best = list
      if (!best.length) return []
    }
    const all = best ?? byLen.get(len)!.map((_, i) => i)
    const words = byLen.get(len)!
    return all.filter((i) => {
      const w = words[i].word
      if (used.has(w)) return false
      return s.cells.every((cell, k) => !grid[cell] || grid[cell] === w[k])
    })
  }

  const solve = (): boolean => {
    if (++nodes > budget) return false
    // Hueco más restringido primero.
    let bestSlot = -1
    let bestCands: number[] = []
    for (let i = 0; i < slots.length; i++) {
      if (assigned[i]) continue
      const c = candidates(slots[i])
      if (!c.length) return false
      if (bestSlot < 0 || c.length < bestCands.length) {
        bestSlot = i
        bestCands = c
        if (c.length === 1) break
      }
    }
    if (bestSlot < 0) return true
    const s = slots[bestSlot]
    const words = byLen.get(s.cells.length)!
    for (const ci of shuffle(bestCands, rng).slice(0, 12)) {
      const e = words[ci]
      const prev = s.cells.map((c) => grid[c])
      s.cells.forEach((c, k) => (grid[c] = e.word[k]))
      assigned[bestSlot] = e
      used.add(e.word)
      if (solve()) return true
      used.delete(e.word)
      assigned[bestSlot] = null
      s.cells.forEach((c, k) => (grid[c] = prev[k]))
    }
    return false
  }

  return solve() ? { grid, assigned: assigned as Entry[] } : null
}

export function generateDense(seed: number, difficulty: Difficulty): Puzzle | null {
  const rng = createRng(seed)
  const { rows, cols } = SIZES[difficulty]
  const start = Date.now()
  while (Date.now() - start < 4000) {
    const clue = makePattern(rows, cols, rng)
    if (!clue) continue
    const slots = slotsOf(clue, rows, cols)
    const res = fill(slots, rows * cols, rng, 4000)
    if (!res) continue
    const words: PlacedWord[] = slots.map((s, i) => {
      const e = res.assigned[i]
      return {
        word: e.word,
        clue: e.clues[Math.floor(rng() * e.clues.length)],
        row: Math.floor(s.cells[0] / cols),
        col: s.cells[0] % cols,
        across: s.across,
      }
    })
    return { rows, cols, grid: res.grid, words }
  }
  return null
}
