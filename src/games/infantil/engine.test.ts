import { describe, expect, it } from 'vitest'
import { createRng } from '../../lib/random'
import { DECKS, GROUPS, numberWord, quantity } from './datos'
import { COUNT_RANGE, countRound, dealPairs, differenceRound, DIFFERENCES, oddRound, PAIRS, readRound, SUM_MAX, sumRound, type Level, type ReadRound } from './engine'

const LEVELS: Level[] = [1, 2, 3]

describe('zona infantil', () => {
  it('Parejas reparte exactamente dos cartas de cada dibujo', () => {
    for (const deck of DECKS) expect(new Set(deck.map((x) => x.emoji)).size).toBe(deck.length)
    for (const level of LEVELS) {
      let last
      for (let s = 0; s < 200; s++) {
        const deal = dealPairs(level, createRng(s), last)
        const times = new Map<string, number>()
        for (const c of deal.cards) times.set(c.emoji, (times.get(c.emoji) ?? 0) + 1)
        expect([...times.values()]).toEqual(Array(PAIRS[level]).fill(2))
        expect(deal.deck).not.toBe(last?.deck)
        last = deal
      }
    }
  })

  it('¿Qué sobra? tiene un único intruso', () => {
    for (const level of LEVELS) {
      let last
      for (let s = 0; s < 300; s++) {
        const r = oddRound(level, createRng(s), last)
        expect(r.cards).toHaveLength(level === 2 ? 6 : 4)
        expect(new Set(r.cards).size).toBe(r.cards.length)
        expect(r.cards.filter((c) => !r.group.things.includes(c))).toEqual([r.odd])
        const oddWorld = GROUPS.find((g) => g.things.includes(r.odd))!.world
        expect(oddWorld === r.group.world).toBe(level === 3)
        expect(r.group).not.toBe(last?.group)
        last = r
      }
    }
  })

  it('Contar ofrece tres números distintos con el correcto entre ellos', () => {
    for (const level of LEVELS) {
      const [min, max] = COUNT_RANGE[level]
      let last
      for (let s = 0; s < 300; s++) {
        const r = countRound(level, createRng(s), last)
        expect(r.n).toBeGreaterThanOrEqual(min)
        expect(r.n).toBeLessThanOrEqual(max)
        expect(new Set(r.options).size).toBe(3)
        expect(r.options).toContain(r.n)
        expect(numberWord(r.n)).toBeTruthy()
        expect(r.n).not.toBe(last?.n)
        last = r
      }
    }
  })

  it('dice bien las cantidades', () => {
    const [vaca, cerdo] = GROUPS[0].things
    expect(quantity(1, vaca)).toBe('una vaca')
    expect(quantity(1, cerdo)).toBe('un cerdo')
    expect(quantity(3, vaca)).toBe('tres vacas')
    expect(quantity(21, cerdo)).toBe('veintiún cerdos')
    expect(quantity(31, vaca)).toBe('treinta y una vacas')
    expect(quantity(31, cerdo)).toBe('treinta y un cerdos')
    expect(numberWord(40)).toBe('cuarenta')
    expect(numberWord(58)).toBe('cincuenta y ocho')
    expect(numberWord(60)).toBe('sesenta')
  })

  it('Sumar y restar plantea cuentas correctas de los dos tipos', () => {
    for (const level of LEVELS) {
      const ops = new Set<string>()
      let last
      for (let s = 0; s < 300; s++) {
        const r = sumRound(level, createRng(s), last)
        const { a, b, op } = r.sum!
        ops.add(op)
        expect(r.n).toBe(op === '+' ? a + b : a - b)
        expect(Math.min(a, b, r.n)).toBeGreaterThanOrEqual(1)
        expect(Math.max(a, b, r.n)).toBeLessThanOrEqual(SUM_MAX[level])
        expect(new Set(r.options).size).toBe(3)
        expect(r.options).toContain(r.n)
        last = r
      }
      expect(ops.size).toBe(2)
    }
  })

  it('Diferencias cambia solo los dibujos señalados, bien separados', () => {
    for (const level of LEVELS) {
      for (let s = 0; s < 300; s++) {
        const { scene, modified, differences } = differenceRound(level, createRng(s))
        expect(differences).toHaveLength(DIFFERENCES[level])
        const changed = scene.items.filter((it, i) => JSON.stringify(it) !== JSON.stringify(modified.items[i]))
        expect(changed.map((it) => it.id).sort()).toEqual(differences.map((d) => d.id).sort())
        for (const it of modified.items) expect(it.c && it.c2).toBeTruthy()
        for (const a of differences)
          for (const b of differences) if (a !== b) expect(Math.hypot(a.cx - b.cx, a.cy - b.cy)).toBeGreaterThan(24)
      }
    }
  })

  it.each(['es', 'en'] as const)('Leer (%s) tiene una sola respuesta y no repite palabra seguida', (lang) => {
    for (const level of LEVELS) {
      let last: ReadRound | undefined
      for (let s = 0; s < 300; s++) {
        const r: ReadRound = readRound(level, createRng(s), last, lang)
        if (r.kind === 'formar') {
          expect(r.pieces.length).toBeGreaterThanOrEqual(3)
          expect(new Set(r.pieces).size).toBe(r.pieces.length)
          for (const x of r.words[0].syllables) expect(r.pieces).toContain(x)
        } else {
          const text = (o: typeof r.words) => o.map((w) => w.emoji).join()
          expect(new Set(r.options.map(text)).size).toBe(3)
          expect(r.options.filter((o) => text(o) === text(r.words))).toHaveLength(1)
        }
        expect(r.words.some((w) => last?.words.includes(w))).toBe(false)
        last = r
      }
    }
  })
})
