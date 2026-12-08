import { describe, expect, it } from 'vitest'
import { countSolutions, generate } from './engine'

describe('sudoku', () => {
  for (const d of ['facil', 'media', 'dificil'] as const) {
    it(`genera tableros válidos y únicos (${d})`, () => {
      for (let s = 1; s <= 5; s++) {
        const t = Date.now()
        const p = generate(s * 7919, d)
        const clues = p.puzzle.filter((x) => x).length
        console.log(d, clues, `${Date.now() - t}ms`)
        expect(p.puzzle.every((v, i) => !v || v === p.solution[i])).toBe(true)
        expect(countSolutions(p.puzzle)).toBe(1)
      }
    })
  }
})
