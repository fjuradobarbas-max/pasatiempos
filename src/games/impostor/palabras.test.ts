import { describe, expect, it } from 'vitest'
import { CATEGORIES, TOTAL_WORDS } from './palabras'

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

describe('banco de palabras del Impostor', () => {
  it('es amplio y variado', () => {
    expect(CATEGORIES.length).toBeGreaterThanOrEqual(20)
    expect(TOTAL_WORDS).toBeGreaterThan(1200)
    expect(new Set(CATEGORIES.map((c) => c.id)).size).toBe(CATEGORIES.length)
  })

  it('no repite palabras', () => {
    const all = CATEGORIES.flatMap((c) => c.groups.flatMap((g) => g.words)).map(plain)
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([])
  })

  it('cada grupo tiene pista y palabras parecidas, y la pista no descubre la palabra', () => {
    for (const g of CATEGORIES.flatMap((c) => c.groups)) {
      expect(g.hint).not.toBe('')
      expect(g.words.length).toBeGreaterThanOrEqual(2)
      for (const w of g.words) {
        expect(w).not.toBe('')
        expect(plain(g.hint).split(' ')).not.toContain(plain(w))
      }
    }
  })
})
