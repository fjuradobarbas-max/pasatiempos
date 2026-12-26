import { useEffect, useState } from 'react'
import { load, save } from '../../lib/storage'
import { KidScreen } from './comun'
import { DRAWINGS, PALETTE, THEMES, type Drawing } from './dibujos'
import { sound, speak } from './voz'

type Fills = Record<number, string>
const key = (d: Drawing) => `infantil:color:${d.id}`

function Picture({ drawing, fills, onPaint }: { drawing: Drawing; fills: Fills; onPaint?: (part: number) => void }) {
  const { sheet } = drawing
  return (
    <svg
      viewBox={sheet ? `0 0 ${sheet.width} ${sheet.height}` : '0 0 300 300'}
      className={`kid-picture ${sheet ? 'sheet' : ''}`}
      role="img"
      aria-label={drawing.name}
    >
      <g stroke="#1f2937" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {drawing.parts.map((d, i) => {
          const fill = fills[i] ?? '#ffffff'
          return (
            <path key={i} d={d} fill={fill} fillRule="evenodd" stroke={sheet && fill} strokeWidth={sheet && 2} onClick={onPaint && (() => onPaint(i))} />
          )
        })}
        <g pointerEvents="none">
          {drawing.lines?.map((d) => <path key={d} d={d} fill="none" />)}
          {drawing.dots?.map((d) => <path key={d} d={d} fill="#1f2937" stroke="none" />)}
          {sheet && <image href={sheet.src} width={sheet.width} height={sheet.height} />}
        </g>
      </g>
    </svg>
  )
}

export function Colorear({ id, go, onExit }: { id?: string; go: (id: string) => void; onExit: () => void }) {
  const drawing = DRAWINGS.find((d) => d.id === id)
  return drawing ? (
    <Lienzo key={drawing.id} drawing={drawing} onBack={() => go('')} />
  ) : (
    <Galeria go={go} onExit={onExit} />
  )
}

const CHOOSE = '¿Qué dibujo quieres pintar?'

function Galeria({ go, onExit }: { go: (id: string) => void; onExit: () => void }) {
  // Se recuerda el tema para volver al mismo sitio después de pintar.
  const [theme, setTheme] = useState(() => {
    const saved = load('infantil:tema', '')
    return THEMES.find((t) => t.id === saved) ?? THEMES[0]
  })
  useEffect(() => {
    speak(CHOOSE)
  }, [])
  return (
    <KidScreen title="Colorear" say={CHOOSE} onBack={onExit}>
      <div className="kid-themes">
        {THEMES.map((t) => (
          <button
            key={t.id}
            className={t === theme ? 'on' : ''}
            aria-label={t.name}
            aria-pressed={t === theme}
            onClick={() => {
              save('infantil:tema', t.id)
              setTheme(t)
              speak(t.name)
            }}
          >
            {t.emoji}
          </button>
        ))}
      </div>
      <div className="kid-gallery">
        {theme.drawings.map((d) => (
          <button key={d.id} onClick={() => go(d.id)} aria-label={d.name}>
            <Picture drawing={d} fills={load<Fills>(key(d), {})} />
          </button>
        ))}
      </div>
    </KidScreen>
  )
}

function Lienzo({ drawing, onBack }: { drawing: Drawing; onBack: () => void }) {
  const [color, setColor] = useState(PALETTE[0])
  // El último elemento es lo que se ve; los anteriores permiten deshacer, también el borrado.
  const [history, setHistory] = useState<Fills[]>(() => [load<Fills>(key(drawing), {})])
  const fills = history[history.length - 1]
  const say = `Vamos a pintar ${drawing.name}. Elige un color y toca el dibujo.`

  useEffect(() => {
    speak(say)
  }, [say])
  useEffect(() => save(key(drawing), fills), [drawing, fills])

  const push = (f: Fills) => setHistory((h) => [...h.slice(-50), f])

  return (
    <KidScreen title="Colorear" say={say} onBack={onBack}>
      <Picture
        drawing={drawing}
        fills={fills}
        onPaint={(i) => {
          if (fills[i] === color) return
          sound.tap()
          push({ ...fills, [i]: color })
        }}
      />
      <div className="kid-palette">
        {PALETTE.map((c) => (
          <button
            key={c}
            className={c === color ? 'on' : ''}
            style={{ background: c }}
            onClick={() => setColor(c)}
            aria-label={`Color ${COLOR_NAMES[c]}`}
            aria-pressed={c === color}
          />
        ))}
      </div>
      <div className="kid-paint-tools">
        <button className="kid-big" onClick={() => setHistory((h) => h.slice(0, -1))} disabled={history.length < 2} aria-label="Deshacer">
          ↩️
        </button>
        <button className="kid-big" onClick={() => push({})} disabled={!Object.keys(fills).length} aria-label="Borrar todo">
          🧽
        </button>
        <button
          className="kid-big go"
          onClick={() => {
            sound.party()
            speak('¡Qué bonito te ha quedado!')
          }}
          aria-label="Terminado"
        >
          👏
        </button>
      </div>
    </KidScreen>
  )
}

const COLOR_NAMES: Record<string, string> = Object.fromEntries(
  ['rojo', 'naranja', 'amarillo', 'verde claro', 'verde oscuro', 'azul claro', 'azul', 'morado', 'rosa', 'marrón', 'gris', 'blanco', 'piel clara', 'piel morena'].map(
    (name, i) => [PALETTE[i], name],
  ),
)
