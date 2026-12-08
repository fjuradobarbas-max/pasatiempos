import type { ReactNode } from 'react'
import { H, W, type Item, type Scene } from './scene'

const BACKGROUND: Record<Scene['theme'], ReactNode> = {
  campo: (
    <>
      <rect width={W} height={H} fill="url(#sky-campo)" />
      <rect y={180} width={W} height={120} fill="#86efac" />
      <path d={`M0 200 Q100 180 200 200 T400 195 V300 H0Z`} fill="#4ade80" />
    </>
  ),
  playa: (
    <>
      <rect width={W} height={H} fill="url(#sky-playa)" />
      <rect y={130} width={W} height={70} fill="#0ea5e9" />
      <path d="M0 140 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#e0f2fe" strokeWidth="3" fill="none" />
      <path d="M0 200 Q200 185 400 200 V300 H0Z" fill="#fcd34d" />
    </>
  ),
  noche: (
    <>
      <rect width={W} height={H} fill="url(#sky-noche)" />
      <rect y={240} width={W} height={60} fill="#374151" />
      <rect y={268} width={W} height={4} fill="#fde047" opacity={0.6} />
    </>
  ),
}

function renderItem(it: Item): ReactNode {
  if (it.hidden) return null
  const { x, y, s, c, c2, d } = it
  const t = `translate(${x} ${y}) scale(${it.flip ? -s : s} ${s})`
  switch (it.kind) {
    case 'sun': {
      const rays = 6 + (d % 6)
      return (
        <g transform={t}>
          {Array.from({ length: rays }, (_, i) => (
            <line key={i} x1={0} y1={-22} x2={0} y2={-32} stroke={c} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(360 / rays) * i})`} />
          ))}
          <circle r={18} fill={c} />
          <circle r={12} fill={c2} opacity={0.6} />
        </g>
      )
    }
    case 'moon':
      return (
        <g transform={t}>
          <circle r={20} fill={c} />
          <circle r={18} cx={9} cy={-5} fill={c2} />
        </g>
      )
    case 'cloud':
      return (
        <g transform={t} fill={c}>
          <ellipse rx={28} ry={12} />
          <circle cx={-10} cy={-8} r={12} />
          <circle cx={8} cy={-12} r={14} />
        </g>
      )
    case 'star':
      return <path transform={t} d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8Z" fill={c} />
    case 'mountain':
      return (
        <g transform={t}>
          <path d="M-70 0 L0 -85 L70 0Z" fill={c} />
          <path d="M-18 -63 L0 -85 L18 -63 L8 -58 L0 -66 L-8 -58Z" fill={c2} />
        </g>
      )
    case 'house': {
      const windows = 1 + (d % 3)
      return (
        <g transform={t}>
          <rect x={-35} y={-45} width={70} height={45} fill={c} stroke="#00000022" />
          <path d="M-42 -45 L0 -78 L42 -45Z" fill={c2} />
          {d % 2 === 1 && <rect x={18} y={-75} width={9} height={18} fill="#78716c" />}
          <rect x={-8} y={-26} width={16} height={26} fill="#92400e" />
          {Array.from({ length: windows }, (_, i) => (
            <rect key={i} x={i === 0 ? -28 : i === 1 ? 14 : -28} y={i === 2 ? -22 : -38} width={13} height={11} fill="#bae6fd" stroke="#fff" />
          ))}
        </g>
      )
    }
    case 'building': {
      const h = 120 * s
      const w = 60
      const rows = Math.floor(h / 22)
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x={0} y={-h} width={w} height={h} fill={c} />
          {Array.from({ length: rows * 3 }, (_, i) => {
            const lit = ((d * 7 + i * 13) % 5 < 2) !== ((d >> i % 8) % 2 === 1)
            return <rect key={i} x={8 + (i % 3) * 17} y={-h + 10 + Math.floor(i / 3) * 22} width={10} height={12} fill={lit ? c2 : '#1f2937'} />
          })}
        </g>
      )
    }
    case 'tree': {
      const apples = d % 5
      return (
        <g transform={t}>
          <rect x={-5} y={-25} width={10} height={25} fill={c2} />
          <circle cy={-42} r={24} fill={c} />
          {[[-10, -48], [9, -38], [-4, -30], [12, -55], [-14, -36]].slice(0, apples).map(([ax, ay], i) => (
            <circle key={i} cx={ax} cy={ay} r={3.5} fill="#dc2626" />
          ))}
        </g>
      )
    }
    case 'pine':
      return (
        <g transform={t}>
          <rect x={-4} y={-14} width={8} height={14} fill={c2} />
          <path d="M-22 -14 L0 -44 L22 -14Z M-17 -32 L0 -60 L17 -32Z" fill={c} />
        </g>
      )
    case 'palm':
      return (
        <g transform={t}>
          <path d="M-3 0 Q4 -50 0 -95 L6 -95 Q10 -50 5 0Z" fill={c2} />
          {[-60, -20, 20, 60, 100].map((a, i) => (
            <ellipse key={i} cx={3} cy={-95} rx={30} ry={7} fill={c} transform={`rotate(${a} 3 -95) translate(22 0)`} />
          ))}
          <circle cx={0} cy={-90} r={4} fill="#78350f" />
          <circle cx={7} cy={-89} r={4} fill="#78350f" />
        </g>
      )
    case 'flower':
      return (
        <g transform={t}>
          <line x1={0} y1={0} x2={0} y2={-12} stroke="#15803d" strokeWidth={2} />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={0} cy={-17} r={4} fill={c} transform={`rotate(${a} 0 -12)`} />
          ))}
          <circle cy={-12} r={3} fill={c2} />
        </g>
      )
    case 'bird':
      return <path transform={t} d="M-10 0 Q-5 -7 0 0 Q5 -7 10 0" stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    case 'balloon':
      return (
        <g transform={t}>
          <line x1={0} y1={10} x2={0} y2={30} stroke="#6b7280" />
          <ellipse rx={12} ry={15} fill={c} />
          <ellipse rx={3} ry={5} cx={-4} cy={-5} fill={c2} opacity={0.5} />
        </g>
      )
    case 'car':
      return (
        <g transform={t}>
          <path d="M-24 0 V-10 Q-24 -14 -18 -14 L-10 -24 H8 L16 -14 H22 Q26 -14 26 -8 V0Z" fill={c} />
          <path d="M-7 -21 H6 L11 -14 H-12Z" fill="#bae6fd" />
          <circle cx={-13} cy={0} r={6} fill="#1f2937" />
          <circle cx={14} cy={0} r={6} fill="#1f2937" />
          <circle cx={24} cy={-9} r={2} fill={c2} />
        </g>
      )
    case 'boat':
      return (
        <g transform={t}>
          <path d="M-24 -6 H24 L16 4 H-16Z" fill={c} />
          <line x1={0} y1={-6} x2={0} y2={-40} stroke="#78350f" strokeWidth={2} />
          <path d="M2 -40 L22 -10 H2Z" fill={c2} />
          {d % 3 >= 1 && <path d="M-2 -36 L-18 -10 H-2Z" fill={c2} opacity={0.85} />}
          {d % 3 === 2 && <path d="M0 -40 L10 -44 L0 -48Z" fill="#ef4444" />}
        </g>
      )
    case 'umbrella': {
      const stripes = 3 + (d % 4)
      return (
        <g transform={t}>
          <line x1={0} y1={0} x2={0} y2={-38} stroke="#6b7280" strokeWidth={2} />
          <path d="M-26 -30 Q0 -58 26 -30Z" fill={c} />
          {Array.from({ length: stripes }, (_, i) => {
            const a = -26 + (52 / stripes) * i
            return i % 2 === 1 ? <path key={i} d={`M${a} -30 L0 -44 L${a + 52 / stripes} -30Z`} fill={c2} /> : null
          })}
        </g>
      )
    }
    case 'ball':
      return (
        <g transform={t}>
          <circle r={9} fill={c} />
          <path d="M-9 0 H9 M0 -9 V9" stroke={c2} strokeWidth={2} />
        </g>
      )
    case 'rock':
      return <ellipse transform={t} rx={14} ry={8} fill={c} />
    case 'fish':
      return (
        <g transform={t}>
          <ellipse rx={9} ry={5} fill={c} />
          <path d="M8 0 L15 -5 V5Z" fill={c} />
          <circle cx={-4} cy={-1} r={1.3} fill={c2} />
        </g>
      )
    case 'lamp':
      return (
        <g transform={t}>
          <rect x={-2} y={-40} width={4} height={40} fill={c} />
          <circle cy={-42} r={6} fill={c2} />
          <circle cy={-42} r={12} fill={c2} opacity={0.2} />
        </g>
      )
  }
}

export function SceneView({
  scene,
  marks,
  onTap,
  flashes,
}: {
  scene: Scene
  marks: { cx: number; cy: number; r: number; kind: 'found' | 'solution' | 'hint' }[]
  onTap?: (x: number, y: number) => void
  flashes?: { x: number; y: number; key: number }[]
}) {
  const order: Item['kind'][] = ['sun', 'moon', 'star', 'cloud', 'mountain', 'building', 'house', 'palm', 'tree', 'pine', 'lamp']
  const sorted = [...scene.items].sort((a, b) => {
    const ia = order.indexOf(a.kind)
    const ib = order.indexOf(b.kind)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.y - b.y
  })
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="scene"
      onClick={(e) => {
        if (!onTap) return
        const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
        onTap(((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H)
      }}
    >
      <defs>
        <linearGradient id="sky-campo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="sky-playa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="sky-noche" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e1b4b" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      {BACKGROUND[scene.theme]}
      {sorted.map((it) => (
        <g key={it.id}>{renderItem(it)}</g>
      ))}
      {marks.map((m, i) => (
        <circle
          key={i}
          cx={m.cx}
          cy={m.cy}
          r={m.r}
          fill="none"
          stroke={m.kind === 'found' ? '#22c55e' : m.kind === 'hint' ? '#f59e0b' : '#ef4444'}
          strokeWidth={4}
          className={m.kind === 'hint' ? 'pulse' : ''}
        />
      ))}
      {flashes?.map((f) => (
        <g key={f.key} className="miss">
          <line x1={f.x - 9} y1={f.y - 9} x2={f.x + 9} y2={f.y + 9} stroke="#ef4444" strokeWidth={4} />
          <line x1={f.x + 9} y1={f.y - 9} x2={f.x - 9} y2={f.y + 9} stroke="#ef4444" strokeWidth={4} />
        </g>
      ))}
    </svg>
  )
}
