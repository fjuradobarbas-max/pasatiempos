import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { KidBar, KidScreen, Party, Progress, ROUNDS, useLevel, useSequence } from './comun'
import { PRAISE, withArticle, type Thing } from './datos'
import { oddRound, type Level } from './engine'
import { sound, speak, wait } from './voz'

const SAY = '¿Qué dibujo sobra? Toca el que no es como los demás.'
const rng = createRng(randomSeed())

export function QueSobra({ onExit }: { onExit: () => void }) {
  const [level, setLevel] = useLevel('sobra')
  const [round, setRound] = useState(() => oddRound(level, rng))
  const [wrong, setWrong] = useState<Thing[]>([])
  const [solved, setSolved] = useState(false)
  const [helped, setHelped] = useState(false)
  const [wins, setWins] = useState(0)
  const [party, setParty] = useState(false)
  const sequence = useSequence()

  useEffect(() => {
    speak(SAY)
  }, [])

  const next = (l: Level) => {
    setRound((r) => oddRound(l, rng, r))
    setWrong([])
    setSolved(false)
    setHelped(false)
  }

  const restart = (l: Level) => {
    sequence()
    setLevel(l)
    setWins(0)
    setParty(false)
    next(l)
    speak('¿Qué dibujo sobra?')
  }

  const tap = async (c: Thing) => {
    if (solved || wrong.includes(c)) return
    if (c !== round.odd) {
      setWrong([...wrong, c])
      sound.soft()
      speak(`${withArticle(c)} no sobra. ¡Prueba otra vez!`)
      return
    }
    const active = sequence()
    setSolved(true)
    setWins(wins + 1)
    sound.good()
    const praise = PRAISE[Math.floor(rng() * PRAISE.length)]
    await Promise.all([speak(`${praise} Sobra ${withArticle(c)}. Los demás son ${round.group.label}.`), wait(1800)])
    if (!active()) return
    if (wins + 1 === ROUNDS) {
      setParty(true)
      return
    }
    next(level)
    speak('¿Y ahora? ¿Qué sobra?')
  }

  return (
    <KidScreen title="¿Qué sobra?" say={SAY} onBack={onExit}>
      <KidBar
        level={level}
        onLevel={restart}
        onHelp={() => {
          if (solved) return
          setHelped(true)
          speak(`Mira: casi todos son ${round.group.label}. ¿Cuál no?`)
        }}
      />
      <Progress done={wins} />
      <div className={`kid-cards n${round.cards.length}`}>
        {round.cards.map((c) => (
          <button
            key={c.emoji}
            className={`kid-card up ${wrong.includes(c) ? 'faded' : ''} ${solved && c === round.odd ? 'matched' : ''} ${helped && !solved && c === round.odd ? 'wiggle' : ''}`}
            onClick={() => tap(c)}
            aria-label={c.one}
          >
            {c.emoji}
          </button>
        ))}
      </div>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
