import { shuffle, type Rng } from '../../lib/random'
import { COUNTABLE, DECKS, GROUPS, type Group, type Thing } from './datos'
import { LONG_WORDS, SHORT_WORDS, type Word } from './palabras'

export type Level = 1 | 2 | 3

const pick = <T>(list: T[], rng: Rng): T => list[Math.floor(rng() * list.length)]

/** Elige sin repetir lo de la ronda anterior. */
function pickOther<T>(list: T[], last: T | undefined, rng: Rng): T {
  const rest = list.filter((x) => x !== last)
  return pick(rest.length ? rest : list, rng)
}

// ---------- Parejas ----------
export const PAIRS: Record<Level, number> = { 1: 3, 2: 4, 3: 6 }

export interface Deal {
  deck: Thing[]
  cards: Thing[]
}

export function dealPairs(level: Level, rng: Rng, last?: Deal): Deal {
  const deck = pickOther(DECKS, last?.deck, rng)
  const things = shuffle(deck, rng).slice(0, PAIRS[level])
  return { deck, cards: shuffle([...things, ...things], rng) }
}

// ---------- ¿Qué sobra? ----------
export interface OddRound {
  group: Group
  odd: Thing
  cards: Thing[]
}

export function oddRound(level: Level, rng: Rng, last?: OddRound): OddRound {
  const same = level === 2 ? 5 : 3
  const relatives = (g: Group) => GROUPS.filter((o) => o !== g && (o.world === g.world) === (level === 3))
  const groups = GROUPS.filter((g) => g.things.length >= same && relatives(g).length > 0)
  const group = pickOther(groups, last?.group, rng)
  const odd = pick(pick(relatives(group), rng).things, rng)
  return { group, odd, cards: shuffle([odd, ...shuffle(group.things, rng).slice(0, same)], rng) }
}

// ---------- Contar ----------
export const COUNT_RANGE: Record<Level, [number, number]> = { 1: [1, 10], 2: [8, 20], 3: [20, 40] }

export interface NumberRound {
  thing: Thing
  /** Respuesta correcta. */
  n: number
  options: number[]
  /** Solo en Sumar y restar. */
  sum?: { a: number; b: number; op: '+' | '−' }
}

function numberOptions(n: number, min: number, max: number, rng: Rng): number[] {
  const near = []
  for (let x = Math.max(min, n - 3); x <= Math.min(max, n + 3); x++) if (x !== n) near.push(x)
  return [n, ...shuffle(near, rng).slice(0, 2)].sort((a, b) => a - b)
}

export function countRound(level: Level, rng: Rng, last?: NumberRound): NumberRound {
  const [min, max] = COUNT_RANGE[level]
  const all = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const n = pickOther(all, last?.n, rng)
  return { thing: pickOther(COUNTABLE, last?.thing, rng), n, options: numberOptions(n, min, max, rng) }
}

// ---------- Sumar y restar ----------
/** Mayor cantidad que aparece en la cuenta. */
export const SUM_MAX: Record<Level, number> = { 1: 6, 2: 10, 3: 20 }

export function sumRound(level: Level, rng: Rng, last?: NumberRound): NumberRound {
  const max = SUM_MAX[level]
  const least = { 1: 2, 2: 5, 3: 10 }[level]
  // `total` es el resultado de la suma o la cantidad de la que se resta.
  const total = least + Math.floor(rng() * (max - least + 1))
  const part = 1 + Math.floor(rng() * (total - 1))
  const plus = rng() < 0.5
  const sum = { a: plus ? total - part : total, b: part, op: plus ? '+' : '−' } as const
  const old = last?.sum
  if (old && old.a === sum.a && old.b === sum.b && old.op === sum.op) return sumRound(level, rng, last)
  const n = plus ? total : total - part
  return { thing: pickOther(COUNTABLE, last?.thing, rng), n, options: numberOptions(n, 0, max, rng), sum }
}

// ---------- Leer ----------
export type ReadRound =
  /** Leer una palabra (o «la vaca y el pato») y tocar su dibujo. */
  | { kind: 'elegir'; words: Word[]; options: Word[][] }
  /** Ver un dibujo y ordenar sus sílabas. */
  | { kind: 'formar'; words: [Word]; pieces: string[] }

export function readRound(level: Level, rng: Rng, last?: ReadRound): ReadRound {
  const fresh = (list: Word[]) => shuffle(list.filter((w) => !last?.words.includes(w)), rng)
  if (level === 1) {
    const three = fresh(SHORT_WORDS).slice(0, 3)
    return { kind: 'elegir', words: [three[0]], options: shuffle(three.map((w) => [w]), rng) }
  }
  if (level === 2) {
    const word = fresh([...SHORT_WORDS, ...LONG_WORDS].filter((w) => w.syllables.length > 1))[0]
    const extra = shuffle(SHORT_WORDS.flatMap((w) => w.syllables), rng).filter((s) => !word.syllables.includes(s))
    const pieces = [...word.syllables, ...extra.slice(0, Math.max(0, 3 - word.syllables.length))]
    return { kind: 'formar', words: [word], pieces: shuffle(pieces, rng) }
  }
  const [a, b, c, d] = fresh([...SHORT_WORDS, ...LONG_WORDS])
  return { kind: 'elegir', words: [a, b], options: shuffle([[a, b], [a, c], [d, b]], rng) }
}
