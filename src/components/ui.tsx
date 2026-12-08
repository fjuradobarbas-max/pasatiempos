import type { ReactNode } from 'react'
import { DIFFICULTY_LABEL, type Difficulty } from '../lib/storage'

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
