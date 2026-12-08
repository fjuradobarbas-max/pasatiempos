import { useEffect, useMemo, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal } from '../../components/ui'
import { dailySeed, todayKey } from '../../lib/daily'
import { clearGame, latestGame, persistGame, resumable } from '../../lib/resume'
import { createRng, randomSeed, shuffle } from '../../lib/random'
import {
  DIFFICULTY_LABEL,
  addResult,
  getResults,
  type Difficulty,
} from '../../lib/storage'
import {
  BONUS,
  CENTER,
  RULES,
  SIZE,
  VALUES,
  decodeDictionary,
  evaluate,
  findBestMove,
  newBag,
  refill,
  type Board as BoardT,
  type Placement,
} from './engine'

const GAME_ID = 'letras-en-juego'
const SAVE_KEY = 'letras:current'
const HINT_COST = 5
const SOLVE_COST = 15

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  board: BoardT
  rack: string[]
  bag: string[]
  turn: number
  score: number
  penalty: number
  moves: { word: string; score: number }[]
  status: 'playing' | 'over'
  /** Semilla de la bolsa: en el reto del día es igual para todos. */
  seed?: number
}

let dictPromise: Promise<Set<string>> | null = null
function loadDict() {
  dictPromise ??= import('./diccionario.txt?raw').then((m) => decodeDictionary(m.default))
  return dictPromise
}

function newGame(d: Difficulty, daily = false): GameState {
  const seed = daily ? dailySeed(GAME_ID, d) : randomSeed()
  const rng = createRng(seed)
  const [rack, bag] = refill([], newBag(rng), RULES[d], rng)
  return {
    difficulty: d,
    daily: daily ? todayKey() : undefined,
    seed,
    board: new Array(SIZE * SIZE).fill(''),
    rack,
    bag,
    turn: 1,
    score: 0,
    penalty: 0,
    moves: [],
    status: 'playing',
  }
}

function bestScore(d: Difficulty): number | null {
  const list = getResults(GAME_ID, d)
  return list.length ? Math.max(...list.map((r) => r.value)) : null
}

export function LetrasEnJuego({ onExit }: { onExit: () => void }) {
  const [dict, setDict] = useState<Set<string> | null>(null)
  const [game, setGame] = useState<GameState | null>(() => latestGame<GameState>(SAVE_KEY))
  const [saved, setSaved] = useState<GameState[]>(() => resumable<GameState>(SAVE_KEY))

  useEffect(() => {
    loadDict().then(setDict)
  }, [])

  if (!game || !dict) {
    return (
      <div className="screen">
        <Header title="Letras en Juego" onBack={onExit} />
        <div className="start">
          <div className="start-emoji">🔤</div>
          <p className="muted">
            Forma palabras en el tablero con tus letras y consigue la máxima puntuación. Las casillas de
            colores multiplican los puntos. Si usas todas tus letras de una vez, ¡+25!
          </p>
          {!dict && <p>Cargando diccionario…</p>}
          {dict && saved.map((sv) => (
            <button key={sv.daily ?? 'libre'} className="primary-btn" onClick={() => setGame(sv)}>
              Continuar {sv.daily ? 'reto del día' : 'partida'} ({DIFFICULTY_LABEL[sv.difficulty]}, {sv.score} puntos)
            </button>
          ))}
          {dict && (
            <>
              <DailyPicker game={GAME_ID} show={(v) => `${v} puntos`} onPick={(d) => setGame(newGame(d, true))} />
              <h2>Partida libre</h2>
              <DifficultyPicker
                onPick={(d) => {
                      setGame(newGame(d))
                }}
                extra={(d) => {
                  const b = bestScore(d)
                  return `${RULES[d].turns} jugadas · ${b === null ? 'sin récord' : `récord ${b}`}`
                }}
              />
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <Play
      key={game.bag.join('') + game.rack.join('')}
      initial={game}
      dict={dict}
      onNew={(d) => setGame(newGame(d))}
      onMenu={() => {
        setSaved(resumable<GameState>(SAVE_KEY))
        setGame(null)
      }}
    />
  )
}

const BONUS_LABEL: Record<string, string> = { DL: 'L×2', TL: 'L×3', DP: 'P×2', TP: 'P×3' }

function Play({
  initial,
  dict,
  onNew,
  onMenu,
}: {
  initial: GameState
  dict: Set<string>
  onNew: (d: Difficulty) => void
  onMenu: () => void
}) {
  const [s, setS] = useState(initial)
  const [pending, setPending] = useState<(Placement & { rackIndex: number })[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmSwap, setConfirmSwap] = useState(false)
  const [busy, setBusy] = useState(false)
  const rules = RULES[s.difficulty]

  useEffect(() => {
    if (s.status === 'playing') persistGame(SAVE_KEY, s)
    else clearGame(SAVE_KEY, s)
  }, [s])

  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2600)
    return () => clearTimeout(id)
  }, [message])

  const usedRack = new Set(pending.map((p) => p.rackIndex))
  const pendingAt = new Map(pending.map((p) => [p.index, p]))
  const preview = useMemo(
    () => (pending.length ? evaluate(s.board, pending, dict, rules.rack) : null),
    [pending, s.board, dict, rules.rack],
  )

  const endTurn = (next: GameState) => {
    const rng = createRng((next.seed ?? randomSeed()) + next.turn * 7919)
    const [rack, bag] = refill(next.rack, next.bag, rules, rng)
    const turn = next.turn + 1
    const over = turn > rules.turns || (rack.length === 0 && bag.length === 0)
    const final: GameState = { ...next, rack, bag, turn, status: over ? 'over' : 'playing' }
    setS(final)
    setPending([])
    setSelected(null)
    if (over) {
      addResult({
        daily: final.daily,
        game: GAME_ID,
        difficulty: final.difficulty,
        value: Math.max(0, final.score - final.penalty),
        date: Date.now(),
        helped: final.penalty > 0,
      })
    }
  }

  const tapRack = (i: number) => {
    if (usedRack.has(i)) return
    setSelected(selected === i ? null : i)
  }

  const tapCell = (index: number) => {
    const p = pendingAt.get(index)
    if (p) {
      setPending(pending.filter((x) => x.index !== index))
      return
    }
    if (s.board[index] || selected === null) return
    setPending([...pending, { index, letter: s.rack[selected], rackIndex: selected }])
    // Selecciona automáticamente la siguiente letra libre.
    const nextFree = s.rack.findIndex((_, k) => k !== selected && !usedRack.has(k) && k > selected)
    const anyFree = s.rack.findIndex((_, k) => k !== selected && !usedRack.has(k))
    setSelected(nextFree >= 0 ? nextFree : anyFree >= 0 ? anyFree : null)
  }

  const play = () => {
    const res = evaluate(s.board, pending, dict, rules.rack)
    if (!res.ok) {
      setMessage(res.error!)
      return
    }
    const board = s.board.slice()
    for (const p of pending) board[p.index] = p.letter
    const rack = s.rack.filter((_, k) => !usedRack.has(k))
    const main = res.words!.reduce((a, w) => (w.word.length > a.word.length ? w : a))
    setMessage(`+${res.score} puntos`)
    endTurn({ ...s, board, rack, score: s.score + res.score!, moves: [...s.moves, { word: main.word, score: res.score! }] })
  }

  const swap = () => {
    setConfirmSwap(false)
    const rng = createRng((s.seed ?? randomSeed()) + s.turn * 104729)
    const bag = shuffle([...s.bag, ...s.rack], rng)
    endTurn({ ...s, rack: [], bag, moves: [...s.moves, { word: '(cambio)', score: 0 }] })
  }

  const search = (apply: boolean) => {
    setBusy(true)
    setPending([])
    // Se deja pintar el aviso de "pensando" antes del cálculo.
    setTimeout(() => {
      const best = findBestMove(s.board, s.rack, dict, rules.rack)
      setBusy(false)
      if (!best) {
        setMessage('No encuentro ninguna jugada. Prueba a cambiar letras.')
        return
      }
      if (apply) {
        const taken = new Set<number>()
        setPending(
          best.placed.map((p) => {
            const k = s.rack.findIndex((l, idx) => l === p.letter && !taken.has(idx))
            taken.add(k)
            return { ...p, rackIndex: k }
          }),
        )
        setS({ ...s, penalty: s.penalty + SOLVE_COST })
        setMessage(`Mejor jugada: ${best.word.toUpperCase()} (${best.score}). −${SOLVE_COST} al final`)
      } else {
        setS({ ...s, penalty: s.penalty + HINT_COST })
        setMessage(`Pista: puedes formar ${best.word.toUpperCase()} (−${HINT_COST} al final)`)
      }
    }, 30)
  }

  const shuffleRack = () => {
    setPending([])
    setSelected(null)
    setS({ ...s, rack: shuffle(s.rack, createRng(randomSeed())) })
  }

  const finalScore = Math.max(0, s.score - s.penalty)

  return (
    <div className="screen letras">
      <Header title="Letras en Juego" onBack={onMenu} right={<span className="timer">{s.score}</span>} />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>{DIFFICULTY_LABEL[s.difficulty]}</span>
        <span className="muted">
          Jugada {Math.min(s.turn, rules.turns)}/{rules.turns} · Bolsa {s.bag.length}
          {s.penalty ? ` · −${s.penalty}` : ''}
        </span>
      </div>

      <div className="scrabble">
        {s.board.map((l, i) => {
          const p = pendingAt.get(i)
          const letter = p?.letter ?? l
          const classes = ['sq']
          if (letter) classes.push(p ? 'tile-pending' : 'tile-fixed')
          else if (BONUS[i]) classes.push(`b-${BONUS[i]}`)
          if (i === CENTER && !letter) classes.push('star')
          return (
            <button key={i} className={classes.join(' ')} onClick={() => tapCell(i)}>
              {letter ? (
                <>
                  {letter.toUpperCase()}
                  <small>{VALUES[letter]}</small>
                </>
              ) : i === CENTER ? (
                '★'
              ) : (
                BONUS_LABEL[BONUS[i]] ?? ''
              )}
            </button>
          )
        })}
      </div>

      {message && <div className="toast">{message}</div>}
      {busy && <div className="toast">Pensando…</div>}

      {s.status === 'playing' ? (
        <>
          <div className="rack">
            {s.rack.map((l, i) => (
              <button
                key={i}
                className={`rack-tile ${usedRack.has(i) ? 'used' : ''} ${selected === i ? 'sel' : ''}`}
                onClick={() => tapRack(i)}
              >
                {l.toUpperCase()}
                <small>{VALUES[l]}</small>
              </button>
            ))}
          </div>
          <div className="tools five">
            <button className="tool" onClick={shuffleRack}>
              <span>🔀</span>Mezclar
            </button>
            <button className="tool" onClick={() => setPending([])} disabled={!pending.length}>
              <span>↩</span>Recoger
            </button>
            <button className="tool" onClick={() => setConfirmSwap(true)} disabled={!s.bag.length}>
              <span>♻</span>Cambiar
            </button>
            <button className="tool" onClick={() => search(false)}>
              <span>💡</span>Pista
            </button>
            <button className="tool" onClick={() => search(true)}>
              <span>👁</span>Resolver
            </button>
          </div>
          <button className="primary-btn play-btn" onClick={play} disabled={!pending.length}>
            {preview?.ok ? `Jugar (+${preview.score})` : 'Jugar'}
          </button>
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

      {confirmSwap && (
        <Modal onClose={() => setConfirmSwap(false)}>
          <h2>¿Cambiar todas las letras?</h2>
          <p>Gastarás esta jugada sin sumar puntos.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setConfirmSwap(false)}>
              No
            </button>
            <button className="primary-btn" onClick={swap}>
              Cambiar
            </button>
          </div>
        </Modal>
      )}

      {s.status === 'over' && <EndModal state={s} total={finalScore} onNew={() => onNew(s.difficulty)} />}
    </div>
  )
}

function EndModal({ state, total, onNew }: { state: GameState; total: number; onNew: () => void }) {
  const [open, setOpen] = useState(true)
  if (!open) return null
  const best = state.moves.reduce<{ word: string; score: number } | null>(
    (a, m) => (!a || m.score > a.score ? m : a),
    null,
  )
  const record = bestScore(state.difficulty)
  return (
    <Modal onClose={() => setOpen(false)}>
      <div className="win-emoji">🏁</div>
      <h2>¡Fin de la partida!</h2>
      <p className="big">{total} puntos</p>
      {state.penalty > 0 && (
        <p className="muted">
          {state.score} − {state.penalty} por ayudas
        </p>
      )}
      {best && best.score > 0 && (
        <p>
          Mejor jugada: <strong>{best.word.toUpperCase()}</strong> ({best.score})
        </p>
      )}
      {record === total && total > 0 && <p className="record">¡Nuevo récord!</p>}
      <div className="modal-actions">
        <button className="secondary-btn" onClick={() => setOpen(false)}>
          Ver tablero
        </button>
        <button className="primary-btn" onClick={onNew}>
          Otra partida
        </button>
      </div>
    </Modal>
  )
}
