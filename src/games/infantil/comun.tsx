import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Rng } from '../../lib/random'
import { load, save } from '../../lib/storage'
import type { Level } from './engine'
import { txt } from './textos'
import { isMuted, setMuted, sound, speak, stopSpeaking, unlockSound } from './voz'

/** Marco de todas las pantallas infantiles: volver, silencio y repetir la explicación. */
export function KidScreen({
  title,
  say,
  onBack,
  children,
}: {
  title: string
  say: string
  onBack: () => void
  children: ReactNode
}) {
  const [muted, setMute] = useState(isMuted)
  useEffect(() => stopSpeaking, [])
  return (
    <div className="kid" onPointerDownCapture={unlockSound} onClickCapture={unlockSound}>
      <div className="kid-inner">
        <header className="kid-top">
          <button className="kid-round" onClick={onBack} aria-label={txt().back}>
            ⬅️
          </button>
          <h1>{title}</h1>
          <button
            className="kid-round"
            aria-label={muted ? txt().voiceOn : txt().voiceOff}
            onClick={() => {
              setMuted(!muted)
              setMute(!muted)
            }}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button className="kid-round" onClick={() => speak(say)} aria-label={txt().repeat} disabled={muted}>
            👂
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

export function useLevel(game: string): [Level, (l: Level) => void] {
  const [level, set] = useState<Level>(() => load<Level>(`infantil:nivel:${game}`, 1))
  return [
    level,
    (l) => {
      save(`infantil:nivel:${game}`, l)
      set(l)
    },
  ]
}

/** Nivel con estrellas (sin leer) y botón de ayuda. */
export function KidBar({ level, onLevel, onHelp }: { level: Level; onLevel: (l: Level) => void; onHelp: () => void }) {
  return (
    <div className="kid-bar">
      {([1, 2, 3] as Level[]).map((l) => (
        <button
          key={l}
          className={`kid-level ${l === level ? 'on' : ''}`}
          aria-label={txt().levels[l - 1]}
          aria-pressed={l === level}
          onClick={() => onLevel(l)}
        >
          {'⭐'.repeat(l)}
        </button>
      ))}
      <button className="kid-level kid-help" onClick={onHelp} aria-label={txt().help}>
        💡
      </button>
    </div>
  )
}

export function randomPraise(rng: Rng): string {
  const { praise } = txt()
  return praise[Math.floor(rng() * praise.length)]
}

export const ROUNDS = 5

export function Progress({ done, total = ROUNDS }: { done: number; total?: number }) {
  return (
    <div className="kid-progress" aria-label={txt().progress(done, total)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < done ? 'won' : ''}>
          ⭐
        </span>
      ))}
    </div>
  )
}

const CONFETTI = ['🎉', '🎈', '⭐', '🎊', '💛', '🌈']

export function Party({ onAgain, onExit }: { onAgain: () => void; onExit: () => void }) {
  useEffect(() => {
    sound.party()
    speak(txt().partySay)
  }, [])
  return (
    <div className="kid-party">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 95}%`, animationDelay: `${(i % 6) * 0.35}s` }}>
          {CONFETTI[i % CONFETTI.length]}
        </i>
      ))}
      <div className="kid-trophy">🏆</div>
      <h2>{txt().bravo}</h2>
      <div className="kid-party-actions">
        <button className="kid-big go" onClick={onAgain} aria-label={txt().again}>
          🔄
        </button>
        <button className="kid-big" onClick={onExit} aria-label={txt().moreGames}>
          🏠
        </button>
      </div>
    </div>
  )
}

/**
 * Da un número a cada secuencia (voz, esperas…). Al empezar otra o salir de la
 * pantalla, las anteriores dejan de estar vigentes y no deben tocar el estado.
 */
export function useSequence(): () => () => boolean {
  const current = useRef(0)
  useEffect(
    () => () => {
      current.current++
    },
    [],
  )
  return () => {
    const mine = ++current.current
    return () => current.current === mine
  }
}
