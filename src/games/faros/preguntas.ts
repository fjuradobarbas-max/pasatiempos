// Banco propio de preguntas de nivel alto. Una por línea:
// pregunta | respuesta (aclaración) | tres opciones falsas, para cuando se gasta una pista.
import type { CategoriaId } from './categorias'

export interface Pregunta {
  texto: string
  respuesta: string
  /** Tres respuestas creíbles pero falsas. */
  falsas: string[]
}

const leer = (bloque: string): Pregunta[] =>
  bloque
    .trim()
    .split('\n')
    .map((linea) => {
      const [texto, respuesta, ...falsas] = linea.split('|').map((s) => s.trim())
      return { texto, respuesta, falsas }
    })

export const PREGUNTAS: Record<CategoriaId, Pregunta[]> = {
  geografia: leer(`
¿Cuál es la capital de Burkina Faso? | Uagadugú | Bamako | Niamey | Lomé
¿Qué dos países de América del Sur no tienen salida al mar? | Bolivia y Paraguay | Bolivia y Uruguay | Paraguay y Ecuador | Paraguay y Surinam
¿Qué estrecho separa las islas Norte y Sur de Nueva Zelanda? | El estrecho de Cook | El estrecho de Bass | El estrecho de Torres | El estrecho de Foveaux
¿En qué país desemboca el río Danubio formando un gran delta, compartido en parte con Ucrania? | Rumanía | Bulgaria | Moldavia | Serbia
¿Qué río es el principal desagüe del lago Baikal? | El Angará | El Lena | El Selengá | El Amur
¿Qué país africano está completamente rodeado por Sudáfrica? | Lesoto | Esuatini | Botsuana | Malaui
¿Cuál es la capital de Kirguistán? | Biskek | Astaná | Dusambé | Asjabad
¿Qué dos países del mundo están doblemente aislados del mar, rodeados solo por países sin costa? | Liechtenstein y Uzbekistán | Suiza y Kirguistán | Andorra y Tayikistán | San Marino y Turkmenistán
¿A qué país pertenece la isla de Socotra? | A Yemen | A Omán | A Somalia | A Eritrea
¿Cuál es el segundo pico más alto de África? | El monte Kenia | El monte Meru | El Ras Dashen | El monte Stanley
¿Qué río pasa por Bagdad? | El Tigris | El Éufrates | El Karun | El Jordán
¿Qué lago comparten Perú y Bolivia a más de 3.800 metros de altitud, y qué estrecho une sus dos partes? | El Titicaca y el estrecho de Tiquina | El Poopó y el estrecho de Desaguadero | El Titicaca y el estrecho de Copacabana | El Junín y el estrecho de Tiquina
¿Qué dos islas, una rusa y otra estadounidense, están a menos de 4 km en mitad del estrecho de Bering? | Las islas Diómedes (Mayor y Menor) | Las islas Pribilof | Las islas Aleutianas | Las islas del Comandante
¿En qué provincia española está el municipio de Llívia, un enclave rodeado por Francia? | Girona | Lleida | Huesca | Barcelona
¿Qué desierto costero da nombre a un país del suroeste de África? | El desierto del Namib (Namibia) | El desierto del Kalahari | El desierto del Karoo | El desierto de Danakil
¿Cuál es la capital de Bután? | Timbu | Katmandú | Paro | Gangtok
¿Qué mar baña las costas de Bakú, la capital de Azerbaiyán? | El mar Caspio | El mar Negro | El mar de Azov | El mar de Aral
¿Cuál es el único país de América Central sin costa en el océano Pacífico? | Belice | Honduras | Nicaragua | Costa Rica
¿Qué ciudad turca se extiende por dos continentes, y qué estrecho la divide? | Estambul, dividida por el Bósforo | Estambul, dividida por los Dardanelos | Çanakkale, dividida por el Bósforo | Esmirna, dividida por los Dardanelos
¿En qué archipiélago está la ciudad de Longyearbyen? | En Svalbard (Noruega) | En las islas Feroe | En las Lofoten | En la Tierra de Francisco José
`),
  espectaculos: leer(`
¿Quién dirigió la película «El séptimo sello»? | Ingmar Bergman | Carl Theodor Dreyer | Andréi Tarkovski | Victor Sjöström
¿Quién compuso la banda sonora de «La misión»? | Ennio Morricone | Nino Rota | John Barry | Maurice Jarre
¿Qué película de Luis Buñuel ganó la Palma de Oro en Cannes en 1961? | Viridiana | Nazarín | Tristana | El ángel exterminador
¿Qué actriz protagonizó «Hiroshima, mon amour»? | Emmanuelle Riva | Jeanne Moreau | Anna Karina | Delphine Seyrig
¿Quién compuso la ópera «Turandot», que dejó sin terminar? | Giacomo Puccini | Giuseppe Verdi | Pietro Mascagni | Ruggero Leoncavallo
¿Qué película española ganó el Óscar a la mejor película de habla no inglesa por la edición de 1982? | Volver a empezar (José Luis Garci) | Belle Époque | Los santos inocentes | Mamá cumple cien años
¿Quién dirigió «Los siete samuráis»? | Akira Kurosawa | Yasujiro Ozu | Kenji Mizoguchi | Masaki Kobayashi
¿Qué trompetista publicó en 1959 el disco «Kind of Blue»? | Miles Davis | Chet Baker | Dizzy Gillespie | Clifford Brown
¿Qué actor interpretó a Norman Bates en «Psicosis»? | Anthony Perkins | Montgomery Clift | Farley Granger | Martin Balsam
¿Quién dirigió «Metrópolis», de 1927? | Fritz Lang | F. W. Murnau | Robert Wiene | G. W. Pabst
¿En qué ciudad se celebra el festival de cine que entrega el León de Oro? | En Venecia | En Cannes | En Berlín | En Locarno
¿Quién era el batería de Led Zeppelin? | John Bonham | Keith Moon | Ian Paice | Ginger Baker
¿Qué actriz ha ganado más premios Óscar de interpretación, con cuatro estatuillas? | Katharine Hepburn | Meryl Streep | Ingrid Bergman | Bette Davis
¿Quién compuso la zarzuela «La verbena de la Paloma»? | Tomás Bretón | Ruperto Chapí | Federico Chueca | Francisco Asenjo Barbieri
¿Qué compositor escribió la música de «Vértigo» y «Psicosis»? | Bernard Herrmann | Max Steiner | Miklós Rózsa | Franz Waxman
¿Quién compuso el ballet «La consagración de la primavera»? | Ígor Stravinski | Serguéi Prokófiev | Maurice Ravel | Claude Debussy
¿Qué guitarrista grabó «Entre dos aguas»? | Paco de Lucía | Tomatito | Manolo Sanlúcar | Sabicas
¿Quién dirigió «El verdugo», de 1963? | Luis García Berlanga | Juan Antonio Bardem | Fernando Fernán Gómez | Marco Ferreri
¿Qué actor interpretó a Vito Corleone de joven en la segunda parte de «El padrino»? | Robert De Niro | Al Pacino | John Cazale | Harvey Keitel
¿En qué ciudad se estrenó «El barbero de Sevilla» de Rossini? | En Roma | En Milán | En Venecia | En Nápoles
`),
  historia: leer(`
¿En qué año cayó Constantinopla en manos de los otomanos? | En 1453 | En 1204 | En 1492 | En 1517
¿Qué tratado de 1494 repartió el Nuevo Mundo entre Castilla y Portugal? | El Tratado de Tordesillas | El Tratado de Alcáçovas | El Tratado de Zaragoza | El Tratado de Cateau-Cambrésis
¿Qué emperador romano dividió el gobierno del Imperio en una tetrarquía? | Diocleciano | Constantino | Aureliano | Marco Aurelio
¿Quién fue el último rey visigodo que gobernó Toledo antes de la conquista musulmana? | Don Rodrigo | Don Pelayo | Witiza | Recesvinto
¿Qué paz puso fin en 1648 a la guerra de los Treinta Años? | La Paz de Westfalia | La Paz de Augsburgo | La Paz de los Pirineos | La Paz de Nimega
¿Quién era presidente del Gobierno español cuando fue asesinado en 1973? | Luis Carrero Blanco | Carlos Arias Navarro | Torcuato Fernández-Miranda | Agustín Muñoz Grandes
¿En qué batalla de 1212 fueron derrotados los almohades por una coalición de reinos cristianos? | En las Navas de Tolosa | En Alarcos | En Sagrajas | En el Salado
¿Qué faraón impulsó el culto a Atón y fundó la ciudad de Amarna? | Akenatón (Amenofis IV) | Tutmosis III | Ramsés II | Seti I
¿Quién completó la primera vuelta al mundo tras la muerte de Magallanes? | Juan Sebastián Elcano | Antonio Pigafetta | Andrés de Urdaneta | Duarte Barbosa
¿Qué tratado reconoció en 1713 la cesión de Gibraltar a Gran Bretaña? | El Tratado de Utrecht | El Tratado de Aquisgrán | El Tratado de París | El Tratado de Rijswijk
¿Qué rey de España abdicó en 1873, antes de proclamarse la Primera República? | Amadeo I de Saboya | Alfonso XII | Fernando VII | José I Bonaparte
¿Qué general romano derrotó a Aníbal en la batalla de Zama? | Escipión el Africano | Quinto Fabio Máximo | Cayo Mario | Claudio Marcelo
¿Con qué nombre se conoce la reapertura del Japón al poder imperial en 1868? | La Restauración Meiji | La Restauración Taisho | La Restauración Tokugawa | La Restauración Showa
¿Quién fue la primera mujer en presidir un Gobierno en el mundo, en Ceilán en 1960? | Sirimavo Bandaranaike | Indira Gandhi | Golda Meir | Benazir Bhutto
¿Quién presidía el Gobierno provisional ruso derrocado por los bolcheviques en octubre de 1917? | Aleksandr Kérenski | Gueorgui Lvov | Piotr Stolypin | Lavr Kornílov
¿Qué militar encabezó en 1820 el pronunciamiento de Las Cabezas de San Juan? | Rafael del Riego | Juan Martín Díez | José María Torrijos | Francisco Espoz y Mina
¿Qué emperador inca fue capturado por Pizarro en Cajamarca? | Atahualpa | Huáscar | Manco Cápac | Túpac Amaru
¿Qué almirante mandaba la flota británica en Trafalgar? | Horatio Nelson | John Jervis | George Rodney | Edward Hawke
¿Qué dinastía china cayó con la revolución de 1911? | La dinastía Qing | La dinastía Ming | La dinastía Song | La dinastía Yuan
¿Qué rey inglés selló la Carta Magna en 1215? | Juan sin Tierra | Ricardo Corazón de León | Enrique II | Eduardo I
`),
  arte: leer(`
¿Quién pintó «El jardín de las delicias»? | El Bosco | Pieter Brueghel el Viejo | Joachim Patinir | Rogier van der Weyden
¿Quién escribió «La montaña mágica»? | Thomas Mann | Hermann Hesse | Günter Grass | Stefan Zweig
¿Quién escribió «Pedro Páramo»? | Juan Rulfo | Carlos Fuentes | Juan José Arreola | Octavio Paz
¿Qué arquitecto diseñó la cúpula de la catedral de Florencia? | Filippo Brunelleschi | Leon Battista Alberti | Donato Bramante | Michelozzo
¿Quién esculpió el «Éxtasis de santa Teresa»? | Gian Lorenzo Bernini | Alessandro Algardi | Francesco Borromini | Antonio Canova
¿Quién escribió «La Regenta»? | Leopoldo Alas (Clarín) | Benito Pérez Galdós | Juan Valera | Emilia Pardo Bazán
¿Qué pintor es el autor de «El matrimonio Arnolfini»? | Jan van Eyck | Hans Memling | Robert Campin | Petrus Christus
¿Quién escribió «El maestro y Margarita»? | Mijaíl Bulgákov | Borís Pasternak | Vladímir Nabokov | Iván Bunin
¿Qué escritora publicó «Middlemarch» con seudónimo masculino? | George Eliot (Mary Ann Evans) | Charlotte Brontë | Elizabeth Gaskell | Jane Austen
¿Quién pintó «La balsa de la Medusa»? | Théodore Géricault | Jacques-Louis David | Jean-Auguste-Dominique Ingres | Antoine-Jean Gros
¿Qué poeta escribió «Marinero en tierra»? | Rafael Alberti | Pedro Salinas | Gerardo Diego | Luis Cernuda
¿Quién pintó «La libertad guiando al pueblo»? | Eugène Delacroix | Gustave Courbet | Jacques-Louis David | Honoré Daumier
¿Qué escritor austriaco es autor de «El hombre sin atributos»? | Robert Musil | Joseph Roth | Hermann Broch | Arthur Schnitzler
¿Qué escritora española ganó el primer Premio Nadal con «Nada»? | Carmen Laforet | Ana María Matute | Carmen Martín Gaite | Dolores Medio
¿Qué arquitecto proyectó la Casa de la Cascada, en Pensilvania? | Frank Lloyd Wright | Louis Sullivan | Ludwig Mies van der Rohe | Richard Neutra
¿Quién escribió la tragedia «Medea», estrenada en Atenas en el 431 a. C.? | Eurípides | Sófocles | Esquilo | Aristófanes
¿Qué pintora barroca es autora de «Judit decapitando a Holofernes», conservada en los Uffizi? | Artemisia Gentileschi | Sofonisba Anguissola | Lavinia Fontana | Elisabetta Sirani
¿A qué movimiento pictórico pertenecía Georges Seurat, que pintaba con pequeños puntos? | Al puntillismo (neoimpresionismo) | Al fauvismo | Al simbolismo | Al cubismo
¿Qué autor creó el condado ficticio de Yoknapatawpha? | William Faulkner | John Steinbeck | Eudora Welty | Flannery O'Connor
¿Quién pintó «El entierro del conde de Orgaz»? | El Greco | Luis de Morales | Juan de Juanes | Francisco Pacheco
`),
  ciencia: leer(`
¿Qué elemento químico tiene el símbolo W? | El wolframio (tungsteno) | El vanadio | El titanio | El molibdeno
¿Cuál es la luna más grande del sistema solar? | Ganímedes (de Júpiter) | Titán | Calisto | Tritón
¿Cómo se llama el hueso más pequeño del cuerpo humano? | El estribo | El yunque | El martillo | El hioides
¿Qué científica descubrió el polonio y el radio junto a su marido? | Marie Curie | Lise Meitner | Irène Joliot-Curie | Rosalind Franklin
¿Qué células del páncreas producen la insulina? | Las células beta (de los islotes de Langerhans) | Las células alfa | Las células delta | Las células acinares
¿Qué metal da color azul a la sangre de los pulpos? | El cobre (de la hemocianina) | El hierro | El magnesio | El cobalto
¿Qué partícula predicha en 1964 se detectó en el CERN en 2012? | El bosón de Higgs | El quark cima | El bosón Z | El neutrino tau
¿Qué enfermedad provoca la falta de vitamina B1 o tiamina? | El beriberi | La pelagra | El escorbuto | El raquitismo
¿Cómo se llama el orden de los mamíferos que ponen huevos? | Monotremas | Marsupiales | Xenartros | Insectívoros
¿Qué científico formuló las tres leyes del movimiento planetario, con órbitas elípticas? | Johannes Kepler | Tycho Brahe | Nicolás Copérnico | Galileo Galilei
¿Qué elemento, además del mercurio, es líquido a temperatura ambiente? | El bromo | El galio | El yodo | El cesio
¿Cómo se llama la capa de la atmósfera en la que se encuentra la mayor parte del ozono? | La estratosfera | La troposfera | La mesosfera | La termosfera
¿Qué orgánulo de la célula contiene enzimas digestivas y degrada los residuos? | El lisosoma | El ribosoma | El aparato de Golgi | El centriolo
¿Qué planeta gira sobre su eje casi tumbado? | Urano | Neptuno | Saturno | Venus
¿Qué español ganó el Nobel de Medicina en 1906 por sus estudios del sistema nervioso? | Santiago Ramón y Cajal | Severo Ochoa | Pío del Río Hortega | Gregorio Marañón
¿Qué unidad mide la capacidad eléctrica de un condensador? | El faradio | El henrio | El siemens | El weber
¿Qué gas noble es el más abundante en la atmósfera terrestre? | El argón | El neón | El helio | El kriptón
¿Qué médico húngaro defendió lavarse las manos para evitar la fiebre puerperal? | Ignaz Semmelweis | Joseph Lister | Robert Koch | Rudolf Virchow
¿Qué matemático demostró el último teorema de Fermat en los años noventa? | Andrew Wiles | Grigori Perelman | Terence Tao | Gerd Faltings
¿Qué grupo sanguíneo se considera donante universal de glóbulos rojos? | El O negativo | El AB positivo | El A negativo | El O positivo
`),
  deportes: leer(`
¿En qué ciudad se celebraron los primeros Juegos Olímpicos de invierno, en 1924? | En Chamonix | En Sankt Moritz | En Innsbruck | En Garmisch-Partenkirchen
¿Qué selección ganó el primer Mundial de fútbol, en 1930? | Uruguay | Argentina | Brasil | Italia
¿Cuántos puntos vale un ensayo en rugby a quince, sin contar la transformación? | Cinco | Tres | Cuatro | Seis
¿Qué gimnasta logró el primer 10 olímpico en Montreal 1976? | Nadia Comaneci | Olga Kórbut | Nellie Kim | Liudmila Turíshcheva
¿En qué deporte se disputa la Copa Ryder? | En golf | En tenis | En vela | En polo
¿Qué ciclista español ganó cinco Tours de Francia seguidos? | Miguel Induráin | Pedro Delgado | Alberto Contador | Luis Ocaña
¿Qué atleta etíope ganó descalzo el maratón olímpico de Roma 1960? | Abebe Bikila | Mamo Wolde | Haile Gebrselassie | Miruts Yifter
¿Qué ajedrecista perdió contra el ordenador Deep Blue en 1997? | Garri Kaspárov | Anatoli Kárpov | Vladímir Krámnik | Viswanathan Anand
¿Qué ciclista ganó el Tour de Francia de 1959, el primero para España? | Federico Martín Bahamontes | Luis Ocaña | Julio Jiménez | Jesús Loroño
¿Qué saltador sorprendió en México 1968 lanzándose de espaldas al listón? | Dick Fosbury | Valeri Brúmel | Javier Sotomayor | Dwight Stones
¿Con qué selección ganó Alfredo Di Stéfano la Copa América de 1947? | Con Argentina | Con Colombia | Con España | Con Uruguay
¿En qué deporte se llama «ippon» al punto que da la victoria inmediata? | En yudo | En kárate | En taekwondo | En sumo
¿Qué tenista ganó el Grand Slam completo dos veces, en 1962 y 1969? | Rod Laver | Ken Rosewall | Roy Emerson | John Newcombe
¿Cuántos puntos vale la bola negra en el snooker? | Siete | Cinco | Seis | Ocho
¿Qué piloto español ganó trece títulos mundiales de motociclismo, o «doce más uno»? | Ángel Nieto | Sito Pons | Jorge Martínez Aspar | Ricardo Tormo
¿Qué futbolista marcó trece goles en el Mundial de 1958? | Just Fontaine | Sándor Kocsis | Gerd Müller | Eusébio
¿Qué saltador de longitud batió en 1991 el récord de Bob Beamon? | Mike Powell | Carl Lewis | Iván Pedroso | Larry Myricks
¿A qué rey se le representa en la baraja francesa sin bigote? | Al rey de corazones | Al rey de picas | Al rey de tréboles | Al rey de diamantes
¿Qué atleta ganó cuatro oros en los Juegos de Berlín de 1936? | Jesse Owens | Ralph Metcalfe | Eddie Tolan | Harrison Dillard
¿Qué ajedrecista cubano fue campeón del mundo entre 1921 y 1927? | José Raúl Capablanca | Emanuel Lasker | Alexander Alekhine | Max Euwe
`),
}
