import { describe, expect, it } from 'vitest'
import { generateDense } from './dense'

describe('autodefinido compacto', () => {
  for (const d of ['facil', 'media', 'dificil'] as const)
    it(`genera ${d}`, () => {
      let ok = 0
      const times: number[] = []
      for (let s = 1; s <= 6; s++) {
        const t = Date.now()
        const p = generateDense(s * 7717, d)
        times.push(Date.now() - t)
        if (p) {
          ok++
          if (s === 1) {
            console.log(d, p.words.length, 'palabras')
            for (let r = 0; r < p.rows; r++) console.log(p.grid.slice(r * p.cols, (r + 1) * p.cols).map((x) => x || '#').join(' '))
          }
        }
      }
      console.log(d, 'ok', ok, '/6', times.join(','))
      expect(ok).toBeGreaterThan(0)
    }, 60000)
})
