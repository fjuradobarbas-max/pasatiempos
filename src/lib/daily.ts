import { fingerprint, load, save, type Difficulty } from './storage'

/** Fecha local de hoy, AAAA-MM-DD. */
export function todayKey(): string {
  const d = new Date()
  const p = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Semilla igual para toda la familia: depende solo de la fecha, el juego y la dificultad. */
export function dailySeed(game: string, difficulty: Difficulty, date = todayKey()): number {
  return parseInt(fingerprint(`${date}|${game}|${difficulty}|pasatiempos`), 36) >>> 0
}

export interface DailyDone {
  /** Marca conseguida, o null si se vio la solución o se perdió. */
  value: number | null
}

const key = (game: string, d: Difficulty, date: string) => `daily:${game}:${d}:${date}`

export function dailyDone(game: string, d: Difficulty, date = todayKey()): DailyDone | null {
  return load<DailyDone | null>(key(game, d, date), null)
}

export function markDailyDone(game: string, d: Difficulty, value: number | null, date = todayKey()): void {
  save(key(game, d, date), { value })
}
