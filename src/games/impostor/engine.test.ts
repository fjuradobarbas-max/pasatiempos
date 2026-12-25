import { describe, expect, it } from 'vitest'
import { createRng } from '../../lib/random'
import { fingerprint } from '../../lib/storage'
import { canGuess, cardFor, createRound, impostorCount, isCaught, maxImpostors, MODES, pickWord, type Mode } from './engine'
import { CATEGORIES } from './palabras'

const names = (n: number) => Array.from({ length: n }, (_, i) => `J${i + 1}`)
const make = (mode: Mode, n: number, seed: number, impostors = 2) =>
  createRound({ mode, players: names(n), impostors, categories: CATEGORIES, played: new Set() }, createRng(seed)).round

describe('Impostor', () => {
  it('reparte bien los papeles en cada modalidad y con grupos enormes', () => {
    for (const { id, minPlayers } of MODES) {
      for (const n of [minPlayers, 12, 150]) {
        for (let seed = 0; seed < 40; seed++) {
          const r = make(id, n, seed, 3)
          expect(new Set(r.impostors).size).toBe(r.impostors.length)
          expect(r.impostors.every((i) => i >= 0 && i < n)).toBe(true)
          expect(r.starter).toBeLessThan(n)
          expect(r.decoy).not.toBe(r.word)
          if (id === 'varios') expect(r.impostors.length).toBe(Math.min(3, maxImpostors(n)))
          else if (id !== 'caos') expect(r.impostors.length).toBe(1)
        }
      }
    }
  })

  it('cualquiera puede ser impostor', () => {
    const seen = new Set<number>()
    for (let seed = 0; seed < 300; seed++) seen.add(make('clasico', 8, seed).impostors[0])
    expect(seen.size).toBe(8)
  })

  it('en Caos puede no haber impostores, haber varios o serlo todos', () => {
    const rng = createRng(1)
    const counts = new Set(Array.from({ length: 500 }, () => impostorCount('caos', 7, 1, rng)))
    expect([...counts].sort()).toEqual([0, 1, 2, 3, 7])
  })

  it('cada uno ve lo que le toca', () => {
    const classic = make('clasico', 5, 3)
    const hinted = make('pista', 5, 3)
    const spy = make('infiltrado', 5, 3)
    for (let i = 0; i < 5; i++) {
      const c = cardFor(classic, i)
      expect(c.main === classic.word).toBe(!classic.impostors.includes(i))
      expect(JSON.stringify(c).includes(classic.hint)).toBe(false)
      expect(cardFor(hinted, i).note.includes(hinted.hint)).toBe(hinted.impostors.includes(i))
      expect(cardFor(spy, i).main).toBe(spy.impostors.includes(i) ? spy.decoy : spy.word)
    }
    // El infiltrado no debe poder distinguir su tarjeta de las demás.
    const views = [0, 1, 2, 3, 4].map((i) => ({ ...cardFor(spy, i), main: '' }))
    expect(new Set(views.map((v) => JSON.stringify(v))).size).toBe(1)
  })

  it('no repite palabras hasta agotarlas y entonces vuelve a empezar', () => {
    const cats = CATEGORIES.slice(0, 2)
    const total = cats.flatMap((c) => c.groups.flatMap((g) => g.words)).length
    const played = new Set<string>()
    const rng = createRng(9)
    for (let i = 0; i < total; i++) {
      const p = pickWord(cats, played, rng)
      expect(p.restart).toBe(false)
      expect(played.has(fingerprint(p.word))).toBe(false)
      played.add(fingerprint(p.word))
    }
    expect(pickWord(cats, played, rng).restart).toBe(true)
  })

  it('solo se gana señalando exactamente a los impostores', () => {
    const r = { ...make('varios', 7, 2), impostors: [1, 4] }
    expect(isCaught(r, [4, 1])).toBe(true)
    expect(isCaught(r, [1])).toBe(false)
    expect(isCaught(r, [1, 2])).toBe(false)
    expect(isCaught(r, [1, 2, 4])).toBe(false)
    expect(isCaught({ ...r, impostors: [] }, [])).toBe(true)
    expect(canGuess(r)).toBe(true)
    expect(canGuess({ ...r, impostors: [] })).toBe(false)
    expect(canGuess({ ...r, impostors: [0, 1, 2, 3, 4, 5, 6] })).toBe(false)
  })
})
