import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { KidBar, KidScreen, Party, useLevel, useSequence } from './comun'
import { withArticle } from './datos'
import { dealPairs, type Level } from './engine'
import { sound, speak, wait } from './voz'

const SAY = 'Busca las parejas. Toca dos cartas que sean iguales.'
const rng = createRng(randomSeed())

export function Parejas({ onExit }: { onExit: () => void }) {
  const [level, setLevel] = useLevel('parejas')
  const [deal, setDeal] = useState(() => dealPairs(level, rng))
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<string[]>([])
  const [peek, setPeek] = useState(false)
  const [party, setParty] = useState(false)
  const sequence = useSequence()

  useEffect(() => {
    speak(SAY)
  }, [])

  const restart = (l: Level) => {
    sequence()
    setLevel(l)
    setDeal((d) => dealPairs(l, rng, d))
    setOpen([])
    setFound([])
    setPeek(false)
    setParty(false)
  }

  const flip = async (i: number) => {
    const card = deal.cards[i]
    if (peek || open.length === 2 || open.includes(i) || found.includes(card.emoji)) return
    const active = sequence()
    const now = [...open, i]
    setOpen(now)
    sound.tap()
    if (now.length === 1) {
      speak(withArticle(card))
      return
    }
    if (deal.cards[now[0]] === card) {
      const all = [...found, card.emoji]
      setFound(all)
      setOpen([])
      sound.good()
      await Promise.all([speak(`¡Sí! ${withArticle(card)}`), wait(700)])
      if (active() && all.length * 2 === deal.cards.length) setParty(true)
    } else {
      await Promise.all([speak(withArticle(card)), wait(1100)])
      if (active()) setOpen([])
    }
  }

  const help = async () => {
    if (peek || open.length === 2) return
    const active = sequence()
    setPeek(true)
    await Promise.all([speak('¡Mira bien las cartas!'), wait(2000)])
    if (active()) setPeek(false)
  }

  return (
    <KidScreen title="Parejas" say={SAY} onBack={onExit}>
      <KidBar level={level} onLevel={restart} onHelp={help} />
      <div className={`kid-cards n${deal.cards.length}`}>
        {deal.cards.map((c, i) => {
          const matched = found.includes(c.emoji)
          const up = matched || peek || open.includes(i)
          return (
            <button
              key={i}
              className={`kid-card ${up ? 'up' : ''} ${matched ? 'matched' : ''}`}
              onClick={() => flip(i)}
              aria-label={up ? c.one : `Carta ${i + 1}`}
            >
              {up ? c.emoji : '❓'}
            </button>
          )
        })}
      </div>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
