export interface GameInfo {
  id: string
  name: string
  description: string
  emoji: string
  /** Colores del degradado de la tarjeta y del juego. */
  colors: [string, string]
  ready: boolean
  /** Retirado de la app sin borrar su código. Para recuperarlo: quitar esta marca y volver a añadir su ruta en App.tsx. */
  hidden?: boolean
}

const ALL_GAMES: GameInfo[] = [
  {
    id: 'sudoku',
    name: 'Sudoku',
    description: 'Números del 1 al 9 sin repetir',
    emoji: '🔢',
    colors: ['#6366f1', '#8b5cf6'],
    ready: true,
  },
  {
    id: 'palabra-oculta',
    name: 'Palabra Oculta',
    description: 'Adivina la palabra en 6 intentos',
    emoji: '🟩',
    colors: ['#10b981', '#14b8a6'],
    ready: true,
  },
  {
    id: 'entre-lineas',
    name: 'Entre Líneas',
    description: 'Una frase con truco esconde una palabra',
    emoji: '🗝️',
    colors: ['#0ea5e9', '#4f46e5'],
    ready: true,
  },
  {
    id: 'crucigrama',
    name: 'Crucigrama',
    description: 'Rellena la rejilla con las definiciones',
    emoji: '✏️',
    colors: ['#f59e0b', '#f97316'],
    ready: true,
  },
  {
    id: 'autodefinido',
    name: 'Autodefinido',
    description: 'Las pistas están dentro de la rejilla',
    emoji: '📰',
    colors: ['#ef4444', '#f43f5e'],
    ready: true,
  },
  {
    id: 'cifrado',
    name: 'Cifrado',
    description: 'Cada número esconde una letra',
    emoji: '🔐',
    colors: ['#0ea5e9', '#3b82f6'],
    ready: true,
    hidden: true,
  },
  {
    id: 'letras-en-juego',
    name: 'Letras en Juego',
    description: 'Forma palabras y suma puntos',
    emoji: '🔤',
    colors: ['#ec4899', '#d946ef'],
    ready: true,
    hidden: true,
  },
  {
    id: 'diferencias',
    name: 'Las Diferencias',
    description: 'Encuentra lo que ha cambiado',
    emoji: '🔍',
    colors: ['#84cc16', '#22c55e'],
    ready: true,
    hidden: true, // ahora está en la zona infantil, en versión fácil
  },
  {
    id: 'impostor',
    name: 'Impostor',
    description: 'En grupo, con un solo móvil',
    emoji: '🕵️',
    colors: ['#7c3aed', '#c026d3'],
    ready: true,
  },
  {
    id: 'seis-faros',
    name: 'Los Seis Faros',
    description: 'Preguntas por equipos con tablero',
    emoji: '⛵',
    colors: ['#0e7490', '#0b3a5b'],
    ready: true,
  },
  {
    id: 'bingo',
    name: 'Bingo',
    description: 'Canta los números de vuestros cartones',
    emoji: '🎱',
    colors: ['#dc2626', '#b45309'],
    ready: true,
  },
  {
    id: 'logica',
    name: 'Lógica',
    description: 'Próximamente',
    emoji: '🧩',
    colors: ['#64748b', '#475569'],
    ready: false,
    hidden: true,
  },
]

/** Juegos que se muestran en el menú y en el ranking. */
export const GAMES = ALL_GAMES.filter((g) => !g.hidden)

export function gameById(id: string): GameInfo | undefined {
  return GAMES.find((g) => g.id === id)
}
