import { useEffect, useMemo, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal, formatTime } from '../../components/ui'
import { randomSeed } from '../../lib/random'
import { dailySeed, markDailyDone, todayKey } from '../../lib/daily'
import { clearGame, latestGame, persistGame, resumable } from '../../lib/resume'
import {
  DIFFICULTY_LABEL,
  addResult,
  getResults,
  markPlayed,
  wasPlayed,
  type Difficulty,
} from '../../lib/storage'
import { SceneView } from './SceneView'
import { generateScene, makeDifferences } from './scene'

const GAME_ID = 'diferencias'
const SAVE_KEY = 'diferencias:current'
const HINT_PENALTY = 30
const MISS_PENALTY = 5

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  seed: number
  found: number[]
  hints: number
  misses: number
  elapsed: number
  status: 'playing' | 'won' | 'solved'
}

function newGame(d: Difficulty, daily = false): GameState {
  let seed = daily ? dailySeed(GAME_ID, d) : randomSeed()
  if (!daily) {
    for (let i = 0; i < 10 && wasPlayed(GAME_ID, String(seed)); i++) seed = randomSeed()
    markPlayed(GAME_ID, String(seed))
  }
  return { difficulty: d, daily: daily ? todayKey() : undefined, seed, found: [], hints: 0, misses: 0, elapsed: 0, status: 'playing' }
}

function bestTime(d: Difficulty): number | null {
  const list = getResults(GAME_ID, d)
  return list.length ? Math.min(...list.map((r) => r.value)) : null
}

export function Diferencias({ onExit }: { onExit: () => void }) {
  const [game, setGame] = useState<GameState | null>(() => latestGame<GameState>(SAVE_KEY))
  const [saved, setSaved] = useState<GameState[]>(() => resumable<GameState>(SAVE_KEY))

  if (!game) {
    return (
      <div className="screen">
        <Header title="Las Diferencias" onBack={onExit} />
        <div className="start">
          <div className="start-emoji">🔍</div>
          <p className="muted">
            Toca en cualquiera de los dos dibujos donde veas algo distinto. Cada fallo suma {MISS_PENALTY} s.
          </p>
          {saved.map((sv) => (
            <button key={sv.daily ?? 'libre'} className="primary-btn" onClick={() => setGame(sv)}>
              Continuar {sv.daily ? 'reto del día' : 'partida'} ({DIFFICULTY_LABEL[sv.difficulty]}, {formatTime(sv.elapsed)})
            </button>
          ))}
          <DailyPicker game={GAME_ID} show={formatTime} onPick={(d) => setGame(newGame(d, true))} />
          <h2>Partida libre</h2>
          <DifficultyPicker
            onPick={(d) => {
              setGame(newGame(d))
            }}
            extra={(d) => {
              const b = bestTime(d)
              const n = d === 'facil' ? 5 : d === 'media' ? 7 : 9
              return `${n} diferencias · ${b === null ? 'sin récord' : `récord ${formatTime(b)}`}`
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <Board
      key={game.seed}
      initial={game}
      onNew={(d) => setGame(newGame(d))}
      onMenu={() => {
        setSaved(resumable<GameState>(SAVE_KEY))
        setGame(null)
      }}
    />
  )
}

function Board({
  initial,
  onNew,
  onMenu,
}: {
  initial: GameState
  onNew: (d: Difficulty) => void
  onMenu: () => void
}) {
  const [s, setS] = useState(initial)
  const [hint, setHint] = useState<number | null>(null)
  const [flashes, setFlashes] = useState<{ x: number; y: number; key: number }[]>([])
  const [confirmSolve, setConfirmSolve] = useState(false)
  const [showWin, setShowWin] = useState(true)
  const scene = useMemo(() => generateScene(s.seed), [s.seed])
  const { modified, differences } = useMemo(
    () => makeDifferences(scene, s.difficulty, s.seed),
    [scene, s.difficulty, s.seed],
  )
  const total = s.elapsed + s.hints * HINT_PENALTY + s.misses * MISS_PENALTY

  useEffect(() => {
    if (s.status !== 'playing') return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setS((p) => ({ ...p, elapsed: p.elapsed + 1 }))
    }, 1000)
    return () => clearInterval(id)
  }, [s.status])

  useEffect(() => {
    if (s.status === 'playing') persistGame(SAVE_KEY, s)
    else clearGame(SAVE_KEY, s)
  }, [s])

  useEffect(() => {
    if (s.status !== 'playing' || s.found.length < differences.length) return
    addResult({
      daily: s.daily, game: GAME_ID, difficulty: s.difficulty, value: total, date: Date.now(), helped: s.hints > 0 })
    setS((p) => ({ ...p, status: 'won' }))
  }, [s, differences.length, total])

  const tap = (x: number, y: number) => {
    if (s.status !== 'playing') return
    const hit = differences.find(
      (d) => !s.found.includes(d.id) && Math.hypot(d.cx - x, d.cy - y) <= d.r + 8,
    )
    if (hit) {
      setS((p) => ({ ...p, found: [...p.found, hit.id] }))
      if (hint === hit.id) setHint(null)
      navigator.vibrate?.(30)
      return
    }
    // Tocar una ya encontrada no penaliza.
    if (differences.some((d) => Math.hypot(d.cx - x, d.cy - y) <= d.r + 8)) return
    const key = Date.now()
    setFlashes((f) => [...f, { x, y, key }])
    setTimeout(() => setFlashes((f) => f.filter((z) => z.key !== key)), 700)
    setS((p) => ({ ...p, misses: p.misses + 1 }))
  }

  const askHint = () => {
    const next = differences.find((d) => !s.found.includes(d.id))
    if (!next) return
    setHint(next.id)
    setS((p) => ({ ...p, hints: p.hints + 1 }))
  }

  const marks = differences
    .filter((d) => s.found.includes(d.id) || s.status === 'solved' || d.id === hint)
    .map((d) => ({
      ...d,
      kind: (s.found.includes(d.id) ? 'found' : s.status === 'solved' ? 'solution' : 'hint') as
        | 'found'
        | 'solution'
        | 'hint',
    }))

  return (
    <div className="screen diferencias">
      <Header title="Las Diferencias" onBack={onMenu} right={<span className="timer">{formatTime(total)}</span>} />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>{DIFFICULTY_LABEL[s.difficulty]}</span>
        <span className="found-count">
          {s.found.length} / {differences.length}
        </span>
      </div>
      <div className="scenes">
        <SceneView scene={scene} marks={marks} onTap={tap} flashes={flashes} />
        <SceneView scene={modified} marks={marks} onTap={tap} flashes={flashes} />
      </div>

      {s.status === 'playing' ? (
        <div className="tools two">
          <button className="tool" onClick={askHint}>
            <span>💡</span>Pista (+{HINT_PENALTY} s)
          </button>
          <button className="tool" onClick={() => setConfirmSolve(true)}>
            <span>👁</span>Resolver
          </button>
        </div>
      ) : (
        <div className="end-actions">
          <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
            Otro dibujo ({DIFFICULTY_LABEL[s.difficulty]})
          </button>
          <button className="secondary-btn" onClick={onMenu}>
            Cambiar dificultad
          </button>
        </div>
      )}

      {confirmSolve && (
        <Modal onClose={() => setConfirmSolve(false)}>
          <h2>¿Ver las diferencias?</h2>
          <p>La partida terminará y no contará para el ranking.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setConfirmSolve(false)}>
              Seguir jugando
            </button>
            <button
              className="primary-btn"
              onClick={() => {
                setConfirmSolve(false)
                setS({ ...s, status: 'solved' })
                if (s.daily) markDailyDone(GAME_ID, s.difficulty, null)
              }}
            >
              Ver solución
            </button>
          </div>
        </Modal>
      )}

      {s.status === 'won' && showWin && (
        <Modal onClose={() => setShowWin(false)}>
          <div className="win-emoji">🎉</div>
          <h2>¡Todas encontradas!</h2>
          <p className="big">{formatTime(total)}</p>
          {(s.hints > 0 || s.misses > 0) && (
            <p className="muted">
              {formatTime(s.elapsed)}
              {s.misses > 0 && ` + ${s.misses} ${s.misses === 1 ? 'fallo' : 'fallos'}`}
              {s.hints > 0 && ` + ${s.hints} ${s.hints === 1 ? 'pista' : 'pistas'}`}
            </p>
          )}
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setShowWin(false)}>
              Ver dibujo
            </button>
            <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
              Otro dibujo
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
