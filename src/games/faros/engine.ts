import { shuffle, type Rng } from '../../lib/random'
import { fingerprint } from '../../lib/storage'
import type { CategoriaId } from './categorias'
import type { Pregunta } from './preguntas'
import { PUERTO, TABLERO, destinos } from './tablero'

export const MIN_EQUIPOS = 2
/** Pistas de cada equipo para toda la partida. */
export const PISTAS = 3
export const FICHAS = ['🐙', '🐬', '🦀', '🐢', '🐧', '🦈', '🐳', '🦭']
export const MAX_EQUIPOS = FICHAS.length

export interface Equipo {
  nombre: string
  ficha: string
  casilla: number
  faros: CategoriaId[]
  pistas: number
}

export interface Partida {
  equipos: Equipo[]
  turno: number
  /** Cuántos faros hay que encender antes de volver al puerto. */
  meta: number
  /** tirar → mover → (elegir) → preguntar → tirar… */
  fase: 'tirar' | 'mover' | 'elegir' | 'preguntar' | 'fin'
  dado: number | null
  pregunta: (Pregunta & { categoria: CategoriaId; /** Solo si se ha gastado una pista. */ opciones?: string[] }) | null
  /** Lo último que ha pasado, para contarlo en pantalla. */
  aviso: string
}

export function nuevaPartida(nombres: string[], meta: number, rng: Rng): Partida {
  return {
    equipos: nombres.map((nombre, i) => ({ nombre, ficha: FICHAS[i], casilla: PUERTO, faros: [], pistas: PISTAS })),
    turno: Math.floor(rng() * nombres.length),
    meta,
    fase: 'tirar',
    dado: null,
    pregunta: null,
    aviso: 'Sorteo hecho: este equipo sale primero.',
  }
}

export const equipoActual = (p: Partida) => p.equipos[p.turno]
export const completo = (p: Partida, e: Equipo) => e.faros.length >= p.meta
/** Está en el puerto con todos los faros: se juega la partida. */
export const esFinal = (p: Partida) =>
  (p.fase === 'elegir' || p.fase === 'preguntar') &&
  equipoActual(p).casilla === PUERTO &&
  completo(p, equipoActual(p))

export function tirar(p: Partida, rng: Rng): Partida {
  if (p.fase !== 'tirar') return p
  return { ...p, fase: 'mover', dado: 1 + Math.floor(rng() * 6), aviso: '' }
}

const cambiarEquipo = (p: Partida, cambio: Partial<Equipo>) =>
  p.equipos.map((e, i) => (i === p.turno ? { ...e, ...cambio } : e))

/** Mueve la ficha. Si la casilla tiene categoría, la fase `elegir` se salta con `preguntar`. */
export function mover(p: Partida, destino: number): Partida {
  if (p.fase !== 'mover' || !p.dado || !destinos(equipoActual(p).casilla, p.dado).has(destino)) return p
  const movida = { ...p, equipos: cambiarEquipo(p, { casilla: destino }) }
  if (TABLERO[destino].tipo === 'viento')
    return { ...movida, fase: 'tirar', dado: null, aviso: '¡Viento a favor! Vuelve a tirar.' }
  return { ...movida, fase: 'elegir' }
}

/** La categoría que impone la casilla, o nada si hay que elegirla (en el puerto). */
export function categoriaDeCasilla(casilla: number): CategoriaId | null {
  const c = TABLERO[casilla]
  return 'categoria' in c ? c.categoria : null
}

export function preguntar(p: Partida, categoria: CategoriaId, pregunta: Pregunta): Partida {
  if (p.fase !== 'elegir') return p
  return { ...p, fase: 'preguntar', pregunta: { ...pregunta, categoria } }
}

/** La respuesta sin la aclaración entre paréntesis, que delataría la opción buena. */
export const respuestaCorta = (q: Pregunta) => q.respuesta.replace(/ \(.*\)$/, '')

/** Gasta una pista del equipo: la pregunta pasa a tener cuatro opciones. */
export function pedirPista(p: Partida, rng: Rng): Partida {
  const { pistas } = equipoActual(p)
  if (p.fase !== 'preguntar' || !p.pregunta || p.pregunta.opciones || pistas < 1) return p
  return {
    ...p,
    equipos: cambiarEquipo(p, { pistas: pistas - 1 }),
    pregunta: { ...p.pregunta, opciones: shuffle([respuestaCorta(p.pregunta), ...p.pregunta.falsas], rng) },
  }
}

export function responder(p: Partida, acierto: boolean): Partida {
  if (p.fase !== 'preguntar' || !p.pregunta) return p
  const equipo = equipoActual(p)
  const limpia = { ...p, fase: 'tirar' as const, dado: null, pregunta: null }
  if (!acierto) {
    const aviso = esFinal(p)
      ? `${equipo.nombre} tendrá que salir del puerto y volver a entrar.`
      : `${equipo.nombre} ha fallado. Cambio de turno.`
    return { ...limpia, turno: (p.turno + 1) % p.equipos.length, aviso }
  }
  if (esFinal(p)) return { ...limpia, fase: 'fin', aviso: '' }
  const { categoria } = p.pregunta
  if (TABLERO[equipo.casilla].tipo !== 'faro' || equipo.faros.includes(categoria))
    return { ...limpia, aviso: '¡Acierto! Vuelve a tirar.' }
  const faros = [...equipo.faros, categoria]
  return {
    ...limpia,
    equipos: cambiarEquipo(p, { faros }),
    aviso: faros.length >= p.meta ? '¡Faros listos! Volved al puerto con la tirada exacta.' : '¡Faro encendido! Vuelve a tirar.',
  }
}

/** Pregunta aún no usada. Al agotar la categoría, se olvidan solo las suyas. */
export function elegirPregunta(banco: Pregunta[], usadas: string[], rng: Rng): { pregunta: Pregunta; usadas: string[] } {
  const huella = (q: Pregunta) => fingerprint(q.texto)
  let libres = banco.filter((q) => !usadas.includes(huella(q)))
  if (!libres.length) {
    const propias = new Set(banco.map(huella))
    usadas = usadas.filter((u) => !propias.has(u))
    libres = banco
  }
  const pregunta = libres[Math.floor(rng() * libres.length)]
  return { pregunta, usadas: [...usadas, huella(pregunta)] }
}
