import { useEffect, useMemo, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal, formatTime } from '../../components/ui'
import { Keyboard } from '../../components/Keyboard'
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
import { cellsOf, generate, type PlacedWord, type Puzzle, type Variant } from './engine'
import { generateDense } from './dense'

const cache = new Map<string, Puzzle>()
/** El autodefinido usa la rejilla compacta tipo revista; si no sale, la libre. */
function makePuzzle(seed: number, variant: Variant, d: Difficulty): Puzzle {
  const key = `${seed}|${variant}|${d}`
  let p = cache.get(key)
  if (!p) {
    p = (variant === 'autodefinido' ? generateDense(seed, d) : null) ?? generate(seed, variant, d)
    cache.set(key, p)
  }
  return p
}

const HINT_PENALTY = 30

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  seed: number
  letters: string[]
  hinted: number[]
  elapsed: number
  status: 'playing' | 'won' | 'solved'
}

const INFO: Record<Variant, { title: string; emoji: string; intro: string }> = {
  crucigrama: {
    title: 'Crucigrama',
    emoji: '✏️',
    intro: 'Toca una casilla para ver su definición. Toca otra vez para cambiar entre horizontal y vertical.',
  },
  autodefinido: {
    title: 'Autodefinido',
    emoji: '📰',
    intro: 'Las definiciones están dentro de la rejilla: la flecha indica hacia dónde va la palabra.',
  },
}

function bestTime(game: string, d: Difficulty): number | null {
  const list = getResults(game, d)
  return list.length ? Math.min(...list.map((r) => r.value)) : null
}

export function Crucigrama({ variant, onExit }: { variant: Variant; onExit: () => void }) {
  const saveKey = `${variant}:current`
  const [game, setGame] = useState<GameState | null>(() => latestGame<GameState>(saveKey))
  const [saved, setSaved] = useState<GameState[]>(() => resumable<GameState>(saveKey))
  const info = INFO[variant]

  const newGame = (d: Difficulty, daily = false): GameState => {
    let seed = daily ? dailySeed(variant, d) : randomSeed()
    if (!daily) {
      for (let i = 0; i < 10 && wasPlayed(variant, String(seed)); i++) seed = randomSeed()
      markPlayed(variant, String(seed))
    }
    const p = makePuzzle(seed, variant, d)
    return { difficulty: d, daily: daily ? todayKey() : undefined, seed, letters: new Array(p.grid.length).fill(''), hinted: [], elapsed: 0, status: 'playing' }
  }

  if (!game) {
    return (
      <div className="screen">
        <Header title={info.title} onBack={onExit} />
        <div className="start">
          <div className="start-emoji">{info.emoji}</div>
          <p className="muted">{info.intro}</p>
          {saved.map((sv) => (
            <button key={sv.daily ?? 'libre'} className="primary-btn" onClick={() => setGame(sv)}>
              Continuar {sv.daily ? 'reto del día' : 'partida'} ({DIFFICULTY_LABEL[sv.difficulty]}, {formatTime(sv.elapsed)})
            </button>
          ))}
          <DailyPicker game={variant} show={formatTime} onPick={(d) => setGame(newGame(d, true))} />
          <h2>Partida libre</h2>
          <DifficultyPicker
            onPick={(d) => {
              setGame(newGame(d))
            }}
            extra={(d) => {
              const b = bestTime(variant, d)
              return b === null ? 'Sin récord' : `Récord ${formatTime(b)}`
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <Board
      key={game.seed}
      variant={variant}
      initial={game}
      onNew={(d) => setGame(newGame(d))}
      onMenu={() => {
        setSaved(resumable<GameState>(saveKey))
        setGame(null)
      }}
    />
  )
}

function Board({
  variant,
  initial,
  onNew,
  onMenu,
}: {
  variant: Variant
  initial: GameState
  onNew: (d: Difficulty) => void
  onMenu: () => void
}) {
  const saveKey = `${variant}:current`
  const [s, setS] = useState(initial)
  const puzzle = useMemo(() => makePuzzle(s.seed, variant, s.difficulty), [s.seed, variant, s.difficulty])
  const { cols, grid, words } = puzzle
  const [wordIdx, setWordIdx] = useState(0)
  const [cell, setCell] = useState(() => cellsOf(words[0], cols)[0])
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [message, setMessage] = useState<string | null>(null)
  const [confirmSolve, setConfirmSolve] = useState(false)
  const [showWin, setShowWin] = useState(true)
  const total = s.elapsed + s.hinted.length * HINT_PENALTY
  const word = words[wordIdx]
  const wordCells = useMemo(() => new Set(cellsOf(word, cols)), [word, cols])

  // Casillas de definición (solo autodefinido): índice → palabras que define.
  const clueCells = useMemo(() => {
    const m = new Map<number, { w: PlacedWord; i: number }[]>()
    words.forEach((w, i) => {
      const at = w.across ? w.row * cols + w.col - 1 : (w.row - 1) * cols + w.col
      m.set(at, [...(m.get(at) ?? []), { w, i }])
    })
    return m
  }, [words, cols])
  const numbers = useMemo(() => {
    const m = new Map<number, number>()
    for (const w of words) m.set(w.row * cols + w.col, w.number!)
    return m
  }, [words, cols])

  useEffect(() => {
    if (s.status !== 'playing') return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setS((p) => ({ ...p, elapsed: p.elapsed + 1 }))
    }, 1000)
    return () => clearInterval(id)
  }, [s.status])

  useEffect(() => {
    if (s.status === 'playing') persistGame(saveKey, s)
    else clearGame(saveKey, s)
  }, [s, saveKey])

  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2000)
    return () => clearTimeout(id)
  }, [message])

  useEffect(() => {
    if (s.status !== 'playing') return
    const done = grid.every((g, i) => !g || s.letters[i] === g)
    if (!done) return
    addResult({
      daily: s.daily, game: variant, difficulty: s.difficulty, value: total, date: Date.now(), helped: s.hinted.length > 0 })
    setS((p) => ({ ...p, status: 'won' }))
  }, [s, grid, variant, total])

  const selectCell = (i: number) => {
    if (!grid[i]) {
      // En el autodefinido, tocar una definición selecciona su palabra.
      const defs = clueCells.get(i)
      if (variant === 'autodefinido' && defs) {
        const pickIdx = defs.length > 1 && defs[0].i === wordIdx ? defs[1].i : defs[0].i
        setWordIdx(pickIdx)
        setCell(cellsOf(words[pickIdx], cols)[0])
      }
      return
    }
    const containing = words.map((w, k) => ({ w, k })).filter(({ w }) => cellsOf(w, cols).includes(i))
    let next = containing.find(({ k }) => k === wordIdx)?.k
    if (i === cell && containing.length > 1) next = containing.find(({ k }) => k !== wordIdx)!.k
    if (next === undefined) next = containing[0].k
    setWordIdx(next)
    setCell(i)
  }

  const fixed = (i: number) => s.hinted.includes(i) || s.status !== 'playing'

  const press = (k: string) => {
    if (s.status !== 'playing' || k === 'enter') return
    const list = cellsOf(word, cols)
    const pos = list.indexOf(cell)
    if (k === 'back') {
      if (!fixed(cell) && s.letters[cell]) {
        setLetter(cell, '')
      } else if (pos > 0) {
        const prev = list[pos - 1]
        setCell(prev)
        if (!fixed(prev)) setLetter(prev, '')
      }
      return
    }
    if (!fixed(cell)) setLetter(cell, k.toUpperCase())
    // Avanza a la siguiente casilla libre de la palabra.
    const nextFree = list.slice(pos + 1).find((i) => !fixed(i))
    if (nextFree !== undefined) setCell(nextFree)
  }

  const setLetter = (i: number, l: string) => {
    setErrors((e) => {
      const n = new Set(e)
      n.delete(i)
      return n
    })
    setS((p) => {
      const letters = p.letters.slice()
      letters[i] = l
      return { ...p, letters }
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') press('back')
      else if (/^[a-zñ]$/i.test(e.key)) press(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const moveWord = (delta: number) => {
    const n = (wordIdx + delta + words.length) % words.length
    setWordIdx(n)
    const list = cellsOf(words[n], cols)
    setCell(list.find((i) => !s.letters[i]) ?? list[0])
  }

  const hint = () => {
    let target = cell
    if (s.letters[target] === grid[target] || fixed(target)) {
      const list = cellsOf(word, cols)
      const t = list.find((i) => s.letters[i] !== grid[i] && !fixed(i))
      if (t === undefined) {
        setMessage('Esta palabra ya está bien')
        return
      }
      target = t
    }
    setS((p) => {
      const letters = p.letters.slice()
      letters[target] = grid[target]
      return { ...p, letters, hinted: [...p.hinted, target] }
    })
    setMessage(`Pista: +${HINT_PENALTY} s`)
  }

  const check = () => {
    const wrong = new Set<number>()
    grid.forEach((g, i) => {
      if (g && s.letters[i] && s.letters[i] !== g) wrong.add(i)
    })
    setErrors(wrong)
    setMessage(wrong.size ? `${wrong.size} ${wrong.size === 1 ? 'letra mal' : 'letras mal'}` : 'De momento, todo bien')
  }

  const auto = variant === 'autodefinido'

  // Solo se dibuja la zona usada de la rejilla.
  const box = useMemo(() => {
    const used = grid.map((g, i) => (g || (auto && clueCells.has(i)) ? i : -1)).filter((i) => i >= 0)
    const rs = used.map((i) => Math.floor(i / cols))
    const cs = used.map((i) => i % cols)
    return { r0: Math.min(...rs), r1: Math.max(...rs), c0: Math.min(...cs), c1: Math.max(...cs) }
  }, [grid, cols, auto, clueCells])
  const visible: number[] = []
  for (let r = box.r0; r <= box.r1; r++) for (let c = box.c0; c <= box.c1; c++) visible.push(r * cols + c)

  return (
    <div className={`screen crucigrama ${auto ? 'auto' : ''}`}>
      <Header
        title={INFO[variant].title}
        onBack={onMenu}
        right={<span className="timer">{formatTime(total)}</span>}
      />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>{DIFFICULTY_LABEL[s.difficulty]}</span>
        <span className="muted">Pistas: {s.hinted.length}</span>
      </div>

      <div
        className="cw-grid"
        style={{ gridTemplateColumns: `repeat(${box.c1 - box.c0 + 1}, minmax(0, 1fr))`, maxWidth: `min(${(box.c1 - box.c0 + 1) * (auto ? 64 : 44)}px, calc((100dvh - 390px) * ${(box.c1 - box.c0 + 1) / (box.r1 - box.r0 + 1)}))` }}
      >
        {visible.map((i) => {
          const g = grid[i]
          if (!g) {
            const defs = auto ? clueCells.get(i) : undefined
            if (defs)
              return (
                <button key={i} className={`cw-clue ${defs.some((d) => d.i === wordIdx) ? 'active' : ''}`} onClick={() => selectCell(i)}>
                  {defs.map((d) => (
                    <span key={d.i}>
                      {d.w.clue}
                      <b>{d.w.across ? '▶' : '▼'}</b>
                    </span>
                  ))}
                </button>
              )
            return <div key={i} className="cw-block" />
          }
          const classes = ['cw-cell']
          if (wordCells.has(i)) classes.push('in-word')
          if (i === cell && s.status === 'playing') classes.push('current')
          if (s.hinted.includes(i)) classes.push('hinted')
          if (errors.has(i)) classes.push('error')
          const shown = s.status === 'solved' ? g : s.letters[i]
          return (
            <button key={i} className={classes.join(' ')} onClick={() => selectCell(i)}>
              {!auto && numbers.has(i) && <small>{numbers.get(i)}</small>}
              {shown}
            </button>
          )
        })}
      </div>

      {message && <div className="toast">{message}</div>}

      {s.status === 'playing' ? (
        <>
          <div className="clue-bar">
            <button onClick={() => moveWord(-1)} aria-label="Anterior">
              ‹
            </button>
            <p>
              <strong>
                {auto ? '' : `${word.number} `}
                {word.across ? 'Horizontal' : 'Vertical'}:
              </strong>{' '}
              {word.clue} <span className="muted">({word.word.length})</span>
            </p>
            <button onClick={() => moveWord(1)} aria-label="Siguiente">
              ›
            </button>
          </div>
          <div className="tools three">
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
          <Keyboard onKey={press} showEnter={false} />
        </>
      ) : (
        <div className="end-actions">
          <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
            Otro {INFO[variant].title.toLowerCase()} ({DIFFICULTY_LABEL[s.difficulty]})
          </button>
          <button className="secondary-btn" onClick={onMenu}>
            Cambiar dificultad
          </button>
        </div>
      )}

      {confirmSolve && (
        <Modal onClose={() => setConfirmSolve(false)}>
          <h2>¿Ver la solución?</h2>
          <p>La partida terminará y no contará para el ranking.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setConfirmSolve(false)}>
              Seguir jugando
            </button>
            <button
              className="primary-btn"
              onClick={() => {
                setConfirmSolve(false)
                setErrors(new Set())
                setS({ ...s, status: 'solved' })
                if (s.daily) markDailyDone(variant, s.difficulty, null)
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
          <h2>¡Completado!</h2>
          <p className="big">{formatTime(total)}</p>
          {s.hinted.length > 0 && (
            <p className="muted">
              {formatTime(s.elapsed)} + {s.hinted.length} {s.hinted.length === 1 ? 'pista' : 'pistas'} × {HINT_PENALTY} s
            </p>
          )}
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setShowWin(false)}>
              Ver rejilla
            </button>
            <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
              Otro
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
