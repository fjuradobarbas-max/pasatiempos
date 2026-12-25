import { useEffect, useState } from 'react'
import { randomSeed, createRng } from '../../lib/random'
import { SceneView } from '../diferencias/SceneView'
import { KidBar, KidScreen, Party, Progress, useLevel, useSequence } from './comun'
import { numberWord, PRAISE } from './datos'
import { differenceRound, type Level } from './engine'
import { sound, speak, wait } from './voz'

const rng = createRng(randomSeed())
/** Margen alrededor de cada diferencia, para dedos pequeños. */
const MARGIN = 14

export function DiferenciasInfantil({ onExit }: { onExit: () => void }) {
  const [level, setLevel] = useLevel('diferencias')
  const [round, setRound] = useState(() => differenceRound(level, rng))
  const [found, setFound] = useState<number[]>([])
  const [hint, setHint] = useState<number | null>(null)
  const [party, setParty] = useState(false)
  const sequence = useSequence()
  const { scene, modified, differences } = round
  const say = `Los dos dibujos no son iguales. Busca ${numberWord(differences.length)} cosas distintas y tócalas.`

  useEffect(() => {
    speak(say)
    // Solo al entrar: al cambiar de nivel se anuncia allí.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const restart = (l: Level) => {
    sequence()
    setLevel(l)
    const next = differenceRound(l, rng)
    setRound(next)
    setFound([])
    setHint(null)
    setParty(false)
    speak(`Busca ${numberWord(next.differences.length)} cosas distintas.`)
  }

  const tap = async (x: number, y: number) => {
    const near = differences
      .map((d) => ({ d, away: Math.hypot(d.cx - x, d.cy - y) }))
      .filter(({ d, away }) => away <= d.r + MARGIN)
      .sort((a, b) => a.away - b.away)
    if (found.length === differences.length) return
    const hit = near.find(({ d }) => !found.includes(d.id))?.d
    if (!hit) {
      if (near.length) return // ya encontrada
      sound.soft()
      speak('Ahí son iguales. ¡Sigue buscando!')
      return
    }
    const active = sequence()
    const left = differences.length - found.length - 1
    setFound([...found, hit.id])
    setHint(null)
    sound.good()
    const praise = PRAISE[Math.floor(rng() * PRAISE.length)]
    if (left > 0) {
      speak(`${praise} ${left === 1 ? 'Queda una' : `Quedan ${numberWord(left)}`}.`)
      return
    }
    await Promise.all([speak('¡Las has encontrado todas!'), wait(1500)])
    if (active()) setParty(true)
  }

  const help = () => {
    const next = differences.find((d) => !found.includes(d.id))
    if (!next) return
    setHint(next.id)
    speak('Mira dentro del círculo. ¿Qué ha cambiado?')
  }

  const marks = differences
    .filter((d) => found.includes(d.id) || d.id === hint)
    .map((d) => ({ ...d, kind: found.includes(d.id) ? ('found' as const) : ('hint' as const) }))

  return (
    <KidScreen title="Diferencias" say={say} onBack={onExit}>
      <KidBar level={level} onLevel={restart} onHelp={help} />
      <Progress done={found.length} total={differences.length} />
      <div className="kid-scenes">
        <SceneView scene={scene} marks={marks} onTap={tap} />
        <SceneView scene={modified} marks={marks} onTap={tap} />
      </div>
      {party && <Party onAgain={() => restart(level)} onExit={onExit} />}
    </KidScreen>
  )
}
