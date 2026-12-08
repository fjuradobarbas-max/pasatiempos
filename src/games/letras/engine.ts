import { shuffle, type Rng } from '../../lib/random'
import type { Difficulty } from '../../lib/storage'

export const SIZE = 11
export const CENTER = Math.floor(SIZE / 2) * SIZE + Math.floor(SIZE / 2)

/** Valor de cada letra (propio de este juego). */
export const VALUES: Record<string, number> = {
  a: 1, e: 1, o: 1, i: 1, s: 1, n: 1, r: 1, l: 1, u: 1, t: 1,
  d: 2, g: 2, c: 3, m: 3, b: 3, p: 3,
  h: 4, f: 4, v: 4, y: 4,
  q: 6, j: 8, ñ: 8, x: 8, z: 9, k: 9, w: 9,
}

/** Cuántas fichas hay de cada letra en la bolsa. */
const COUNTS: Record<string, number> = {
  a: 12, e: 12, o: 9, i: 6, s: 6, n: 5, r: 6, l: 4, u: 5, t: 4,
  d: 5, g: 2, c: 4, m: 2, b: 2, p: 2,
  h: 2, f: 1, v: 1, y: 1,
  q: 1, j: 1, ñ: 1, x: 1, z: 1,
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])

export type Bonus = '' | 'DL' | 'TL' | 'DP' | 'TP'

/** Casillas especiales, simétricas. DL/TL: letra doble/triple. DP/TP: palabra doble/triple. */
export const BONUS: Bonus[] = (() => {
  const b: Bonus[] = new Array(SIZE * SIZE).fill('')
  const set = (r: number, c: number, v: Bonus) => {
    for (const [rr, cc] of [
      [r, c],
      [c, r],
      [SIZE - 1 - r, c],
      [c, SIZE - 1 - r],
      [r, SIZE - 1 - c],
      [SIZE - 1 - c, r],
      [SIZE - 1 - r, SIZE - 1 - c],
      [SIZE - 1 - c, SIZE - 1 - r],
    ])
      b[rr * SIZE + cc] = v
  }
  set(0, 0, 'TP')
  set(0, 5, 'DL')
  set(1, 1, 'DP')
  set(2, 2, 'DP')
  set(0, 3, 'TL')
  set(3, 3, 'DL')
  set(1, 5, 'TL')
  set(2, 6, 'DL')
  set(4, 4, 'DL')
  b[CENTER] = 'DP'
  return b
})()

export interface Rules {
  turns: number
  rack: number
  /** Repartir atriles equilibrados (vocales y consonantes). */
  balanced: boolean
}

export const RULES: Record<Difficulty, Rules> = {
  facil: { turns: 15, rack: 8, balanced: true },
  media: { turns: 12, rack: 7, balanced: true },
  dificil: { turns: 10, rack: 7, balanced: false },
}

export function newBag(rng: Rng): string[] {
  const bag: string[] = []
  for (const [l, n] of Object.entries(COUNTS)) for (let i = 0; i < n; i++) bag.push(l)
  return shuffle(bag, rng)
}

/** Rellena el atril sacando de la bolsa. Devuelve [atril, bolsa]. */
export function refill(rack: string[], bag: string[], rules: Rules, rng: Rng): [string[], string[]] {
  const r = rack.slice()
  let b = bag.slice()
  while (r.length < rules.rack && b.length) {
    if (rules.balanced) {
      const vowels = r.filter((l) => VOWELS.has(l)).length
      const needVowel = vowels < 2
      const tooManyVowels = vowels >= Math.ceil(rules.rack * 0.6)
      const idx = b.findIndex((l) => (needVowel ? VOWELS.has(l) : tooManyVowels ? !VOWELS.has(l) : true))
      const take = idx >= 0 ? idx : 0
      r.push(b[take])
      b = [...b.slice(0, take), ...b.slice(take + 1)]
    } else {
      r.push(b.pop()!)
    }
  }
  return [r, shuffle(b, rng)]
}

export function decodeDictionary(text: string): Set<string> {
  const out = new Set<string>()
  let prev = ''
  for (const line of text.split('\n')) {
    if (!line) continue
    const k = line.charCodeAt(0) - 48
    prev = prev.slice(0, k) + line.slice(1)
    out.add(prev)
  }
  return out
}

/** Tablero: letra o '' por casilla. */
export type Board = string[]

export interface Placement {
  index: number
  letter: string
}

export interface MoveResult {
  ok: boolean
  error?: string
  words?: { word: string; score: number }[]
  score?: number
}

const at = (r: number, c: number) => r * SIZE + c

/**
 * Valida una jugada y calcula su puntuación.
 * `firstMove` exige pasar por la casilla central.
 */
export function evaluate(board: Board, placed: Placement[], dict: Set<string>, rackSize: number): MoveResult {
  if (!placed.length) return { ok: false, error: 'Coloca alguna letra' }
  const rows = new Set(placed.map((p) => Math.floor(p.index / SIZE)))
  const cols = new Set(placed.map((p) => p.index % SIZE))
  if (rows.size > 1 && cols.size > 1) return { ok: false, error: 'Las letras deben ir en una sola línea' }
  const b = board.slice()
  for (const p of placed) b[p.index] = p.letter
  const firstMove = board.every((x) => !x)
  if (firstMove && !placed.some((p) => p.index === CENTER))
    return { ok: false, error: 'La primera palabra debe pasar por la estrella' }

  // Dirección principal: horizontal si todas en la misma fila (o una sola letra con vecinos en fila).
  let horizontal = rows.size === 1
  if (placed.length === 1) {
    const i = placed[0].index
    const c = i % SIZE
    horizontal = (c > 0 && !!b[i - 1]) || (c < SIZE - 1 && !!b[i + 1])
  }
  const dr = horizontal ? 0 : 1
  const dc = horizontal ? 1 : 0

  // Comprobar que no hay huecos entre las letras colocadas.
  const sorted = placed.map((p) => p.index).sort((a, z) => a - z)
  const step = horizontal ? 1 : SIZE
  for (let i = sorted[0]; i <= sorted[sorted.length - 1]; i += step) {
    if (!b[i]) return { ok: false, error: 'No puede haber huecos en la palabra' }
  }

  const placedSet = new Set(placed.map((p) => p.index))
  const readWord = (start: number, rStep: number, cStep: number) => {
    let r = Math.floor(start / SIZE)
    let c = start % SIZE
    while (r - rStep >= 0 && c - cStep >= 0 && b[at(r - rStep, c - cStep)]) {
      r -= rStep
      c -= cStep
    }
    const cells: number[] = []
    while (r < SIZE && c < SIZE && b[at(r, c)]) {
      cells.push(at(r, c))
      r += rStep
      c += cStep
    }
    return cells
  }
  const scoreCells = (cells: number[]) => {
    let sum = 0
    let mult = 1
    for (const i of cells) {
      let v = VALUES[b[i]] ?? 0
      if (placedSet.has(i)) {
        const bonus = BONUS[i]
        if (bonus === 'DL') v *= 2
        if (bonus === 'TL') v *= 3
        if (bonus === 'DP') mult *= 2
        if (bonus === 'TP') mult *= 3
      }
      sum += v
    }
    return sum * mult
  }

  const words: { word: string; score: number; cells: number[] }[] = []
  const main = readWord(sorted[0], dr, dc)
  if (main.length > 1) words.push({ word: main.map((i) => b[i]).join(''), score: scoreCells(main), cells: main })
  for (const p of placed) {
    const cross = readWord(p.index, dc, dr)
    if (cross.length > 1) words.push({ word: cross.map((i) => b[i]).join(''), score: scoreCells(cross), cells: cross })
  }
  if (!words.length) return { ok: false, error: 'La palabra debe tener al menos 2 letras' }

  if (!firstMove) {
    const touches = words.some((w) => w.cells.some((i) => !placedSet.has(i)))
    if (!touches) return { ok: false, error: 'La palabra debe tocar las que ya hay' }
  }

  const invalid = words.filter((w) => !dict.has(w.word))
  if (invalid.length) return { ok: false, error: `«${invalid[0].word.toUpperCase()}» no está en el diccionario` }

  let score = words.reduce((s, w) => s + w.score, 0)
  if (placed.length >= rackSize) score += 25 // ¡Todas las letras del atril!
  return { ok: true, words: words.map(({ word, score: s }) => ({ word, score: s })), score }
}

function countLetters(letters: string[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const l of letters) m.set(l, (m.get(l) ?? 0) + 1)
  return m
}

/**
 * Busca una buena jugada: palabras que usan letras del atril y, como mucho, una letra del tablero.
 * No es exhaustiva, pero es rápida y suficiente para pistas y soluciones.
 */
export function findBestMove(board: Board, rack: string[], dict: Set<string>, rackSize: number) {
  const rackCount = countLetters(rack)
  const firstMove = board.every((x) => !x)
  const boardLetters = new Set(board.filter((x) => x))
  let best: { placed: Placement[]; score: number; word: string } | null = null

  const tryPlacement = (word: string, start: number, horizontal: boolean) => {
    const step = horizontal ? 1 : SIZE
    const r0 = Math.floor(start / SIZE)
    const c0 = start % SIZE
    if (horizontal ? c0 + word.length > SIZE : r0 + word.length > SIZE) return
    // Las casillas justo antes y después deben estar vacías.
    const before = horizontal ? (c0 > 0 ? start - 1 : -1) : r0 > 0 ? start - SIZE : -1
    const endIdx = start + step * (word.length - 1)
    const after = horizontal
      ? (endIdx % SIZE) < SIZE - 1
        ? endIdx + 1
        : -1
      : Math.floor(endIdx / SIZE) < SIZE - 1
        ? endIdx + SIZE
        : -1
    if ((before >= 0 && board[before]) || (after >= 0 && board[after])) return
    const placed: Placement[] = []
    const need = new Map(rackCount)
    for (let k = 0; k < word.length; k++) {
      const i = start + step * k
      if (board[i]) {
        if (board[i] !== word[k]) return
      } else {
        const n = need.get(word[k]) ?? 0
        if (!n) return
        need.set(word[k], n - 1)
        placed.push({ index: i, letter: word[k] })
      }
    }
    if (!placed.length || placed.length === word.length + 1) return
    const res = evaluate(board, placed, dict, rackSize)
    if (res.ok && (!best || res.score! > best.score)) best = { placed, score: res.score!, word }
  }

  for (const word of dict) {
    if (word.length > rack.length + 1) continue
    // ¿Se puede formar con el atril más, como mucho, una letra del tablero?
    const need = new Map(rackCount)
    let extra: string | null = null
    let ok = true
    for (const ch of word) {
      const n = need.get(ch) ?? 0
      if (n) need.set(ch, n - 1)
      else if (!extra && !firstMove && boardLetters.has(ch)) extra = ch
      else {
        ok = false
        break
      }
    }
    if (!ok) continue
    if (firstMove) {
      for (let k = 0; k < word.length; k++) {
        tryPlacement(word, CENTER - k, true)
      }
      continue
    }
    // Probar colocando la palabra a través de cada letra del tablero que coincida.
    for (let i = 0; i < board.length; i++) {
      const l = board[i]
      if (!l || (extra && l !== extra)) continue
      for (let k = 0; k < word.length; k++) {
        if (word[k] !== l) continue
        const r = Math.floor(i / SIZE)
        const c = i % SIZE
        if (c - k >= 0) tryPlacement(word, i - k, true)
        if (r - k >= 0) tryPlacement(word, i - k * SIZE, false)
      }
    }
  }
  return best as { placed: Placement[]; score: number; word: string } | null
}
