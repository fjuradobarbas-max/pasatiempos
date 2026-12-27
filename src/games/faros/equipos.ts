import type { CSSProperties } from 'react'

export interface Identidad {
  nombre: string
  ficha: string
  color: string
}

export const MIN_EQUIPOS = 2
export const MAX_EQUIPOS = 8

/** Colores con contraste suficiente para llevar texto blanco encima. */
export const COLORES = [
  { id: '#dc2626', nombre: 'Rojo' },
  { id: '#1d4ed8', nombre: 'Azul' },
  { id: '#15803d', nombre: 'Verde' },
  { id: '#c2410c', nombre: 'Naranja' },
  { id: '#7c3aed', nombre: 'Violeta' },
  { id: '#be185d', nombre: 'Rosa' },
  { id: '#0f766e', nombre: 'Turquesa' },
  { id: '#a16207', nombre: 'Mostaza' },
  { id: '#0369a1', nombre: 'Celeste' },
  { id: '#a21caf', nombre: 'Fucsia' },
]

export const FICHAS = (
  '🐙 🐬 🦀 🐢 🐧 🦈 🐳 🦭 🦁 🐯 🐻 🐼 🐸 🐵 🦊 🐺 🐷 🐔 🦄 🐲 🦖 🦉 🦋 🐝 🧜‍♀️ 🏴‍☠️ 👑 🤖 👽 👻 🤠 🥷 🧙 🦸 🚀 ⚡ 🔥 🌈 🍕 🍩 🌶️ 🥑 ⚽ 🏀 🎸 🎩 💎 🎃'
).split(' ')

const libre = (opciones: string[], usadas: string[]) => opciones.find((o) => !usadas.includes(o)) ?? opciones[0]

/** Equipo nuevo con el primer color y la primera ficha que nadie tenga. */
export function identidadNueva(nombre: string, otros: Identidad[]): Identidad {
  return {
    nombre,
    ficha: libre(FICHAS, otros.map((o) => o.ficha)),
    color: libre(COLORES.map((c) => c.id), otros.map((o) => o.color)),
  }
}

/** Completa los equipos guardados antes de que se pudiera elegir el color. */
export function conColor<T extends { color?: string }>(equipos: T[]): (T & { color: string })[] {
  const usados = equipos.flatMap((e) => e.color ?? [])
  return equipos.map((e) => {
    if (e.color) return { ...e, color: e.color }
    const color = libre(COLORES.map((c) => c.id), usados)
    usados.push(color)
    return { ...e, color }
  })
}

/** Tiñe de un color todo lo que haya dentro. */
export const tema = (color: string) =>
  ({ '--accent': color, '--accent-2': `color-mix(in srgb, ${color} 65%, #000)` }) as CSSProperties
