import { countWord, numberWord, withArticle as conArticulo, quantity as cantidad, type Group, type Thing } from './datos'
import type { Theme } from './dibujos'
import type { Drawing } from './dibujos/trazos'
import type { NumberRound, ReadRound } from './engine'
import { getLang, type Lang } from './idioma'
import { DRAWING_NAMES, englishNumber, englishThing, GROUP_LABELS, THEME_NAMES } from './ingles'
import { wordText, type Word } from './palabras'

/** Todo lo que se lee o se dice en la zona infantil. */
interface Texts {
  zone: string
  chooseGame: string
  games: Record<'parejas' | 'que-sobra' | 'contar' | 'sumas' | 'leer' | 'diferencias' | 'colorear', string>
  bravo: string
  partySay: string
  praise: string[]

  // Etiquetas de los botones, para lectores de pantalla
  back: string
  voiceOn: string
  voiceOff: string
  repeat: string
  levels: [string, string, string]
  help: string
  progress: (done: number, total: number) => string
  again: string
  moreGames: string

  thing: (x: Thing) => string
  theThing: (x: Thing) => string
  number: (n: number) => string

  pairsSay: string
  pairsPeek: string
  pairFound: (x: Thing) => string
  card: (i: number) => string

  oddSay: string
  oddShort: string
  oddNext: string
  oddWrong: (x: Thing) => string
  oddRight: (x: Thing, g: Group) => string
  oddHint: (g: Group) => string

  question: (r: NumberRound) => string
  countHow: string
  countTogether: string
  countWrong: (n: number) => string
  solution: (r: NumberRound) => string
  gone: (x: Thing) => string
  numberLabel: (n: number) => string

  diffSay: (n: number) => string
  diffShort: (n: number) => string
  diffMiss: string
  diffLeft: (n: number) => string
  diffAll: string
  diffHint: string

  readSay: (r: ReadRound) => string
  named: (w: Word) => string
  and: string
  readWrong: string
  pieceWrong: (piece: string) => string
  lower: string
  upper: string

  colorChoose: string
  colorSay: (d: Drawing) => string
  drawing: (d: Drawing) => string
  theme: (t: Theme) => string
  /** En el orden de PALETTE. */
  colors: string[]
  color: (name: string) => string
  undo: string
  erase: string
  finished: string
  pretty: string
}

const es: Texts = {
  zone: 'Zona infantil',
  chooseGame: '¿A qué quieres jugar? Parejas, qué sobra, contar, sumar y restar, leer, diferencias, o colorear.',
  games: {
    parejas: 'Parejas', 'que-sobra': '¿Qué sobra?', contar: 'Contar', sumas: 'Sumar y restar', leer: 'Leer', diferencias: 'Diferencias', colorear: 'Colorear',
  },
  bravo: '¡Bravo!',
  partySay: '¡Bravo! ¡Lo has conseguido! ¿Jugamos otra vez?',
  praise: ['¡Muy bien!', '¡Genial!', '¡Bravo!', '¡Fantástico!', '¡Lo has conseguido!', '¡Estupendo!'],

  back: 'Volver',
  voiceOn: 'Activar la voz',
  voiceOff: 'Silenciar',
  repeat: 'Repetir la explicación',
  levels: ['Nivel Fácil', 'Nivel Medio', 'Nivel Difícil'],
  help: 'Ayuda',
  progress: (done, total) => `${done} de ${total}`,
  again: 'Otra vez',
  moreGames: 'Más juegos',

  thing: (x) => x.one,
  theThing: conArticulo,
  number: numberWord,

  pairsSay: 'Busca las parejas. Toca dos cartas que sean iguales.',
  pairsPeek: '¡Mira bien las cartas!',
  pairFound: (x) => `¡Sí! ${conArticulo(x)}`,
  card: (i) => `Carta ${i}`,

  oddSay: '¿Qué dibujo sobra? Toca el que no es como los demás.',
  oddShort: '¿Qué dibujo sobra?',
  oddNext: '¿Y ahora? ¿Qué sobra?',
  oddWrong: (x) => `${conArticulo(x)} no sobra. ¡Prueba otra vez!`,
  oddRight: (x, g) => `Sobra ${conArticulo(x)}. Los demás son ${g.label}.`,
  oddHint: (g) => `Mira: casi todos son ${g.label}. ¿Cuál no?`,

  question: ({ thing, sum }) => {
    const many = thing.fem ? 'Cuántas' : 'Cuántos'
    if (!sum) return `¿${many} ${thing.many} hay?`
    const start = `Hay ${cantidad(sum.a, thing)}`
    // Sin el nombre detrás: «se va uno», «vienen dos más».
    const b = thing.fem ? countWord(sum.b, thing) : numberWord(sum.b)
    if (sum.op === '+') return `${start} y ${sum.b === 1 ? 'viene' : 'vienen'} ${b} más. ¿${many} hay en total?`
    return `${start} y se ${sum.b === 1 ? 'va' : 'van'} ${b}. ¿${many} quedan?`
  },
  countHow: 'Puedes tocar los dibujos para contarlos. Después toca el número.',
  countTogether: 'Vamos a contar juntos.',
  countWrong: (n) => `${numberWord(n)} no. ¡Cuéntalos otra vez!`,
  solution: ({ thing, n, sum }) =>
    sum
      ? `${numberWord(sum.a)} ${sum.op === '+' ? 'más' : 'menos'} ${numberWord(sum.b)} ${n === 1 ? 'es' : 'son'} ${numberWord(n)}.`
      : `Hay ${cantidad(n, thing)}.`,
  gone: (x) => `${x.one} que se va`,
  numberLabel: (n) => `Número ${n}`,

  diffSay: (n) => `Los dos dibujos no son iguales. Busca ${numberWord(n)} cosas distintas y tócalas.`,
  diffShort: (n) => `Busca ${numberWord(n)} cosas distintas.`,
  diffMiss: 'Ahí son iguales. ¡Sigue buscando!',
  diffLeft: (n) => (n === 1 ? 'Queda una.' : `Quedan ${numberWord(n)}.`),
  diffAll: '¡Las has encontrado todas!',
  diffHint: 'Mira dentro del círculo. ¿Qué ha cambiado?',

  readSay: (r) => {
    if (r.kind === 'formar') return '¿Qué es este dibujo? Toca las sílabas en orden para escribir su nombre.'
    return r.words.length === 1 ? 'Lee la palabra y toca su dibujo.' : 'Lee la frase y toca los dibujos que dice.'
  },
  named: (w) => `${w.fem ? 'la' : 'el'} ${wordText(w)}`,
  and: ' y ',
  readWrong: 'Aquí pone otra cosa. ¡Prueba otra vez!',
  pieceWrong: (piece) => `${piece}. Esa no va ahora. ¡Prueba otra!`,
  lower: 'Ver en minúsculas',
  upper: 'VER EN MAYÚSCULAS',

  colorChoose: '¿Qué dibujo quieres pintar?',
  colorSay: (d) => `Vamos a pintar ${d.name}. Elige un color y toca el dibujo.`,
  drawing: (d) => d.name,
  theme: (t) => t.name,
  colors: ['rojo', 'naranja', 'amarillo', 'verde claro', 'verde oscuro', 'azul claro', 'azul', 'morado', 'rosa', 'marrón', 'gris', 'blanco', 'piel clara', 'piel morena'],
  color: (name) => `Color ${name}`,
  undo: 'Deshacer',
  erase: 'Borrar todo',
  finished: 'Terminado',
  pretty: '¡Qué bonito te ha quedado!',
}

const thingEn = (x: Thing) => englishThing(x.emoji)
const quantityEn = (n: number, x: Thing) => `${englishNumber(n)} ${n === 1 ? thingEn(x).one : thingEn(x).many}`
const there = (n: number) => (n === 1 ? 'There is' : 'There are')

const en: Texts = {
  zone: 'Kids zone',
  chooseGame: 'What do you want to play? Pairs, odd one out, counting, adding and taking away, reading, spot the difference, or colouring.',
  games: {
    parejas: 'Pairs', 'que-sobra': 'Odd one out', contar: 'Counting', sumas: 'Add and take away', leer: 'Reading', diferencias: 'Differences', colorear: 'Colouring',
  },
  bravo: 'Well done!',
  partySay: 'Well done! You did it! Shall we play again?',
  praise: ['Very good!', 'Great!', 'Well done!', 'Fantastic!', 'You did it!', 'Super!'],

  back: 'Back',
  voiceOn: 'Turn the voice on',
  voiceOff: 'Mute',
  repeat: 'Say it again',
  levels: ['Easy level', 'Medium level', 'Hard level'],
  help: 'Help',
  progress: (done, total) => `${done} of ${total}`,
  again: 'Play again',
  moreGames: 'More games',

  thing: (x) => thingEn(x).one,
  theThing: (x) => `the ${thingEn(x).one}`,
  number: englishNumber,

  pairsSay: 'Find the pairs. Tap two cards that are the same.',
  pairsPeek: 'Look at the cards!',
  pairFound: (x) => `Yes! The ${thingEn(x).one}`,
  card: (i) => `Card ${i}`,

  oddSay: 'Which one is different? Tap the one that is not like the others.',
  oddShort: 'Which one is different?',
  oddNext: 'And now? Which one is different?',
  oddWrong: (x) => `No, not the ${thingEn(x).one}. Try again!`,
  oddRight: (x, g) => `It's the ${thingEn(x).one}! The others are ${GROUP_LABELS[g.id]}.`,
  oddHint: (g) => `Look: most of them are ${GROUP_LABELS[g.id]}. Which one is not?`,

  question: ({ thing, sum }) => {
    if (!sum) return `How many ${thingEn(thing).many} are there?`
    const start = `${there(sum.a)} ${quantityEn(sum.a, thing)}`
    if (sum.op === '+') return `${start}, and ${englishNumber(sum.b)} more ${sum.b === 1 ? 'comes' : 'come'}. How many are there now?`
    return `${start}, and ${englishNumber(sum.b)} ${sum.b === 1 ? 'goes' : 'go'} away. How many are left?`
  },
  countHow: 'You can tap the pictures to count them. Then tap the number.',
  countTogether: "Let's count together.",
  countWrong: (n) => `Not ${englishNumber(n)}. Count them again!`,
  solution: ({ thing, n, sum }) =>
    sum
      ? `${englishNumber(sum.a)} ${sum.op === '+' ? 'plus' : 'minus'} ${englishNumber(sum.b)} is ${englishNumber(n)}.`
      : `${there(n)} ${quantityEn(n, thing)}.`,
  gone: (x) => `${thingEn(x).one} going away`,
  numberLabel: (n) => `Number ${n}`,

  diffSay: (n) => `The two pictures are not the same. Find ${englishNumber(n)} differences and tap them.`,
  diffShort: (n) => `Find ${englishNumber(n)} differences.`,
  diffMiss: 'They are the same there. Keep looking!',
  diffLeft: (n) => `${englishNumber(n)} more to find.`,
  diffAll: 'You found them all!',
  diffHint: 'Look inside the circle. What is different?',

  readSay: (r) => {
    if (r.kind === 'formar') return 'What is this? Tap the letters in order to spell the word.'
    return r.words.length === 1 ? 'Read the word and tap its picture.' : 'Read the words and tap the right pictures.'
  },
  named: (w) => `the ${wordText(w)}`,
  and: ' and ',
  readWrong: 'That is something else. Try again!',
  pieceWrong: (piece) => `${piece}. Not that one yet. Try another!`,
  lower: 'Show small letters',
  upper: 'SHOW CAPITAL LETTERS',

  colorChoose: 'Which picture do you want to colour?',
  colorSay: (d) => `Let's colour ${DRAWING_NAMES[d.id]}. Choose a colour and tap the picture.`,
  drawing: (d) => DRAWING_NAMES[d.id],
  theme: (t) => THEME_NAMES[t.id],
  colors: ['red', 'orange', 'yellow', 'light green', 'dark green', 'light blue', 'blue', 'purple', 'pink', 'brown', 'grey', 'white', 'light skin', 'brown skin'],
  color: (name) => `Colour ${name}`,
  undo: 'Undo',
  erase: 'Rub everything out',
  finished: 'Finished',
  pretty: 'What a beautiful picture!',
}

export const TEXTS: Record<Lang, Texts> = { es, en }

/** Textos en el idioma elegido. El idioma solo cambia en la portada de la zona. */
export const txt = (): Texts => TEXTS[getLang()]
