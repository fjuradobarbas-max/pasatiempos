import type { ReactNode } from 'react'
import { DIFFICULTY_LABEL, type Difficulty } from '../lib/storage'
import { dailyDone } from '../lib/daily'

export function Header({
  title,
  onBack,
  right,
}: {
  title: string
  onBack?: () => void
  right?: ReactNode
}) {
  return (
    <header className="topbar">
      {onBack ? (
        <button className="icon-btn" onClick={onBack} aria-label="Volver">
          ‹
        </button>
      ) : (
        <span className="icon-btn placeholder" />
      )}
      <h1>{title}</h1>
      <div className="topbar-right">{right ?? <span className="icon-btn placeholder" />}</div>
    </header>
  )
}

export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export function DifficultyPicker({
  onPick,
  extra,
}: {
  onPick: (d: Difficulty) => void
  extra?: (d: Difficulty) => ReactNode
}) {
  return (
    <div className="difficulty-list">
      {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
        <button key={d} className={`difficulty-btn diff-${d}`} onClick={() => onPick(d)}>
          <span className="difficulty-name">{DIFFICULTY_LABEL[d]}</span>
          {extra && <span className="difficulty-extra">{extra(d)}</span>}
        </button>
      ))}
    </div>
  )
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** Botones del reto del día: la misma partida para toda la familia, una vez al día. */
export function DailyPicker({
  game,
  onPick,
  show,
}: {
  game: string
  onPick: (d: Difficulty) => void
  show: (value: number) => string
}) {
  return (
    <div className="daily">
      <h2>📅 Reto del día</h2>
      <p className="muted small">La misma partida para toda la familia. Solo se puede jugar una vez.</p>
      <div className="daily-row">
        {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => {
          const done = dailyDone(game, d)
          return (
            <button key={d} className={`daily-btn diff-${d} ${done ? 'done' : ''}`} disabled={!!done} onClick={() => onPick(d)}>
              <span>{DIFFICULTY_LABEL[d]}</span>
              <small>{done ? (done.value === null ? '✓ Visto' : `✓ ${show(done.value)}`) : 'Jugar'}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}
