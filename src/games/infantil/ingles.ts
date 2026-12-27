// Nombres en inglés de todo lo que aparece en la zona infantil.

/** Dibujos de los juegos, por emoji: singular y, si no basta con añadir una «s», plural. */
const THINGS: Record<string, [string, string?]> = {
  '🐮': ['cow'], '🐷': ['pig'], '🐑': ['sheep', 'sheep'], '🐴': ['horse'], '🐔': ['hen'], '🐥': ['chick'], '🐰': ['rabbit'],
  '🦁': ['lion'], '🐯': ['tiger'], '🐘': ['elephant'], '🦒': ['giraffe'], '🦓': ['zebra'], '🐵': ['monkey'],
  '🐠': ['fish', 'fish'], '🐙': ['octopus', 'octopuses'], '🐬': ['dolphin'], '🐳': ['whale'], '🦈': ['shark'], '🦀': ['crab'],
  '🐝': ['bee'], '🦋': ['butterfly', 'butterflies'], '🐞': ['ladybird'], '🐜': ['ant'], '🐌': ['snail'],
  '🍎': ['apple'], '🍌': ['banana'], '🍓': ['strawberry', 'strawberries'], '🍐': ['pear'], '🍉': ['watermelon'], '🍍': ['pineapple'], '🍒': ['cherry', 'cherries'],
  '🥕': ['carrot'], '🥦': ['broccoli', 'broccoli'], '🥒': ['cucumber'], '🍆': ['aubergine'], '🥬': ['lettuce'],
  '🍦': ['ice cream'], '🍩': ['doughnut'], '🍪': ['cookie'], '🍭': ['lollipop'], '🎂': ['cake'],
  '🚗': ['car'], '🚌': ['bus', 'buses'], '🚒': ['fire engine'], '🚑': ['ambulance'], '🚜': ['tractor'], '🚲': ['bicycle'],
  '✈️': ['plane'], '🚁': ['helicopter'], '🚀': ['rocket'], '🛸': ['flying saucer'],
  '👕': ['T-shirt'], '👖': ['trousers', 'trousers'], '👗': ['dress', 'dresses'], '🧦': ['socks', 'socks'], '🧣': ['scarf', 'scarves'], '🧢': ['cap'],
  '🎸': ['guitar'], '🥁': ['drum'], '🎺': ['trumpet'], '🎹': ['piano'], '🎻': ['violin'],
  '🦖': ['dinosaur'], '🦕': ['long-necked dinosaur'], '🐉': ['dragon'], '🐶': ['dog'], '🐱': ['cat'], '🐸': ['frog'],
  '🐢': ['turtle'], '🐧': ['penguin'], '🦄': ['unicorn'], '🐻': ['bear'],
}

export function englishThing(emoji: string): { one: string; many: string } {
  const [one, many = `${one}s`] = THINGS[emoji]
  return { one, many }
}

export const GROUP_LABELS: Record<string, string> = {
  granja: 'farm animals', selva: 'jungle animals', mar: 'sea animals', bichos: 'little bugs', frutas: 'fruits', verduras: 'vegetables',
  dulces: 'sweet treats', carretera: 'things that go on the road', aire: 'things that fly', ropa: 'clothes', musica: 'musical instruments',
}

export const THEME_NAMES: Record<string, string> = {
  superheroes: 'Superheroes', animales: 'Animals', fantasia: 'Dinosaurs and fantasy', vehiculos: 'Vehicles',
  comida: 'Food', naturaleza: 'Nature', fiestas: 'Christmas and parties',
}

const UNITS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
]
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty']

/** Número en palabras, de 0 a 69. */
export function englishNumber(n: number): string {
  if (n < 20) return UNITS[n]
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${UNITS[n % 10]}` : '')
}

/** Dibujos de Colorear, por identificador. */
export const DRAWING_NAMES: Record<string, string> = {
  equipo21: 'Team Twenty-One', 'capitan-cometa': 'Captain Comet', chispa: 'Spark, the thunder heroine', 'forzudo-volcan': 'Volcano Strongman',
  'acero-volador': 'Flying Steel', supergeco: 'Super Gecko, the wall climber', 'guardiana-sol': 'the Sun Guardian', 'ninja-luna': 'the Moon Ninja',
  superperro: 'the super dog', 'villano-bigoton': 'the moustache villain', supercoche: "the heroes' supercar", 'base-secreta': 'the secret base', supernina: 'the flying super girl',

  gato: 'the cat', pez: 'the fish', mariposa: 'the butterfly', tortuga: 'the turtle', perro: 'the dog', conejo: 'the rabbit', oso: 'the bear', leon: 'the lion',
  elefante: 'the elephant', cerdo: 'the pig', rana: 'the frog', buho: 'the owl', pinguino: 'the penguin', pollito: 'the chick', vaca: 'the cow',
  caracol: 'the snail', abeja: 'the bee', pulpo: 'the octopus', ballena: 'the whale', cangrejo: 'the crab',

  dinosaurio: 'the dinosaur', castillo: 'the castle', tiranosaurio: 'the tyrannosaurus', triceratops: 'the triceratops', 'dinosaurio-bebe': 'the baby dinosaur',
  dragon: 'the dragon', unicornio: 'the unicorn', robot: 'the robot', monstruo: 'the monster', extraterrestre: 'the alien', princesa: 'the princess',

  coche: 'the car', cohete: 'the rocket', barco: 'the boat', tren: 'the train', autobus: 'the bus', camion: 'the lorry', bomberos: 'the fire engine',
  avion: 'the plane', tractor: 'the tractor', helicoptero: 'the helicopter', globo: 'the hot-air balloon', submarino: 'the submarine',

  helado: 'the ice cream', tarta: 'the cake', manzana: 'the apple', fresa: 'the strawberry', pina: 'the pineapple', sandia: 'the watermelon',
  rosquilla: 'the doughnut', pizza: 'the pizza', magdalena: 'the cupcake',

  casa: 'the house', flor: 'the flower', arcoiris: 'the rainbow', seta: 'the mushroom house', cactus: 'the cactus', arbol: 'the tree', sol: 'the sun', montanas: 'the mountains',

  melchor: 'King Melchior', gaspar: 'King Caspar', baltasar: 'King Balthazar', camello: "the Three Kings' camel", 'yeti-grunon': 'the grumpy Christmas yeti',
  portal: 'the nativity scene', duende: 'the Christmas elf', trineo: 'the sleigh full of presents', campanas: 'the bells', calcetin: 'the Christmas stocking',
  galleta: 'the gingerbread man', bola: 'the Christmas bauble', 'arbol-navidad': 'the Christmas tree', 'muneco-nieve': 'the snowman', 'papa-noel': 'Father Christmas',
  reno: 'the reindeer', regalo: 'the present', calabaza: 'the pumpkin', globos: 'the balloons',
}
