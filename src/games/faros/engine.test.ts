import { describe, expect, it } from 'vitest'
import { createRng } from '../../lib/random'
import { CATEGORIAS } from './categorias'
import { categoriaDeCasilla, elegirPregunta, equipoActual, esFinal, mover, nuevaPartida, pedirPista, preguntar, responder, respuestaCorta, tirar, type Partida } from './engine'
import { COLORES, conColor, FICHAS, identidadNueva, MAX_EQUIPOS, type Identidad } from './equipos'
import { PREGUNTAS } from './preguntas'
import { destinos, PUERTO, TABLERO } from './tablero'

const Q = { texto: '¿?', respuesta: 'Sí (claro)', falsas: ['a', 'b', 'c'] }
const faroDe = (id: string) => TABLERO.findIndex((c) => c.tipo === 'faro' && c.categoria === id)
const gente = (...nombres: string[]) =>
  nombres.reduce<Identidad[]>((otros, n) => [...otros, identidadNueva(n, otros)], [])
const en = (casilla: number, faros: Partida['equipos'][0]['faros'] = []): Partida => {
  const p = nuevaPartida(gente('A', 'B'), 6, 3, () => 0)
  p.equipos[0] = { ...p.equipos[0], casilla, faros }
  return p
}

describe('Tablero de Los Seis Faros', () => {
  it('tiene seis faros, un puerto y un reparto equilibrado sin categorías iguales seguidas', () => {
    expect(TABLERO.filter((c) => c.tipo === 'faro').map((c) => 'categoria' in c && c.categoria).sort()).toEqual(
      CATEGORIAS.map((c) => c.id).sort(),
    )
    expect(TABLERO.filter((c) => c.tipo === 'puerto')).toHaveLength(1)
    const cuentas = CATEGORIAS.map((c) => TABLERO.filter((x) => x.tipo === 'pregunta' && x.categoria === c.id).length)
    expect(Math.max(...cuentas) - Math.min(...cuentas)).toBeLessThanOrEqual(2)
    TABLERO.forEach((c, i) =>
      c.vecinas.forEach((v) => {
        expect(TABLERO[v].vecinas).toContain(i)
        const cat = categoriaDeCasilla(i)
        if (cat) expect(categoriaDeCasilla(v)).not.toBe(cat)
      }),
    )
  })

  it('desde cualquier casilla y con cualquier tirada hay destinos, contando justo y sin dar la vuelta', () => {
    TABLERO.forEach((_, desde) => {
      for (let n = 1; n <= 6; n++) {
        const d = destinos(desde, n)
        expect(d.size).toBeGreaterThan(1)
        for (const [fin, camino] of d) {
          const todo = [desde, ...camino]
          expect(camino).toHaveLength(n)
          expect(todo[n]).toBe(fin)
          for (let i = 0; i < n; i++) expect(TABLERO[todo[i]].vecinas).toContain(todo[i + 1])
          for (let i = 2; i <= n; i++) expect(todo[i]).not.toBe(todo[i - 2])
        }
      }
    })
  })
})

describe('Reglas de Los Seis Faros', () => {
  it('acertar en un faro lo enciende y repite turno; fallar pasa el turno', () => {
    const p = en(faroDe('ciencia'))
    const preguntada = preguntar({ ...p, fase: 'elegir' }, 'ciencia', Q)
    const bien = responder(preguntada, true)
    expect(bien.equipos[0].faros).toEqual(['ciencia'])
    expect(bien.turno).toBe(0)
    const mal = responder(preguntada, false)
    expect(mal.equipos[0].faros).toEqual([])
    expect(mal.turno).toBe(1)
  })

  it('una casilla normal no enciende faros', () => {
    const casilla = TABLERO.findIndex((c) => c.tipo === 'pregunta')
    const cat = categoriaDeCasilla(casilla)!
    expect(responder(preguntar({ ...en(casilla), fase: 'elegir' }, cat, Q), true).equipos[0].faros).toEqual([])
  })

  it('solo gana quien acierta en el puerto con todos los faros', () => {
    const todos = CATEGORIAS.map((c) => c.id)
    const sin: Partida = { ...en(PUERTO), fase: 'elegir' }
    expect(esFinal(sin)).toBe(false)
    expect(responder(preguntar(sin, 'arte', Q), true).fase).toBe('tirar')
    const con: Partida = { ...en(PUERTO, todos), fase: 'elegir' }
    expect(esFinal(con)).toBe(true)
    expect(responder(preguntar(con, 'arte', Q), true).fase).toBe('fin')
    const fallo = responder(preguntar(con, 'arte', Q), false)
    expect([fallo.fase, fallo.turno]).toEqual(['tirar', 1])
  })

  it('cada equipo empieza con las pistas elegidas y cada una muestra cuatro opciones', () => {
    const pregunta = () => preguntar({ ...en(PUERTO), fase: 'elegir' }, 'arte', Q)
    let p = pregunta()
    for (let quedan = 2; quedan >= 0; quedan--) {
      p = pedirPista({ ...p, pregunta: pregunta().pregunta }, createRng(quedan))
      expect([...p.pregunta!.opciones!].sort()).toEqual(['Sí', 'a', 'b', 'c'])
      expect(p.equipos.map((e) => e.pistas)).toEqual([quedan, 3])
      // Repetir en la misma pregunta no gasta otra.
      expect(pedirPista(p, createRng(1))).toBe(p)
    }
    expect(nuevaPartida(gente('A', 'B'), 6, 0, () => 0).equipos.map((e) => e.pistas)).toEqual([0, 0])
    const agotada = { ...p, pregunta: pregunta().pregunta }
    expect(pedirPista(agotada, createRng(1))).toBe(agotada)
  })

  it('no deja ir a una casilla fuera de la tirada', () => {
    const p: Partida = { ...en(PUERTO), fase: 'mover', dado: 1 }
    expect(mover(p, faroDe('geografia'))).toBe(p)
  })

  it('las partidas completas terminan siempre', () => {
    for (let s = 1; s <= 60; s++) {
      const rng = createRng(s)
      let p = nuevaPartida(gente('A', 'B', 'C'), s % 2 ? 6 : 3, 3, rng)
      let pasos = 0
      while (p.fase !== 'fin' && pasos++ < 50_000) {
        if (p.fase === 'tirar') p = tirar(p, rng)
        else if (p.fase === 'mover') {
          const d = [...destinos(equipoActual(p).casilla, p.dado!).keys()]
          p = mover(p, d[Math.floor(rng() * d.length)])
        } else if (p.fase === 'elegir') p = preguntar(p, categoriaDeCasilla(equipoActual(p).casilla) ?? 'arte', Q)
        else p = responder(p, rng() < 0.5)
      }
      expect(p.fase).toBe('fin')
      expect(equipoActual(p).faros.length).toBeGreaterThanOrEqual(p.meta)
      expect(equipoActual(p).casilla).toBe(PUERTO)
    }
  })
})

describe('Equipos de Los Seis Faros', () => {
  it('cada equipo nuevo recibe un color y una ficha distintos', () => {
    const todos = gente(...Array.from({ length: MAX_EQUIPOS }, (_, i) => `E${i}`))
    expect(new Set(todos.map((e) => e.color)).size).toBe(MAX_EQUIPOS)
    expect(new Set(todos.map((e) => e.ficha)).size).toBe(MAX_EQUIPOS)
    expect(new Set(FICHAS).size).toBe(FICHAS.length)
  })

  it('las partidas guardadas sin color lo reciben sin pisar los elegidos', () => {
    const [a, b, c] = conColor([{}, { color: COLORES[0].id }, {}])
    expect(b.color).toBe(COLORES[0].id)
    expect(new Set([a.color, b.color, c.color]).size).toBe(3)
  })
})

describe('Preguntas de Los Seis Faros', () => {
  it('están completas y sin repetir', () => {
    const todas = CATEGORIAS.flatMap((c) => PREGUNTAS[c.id])
    for (const c of CATEGORIAS) expect(PREGUNTAS[c.id].length, c.id).toBeGreaterThanOrEqual(100)
    for (const q of todas) {
      expect(q.texto, q.texto).toMatch(/^[^|]*¿.+\?$/)
      expect(q.respuesta, q.texto).toBeTruthy()
      expect(q.falsas, q.texto).toHaveLength(3)
      expect(new Set([respuestaCorta(q), ...q.falsas]).size, q.texto).toBe(4)
    }
    expect(new Set(todas.map((q) => q.texto)).size).toBe(todas.length)
  })

  it('no se repiten hasta agotar la categoría y no olvidan las de otras', () => {
    const banco = PREGUNTAS.arte
    let usadas = ['otra']
    const vistas = new Set<string>()
    for (let i = 0; i < banco.length; i++) {
      const r = elegirPregunta(banco, usadas, createRng(i))
      usadas = r.usadas
      vistas.add(r.pregunta.texto)
    }
    expect(vistas.size).toBe(banco.length)
    expect(elegirPregunta(banco, usadas, createRng(1)).usadas).toHaveLength(2)
    expect(usadas).toContain('otra')
  })
})
