import { shuffle, type Rng } from '../../lib/random'
import type { Difficulty } from '../../lib/storage'

export const ALPHABET = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ']

/** Mayúsculas sin tildes, conservando la Ñ. */
export function clean(text: string): string {
  return text
    .toUpperCase()
    .replace(/Ñ/g, '\0')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\0/g, 'Ñ')
}

export function lettersOf(text: string): string[] {
  return [...clean(text)].filter((c) => ALPHABET.includes(c))
}

export interface CipherPuzzle {
  phrase: string
  /** Letra → número (1..27). */
  code: Record<string, number>
  /** Letras que se dan resueltas al empezar. */
  given: string[]
}

const REVEAL: Record<Difficulty, number> = { facil: 0.4, media: 0.2, dificil: 0.06 }

export function phraseFits(phrase: string, d: Difficulty): boolean {
  const n = lettersOf(phrase).length
  if (d === 'facil') return n <= 30
  if (d === 'dificil') return n >= 24
  return true
}

export function makePuzzle(phrase: string, difficulty: Difficulty, rng: Rng): CipherPuzzle {
  const numbers = shuffle(
    ALPHABET.map((_, i) => i + 1),
    rng,
  )
  const code: Record<string, number> = {}
  ALPHABET.forEach((ch, i) => (code[ch] = numbers[i]))
  const distinct = [...new Set(lettersOf(phrase))]
  const count = Math.max(difficulty === 'dificil' ? 1 : 2, Math.round(distinct.length * REVEAL[difficulty]))
  return { phrase, code, given: shuffle(distinct, rng).slice(0, count) }
}
