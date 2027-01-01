import { shuffle, type Rng } from '../../lib/random'

/** El bingo español: bolas del 1 al 90. */
export const BOLAS = 90

export interface Partida {
  /** Las 90 bolas, ya barajadas. */
  orden: number[]
  /** Cuántas han salido. */
  sacadas: number
}

export function nuevaPartida(rng: Rng): Partida {
  return { orden: shuffle(Array.from({ length: BOLAS }, (_, i) => i + 1), rng), sacadas: 0 }
}

export const terminada = (p: Partida) => p.sacadas >= BOLAS

export const sacar = (p: Partida): Partida => (terminada(p) ? p : { ...p, sacadas: p.sacadas + 1 })

/** Las bolas que han salido, de la primera a la última. */
export const salidas = (p: Partida): number[] => p.orden.slice(0, p.sacadas)

const HASTA_29 =
  'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(
    ' ',
  )
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']

export function enLetra(n: number): string {
  if (n < 30) return HASTA_29[n]
  const unidad = n % 10
  return DECENAS[Math.floor(n / 10)] + (unidad ? ` y ${HASTA_29[unidad]}` : '')
}

/** Lo que canta la voz: el número y sus cifras, para no confundir sesenta con setenta. */
export function canto(n: number): string {
  if (n < 10) return enLetra(n)
  return `${enLetra(n)}. ${[...String(n)].map((c) => enLetra(Number(c))).join(', ')}.`
}
