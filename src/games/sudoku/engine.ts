import { createRng, shuffle, type Rng } from '../../lib/random'
import type { Difficulty } from '../../lib/storage'

/** Tablero de 81 casillas; 0 = vacía. */
export type Grid = number[]

const ROW = (i: number) => Math.floor(i / 9)
const COL = (i: number) => i % 9
const BOX = (i: number) => Math.floor(ROW(i) / 3) * 3 + Math.floor(COL(i) / 3)

/** Para cada casilla, las 20 casillas con las que comparte fila, columna o caja. */
export const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const out: number[] = []
  for (let j = 0; j < 81; j++) {
    if (j !== i && (ROW(j) === ROW(i) || COL(j) === COL(i) || BOX(j) === BOX(i))) out.push(j)
  }
  return out
})

const UNITS: number[][] = (() => {
  const units: number[][] = []
  for (let k = 0; k < 9; k++) {
    units.push(Array.from({ length: 9 }, (_, c) => k * 9 + c))
    units.push(Array.from({ length: 9 }, (_, r) => r * 9 + k))
    const br = Math.floor(k / 3) * 3
    const bc = (k % 3) * 3
    units.push(Array.from({ length: 9 }, (_, n) => (br + Math.floor(n / 3)) * 9 + bc + (n % 3)))
  }
  return units
})()

function candidates(grid: Grid, i: number): number {
  let used = 0
  for (const p of PEERS[i]) if (grid[p]) used |= 1 << grid[p]
  return ~used & 0x3fe // bits 1..9
}

function bitCount(n: number): number {
  let c = 0
  while (n) {
    n &= n - 1
    c++
  }
  return c
}

/** Cuenta soluciones hasta `limit` (backtracking eligiendo la casilla más restringida). */
export function countSolutions(grid: Grid, limit = 2): number {
  const g = grid.slice()
  let count = 0
  const solve = (): boolean => {
    let best = -1
    let bestMask = 0
    let bestCount = 10
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue
      const m = candidates(g, i)
      const c = bitCount(m)
      if (c === 0) return false
      if (c < bestCount) {
        best = i
        bestMask = m
        bestCount = c
        if (c === 1) break
      }
    }
    if (best === -1) {
      count++
      return count >= limit
    }
    for (let d = 1; d <= 9; d++) {
      if (bestMask & (1 << d)) {
        g[best] = d
        if (solve()) return true
      }
    }
    g[best] = 0
    return false
  }
  solve()
  return count
}

function fullGrid(rng: Rng): Grid {
  const g: Grid = new Array(81).fill(0)
  const fill = (i: number): boolean => {
    if (i === 81) return true
    const mask = candidates(g, i)
    for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) {
      if (mask & (1 << d)) {
        g[i] = d
        if (fill(i + 1)) return true
      }
    }
    g[i] = 0
    return false
  }
  fill(0)
  return g
}

/**
 * Resuelve solo con técnicas humanas sencillas.
 * level 1: únicos desnudos (una casilla con un solo candidato).
 * level 2: además, únicos ocultos (un número que solo cabe en un sitio de una unidad).
 * Devuelve true si llega a la solución completa.
 */
function solvableWith(grid: Grid, level: 1 | 2): boolean {
  const g = grid.slice()
  let progress = true
  while (progress) {
    progress = false
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue
      const m = candidates(g, i)
      if (bitCount(m) === 1) {
        g[i] = Math.log2(m)
        progress = true
      }
    }
    if (progress || level < 2) continue
    for (const unit of UNITS) {
      for (let d = 1; d <= 9; d++) {
        let spot = -1
        let n = 0
        for (const i of unit) {
          if (g[i] === d) {
            n = -1
            break
          }
          if (!g[i] && candidates(g, i) & (1 << d)) {
            spot = i
            n++
          }
        }
        if (n === 1) {
          g[spot] = d
          progress = true
        }
      }
    }
  }
  return g.every((v) => v !== 0)
}

const TARGET_CLUES: Record<Difficulty, number> = { facil: 38, media: 30, dificil: 24 }

export interface Puzzle {
  seed: number
  difficulty: Difficulty
  puzzle: Grid
  solution: Grid
}

function attempt(rng: Rng, difficulty: Difficulty): { puzzle: Grid; solution: Grid } {
  const solution = fullGrid(rng)
  const puzzle = solution.slice()
  const target = TARGET_CLUES[difficulty]
  let clues = 81

  // Se quitan números por parejas simétricas mientras la solución siga siendo única
  // y, en fácil/media, resoluble con técnicas sencillas.
  for (const i of shuffle(Array.from({ length: 41 }, (_, k) => k), rng)) {
    if (clues <= target) break
    const j = 80 - i
    const backup = [puzzle[i], puzzle[j]]
    puzzle[i] = 0
    puzzle[j] = 0
    const removed = i === j ? 1 : 2
    let ok = countSolutions(puzzle, 2) === 1
    if (ok && difficulty === 'facil') ok = solvableWith(puzzle, 1)
    if (ok && difficulty === 'media') ok = solvableWith(puzzle, 2)
    if (ok) {
      clues -= removed
    } else {
      puzzle[i] = backup[0]
      puzzle[j] = backup[1]
    }
  }

  return { puzzle, solution }
}

export function generate(seed: number, difficulty: Difficulty): Puzzle {
  const rng = createRng(seed)
  if (difficulty !== 'dificil') return { seed, difficulty, ...attempt(rng, difficulty) }
  // En difícil se prueban varios tableros y se elige el que exige técnicas avanzadas
  // y tiene menos pistas.
  let best: { puzzle: Grid; solution: Grid } | null = null
  let bestScore = Infinity
  for (let k = 0; k < 12; k++) {
    const a = attempt(rng, difficulty)
    const clues = a.puzzle.filter((v) => v).length
    const score = clues - (solvableWith(a.puzzle, 2) ? 0 : 10)
    if (score < bestScore) {
      best = a
      bestScore = score
    }
  }
  return { seed, difficulty, ...best! }
}

/** Huella de un tablero, para no repetir partidas. */
export function gridKey(g: Grid): string {
  return g.join('')
}
