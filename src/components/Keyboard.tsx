const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'],
  ['enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'back'],
]

/** Teclado español en pantalla. Sin `onEnter`, no se muestra la tecla ENVIAR. */
export function Keyboard({
  onKey,
  states,
  showEnter = true,
}: {
  onKey: (k: string) => void
  states?: Map<string, string>
  showEnter?: boolean
}) {
  return (
    <div className="keyboard">
      {ROWS.map((row, r) => (
        <div key={r} className="kb-row">
          {row
            .filter((k) => showEnter || k !== 'enter')
            .map((k) => (
              <button
                key={k}
                className={`key ${k.length > 1 ? 'wide' : ''} ${states?.get(k) ?? ''}`}
                onClick={() => onKey(k)}
              >
                {k === 'enter' ? 'ENVIAR' : k === 'back' ? '⌫' : k.toUpperCase()}
              </button>
            ))}
        </div>
      ))}
    </div>
  )
}
