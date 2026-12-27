import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { KidBar, KidScreen, Party, Progress, randomPraise, ROUNDS, useLevel, useSequence } from './comun'
import type { Thing } from './datos'
import { oddRound, type Level } from './engine'
import { txt } from './textos'
import { sound, speak, wait } from './voz'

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
    speak(txt().oddSay)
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
    speak(txt().oddShort)
  }

  const tap = async (c: Thing) => {
    if (solved || wrong.includes(c)) return
    if (c !== round.odd) {
      setWrong([...wrong, c])
      sound.soft()
      speak(txt().oddWrong(c))
      return
    }
    const active = sequence()
    setSolved(true)
    setWins(wins + 1)
    sound.good()
    const praise = randomPraise(rng)
    await Promise.all([speak(`${praise} ${txt().oddRight(c, round.group)}`), wait(1800)])
    if (!active()) return
    if (wins + 1 === ROUNDS) {
      setParty(true)
      return
    }
    next(level)
    speak(txt().oddNext)
  }

  return (
    <KidScreen title={txt().games['que-sobra']} say={txt().oddSay} onBack={onExit}>
      <KidBar
        level={level}
        onLevel={restart}
        onHelp={() => {
          if (solved) return
          setHelped(true)
          speak(txt().oddHint(round.group))
        }}
      />
      <Progress done={wins} />
      <div className={`kid-cards n${round.cards.length}`}>
        {round.cards.map((c) => (
          <button
            key={c.emoji}
            className={`kid-card up ${wrong.includes(c) ? 'faded' : ''} ${solved && c === round.odd ? 'matched' : ''} ${helped && !solved && c === round.odd ? 'wiggle' : ''}`}
            onClick={() => tap(c)}
            aria-label={txt().thing(c)}
          >
            {c.emoji}
          </button>
        ))}
      </div>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
