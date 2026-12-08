import { useCallback, useEffect, useMemo, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal, formatTime } from '../../components/ui'
import { randomSeed } from '../../lib/random'
import { dailySeed, markDailyDone, todayKey } from '../../lib/daily'
import { clearGame, latestGame, persistGame, resumable } from '../../lib/resume'
import {
  DIFFICULTY_LABEL,
  addResult,
  fingerprint,
  getResults,
  markPlayed,
  wasPlayed,
  type Difficulty,
} from '../../lib/storage'
import { PEERS, generate, gridKey, type Grid } from './engine'

const GAME_ID = 'sudoku'
const SAVE_KEY = 'sudoku:current'
/** Segundos que se suman al tiempo por cada pista pedida. */
export const HINT_PENALTY = 30

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  puzzle: Grid
  solution: Grid
  values: Grid
  notes: number[]
  hinted: number[]
  hints: number
  elapsed: number
  status: 'playing' | 'won' | 'solved'
}

function newGame(difficulty: Difficulty, daily = false): GameState {
  let p = generate(daily ? dailySeed(GAME_ID, difficulty) : randomSeed(), difficulty)
  if (!daily) {
    for (let tries = 0; tries < 20 && wasPlayed(GAME_ID, fingerprint(gridKey(p.puzzle))); tries++) {
      p = generate(randomSeed(), difficulty)
    }
    markPlayed(GAME_ID, fingerprint(gridKey(p.puzzle)))
  }
  return {
    difficulty,
    daily: daily ? todayKey() : undefined,
    puzzle: p.puzzle,
    solution: p.solution,
    values: p.puzzle.slice(),
    notes: new Array(81).fill(0),
    hinted: [],
    hints: 0,
    elapsed: 0,
    status: 'playing',
  }
}

function bestTime(d: Difficulty): number | null {
  const list = getResults(GAME_ID, d)
  return list.length ? Math.min(...list.map((r) => r.value)) : null
}

export function Sudoku({ onExit }: { onExit: () => void }) {
  const [game, setGame] = useState<GameState | null>(() => latestGame<GameState>(SAVE_KEY))
  const [saved, setSaved] = useState<GameState[]>(() => resumable<GameState>(SAVE_KEY))

  if (!game) {
    return (
      <div className="screen">
        <Header title="Sudoku" onBack={onExit} />
        <div className="start">
          <div className="start-emoji">🔢</div>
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
              return b === null ? 'Sin récord' : `Récord ${formatTime(b)}`
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <Board
      key={gridKey(game.puzzle)}
      initial={game}
      onExit={onExit}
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
  onExit,
  onNew,
  onMenu,
}: {
  initial: GameState
  onExit: () => void
  onNew: (d: Difficulty) => void
  onMenu: () => void
}) {
  const [s, setS] = useState<GameState>(initial)
  const [selected, setSelected] = useState<number | null>(null)
  const [notesMode, setNotesMode] = useState(false)
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [history, setHistory] = useState<GameState[]>([])
  const [confirmSolve, setConfirmSolve] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  // Cronómetro (se pausa si la app pasa a segundo plano).
  useEffect(() => {
    if (s.status !== 'playing') return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setS((p) => ({ ...p, elapsed: p.elapsed + 1 }))
    }, 1000)
    return () => clearInterval(id)
  }, [s.status])

  // Guardado automático.
  useEffect(() => {
    if (s.status === 'playing') persistGame(SAVE_KEY, s)
    else clearGame(SAVE_KEY, s)
  }, [s])

  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2200)
    return () => clearTimeout(id)
  }, [message])

  const update = useCallback(
    (fn: (p: GameState) => GameState) => {
      setHistory((h) => [...h.slice(-100), s])
      setS(fn)
    },
    [s],
  )

  // Detecta la victoria y guarda el resultado.
  useEffect(() => {
    if (s.status !== 'playing' || !s.values.every((v, i) => v === s.solution[i])) return
    addResult({
      daily: s.daily,
      game: GAME_ID,
      difficulty: s.difficulty,
      value: s.elapsed + s.hints * HINT_PENALTY,
      date: Date.now(),
      helped: s.hints > 0,
    })
    setS((p) => ({ ...p, status: 'won' }))
  }, [s])

  const fixed = (i: number) => s.puzzle[i] !== 0 || s.hinted.includes(i)

  const input = (d: number) => {
    if (selected === null || fixed(selected) || s.status !== 'playing') return
    const i = selected
    setErrors((e) => {
      const n = new Set(e)
      n.delete(i)
      return n
    })
    if (notesMode && d !== 0) {
      update((p) => {
        const notes = p.notes.slice()
        notes[i] ^= 1 << d
        const values = p.values.slice()
        values[i] = 0
        return { ...p, notes, values }
      })
      return
    }
    update((p) => {
      const values = p.values.slice()
      const notes = p.notes.slice()
      values[i] = values[i] === d ? 0 : d
      notes[i] = 0
      // Al poner un número, se borra esa nota en las casillas relacionadas.
      if (values[i]) for (const q of PEERS[i]) notes[q] &= ~(1 << d)
      return { ...p, values, notes }
    })
  }

  const hint = () => {
    if (s.status !== 'playing') return
    let target: number | null = null
    if (selected !== null && !fixed(selected) && s.values[selected] !== s.solution[selected]) {
      target = selected
    } else {
      const wrong = s.values.findIndex((v, i) => v !== 0 && v !== s.solution[i])
      if (wrong >= 0) target = wrong
      else {
        // La casilla vacía con menos opciones: la más fácil de deducir.
        let best = -1
        let bestCount = 10
        s.values.forEach((v, i) => {
          if (v) return
          const used = new Set(PEERS[i].map((q) => s.values[q]))
          const c = 9 - [...used].filter((x) => x).length
          if (c < bestCount) {
            best = i
            bestCount = c
          }
        })
        target = best
      }
    }
    if (target === null || target < 0) return
    const t = target
    setSelected(t)
    setErrors((e) => {
      const n = new Set(e)
      n.delete(t)
      return n
    })
    setMessage(`Pista: +${HINT_PENALTY} s`)
    update((p) => {
      const values = p.values.slice()
      const notes = p.notes.slice()
      values[t] = p.solution[t]
      notes[t] = 0
      for (const q of PEERS[t]) notes[q] &= ~(1 << p.solution[t])
      return { ...p, values, notes, hinted: [...p.hinted, t], hints: p.hints + 1 }
    })
  }

  const check = () => {
    const wrong = new Set<number>()
    s.values.forEach((v, i) => {
      if (v && v !== s.solution[i]) wrong.add(i)
    })
    setErrors(wrong)
    setMessage(wrong.size ? `${wrong.size} ${wrong.size === 1 ? 'error' : 'errores'}` : '¡Todo correcto!')
  }

  const solve = () => {
    setConfirmSolve(false)
    setErrors(new Set())
    setS((p) => ({ ...p, values: p.solution.slice(), notes: new Array(81).fill(0), status: 'solved' }))
    if (s.daily) markDailyDone(GAME_ID, s.difficulty, null)
  }

  const undo = () => {
    if (!history.length || s.status !== 'playing') return
    const prev = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setS({ ...prev, elapsed: s.elapsed })
  }

  // Teclado físico (por si se juega en tablet con teclado u ordenador).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') input(Number(e.key))
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') input(0)
      else if (selected !== null && e.key.startsWith('Arrow')) {
        const r = Math.floor(selected / 9)
        const c = selected % 9
        const nr = e.key === 'ArrowUp' ? (r + 8) % 9 : e.key === 'ArrowDown' ? (r + 1) % 9 : r
        const nc = e.key === 'ArrowLeft' ? (c + 8) % 9 : e.key === 'ArrowRight' ? (c + 1) % 9 : c
        setSelected(nr * 9 + nc)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const selValue = selected !== null ? s.values[selected] : 0
  const counts = useMemo(() => {
    const c = new Array(10).fill(0)
    s.values.forEach((v, i) => {
      if (v && v === s.solution[i]) c[v]++
    })
    return c
  }, [s.values, s.solution])

  return (
    <div className="screen sudoku">
      <Header
        title="Sudoku"
        onBack={onMenu}
        right={<span className="timer">{formatTime(s.elapsed)}</span>}
      />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>{DIFFICULTY_LABEL[s.difficulty]}</span>
        <span className="muted">Pistas: {s.hints}</span>
      </div>

      <div className="sudoku-grid" role="grid">
        {s.values.map((v, i) => {
          const r = Math.floor(i / 9)
          const c = i % 9
          const related =
            selected !== null &&
            (Math.floor(selected / 9) === r ||
              selected % 9 === c ||
              (Math.floor(selected / 27) === Math.floor(i / 27) &&
                Math.floor((selected % 9) / 3) === Math.floor(c / 3)))
          const classes = ['cell']
          if (s.puzzle[i]) classes.push('given')
          else if (s.hinted.includes(i)) classes.push('hinted')
          else if (v) classes.push('user')
          if (related) classes.push('related')
          if (selValue && v === selValue) classes.push('same')
          if (selected === i) classes.push('selected')
          if (errors.has(i)) classes.push('error')
          if (c % 3 === 2 && c < 8) classes.push('br')
          if (r % 3 === 2 && r < 8) classes.push('bb')
          return (
            <button key={i} className={classes.join(' ')} onClick={() => setSelected(i)}>
              {v ? (
                v
              ) : s.notes[i] ? (
                <span className="notes">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <span key={d}>{s.notes[i] & (1 << d) ? d : ''}</span>
                  ))}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {message && <div className="toast">{message}</div>}

      {s.status === 'playing' ? (
        <>
          <div className="tools">
            <button className="tool" onClick={undo} disabled={!history.length}>
              <span>↶</span>Deshacer
            </button>
            <button className="tool" onClick={() => input(0)}>
              <span>⌫</span>Borrar
            </button>
            <button className={`tool ${notesMode ? 'on' : ''}`} onClick={() => setNotesMode(!notesMode)}>
              <span>✎</span>Notas {notesMode ? 'ON' : 'OFF'}
            </button>
            <button className="tool" onClick={hint}>
              <span>💡</span>Pista
            </button>
            <button className="tool" onClick={check}>
              <span>✓</span>Comprobar
            </button>
            <button className="tool" onClick={() => setConfirmSolve(true)}>
              <span>👁</span>Resolver
            </button>
          </div>
          <div className="numpad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
              <button key={d} className={counts[d] >= 9 ? 'done' : ''} onClick={() => input(d)}>
                {d}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="end-actions">
          <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
            Otra partida ({DIFFICULTY_LABEL[s.difficulty]})
          </button>
          <button className="secondary-btn" onClick={onMenu}>
            Cambiar dificultad
          </button>
        </div>
      )}

      {confirmSolve && (
        <Modal onClose={() => setConfirmSolve(false)}>
          <h2>¿Ver la solución?</h2>
          <p>La partida terminará y no contará para el récord.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setConfirmSolve(false)}>
              Seguir jugando
            </button>
            <button className="primary-btn" onClick={solve}>
              Ver solución
            </button>
          </div>
        </Modal>
      )}

      {s.status === 'won' && <WinModal state={s} onNew={() => onNew(s.difficulty)} onExit={onExit} />}
    </div>
  )
}

function WinModal({ state, onNew, onExit }: { state: GameState; onNew: () => void; onExit: () => void }) {
  const [open, setOpen] = useState(true)
  if (!open) return null
  const total = state.elapsed + state.hints * HINT_PENALTY
  const best = bestTime(state.difficulty)
  return (
    <Modal onClose={() => setOpen(false)}>
      <div className="win-emoji">🎉</div>
      <h2>¡Resuelto!</h2>
      <p className="big">{formatTime(total)}</p>
      {state.hints > 0 && (
        <p className="muted">
          {formatTime(state.elapsed)} + {state.hints} {state.hints === 1 ? 'pista' : 'pistas'} × {HINT_PENALTY} s
        </p>
      )}
      {best === total && <p className="record">¡Nuevo récord!</p>}
      <div className="modal-actions">
        <button className="secondary-btn" onClick={onExit}>
          Menú
        </button>
        <button className="primary-btn" onClick={onNew}>
          Otra partida
        </button>
      </div>
    </Modal>
  )
}
