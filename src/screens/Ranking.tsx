import { useEffect, useState } from 'react'
import { Header, formatTime } from '../components/ui'
import { GAMES } from '../games/catalog'
import { Avatar } from '../components/Avatar'
import { fetchPhotos, fetchRanking, useUser, type BestScore } from '../lib/firebase'
import { DIFFICULTY_LABEL, type Difficulty } from '../lib/storage'
import { todayKey } from '../lib/daily'

/** Cómo se muestra la marca de cada juego (siempre gana la menor). */
const FORMAT: Record<string, { label: string; show: (v: number) => string }> = {
  sudoku: { label: 'Mejor tiempo', show: formatTime },
  cifrado: { label: 'Mejor tiempo', show: formatTime },
  diferencias: { label: 'Mejor tiempo', show: formatTime },
  'entre-lineas': { label: 'Mejor tiempo', show: formatTime },
  crucigrama: { label: 'Mejor tiempo', show: formatTime },
  autodefinido: { label: 'Mejor tiempo', show: formatTime },
  'letras-en-juego': { label: 'Mejor puntuación', show: (v) => `${v} puntos` },
  'palabra-oculta': {
    label: 'Menos intentos',
    show: (v) => (v > 6 ? 'Sin acertar' : `${v} ${v === 1 ? 'intento' : 'intentos'}`),
  },
}

const RANKED = GAMES.filter((g) => FORMAT[g.id])
const MEDALS = ['🥇', '🥈', '🥉']

export function Ranking({ onBack, onAccount }: { onBack: () => void; onAccount: () => void }) {
  const user = useUser()
  const [game, setGame] = useState(RANKED[0].id)
  const [difficulty, setDifficulty] = useState<Difficulty>('facil')
  const [mode, setMode] = useState<'hoy' | 'siempre'>('hoy')
  const [rows, setRows] = useState<BestScore[] | null>(null)
  const [error, setError] = useState(false)
  const [photos, setPhotos] = useState<Record<string, string>>({})

  useEffect(() => {
    if (user) fetchPhotos().then(setPhotos).catch(() => {})
  }, [user])

  useEffect(() => {
    if (!user) return
    let alive = true
    setRows(null)
    setError(false)
    fetchRanking(mode === 'hoy' ? `${game}@${todayKey()}` : game, difficulty)
      .then((r) => alive && setRows(r))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [user, game, difficulty, mode])

  const fmt = FORMAT[game]

  return (
    <div className="screen">
      <Header title="Ranking familiar" onBack={onBack} />
      {user === null ? (
        <div className="start">
          <div className="start-emoji">🏆</div>
          <p>Entra con tu cuenta para ver el ranking de la familia.</p>
          <button className="primary-btn" onClick={onAccount}>
            Entrar o crear cuenta
          </button>
        </div>
      ) : (
        <>
          <div className="segmented">
            <button className={mode === 'hoy' ? 'on' : ''} onClick={() => setMode('hoy')}>
              📅 Reto de hoy
            </button>
            <button className={mode === 'siempre' ? 'on' : ''} onClick={() => setMode('siempre')}>
              🏅 Mejores marcas
            </button>
          </div>
          <div className="chips">
            {RANKED.map((g) => (
              <button
                key={g.id}
                className={`chip ${g.id === game ? 'on' : ''}`}
                style={g.id === game ? { background: `linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]})` } : {}}
                onClick={() => setGame(g.id)}
              >
                {g.emoji} {g.name}
              </button>
            ))}
          </div>
          <div className="segmented">
            {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
              <button key={d} className={d === difficulty ? 'on' : ''} onClick={() => setDifficulty(d)}>
                {DIFFICULTY_LABEL[d]}
              </button>
            ))}
          </div>
          <p className="muted small center">
            {mode === 'hoy' ? 'Todos habéis jugado la misma partida. ' : ''}
            {fmt.label}. Las ayudas penalizan.
          </p>
          <div className="ranking">
            {error && <p className="center muted">No se ha podido cargar. ¿Tienes conexión?</p>}
            {!error && rows === null && <p className="center muted">Cargando…</p>}
            {rows?.length === 0 && (
              <p className="center muted">
                {mode === 'hoy' ? 'Nadie ha hecho aún el reto de hoy en este nivel. ¡Sé el primero!' : 'Nadie ha jugado aún a este nivel. ¡Sé el primero!'}
              </p>
            )}
            {rows?.map((r, i) => (
              <div key={r.uid} className={`rank-row ${user && r.uid === user.uid ? 'me' : ''}`}>
                <span className="rank-pos">{MEDALS[i] ?? i + 1}</span>
                <Avatar name={r.name} photo={photos[r.uid]} size={40} />
                <span className="rank-name">
                  {r.name}
                  {mode === 'siempre' && (
                    <small>
                      {r.played} {r.played === 1 ? 'partida' : 'partidas'}
                    </small>
                  )}
                </span>
                <span className="rank-value">{fmt.show(r.best)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
