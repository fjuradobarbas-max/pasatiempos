import { describe, expect, it } from 'vitest'
import { createRng } from '../../lib/random'
import { BOLAS, canto, enLetra, nuevaPartida, sacar, salidas, terminada } from './engine'

describe('Bingo', () => {
  it('saca las 90 bolas sin repetir ninguna y luego se para', () => {
    let p = nuevaPartida(createRng(1))
    expect(salidas(p)).toEqual([])
    for (let i = 1; i <= BOLAS; i++) {
      expect(terminada(p)).toBe(false)
      p = sacar(p)
      expect(salidas(p)).toHaveLength(i)
    }
    expect([...salidas(p)].sort((a, b) => a - b)).toEqual(Array.from({ length: 90 }, (_, i) => i + 1))
    expect(terminada(p)).toBe(true)
    expect(sacar(p)).toEqual(p)
  })

  it('cada partida sale en otro orden y cualquier bola puede ser la primera', () => {
    const primeras = new Set(Array.from({ length: 2000 }, (_, s) => nuevaPartida(createRng(s)).orden[0]))
    expect(primeras.size).toBe(BOLAS)
  })

  it('canta el número y después sus cifras', () => {
    expect(canto(5)).toBe('cinco')
    expect(canto(22)).toBe('veintidós. dos, dos.')
    expect(canto(67)).toBe('sesenta y siete. seis, siete.')
    expect(canto(90)).toBe('noventa. nueve, cero.')
    expect(new Set(Array.from({ length: 90 }, (_, i) => enLetra(i + 1))).size).toBe(90)
  })
})
