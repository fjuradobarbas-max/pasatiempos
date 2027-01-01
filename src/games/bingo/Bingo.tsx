import { useCallback, useEffect, useState } from 'react'
import { Header, Modal } from '../../components/ui'
import { createRng, randomSeed } from '../../lib/random'
import { load, save } from '../../lib/storage'
import { say, stopSpeaking, unlockSound } from '../infantil/voz'
import { BOLAS, canto, nuevaPartida, sacar, salidas, terminada, type Partida } from './engine'
import './bingo.css'

interface Ajustes {
  /** Segundos entre bola y bola; 0 es sacarlas a mano. */
  segundos: number
  voz: boolean
}

const AJUSTES = 'bingo:ajustes'
const PARTIDA = 'bingo:partida'
const RITMOS = [0, 5, 7, 10]
const TODAS = Array.from({ length: BOLAS }, (_, i) => i + 1)
const empezar = () => nuevaPartida(createRng(randomSeed()))

/** Mantiene la pantalla encendida: el móvil se deja en la mesa mientras canta. */
function usePantallaEncendida() {
  useEffect(() => {
    let bloqueo: WakeLockSentinel | undefined
    let fuera = false
    const pedir = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const nuevo = await navigator.wakeLock?.request('screen')
        if (fuera) nuevo?.release()
        else bloqueo = nuevo
      } catch {
        // Sin permiso o con poca batería: la pantalla se apagará como siempre.
      }
    }
    pedir()
    document.addEventListener('visibilitychange', pedir)
    return () => {
      fuera = true
      document.removeEventListener('visibilitychange', pedir)
      bloqueo?.release()
    }
  }, [])
}

export function Bingo({ onExit }: { onExit: () => void }) {
  const [ajustes, setAjustes] = useState<Ajustes>(() => ({ segundos: 0, voz: true, ...load<Partial<Ajustes>>(AJUSTES, {}) }))
  // Si se cierra la app a mitad, la partida sigue donde estaba (en pausa).
  const [partida, setPartida] = useState<Partida>(() => load<Partida | null>(PARTIDA, null) ?? empezar())
  const [enMarcha, setEnMarcha] = useState(false)
  const [confirmando, setConfirmando] = useState(false)

  const { segundos, voz } = ajustes
  const bolas = salidas(partida)
  const ultima = bolas.at(-1)
  const fin = terminada(partida)
  const cantandoSolo = enMarcha && !fin

  useEffect(() => save(AJUSTES, ajustes), [ajustes])
  useEffect(() => save(PARTIDA, partida), [partida])
  useEffect(() => stopSpeaking, [])
  usePantallaEncendida()

  const siguiente = useCallback(() => {
    const nueva = sacar(partida)
    if (nueva === partida) return
    setPartida(nueva)
    if (voz) say(canto(nueva.orden[nueva.sacadas - 1]))
  }, [partida, voz])

  useEffect(() => {
    if (!cantandoSolo) return
    const t = setTimeout(siguiente, segundos * 1000)
    return () => clearTimeout(t)
  }, [cantandoSolo, siguiente, segundos])

  // Con la app en segundo plano la voz no suena: mejor parar que sacar bolas sin que nadie las oiga.
  useEffect(() => {
    const alOcultar = () => document.hidden && setEnMarcha(false)
    document.addEventListener('visibilitychange', alOcultar)
    return () => document.removeEventListener('visibilitychange', alOcultar)
  }, [])

  const pulsar = () => {
    unlockSound()
    if (cantandoSolo) return setEnMarcha(false)
    if (segundos) setEnMarcha(true)
    siguiente()
  }

  const reiniciar = () => {
    stopSpeaking()
    setEnMarcha(false)
    setConfirmando(false)
    setPartida(empezar())
  }

  const textoBoton = cantandoSolo
    ? '⏸ Parar'
    : !segundos
      ? 'Sacar número'
      : ultima
        ? '▶ Seguir'
        : '▶ Empezar'

  return (
    <div className="screen">
      <Header
        title="Bingo"
        onBack={onExit}
        right={
          <button
            className="icon-btn bin-voz"
            aria-label={voz ? 'Quitar la voz' : 'Poner la voz'}
            onClick={() => {
              if (voz) stopSpeaking()
              setAjustes({ ...ajustes, voz: !voz })
            }}
          >
            {voz ? '🔊' : '🔇'}
          </button>
        }
      />

      <div className="bin-mesa">
        <div key={partida.sacadas} className={`bin-bola ${ultima ? '' : 'vacia'}`} aria-live="assertive">
          {ultima ?? '?'}
        </div>
        <div className="bin-lado">
          <p className="bin-cuenta">
            <b>{bolas.length}</b> de {BOLAS}
          </p>
          <p className="muted small">Anteriores</p>
          <div className="bin-anteriores">
            {bolas
              .slice(-5, -1)
              .reverse()
              .map((n) => (
                <span key={n}>{n}</span>
              ))}
          </div>
        </div>
      </div>

      <div className="bin-panel">
        {TODAS.map((n) => (
          <span
            key={n}
            className={n === ultima ? 'ultima' : bolas.includes(n) ? 'sale' : ''}
            aria-label={bolas.includes(n) ? `${n}, ha salido` : `${n}`}
          >
            {n}
          </span>
        ))}
      </div>

      <div className="segmented bin-ritmo">
        {RITMOS.map((s) => (
          <button
            key={s}
            className={s === segundos ? 'on' : ''}
            aria-pressed={s === segundos}
            onClick={() => {
              if (!s) setEnMarcha(false)
              setAjustes({ ...ajustes, segundos: s })
            }}
          >
            {s ? `Cada ${s} s` : 'Al tocar'}
          </button>
        ))}
      </div>

      <div className="bin-botones">
        {fin ? (
          <p className="center">Han salido todos los números.</p>
        ) : (
          <button className="primary-btn bin-sacar" onClick={pulsar}>
            {textoBoton}
          </button>
        )}
        <button
          className="secondary-btn"
          disabled={!ultima || cantandoSolo}
          onClick={() => {
            unlockSound()
            if (ultima) say(canto(ultima))
          }}
        >
          Repetir
        </button>
        <button
          className="secondary-btn"
          disabled={!ultima}
          onClick={() => {
            setEnMarcha(false)
            if (fin) reiniciar()
            else setConfirmando(true)
          }}
        >
          Partida nueva
        </button>
      </div>

      {confirmando && (
        <Modal onClose={() => setConfirmando(false)}>
          <h2>¿Empezar otra partida?</h2>
          <p>Se borran los números que han salido.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setConfirmando(false)}>
              Seguir
            </button>
            <button className="primary-btn" onClick={reiniciar}>
              Empezar
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
