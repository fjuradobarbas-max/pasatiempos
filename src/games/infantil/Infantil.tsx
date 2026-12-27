import { useEffect, useState } from 'react'
import { Colorear } from './Colorear'
import { KidScreen } from './comun'
import { DiferenciasInfantil } from './Diferencias'
import { Leer } from './Leer'
import { Numeros } from './Numeros'
import { Parejas } from './Parejas'
import { QueSobra } from './QueSobra'
import { getLang, setLang, type Lang } from './idioma'
import { txt } from './textos'
import { speak } from './voz'
import './infantil.css'

const GAMES = [
  { id: 'parejas', emoji: '🃏', color: '#f472b6' },
  { id: 'que-sobra', emoji: '🤔', color: '#fb923c' },
  { id: 'contar', emoji: '🔢', color: '#38bdf8' },
  { id: 'sumas', emoji: '➕', color: '#a78bfa' },
  { id: 'leer', emoji: '📖', color: '#facc15' },
  { id: 'diferencias', emoji: '🔍', color: '#2dd4bf' },
  { id: 'colorear', emoji: '🎨', color: '#4ade80' },
] as const

const LANGS: { id: Lang; name: string; flag: string }[] = [
  { id: 'es', name: 'Castellano', flag: '🇪🇸' },
  { id: 'en', name: 'English', flag: '🇬🇧' },
]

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
  const [lang, setCurrent] = useState(getLang)
  useEffect(() => {
    speak(txt().chooseGame)
  }, [])

  const choose = (l: Lang) => {
    setLang(l)
    setCurrent(l)
    speak(txt().chooseGame)
  }

  return (
    <KidScreen title={txt().zone} say={txt().chooseGame} onBack={onExit}>
      <div className="kid-langs">
        {LANGS.map((l) => (
          <button key={l.id} lang={l.id} className={l.id === lang ? 'on' : ''} aria-pressed={l.id === lang} onClick={() => choose(l.id)}>
            <span>{l.flag}</span> {l.name}
          </button>
        ))}
      </div>
      <div className="kid-menu">
        {GAMES.map((g) => (
          <button key={g.id} style={{ background: g.color }} onClick={() => go(g.id)}>
            <span>{g.emoji}</span>
            {txt().games[g.id]}
          </button>
        ))}
      </div>
    </KidScreen>
  )
}
