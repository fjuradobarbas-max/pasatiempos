import { describe, expect, it } from 'vitest'
import type { Difficulty } from '../../lib/storage'
import { BANCO, cuadra, elegirPista, explicar, frase, leerPista, pistaDelDia, resaltar } from './engine'

const NIVELES = Object.keys(BANCO) as Difficulty[]
const TODAS = NIVELES.flatMap((d) => BANCO[d])

// Palabras de enlace que pueden aparecer sin aportar letras.
const NEXOS = new Set(
  ('a al con contra convertida convertido como cada da dan dar de del el entre la lo los en es forman hablan hace hacen hacia ' +
    'hay hecho llega más no para por poder puede que quien se si sirve sombra este todo toda trae un una ve veces ver y ' +
    'acaba ganar gota londres').split(' '),
)

describe('entre líneas', () => {
  it.each(TODAS.map((p) => [p.respuesta, p] as const))('%s cuadra letra a letra', (_, p) => {
    expect(cuadra(p)).toBe(true)
    expect(p.respuesta).toMatch(/^[A-ZÑ]{3,10}$/)
    expect(p.partes.filter((x) => x.tipo === 'definicion')).toHaveLength(1)
    // Todo truco que no sea una suma tiene que avisarse en la frase.
    expect(p.partes.some((x) => x.tipo === 'aviso')).toBe(p.truco !== 'une')
    expect(frase(p)).not.toMatch(/[[\]{}()=;]| {2}/)
    const sobran = p.partes
      .filter((x) => x.tipo === 'nexo')
      .flatMap((x) => x.texto.toLowerCase().match(/\p{L}+/gu) ?? [])
      .filter((w) => !NEXOS.has(w))
    expect(sobran).toEqual([])
    expect(explicar(p).at(-1)!.length).toBeGreaterThan(0)
  })

  it('no repite respuestas', () => {
    expect(new Set(TODAS.map((p) => p.respuesta)).size).toBe(TODAS.length)
  })

  it('rechaza una pista que no cuadra', () => {
    expect(cuadra(leerPista('CASA;mezcla;[Cosa] (rara) en {el hogar}'))).toBe(false)
    expect(cuadra(leerPista('PLATA;dentro;[Pato=PATO] con [cincuenta=L] (dentro) {medalla}'))).toBe(false)
  })

  it('resalta la palabra escondida', () => {
    expect(resaltar('libro sagrado', 'ROSA')).toBe('libRO SAgrado')
    expect(resaltar('Olimpia Nogales', 'PIANO')).toBe('olimPIA NOgales')
  })

  it.each(NIVELES)('el reto %s recorre todo el banco sin repetir', (d) => {
    const n = BANCO[d].length
    const vistas = new Set<string>()
    for (let i = 0; i < n; i++) {
      vistas.add(pistaDelDia(d, new Date(Date.UTC(2026, 11, 26 + i)).toISOString().slice(0, 10)).respuesta)
    }
    expect(vistas.size).toBe(n)
  })

  it('la partida libre no repite ni destripa el reto de hoy', () => {
    const jugadas: string[] = []
    const hoy = '2026-12-26'
    for (let p = elegirPista('media', jugadas, hoy); p; p = elegirPista('media', jugadas, hoy)) jugadas.push(p.respuesta)
    expect(new Set(jugadas).size).toBe(BANCO.media.length - 1)
    expect(jugadas).not.toContain(pistaDelDia('media', hoy).respuesta)
  })
})
