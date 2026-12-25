import { useEffect, useState } from 'react'
import { DailyPicker, DifficultyPicker, Header, Modal, formatTime } from '../../components/ui'
import { Keyboard } from '../../components/Keyboard'
import { markDailyDone, todayKey } from '../../lib/daily'
import { clearGame, latestGame, persistGame, resumable } from '../../lib/resume'
import { DIFFICULTY_LABEL, addResult, load, save, type Difficulty } from '../../lib/storage'
import { BANCO, ayudas, elegirPista, explicar, pistaDelDia, piezas, type Parte, type Pista } from './engine'

const GAME_ID = 'entre-lineas'
const SAVE_KEY = 'entrelineas:current'
const HINT_PENALTY = 30

interface GameState {
  difficulty: Difficulty
  /** Fecha del reto del día, si lo es. */
  daily?: string
  respuesta: string
  letters: string[]
  /** Ayudas de texto ya vistas. */
  ayudas: number
  /** Casillas destapadas con ayudas. */
  hinted: number[]
  elapsed: number
  status: 'playing' | 'won' | 'solved'
}

const buscar = (s: GameState): Pista | undefined => BANCO[s.difficulty].find((p) => p.respuesta === s.respuesta)
const jugadasKey = (d: Difficulty) => `played:${GAME_ID}:${d}`
const jugadas = (d: Difficulty) => load<string[]>(jugadasKey(d), [])
/** Partidas a medias cuya pista sigue existiendo en el banco. */
const aMedias = () => resumable<GameState>(SAVE_KEY).filter(buscar)

function newGame(d: Difficulty, daily = false): GameState {
  const hoy = todayKey()
  let vistas = jugadas(d)
  let pista = daily ? pistaDelDia(d, hoy) : elegirPista(d, vistas, hoy)
  if (!pista) {
    // Se han jugado todas: se empieza de nuevo.
    vistas = []
    pista = elegirPista(d, vistas, hoy)!
  }
  save(jugadasKey(d), [...new Set([...vistas, pista.respuesta])])
  return {
    difficulty: d,
    daily: daily ? hoy : undefined,
    respuesta: pista.respuesta,
    letters: Array(pista.respuesta.length).fill(''),
    ayudas: 0,
    hinted: [],
    elapsed: 0,
    status: 'playing',
  }
}

export function EntreLineas({ onExit }: { onExit: () => void }) {
  const [game, setGame] = useState<GameState | null>(() => {
    const s = latestGame<GameState>(SAVE_KEY)
    return s && buscar(s) ? s : null
  })
  const [saved, setSaved] = useState<GameState[]>(aMedias)

  if (!game) {
    return (
      <div className="screen">
        <Header title="Entre Líneas" onBack={onExit} />
        <div className="start">
          <div className="start-emoji">🗝️</div>
          <p className="muted">
            Cada frase esconde una palabra. Una parte la define y el resto es un juego de letras: «Elevada palabra por
            donde suena la música» es ALTA + VOZ.
          </p>
          {saved.map((sv) => (
            <button key={sv.daily ?? 'libre'} className="primary-btn" onClick={() => setGame(sv)}>
              Continuar {sv.daily ? 'reto del día' : 'partida'} ({DIFFICULTY_LABEL[sv.difficulty]}, {formatTime(sv.elapsed)})
            </button>
          ))}
          <DailyPicker game={GAME_ID} show={formatTime} onPick={(d) => setGame(newGame(d, true))} />
          <h2>Partida libre</h2>
          <DifficultyPicker
            onPick={(d) => setGame(newGame(d))}
            extra={(d) => `${Math.min(jugadas(d).length, BANCO[d].length)} de ${BANCO[d].length} vistas`}
          />
        </div>
      </div>
    )
  }

  return (
    <Board
      key={`${game.daily ?? 'libre'}-${game.respuesta}`}
      initial={game}
      onNew={(d) => setGame(newGame(d))}
      onMenu={() => {
        setSaved(aMedias())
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
  const [cell, setCell] = useState(() => Math.max(0, initial.letters.findIndex((l) => !l)))
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [shake, setShake] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmSolve, setConfirmSolve] = useState(false)
  const [showWin, setShowWin] = useState(true)
  const pista = buscar(s)!
  const { respuesta } = pista
  const textos = ayudas(pista)
  const usadas = s.ayudas + s.hinted.length
  const total = s.elapsed + usadas * HINT_PENALTY
  const playing = s.status === 'playing'

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setS((p) => ({ ...p, elapsed: p.elapsed + 1 }))
    }, 1000)
    return () => clearInterval(id)
  }, [playing])

  useEffect(() => {
    if (s.status === 'playing') persistGame(SAVE_KEY, s)
    else clearGame(SAVE_KEY, s)
  }, [s])

  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2000)
    return () => clearTimeout(id)
  }, [message])

  useEffect(() => {
    if (!shake) return
    const id = setTimeout(() => setShake(false), 500)
    return () => clearTimeout(id)
  }, [shake])

  /** Guarda las letras y, si la palabra está completa, mira si es la buena. */
  const place = (letters: string[], hinted = s.hinted) => {
    setErrors(new Set())
    if (letters.join('') === respuesta) {
      addResult({
        daily: s.daily,
        game: GAME_ID,
        difficulty: s.difficulty,
        value: s.elapsed + (s.ayudas + hinted.length) * HINT_PENALTY,
        date: Date.now(),
        helped: s.ayudas + hinted.length > 0,
      })
      setS({ ...s, letters, hinted, status: 'won' })
      return
    }
    setS({ ...s, letters, hinted })
    if (letters.every(Boolean)) {
      setShake(true)
      setMessage('No es esa palabra')
    }
  }

  const press = (k: string) => {
    if (!playing || confirmSolve || k === 'enter') return
    const letters = s.letters.slice()
    const libre = (i: number) => !s.hinted.includes(i)
    if (k === 'back') {
      let i = cell
      if (!letters[i] || !libre(i)) {
        do i--
        while (i >= 0 && !libre(i))
        if (i < 0) return
      }
      letters[i] = ''
      setCell(i)
      setErrors(new Set())
      setS({ ...s, letters })
      return
    }
    if (!libre(cell)) return
    letters[cell] = k.toUpperCase()
    const next = letters.findIndex((_, i) => i > cell && libre(i))
    if (next >= 0) setCell(next)
    place(letters)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Backspace') press('back')
      else if (/^[a-zñ]$/i.test(e.key)) press(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const hint = () => {
    if (s.ayudas < textos.length) {
      setS({ ...s, ayudas: s.ayudas + 1 })
      setMessage(`Pista: +${HINT_PENALTY} s`)
      return
    }
    // Ya no quedan explicaciones: se destapa una letra.
    const bien = (i: number) => s.letters[i] === respuesta[i]
    const target = !bien(cell) ? cell : [...respuesta].findIndex((_, i) => !bien(i))
    const letters = s.letters.slice()
    letters[target] = respuesta[target]
    const hinted = [...s.hinted, target]
    const next = [...respuesta].findIndex((_, i) => !letters[i] && !hinted.includes(i))
    if (next >= 0) setCell(next)
    setMessage(`Pista: +${HINT_PENALTY} s`)
    place(letters, hinted)
  }

  const check = () => {
    const wrong = new Set<number>()
    s.letters.forEach((l, i) => l && l !== respuesta[i] && wrong.add(i))
    setErrors(wrong)
    if (!s.letters.some(Boolean)) setMessage('Escribe alguna letra primero')
    else setMessage(wrong.size ? `${wrong.size} ${wrong.size === 1 ? 'letra mal' : 'letras mal'}` : 'De momento, todo bien')
  }

  const solve = () => {
    setConfirmSolve(false)
    setErrors(new Set())
    setS({ ...s, status: 'solved' })
    if (s.daily) markDailyDone(GAME_ID, s.difficulty, null)
  }

  // Lo que ya se ha descubierto se marca sobre la propia frase.
  const trozos = piezas(pista)
  const clase = (x: Parte) => {
    if (x.tipo === 'definicion' && (!playing || s.ayudas >= 2)) return 'el-def'
    if (x.tipo === 'pieza' && (!playing || s.ayudas >= 3 + trozos.indexOf(x))) return 'el-piece'
    return undefined
  }

  const pasos = (
    <ul className="el-steps">
      {explicar(pista).map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )

  return (
    <div className="screen">
      <Header title="Entre Líneas" onBack={onMenu} right={<span className="timer">{formatTime(total)}</span>} />
      <div className="sudoku-info">
        <span className={`badge diff-${s.difficulty}`}>{DIFFICULTY_LABEL[s.difficulty]}</span>
        {s.daily && <span className="daily-badge">📅 Reto del día</span>}
        <span className="muted">Pistas: {usadas}</span>
      </div>

      <div className="el-clue">
        <p>
          {pista.partes.map((x, i) => (
            <span key={i} className={clase(x)}>
              {x.texto}
            </span>
          ))}
        </p>
        <small>{respuesta.length} letras</small>
      </div>

      <div className={`el-cells ${shake ? 'shake' : ''}`} style={{ ['--len' as string]: respuesta.length }}>
        {[...respuesta].map((ch, i) => {
          const classes = ['el-cell']
          if (!playing) classes.push('done')
          else if (i === cell) classes.push('current')
          if (s.hinted.includes(i) && playing) classes.push('hinted')
          if (errors.has(i)) classes.push('error')
          return (
            <button key={i} className={classes.join(' ')} aria-label={`Casilla ${i + 1}`} onClick={() => playing && setCell(i)}>
              {playing ? s.letters[i] : ch}
            </button>
          )
        })}
      </div>

      {message && <div className="toast">{message}</div>}

      {playing ? (
        <>
          {s.ayudas > 0 && (
            <ul className="el-steps">
              {textos.slice(0, s.ayudas).map((t) => (
                <li key={t}>💡 {t}</li>
              ))}
            </ul>
          )}
          <div className="el-bottom">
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
          </div>
        </>
      ) : (
        <>
          {pasos}
          <div className="end-actions">
            <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
              Otra frase ({DIFFICULTY_LABEL[s.difficulty]})
            </button>
            <button className="secondary-btn" onClick={onMenu}>
              Cambiar dificultad
            </button>
          </div>
        </>
      )}

      {confirmSolve && (
        <Modal onClose={() => setConfirmSolve(false)}>
          <h2>¿Ver la solución?</h2>
          <p>La partida terminará y no contará para el ranking.</p>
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

      {s.status === 'won' && showWin && (
        <Modal onClose={() => setShowWin(false)}>
          <div className="win-emoji">🎉</div>
          <h2>¡{respuesta}!</h2>
          <p className="big">{formatTime(total)}</p>
          {usadas > 0 && (
            <p className="muted">
              {formatTime(s.elapsed)} + {usadas} {usadas === 1 ? 'pista' : 'pistas'} × {HINT_PENALTY} s
            </p>
          )}
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setShowWin(false)}>
              Ver el truco
            </button>
            <button className="primary-btn" onClick={() => onNew(s.difficulty)}>
              Otra frase
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
