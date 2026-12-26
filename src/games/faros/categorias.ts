export type CategoriaId = 'geografia' | 'espectaculos' | 'historia' | 'arte' | 'ciencia' | 'deportes'

export const CATEGORIAS: { id: CategoriaId; nombre: string; emoji: string; color: string }[] = [
  { id: 'geografia', nombre: 'Geografía', emoji: '🧭', color: '#15803d' },
  { id: 'espectaculos', nombre: 'Espectáculos', emoji: '🎬', color: '#ea580c' },
  { id: 'historia', nombre: 'Historia', emoji: '🏛️', color: '#dc2626' },
  { id: 'arte', nombre: 'Arte y Literatura', emoji: '📚', color: '#2563eb' },
  { id: 'ciencia', nombre: 'Ciencia y Naturaleza', emoji: '🔬', color: '#9333ea' },
  { id: 'deportes', nombre: 'Deportes y Ocio', emoji: '🏅', color: '#ca8a04' },
]

export const categoriaPorId = (id: CategoriaId) => CATEGORIAS.find((c) => c.id === id)!
