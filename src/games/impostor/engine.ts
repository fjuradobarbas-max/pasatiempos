import { shuffle, type Rng } from '../../lib/random'
import { fingerprint } from '../../lib/storage'
import type { Category, WordGroup } from './palabras'

export type Mode = 'clasico' | 'pista' | 'infiltrado' | 'varios' | 'caos'

export interface ModeInfo {
  id: Mode
  name: string
  emoji: string
  description: string
  minPlayers: number
}

export const MODES: ModeInfo[] = [
  { id: 'clasico', name: 'Clásico', emoji: '🕵️', description: 'Un impostor que no sabe la palabra', minPlayers: 3 },
  { id: 'pista', name: 'Con pista', emoji: '💡', description: 'El impostor recibe una pista', minPlayers: 3 },
  {
    id: 'infiltrado',
    name: 'Infiltrado',
    emoji: '🎭',
    description: 'El impostor recibe una palabra parecida y no sabe que lo es',
    minPlayers: 3,
  },
  { id: 'varios', name: 'Varios impostores', emoji: '👥', description: 'Tú eliges cuántos hay', minPlayers: 5 },
  {
    id: 'caos',
    name: 'Caos',
    emoji: '🌪️',
    description: 'Nadie sabe cuántos impostores hay. ¡Puede que ninguno, o que todos!',
    minPlayers: 3,
  },
]

export function modeById(id: Mode): ModeInfo {
  return MODES.find((m) => m.id === id)!
}

export interface Round {
  mode: Mode
  players: string[]
  /** Posiciones de los impostores en la lista de jugadores. */
  impostors: number[]
  word: string
  /** Palabra parecida que recibe el infiltrado. */
  decoy: string
  hint: string
  category: string
  /** Quién da la primera pista. */
  starter: number
}

/** Los impostores siempre son minoría. */
export function maxImpostors(players: number): number {
  return Math.max(1, Math.floor((players - 1) / 2))
}

export function impostorCount(mode: Mode, players: number, chosen: number, rng: Rng): number {
  if (mode === 'varios') return Math.min(Math.max(2, chosen), maxImpostors(players))
  if (mode !== 'caos') return 1
  const r = rng()
  if (r < 0.1) return 0
  if (r < 0.15) return players
  return 1 + Math.floor(rng() * maxImpostors(players))
}

interface Candidate {
  category: Category
  group: WordGroup
  word: string
}

/**
 * Elige una palabra que no haya salido. Primero sortea la categoría, para que las
 * que tienen menos palabras salgan tanto como las demás. Si ya han salido todas,
 * vuelve a empezar (`restart`).
 */
export function pickWord(categories: Category[], played: Set<string>, rng: Rng): Candidate & { restart: boolean } {
  const pools = categories.map((category) =>
    category.groups.flatMap((group) => group.words.map((word): Candidate => ({ category, group, word }))),
  )
  const fresh = pools.map((p) => p.filter((c) => !played.has(fingerprint(c.word)))).filter((p) => p.length > 0)
  const restart = fresh.length === 0
  const from = restart ? pools : fresh
  const pool = from[Math.floor(rng() * from.length)]
  return { ...pool[Math.floor(rng() * pool.length)], restart }
}

export function createRound(
  options: { mode: Mode; players: string[]; impostors: number; categories: Category[]; played: Set<string> },
  rng: Rng,
): { round: Round; restart: boolean } {
  const { mode, players, categories, played } = options
  const { category, group, word, restart } = pickWord(categories, played, rng)
  const others = group.words.filter((w) => w !== word)
  const order = shuffle(players.map((_, i) => i), rng)
  const round: Round = {
    mode,
    players,
    impostors: order.slice(0, impostorCount(mode, players.length, options.impostors, rng)).sort((a, b) => a - b),
    word,
    decoy: others[Math.floor(rng() * others.length)],
    hint: group.hint,
    category: category.name,
    starter: Math.floor(rng() * players.length),
  }
  return { round, restart }
}

/** Lo que ve cada jugador al mirar el móvil. */
export interface SecretCard {
  title: string
  main: string
  note: string
}

export function cardFor(round: Round, player: number): SecretCard {
  const impostor = round.impostors.includes(player)
  // El infiltrado ve exactamente lo mismo que los demás, salvo la palabra.
  if (round.mode === 'infiltrado') {
    return {
      title: 'Tu palabra es',
      main: impostor ? round.decoy : round.word,
      note: 'Alguien tiene una palabra parecida. ¡Puedes ser tú!',
    }
  }
  if (!impostor) return { title: 'La palabra es', main: round.word, note: 'Da una pista sin que se note demasiado.' }
  return {
    title: 'No sabes la palabra',
    main: 'Eres el impostor',
    note: round.mode === 'pista' ? `Tu pista: ${round.hint}` : 'Disimula y descubre cuál es.',
  }
}

/** El grupo acierta solo si señala a todos los impostores y a nadie más. */
export function isCaught(round: Round, accused: number[]): boolean {
  return accused.length === round.impostors.length && round.impostors.every((i) => accused.includes(i))
}

/** El impostor descubierto puede salvarse si adivina la palabra (si alguien la sabía). */
export function canGuess(round: Round): boolean {
  return round.impostors.length > 0 && round.impostors.length < round.players.length
}
