// Piezas para dibujar en un lienzo de 300×300. Cada zona de `parts` se pinta con un toque.

export interface Drawing {
  id: string
  name: string
  parts: string[]
  /** Trazos decorativos que no se pintan. */
  lines?: string[]
  /** Detalles negros (ojos, pomos…). */
  dots?: string[]
  /** Lámina escaneada: su tinta va encima, en transparente, y `parts` son los huecos entre líneas. */
  sheet?: { src: string; width: number; height: number }
}

/** Elipse, con giro opcional en grados. */
export function E(cx: number, cy: number, rx: number, ry = rx, rot = 0): string {
  const a = (rot * Math.PI) / 180
  const dx = rx * Math.cos(a)
  const dy = rx * Math.sin(a)
  const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const arc = `A${rx} ${ry} ${rot} 1 1`
  return `M${p(cx - dx, cy - dy)} ${arc} ${p(cx + dx, cy + dy)} ${arc} ${p(cx - dx, cy - dy)}Z`
}

export const R = (x: number, y: number, w: number, h: number) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`

export const SKY = R(0, 0, 300, 300)
export const GROUND = 'M0 240Q150 222 300 240V300H0Z'
export const CLOUD = 'M30 70Q15 70 17 56Q20 42 35 45Q42 28 60 34Q74 38 74 50Q90 48 90 60Q90 70 78 70Z'

/** Reflejo izquierda-derecha de un trazo. Solo admite órdenes absolutas M L H V Q T A Z. */
export function mirror(path: string): string {
  return path.replace(/([MLHVQTAZ])([^MLHVQTAZ]*)/g, (_, cmd: string, rest: string) => {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number)
    if (cmd === 'V' || cmd === 'Z') return cmd + rest
    if (cmd === 'A') {
      for (let i = 0; i < n.length; i += 7) {
        n[i + 2] = -n[i + 2]
        n[i + 4] = 1 - n[i + 4]
        n[i + 5] = 300 - n[i + 5]
      }
      return cmd + n.join(' ')
    }
    return cmd + n.map((v, i) => (cmd === 'H' || i % 2 === 0 ? 300 - v : v)).join(' ')
  })
}

/** El trazo y su reflejo: orejas, patas, alas… */
export const pair = (path: string): string[] => [path, mirror(path)]

/** Elipses repartidas en círculo: pétalos, melenas… */
export const ring = (n: number, cx: number, cy: number, away: number, rx: number, ry: number): string[] =>
  Array.from({ length: n }, (_, i) => {
    const deg = (360 / n) * i
    const a = (deg * Math.PI) / 180
    return E(cx + away * Math.cos(a), cy + away * Math.sin(a), rx, ry, deg)
  })

export function star(cx: number, cy: number, r: number): string {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const d = i % 2 ? r * 0.45 : r
    return `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}
