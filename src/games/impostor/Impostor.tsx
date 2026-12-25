import { useEffect, useState, type FormEvent } from 'react'
import { Header, Modal, formatTime } from '../../components/ui'
import { createRng, randomSeed } from '../../lib/random'
import { fingerprint, load, remove, save } from '../../lib/storage'
import {
  canGuess,
  cardFor,
  createRound,
  isCaught,
  maxImpostors,
  MODES,
  modeById,
  type Mode,
  type Round,
} from './engine'
import { CATEGORIES } from './palabras'

interface Settings {
  players: string[]
  mode: Mode
  impostors: number
  /** Categorías que el grupo ha quitado (así las nuevas entran solas). */
  excluded: string[]
  minutes: number
}

interface Game {
  round: Round
  phase: 'deal' | 'talk' | 'vote' | 'guess' | 'end'
  /** A quién le toca mirar el móvil. */
  turn: number
  /** Momento en que se acaba el tiempo, si lo hay. */
  endsAt: number | null
  accused: number[]
  winner?: 'grupo' | 'impostor'
}

const SETTINGS_KEY = 'impostor:ajustes'
const GAME_KEY = 'impostor:partida'
const PLAYED_KEY = 'played:impostor'
const DEFAULTS: Settings = { players: [], mode: 'clasico', impostors: 2, excluded: [], minutes: 5 }

function newGame(settings: Settings): Game {
  const categories = CATEGORIES.filter((c) => !settings.excluded.includes(c.id))
  const played = load<string[]>(PLAYED_KEY, [])
  const { round, restart } = createRound({ ...settings, categories, played: new Set(played) }, createRng(randomSeed()))
  // Al agotar las palabras elegidas, se olvidan solo esas y se vuelve a empezar.
  const pool = new Set(categories.flatMap((c) => c.groups.flatMap((g) => g.words.map(fingerprint))))
  save(PLAYED_KEY, [...(restart ? played.filter((p) => !pool.has(p)) : played), fingerprint(round.word)])
  return { round, phase: 'deal', turn: 0, endsAt: null, accused: [] }
}

export function Impostor({ onExit }: { onExit: () => void }) {
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULTS, ...load<Partial<Settings>>(SETTINGS_KEY, {}) }))
  // Si el móvil se bloquea o la app se recarga a mitad, la partida sigue donde estaba.
  const [game, setGame] = useState<Game | null>(() => load<Game | null>(GAME_KEY, null))
  const [leaving, setLeaving] = useState(false)

  useEffect(() => save(SETTINGS_KEY, settings), [settings])
  useEffect(() => {
    if (game) save(GAME_KEY, game)
    else remove(GAME_KEY)
  }, [game])

  const start = () => setGame(newGame(settings))
  const update = (patch: Partial<Game>) => setGame((g) => g && { ...g, ...patch })

  if (!game) return <Setup settings={settings} onChange={setSettings} onStart={start} onExit={onExit} />

  const { round, phase } = game
  const back = () => (phase === 'end' ? setGame(null) : setLeaving(true))

  return (
    <div className="screen">
      <Header title="Impostor" onBack={back} />
      {phase === 'deal' && (
        <Deal
          key={game.turn}
          round={round}
          turn={game.turn}
          onNext={() => {
            if (game.turn + 1 < round.players.length) update({ turn: game.turn + 1 })
            else update({ phase: 'talk', endsAt: settings.minutes ? Date.now() + settings.minutes * 60_000 : null })
          }}
        />
      )}
      {phase === 'talk' && <Talk round={round} endsAt={game.endsAt} onVote={() => update({ phase: 'vote' })} />}
      {phase === 'vote' && (
        <Vote
          round={round}
          onDone={(accused) => {
            const caught = isCaught(round, accused)
            update(
              caught && canGuess(round)
                ? { accused, phase: 'guess' }
                : { accused, phase: 'end', winner: caught ? 'grupo' : 'impostor' },
            )
          }}
        />
      )}
      {phase === 'guess' && (
        <div className="start">
          <div className="start-emoji">🎯</div>
          <h2>¡Pillados!</h2>
          <p>
            {listNames(round)} {round.impostors.length === 1 ? 'era el impostor' : 'eran los impostores'}. Última
            oportunidad: que diga en voz alta cuál cree que es la palabra del grupo.
          </p>
          <GuessCheck word={round.word} onResult={(ok) => update({ phase: 'end', winner: ok ? 'impostor' : 'grupo' })} />
        </div>
      )}
      {phase === 'end' && <End game={game} onAgain={start} onSetup={() => setGame(null)} />}
      {leaving && (
        <Modal onClose={() => setLeaving(false)}>
          <h2>¿Dejar esta partida?</h2>
          <p>Volveréis a la pantalla de jugadores.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setLeaving(false)}>
              Seguir
            </button>
            <button
              className="primary-btn"
              onClick={() => {
                setLeaving(false)
                setGame(null)
              }}
            >
              Dejar
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function listNames(round: Round): string {
  return new Intl.ListFormat('es').format(round.impostors.map((i) => round.players[i]))
}

function Setup({
  settings,
  onChange,
  onStart,
  onExit,
}: {
  settings: Settings
  onChange: (s: Settings) => void
  onStart: () => void
  onExit: () => void
}) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const { players, mode, excluded, minutes } = settings
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch })
  const info = modeById(mode)
  const missing = info.minPlayers - players.length
  const max = maxImpostors(players.length)
  const impostors = Math.min(settings.impostors, Math.max(2, max))
  const allOff = excluded.length >= CATEGORIES.length

  const add = (e: FormEvent) => {
    e.preventDefault()
    let next = name.trim()
    if (!next) {
      let n = players.length + 1
      while (players.includes(`Jugador ${n}`)) n++
      next = `Jugador ${n}`
    }
    if (players.some((p) => p.toLowerCase() === next.toLowerCase())) {
      setError(`Ya hay alguien que se llama ${next}.`)
      return
    }
    setError('')
    setName('')
    set({ players: [...players, next] })
  }

  return (
    <div className="screen">
      <Header title="Impostor" onBack={onExit} />
      <div className="imp-setup">
        <p className="muted center">
          Todos ven una palabra secreta menos el impostor. Dad una pista cada uno y descubrid quién disimula.
        </p>

        <section>
          <h2>Jugadores ({players.length})</h2>
          <form className="imp-add" onSubmit={add}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre"
              aria-label="Nombre del jugador"
              maxLength={20}
              enterKeyHint="done"
              autoComplete="off"
            />
            <button className="primary-btn">Añadir</button>
          </form>
          {error && <p className="form-error">{error}</p>}
          <p className="muted small">Sin límite de personas. Con el nombre vacío se añade «Jugador {players.length + 1}».</p>
          <div className="imp-chips">
            {players.map((p) => (
              <button
                key={p}
                className="chip"
                aria-label={`Quitar a ${p}`}
                onClick={() => set({ players: players.filter((x) => x !== p) })}
              >
                {p} ✕
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2>Modalidad</h2>
          <div className="imp-modes">
            {MODES.map((m) => (
              <button
                key={m.id}
                className={`imp-mode ${m.id === mode ? 'on' : ''}`}
                aria-pressed={m.id === mode}
                onClick={() => set({ mode: m.id })}
              >
                <span className="imp-mode-emoji">{m.emoji}</span>
                <span>
                  <b>{m.name}</b>
                  <small>{m.description}</small>
                </span>
              </button>
            ))}
          </div>
          {mode === 'varios' && missing <= 0 && (
            <div className="imp-stepper">
              <span>Impostores</span>
              <button aria-label="Menos impostores" disabled={impostors <= 2} onClick={() => set({ impostors: impostors - 1 })}>
                −
              </button>
              <b>{impostors}</b>
              <button aria-label="Más impostores" disabled={impostors >= max} onClick={() => set({ impostors: impostors + 1 })}>
                +
              </button>
            </div>
          )}
        </section>

        <section>
          <h2>Tiempo para hablar</h2>
          <div className="segmented">
            {[0, 3, 5, 10].map((m) => (
              <button key={m} className={m === minutes ? 'on' : ''} onClick={() => set({ minutes: m })}>
                {m ? `${m} min` : 'Sin límite'}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="imp-row">
            <h2>Palabras</h2>
            <button
              className="link-btn"
              onClick={() => set({ excluded: excluded.length ? [] : CATEGORIES.map((c) => c.id) })}
            >
              {excluded.length ? 'Marcar todas' : 'Quitar todas'}
            </button>
          </div>
          <div className="imp-chips">
            {CATEGORIES.map((c) => {
              const on = !excluded.includes(c.id)
              return (
                <button
                  key={c.id}
                  className={`chip imp-cat ${on ? 'on' : ''}`}
                  aria-pressed={on}
                  onClick={() => set({ excluded: on ? [...excluded, c.id] : excluded.filter((x) => x !== c.id) })}
                >
                  {c.emoji} {c.name}
                </button>
              )
            })}
          </div>
        </section>
      </div>
      <div className="imp-start">
        <button className="primary-btn" disabled={missing > 0 || allOff} onClick={onStart}>
          {missing > 0
            ? `${missing === 1 ? 'Falta 1 jugador' : `Faltan ${missing} jugadores`}`
            : allOff
              ? 'Elige alguna categoría'
              : 'Empezar'}
        </button>
      </div>
    </div>
  )
}

function Deal({ round, turn, onNext }: { round: Round; turn: number; onNext: () => void }) {
  const [shown, setShown] = useState(false)
  const player = round.players[turn]
  const last = turn + 1 === round.players.length
  const card = cardFor(round, turn)

  return (
    <div className="imp-deal">
      <p className="muted center">
        {turn + 1} de {round.players.length}
      </p>
      {shown ? (
        // La tarjeta es igual para todos: de reojo no se distingue al impostor.
        <div className="imp-card open">
          <p>{card.title}</p>
          <strong>{card.main}</strong>
          <p>{card.note}</p>
        </div>
      ) : (
        <button className="imp-card" onClick={() => setShown(true)}>
          <p>Pasa el móvil a</p>
          <strong>{player}</strong>
          <p>👆 Toca para ver tu tarjeta en secreto</p>
        </button>
      )}
      <button className="primary-btn" disabled={!shown} onClick={onNext}>
        {last ? 'Ocultar y empezar a hablar' : 'Ocultar y pasar el móvil'}
      </button>
    </div>
  )
}

function Talk({ round, endsAt, onVote }: { round: Round; endsAt: number | null; onVote: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  const left = endsAt === null ? null : Math.max(0, Math.ceil((endsAt - now) / 1000))
  const over = left === 0

  useEffect(() => {
    if (endsAt === null || over) return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [endsAt, over])
  useEffect(() => {
    if (over) navigator.vibrate?.([300, 150, 300])
  }, [over])

  const count = round.impostors.length
  return (
    <div className="start">
      <div className="start-emoji">{over ? '⏰' : '💬'}</div>
      {left !== null && <div className="imp-clock">{over ? '¡Tiempo!' : formatTime(left)}</div>}
      <h2>Empieza {round.players[round.starter]}</h2>
      <p>Por turnos, decid una palabra o frase corta relacionada con la vuestra. Dad las vueltas que queráis.</p>
      <p className="muted">
        {round.mode === 'caos'
          ? 'Nadie sabe cuántos impostores hay.'
          : count === 1
            ? 'Hay 1 impostor.'
            : `Hay ${count} impostores.`}
      </p>
      <button className="primary-btn" onClick={onVote}>
        Votar
      </button>
    </div>
  )
}

function Vote({ round, onDone }: { round: Round; onDone: (accused: number[]) => void }) {
  const [accused, setAccused] = useState<number[]>([])
  const chaos = round.mode === 'caos'
  const need = round.impostors.length
  const ready = chaos || accused.length === need

  const toggle = (i: number) => {
    if (accused.includes(i)) setAccused(accused.filter((x) => x !== i))
    else if (!chaos && need === 1) setAccused([i])
    else if (chaos || accused.length < need) setAccused([...accused, i])
  }

  return (
    <div className="start">
      <h2>¿Quién es el impostor?</h2>
      <p className="muted">
        A la de tres, señalad todos a la vez.{' '}
        {chaos
          ? 'Marcad a todos los que creáis, o a nadie.'
          : need === 1
            ? 'Marcad al más votado.'
            : `Marcad a los ${need} más votados.`}
      </p>
      <div className="imp-votes">
        {round.players.map((p, i) => (
          <button
            key={p}
            className={accused.includes(i) ? 'on' : ''}
            aria-pressed={accused.includes(i)}
            onClick={() => toggle(i)}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="imp-start">
        <button className="primary-btn" disabled={!ready} onClick={() => onDone(accused)}>
          {chaos && accused.length === 0 ? 'Creemos que no hay ninguno' : 'Descubrir la verdad'}
        </button>
      </div>
    </div>
  )
}

function GuessCheck({ word, onResult }: { word: string; onResult: (ok: boolean) => void }) {
  const [shown, setShown] = useState(false)
  if (!shown) {
    return (
      <button className="primary-btn" onClick={() => setShown(true)}>
        Ya lo ha dicho: ver la palabra
      </button>
    )
  }
  return (
    <>
      <p className="imp-word">{word}</p>
      <p>¿Ha acertado?</p>
      <div className="modal-actions">
        <button className="secondary-btn" onClick={() => onResult(false)}>
          No
        </button>
        <button className="primary-btn" onClick={() => onResult(true)}>
          Sí
        </button>
      </div>
    </>
  )
}

function End({ game, onAgain, onSetup }: { game: Game; onAgain: () => void; onSetup: () => void }) {
  const { round, winner } = game
  const count = round.impostors.length
  const all = count === round.players.length
  const title =
    winner === 'grupo'
      ? '¡Gana el grupo!'
      : count === 0
        ? 'Habéis acusado a inocentes'
        : count === 1
          ? '¡Gana el impostor!'
          : '¡Ganan los impostores!'

  return (
    <div className="start">
      <div className="win-emoji">{winner === 'grupo' ? '🎉' : '😈'}</div>
      <h2>{title}</h2>
      <p>
        {count === 0
          ? 'No había ningún impostor.'
          : all
            ? '¡Erais todos impostores! Nadie sabía la palabra.'
            : `${count === 1 ? 'El impostor era' : 'Los impostores eran'} ${listNames(round)}.`}
      </p>
      <div>
        <p className="muted">La palabra era</p>
        <p className="imp-word">{round.word}</p>
        <p className="muted small">{round.category}</p>
        {round.mode === 'infiltrado' && (
          <p>
            La del infiltrado era <b>{round.decoy}</b>.
          </p>
        )}
      </div>
      <button className="primary-btn" onClick={onAgain}>
        Otra ronda
      </button>
      <button className="secondary-btn" onClick={onSetup}>
        Cambiar jugadores o modalidad
      </button>
    </div>
  )
}
