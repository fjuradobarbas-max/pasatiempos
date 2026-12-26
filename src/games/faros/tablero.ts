// La carta marina: rutas entre seis faros, con el puerto en el centro.
import { CATEGORIAS, type CategoriaId } from './categorias'

export type Casilla = {
  x: number
  y: number
  vecinas: number[]
} & (
  | { tipo: 'puerto' | 'viento' }
  | { tipo: 'faro' | 'pregunta'; categoria: CategoriaId }
)

export const ANCHO = 364
export const ALTO = 470

const COLUMNAS = 7
const FILAS = 9
const FAROS: Record<string, CategoriaId> = {
  '0,0': 'geografia',
  '6,0': 'historia',
  '0,4': 'espectaculos',
  '6,4': 'ciencia',
  '0,8': 'arte',
  '6,8': 'deportes',
}
const VIENTO = ['3,0', '6,2', '0,2', '0,6', '6,6', '3,8']

/** Hay ruta por la costa, por el canal central y por tres travesías. */
const esRuta = (c: number, f: number) => c === 0 || c === 6 || c === 3 || f % 2 === 0

function crearTablero(): Casilla[] {
  const claves: string[] = []
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLUMNAS; c++) if (esRuta(c, f)) claves.push(`${c},${f}`)

  const base = claves.map((k) => {
    const [c, f] = k.split(',').map(Number)
    const vecinas = [`${c - 1},${f}`, `${c + 1},${f}`, `${c},${f - 1}`, `${c},${f + 1}`]
      .map((v) => claves.indexOf(v))
      .filter((i) => i >= 0)
    // Un leve oleaje para que las rutas no parezcan una cuadrícula.
    return { x: 32 + c * 50 + Math.sin(f * 1.6) * 5, y: 38 + f * 50 + Math.sin(c * 1.5 + f) * 7, vecinas }
  })

  // Las demás casillas se reparten por igual, sin repetir categoría con las cercanas.
  const categoria: (CategoriaId | undefined)[] = claves.map((k) => FAROS[k])
  const usos = new Map(CATEGORIAS.map((c) => [c.id, 0]))
  return claves.map((k, i): Casilla => {
    if (k === '3,4') return { ...base[i], tipo: 'puerto' }
    if (VIENTO.includes(k)) return { ...base[i], tipo: 'viento' }
    if (FAROS[k]) return { ...base[i], tipo: 'faro', categoria: FAROS[k] }
    const cerca = base[i].vecinas.flatMap((v) => [v, ...base[v].vecinas]).filter((v) => v !== i)
    const coste = (id: CategoriaId) =>
      usos.get(id)! +
      (cerca.some((v) => categoria[v] === id) ? 10 : 0) +
      (base[i].vecinas.some((v) => categoria[v] === id) ? 100 : 0)
    const elegida = CATEGORIAS.map((c) => c.id).sort((a, b) => coste(a) - coste(b))[0]
    categoria[i] = elegida
    usos.set(elegida, usos.get(elegida)! + 1)
    return { ...base[i], tipo: 'pregunta', categoria: elegida }
  })
}

export const TABLERO = crearTablero()
export const PUERTO = TABLERO.findIndex((c) => c.tipo === 'puerto')

/** Destinos posibles con esa tirada (sin dar media vuelta) y el camino hasta cada uno. */
export function destinos(desde: number, pasos: number): Map<number, number[]> {
  let caminos = [[desde]]
  for (let i = 0; i < pasos; i++) {
    caminos = caminos.flatMap((camino) =>
      TABLERO[camino[camino.length - 1]].vecinas
        .filter((v) => v !== camino[camino.length - 2])
        .map((v) => [...camino, v]),
    )
  }
  const res = new Map<number, number[]>()
  for (const camino of caminos) {
    const fin = camino[camino.length - 1]
    if (!res.has(fin)) res.set(fin, camino.slice(1))
  }
  return res
}
