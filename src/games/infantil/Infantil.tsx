import { useEffect } from 'react'
import { Colorear } from './Colorear'
import { KidScreen } from './comun'
import { DiferenciasInfantil } from './Diferencias'
import { Leer } from './Leer'
import { Numeros } from './Numeros'
import { Parejas } from './Parejas'
import { QueSobra } from './QueSobra'
import { speak } from './voz'
import './infantil.css'

const GAMES = [
  { id: 'parejas', name: 'Parejas', emoji: '🃏', color: '#f472b6' },
  { id: 'que-sobra', name: '¿Qué sobra?', emoji: '🤔', color: '#fb923c' },
  { id: 'contar', name: 'Contar', emoji: '🔢', color: '#38bdf8' },
  { id: 'sumas', name: 'Sumar y restar', emoji: '➕', color: '#a78bfa' },
  { id: 'leer', name: 'Leer', emoji: '📖', color: '#facc15' },
  { id: 'diferencias', name: 'Diferencias', emoji: '🔍', color: '#2dd4bf' },
  { id: 'colorear', name: 'Colorear', emoji: '🎨', color: '#4ade80' },
]

const SAY = '¿A qué quieres jugar? Parejas, qué sobra, contar, sumar y restar, leer, diferencias, o colorear.'

/** `route` es lo que va detrás de «infantil/»: juego y, en Colorear, el dibujo. */
export function Infantil({ route, go, onExit }: { route: string; go: (r: string) => void; onExit: () => void }) {
  const [game, item] = route.split('/')
  const back = () => go('')
  if (game === 'parejas') return <Parejas onExit={back} />
  if (game === 'que-sobra') return <QueSobra onExit={back} />
  if (game === 'contar' || game === 'sumas') return <Numeros key={game} mode={game} onExit={back} />
  if (game === 'leer') return <Leer onExit={back} />
  if (game === 'diferencias') return <DiferenciasInfantil onExit={back} />
  if (game === 'colorear') return <Colorear id={item} go={(id) => go(id ? `colorear/${id}` : 'colorear')} onExit={back} />
  return <Portada go={go} onExit={onExit} />
}

function Portada({ go, onExit }: { go: (r: string) => void; onExit: () => void }) {
  useEffect(() => {
    speak(SAY)
  }, [])
  return (
    <KidScreen title="Zona infantil" say={SAY} onBack={onExit}>
      <div className="kid-menu">
        {GAMES.map((g) => (
          <button key={g.id} style={{ background: g.color }} onClick={() => go(g.id)}>
            <span>{g.emoji}</span>
            {g.name}
          </button>
        ))}
      </div>
    </KidScreen>
  )
}
