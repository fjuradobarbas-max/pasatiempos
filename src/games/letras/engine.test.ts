import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CENTER, SIZE, decodeDictionary, evaluate, findBestMove } from './engine'

const dict = decodeDictionary(readFileSync(new URL('./diccionario.txt', import.meta.url), 'utf8'))

describe('letras en juego', () => {
  it('decodifica el diccionario', () => {
    expect(dict.has('casa')).toBe(true)
    expect(dict.has('perros')).toBe(true)
    expect(dict.has('xqzt')).toBe(false)
  })
  it('valida y puntúa la primera jugada', () => {
    const board = new Array(SIZE * SIZE).fill('')
    const res = evaluate(board, [...'casa'].map((l, k) => ({ index: CENTER + k, letter: l })), dict, 7)
    expect(res.ok).toBe(true)
    expect(res.score).toBe((3 + 1 + 1 + 1) * 2)
    expect(evaluate(board, [{ index: 0, letter: 'a' }, { index: 1, letter: 'l' }], dict, 7).ok).toBe(false)
  })
  it('encuentra una jugada', () => {
    const board = new Array(SIZE * SIZE).fill('')
    const t = Date.now()
    const m = findBestMove(board, [...'aeslrto'], dict, 7)
    console.log('primera', m?.word, m?.score, Date.now() - t, 'ms')
    expect(m).not.toBeNull()
    for (const p of m!.placed) board[p.index] = p.letter
    const t2 = Date.now()
    const m2 = findBestMove(board, [...'pmoicun'], dict, 7)
    console.log('segunda', m2?.word, m2?.score, Date.now() - t2, 'ms')
    expect(m2).not.toBeNull()
  })
})
