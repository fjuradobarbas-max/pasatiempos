import { useEffect, useState } from 'react'
import { GAMES, gameById } from './games/catalog'
import { Sudoku } from './games/sudoku/Sudoku'
import { PalabraOculta } from './games/palabra/PalabraOculta'
import { Crucigrama } from './games/crucigrama/Crucigrama'
import { Infantil } from './games/infantil/Infantil'
import { unlockSound } from './games/infantil/voz'
import { EntreLineas } from './games/entrelineas/EntreLineas'
import { Impostor } from './games/impostor/Impostor'
import { Faros } from './games/faros/Faros'
import { Bingo } from './games/bingo/Bingo'
import { Header } from './components/ui'
import { Cuenta } from './screens/Cuenta'
import { Ranking } from './screens/Ranking'
import { useProfile, useUser } from './lib/firebase'
import { Avatar } from './components/Avatar'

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
  const user = useUser()
  const profile = useProfile(user)

  useEffect(() => {
    const color = game?.colors[0] ?? '#6366f1'
    document.documentElement.style.setProperty('--accent', color)
    document.documentElement.style.setProperty('--accent-2', game?.colors[1] ?? '#8b5cf6')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [game])

  if (route === 'cuenta') return <Cuenta onBack={() => go('')} onRanking={() => go('ranking')} />
  if (route === 'ranking') return <Ranking onBack={() => go('')} onAccount={() => go('cuenta')} />
  if (route === 'infantil' || route.startsWith('infantil/'))
    return (
      <Infantil route={route.slice(9)} go={(r) => go(r ? `infantil/${r}` : 'infantil')} onExit={() => go('')} />
    )
  if (route === 'sudoku') return <Sudoku onExit={() => go('')} />
  if (route === 'crucigrama') return <Crucigrama key="c" variant="crucigrama" onExit={() => go('')} />
  if (route === 'autodefinido') return <Crucigrama key="a" variant="autodefinido" onExit={() => go('')} />
  if (route === 'entre-lineas') return <EntreLineas onExit={() => go('')} />
  if (route === 'impostor') return <Impostor onExit={() => go('')} />
  if (route === 'seis-faros') return <Faros onExit={() => go('')} />
  if (route === 'bingo') return <Bingo onExit={() => go('')} />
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
        <div className="home-top">
          <h1>Pasatiempos</h1>
          <button className="account-btn" onClick={() => go('cuenta')} aria-label="Mi cuenta">
            {user ? <Avatar name={user.displayName} photo={profile?.photo} /> : '👤'}
          </button>
        </div>
        <p>{user ? `Hola, ${user.displayName ?? ''}. Elige un juego` : 'Elige un juego'}</p>
        <button className="ranking-banner" onClick={() => go('ranking')}>
          🏆 Ranking familiar
        </button>
        <button
          className="kid-banner"
          onClick={() => {
            unlockSound()
            go('infantil')
          }}
        >
          <span>🧸</span>
          <div>
            <strong>Zona infantil</strong>
            <small>Juegos con voz para los más pequeños</small>
          </div>
        </button>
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
