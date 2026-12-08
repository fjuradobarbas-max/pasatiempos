import { useEffect, useMemo, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal, formatTime } from '../../components/ui'
import { Keyboard } from '../../components/Keyboard'
import { dailySeed, markDailyDone, todayKey } from '../../lib/daily'
import { clearGame, latestGame, persistGame, resumable } from '../../lib/resume'
import { createRng, randomSeed } from '../../lib/random'
import {
  DIFFICULTY_LABEL,
  addResult,
  getResults,
  load,
  save,
  type Difficulty,
} from '../../lib/storage'
import { ALPHABET, clean, lettersOf, makePuzzle, phraseFits, type CipherPuzzle } from './engine'
import { FRASES } from './frases'

const GAME_ID = 'cifrado'
const SAVE_KEY = 'cifrado:current'
const HINT_PENALTY = 30

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  puzzle: CipherPuzzle
  /** Número → letra que ha puesto el jugador. */
  guesses: Record<number, string>
  hinted: number[]
  elapsed: number
  status: 'playing' | 'won' | 'solved'
}

function newGame(d: Difficulty, daily = false): GameState {
  const key = `played:${GAME_ID}:${d}`
  const candidates = FRASES.filter((f) => phraseFits(f, d))
  let played = load<string[]>(key, [])
  let pool = candidates.filter((f) => !played.includes(f))
  if (!pool.length) {
    played = []
    pool = candidates
  }
  const rng = createRng(daily ? dailySeed(GAME_ID, d) : randomSeed())
  const phrase = daily ? candidates[Math.floor(rng() * candidates.length)] : pool[Math.floor(rng() * pool.length)]
  if (!daily) save(key, [...played, phrase])
  return {
    difficulty: d,
    daily: daily ? todayKey() : undefined,
    puzzle: makePuzzle(phrase, d, rng),
    guesses: {},
    hinted: [],
    elapsed: 0,
    status: 'playing',
  }
}

function bestTime(d: Difficulty): number | null {
  const list = getResults(GAME_ID, d)
  return list.length ? Math.min(...list.map((r) => r.value)) : null
}

export function Cifrado({ onExit }: { onExit: () => void }) {
  const [game, setGame] = useState<GameState | null>(() => latestGame<GameState>(SAVE_KEY))
  const [saved, setSaved] = useState<GameState[]>(() => resumable<GameState>(SAVE_KEY))

  if (!game) {
    return (
      <div className="screen">
        <Header title="Cifrado" onBack={onExit} />
        <div className="start">
          <div className="start-emoji">🔐</div>
          <p className="muted">
            Cada número esconde siempre la misma letra. Descubre el refrán oculto.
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
              return b === null ? 'Sin récord' : `Récord ${formatTime(b)}`
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <Board
      key={game.puzzle.phrase + JSON.stringify(game.puzzle.code)}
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
  const [selected, setSelected] = useState<number | null>(null)
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [message, setMessage] = useState<string | null>(null)
  const [confirmSolve, setConfirmSolve] = useState(false)
  const [showWin, setShowWin] = useState(true)
  const { puzzle } = s

  const letterOf = useMemo(() => {
    const m: Record<number, string> = {}
    for (const ch of ALPHABET) m[puzzle.code[ch]] = ch
    return m
  }, [puzzle])

  const fixedNumbers = useMemo(
    () => new Set([...puzzle.given, ...s.hinted.map((n) => letterOf[n])].map((ch) => puzzle.code[ch])),
    [puzzle, s.hinted, letterOf],
  )
  const needed = useMemo(() => [...new Set(lettersOf(puzzle.phrase).map((ch) => puzzle.code[ch]))], [puzzle])

  const shown = (n: number): string => {
    if (s.status === 'solved' || fixedNumbers.has(n)) return letterOf[n]
    return s.guesses[n] ?? ''
  }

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
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2000)
    return () => clearTimeout(id)
  }, [message])

  // Victoria.
  useEffect(() => {
    if (s.status !== 'playing') return
    const done = needed.every((n) => fixedNumbers.has(n) || s.guesses[n] === letterOf[n])
    if (!done) return
    addResult({
      daily: s.daily,
      game: GAME_ID,
      difficulty: s.difficulty,
      value: s.elapsed + s.hinted.length * HINT_PENALTY,
      date: Date.now(),
      helped: s.hinted.length > 0,
    })
    setS((p) => ({ ...p, status: 'won' }))
  }, [s, needed, fixedNumbers, letterOf])

  const nextEmpty = (from: number | null): number | null => {
    const open = needed.filter((n) => !fixedNumbers.has(n) && !s.guesses[n])
    if (!open.length) return from
    // Sigue el orden de aparición en la frase.
    const order = lettersOf(puzzle.phrase).map((ch) => puzzle.code[ch])
    const start = from === null ? -1 : order.indexOf(from)
    for (let k = 1; k <= order.length; k++) {
      const n = order[(start + k) % order.length]
      if (open.includes(n) && n !== from) return n
    }
    return open[0]
  }

  const press = (k: string) => {
    if (s.status !== 'playing' || selected === null || fixedNumbers.has(selected)) return
    const n = selected
    setErrors((e) => {
      const x = new Set(e)
      x.delete(n)
      return x
    })
    if (k === 'back') {
      setS((p) => {
        const guesses = { ...p.guesses }
        delete guesses[n]
        return { ...p, guesses }
      })
      return
    }
    if (k === 'enter') return
    const letter = k.toUpperCase()
    setS((p) => {
      const guesses = { ...p.guesses }
      // Una letra solo puede corresponder a un número.
      for (const [num, l] of Object.entries(guesses)) if (l === letter) delete guesses[Number(num)]
      guesses[n] = letter
      return { ...p, guesses }
    })
    setSelected(nextEmpty(n))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') press('back')
      else if (/^[a-zñ]$/i.test(e.key)) press(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const hint = () => {
    if (s.status !== 'playing') return
    let n = selected
    if (n === null || fixedNumbers.has(n) || s.guesses[n] === letterOf[n]) {
      const wrong = needed.find((x) => !fixedNumbers.has(x) && s.guesses[x] && s.guesses[x] !== letterOf[x])
      n = wrong ?? needed.find((x) => !fixedNumbers.has(x) && !s.guesses[x]) ?? null
    }
    if (n === null) return
    const target = n
    setS((p) => {
      const guesses = { ...p.guesses }
      for (const [num, l] of Object.entries(guesses)) if (l === letterOf[target]) delete guesses[Number(num)]
      delete guesses[target]
      return { ...p, guesses, hinted: [...p.hinted, target] }
    })
    setMessage(`Pista: el ${target} es la ${letterOf[target]} (+${HINT_PENALTY} s)`)
    setSelected(nextEmpty(target))
  }

  const check = () => {
    const wrong = new Set<number>()
    for (const n of needed) if (s.guesses[n] && !fixedNumbers.has(n) && s.guesses[n] !== letterOf[n]) wrong.add(n)
    setErrors(wrong)
    setMessage(wrong.size ? `${wrong.size} ${wrong.size === 1 ? 'letra mal' : 'letras mal'}` : 'De momento, todo bien')
  }

  const used = new Map<string, string>()
  for (const n of needed) {
    const l = shown(n)
    if (l) used.set(l.toLowerCase(), 'no')
  }

  const words = clean(puzzle.phrase).split(' ')

  return (
    <div className="screen cifrado">
      <Header
        title="Cifrado"
        onBack={onMenu}
        right={<span className="timer">{formatTime(s.elapsed)}</span>}
      />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>{DIFFICULTY_LABEL[s.difficulty]}</span>
        <span className="muted">Pistas: {s.hinted.length}</span>
      </div>

      <div className="cipher">
        {words.map((w, wi) => (
          <div key={wi} className="cipher-word">
            {[...w].map((ch, ci) => {
              if (!ALPHABET.includes(ch)) return <span key={ci} className="cipher-punct">{ch}</span>
              const n = puzzle.code[ch]
              const classes = ['cipher-cell']
              if (fixedNumbers.has(n)) classes.push('fixed')
              if (selected === n) classes.push('selected')
              if (errors.has(n)) classes.push('error')
              return (
                <button key={ci} className={classes.join(' ')} onClick={() => setSelected(n)}>
                  <span className="cipher-letter">{shown(n)}</span>
                  <span className="cipher-num">{n}</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {message && <div className="toast">{message}</div>}

      {s.status === 'playing' ? (
        <>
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
          <Keyboard onKey={press} states={used} showEnter={false} />
        </>
      ) : (
        <div className="end-actions">
          <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
            Otro refrán ({DIFFICULTY_LABEL[s.difficulty]})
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
          <h2>¡Descifrado!</h2>
          <p>«{puzzle.phrase}»</p>
          <p className="big">{formatTime(s.elapsed + s.hinted.length * HINT_PENALTY)}</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setShowWin(false)}>
              Ver frase
            </button>
            <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
              Otro refrán
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
