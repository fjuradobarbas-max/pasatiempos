import { ANIMALES } from './dibujos/animales'
import { CLASICOS } from './dibujos/clasicos'
import { COMIDA } from './dibujos/comida'
import { FANTASIA } from './dibujos/fantasia'
import { FIESTAS } from './dibujos/fiestas'
import { NATURALEZA } from './dibujos/naturaleza'
import { SUPERHEROES } from './dibujos/superheroes'
import type { Drawing } from './dibujos/trazos'
import { VEHICULOS } from './dibujos/vehiculos'

export type { Drawing }

export interface Theme {
  id: string
  name: string
  emoji: string
  drawings: Drawing[]
}

const classic = (...ids: string[]) => CLASICOS.filter((d) => ids.includes(d.id))

export const THEMES: Theme[] = [
  { id: 'superheroes', name: 'Superhéroes', emoji: '🦸', drawings: SUPERHEROES },
  { id: 'animales', name: 'Animales', emoji: '🐶', drawings: [...classic('gato', 'pez', 'mariposa', 'tortuga'), ...ANIMALES] },
  { id: 'fantasia', name: 'Dinosaurios y fantasía', emoji: '🦖', drawings: [...classic('dinosaurio', 'castillo'), ...FANTASIA] },
  { id: 'vehiculos', name: 'Vehículos', emoji: '🚗', drawings: [...classic('coche', 'cohete', 'barco'), ...VEHICULOS] },
  { id: 'comida', name: 'Comida', emoji: '🍓', drawings: [...classic('helado'), ...COMIDA] },
  { id: 'naturaleza', name: 'Naturaleza', emoji: '🌳', drawings: [...classic('casa', 'flor'), ...NATURALEZA] },
  { id: 'fiestas', name: 'Navidad y fiestas', emoji: '🎄', drawings: FIESTAS },
]

export const DRAWINGS: Drawing[] = THEMES.flatMap((t) => t.drawings)

export const PALETTE = [
  '#ef4444', '#fb923c', '#facc15', '#4ade80', '#15803d', '#7dd3fc',
  '#2563eb', '#a855f7', '#f9a8d4', '#92400e', '#9ca3af', '#ffffff',
  '#fcd5b5', '#c68a5a', // tonos de piel
]
