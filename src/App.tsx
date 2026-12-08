import { useEffect, useState } from 'react'
import { GAMES, gameById } from './games/catalog'
import { Sudoku } from './games/sudoku/Sudoku'
import { PalabraOculta } from './games/palabra/PalabraOculta'
import { Cifrado } from './games/cifrado/Cifrado'
import { Header } from './components/ui'

function useHashRoute(): [string, (r: string) => void] {
  const read = () => window.location.hash.replace(/^#\/?/, '')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return [route, (r) => (window.location.hash = r ? `/${r}` : '')]
}

export default function App() {
  const [route, go] = useHashRoute()
  const game = gameById(route)

  useEffect(() => {
    const color = game?.colors[0] ?? '#6366f1'
    document.documentElement.style.setProperty('--accent', color)
    document.documentElement.style.setProperty('--accent-2', game?.colors[1] ?? '#8b5cf6')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [game])

  if (route === 'sudoku') return <Sudoku onExit={() => go('')} />
  if (route === 'cifrado') return <Cifrado onExit={() => go('')} />
  if (route === 'palabra-oculta') return <PalabraOculta onExit={() => go('')} />

  if (game) {
    return (
      <div className="screen">
        <Header title={game.name} onBack={() => go('')} />
        <div className="coming-soon">
          <div className="coming-emoji">{game.emoji}</div>
          <p>Este juego está en construcción.</p>
          <p className="muted">¡Muy pronto podrás jugarlo!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="screen home">
      <div className="home-hero">
        <h1>Pasatiempos</h1>
        <p>Elige un juego</p>
      </div>
      <div className="game-grid">
        {GAMES.map((g) => (
          <button
            key={g.id}
            className={`game-card ${g.ready ? '' : 'soon'}`}
            style={{ background: `linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]})` }}
            onClick={() => go(g.id)}
          >
            <span className="game-emoji">{g.emoji}</span>
            <span className="game-name">{g.name}</span>
            <span className="game-desc">{g.ready ? g.description : 'Próximamente'}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
