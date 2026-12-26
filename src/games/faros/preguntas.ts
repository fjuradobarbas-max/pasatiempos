// Banco propio de preguntas de nivel alto. Una por línea: pregunta | respuesta.
import type { CategoriaId } from './categorias'

export interface Pregunta {
  texto: string
  respuesta: string
}

const leer = (bloque: string): Pregunta[] =>
  bloque
    .trim()
    .split('\n')
    .map((linea) => {
      const [texto, respuesta] = linea.split('|').map((s) => s.trim())
      return { texto, respuesta }
    })

export const PREGUNTAS: Record<CategoriaId, Pregunta[]> = {
  geografia: leer(`
¿Cuál es la capital de Burkina Faso? | Uagadugú
¿Qué dos países de América del Sur no tienen salida al mar? | Bolivia y Paraguay
¿Qué estrecho separa las islas Norte y Sur de Nueva Zelanda? | El estrecho de Cook
¿En qué país desemboca el río Danubio formando un gran delta, compartido en parte con Ucrania? | Rumanía
¿Qué río es el principal desagüe del lago Baikal? | El Angará
¿Qué país africano está completamente rodeado por Sudáfrica? | Lesoto
¿Cuál es la capital de Kirguistán? | Biskek
¿Qué dos países del mundo están doblemente aislados del mar, rodeados solo por países sin costa? | Liechtenstein y Uzbekistán
¿A qué país pertenece la isla de Socotra? | A Yemen
¿Cuál es el segundo pico más alto de África? | El monte Kenia
¿Qué río pasa por Bagdad? | El Tigris
¿Qué lago comparten Perú y Bolivia a más de 3.800 metros de altitud, y qué estrecho une sus dos partes? | El Titicaca y el estrecho de Tiquina
¿Qué dos islas, una rusa y otra estadounidense, están a menos de 4 km en mitad del estrecho de Bering? | Las islas Diómedes (Mayor y Menor)
¿En qué provincia española está el municipio de Llívia, un enclave rodeado por Francia? | Girona
¿Qué desierto costero da nombre a un país del suroeste de África? | El desierto del Namib (Namibia)
¿Cuál es la capital de Bután? | Timbu
¿Qué mar baña las costas de Bakú, la capital de Azerbaiyán? | El mar Caspio
¿Cuál es el único país de América Central sin costa en el océano Pacífico? | Belice
¿Qué ciudad turca se extiende por dos continentes, y qué estrecho la divide? | Estambul, dividida por el Bósforo
¿En qué archipiélago está la ciudad de Longyearbyen? | En Svalbard (Noruega)
`),
  espectaculos: leer(`
¿Quién dirigió la película «El séptimo sello»? | Ingmar Bergman
¿Quién compuso la banda sonora de «La misión»? | Ennio Morricone
¿Qué película de Luis Buñuel ganó la Palma de Oro en Cannes en 1961? | Viridiana
¿Qué actriz protagonizó «Hiroshima, mon amour»? | Emmanuelle Riva
¿Quién compuso la ópera «Turandot», que dejó sin terminar? | Giacomo Puccini
¿Qué película española ganó el Óscar a la mejor película de habla no inglesa por la edición de 1982? | Volver a empezar, de José Luis Garci
¿Quién dirigió «Los siete samuráis»? | Akira Kurosawa
¿Qué trompetista publicó en 1959 el disco «Kind of Blue»? | Miles Davis
¿Qué actor interpretó a Norman Bates en «Psicosis»? | Anthony Perkins
¿Quién dirigió «Metrópolis», de 1927? | Fritz Lang
¿En qué ciudad se celebra el festival de cine que entrega el León de Oro? | En Venecia
¿Quién era el batería de Led Zeppelin? | John Bonham
¿Qué actriz ha ganado más premios Óscar de interpretación, con cuatro estatuillas? | Katharine Hepburn
¿Quién compuso la zarzuela «La verbena de la Paloma»? | Tomás Bretón
¿Qué compositor escribió la música de «Vértigo» y «Psicosis»? | Bernard Herrmann
¿Quién compuso el ballet «La consagración de la primavera»? | Ígor Stravinski
¿Qué guitarrista grabó «Entre dos aguas»? | Paco de Lucía
¿Quién dirigió «El verdugo», de 1963? | Luis García Berlanga
¿Qué actor interpretó a Vito Corleone de joven en la segunda parte de «El padrino»? | Robert De Niro
¿En qué ciudad se estrenó «El barbero de Sevilla» de Rossini? | En Roma
`),
  historia: leer(`
¿En qué año cayó Constantinopla en manos de los otomanos? | En 1453
¿Qué tratado de 1494 repartió el Nuevo Mundo entre Castilla y Portugal? | El Tratado de Tordesillas
¿Qué emperador romano dividió el gobierno del Imperio en una tetrarquía? | Diocleciano
¿Quién fue el último rey visigodo que gobernó Toledo antes de la conquista musulmana? | Don Rodrigo
¿Qué paz puso fin en 1648 a la guerra de los Treinta Años? | La Paz de Westfalia
¿Quién era presidente del Gobierno español cuando fue asesinado en 1973? | Luis Carrero Blanco
¿En qué batalla de 1212 fueron derrotados los almohades por una coalición de reinos cristianos? | En las Navas de Tolosa
¿Qué faraón impulsó el culto a Atón y fundó la ciudad de Amarna? | Akenatón (Amenofis IV)
¿Quién completó la primera vuelta al mundo tras la muerte de Magallanes? | Juan Sebastián Elcano
¿Qué tratado reconoció en 1713 la cesión de Gibraltar a Gran Bretaña? | El Tratado de Utrecht
¿Qué rey de España abdicó en 1873, antes de proclamarse la Primera República? | Amadeo I de Saboya
¿Qué general romano derrotó a Aníbal en la batalla de Zama? | Escipión el Africano
¿Con qué nombre se conoce la reapertura del Japón al poder imperial en 1868? | La Restauración Meiji
¿Quién fue la primera mujer en presidir un Gobierno en el mundo, en Ceilán en 1960? | Sirimavo Bandaranaike
¿Quién presidía el Gobierno provisional ruso derrocado por los bolcheviques en octubre de 1917? | Aleksandr Kérenski
¿Qué militar encabezó en 1820 el pronunciamiento de Las Cabezas de San Juan? | Rafael del Riego
¿Qué emperador inca fue capturado por Pizarro en Cajamarca? | Atahualpa
¿Qué almirante mandaba la flota británica en Trafalgar? | Horatio Nelson
¿Qué dinastía china cayó con la revolución de 1911? | La dinastía Qing
¿Qué rey inglés selló la Carta Magna en 1215? | Juan sin Tierra
`),
  arte: leer(`
¿Quién pintó «El jardín de las delicias»? | El Bosco
¿Quién escribió «La montaña mágica»? | Thomas Mann
¿Quién escribió «Pedro Páramo»? | Juan Rulfo
¿Qué arquitecto diseñó la cúpula de la catedral de Florencia? | Filippo Brunelleschi
¿Quién esculpió el «Éxtasis de santa Teresa»? | Gian Lorenzo Bernini
¿Quién escribió «La Regenta»? | Leopoldo Alas, «Clarín»
¿Qué pintor es el autor de «El matrimonio Arnolfini»? | Jan van Eyck
¿Quién escribió «El maestro y Margarita»? | Mijaíl Bulgákov
¿Qué escritora publicó «Middlemarch» con seudónimo masculino? | George Eliot (Mary Ann Evans)
¿Quién pintó «La balsa de la Medusa»? | Théodore Géricault
¿Qué poeta escribió «Marinero en tierra»? | Rafael Alberti
¿Quién pintó «La libertad guiando al pueblo»? | Eugène Delacroix
¿Qué escritor austriaco es autor de «El hombre sin atributos»? | Robert Musil
¿Qué escritora española ganó el primer Premio Nadal con «Nada»? | Carmen Laforet
¿Qué arquitecto proyectó la Casa de la Cascada, en Pensilvania? | Frank Lloyd Wright
¿Quién escribió la tragedia «Medea», estrenada en Atenas en el 431 a. C.? | Eurípides
¿Qué pintora barroca es autora de «Judit decapitando a Holofernes», conservada en los Uffizi? | Artemisia Gentileschi
¿A qué movimiento pictórico pertenecía Georges Seurat, que pintaba con pequeños puntos? | Al puntillismo (neoimpresionismo)
¿Qué autor creó el condado ficticio de Yoknapatawpha? | William Faulkner
¿Quién pintó «El entierro del conde de Orgaz»? | El Greco
`),
  ciencia: leer(`
¿Qué elemento químico tiene el símbolo W? | El wolframio (tungsteno)
¿Cuál es la luna más grande del sistema solar? | Ganímedes, de Júpiter
¿Cómo se llama el hueso más pequeño del cuerpo humano? | El estribo
¿Qué científica descubrió el polonio y el radio junto a su marido? | Marie Curie
¿Qué células del páncreas producen la insulina? | Las células beta (de los islotes de Langerhans)
¿Qué metal da color azul a la sangre de los pulpos? | El cobre (de la hemocianina)
¿Qué partícula predicha en 1964 se detectó en el CERN en 2012? | El bosón de Higgs
¿Qué enfermedad provoca la falta de vitamina B1 o tiamina? | El beriberi
¿Cómo se llama el orden de los mamíferos que ponen huevos? | Monotremas
¿Qué científico formuló las tres leyes del movimiento planetario, con órbitas elípticas? | Johannes Kepler
¿Qué elemento, además del mercurio, es líquido a temperatura ambiente? | El bromo
¿Cómo se llama la capa de la atmósfera en la que se encuentra la mayor parte del ozono? | La estratosfera
¿Qué orgánulo de la célula contiene enzimas digestivas y degrada los residuos? | El lisosoma
¿Qué planeta gira sobre su eje casi tumbado? | Urano
¿Qué español ganó el Nobel de Medicina en 1906 por sus estudios del sistema nervioso? | Santiago Ramón y Cajal
¿Qué unidad mide la capacidad eléctrica de un condensador? | El faradio
¿Qué gas noble es el más abundante en la atmósfera terrestre? | El argón
¿Qué médico húngaro defendió lavarse las manos para evitar la fiebre puerperal? | Ignaz Semmelweis
¿Qué matemático demostró el último teorema de Fermat en los años noventa? | Andrew Wiles
¿Qué grupo sanguíneo se considera donante universal de glóbulos rojos? | El O negativo
`),
  deportes: leer(`
¿En qué ciudad se celebraron los primeros Juegos Olímpicos de invierno, en 1924? | En Chamonix
¿Qué selección ganó el primer Mundial de fútbol, en 1930? | Uruguay
¿Cuántos puntos vale un ensayo en rugby a quince, sin contar la transformación? | Cinco
¿Qué gimnasta logró el primer 10 olímpico en Montreal 1976? | Nadia Comaneci
¿En qué deporte se disputa la Copa Ryder? | En golf
¿Qué ciclista español ganó cinco Tours de Francia seguidos? | Miguel Induráin
¿Qué atleta etíope ganó descalzo el maratón olímpico de Roma 1960? | Abebe Bikila
¿Qué ajedrecista perdió contra el ordenador Deep Blue en 1997? | Garri Kaspárov
¿Qué ciclista ganó el Tour de Francia de 1959, el primero para España? | Federico Martín Bahamontes
¿Qué saltador sorprendió en México 1968 lanzándose de espaldas al listón? | Dick Fosbury
¿Con qué selección ganó Alfredo Di Stéfano la Copa América de 1947? | Con Argentina
¿En qué deporte se llama «ippon» al punto que da la victoria inmediata? | En yudo
¿Qué tenista ganó el Grand Slam completo dos veces, en 1962 y 1969? | Rod Laver
¿Cuántos puntos vale la bola negra en el snooker? | Siete
¿Qué piloto español ganó trece títulos mundiales de motociclismo, o «doce más uno»? | Ángel Nieto
¿Qué futbolista marcó trece goles en el Mundial de 1958? | Just Fontaine
¿Qué saltador de longitud batió en 1991 el récord de Bob Beamon? | Mike Powell
¿A qué rey se le representa en la baraja francesa sin bigote? | Al rey de corazones
¿Qué atleta ganó cuatro oros en los Juegos de Berlín de 1936? | Jesse Owens
¿Qué ajedrecista cubano fue campeón del mundo entre 1921 y 1927? | José Raúl Capablanca
`),
}
