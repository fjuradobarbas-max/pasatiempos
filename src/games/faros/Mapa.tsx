import { categoriaPorId, type CategoriaId } from './categorias'
import type { Equipo } from './engine'
import { ALTO, ANCHO, TABLERO } from './tablero'

/** Faro dibujado con el pie en (0, 0). Encendido, luce el color de su categoría. */
export function DibujoFaro({ color, encendido }: { color: string; encendido: boolean }) {
  return (
    <g>
      {encendido && <path d="M0-27 -24-39V-17ZM0-27 24-39V-17Z" fill="#fde047" opacity=".75" />}
      <path d="M-6-22H6L9 0H-9Z" fill="#fff" stroke="#0f2a43" strokeWidth="1.2" />
      <path d="M-7-15H7L7.7-9H-7.7Z" fill={color} />
      <rect x="-4.5" y="-31" width="9" height="9" rx="1.5" fill={encendido ? '#fde047' : '#64748b'} stroke="#0f2a43" />
      <path d="M-7-31 0-38 7-31Z" fill={color} stroke="#0f2a43" strokeWidth="1" />
    </g>
  )
}

export function Mapa({
  equipos,
  turno,
  posiciones,
  destinos,
  onElegir,
}: {
  equipos: Equipo[]
  turno: number
  /** Casilla de cada ficha en este instante (cambia durante el movimiento). */
  posiciones: number[]
  destinos: number[]
  onElegir: (casilla: number) => void
}) {
  const encendidos: CategoriaId[] = equipos[turno].faros
  const eligiendo = destinos.length > 0

  return (
    <svg className="far-mapa" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="group" aria-label="Carta marina">
      <rect width={ANCHO} height={ALTO} rx="22" className="far-mar" />
      <g fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="2">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M0 ${20 + i * 40}q23-12 46 0t46 0 46 0 46 0 46 0 46 0 46 0 46 0`} />
        ))}
      </g>
      <g stroke="#cfe8f5" strokeOpacity=".5" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round">
        {TABLERO.flatMap((c, i) =>
          c.vecinas.filter((v) => v > i).map((v) => <line key={`${i}-${v}`} x1={c.x} y1={c.y} x2={TABLERO[v].x} y2={TABLERO[v].y} />),
        )}
      </g>
      {TABLERO.map((c, i) => {
        const posible = destinos.includes(i)
        const categoria = 'categoria' in c ? categoriaPorId(c.categoria) : null
        const nombre =
          c.tipo === 'puerto' ? 'Puerto' : c.tipo === 'viento' ? 'Viento a favor' : `${c.tipo === 'faro' ? 'Faro de ' : ''}${categoria!.nombre}`
        const grande = c.tipo === 'faro' || c.tipo === 'puerto'
        return (
          <g
            key={i}
            transform={`translate(${c.x} ${c.y})`}
            className={posible ? 'far-posible' : undefined}
            opacity={eligiendo && !posible ? 0.45 : 1}
            role={posible ? 'button' : undefined}
            tabIndex={posible ? 0 : undefined}
            aria-label={posible ? `Ir a ${nombre}` : undefined}
            onClick={posible ? () => onElegir(i) : undefined}
            onKeyDown={posible ? (e) => e.key === 'Enter' && onElegir(i) : undefined}
          >
            {posible && <circle r="24" className="far-aro" />}
            {grande ? (
              <ellipse rx="24" ry="20" fill={categoria?.color ?? '#e8c98b'} stroke="#f3dfb3" strokeWidth="3" />
            ) : (
              <circle r="16" fill={categoria?.color ?? '#e0f2fe'} stroke="#fff" strokeWidth="2" />
            )}
            {c.tipo === 'faro' ? (
              <g transform="translate(0 13)">
                <DibujoFaro color={categoria!.color} encendido={encendidos.includes(c.categoria)} />
              </g>
            ) : (
              <text className="far-icono" fontSize={grande ? 22 : 15}>
                {c.tipo === 'puerto' ? '⚓' : c.tipo === 'viento' ? '💨' : categoria!.emoji}
              </text>
            )}
          </g>
        )
      })}
      {equipos.map((e, i) => {
        const aqui = equipos.map((_, j) => j).filter((j) => posiciones[j] === posiciones[i])
        const angulo = (aqui.indexOf(i) / aqui.length) * Math.PI * 2 - Math.PI / 2
        const radio = aqui.length === 1 ? 0 : aqui.length <= 4 ? 15 : 28
        const { x, y } = TABLERO[posiciones[i]]
        return (
          <g
            key={e.ficha}
            className="far-ficha"
            style={{ transform: `translate(${x + Math.cos(angulo) * radio}px, ${y + Math.sin(angulo) * radio}px)` }}
          >
            <g className={i === turno ? 'far-saltarina' : undefined}>
              <circle r="14" fill={e.color} stroke={i === turno ? '#fde047' : '#fff'} strokeWidth={i === turno ? 4 : 2} />
              <text className="far-icono" fontSize="16">
                {e.ficha}
              </text>
            </g>
          </g>
        )
      })}
    </svg>
  )
}
