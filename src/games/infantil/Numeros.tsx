import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { KidBar, KidScreen, Party, Progress, ROUNDS, useLevel, useSequence } from './comun'
import { countWord, numberWord, PRAISE, quantity } from './datos'
import { countRound, sumRound, type Level, type NumberRound } from './engine'
import { sound, speak, wait } from './voz'

const rng = createRng(randomSeed())

function question({ thing, sum }: NumberRound): string {
  const many = thing.fem ? 'Cuántas' : 'Cuántos'
  if (!sum) return `¿${many} ${thing.many} hay?`
  const start = `Hay ${quantity(sum.a, thing)}`
  // Sin el nombre detrás: «se va uno», «vienen dos más».
  const b = thing.fem ? countWord(sum.b, thing) : numberWord(sum.b)
  if (sum.op === '+') return `${start} y ${sum.b === 1 ? 'viene' : 'vienen'} ${b} más. ¿${many} hay en total?`
  return `${start} y se ${sum.b === 1 ? 'va' : 'van'} ${b}. ¿${many} quedan?`
}

function solution({ thing, n, sum }: NumberRound): string {
  if (!sum) return `Hay ${quantity(n, thing)}.`
  return `${numberWord(sum.a)} ${sum.op === '+' ? 'más' : 'menos'} ${numberWord(sum.b)} ${n === 1 ? 'es' : 'son'} ${numberWord(n)}.`
}

const MODES = {
  contar: { title: 'Contar', create: countRound },
  sumas: { title: 'Sumar y restar', create: sumRound },
}

/** Contar y Sumar y restar: el mismo juego de contar dibujos y elegir el número. */
export function Numeros({ mode, onExit }: { mode: keyof typeof MODES; onExit: () => void }) {
  const { title, create } = MODES[mode]
  const [level, setLevel] = useLevel(mode)
  const [round, setRound] = useState(() => create(level, rng))
  /** Dibujos ya contados, en orden de toque. */
  const [counted, setCounted] = useState<number[]>([])
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const [wins, setWins] = useState(0)
  const [party, setParty] = useState(false)
  const sequence = useSequence()
  const instructions = `${question(round)} Puedes tocar los dibujos para contarlos. Después toca el número.`

  useEffect(() => {
    speak(instructions)
    // Solo al entrar: las rondas siguientes se anuncian al empezar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const next = (l: Level) => {
    const r = create(l, rng, round)
    setRound(r)
    setCounted([])
    setWrong([])
    setSolved(false)
    speak(question(r))
  }

  const restart = (l: Level) => {
    sequence()
    setLevel(l)
    setWins(0)
    setParty(false)
    next(l)
  }

  const count = (i: number) => {
    if (solved) return
    sequence() // si la ayuda estaba contando, sigue el niño
    const at = counted.indexOf(i)
    if (at < 0) setCounted([...counted, i])
    sound.tap()
    speak(numberWord(at < 0 ? counted.length + 1 : at + 1))
  }

  const help = async () => {
    if (solved) return
    const active = sequence()
    setCounted([])
    await speak('Vamos a contar juntos.')
    // Las cantidades grandes están en filas de diez: se cuentan de diez en diez y luego los sueltos.
    for (let i = 0; i < round.n; ) {
      if (!active()) return
      i += round.n > 20 && round.n - i >= 10 ? 10 : 1
      setCounted(Array.from({ length: i }, (_, k) => k))
      await Promise.all([speak(numberWord(i)), wait(600)])
    }
  }

  const answer = async (n: number) => {
    if (solved || wrong.includes(n)) return
    const active = sequence()
    if (n !== round.n) {
      setWrong([...wrong, n])
      setCounted([])
      sound.soft()
      speak(`${numberWord(n)} no. ¡Cuéntalos otra vez!`)
      return
    }
    setSolved(true)
    setWins(wins + 1)
    sound.good()
    const praise = PRAISE[Math.floor(rng() * PRAISE.length)]
    await Promise.all([speak(`${praise} ${solution(round)}`), wait(1800)])
    if (!active()) return
    if (wins + 1 === ROUNDS) setParty(true)
    else next(level)
  }

  const { sum } = round
  const total = sum?.op === '−' ? sum.a : round.n
  // En las sumas, cada sumando va en su grupo.
  const groups = sum?.op === '+' ? [[0, sum.a], [sum.a, total]] : [[0, total]]
  const size = total > 20 ? 'crowd' : total > 10 ? 'many' : total > 4 ? 'some' : 'few'

  return (
    <KidScreen title={title} say={instructions} onBack={onExit}>
      <KidBar level={level} onLevel={restart} onHelp={help} />
      <Progress done={wins} />
      {round.sum && (
        <div className="kid-sum">
          {round.sum.a} {round.sum.op} {round.sum.b} = <span>{solved ? round.n : '?'}</span>
        </div>
      )}
      <div className={`kid-field ${size}`}>
        {groups.map(([from, to]) => (
          <div key={from}>
            {Array.from({ length: to - from }, (_, k) => {
              const i = from + k
              const at = counted.indexOf(i)
              // Al restar, los que se van aparecen tachados y no se cuentan.
              const gone = i >= round.n
              return (
                <button
                  key={i}
                  className={`${at >= 0 ? 'counted' : ''} ${gone ? 'gone' : ''}`}
                  disabled={gone}
                  onClick={() => count(i)}
                  aria-label={gone ? `${round.thing.one} que se va` : round.thing.one}
                >
                  {round.thing.emoji}
                  {at >= 0 && <b>{at + 1}</b>}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="kid-numbers">
        {round.options.map((n) => (
          <button
            key={n}
            className={`${wrong.includes(n) ? 'faded' : ''} ${solved && n === round.n ? 'matched' : ''}`}
            onClick={() => answer(n)}
            aria-label={`Número ${n}`}
          >
            {n}
          </button>
        ))}
      </div>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
