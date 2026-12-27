import { describe, expect, it } from 'vitest'
import { COUNTABLE, DECKS, GROUPS } from './datos'
import { DRAWINGS, PALETTE, THEMES } from './dibujos'
import { TEXTS } from './textos'

describe('textos en castellano e inglés', () => {
  it('todo tiene nombre en los dos idiomas', () => {
    for (const t of Object.values(TEXTS)) {
      for (const x of [...DECKS.flat(), ...COUNTABLE, ...GROUPS.flatMap((g) => g.things)]) expect(t.theThing(x)).not.toMatch(/undefined/)
      for (const g of GROUPS) expect(t.oddHint(g)).not.toMatch(/undefined/)
      for (const d of DRAWINGS) expect(t.colorSay(d), d.id).not.toMatch(/undefined/)
      for (const x of THEMES) expect(t.theme(x)).toBeTruthy()
      expect(t.colors).toHaveLength(PALETTE.length)
      for (let n = 0; n <= 60; n++) expect(t.number(n)).toMatch(/^[a-zéóú -]+$/)
    }
  })

  it('en inglés concuerdan singular y plural', () => {
    const { question, solution, number } = TEXTS.en
    const cow = GROUPS[0].things[0]
    const round = (a: number, op: '+' | '−', b: number) => ({ thing: cow, n: op === '+' ? a + b : a - b, options: [], sum: { a, op, b } })
    expect(number(21)).toBe('twenty-one')
    expect(question(round(1, '+', 1))).toBe('There is one cow, and one more comes. How many are there now?')
    expect(question(round(5, '−', 2))).toBe('There are five cows, and two go away. How many are left?')
    expect(solution(round(5, '−', 2))).toBe('five minus two is three.')
    expect(solution({ thing: cow, n: 1, options: [] })).toBe('There is one cow.')
  })
})
