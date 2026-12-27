import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { load, save } from '../../lib/storage'
import { KidBar, KidScreen, Party, Progress, randomPraise, ROUNDS, useLevel, useSequence } from './comun'
import { readRound, type Level, type ReadRound } from './engine'
import { getLang } from './idioma'
import { wordText, type Word } from './palabras'
import { txt } from './textos'
import { sound, speak, wait } from './voz'

const rng = createRng(randomSeed())

const phrase = (r: ReadRound) => (r.words.length === 1 ? wordText(r.words[0]) : r.words.map(txt().named).join(txt().and))

/** Trozos que se leen por separado: sílabas de una palabra o palabras de una frase. En inglés, la palabra va entera. */
const chunks = (r: ReadRound) => (r.words.length === 1 && getLang() === 'es' ? r.words[0].syllables : phrase(r).split(' '))

export function Leer({ onExit }: { onExit: () => void }) {
  const [level, setLevel] = useLevel('leer')
  const [round, setRound] = useState(() => readRound(level, rng, undefined, getLang()))
  const [wrong, setWrong] = useState<number[]>([])
  /** Sílabas ya colocadas al formar la palabra. */
  const [placed, setPlaced] = useState(0)
  const [solved, setSolved] = useState(false)
  const [wins, setWins] = useState(0)
  const [party, setParty] = useState(false)
  const [upper, setUpper] = useState(() => load('infantil:mayusculas', true))
  const sequence = useSequence()
  const show = (text: string) => (upper ? text.toLocaleUpperCase('es') : text)
  const say = txt().readSay(round)

  useEffect(() => {
    speak(say)
    // Solo al entrar: las rondas siguientes se anuncian al empezar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const next = (l: Level) => {
    const r = readRound(l, rng, round, getLang())
    setRound(r)
    setWrong([])
    setPlaced(0)
    setSolved(false)
    speak(txt().readSay(r))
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
    const praise = randomPraise(rng)
    await Promise.all([speak(`${praise} ${phrase(round)}.`), wait(1800)])
    if (!active()) return
    if (wins + 1 === ROUNDS) setParty(true)
    else next(level)
  }

  /** Lee despacio, trozo a trozo, y después todo junto. */
  const help = async () => {
    if (solved) return
    const active = sequence()
    // En inglés se deletrea al formar la palabra; si solo hay un trozo, basta con decirlo una vez.
    const parts = round.kind === 'formar' ? round.words[0].syllables : chunks(round)
    for (const c of parts.length > 1 ? parts : []) {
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
    speak(txt().readWrong)
  }

  const place = (piece: string) => {
    if (solved) return
    sequence()
    const { syllables } = round.words[0]
    if (piece !== syllables[placed]) {
      sound.soft()
      speak(txt().pieceWrong(piece))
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
    <KidScreen title={txt().games.leer} say={say} onBack={onExit}>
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
                aria-label={o.map(wordText).join(txt().and)}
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
        {upper ? txt().lower : txt().upper}
      </button>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
