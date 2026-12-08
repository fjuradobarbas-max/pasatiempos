import { useEffect, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal } from '../../components/ui'
import { Keyboard } from '../../components/Keyboard'
import { dailySeed, markDailyDone, todayKey } from '../../lib/daily'
import { clearGame, latestGame, persistGame, resumable } from '../../lib/resume'
import {
  DIFFICULTY_LABEL,
  addResult,
  getResults,
  load,
  save,
  type Difficulty,
} from '../../lib/storage'
import { LENGTH, MAX_TRIES, loadWords, normalize, score, type Mark, type WordLists } from './engine'

const GAME_ID = 'palabra-oculta'
const SAVE_KEY = 'palabra:current'

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  /** Palabra con tildes, para mostrarla al final. */
  answer: string
  guesses: string[]
  /** Posiciones reveladas con pistas. */
  revealed: number[]
  status: 'playing' | 'won' | 'lost' | 'solved'
  start: number
}

function pickAnswer(words: WordLists, difficulty: Difficulty): string {
  const key = `played:${GAME_ID}:${difficulty}`
  let played = load<string[]>(key, [])
  let pool = words.solutions.filter((w) => !played.includes(w))
  if (!pool.length) {
    // Se han jugado todas: se empieza de nuevo.
    played = []
    pool = words.solutions
  }
  const answer = pool[Math.floor(Math.random() * pool.length)]
  save(key, [...played, answer])
  return answer
}

function stats(d: Difficulty) {
  const list = getResults(GAME_ID, d)
  const wins = list.filter((r) => r.value <= MAX_TRIES)
  return {
    played: list.length,
    avg: wins.length ? wins.reduce((a, r) => a + r.value, 0) / wins.length : null,
  }
}

export function PalabraOculta({ onExit }: { onExit: () => void }) {
  const [words, setWords] = useState<Record<number, WordLists> | null>(null)
  const [game, setGame] = useState<GameState | null>(() => latestGame<GameState>(SAVE_KEY))
  const [saved, setSaved] = useState<GameState[]>(() => resumable<GameState>(SAVE_KEY))

  useEffect(() => {
    loadWords().then(setWords)
  }, [])

  const start = (d: Difficulty, daily = false) => {
    if (!words) return
    const list = words[LENGTH[d]].solutions
    setGame({
      difficulty: d,
      daily: daily ? todayKey() : undefined,
      answer: daily ? list[dailySeed(GAME_ID, d) % list.length] : pickAnswer(words[LENGTH[d]], d),
      guesses: [],
      revealed: [],
      status: 'playing',
      start: Date.now(),
    })
  }

  if (!game || !words) {
    return (
      <div className="screen">
        <Header title="Palabra Oculta" onBack={onExit} />
        <div className="start">
          <div className="start-emoji">🟩</div>
          <p className="muted">
            Adivina la palabra en {MAX_TRIES} intentos. Verde: letra en su sitio. Amarillo: está, pero en
            otro sitio. Gris: no está.
          </p>
          {!words && <p>Cargando diccionario…</p>}
          {words && saved.map((sv) => (
            <button key={sv.daily ?? 'libre'} className="primary-btn" onClick={() => setGame(sv)}>
              Continuar {sv.daily ? 'reto del día' : 'partida'} ({DIFFICULTY_LABEL[sv.difficulty]})
            </button>
          ))}
          {words && (
            <>
              <DailyPicker
                game={GAME_ID}
                show={(v) => (v > MAX_TRIES ? 'Sin acertar' : `${v} intentos`)}
                onPick={(d) => start(d, true)}
              />
              <h2>Partida libre</h2>
              <DifficultyPicker
                onPick={start}
                extra={(d) => {
                  const st = stats(d)
                  const avg = st.avg === null ? '' : ` · media ${st.avg.toFixed(1)} intentos`
                  return `${LENGTH[d]} letras${avg}`
                }}
              />
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <Board
      key={game.answer + game.start}
      initial={game}
      lists={words[LENGTH[game.difficulty]]}
      onNew={(d) => start(d)}
      onMenu={() => {
        setSaved(resumable<GameState>(SAVE_KEY))
        setGame(null)
      }}
    />
  )
}

function Board({
  initial,
  lists,
  onNew,
  onMenu,
}: {
  initial: GameState
  lists: WordLists
  onNew: (d: Difficulty) => void
  onMenu: () => void
}) {
  const [s, setS] = useState(initial)
  const [current, setCurrent] = useState('')
  const [shake, setShake] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmSolve, setConfirmSolve] = useState(false)
  const [showEnd, setShowEnd] = useState(true)
  const len = LENGTH[s.difficulty]
  const answer = normalize(s.answer)

  useEffect(() => {
    if (s.status === 'playing') persistGame(SAVE_KEY, s)
    else clearGame(SAVE_KEY, s)
  }, [s])

  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2000)
    return () => clearTimeout(id)
  }, [message])

  const finish = (next: GameState) => {
    addResult({
      daily: next.daily,
      game: GAME_ID,
      difficulty: next.difficulty,
      // Intentos usados (+1 por pista). Una derrota cuenta como 7.
      value: next.status === 'won' ? next.guesses.length + next.revealed.length : MAX_TRIES + 1,
      date: Date.now(),
      helped: next.revealed.length > 0,
    })
  }

  const submit = () => {
    if (current.length !== len) {
      setMessage(`Faltan letras`)
      setShake(true)
      return
    }
    if (!lists.valid.has(current)) {
      setMessage('No está en el diccionario')
      setShake(true)
      return
    }
    const guesses = [...s.guesses, current]
    let status: GameState['status'] = 'playing'
    if (current === answer) status = 'won'
    else if (guesses.length >= MAX_TRIES) status = 'lost'
    const next = { ...s, guesses, status }
    setS(next)
    setCurrent('')
    if (status !== 'playing') finish(next)
  }

  const press = (k: string) => {
    if (s.status !== 'playing') return
    if (k === 'enter') submit()
    else if (k === 'back') setCurrent((c) => c.slice(0, -1))
    else if (current.length < len) setCurrent((c) => c + k)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        press('enter')
      }
      else if (e.key === 'Backspace') press('back')
      else if (/^[a-zñ]$/i.test(e.key)) press(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!shake) return
    const id = setTimeout(() => setShake(false), 500)
    return () => clearTimeout(id)
  }, [shake])

  const hint = () => {
    if (s.status !== 'playing') return
    const known = new Set<number>(s.revealed)
    for (const g of s.guesses) [...g].forEach((ch, i) => ch === answer[i] && known.add(i))
    const missing = [...answer].map((_, i) => i).filter((i) => !known.has(i))
    if (!missing.length) {
      setMessage('Ya conoces todas las letras')
      return
    }
    const pos = missing[Math.floor(Math.random() * missing.length)]
    setS({ ...s, revealed: [...s.revealed, pos] })
    setMessage(`Pista: la letra ${pos + 1} es ${answer[pos].toUpperCase()}`)
  }

  const solve = () => {
    setConfirmSolve(false)
    setS({ ...s, status: 'solved' })
    if (s.daily) markDailyDone(GAME_ID, s.difficulty, null)
  }

  // Estado de cada tecla según los intentos.
  const keyState = new Map<string, Mark>()
  for (const g of s.guesses) {
    score(g, answer).forEach((m, i) => {
      const prev = keyState.get(g[i])
      if (prev === 'ok' || (prev === 'near' && m === 'no')) return
      keyState.set(g[i], m)
    })
  }

  const rows = Array.from({ length: MAX_TRIES }, (_, r) => {
    if (r < s.guesses.length) return { letters: [...s.guesses[r]], marks: score(s.guesses[r], answer) }
    if (r === s.guesses.length && s.status === 'playing')
      return { letters: [...current.padEnd(len)], marks: null, current: true }
    return { letters: Array(len).fill(' '), marks: null }
  })

  return (
    <div className="screen palabra">
      <Header title="Palabra Oculta" onBack={onMenu} />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>
          {DIFFICULTY_LABEL[s.difficulty]} · {len} letras
        </span>
        <span className="muted">Pistas: {s.revealed.length}</span>
      </div>

      {s.revealed.length > 0 && (
        <div className="word-hints">
          {[...answer].map((ch, i) => (
            <span key={i} className={s.revealed.includes(i) ? 'shown' : ''}>
              {s.revealed.includes(i) ? ch.toUpperCase() : '·'}
            </span>
          ))}
        </div>
      )}

      <div className="word-board" style={{ ['--len' as string]: len }}>
        {rows.map((row, r) => (
          <div key={r} className={`word-row ${row.current && shake ? 'shake' : ''}`}>
            {row.letters.map((ch, i) => (
              <div
                key={i}
                className={`tile ${row.marks ? `flip ${row.marks[i]}` : ch.trim() ? 'filled' : ''}`}
                style={{ animationDelay: `${i * 0.12}s` }}
              >
                {ch.trim().toUpperCase()}
              </div>
            ))}
          </div>
        ))}
      </div>

      {message && <div className="toast">{message}</div>}

      {s.status === 'playing' ? (
        <>
          <div className="tools two">
            <button className="tool" onClick={hint}>
              <span>💡</span>Pista
            </button>
            <button className="tool" onClick={() => setConfirmSolve(true)}>
              <span>👁</span>Resolver
            </button>
          </div>
          <Keyboard onKey={press} states={keyState} />
        </>
      ) : (
        <div className="end-actions">
          <p className="answer-reveal">
            La palabra era <strong>{s.answer.toUpperCase()}</strong>
          </p>
          <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
            Otra palabra ({DIFFICULTY_LABEL[s.difficulty]})
          </button>
          <button className="secondary-btn" onClick={onMenu}>
            Cambiar dificultad
          </button>
        </div>
      )}

      {confirmSolve && (
        <Modal onClose={() => setConfirmSolve(false)}>
          <h2>¿Ver la palabra?</h2>
          <p>La partida terminará y no contará para el ranking.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setConfirmSolve(false)}>
              Seguir jugando
            </button>
            <button className="primary-btn" onClick={solve}>
              Ver palabra
            </button>
          </div>
        </Modal>
      )}

      {(s.status === 'won' || s.status === 'lost') && showEnd && (
        <Modal onClose={() => setShowEnd(false)}>
          <div className="win-emoji">{s.status === 'won' ? '🎉' : '😅'}</div>
          <h2>{s.status === 'won' ? '¡Acertaste!' : '¡Casi!'}</h2>
          <p>
            La palabra era <strong>{s.answer.toUpperCase()}</strong>
          </p>
          {s.status === 'won' && (
            <p className="big">
              {s.guesses.length}/{MAX_TRIES}
            </p>
          )}
          {s.revealed.length > 0 && s.status === 'won' && (
            <p className="muted">
              +{s.revealed.length} por {s.revealed.length === 1 ? 'pista' : 'pistas'} en el ranking
            </p>
          )}
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setShowEnd(false)}>
              Ver tablero
            </button>
            <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
              Otra palabra
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
