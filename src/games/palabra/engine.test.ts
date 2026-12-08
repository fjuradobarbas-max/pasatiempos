import { describe, expect, it } from 'vitest'
import { normalize, score } from './engine'
import words from './words.json'

describe('palabra oculta', () => {
  it('normaliza tildes y conserva la ñ', () => {
    expect(normalize('Árbol')).toBe('arbol')
    expect(normalize('señor')).toBe('señor')
    expect(normalize('pingüino')).toBe('pinguino')
  })
  it('puntúa letras repetidas correctamente', () => {
    expect(score('perro', 'pared')).toEqual(['ok', 'near', 'ok', 'no', 'no'])
    expect(score('aaaaa', 'casas')).toEqual(['no', 'ok', 'no', 'ok', 'no'])
    expect(score('sacas', 'casas')).toEqual(['near', 'ok', 'near', 'ok', 'ok'])
  })
  it('todas las soluciones son palabras válidas', () => {
    for (const [len, v] of Object.entries(words as Record<string, { solutions: string[]; valid: string[] }>)) {
      const valid = new Set(v.valid)
      for (const s of v.solutions) {
        expect(normalize(s).length).toBe(Number(len))
        expect(valid.has(normalize(s))).toBe(true)
      }
    }
  })
})
