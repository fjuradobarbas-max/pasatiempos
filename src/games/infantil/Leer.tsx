import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { load, save } from '../../lib/storage'
import { KidBar, KidScreen, Party, Progress, ROUNDS, useLevel, useSequence } from './comun'
import { PRAISE } from './datos'
import { readRound, type Level, type ReadRound } from './engine'
import { wordText, type Word } from './palabras'
import { sound, speak, wait } from './voz'

const rng = createRng(randomSeed())

const named = (w: Word) => `${w.fem ? 'la' : 'el'} ${wordText(w)}`
const phrase = (r: ReadRound) => (r.words.length === 1 ? wordText(r.words[0]) : r.words.map(named).join(' y '))

function instructions(r: ReadRound): string {
  if (r.kind === 'formar') return '¿Qué es este dibujo? Toca las sílabas en orden para escribir su nombre.'
  return r.words.length === 1 ? 'Lee la palabra y toca su dibujo.' : 'Lee la frase y toca los dibujos que dice.'
}

/** Trozos que se leen por separado: sílabas de una palabra o palabras de una frase. */
const chunks = (r: ReadRound) => (r.words.length === 1 ? r.words[0].syllables : phrase(r).split(' '))

export function Leer({ onExit }: { onExit: () => void }) {
  const [level, setLevel] = useLevel('leer')
  const [round, setRound] = useState(() => readRound(level, rng))
  const [wrong, setWrong] = useState<number[]>([])
  /** Sílabas ya colocadas al formar la palabra. */
  const [placed, setPlaced] = useState(0)
  const [solved, setSolved] = useState(false)
  const [wins, setWins] = useState(0)
  const [party, setParty] = useState(false)
  const [upper, setUpper] = useState(() => load('infantil:mayusculas', true))
  const sequence = useSequence()
  const show = (text: string) => (upper ? text.toLocaleUpperCase('es') : text)
  const say = instructions(round)

  useEffect(() => {
    speak(say)
    // Solo al entrar: las rondas siguientes se anuncian al empezar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const next = (l: Level) => {
    const r = readRound(l, rng, round)
    setRound(r)
    setWrong([])
    setPlaced(0)
    setSolved(false)
    speak(instructions(r))
  }

  const restart = (l: Level) => {
    sequence()
    setLevel(l)
    setWins(0)
    setParty(false)
    next(l)
  }

  const win = async () => {
    const active = sequence()
    setSolved(true)
    setWins(wins + 1)
    sound.good()
    const praise = PRAISE[Math.floor(rng() * PRAISE.length)]
    await Promise.all([speak(`${praise} ${phrase(round)}.`), wait(1800)])
    if (!active()) return
    if (wins + 1 === ROUNDS) setParty(true)
    else next(level)
  }

  /** Lee despacio, trozo a trozo, y después todo junto. */
  const help = async () => {
    if (solved) return
    const active = sequence()
    for (const c of chunks(round)) {
      await Promise.all([speak(c), wait(600)])
      if (!active()) return
    }
    speak(phrase(round))
  }

  const choose = (option: Word[], i: number) => {
    if (solved || wrong.includes(i)) return
    if (option.every((w, k) => w === round.words[k])) {
      win()
      return
    }
    sequence()
    setWrong([...wrong, i])
    sound.soft()
    speak(`Aquí pone otra cosa. ¡Prueba otra vez!`)
  }

  const place = (piece: string) => {
    if (solved) return
    sequence()
    const { syllables } = round.words[0]
    if (piece !== syllables[placed]) {
      sound.soft()
      speak(`${piece}. Esa no va ahora. ¡Prueba otra!`)
      return
    }
    setPlaced(placed + 1)
    if (placed + 1 === syllables.length) win()
    else {
      sound.tap()
      speak(piece)
    }
  }

  return (
    <KidScreen title="Leer" say={say} onBack={onExit}>
      <KidBar level={level} onLevel={restart} onHelp={help} />
      <Progress done={wins} />
      {round.kind === 'elegir' ? (
        <>
          <div className={`kid-word ${round.words.length > 1 ? 'phrase' : ''}`}>
            {chunks(round).map((c, i) => (
              <button
                key={i}
                onClick={() => {
                  if (solved) return
                  sequence()
                  speak(c)
                }}
              >
                {show(c)}
              </button>
            ))}
          </div>
          <div className="kid-cards read">
            {round.options.map((o, i) => (
              <button
                key={i}
                className={`kid-card up ${wrong.includes(i) ? 'faded' : ''} ${solved && o.every((w, k) => w === round.words[k]) ? 'matched' : ''}`}
                onClick={() => choose(o, i)}
                aria-label={o.map(wordText).join(' y ')}
              >
                {o.map((w) => w.emoji).join(' ')}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="kid-build">
          <div>{round.words[0].emoji}</div>
          <div className="kid-word">
            {round.words[0].syllables.map((s, i) => (
              <span key={i} className={i < placed ? 'filled' : 'slot'}>
                {i < placed ? show(s) : ''}
              </span>
            ))}
          </div>
          <div className="kid-word pieces">
            {round.pieces.map((p) => (
              <button key={p} onClick={() => place(p)} disabled={round.words[0].syllables.slice(0, placed).includes(p)}>
                {show(p)}
              </button>
            ))}
          </div>
        </div>
      )}
      <button
        className="kid-case"
        onClick={() => {
          save('infantil:mayusculas', !upper)
          setUpper(!upper)
        }}
      >
        {upper ? 'Ver en minúsculas' : 'VER EN MAYÚSCULAS'}
      </button>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
