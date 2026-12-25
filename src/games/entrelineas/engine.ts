import type { Difficulty } from '../../lib/storage'
import { normalize } from '../palabra/engine'
import { PISTAS } from './pistas'

export type Truco = 'une' | 'dentro' | 'oculta' | 'mezcla' | 'reves' | 'sin-primera' | 'sin-ultima'

export interface Parte {
  tipo: 'definicion' | 'aviso' | 'pieza' | 'nexo'
  texto: string
  /** Solo en las piezas: letras que aporta ese trozo. */
  letras?: string
  /** Cómo se forman esas letras, si salen de varias partes: «LA + DO». */
  desglose?: string
}

export interface Pista {
  /** Respuesta en mayúsculas y sin tildes. */
  respuesta: string
  truco: Truco
  /** La pista troceada; unir los textos da la frase completa. */
  partes: Parte[]
}

/** Deja solo las letras, en mayúsculas y sin tildes. */
export function soloLetras(texto: string): string {
  return normalize(texto).replace(/[^a-zñ]/g, '').toUpperCase()
}

export function leerPista(linea: string): Pista {
  const [respuesta, truco, marcada] = linea.split(';')
  const partes: Parte[] = []
  for (const m of marcada.matchAll(/\{([^}]*)\}|\(([^)]*)\)|\[([^\]=]*)(?:=([^\]]*))?\]|([^{([]+)/g)) {
    if (m[1] !== undefined) partes.push({ tipo: 'definicion', texto: m[1] })
    else if (m[2] !== undefined) partes.push({ tipo: 'aviso', texto: m[2] })
    else if (m[3] !== undefined) {
      const letras = m[4] ?? m[3]
      partes.push({ tipo: 'pieza', texto: m[3], letras: soloLetras(letras), desglose: m[4]?.replaceAll('+', ' + ') })
    }
    else partes.push({ tipo: 'nexo', texto: m[5] })
  }
  return { respuesta, truco: truco as Truco, partes }
}

const leer = (texto: string) => texto.trim().split('\n').map(leerPista)

export const BANCO: Record<Difficulty, Pista[]> = {
  facil: leer(PISTAS.facil),
  media: leer(PISTAS.media),
  dificil: leer(PISTAS.dificil),
}

export const frase = (p: Pista) => p.partes.map((x) => x.texto).join('')
export const piezas = (p: Pista) => p.partes.filter((x) => x.tipo === 'pieza')

/** Nombre y explicación breve de cada truco. */
export const TRUCOS: Record<Truco, { nombre: string; ayuda: string }> = {
  une: { nombre: 'Suma', ayuda: 'Cada trozo de la frase da unas letras. Ponlas seguidas.' },
  dentro: { nombre: 'Una dentro de otra', ayuda: 'Unas letras se meten en medio de otra palabra.' },
  oculta: { nombre: 'Palabra escondida', ayuda: 'La respuesta está escrita, letra a letra, dentro de la propia frase.' },
  mezcla: { nombre: 'Letras mezcladas', ayuda: 'Cambia de orden las letras de una palabra de la frase.' },
  reves: { nombre: 'Del revés', ayuda: 'Busca un sinónimo y léelo de atrás hacia delante.' },
  'sin-primera': { nombre: 'Sin la primera letra', ayuda: 'Busca un sinónimo y quítale la primera letra.' },
  'sin-ultima': { nombre: 'Sin la última letra', ayuda: 'Busca un sinónimo y quítale la última letra.' },
}

const explicarPieza = (x: Parte) => `«${x.texto}» = ${x.desglose ?? x.letras}`

/** Ayudas de menos a más: truco, definición y cada trozo. Después se destapan letras. */
export function ayudas(p: Pista): string[] {
  const definicion = p.partes.find((x) => x.tipo === 'definicion')!.texto
  const [primera] = piezas(p)
  const trozos =
    p.truco === 'oculta'
      ? [`Busca la palabra dentro de «${primera.texto}»`]
      : p.truco === 'mezcla'
        ? [`Las letras que hay que mezclar son las de «${primera.texto}»`]
        : piezas(p).map(explicarPieza)
  const { nombre, ayuda } = TRUCOS[p.truco]
  return [`${nombre}. ${ayuda}`, `La definición es «${definicion}»`, ...trozos]
}

/** Explica cómo se llega a la respuesta, paso a paso. */
export function explicar(p: Pista): string[] {
  const ps = piezas(p)
  const [a, b] = ps.map((x) => x.letras!)
  const da = ps.map(explicarPieza)
  switch (p.truco) {
    case 'une':
      return ps.length > 1 ? [...da, `${ps.map((x) => x.letras).join(' + ')} = ${p.respuesta}`] : da
    case 'dentro':
      return [...da, `${b} dentro de ${a} = ${p.respuesta}`]
    case 'oculta':
      return [`Está escondida en «${ps[0].texto}»: ${resaltar(ps[0].texto, p.respuesta)}`]
    case 'mezcla':
      return [`Las letras de «${ps[0].texto}», en otro orden, dan ${p.respuesta}`]
    case 'reves':
      return [...da, `${a} leído del revés = ${p.respuesta}`]
    case 'sin-primera':
      return [...da, `${a} sin la primera letra = ${p.respuesta}`]
    case 'sin-ultima':
      return [...da, `${a} sin la última letra = ${p.respuesta}`]
  }
}

/** Pone en mayúsculas la palabra escondida: «libro sagrado» + ROSA → «libRO SAgrado». */
export function resaltar(texto: string, respuesta: string): string {
  const letras = [...texto]
  const sitios = letras.map((_, i) => i).filter((i) => soloLetras(letras[i]))
  const desde = soloLetras(texto).indexOf(respuesta)
  const marcadas = new Set(sitios.slice(desde, desde + respuesta.length))
  return letras.map((ch, i) => (marcadas.has(i) ? ch.toUpperCase() : ch.toLowerCase())).join('')
}

/** Comprueba que el juego de palabras da exactamente la respuesta. */
export function cuadra(p: Pista): boolean {
  const l = piezas(p).map((x) => x.letras!)
  const r = p.respuesta
  switch (p.truco) {
    case 'une':
      return l.join('') === r
    case 'dentro': {
      const [fuera, dentro] = l
      return l.length === 2 && [...fuera].some((_, i) => i > 0 && fuera.slice(0, i) + dentro + fuera.slice(i) === r)
    }
    case 'oculta':
      return l.length === 1 && l[0].includes(r) && l[0] !== r
    case 'mezcla':
      return l.length === 1 && l[0] !== r && [...l[0]].sort().join('') === [...r].sort().join('')
    case 'reves':
      return l.length === 1 && [...l[0]].reverse().join('') === r
    case 'sin-primera':
      return l.length === 1 && l[0].slice(1) === r
    case 'sin-ultima':
      return l.length === 1 && l[0].slice(0, -1) === r
  }
}

/** Reto del día: recorre el banco entero antes de repetir. */
export function pistaDelDia(d: Difficulty, fecha: string): Pista {
  const [a, m, dia] = fecha.split('-').map(Number)
  const n = Math.round(Date.UTC(a, m - 1, dia) / 86_400_000)
  const banco = BANCO[d]
  return banco[(n * paso(banco.length)) % banco.length]
}

/** Salto sin divisores comunes con el total, para que no salgan seguidas dos del mismo truco. */
function paso(total: number): number {
  const mcd = (x: number, y: number): number => (y ? mcd(y, x % y) : x)
  let p = Math.floor(total * 0.38)
  while (mcd(p, total) !== 1) p++
  return p
}

/** Pista nueva para partida libre: deja para el final las que saldrán pronto como reto. */
export function elegirPista(d: Difficulty, jugadas: string[], fecha: string, azar = Math.random): Pista | null {
  const banco = BANCO[d]
  const [a, m, dia] = fecha.split('-').map(Number)
  const espera = new Map<string, number>()
  for (let i = 0; i < banco.length; i++) {
    const f = new Date(Date.UTC(a, m - 1, dia + i)).toISOString().slice(0, 10)
    espera.set(pistaDelDia(d, f).respuesta, i)
  }
  const libres = banco
    .filter((p) => !jugadas.includes(p.respuesta) && espera.get(p.respuesta) !== 0)
    .sort((x, y) => espera.get(y.respuesta)! - espera.get(x.respuesta)!)
    .slice(0, 12)
  return libres.length ? libres[Math.floor(azar() * libres.length)] : null
}
