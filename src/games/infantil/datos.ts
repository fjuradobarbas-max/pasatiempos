export interface Thing {
  emoji: string
  /** Singular y plural, sin artículo. */
  one: string
  many: string
  fem: boolean
}

export interface Group {
  id: string
  /** «Los demás son…» */
  label: string
  /** Grupos del mismo mundo se parecen entre sí; se mezclan solo en el nivel 3. */
  world: string
  things: Thing[]
}

const t = (emoji: string, one: string, many: string, gender: 'm' | 'f'): Thing => ({
  emoji,
  one,
  many,
  fem: gender === 'f',
})

export const GROUPS: Group[] = [
  {
    id: 'granja',
    label: 'animales de la granja',
    world: 'animales',
    things: [
      t('🐮', 'vaca', 'vacas', 'f'),
      t('🐷', 'cerdo', 'cerdos', 'm'),
      t('🐑', 'oveja', 'ovejas', 'f'),
      t('🐴', 'caballo', 'caballos', 'm'),
      t('🐔', 'gallina', 'gallinas', 'f'),
      t('🐥', 'pollito', 'pollitos', 'm'),
      t('🐰', 'conejo', 'conejos', 'm'),
    ],
  },
  {
    id: 'selva',
    label: 'animales de la selva',
    world: 'animales',
    things: [
      t('🦁', 'león', 'leones', 'm'),
      t('🐯', 'tigre', 'tigres', 'm'),
      t('🐘', 'elefante', 'elefantes', 'm'),
      t('🦒', 'jirafa', 'jirafas', 'f'),
      t('🦓', 'cebra', 'cebras', 'f'),
      t('🐵', 'mono', 'monos', 'm'),
    ],
  },
  {
    id: 'mar',
    label: 'animales del mar',
    world: 'animales',
    things: [
      t('🐠', 'pez', 'peces', 'm'),
      t('🐙', 'pulpo', 'pulpos', 'm'),
      t('🐬', 'delfín', 'delfines', 'm'),
      t('🐳', 'ballena', 'ballenas', 'f'),
      t('🦈', 'tiburón', 'tiburones', 'm'),
      t('🦀', 'cangrejo', 'cangrejos', 'm'),
    ],
  },
  {
    id: 'bichos',
    label: 'bichitos',
    world: 'animales',
    things: [
      t('🐝', 'abeja', 'abejas', 'f'),
      t('🦋', 'mariposa', 'mariposas', 'f'),
      t('🐞', 'mariquita', 'mariquitas', 'f'),
      t('🐜', 'hormiga', 'hormigas', 'f'),
      t('🐌', 'caracol', 'caracoles', 'm'),
    ],
  },
  {
    id: 'frutas',
    label: 'frutas',
    world: 'comida',
    things: [
      t('🍎', 'manzana', 'manzanas', 'f'),
      t('🍌', 'plátano', 'plátanos', 'm'),
      t('🍓', 'fresa', 'fresas', 'f'),
      t('🍐', 'pera', 'peras', 'f'),
      t('🍉', 'sandía', 'sandías', 'f'),
      t('🍍', 'piña', 'piñas', 'f'),
      t('🍒', 'cereza', 'cerezas', 'f'),
    ],
  },
  {
    id: 'verduras',
    label: 'verduras',
    world: 'comida',
    things: [
      t('🥕', 'zanahoria', 'zanahorias', 'f'),
      t('🥦', 'brócoli', 'brócolis', 'm'),
      t('🥒', 'pepino', 'pepinos', 'm'),
      t('🍆', 'berenjena', 'berenjenas', 'f'),
      t('🥬', 'lechuga', 'lechugas', 'f'),
    ],
  },
  {
    id: 'dulces',
    label: 'dulces',
    world: 'comida',
    things: [
      t('🍦', 'helado', 'helados', 'm'),
      t('🍩', 'rosquilla', 'rosquillas', 'f'),
      t('🍪', 'galleta', 'galletas', 'f'),
      t('🍭', 'piruleta', 'piruletas', 'f'),
      t('🎂', 'tarta', 'tartas', 'f'),
    ],
  },
  {
    id: 'carretera',
    label: 'vehículos de carretera',
    world: 'vehículos',
    things: [
      t('🚗', 'coche', 'coches', 'm'),
      t('🚌', 'autobús', 'autobuses', 'm'),
      t('🚒', 'camión de bomberos', 'camiones de bomberos', 'm'),
      t('🚑', 'ambulancia', 'ambulancias', 'f'),
      t('🚜', 'tractor', 'tractores', 'm'),
      t('🚲', 'bicicleta', 'bicicletas', 'f'),
    ],
  },
  {
    id: 'aire',
    label: 'cosas que vuelan',
    world: 'vehículos',
    things: [
      t('✈️', 'avión', 'aviones', 'm'),
      t('🚁', 'helicóptero', 'helicópteros', 'm'),
      t('🚀', 'cohete', 'cohetes', 'm'),
      t('🛸', 'platillo volante', 'platillos volantes', 'm'),
    ],
  },
  {
    id: 'ropa',
    label: 'ropa',
    world: 'ropa',
    things: [
      t('👕', 'camiseta', 'camisetas', 'f'),
      t('👖', 'pantalón', 'pantalones', 'm'),
      t('👗', 'vestido', 'vestidos', 'm'),
      t('🧦', 'calcetín', 'calcetines', 'm'),
      t('🧣', 'bufanda', 'bufandas', 'f'),
      t('🧢', 'gorra', 'gorras', 'f'),
    ],
  },
  {
    id: 'musica',
    label: 'instrumentos de música',
    world: 'música',
    things: [
      t('🎸', 'guitarra', 'guitarras', 'f'),
      t('🥁', 'tambor', 'tambores', 'm'),
      t('🎺', 'trompeta', 'trompetas', 'f'),
      t('🎹', 'piano', 'pianos', 'm'),
      t('🎻', 'violín', 'violines', 'm'),
    ],
  },
]

/** Solo para Parejas y Contar: son animales, pero no encajan con claridad en los grupos de arriba. */
const EXTRA: Thing[] = [
  t('🦖', 'dinosaurio', 'dinosaurios', 'm'),
  t('🦕', 'dinosaurio de cuello largo', 'dinosaurios de cuello largo', 'm'),
  t('🐉', 'dragón', 'dragones', 'm'),
  t('🐶', 'perro', 'perros', 'm'),
  t('🐱', 'gato', 'gatos', 'm'),
  t('🐸', 'rana', 'ranas', 'f'),
  t('🐢', 'tortuga', 'tortugas', 'f'),
  t('🐧', 'pingüino', 'pingüinos', 'm'),
  t('🦄', 'unicornio', 'unicornios', 'm'),
  t('🐻', 'oso', 'osos', 'm'),
]

const ofWorld = (world: string) => GROUPS.filter((g) => g.world === world).flatMap((g) => g.things)

/** Barajas de Parejas: cada partida usa un solo tema. */
export const DECKS: Thing[][] = [
  ofWorld('animales'),
  ofWorld('comida'),
  ofWorld('vehículos'),
  EXTRA,
  [...ofWorld('ropa'), ...ofWorld('música')],
]

export const COUNTABLE: Thing[] = [...ofWorld('animales'), ...EXTRA.filter((x) => !x.one.includes(' '))]

const UNITS = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
]
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta']

/** Número en palabras, de 0 a 69. */
export function numberWord(n: number): string {
  if (n < 30) return UNITS[n]
  const unit = n % 10
  return TENS[Math.floor(n / 10)] + (unit ? ` y ${UNITS[unit]}` : '')
}

/** El número delante de un nombre: «una vaca», «veintiún cerdos», «treinta y una vacas». */
export function countWord(n: number, x: Thing): string {
  const word = numberWord(n)
  if (n % 10 !== 1 || n === 11) return word
  if (x.fem) return word.replace(/uno$/, 'una')
  return word.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un')
}

export const withArticle = (x: Thing) => `${x.fem ? 'la' : 'el'} ${x.one}`

export const quantity = (n: number, x: Thing) => `${countWord(n, x)} ${n === 1 ? x.one : x.many}`

export const PRAISE = ['¡Muy bien!', '¡Genial!', '¡Bravo!', '¡Fantástico!', '¡Lo has conseguido!', '¡Estupendo!']
