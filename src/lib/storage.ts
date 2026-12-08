// Pequeña capa sobre localStorage para guardar progreso y evitar repeticiones.
const PREFIX = 'pasatiempos:'

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Almacenamiento lleno o no disponible: se ignora.
  }
}

export function remove(key: string): void {
  localStorage.removeItem(PREFIX + key)
}

/** Huella corta de un texto (FNV-1a) para recordar partidas ya jugadas. */
export function fingerprint(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

const MAX_HISTORY = 5000

export function wasPlayed(game: string, print: string): boolean {
  return load<string[]>(`played:${game}`, []).includes(print)
}

export function markPlayed(game: string, print: string): void {
  const list = load<string[]>(`played:${game}`, [])
  if (list.includes(print)) return
  list.push(print)
  save(`played:${game}`, list.slice(-MAX_HISTORY))
}

export type Difficulty = 'facil' | 'media' | 'dificil'

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  facil: 'Fácil',
  media: 'Media',
  dificil: 'Difícil',
}

export interface Result {
  game: string
  difficulty: Difficulty
  /** Puntuación principal (en sudoku, segundos). */
  value: number
  date: number
  helped: boolean
  /** Fecha del reto del día, si la partida lo era. */
  daily?: string
}

type ResultListener = (r: Result) => void
let listener: ResultListener | null = null

/** Permite enviar cada resultado al ranking familiar sin acoplar los juegos a Firebase. */
export function onResult(fn: ResultListener): void {
  listener = fn
}

export function addResult(r: Result): void {
  if (r.daily) save(`daily:${r.game}:${r.difficulty}:${r.daily}`, { value: r.value })
  const list = load<Result[]>('results', [])
  list.push(r)
  save('results', list.slice(-2000))
  listener?.(r)
}

export function getResults(game: string, difficulty?: Difficulty): Result[] {
  return load<Result[]>('results', []).filter(
    (r) => r.game === game && (!difficulty || r.difficulty === difficulty),
  )
}
