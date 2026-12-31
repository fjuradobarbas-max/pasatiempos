import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { Header, Modal } from '../../components/ui'
import { createRng, randomSeed } from '../../lib/random'
import { load, remove, save } from '../../lib/storage'
import { CATEGORIAS, categoriaPorId, type CategoriaId } from './categorias'
import {
  categoriaDeCasilla,
  elegirPregunta,
  equipoActual,
  esFinal,
  mover,
  nuevaPartida,
  pedirPista,
  PISTAS,
  MAX_PISTAS,
  preguntar,
  responder,
  respuestaCorta,
  tirar,
  type Equipo,
  type Partida,
} from './engine'
import {
  COLORES,
  conColor,
  FICHAS,
  identidadNueva,
  MAX_EQUIPOS,
  MIN_EQUIPOS,
  tema,
  type Identidad,
} from './equipos'
import { PREGUNTAS } from './preguntas'
import { DibujoFaro, Mapa } from './Mapa'
import { destinos } from './tablero'
import './faros.css'

interface Ajustes {
  equipos: Identidad[]
  meta: number
  /** Segundos para contestar; 0 es sin límite. */
  segundos: number
  /** Pistas de cada equipo por partida. */
  pistas: number
}

const AJUSTES = 'faros:ajustes'
const PARTIDA = 'faros:partida'
const USADAS = 'played:faros'
const TITULO = 'Los Seis Faros'
const azar = () => createRng(randomSeed())

function hacerPregunta(p: Partida, categoria: CategoriaId): Partida {
  const { pregunta, usadas } = elegirPregunta(PREGUNTAS[categoria], load<string[]>(USADAS, []), azar())
  save(USADAS, usadas)
  return preguntar(p, categoria, pregunta)
}

function leerAjustes(): Ajustes {
  // Antes de poder elegir color y ficha solo se guardaban los nombres.
  const { nombres = [], ...previos } = load<Partial<Ajustes> & { nombres?: string[] }>(AJUSTES, {})
  const equipos = nombres.reduce<Identidad[]>((otros, n) => [...otros, identidadNueva(n, otros)], [])
  return { equipos, meta: 6, segundos: 0, pistas: PISTAS, ...previos }
}

function leerPartida(): Partida | null {
  const p = load<Partida | null>(PARTIDA, null)
  return p && { ...p, equipos: conColor(p.equipos) }
}

export function Faros({ onExit }: { onExit: () => void }) {
  const [ajustes, setAjustes] = useState(leerAjustes)
  // Una partida es larga: si se cierra la app, sigue donde estaba.
  const [partida, setPartida] = useState(leerPartida)
  const [saliendo, setSaliendo] = useState(false)

  useEffect(() => save(AJUSTES, ajustes), [ajustes])
  useEffect(() => {
    if (partida) save(PARTIDA, partida)
    else remove(PARTIDA)
  }, [partida])

  const color = partida ? equipoActual(partida).color : null
  useEffect(() => {
    if (!color) return
    // La barra del móvil también se pone del color del equipo.
    const barra = document.querySelector('meta[name="theme-color"]')
    const antes = barra?.getAttribute('content')
    barra?.setAttribute('content', color)
    return () => {
      if (antes) barra?.setAttribute('content', antes)
    }
  }, [color])

  const empezar = () => setPartida(nuevaPartida(ajustes.equipos, ajustes.meta, ajustes.pistas, azar()))

  if (!partida) return <Preparar ajustes={ajustes} onChange={setAjustes} onStart={empezar} onExit={onExit} />

  const actual = equipoActual(partida)
  return (
    <div className="screen far-tema" style={tema(actual.color)}>
      <Fondo ficha={actual.ficha} />
      <Header title={TITULO} onBack={() => (partida.fase === 'fin' ? setPartida(null) : setSaliendo(true))} />
      {partida.fase === 'fin' ? (
        <div className="start">
          <Lluvia ficha={actual.ficha} />
          <div className="win-emoji far-campeon">{actual.ficha}</div>
          <h2>¡Gana {actual.nombre}!</h2>
          <p>Ha encendido sus faros y ha acertado la pregunta final en el puerto.</p>
          <Marcador partida={partida} />
          <button className="primary-btn" onClick={empezar}>
            Revancha
          </button>
          <button className="secondary-btn" onClick={() => setPartida(null)}>
            Cambiar equipos
          </button>
        </div>
      ) : (
        <Juego partida={partida} segundos={ajustes.segundos} onChange={setPartida} />
      )}
      {saliendo && (
        <Modal onClose={() => setSaliendo(false)}>
          <h2>¿Salir de la partida?</h2>
          <p>Si la guardáis, seguirá donde está cuando volváis a entrar.</p>
          <div className="far-opciones">
            <button className="primary-btn" onClick={onExit}>
              Guardar y salir
            </button>
            <button
              className="secondary-btn"
              onClick={() => {
                setSaliendo(false)
                setPartida(null)
              }}
            >
              Terminar la partida
            </button>
            <button className="link-btn" onClick={() => setSaliendo(false)}>
              Seguir jugando
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Preparar({
  ajustes,
  onChange,
  onStart,
  onExit,
}: {
  ajustes: Ajustes
  onChange: (a: Ajustes) => void
  onStart: () => void
  onExit: () => void
}) {
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')
  const [editando, setEditando] = useState<number | null>(null)
  const { equipos, meta, segundos, pistas } = ajustes
  const faltan = MIN_EQUIPOS - equipos.length
  const lleno = equipos.length >= MAX_EQUIPOS
  const guardar = (lista: Identidad[]) => onChange({ ...ajustes, equipos: lista })

  const anadir = (e: FormEvent) => {
    e.preventDefault()
    const existe = (n: string) => equipos.some((x) => x.nombre.toLowerCase() === n.toLowerCase())
    let nuevo = nombre.trim()
    if (!nuevo) {
      let n = equipos.length + 1
      while (existe(`Equipo ${n}`)) n++
      nuevo = `Equipo ${n}`
    }
    if (existe(nuevo)) return setError(`Ya existe ${nuevo}.`)
    setError('')
    setNombre('')
    guardar([...equipos, identidadNueva(nuevo, equipos)])
  }

  return (
    <div className="screen">
      <Header title={TITULO} onBack={onExit} />
      <div className="imp-setup">
        <p className="muted center">
          Navegad por la carta, encended los faros acertando preguntas y volved al puerto para la pregunta final.
        </p>
        <section>
          <h2>Equipos o jugadores ({equipos.length})</h2>
          <form className="imp-add" onSubmit={anadir}>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Nombre"
              aria-label="Nombre del equipo o jugador"
              maxLength={20}
              enterKeyHint="done"
              autoComplete="off"
              disabled={lleno}
            />
            <button className="primary-btn" disabled={lleno}>
              Añadir
            </button>
          </form>
          {error && <p className="form-error">{error}</p>}
          <p className="muted small">De {MIN_EQUIPOS} a {MAX_EQUIPOS}. Cada nombre puede ser un equipo o una sola persona.</p>
          {equipos.length > 0 && <p className="muted small">Toca un equipo para elegir su color y su emoji.</p>}
          <div className="far-equipos">
            {equipos.map((e, i) => (
              <div key={e.nombre} style={tema(e.color)}>
                <button className="far-equipo" aria-label={`Cambiar color y emoji de ${e.nombre}`} onClick={() => setEditando(i)}>
                  <span>{e.ficha}</span>
                  <b>{e.nombre}</b>
                  <span aria-hidden="true">🎨</span>
                </button>
                <button className="far-quitar" aria-label={`Quitar a ${e.nombre}`} onClick={() => guardar(equipos.filter((x) => x !== e))}>
                  ✕
                </button>
              </div>
            ))}
          </div>
          {editando !== null && (
            <Personalizar
              equipo={equipos[editando]}
              otros={equipos.filter((_, i) => i !== editando)}
              onChange={(cambio) => guardar(equipos.map((e, i) => (i === editando ? { ...e, ...cambio } : e)))}
              onClose={() => setEditando(null)}
            />
          )}
        </section>
        <section>
          <h2>Faros para ganar</h2>
          <div className="segmented">
            {[3, 4, 6].map((n) => (
              <button key={n} className={n === meta ? 'on' : ''} onClick={() => onChange({ ...ajustes, meta: n })}>
                {n === 6 ? 'Los 6' : n}
              </button>
            ))}
          </div>
          <p className="muted small">Con menos faros, la partida es más corta.</p>
        </section>
        <section>
          <h2>Pistas</h2>
          <div className="imp-stepper">
            <span>Para cada equipo</span>
            <button aria-label="Menos pistas" disabled={pistas <= 0} onClick={() => onChange({ ...ajustes, pistas: pistas - 1 })}>
              −
            </button>
            <b aria-live="polite">{pistas}</b>
            <button aria-label="Más pistas" disabled={pistas >= MAX_PISTAS} onClick={() => onChange({ ...ajustes, pistas: pistas + 1 })}>
              +
            </button>
          </div>
          <p className="muted small">
            {pistas ? 'Al gastar una, la pregunta muestra 4 opciones.' : 'Sin pistas: solo vale lo que sepáis.'}
          </p>
        </section>
        <section>
          <h2>Tiempo para contestar</h2>
          <div className="segmented">
            {[0, 30, 60].map((s) => (
              <button key={s} className={s === segundos ? 'on' : ''} onClick={() => onChange({ ...ajustes, segundos: s })}>
                {s ? `${s} s` : 'Sin límite'}
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2>Categorías</h2>
          <div className="far-leyenda">
            {CATEGORIAS.map((c) => (
              <span key={c.id} style={{ background: c.color }}>
                {c.emoji} {c.nombre}
              </span>
            ))}
          </div>
        </section>
      </div>
      <div className="imp-start">
        <button className="primary-btn" disabled={faltan > 0} onClick={onStart}>
          {faltan > 0 ? (faltan === 1 ? 'Falta 1 equipo' : `Faltan ${faltan} equipos`) : 'Zarpar'}
        </button>
      </div>
    </div>
  )
}

function Personalizar({
  equipo,
  otros,
  onChange,
  onClose,
}: {
  equipo: Identidad
  otros: Identidad[]
  onChange: (cambio: Partial<Identidad>) => void
  onClose: () => void
}) {
  return (
    <div style={tema(equipo.color)}>
      <Modal onClose={onClose}>
        <div className="far-muestra">
          <span key={equipo.ficha}>{equipo.ficha}</span>
          <b>{equipo.nombre}</b>
        </div>
        <div className="far-colores" role="group" aria-label="Color">
          {COLORES.map((c) => (
            <button
              key={c.id}
              style={{ background: c.id }}
              className={c.id === equipo.color ? 'on' : ''}
              aria-label={c.nombre}
              aria-pressed={c.id === equipo.color}
              disabled={otros.some((o) => o.color === c.id)}
              onClick={() => onChange({ color: c.id })}
            />
          ))}
        </div>
        <div className="far-fichas" role="group" aria-label="Emoji">
          {FICHAS.map((f) => (
            <button
              key={f}
              className={f === equipo.ficha ? 'on' : ''}
              aria-pressed={f === equipo.ficha}
              disabled={otros.some((o) => o.ficha === f)}
              onClick={() => onChange({ ficha: f })}
            >
              {f}
            </button>
          ))}
        </div>
        <p className="muted small">Los apagados ya los tiene otro equipo.</p>
        <button className="primary-btn" onClick={onClose}>
          Listo
        </button>
      </Modal>
    </div>
  )
}

/** El emoji del equipo, flotando al fondo de la pantalla. */
function Fondo({ ficha }: { ficha: string }) {
  return (
    <div className="far-fondo" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} style={{ left: `${(i * 37) % 95}%`, top: `${i * 10}%`, animationDelay: `${-i * 0.7}s` }}>
          {ficha}
        </span>
      ))}
    </div>
  )
}

function Lluvia({ ficha }: { ficha: string }) {
  return (
    <div className="far-lluvia" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <span key={i} style={{ left: `${(i * 41) % 97}%`, animationDelay: `${(i % 8) * 0.25}s` }}>
          {['🎉', ficha, '⭐'][i % 3]}
        </span>
      ))}
    </div>
  )
}

/** Cartel breve antes de cada tirada: de quién es el turno o qué ha conseguido. */
function Cartel({ equipo, aviso }: { equipo: Equipo; aviso: string }) {
  const logro = aviso.match(/^¡[^!]+!/)?.[0]
  return (
    <div className="far-cartel" aria-hidden="true">
      <span>{equipo.ficha}</span>
      <b>{logro ?? `¡Turno de ${equipo.nombre}!`}</b>
    </div>
  )
}

function Faritos({ equipo }: { equipo: Equipo }) {
  return (
    <span className="far-faritos" role="img" aria-label={`${equipo.faros.length} faros encendidos`}>
      {CATEGORIAS.map((c) => {
        const on = equipo.faros.includes(c.id)
        return (
          <svg key={c.id} viewBox="-12 -40 24 42" opacity={on ? 1 : 0.3}>
            <DibujoFaro color={on ? c.color : '#94a3b8'} encendido={on} />
          </svg>
        )
      })}
    </span>
  )
}

function Marcador({ partida }: { partida: Partida }) {
  return (
    <div className="far-marcador" style={{ '--columnas': Math.min(4, partida.equipos.length) } as CSSProperties}>
      {partida.equipos.map((e, i) => (
        <div key={e.ficha} className={i === partida.turno ? 'on' : ''} style={tema(e.color)}>
          <span>{e.ficha}</span>
          <b>{e.nombre}</b>
          <small aria-label={`${e.pistas} pistas`}>💡{e.pistas}</small>
          <Faritos equipo={e} />
        </div>
      ))}
    </div>
  )
}

const PUNTOS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

function Dado({ valor, rodando }: { valor: number; rodando: boolean }) {
  return (
    <span className={`far-dado ${rodando ? 'rodando' : ''}`} role="img" aria-label={rodando ? 'Dado rodando' : `Dado: ${valor}`}>
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} className={PUNTOS[valor].includes(i) ? 'on' : ''} />
      ))}
    </span>
  )
}

function Juego({ partida, segundos, onChange }: { partida: Partida; segundos: number; onChange: (p: Partida) => void }) {
  const { fase, dado, pregunta } = partida
  const equipo = equipoActual(partida)
  const [cara, setCara] = useState<number | null>(null)
  const [viaje, setViaje] = useState<{ camino: number[]; paso: number } | null>(null)
  const rutas = useMemo(
    () => (fase === 'mover' && dado ? destinos(equipo.casilla, dado) : new Map<number, number[]>()),
    [fase, dado, equipo.casilla],
  )
  const rodando = cara !== null

  // El resultado ya está decidido y guardado; esto solo hace rodar el dado.
  const lanzar = () => {
    onChange(tirar(partida, azar()))
    setCara(1 + Math.floor(Math.random() * 6))
  }
  useEffect(() => {
    if (!rodando) return
    const cambia = setInterval(() => setCara(1 + Math.floor(Math.random() * 6)), 90)
    const para = setTimeout(() => setCara(null), 800)
    return () => {
      clearInterval(cambia)
      clearTimeout(para)
    }
  }, [rodando])

  useEffect(() => {
    if (!viaje) return
    const fin = viaje.paso === viaje.camino.length - 1
    const t = setTimeout(() => {
      if (!fin) return setViaje({ ...viaje, paso: viaje.paso + 1 })
      setViaje(null)
      const casilla = viaje.camino[viaje.paso]
      const movida = mover(partida, casilla)
      const categoria = categoriaDeCasilla(casilla)
      onChange(movida.fase === 'elegir' && categoria ? hacerPregunta(movida, categoria) : movida)
    }, fin ? 450 : 230)
    return () => clearTimeout(t)
  }, [viaje, partida, onChange])

  const posiciones = partida.equipos.map((e, i) => (viaje && i === partida.turno ? viaje.camino[viaje.paso] : e.casilla))
  const final = esFinal(partida)
  const eligiendo = fase === 'mover' && !rodando && !viaje

  return (
    <div className="far-juego">
      <Marcador partida={partida} />
      <Mapa
        equipos={partida.equipos}
        turno={partida.turno}
        posiciones={posiciones}
        destinos={eligiendo ? [...rutas.keys()] : []}
        onElegir={(c) => setViaje({ camino: rutas.get(c)!, paso: 0 })}
      />
      {fase === 'tirar' && <Cartel equipo={equipo} aviso={partida.aviso} />}
      <div className="far-mando">
        <Dado valor={cara ?? dado ?? 1} rodando={rodando} />
        <div aria-live="polite">
          <b>
            {equipo.ficha} {equipo.nombre}
          </b>
          <small>
            {rodando ? 'Rodando…' : viaje ? 'Navegando…' : eligiendo ? `Ha salido un ${dado}. Toca una casilla iluminada.` : partida.aviso}
          </small>
        </div>
        {fase === 'tirar' && (
          <button className="primary-btn" onClick={lanzar}>
            Tirar
          </button>
        )}
      </div>

      {fase === 'elegir' && (
        <Modal>
          <h2>{final ? '🏁 Pregunta final' : '⚓ En el puerto'}</h2>
          <p>
            {final
              ? `Los rivales eligen la categoría para ${equipo.nombre}. Si acierta, gana la partida.`
              : `${equipo.nombre}, elegid la categoría que queráis.`}
          </p>
          <div className="far-opciones">
            {CATEGORIAS.map((c) => (
              <button key={c.id} className="far-categoria" style={{ background: c.color }} onClick={() => onChange(hacerPregunta(partida, c.id))}>
                {c.emoji} {c.nombre}
              </button>
            ))}
          </div>
        </Modal>
      )}
      {fase === 'preguntar' && pregunta && (
        <TarjetaPregunta
          key={pregunta.texto}
          pregunta={pregunta}
          titulo={final ? `Pregunta final para ${equipo.nombre}` : `Pregunta para ${equipo.nombre}`}
          segundos={segundos}
          pistas={equipo.pistas}
          onPista={() => onChange(pedirPista(partida, azar()))}
          onResult={(ok) => onChange(responder(partida, ok))}
        />
      )}
    </div>
  )
}

function TarjetaPregunta({
  pregunta,
  titulo,
  segundos,
  pistas,
  onPista,
  onResult,
}: {
  pregunta: NonNullable<Partida['pregunta']>
  titulo: string
  segundos: number
  pistas: number
  onPista: () => void
  onResult: (acierto: boolean) => void
}) {
  const [vista, setVista] = useState(false)
  const [elegida, setElegida] = useState<string | null>(null)
  const [quedan, setQuedan] = useState(segundos)
  const categoria = categoriaPorId(pregunta.categoria)
  const buena = respuestaCorta(pregunta)
  const corre = segundos > 0 && !vista && quedan > 0

  useEffect(() => {
    if (!corre) return
    const limite = Date.now() + quedan * 1000
    const id = setInterval(() => setQuedan(Math.max(0, Math.ceil((limite - Date.now()) / 1000))), 250)
    return () => clearInterval(id)
    // `quedan` solo marca el punto de partida del reloj.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corre])
  useEffect(() => {
    if (segundos > 0 && quedan === 0) navigator.vibrate?.([300, 150, 300])
  }, [segundos, quedan])

  return (
    <Modal>
      <div className="far-cinta" style={{ background: categoria.color }}>
        {categoria.emoji} {categoria.nombre}
      </div>
      <p className="muted small">{titulo}</p>
      <p className="far-texto">{pregunta.texto}</p>
      {segundos > 0 && !vista && <div className="imp-clock">{quedan || '¡Tiempo!'}</div>}
      {pregunta.opciones ? (
        <>
          <div className="far-opciones">
            {pregunta.opciones.map((o) => (
              <button
                key={o}
                className={`far-opcion ${vista && o === buena ? 'buena' : vista && o === elegida ? 'mala' : ''}`}
                disabled={vista}
                onClick={() => {
                  setElegida(o)
                  setVista(true)
                }}
              >
                {vista && o === buena ? '✓ ' : vista && o === elegida ? '✗ ' : ''}
                {o}
              </button>
            ))}
          </div>
          {vista ? (
            <>
              <p>
                <b>{elegida === buena ? '¡Correcto!' : 'No era esa.'}</b> Respuesta: {pregunta.respuesta}
              </p>
              <button className="primary-btn" onClick={() => onResult(elegida === buena)}>
                Continuar
              </button>
            </>
          ) : (
            <p className="muted small">Tocad vuestra respuesta: la primera es la que vale.</p>
          )}
        </>
      ) : vista ? (
        <>
          <p className="far-respuesta">{pregunta.respuesta}</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => onResult(false)}>
              ✗ Fallada
            </button>
            <button className="primary-btn" onClick={() => onResult(true)}>
              ✓ Acertada
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="muted small">Contestad en voz alta antes de destaparla.</p>
          <div className="far-opciones">
            <button className="primary-btn" onClick={() => setVista(true)}>
              Ver respuesta
            </button>
            {pistas > 0 && (
              <button className="secondary-btn" onClick={onPista}>
                💡 Usar pista ({pistas === 1 ? 'queda 1' : `quedan ${pistas}`})
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  )
}
