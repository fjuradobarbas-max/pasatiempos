import { describe, expect, it } from 'vitest'
import { DRAWINGS } from './dibujos'
import { mirror } from './dibujos/trazos'

describe('dibujos para colorear', () => {
  it('no repite identificadores y todos los trazos son válidos', () => {
    expect(new Set(DRAWINGS.map((d) => d.id)).size).toBe(DRAWINGS.length)
    for (const d of DRAWINGS) {
      for (const p of [...d.parts, ...(d.lines ?? []), ...(d.dots ?? [])]) expect(p, d.id).toMatch(/^M[-\d.\sMLHVQTAZ]+$/)
      for (const p of d.parts) expect(p, d.id).toMatch(/Z$/)
      for (const list of [d.lines ?? [], d.dots ?? []]) expect(new Set(list).size, d.id).toBe(list.length)
    }
  })

  it('el reflejo de un reflejo es el original', () => {
    expect(mirror('M10 20L30 40H50Z')).toBe('M290 20L270 40H250Z')
    expect(mirror(mirror('M10 20Q30 40 50 60Z'))).toBe('M10 20Q30 40 50 60Z')
  })
})
