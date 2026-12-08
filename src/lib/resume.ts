import { todayKey } from './daily'
import { load, remove, save } from './storage'

interface Resumable {
  status: string
  daily?: string
  savedAt?: number
}

/** Cada juego guarda dos partidas: la libre y la del reto del día. */
const keyFor = (base: string, s: { daily?: string }) => (s.daily ? `${base}:daily` : base)

export function persistGame<T extends Resumable>(base: string, s: T): void {
  save(keyFor(base, s), { ...s, savedAt: Date.now() })
}

export function clearGame(base: string, s: { daily?: string }): void {
  remove(keyFor(base, s))
}

/** Partidas a medias que se pueden continuar (la del reto, solo si es de hoy). */
export function resumable<T extends Resumable>(base: string): T[] {
  const list = [load<T | null>(base, null), load<T | null>(`${base}:daily`, null)].filter(
    (s): s is T => !!s && s.status === 'playing' && (!s.daily || s.daily === todayKey()),
  )
  return list.sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))
}

/** La última partida que se dejó a medias, para retomarla al entrar. */
export function latestGame<T extends Resumable>(base: string): T | null {
  return resumable<T>(base)[0] ?? null
}
