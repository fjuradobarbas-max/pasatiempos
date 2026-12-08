import type { Difficulty } from '../../lib/storage'

export type Mark = 'ok' | 'near' | 'no'

export const LENGTH: Record<Difficulty, number> = { facil: 4, media: 5, dificil: 6 }
export const MAX_TRIES = 6

/** Quita tildes y diéresis, pero conserva la ñ. */
export function normalize(word: string): string {
  return word
    .toLowerCase()
    .replace(/ñ/g, '\0')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\0/g, 'ñ')
}

/** Colorea un intento como en los juegos de adivinar palabras, respetando letras repetidas. */
export function score(guess: string, answer: string): Mark[] {
  const g = [...guess]
  const a = [...answer]
  const marks: Mark[] = g.map(() => 'no')
  const left = new Map<string, number>()
  g.forEach((ch, i) => {
    if (ch === a[i]) marks[i] = 'ok'
    else left.set(a[i], (left.get(a[i]) ?? 0) + 1)
  })
  g.forEach((ch, i) => {
    if (marks[i] === 'ok') return
    const n = left.get(ch) ?? 0
    if (n > 0) {
      marks[i] = 'near'
      left.set(ch, n - 1)
    }
  })
  return marks
}

export interface WordLists {
  solutions: string[]
  valid: Set<string>
}

let cache: Record<number, WordLists> | null = null

export async function loadWords(): Promise<Record<number, WordLists>> {
  if (cache) return cache
  const data = (await import('./words.json')).default as Record<
    string,
    { solutions: string[]; valid: string[] }
  >
  cache = {}
  for (const [len, v] of Object.entries(data)) {
    cache[Number(len)] = { solutions: v.solutions, valid: new Set(v.valid) }
  }
  return cache
}
