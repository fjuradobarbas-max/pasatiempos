import { describe, expect, it } from 'vitest'
import { ENTRIES, cellsOf, generate } from './engine'

describe('crucigrama', () => {
  it('tiene un diccionario amplio', () => {
    console.log('entradas', ENTRIES.length)
    expect(ENTRIES.length).toBeGreaterThan(500)
  })
  for (const v of ['crucigrama', 'autodefinido'] as const)
    for (const d of ['facil', 'media', 'dificil'] as const)
      it(`genera ${v} ${d} coherente`, () => {
        for (let s = 1; s <= 5; s++) {
          const t = Date.now()
          const p = generate(s * 1013, v, d)
          for (const w of p.words) {
            const cells = cellsOf(w, p.cols)
            expect(cells.map((i) => p.grid[i]).join('')).toBe(w.word)
            // La casilla de definición no tiene letra.
            const before = w.across ? w.row * p.cols + w.col - 1 : (w.row - 1) * p.cols + w.col
            expect(p.grid[before]).toBe('')
          }
          if (s === 1) {
            console.log(v, d, p.words.length, 'palabras', Date.now() - t, 'ms')
            if (d === 'media') for (let r = 0; r < p.rows; r++) console.log(p.grid.slice(r * p.cols, (r + 1) * p.cols).map((x) => x || '.').join(' '))
          }
        }
      })
})
