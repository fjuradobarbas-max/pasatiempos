// Banco propio de preguntas de nivel alto. Una por línea:
// pregunta | respuesta (aclaración) | tres opciones falsas, para cuando se gasta una pista.
// Nivel: lo que sabe un adulto culto; ni preguntas de colegio ni datos de especialista.
import { CATEGORIAS, type CategoriaId } from './categorias'
import { FACILES } from './preguntasFaciles'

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

const DIFICILES: Record<CategoriaId, Pregunta[]> = {
  geografia: leer(`
¿Cuál es la capital de Australia? | Canberra | Sídney | Melbourne | Perth
¿Cuál es la capital de Turquía? | Ankara | Estambul | Esmirna | Bursa
¿Cuál es la capital de Marruecos? | Rabat | Casablanca | Marrakech | Fez
¿Qué dos países de América del Sur no tienen salida al mar? | Bolivia y Paraguay | Bolivia y Uruguay | Paraguay y Ecuador | Paraguay y Surinam
¿Qué país africano está completamente rodeado por Sudáfrica? | Lesoto | Esuatini | Botsuana | Malaui
¿Qué río pasa por Bagdad? | El Tigris | El Éufrates | El Karun | El Jordán
¿Qué río pasa por Viena, Bratislava, Budapest y Belgrado? | El Danubio | El Rin | El Elba | El Vístula
¿En qué provincia española está el municipio de Llívia, un enclave rodeado por Francia? | Girona | Lleida | Huesca | Barcelona
¿Qué mar baña las costas de Bakú, la capital de Azerbaiyán? | El mar Caspio | El mar Negro | El mar de Azov | El mar de Aral
¿Qué estrecho divide la ciudad de Estambul? | El Bósforo | Los Dardanelos | El estrecho de Kerch | El estrecho de Mesina
¿Cuál es el lago más profundo del mundo? | El lago Baikal | El lago Tanganica | El lago Superior | El lago Victoria
¿Qué desierto ocupa buena parte del norte de Chile? | El desierto de Atacama | El desierto de la Patagonia | El desierto de Sechura | El desierto de Sonora
¿Cuál es la montaña más alta de América? | El Aconcagua | El Chimborazo | El Denali | El Huascarán
¿Cuál es la montaña más alta de la península ibérica? | El Mulhacén | El Aneto | El Teide | El Almanzor
¿Qué estrecho separa Alaska de Rusia? | El estrecho de Bering | El estrecho de Magallanes | El estrecho de Hudson | El estrecho de Davis
¿Qué canal une el mar Mediterráneo con el mar Rojo? | El canal de Suez | El canal de Corinto | El canal de Kiel | El canal de Otranto
¿Cuál es la capital de Nueva Zelanda? | Wellington | Auckland | Christchurch | Hamilton
¿Cuál es la capital de Kenia? | Nairobi | Mombasa | Kampala | Dodoma
¿En qué país está el monte Kilimanjaro? | En Tanzania | En Kenia | En Uganda | En Etiopía
¿En qué país están las ruinas de Petra? | En Jordania | En Siria | En Líbano | En Egipto
¿En qué país está el conjunto de templos de Angkor? | En Camboya | En Tailandia | En Vietnam | En Laos
¿Cuál es la isla más grande del Mediterráneo? | Sicilia | Cerdeña | Chipre | Creta
¿Cuál es la isla más grande del mundo? | Groenlandia | Nueva Guinea | Borneo | Madagascar
¿A qué país pertenece Groenlandia? | A Dinamarca | A Noruega | A Canadá | A Islandia
¿Cuál es el país más extenso de África? | Argelia | Sudán | Libia | República Democrática del Congo
¿Cuál es el país más pequeño del mundo después del Vaticano? | Mónaco | San Marino | Liechtenstein | Malta
¿Con qué dos países limita Andorra? | España y Francia | Francia e Italia | España y Portugal | Francia y Suiza
¿Qué río forma las cataratas Victoria? | El Zambeze | El Congo | El Níger | El Limpopo
¿Entre qué dos países están las cataratas de Iguazú? | Argentina y Brasil | Paraguay y Bolivia | Uruguay y Brasil | Argentina y Chile
¿En qué ciudad desemboca el Guadalquivir al océano? | En Sanlúcar de Barrameda | En Huelva | En Cádiz | En Ayamonte
¿En qué provincia nace el río Tajo? | En Teruel | En Guadalajara | En Cuenca | En Soria
¿Qué río pasa por Zaragoza? | El Ebro | El Duero | El Júcar | El Segre
¿Qué río pasa por Valladolid antes de unirse al Duero? | El Pisuerga | El Tormes | El Esla | El Arlanza
¿Cuál es la capital de Polonia? | Varsovia | Cracovia | Gdansk | Lodz
¿Cuál es la capital de Croacia? | Zagreb | Split | Liubliana | Sarajevo
¿Cuál es la capital de Letonia? | Riga | Tallin | Vilna | Minsk
¿Cuál es la capital de Vietnam? | Hanói | Ciudad Ho Chi Minh | Da Nang | Vientián
¿Cuál es la capital de Etiopía? | Adís Abeba | Asmara | Jartum | Mogadiscio
¿Cuál es la capital de Honduras? | Tegucigalpa | Managua | San Salvador | San Pedro Sula
¿Cuál es la capital de Pakistán? | Islamabad | Karachi | Lahore | Daca
¿Qué cordillera separa tradicionalmente Europa de Asia en Rusia? | Los Urales | Los Cárpatos | El Altái | Los Alpes Escandinavos
¿En qué cordillera está el monte Toubkal? | En el Atlas | En el Himalaya | En los Andes | En los Cárpatos
¿Qué país tiene por capital Reikiavik? | Islandia | Noruega | Finlandia | Estonia
¿Con qué nombre se conocía antes a Sri Lanka? | Ceilán | Birmania | Siam | Formosa
¿Con qué nombre se conocía antes a Tailandia? | Siam | Ceilán | Birmania | Persia
¿Qué archipiélago ecuatoriano visitó Darwin a bordo del Beagle? | Las islas Galápagos | Las islas Malvinas | Las islas Juan Fernández | Las islas Chiloé
¿A qué país pertenece la isla de Pascua? | A Chile | A Perú | A Ecuador | A Francia
¿En qué océano está Madagascar? | En el Índico | En el Atlántico | En el Pacífico | En el Antártico
¿Qué ciudad italiana está a los pies del Vesubio? | Nápoles | Palermo | Catania | Bari
¿Cuál es el único país de América Central sin costa en el océano Pacífico? | Belice | Honduras | Nicaragua | Costa Rica
`),
  espectaculos: leer(`
¿Quién dirigió «Los siete samuráis»? | Akira Kurosawa | Yasujiro Ozu | Kenji Mizoguchi | Masaki Kobayashi
¿Quién compuso la banda sonora de «La misión»? | Ennio Morricone | Nino Rota | John Barry | Maurice Jarre
¿Qué película de Luis Buñuel ganó la Palma de Oro en Cannes en 1961? | Viridiana | Nazarín | Tristana | El ángel exterminador
¿Quién compuso la ópera «Turandot»? | Giacomo Puccini | Giuseppe Verdi | Pietro Mascagni | Ruggero Leoncavallo
¿Quién compuso las óperas «Aida» y «Nabucco»? | Giuseppe Verdi | Gioachino Rossini | Giacomo Puccini | Gaetano Donizetti
¿Quién compuso la ópera «Carmen»? | Georges Bizet | Jules Massenet | Charles Gounod | Jacques Offenbach
¿Qué actor interpretó a Norman Bates en «Psicosis»? | Anthony Perkins | Montgomery Clift | Farley Granger | Martin Balsam
¿Quién dirigió «Metrópolis», de 1927? | Fritz Lang | F. W. Murnau | Robert Wiene | G. W. Pabst
¿En qué ciudad se celebra el festival de cine que entrega el León de Oro? | En Venecia | En Cannes | En Berlín | En Locarno
¿Qué animal da nombre al máximo premio del festival de cine de Berlín? | El oso | El león | El leopardo | El águila
¿Qué galardón se entrega en el festival de cine de San Sebastián? | La Concha de Oro | La Palma de Oro | La Espiga de Oro | El Goya de Oro
¿Quién compuso el ballet «La consagración de la primavera»? | Ígor Stravinski | Serguéi Prokófiev | Maurice Ravel | Claude Debussy
¿Quién compuso el ballet «El lago de los cisnes»? | Piotr Ilich Chaikovski | Serguéi Prokófiev | Nikolái Rimski-Kórsakov | Aleksandr Borodín
¿Quién compuso el «Bolero» estrenado en París en 1928? | Maurice Ravel | Claude Debussy | Erik Satie | Camille Saint-Saëns
¿Quién compuso «El amor brujo»? | Manuel de Falla | Isaac Albéniz | Enrique Granados | Joaquín Turina
¿Quién compuso el «Concierto de Aranjuez»? | Joaquín Rodrigo | Manuel de Falla | Federico Moreno Torroba | Andrés Segovia
¿Qué guitarrista grabó «Entre dos aguas»? | Paco de Lucía | Tomatito | Manolo Sanlúcar | Sabicas
¿Quién dirigió «El verdugo» y «Bienvenido, míster Marshall»? | Luis García Berlanga | Juan Antonio Bardem | Fernando Fernán Gómez | Carlos Saura
¿Quién dirigió «Los santos inocentes»? | Mario Camus | Carlos Saura | Víctor Erice | Pilar Miró
¿Qué película de Pedro Almodóvar ganó el Óscar a la mejor película de habla no inglesa? | Todo sobre mi madre | Volver | Hable con ella | Mujeres al borde de un ataque de nervios
¿Qué película de Alejandro Amenábar protagonizó Javier Bardem en el papel de Ramón Sampedro? | Mar adentro | Tesis | Abre los ojos | Ágora
¿Qué película de Fernando Trueba ganó el Óscar en 1994? | Belle Époque | La niña de tus ojos | El sueño del mono loco | El año de las luces
¿Qué actor interpretó a Vito Corleone de joven en la segunda parte de «El padrino»? | Robert De Niro | Al Pacino | John Cazale | Harvey Keitel
¿Quién dirigió «El padrino»? | Francis Ford Coppola | Martin Scorsese | Brian De Palma | Sergio Leone
¿Quién dirigió «Taxi Driver» y «Toro salvaje»? | Martin Scorsese | Sidney Lumet | Brian De Palma | William Friedkin
¿Quién dirigió «2001: Una odisea del espacio»? | Stanley Kubrick | Ridley Scott | Steven Spielberg | George Lucas
¿Quién dirigió «Blade Runner»? | Ridley Scott | James Cameron | Stanley Kubrick | Paul Verhoeven
¿Quién dirigió y protagonizó «Ciudadano Kane»? | Orson Welles | John Huston | Charles Chaplin | Laurence Olivier
¿Quién dirigió «La dolce vita»? | Federico Fellini | Vittorio De Sica | Luchino Visconti | Michelangelo Antonioni
¿Quién dirigió «Ladrón de bicicletas»? | Vittorio De Sica | Roberto Rossellini | Federico Fellini | Luchino Visconti
¿Quién dirigió «La ventana indiscreta»? | Alfred Hitchcock | Billy Wilder | Otto Preminger | Orson Welles
¿Quién dirigió «Con faldas y a lo loco»? | Billy Wilder | Howard Hawks | Frank Capra | Blake Edwards
¿Quién dirigió «Qué bello es vivir»? | Frank Capra | George Cukor | John Ford | William Wyler
¿En qué ciudad transcurre la acción de «El tercer hombre»? | En Viena | En Berlín | En Praga | En Budapest
¿Qué actriz interpretó a Ilsa en «Casablanca»? | Ingrid Bergman | Lauren Bacall | Greta Garbo | Rita Hayworth
¿Qué actriz interpretó a Escarlata O'Hara en «Lo que el viento se llevó»? | Vivien Leigh | Olivia de Havilland | Bette Davis | Joan Fontaine
¿Qué actriz protagonizó «Desayuno con diamantes»? | Audrey Hepburn | Grace Kelly | Natalie Wood | Shirley MacLaine
¿Qué actriz ha ganado más premios Óscar de interpretación, con cuatro estatuillas? | Katharine Hepburn | Meryl Streep | Ingrid Bergman | Bette Davis
¿Qué actor ganó el Óscar por «El silencio de los corderos»? | Anthony Hopkins | Jeremy Irons | Gary Oldman | Al Pacino
¿Qué cantante lideraba el grupo The Doors? | Jim Morrison | Jimi Hendrix | Roger Daltrey | Robert Plant
¿Qué grupo publicó el disco «The Dark Side of the Moon»? | Pink Floyd | Led Zeppelin | Genesis | Deep Purple
¿Qué grupo publicó la canción «Smoke on the Water»? | Deep Purple | Black Sabbath | Led Zeppelin | The Who
¿Qué instrumento tocaba Louis Armstrong? | La trompeta | El saxofón | El clarinete | El trombón
¿Qué instrumento tocaba Pau Casals? | El violonchelo | El violín | El piano | La viola
¿Qué instrumento tocaba Andrés Segovia? | La guitarra | El piano | El violín | El arpa
¿Qué grupo sueco ganó Eurovisión en 1974 con «Waterloo»? | ABBA | Roxette | Ace of Base | Europe
¿Quién cantó «La, la, la» para ganar Eurovisión con España en 1968? | Massiel | Salomé | Karina | Marisol
¿Quién compuso el musical «El fantasma de la ópera», estrenado en 1986? | Andrew Lloyd Webber | Stephen Sondheim | Claude-Michel Schönberg | Leonard Bernstein
¿En qué ciudad italiana está el teatro de ópera La Scala? | En Milán | En Venecia | En Nápoles | En Roma
¿Cuántas sinfonías completó Beethoven? | Nueve | Siete | Doce | Cinco
`),
  historia: leer(`
¿En qué año cayó Constantinopla en manos de los otomanos? | En 1453 | En 1204 | En 1492 | En 1517
¿Qué tratado de 1494 repartió el Nuevo Mundo entre Castilla y Portugal? | El Tratado de Tordesillas | El Tratado de Alcáçovas | El Tratado de Zaragoza | El Tratado de Utrecht
¿Qué rey visigodo fue derrotado en la batalla de Guadalete? | Don Rodrigo | Witiza | Recesvinto | Leovigildo
¿Quién era presidente del Gobierno español cuando fue asesinado en 1973? | Luis Carrero Blanco | Carlos Arias Navarro | Torcuato Fernández-Miranda | Agustín Muñoz Grandes
¿En qué batalla de 1212 fueron derrotados los almohades por una coalición de reinos cristianos? | En las Navas de Tolosa | En Alarcos | En Sagrajas | En Covadonga
¿Qué faraón impulsó el culto a Atón? | Akenatón (Amenofis IV) | Tutmosis III | Ramsés II | Seti I
¿Quién completó la primera vuelta al mundo tras la muerte de Magallanes? | Juan Sebastián Elcano | Antonio Pigafetta | Andrés de Urdaneta | Miguel López de Legazpi
¿Qué tratado reconoció en 1713 la cesión de Gibraltar a Gran Bretaña? | El Tratado de Utrecht | El Tratado de Aquisgrán | El Tratado de París | El Tratado de Versalles
¿Qué rey de España abdicó en 1873, antes de proclamarse la Primera República? | Amadeo I de Saboya | Alfonso XII | Fernando VII | José I Bonaparte
¿Qué general romano derrotó a Aníbal en la batalla de Zama? | Escipión el Africano | Julio César | Pompeyo | Cayo Mario
¿Qué emperador inca fue capturado por Pizarro en Cajamarca? | Atahualpa | Huáscar | Manco Cápac | Túpac Amaru
¿Qué almirante mandaba la flota británica en Trafalgar? | Horatio Nelson | Francis Drake | George Rodney | John Jervis
¿Qué rey inglés selló la Carta Magna en 1215? | Juan sin Tierra | Ricardo Corazón de León | Enrique II | Eduardo I
¿En qué año se promulgó la Constitución de Cádiz, «la Pepa»? | En 1812 | En 1808 | En 1820 | En 1837
¿En qué año terminó la guerra de Cuba, en la que España perdió sus últimas colonias americanas? | En 1898 | En 1888 | En 1909 | En 1873
¿Qué general dio el golpe de Estado de 1923 en España? | Miguel Primo de Rivera | José Sanjurjo | Dámaso Berenguer | Emilio Mola
¿Quién era presidente de la República al estallar la Guerra Civil española? | Manuel Azaña | Niceto Alcalá-Zamora | Juan Negrín | Francisco Largo Caballero
¿Qué política logró que se aprobara el voto femenino en España en 1931? | Clara Campoamor | Victoria Kent | Federica Montseny | Dolores Ibárruri
¿Quién fue el primer presidente del Gobierno elegido tras la muerte de Franco, en 1977? | Adolfo Suárez | Leopoldo Calvo-Sotelo | Felipe González | Carlos Arias Navarro
¿Qué teniente coronel entró en el Congreso el 23 de febrero de 1981? | Antonio Tejero | Jaime Milans del Bosch | Alfonso Armada | Manuel Gutiérrez Mellado
¿Quién fue el padre de Felipe II? | Carlos I (Carlos V del Sacro Imperio) | Felipe el Hermoso | Fernando el Católico | Felipe III
¿Quién fue el último rey de la casa de Austria en España? | Carlos II | Felipe IV | Felipe V | Carlos III
¿Quién fue el primer rey Borbón de España? | Felipe V | Fernando VI | Carlos III | Luis I
¿Qué rey de España fue apodado «el mejor alcalde de Madrid»? | Carlos III | Felipe II | Carlos IV | Alfonso XII
¿Quién era el valido de Felipe IV? | El conde-duque de Olivares | El duque de Lerma | El duque de Alba | Manuel Godoy
¿Quién fue el último rey nazarí de Granada? | Boabdil | Almanzor | Abderramán III | Muley Hacén
¿Qué ciudad fue la capital del califato omeya de al-Ándalus? | Córdoba | Granada | Sevilla | Toledo
¿Qué ciudad celtíbera resistió a Roma hasta el 133 a. C.? | Numancia | Sagunto | Termancia | Segóbriga
¿Qué emperador romano nació en Itálica y conquistó la Dacia? | Trajano | Teodosio | Augusto | Marco Aurelio
¿Qué emperador legalizó el cristianismo con el Edicto de Milán? | Constantino | Nerón | Diocleciano | Trajano
¿Qué río cruzó Julio César al iniciar la guerra civil? | El Rubicón | El Tíber | El Po | El Arno
¿Contra qué ciudad libró Roma las guerras púnicas? | Cartago | Atenas | Alejandría | Siracusa
¿Qué rey persa invadió Grecia y se enfrentó a Leónidas en las Termópilas? | Jerjes | Darío III | Ciro el Grande | Artajerjes
¿Quién fue el maestro de Alejandro Magno? | Aristóteles | Platón | Sócrates | Pitágoras
¿Qué piedra permitió a Champollion descifrar los jeroglíficos? | La piedra de Rosetta | La estela de Merneptah | El código de Hammurabi | La piedra de Palermo
¿Qué rey de los francos fue coronado emperador en el año 800? | Carlomagno | Clodoveo | Pipino el Breve | Carlos Martel
¿Qué enfermedad causó la peste negra del siglo XIV? | La peste bubónica | El cólera | La viruela | El tifus
¿Entre qué dos países se libró la guerra de los Cien Años? | Francia e Inglaterra | España y Francia | Inglaterra y Escocia | Francia y Austria
¿Quién inició la Reforma protestante con sus 95 tesis? | Martín Lutero | Juan Calvino | Ulrico Zuinglio | Tomás Moro
¿Qué rey de Francia fue guillotinado en 1793? | Luis XVI | Luis XIV | Carlos X | Luis XVIII
¿En qué isla murió Napoleón? | En Santa Elena | En Elba | En Córcega | En Malta
¿Qué archiduque fue asesinado en Sarajevo en 1914? | Francisco Fernando | Francisco José | Maximiliano | Rodolfo
¿Qué tratado firmó Alemania en 1919 al terminar la Primera Guerra Mundial? | El Tratado de Versalles | El Tratado de Utrecht | El Tratado de Roma | El Tratado de Viena
¿Cómo se llamaba la operación alemana de invasión de la Unión Soviética en 1941? | Barbarroja | Overlord | León Marino | Market Garden
¿En qué año cayó el Muro de Berlín? | En 1989 | En 1987 | En 1991 | En 1985
¿Quién era el líder de la Unión Soviética durante la crisis de los misiles de Cuba? | Nikita Jrushchov | Iósif Stalin | Leonid Brézhnev | Mijaíl Gorbachov
¿Qué dinastía gobernaba Rusia al estallar la Revolución de 1917? | Los Románov | Los Habsburgo | Los Rúrikovich | Los Hohenzollern
¿Quién fue el primer presidente de Estados Unidos? | George Washington | Thomas Jefferson | John Adams | Benjamin Franklin
¿Qué presidente de Estados Unidos dimitió por el caso Watergate? | Richard Nixon | Gerald Ford | Lyndon B. Johnson | Jimmy Carter
¿En qué ciudad fue asesinado John F. Kennedy? | En Dallas | En Houston | En Memphis | En Washington
`),
  arte: leer(`
¿Quién pintó «El jardín de las delicias»? | El Bosco | Pieter Brueghel el Viejo | Joachim Patinir | Rogier van der Weyden
¿Quién escribió «La montaña mágica»? | Thomas Mann | Hermann Hesse | Günter Grass | Stefan Zweig
¿Qué arquitecto diseñó la cúpula de la catedral de Florencia? | Filippo Brunelleschi | Leon Battista Alberti | Donato Bramante | Miguel Ángel
¿Quién escribió «La Regenta»? | Leopoldo Alas (Clarín) | Benito Pérez Galdós | Juan Valera | Emilia Pardo Bazán
¿Quién escribió «Fortunata y Jacinta»? | Benito Pérez Galdós | Leopoldo Alas | Pío Baroja | Vicente Blasco Ibáñez
¿Quién escribió «Los pazos de Ulloa»? | Emilia Pardo Bazán | Rosalía de Castro | Benito Pérez Galdós | Fernán Caballero
¿Quién escribió «El árbol de la ciencia»? | Pío Baroja | Miguel de Unamuno | Azorín | Ramón María del Valle-Inclán
¿Quién escribió «Luces de bohemia»? | Ramón María del Valle-Inclán | Jacinto Benavente | Federico García Lorca | Pío Baroja
¿Quién escribió la novela «Niebla»? | Miguel de Unamuno | Pío Baroja | Azorín | Ramón J. Sender
¿Quién escribió «Platero y yo»? | Juan Ramón Jiménez | Antonio Machado | Rafael Alberti | Miguel Hernández
¿Qué poeta escribió «Campos de Castilla»? | Antonio Machado | Juan Ramón Jiménez | Gerardo Diego | Miguel de Unamuno
¿Qué poeta escribió «Marinero en tierra»? | Rafael Alberti | Pedro Salinas | Gerardo Diego | Luis Cernuda
¿Qué obra de Lorca cuenta el encierro de cinco hermanas por el luto de su madre? | La casa de Bernarda Alba | Bodas de sangre | Yerma | Doña Rosita la soltera
¿Quién escribió «La colmena»? | Camilo José Cela | Miguel Delibes | Gonzalo Torrente Ballester | Rafael Sánchez Ferlosio
¿Quién escribió «Cinco horas con Mario»? | Miguel Delibes | Camilo José Cela | Juan Marsé | Ana María Matute
¿Qué escritora ganó el primer Premio Nadal con «Nada»? | Carmen Laforet | Ana María Matute | Carmen Martín Gaite | Dolores Medio
¿Quién escribió «Don Juan Tenorio»? | José Zorrilla | Tirso de Molina | José de Espronceda | El duque de Rivas
¿Quién escribió «La vida es sueño»? | Pedro Calderón de la Barca | Lope de Vega | Tirso de Molina | Francisco de Quevedo
¿Quién escribió «Fuenteovejuna»? | Lope de Vega | Pedro Calderón de la Barca | Tirso de Molina | Juan Ruiz de Alarcón
¿A quién se atribuye «La Celestina»? | A Fernando de Rojas | A Jorge Manrique | A Juan del Encina | A Garcilaso de la Vega
¿Quién escribió las «Coplas por la muerte de su padre»? | Jorge Manrique | Garcilaso de la Vega | El marqués de Santillana | Juan de Mena
¿Quién escribió «Cien años de soledad»? | Gabriel García Márquez | Mario Vargas Llosa | Julio Cortázar | Carlos Fuentes
¿Quién escribió «Rayuela»? | Julio Cortázar | Jorge Luis Borges | Ernesto Sabato | Adolfo Bioy Casares
¿Quién escribió «La ciudad y los perros»? | Mario Vargas Llosa | Gabriel García Márquez | Alfredo Bryce Echenique | Alejo Carpentier
¿Qué poeta chileno escribió «Veinte poemas de amor y una canción desesperada»? | Pablo Neruda | Vicente Huidobro | Nicanor Parra | Gabriela Mistral
¿Quién escribió «Crimen y castigo»? | Fiódor Dostoyevski | León Tolstói | Antón Chéjov | Iván Turguénev
¿Quién escribió «Ana Karenina»? | León Tolstói | Fiódor Dostoyevski | Nikolái Gógol | Borís Pasternak
¿Quién escribió «Madame Bovary»? | Gustave Flaubert | Honoré de Balzac | Émile Zola | Stendhal
¿Quién escribió «Los miserables»? | Victor Hugo | Alejandro Dumas | Émile Zola | Honoré de Balzac
¿Quién escribió «El extranjero» y «La peste»? | Albert Camus | Jean-Paul Sartre | André Gide | André Malraux
¿Cómo se llama el protagonista de «La metamorfosis» de Kafka? | Gregor Samsa | Josef K. | Hans Castorp | Karl Rossmann
¿Quién escribió «El retrato de Dorian Gray»? | Oscar Wilde | Robert Louis Stevenson | Bram Stoker | Henry James
¿Qué escritora publicó «Frankenstein»? | Mary Shelley | Jane Austen | Emily Brontë | Virginia Woolf
¿Quién escribió «Cumbres borrascosas»? | Emily Brontë | Charlotte Brontë | Jane Austen | Mary Shelley
¿Quién escribió «1984» y «Rebelión en la granja»? | George Orwell | Aldous Huxley | Ray Bradbury | H. G. Wells
¿Quién escribió «El viejo y el mar»? | Ernest Hemingway | John Steinbeck | Herman Melville | Joseph Conrad
¿Quién escribió «Ulises», ambientada en Dublín? | James Joyce | Samuel Beckett | Oscar Wilde | William Butler Yeats
¿Quién escribió «El nombre de la rosa»? | Umberto Eco | Italo Calvino | Alberto Moravia | Leonardo Sciascia
¿Quién acompaña a Dante por el Infierno en la «Divina comedia»? | Virgilio | Beatriz | Homero | Ovidio
¿Quién pintó «La libertad guiando al pueblo»? | Eugène Delacroix | Gustave Courbet | Jacques-Louis David | Théodore Géricault
¿Quién pintó «El entierro del conde de Orgaz»? | El Greco | Francisco de Zurbarán | Juan de Juanes | José de Ribera
¿Quién pintó «El nacimiento de Venus», expuesto en los Uffizi? | Sandro Botticelli | Rafael | Tiziano | Leonardo da Vinci
¿Quién pintó «La joven de la perla»? | Johannes Vermeer | Rembrandt | Frans Hals | Jan van Eyck
¿Quién pintó «La ronda de noche»? | Rembrandt | Johannes Vermeer | Frans Hals | Pedro Pablo Rubens
¿Quién pintó «El beso», famoso por sus dorados? | Gustav Klimt | Egon Schiele | Alfons Mucha | Oskar Kokoschka
¿Quién pintó «El grito»? | Edvard Munch | Vincent van Gogh | James Ensor | Egon Schiele
¿Quién pintó «La persistencia de la memoria», con sus relojes blandos? | Salvador Dalí | Joan Miró | René Magritte | Max Ernst
¿En qué museo se expone el «Guernica» de Picasso? | En el Reina Sofía | En el Prado | En el Thyssen | En el Museo Picasso de Málaga
¿Quién pintó los frescos de la bóveda de la Capilla Sixtina? | Miguel Ángel | Rafael | Leonardo da Vinci | Sandro Botticelli
¿Qué arquitecto proyectó el Museo Guggenheim de Bilbao? | Frank Gehry | Norman Foster | Santiago Calatrava | Rafael Moneo
`),
  ciencia: leer(`
¿Cuál es la luna más grande del sistema solar? | Ganímedes (de Júpiter) | Titán | Calisto | La Luna
¿Cómo se llama el hueso más pequeño del cuerpo humano? | El estribo | El yunque | El martillo | El hioides
¿Qué científica descubrió el polonio y el radio junto a su marido? | Marie Curie | Lise Meitner | Irène Joliot-Curie | Rosalind Franklin
¿Qué órgano produce la insulina? | El páncreas | El hígado | El bazo | El riñón
¿Cuántos corazones tiene un pulpo? | Tres | Uno | Dos | Cuatro
¿Qué partícula predicha en 1964 se detectó en el CERN en 2012? | El bosón de Higgs | El neutrino | El positrón | El gluon
¿Qué enfermedad provoca la falta de vitamina C? | El escorbuto | La pelagra | El beriberi | El raquitismo
¿Qué vitamina fabrica la piel con la luz del sol? | La vitamina D | La vitamina A | La vitamina C | La vitamina K
¿Qué dos tipos de mamíferos ponen huevos? | El ornitorrinco y los equidnas | El canguro y el koala | El armadillo y el pangolín | El murciélago y la zarigüeya
¿Qué científico formuló las tres leyes del movimiento planetario? | Johannes Kepler | Tycho Brahe | Nicolás Copérnico | Galileo Galilei
¿Qué elemento, además del mercurio, es líquido a temperatura ambiente? | El bromo | El sodio | El yodo | El flúor
¿En qué capa de la atmósfera está la mayor parte del ozono? | En la estratosfera | En la troposfera | En la mesosfera | En la termosfera
¿Qué orgánulo de la célula produce la mayor parte de su energía? | La mitocondria | El ribosoma | El aparato de Golgi | El lisosoma
¿Qué planeta gira sobre su eje casi tumbado? | Urano | Neptuno | Saturno | Marte
¿Qué español ganó el Nobel de Medicina en 1906? | Santiago Ramón y Cajal | Severo Ochoa | Gregorio Marañón | Jaime Ferrán
¿Qué gas noble es el más abundante en la atmósfera terrestre? | El argón | El neón | El helio | El kriptón
¿Qué gas es el más abundante en la atmósfera terrestre? | El nitrógeno | El oxígeno | El dióxido de carbono | El argón
¿Qué grupo sanguíneo se considera donante universal de glóbulos rojos? | El O negativo | El AB positivo | El A negativo | El O positivo
¿Qué elemento químico tiene el símbolo K? | El potasio | El fósforo | El calcio | El kriptón
¿Qué elemento químico tiene el símbolo Au? | El oro | La plata | El aluminio | El cobre
¿Qué elemento químico tiene el símbolo Pb? | El plomo | El platino | El fósforo | El paladio
¿Qué elemento químico tiene el símbolo Na? | El sodio | El nitrógeno | El níquel | El neón
¿Qué elemento tiene el número atómico 1? | El hidrógeno | El helio | El oxígeno | El litio
¿Qué dos metales forman el bronce? | Cobre y estaño | Cobre y cinc | Hierro y cobre | Estaño y plomo
¿Qué dos metales forman el latón? | Cobre y cinc | Cobre y estaño | Hierro y níquel | Aluminio y cobre
¿Cómo se llama el paso directo de sólido a gas? | Sublimación | Evaporación | Condensación | Fusión
¿Cuál es el planeta más caliente del sistema solar? | Venus | Mercurio | Marte | Júpiter
¿En qué planeta está el monte Olimpo, el mayor volcán conocido del sistema solar? | En Marte | En Venus | En Júpiter | En Mercurio
¿Cuál es la estrella más cercana al Sol? | Próxima Centauri | Sirio | Betelgeuse | Vega
¿En qué constelación está la Estrella Polar? | En la Osa Menor | En la Osa Mayor | En Orión | En Casiopea
¿Qué cometa vuelve a acercarse a la Tierra cada 76 años, aproximadamente? | El cometa Halley | El cometa Hale-Bopp | El cometa Encke | El cometa Hyakutake
¿Quién fue la primera mujer en viajar al espacio? | Valentina Tereshkova | Sally Ride | Svetlana Savítskaya | Christa McAuliffe
¿Cómo se llamaba la perra que viajó al espacio en el Sputnik 2? | Laika | Belka | Strelka | Albina
¿Qué científico descubrió la penicilina? | Alexander Fleming | Louis Pasteur | Robert Koch | Edward Jenner
¿Quién desarrolló la vacuna contra la viruela a partir de las vacas? | Edward Jenner | Louis Pasteur | Jonas Salk | Alexander Fleming
¿Quién propuso la tabla periódica en 1869? | Dmitri Mendeléyev | Antoine Lavoisier | John Dalton | Marie Curie
¿Qué fraile estudió la herencia con plantas de guisante? | Gregor Mendel | Roger Bacon | Guillermo de Ockham | Tomás de Aquino
¿Quién formuló el principio de que un cuerpo sumergido recibe un empuje igual al peso del fluido que desaloja? | Arquímedes | Pitágoras | Euclides | Isaac Newton
¿Qué unidad mide la resistencia eléctrica? | El ohmio | El voltio | El amperio | El vatio
¿Qué unidad mide la frecuencia? | El hercio | El newton | El pascal | El julio
¿Qué escala mide la dureza de los minerales? | La escala de Mohs | La escala de Richter | La escala de Beaufort | La escala de Mercalli
¿Qué mide la escala de Beaufort? | La fuerza del viento | La intensidad de un terremoto | La dureza de un mineral | El picante de un alimento
¿Cuántos huesos tiene normalmente un humano adulto? | 206 | 186 | 226 | 250
¿Cuál es el hueso más largo del cuerpo humano? | El fémur | La tibia | El húmero | El peroné
¿Qué glándula está en el cuello y regula el metabolismo? | La tiroides | La hipófisis | El timo | El páncreas
¿Qué parte del ojo le da su color? | El iris | La córnea | La retina | El cristalino
¿Cuál es el animal terrestre más rápido? | El guepardo | El león | El antílope americano | La liebre
¿Qué animal es el pariente vivo más cercano del ser humano, junto con el bonobo? | El chimpancé | El gorila | El orangután | El gibón
¿Cómo se llama la ciencia que estudia los insectos? | Entomología | Ornitología | Etología | Ictiología
¿Cómo se llama el proceso por el que las plantas fabrican su alimento con la luz? | Fotosíntesis | Ósmosis | Transpiración | Fermentación
`),
  deportes: leer(`
¿Qué selección ganó el primer Mundial de fútbol, en 1930? | Uruguay | Argentina | Brasil | Italia
¿Cuántos puntos vale un ensayo en rugby, sin contar la transformación? | Cinco | Tres | Cuatro | Seis
¿Qué gimnasta logró el primer 10 olímpico en Montreal 1976? | Nadia Comaneci | Olga Kórbut | Nellie Kim | Liudmila Turíshcheva
¿En qué deporte se disputa la Copa Ryder? | En golf | En tenis | En vela | En polo
¿En qué deporte se disputa la Copa Davis? | En tenis | En golf | En vela | En bádminton
¿En qué deporte se disputa la Copa del América? | En vela | En fútbol | En golf | En hípica
¿Qué ciclista español ganó cinco Tours de Francia seguidos? | Miguel Induráin | Pedro Delgado | Alberto Contador | Luis Ocaña
¿Qué ciclista ganó el Tour de Francia de 1959, el primero para España? | Federico Martín Bahamontes | Luis Ocaña | Julio Jiménez | Jesús Loroño
¿De qué color es el maillot del líder del Giro de Italia? | Rosa | Amarillo | Rojo | Azul
¿De qué color es el maillot del mejor escalador del Tour de Francia? | Blanco con lunares rojos | Verde | Blanco | Rojo
¿Qué ajedrecista perdió contra el ordenador Deep Blue en 1997? | Garri Kaspárov | Anatoli Kárpov | Vladímir Krámnik | Bobby Fischer
¿Qué ajedrecista estadounidense venció a Borís Spaski en Reikiavik en 1972? | Bobby Fischer | Paul Morphy | Samuel Reshevsky | Anatoli Kárpov
¿Cuál es la única pieza de ajedrez que puede saltar sobre otras? | El caballo | La torre | El alfil | La dama
¿Cuántas casillas tiene un tablero de ajedrez? | 64 | 81 | 100 | 72
¿Qué saltador sorprendió en México 1968 lanzándose de espaldas al listón? | Dick Fosbury | Valeri Brúmel | Javier Sotomayor | Bob Beamon
¿En qué deporte se llama «ippon» al punto que da la victoria inmediata? | En yudo | En esgrima | En boxeo | En sumo
¿Qué torneo de tenis de Grand Slam se juega sobre hierba? | Wimbledon | Roland Garros | El Abierto de Estados Unidos | El Abierto de Australia
¿Qué superficie tienen las pistas de Roland Garros? | Tierra batida | Hierba | Pista dura | Moqueta
¿Cuántos puntos vale la bola negra en el snooker? | Siete | Cinco | Seis | Ocho
¿Qué piloto español ganó «doce más uno» mundiales de motociclismo? | Ángel Nieto | Sito Pons | Jorge Martínez Aspar | Ricardo Tormo
¿Qué piloto español ganó el Mundial de Fórmula 1 en 2005 y 2006? | Fernando Alonso | Carlos Sainz | Pedro de la Rosa | Jaime Alguersuari
¿Con qué equipo ganó Fernando Alonso sus dos Mundiales de Fórmula 1? | Con Renault | Con Ferrari | Con McLaren | Con Minardi
¿En qué ciudad se jugó la final del Mundial de fútbol de 2010? | En Johannesburgo | En Ciudad del Cabo | En Durban | En Pretoria
¿Contra qué selección ganó España la final del Mundial de 2010? | Contra Países Bajos | Contra Alemania | Contra Italia | Contra Portugal
¿Quién marcó el gol de España en la final de la Eurocopa de 2008? | Fernando Torres | David Villa | Andrés Iniesta | Xavi Hernández
¿Quién marcó el gol de España a la Unión Soviética que decidió la Eurocopa de 1964? | Marcelino | Luis Suárez | Amancio | Pereda
¿A qué selección goleó España por 12-1 en 1983 para ir a la Eurocopa? | A Malta | A Chipre | A Luxemburgo | A Albania
¿Qué país ganó el Mundial de fútbol de 1966? | Inglaterra | Alemania Federal | Portugal | Brasil
¿Contra qué selección marcó Maradona el gol de «la mano de Dios»? | Contra Inglaterra | Contra Alemania Federal | Contra Bélgica | Contra Italia
¿Qué atleta ganó cuatro oros en los Juegos de Berlín de 1936? | Jesse Owens | Ralph Metcalfe | Carl Lewis | Paavo Nurmi
¿En qué ciudad se celebraron los primeros Juegos Olímpicos modernos, en 1896? | En Atenas | En París | En Londres | En Olimpia
¿Qué ciudad acogió los Juegos Olímpicos de 1988? | Seúl | Los Ángeles | Moscú | Atlanta
¿Qué ciudad acogió los Juegos Olímpicos de 1980, boicoteados por Estados Unidos? | Moscú | Montreal | Múnich | Seúl
¿Qué barón impulsó los Juegos Olímpicos modernos? | Pierre de Coubertin | Juan Antonio Samaranch | Avery Brundage | Jules Rimet
¿Qué nadador ganó ocho oros en los Juegos de Pekín 2008? | Michael Phelps | Mark Spitz | Ian Thorpe | Ryan Lochte
¿Quién ganó el oro en los 1.500 metros en Barcelona 92? | Fermín Cacho | José Manuel Abascal | Abel Antón | Martín Fiz
¿Cuántas pruebas forman el decatlón? | Diez | Siete | Cinco | Doce
¿Cuántos metros mide de largo una piscina olímpica? | 50 metros | 25 metros | 100 metros | 75 metros
¿Cuántos kilómetros mide un maratón? | 42,195 kilómetros | 40 kilómetros | 41,295 kilómetros | 43,5 kilómetros
¿Qué jugador es el máximo ganador de anillos de la NBA, con once? | Bill Russell | Michael Jordan | Kareem Abdul-Jabbar | Magic Johnson
¿En qué equipo de la NBA ganó Michael Jordan sus seis anillos? | En los Chicago Bulls | En Los Angeles Lakers | En los Boston Celtics | En los Detroit Pistons
¿Con qué equipo ganó Pau Gasol dos anillos de la NBA? | Con Los Angeles Lakers | Con los Memphis Grizzlies | Con los Chicago Bulls | Con los San Antonio Spurs
¿Cuántos jugadores de cada equipo hay en el campo en un partido de voleibol? | Seis | Cinco | Siete | Ocho
¿Cuántos jugadores de cada equipo hay en la pista en balonmano, con el portero? | Siete | Seis | Ocho | Cinco
¿En qué deporte se usan una escoba y piedras de granito? | En curling | En petanca | En hockey hierba | En críquet
¿Cómo se llama en golf hacer un hoyo en un golpe menos que el par? | Birdie | Eagle | Bogey | Albatros
¿Qué boxeador se llamaba antes Cassius Clay? | Muhammad Ali | Joe Frazier | George Foreman | Mike Tyson
¿Cuántas cartas tiene una baraja francesa sin comodines? | 52 | 48 | 54 | 40
¿Cuántas fichas tiene un juego de dominó de doble seis? | 28 | 24 | 21 | 36
¿Con cuántas fichas empieza cada jugador en el backgammon? | Quince | Doce | Diez | Dieciséis
`),
}

/** Todas mezcladas: la mitad de cada categoría son difíciles y la otra mitad, fáciles. */
export const PREGUNTAS = Object.fromEntries(
  CATEGORIAS.map(({ id }) => [id, [...DIFICILES[id], ...leer(FACILES[id])]]),
) as Record<CategoriaId, Pregunta[]>
