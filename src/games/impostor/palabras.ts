// Banco de palabras del Impostor.
// Cada línea es un grupo de palabras parecidas: «pista: palabra, palabra, palabra».
// La pista orienta sin descubrir la palabra, y las compañeras de grupo sirven
// cuando hace falta una palabra parecida pero distinta.

export interface WordGroup {
  hint: string
  words: string[]
}

export interface Category {
  id: string
  name: string
  emoji: string
  groups: WordGroup[]
}

function category(id: string, name: string, emoji: string, text: string): Category {
  const groups = text
    .trim()
    .split('\n')
    .map((line) => {
      const cut = line.indexOf(':')
      return {
        hint: line.slice(0, cut).trim(),
        words: line.slice(cut + 1).split(',').map((w) => w.trim()),
      }
    })
  return { id, name, emoji, groups }
}

export const CATEGORIES: Category[] = [
  category('comida', 'Comida y bebida', '🍕', `
Se come con las manos: Pizza, Hamburguesa, Perrito caliente, Kebab, Taco
De cuchara: Lentejas, Cocido, Fabada, Sopa de fideos, Gazpacho, Salmorejo
Lleva arroz: Paella, Risotto, Sushi, Arroz con leche, Arroz a la cubana
Con huevo: Tortilla de patatas, Huevos fritos, Revuelto, Huevo duro, Tortilla francesa
De bar: Croquetas, Patatas bravas, Ensaladilla rusa, Calamares, Boquerones en vinagre
Del cerdo: Jamón serrano, Chorizo, Lomo, Morcilla, Salchichón
Pasta: Espaguetis, Macarrones, Lasaña, Raviolis, Canelones
Fruta de verano: Sandía, Melón, Melocotón, Cereza, Higo
Fruta de todo el año: Plátano, Manzana, Pera, Naranja, Kiwi
Tropical: Piña, Mango, Coco, Papaya, Aguacate
De la huerta: Tomate, Pimiento, Pepino, Berenjena, Calabacín
Verdura verde: Lechuga, Espinaca, Brócoli, Acelga, Alcachofa
Bajo tierra: Patata, Zanahoria, Cebolla, Ajo, Remolacha
Del mar: Gamba, Mejillón, Pulpo, Langosta, Almeja
Pescado: Salmón, Merluza, Sardina, Bacalao, Atún
Dulce de desayuno: Churros, Cruasán, Magdalena, Ensaimada, Tostada con mermelada
Postre: Flan, Natillas, Tarta de queso, Tiramisú, Helado
De Navidad: Turrón, Polvorón, Mazapán, Roscón de Reyes, Peladillas
Chucherías: Gominola, Regaliz, Piruleta, Chicle, Algodón de azúcar
Bebida caliente: Café, Té, Chocolate a la taza, Manzanilla, Capuchino
Bebida fría: Horchata, Limonada, Granizado, Batido, Zumo de naranja
Para brindar: Vino, Cerveza, Cava, Sidra, Sangría
Salsa: Mayonesa, Kétchup, Mostaza, Alioli, Tomate frito
Para picar: Palomitas, Patatas fritas, Aceitunas, Pipas, Cacahuetes
`),
  category('animales', 'Animales', '🐘', `
De casa: Perro, Gato, Hámster, Conejo, Periquito
De granja: Vaca, Cerdo, Oveja, Cabra, Gallina
Se puede montar: Caballo, Burro, Camello, Elefante, Poni
Felino: León, Tigre, Leopardo, Pantera, Lince
De la sabana: Jirafa, Cebra, Hipopótamo, Rinoceronte, Gacela
Del bosque: Lobo, Zorro, Ciervo, Jabalí, Oso pardo
Pequeño y con pelo: Ardilla, Erizo, Topo, Ratón, Castor
Del frío: Pingüino, Oso polar, Foca, Morsa, Reno
Gigante del mar: Ballena, Tiburón, Orca, Delfín, Manta raya
Del fondo marino: Medusa, Cangrejo, Estrella de mar, Caballito de mar, Erizo de mar
Rapaz: Águila, Búho, Halcón, Buitre, Lechuza
Ave llamativa: Flamenco, Pavo real, Loro, Tucán, Cisne
Ave de ciudad: Paloma, Gorrión, Golondrina, Gaviota, Cigüeña
Reptil: Cocodrilo, Serpiente, Tortuga, Lagartija, Camaleón
Insecto con alas: Abeja, Mosca, Mosquito, Mariposa, Avispa
Bicho pequeño: Hormiga, Araña, Mariquita, Escarabajo, Cucaracha
Mono: Gorila, Chimpancé, Orangután, Mandril, Lémur
De Australia: Canguro, Koala, Ornitorrinco, Emú, Demonio de Tasmania
Lento o húmedo: Caracol, Babosa, Rana, Sapo, Lombriz
Extinguido: Tiranosaurio, Mamut, Dodo, Velocirráptor, Triceratops
`),
  category('casa', 'Cosas de casa', '🛋️', `
Para descansar: Sofá, Cama, Hamaca, Sillón, Colchón
De la cocina: Nevera, Horno, Microondas, Lavavajillas, Freidora
Pequeño electrodoméstico: Tostadora, Batidora, Cafetera, Exprimidor, Robot de cocina
Para cocinar: Sartén, Olla, Cazuela, Paellera, Olla exprés
En la mesa: Cuchillo, Tenedor, Cuchara, Servilleta, Mantel
Para servir: Plato, Vaso, Taza, Jarra, Bandeja
Del baño: Ducha, Bañera, Lavabo, Váter, Bidé
Para el aseo: Cepillo de dientes, Champú, Jabón, Peine, Maquinilla de afeitar
De limpieza: Escoba, Fregona, Aspiradora, Recogedor, Estropajo
Para la ropa: Lavadora, Plancha, Tendedero, Percha, Pinza de la ropa
Da luz: Lámpara, Vela, Linterna, Bombilla, Farolillo
Da calor o fresco: Radiador, Chimenea, Ventilador, Aire acondicionado, Brasero
En la pared: Espejo, Cuadro, Reloj de pared, Calendario, Enchufe
Para guardar: Armario, Cajón, Estantería, Baúl, Mesilla de noche
Se abre y se cierra: Puerta, Ventana, Persiana, Cortina, Buzón
Tejido: Manta, Almohada, Sábana, Alfombra, Toalla
Herramienta: Martillo, Destornillador, Taladro, Alicates, Sierra
Del jardín: Regadera, Manguera, Maceta, Rastrillo, Cortacésped
`),
  category('objetos', 'Objetos', '🎒', `
Para escribir: Bolígrafo, Lápiz, Rotulador, Pluma, Tiza
Del cole: Mochila, Estuche, Goma de borrar, Sacapuntas, Regla
Pantalla: Móvil, Televisión, Ordenador, Tableta, Consola
Suena: Auriculares, Altavoz, Radio, Despertador, Timbre
Con cristal: Gafas, Lupa, Telescopio, Prismáticos, Microscopio
Imagen: Cámara de fotos, Proyector, Dron, Álbum de fotos, Impresora
Se lleva encima: Cartera, Llaves, Bolso, Monedero, Pasaporte
Para la lluvia: Paraguas, Chubasquero, Botas de agua, Pararrayos, Canalón
De playa: Sombrilla, Flotador, Crema solar, Cubo y pala, Colchoneta
De acampada: Tienda de campaña, Saco de dormir, Brújula, Cantimplora, Navaja suiza
Juguete: Muñeca, Peonza, Yoyó, Canicas, Cometa
Para jugar en mesa: Dado, Baraja, Dominó, Ajedrez, Parchís
De fiesta: Globo, Confeti, Piñata, Serpentina, Matasuegras
Joya: Anillo, Collar, Pulsera, Pendientes, Corona
Mide algo: Reloj, Termómetro, Báscula, Metro, Cronómetro
De costura: Aguja, Dedal, Tijeras, Botón, Cremallera
Del médico: Tirita, Jeringuilla, Fonendoscopio, Muletas, Escayola
Pega o une: Pegamento, Celo, Grapadora, Clip, Imán
Vale dinero: Billete, Moneda, Tarjeta de crédito, Hucha, Lingote de oro
`),
  category('ropa', 'Ropa y complementos', '👕', `
Parte de arriba: Camiseta, Camisa, Jersey, Sudadera, Chaleco
Parte de abajo: Vaqueros, Falda, Pantalón corto, Leotardos, Chándal
Contra el frío: Abrigo, Bufanda, Guantes, Gorro de lana, Orejeras
En los pies: Zapatillas, Sandalias, Tacones, Botas, Chanclas
En la cabeza: Sombrero, Gorra, Boina, Diadema, Casco
Elegante: Corbata, Traje, Pajarita, Vestido de noche, Esmoquin
Para el agua: Bañador, Bikini, Albornoz, Gorro de piscina, Aletas
Para dormir: Pijama, Camisón, Bata, Antifaz, Zapatillas de casa
Tradicional: Mantilla, Peineta, Abanico, Traje de flamenca, Kimono
Interior: Calcetines, Calzoncillos, Sujetador, Medias, Bragas
`),
  category('lugares', 'Sitios', '🏖️', `
De vacaciones: Playa, Hotel, Camping, Crucero, Balneario
Naturaleza: Montaña, Bosque, Desierto, Selva, Volcán
Con agua: Río, Lago, Cascada, Piscina, Pantano
Para estudiar: Colegio, Universidad, Biblioteca, Guardería, Autoescuela
Para comprar: Supermercado, Mercadillo, Centro comercial, Farmacia, Panadería
De viaje: Aeropuerto, Estación de tren, Gasolinera, Puerto, Parada de autobús
De ocio: Cine, Teatro, Bolera, Discoteca, Karaoke
Para comer fuera: Restaurante, Chiringuito, Cafetería, Bar, Heladería
Espectáculo: Circo, Estadio, Plaza de toros, Auditorio, Feria
Familiar: Zoo, Parque de atracciones, Acuario, Parque acuático, Granja escuela
Se va por obligación: Hospital, Notaría, Comisaría, Juzgado, Hacienda
Religioso: Iglesia, Catedral, Mezquita, Monasterio, Cementerio
De cultura: Museo, Castillo, Ruinas romanas, Palacio, Galería de arte
En casa: Garaje, Sótano, Balcón, Terraza, Desván
Con cuidado: Cárcel, Mina, Isla desierta, Casa encantada, Laberinto
De deporte: Gimnasio, Pista de tenis, Estación de esquí, Campo de golf, Rocódromo
`),
  category('mundo', 'Países y ciudades', '🌍', `
Vecino cercano: Portugal, Francia, Andorra, Marruecos, Italia
Europa fría: Noruega, Suecia, Finlandia, Islandia, Dinamarca
Europa central: Alemania, Suiza, Austria, Bélgica, Países Bajos
América del Sur: Argentina, Brasil, Perú, Colombia, Chile
América del Norte y Caribe: México, Cuba, Estados Unidos, Canadá, República Dominicana
Asia: Japón, China, India, Tailandia, Corea del Sur
África: Egipto, Kenia, Senegal, Sudáfrica, Madagascar
Ciudad andaluza: Sevilla, Granada, Málaga, Córdoba, Cádiz
Ciudad del norte: Bilbao, San Sebastián, Santander, Oviedo, Santiago de Compostela
Ciudad grande de España: Madrid, Barcelona, Valencia, Zaragoza, Alicante
Isla: Tenerife, Mallorca, Ibiza, Lanzarote, Menorca
Capital europea: París, Londres, Roma, Lisboa, Berlín
Ciudad lejana: Nueva York, Tokio, Sídney, Dubái, Buenos Aires
Ciudad con encanto: Venecia, Ámsterdam, Praga, Florencia, Estambul
`),
  category('monumentos', 'Monumentos y maravillas', '🗼', `
Monumento de España: Sagrada Familia, Alhambra, Acueducto de Segovia, Giralda, Puerta de Alcalá
Torre o edificio alto: Torre Eiffel, Torre de Pisa, Big Ben, Empire State, Burj Khalifa
Muy antiguo: Pirámides de Guiza, Coliseo, Partenón, Stonehenge, Machu Picchu
Símbolo de un país: Estatua de la Libertad, Taj Mahal, Gran Muralla China, Cristo Redentor, Ópera de Sídney
Maravilla natural: Cataratas del Niágara, Gran Cañón, Everest, Teide, Amazonas
Museo famoso: Museo del Prado, Louvre, Guggenheim, Reina Sofía, Museo Británico
`),
  category('profesiones', 'Profesiones', '👩‍🚒', `
Ayuda en emergencias: Bombero, Policía, Socorrista, Enfermero, Guardia civil
De la salud: Médico, Dentista, Veterinario, Farmacéutico, Psicólogo
Hace arreglos: Fontanero, Electricista, Mecánico, Albañil, Cerrajero
Trabaja con comida: Cocinero, Camarero, Panadero, Carnicero, Pescadero
Conduce: Taxista, Camionero, Piloto, Maquinista, Repartidor
Trabaja con las manos: Carpintero, Alfarero, Zapatero, Sastre, Relojero
Trabaja al aire libre: Agricultor, Pastor, Pescador, Jardinero, Guardabosques
De escenario: Actor, Cantante, Mago, Payaso, Bailarín
Trabaja con palabras: Periodista, Escritor, Traductor, Abogado, Profesor
De la imagen: Peluquero, Maquillador, Modelo, Fotógrafo, Tatuador
Poco común: Astronauta, Detective, Espía, Buzo, Domador
De oficina: Contable, Informático, Secretario, Arquitecto, Banquero
Manda o decide: Juez, Alcalde, Árbitro, Director de orquesta, Presidente
Histórica: Caballero medieval, Gladiador, Pirata, Farero, Sereno
`),
  category('deportes', 'Deportes', '⚽', `
En equipo con balón: Fútbol, Baloncesto, Balonmano, Voleibol, Rugby
Con raqueta o pala: Tenis, Pádel, Bádminton, Ping-pong, Squash
En el agua: Natación, Waterpolo, Surf, Buceo, Piragüismo
En la nieve: Esquí, Snowboard, Patinaje sobre hielo, Trineo, Hockey sobre hielo
De combate: Boxeo, Judo, Kárate, Esgrima, Taekwondo
Con ruedas: Ciclismo, Patinaje, Monopatín, Motociclismo, Fórmula 1
De atletismo: Maratón, Salto de altura, Lanzamiento de jabalina, Salto con pértiga, Relevos
De puntería: Tiro con arco, Dardos, Golf, Billar, Petanca
De aventura: Escalada, Paracaidismo, Parapente, Puenting, Senderismo
De gimnasio: Yoga, Pilates, Halterofilia, Gimnasia rítmica, Zumba
`),
  category('acciones', 'Acciones y planes', '🏃', `
Al levantarse: Desayunar, Ducharse, Vestirse, Bostezar, Lavarse los dientes
De noche: Dormir, Soñar, Roncar, Contar ovejas, Hablar en sueños
Con la cara: Reír, Llorar, Guiñar un ojo, Estornudar, Besar
Con el cuerpo: Saltar, Correr, Bailar, Gatear, Nadar
Tarea pesada: Fregar los platos, Planchar, Hacer la compra, Hacer la cama, Limpiar el polvo
Con el móvil: Hacerse un selfi, Mandar un audio, Hacer una videollamada, Quedarse sin batería, Mirar el tiempo
En vacaciones: Tomar el sol, Hacer la maleta, Hacer un castillo de arena, Perder el avión, Comprar un recuerdo
Celebración: Boda, Cumpleaños, Bautizo, Graduación, Despedida de soltero
Fiesta del año: Nochevieja, Carnaval, Halloween, San Valentín, Noche de San Juan
Fiesta española: Las Fallas, San Fermín, Feria de Abril, La Tomatina, Semana Santa
Plan de tarde: Ir de tapas, Merendar, Jugar al bingo, Dormir la siesta, Hacer una barbacoa
Da nervios: Hacer un examen, Pedir matrimonio, Hablar en público, Entrevista de trabajo, Primera cita
Da vergüenza: Tropezarse en la calle, Olvidar un nombre, Llamar mamá a la profesora, Quedarse encerrado en el baño, Equivocarse de grupo de WhatsApp
Juego de niños: Escondite, Pilla pilla, Rayuela, Comba, Gallinita ciega
`),
  category('transporte', 'Transportes', '🚀', `
De dos ruedas: Bicicleta, Moto, Patinete, Segway, Vespa
De ciudad: Autobús, Trolebús, Tranvía, Taxi, Limusina
Grande en carretera: Camión, Autocaravana, Tractor, Grúa, Hormigonera
De servicio público: Ambulancia, Camión de bomberos, Coche de policía, Camión de la basura, Quitanieves
Por el agua: Barco de vela, Submarino, Canoa, Moto de agua, Góndola
Por el aire: Avión, Helicóptero, Globo aerostático, Avioneta, Zepelín
Por raíles o cables: Tren de vapor, AVE, Teleférico, Funicular, Montaña rusa
Sin motor: Carro de caballos, Carretilla, Carrito de bebé, Rickshaw, Carrito de la compra
Hacia el espacio: Cohete, Satélite, Platillo volante, Estación espacial, Rover de Marte
`),
  category('naturaleza', 'Naturaleza y ciencia', '🌋', `
Del cielo: Sol, Luna, Estrella fugaz, Eclipse, Cometa Halley
Planeta: Marte, Saturno, Júpiter, Venus, Neptuno
Del tiempo: Lluvia, Nieve, Granizo, Niebla, Viento
Con mucha fuerza: Tormenta, Huracán, Tornado, Terremoto, Tsunami
De colores: Arcoíris, Aurora boreal, Atardecer, Coral, Ópalo
Flor: Rosa, Girasol, Margarita, Tulipán, Amapola
Árbol: Pino, Olivo, Palmera, Roble, Sauce llorón
Planta: Cactus, Trébol, Hiedra, Bambú, Helecho
Mineral: Diamante, Oro, Carbón, Cuarzo, Sal
Del cuerpo por dentro: Corazón, Cerebro, Pulmón, Estómago, Esqueleto
Del cuerpo por fuera: Nariz, Rodilla, Ombligo, Codo, Ceja
En el laboratorio: Átomo, ADN, Bacteria, Probeta, Tabla periódica
Estación o momento: Primavera, Otoño, Amanecer, Medianoche, Verano
`),
  category('musica', 'Música', '🎸', `
De cuerda: Guitarra, Violín, Arpa, Bajo, Ukelele
De viento: Flauta, Trompeta, Saxofón, Gaita, Armónica
De percusión: Batería, Tambor, Castañuelas, Pandereta, Cajón flamenco
Con teclas: Piano, Acordeón, Órgano, Sintetizador, Xilófono
Estilo de aquí: Bulerías, Pasodoble, Sevillanas, Jota, Rumba
Estilo latino: Reguetón, Cumbia, Bachata, Merengue, Tango
Estilo moderno: Rock, Rap, Techno, Pop, Jazz
De un concierto: Micrófono, Escenario, Entrada, Telonero, Bis
Canción que todos saben: Macarena, Aserejé, Despacito, La Bamba, Paquito el Chocolatero
Canción de fiesta o cole: Cumpleaños feliz, Los pollitos dicen, El patio de mi casa, Campana sobre campana, Clavelitos
`),
  category('cantantes', 'Cantantes y grupos', '🎤', `
Pop español: Rosalía, Aitana, Pablo Alborán, Lola Índigo, Alejandro Sanz
Clásico español: Raphael, Julio Iglesias, Rocío Jurado, Camilo Sesto, Isabel Pantoja
Con guitarra y letra: Joaquín Sabina, Joan Manuel Serrat, Melendi, Antonio Orozco, Manolo García
Grupo español: Mecano, Estopa, El Canto del Loco, La Oreja de Van Gogh, Héroes del Silencio
Del flamenco: Camarón de la Isla, Lola Flores, Paco de Lucía, Niña Pastori, Estrella Morente
Latino: Shakira, Bad Bunny, Karol G, Luis Fonsi, Daddy Yankee
Voz latina de siempre: Luis Miguel, Celia Cruz, Ricky Martin, Juan Gabriel, Chayanne
Estrella internacional: Taylor Swift, Beyoncé, Lady Gaga, Rihanna, Adele
Solista famoso: Michael Jackson, Elvis Presley, Bruno Mars, Ed Sheeran, Justin Bieber
Banda histórica: The Beatles, Queen, ABBA, The Rolling Stones, AC/DC
`),
  category('famosos-es', 'Famosos de España', '🇪🇸', `
Presenta en la tele: Pablo Motos, David Broncano, Jordi Hurtado, Jesús Calleja, Carlos Sobera
Presentadora: Ana Rosa Quintana, Susanna Griso, Anne Igartiburu, Cristina Pedroche, Mercedes Milá
Hace reír: Chiquito de la Calzada, José Mota, Santiago Segura, Eva Hache, Dani Rovira
Actriz: Penélope Cruz, Blanca Suárez, Carmen Maura, Úrsula Corberó, Paz Vega
Actor: Antonio Banderas, Javier Bardem, Mario Casas, Álvaro Morte, Imanol Arias
Hace cine: Pedro Almodóvar, Alejandro Amenábar, Luis Buñuel, Álex de la Iglesia, Isabel Coixet
Cocina: Karlos Arguiñano, Ferran Adrià, José Andrés, Alberto Chicote, Jordi Cruz
De la realeza: Felipe VI, Reina Letizia, Princesa Leonor, Juan Carlos I, Infanta Elena
De internet: Ibai Llanos, AuronPlay, ElRubius, TheGrefg, Dulceida
De la prensa rosa: Belén Esteban, Tamara Falcó, Jorge Javier Vázquez, Georgina Rodríguez, Duquesa de Alba
`),
  category('famosos-mundo', 'Famosos del mundo', '🌟', `
Actor de Hollywood: Brad Pitt, Leonardo DiCaprio, Tom Cruise, Johnny Depp, Will Smith
Actriz de Hollywood: Angelina Jolie, Julia Roberts, Scarlett Johansson, Emma Watson, Meryl Streep
Músculos en el cine: Arnold Schwarzenegger, Sylvester Stallone, Dwayne Johnson, Bruce Lee, Jackie Chan
Clásico del cine: Marilyn Monroe, Charles Chaplin, Audrey Hepburn, Marlon Brando, Alfred Hitchcock
Humor: Mr. Bean, Cantinflas, Jim Carrey, Los Hermanos Marx, El Gordo y el Flaco
Tiene mucho dinero: Elon Musk, Bill Gates, Jeff Bezos, Steve Jobs, Mark Zuckerberg
Ha mandado mucho: Barack Obama, Donald Trump, Angela Merkel, Winston Churchill, John F. Kennedy
Realeza extranjera: Isabel II, Lady Di, Carlos III de Inglaterra, Kate Middleton, Grace Kelly
Líder admirado: Nelson Mandela, Gandhi, Martin Luther King, Teresa de Calcuta, Papa Francisco
Dirige películas: Steven Spielberg, Quentin Tarantino, Walt Disney, Tim Burton, George Lucas
Televisión y moda: Oprah Winfrey, Kim Kardashian, Naomi Campbell, Paris Hilton, David Beckham
`),
  category('deportistas', 'Deportistas', '🏆', `
Futbolista de hoy: Leo Messi, Cristiano Ronaldo, Lamine Yamal, Kylian Mbappé, Vinícius Júnior
Futbolista histórico: Maradona, Pelé, Johan Cruyff, Zinedine Zidane, Ronaldinho
Campeón con España: Andrés Iniesta, Iker Casillas, Sergio Ramos, Xavi Hernández, Fernando Torres
Futbolista española: Alexia Putellas, Aitana Bonmatí, Jenni Hermoso, Olga Carmona, Salma Paralluelo
Entrenador: Pep Guardiola, Vicente del Bosque, José Mourinho, Luis Aragonés, Diego Simeone
Con raqueta: Rafa Nadal, Carlos Alcaraz, Roger Federer, Novak Djokovic, Serena Williams
Va a toda velocidad: Fernando Alonso, Marc Márquez, Lewis Hamilton, Carlos Sainz, Valentino Rossi
De canasta: Pau Gasol, Michael Jordan, LeBron James, Kobe Bryant, Ricky Rubio
Medallista: Usain Bolt, Michael Phelps, Simone Biles, Carolina Marín, Mireia Belmonte
Otros grandes: Miguel Induráin, Muhammad Ali, Tiger Woods, Ilia Topuria, Javier Fernández
`),
  category('historia', 'Historia y cultura', '📜', `
De la Antigüedad: Cleopatra, Julio César, Alejandro Magno, Tutankamón, Nerón
Pensador: Sócrates, Aristóteles, Platón, Karl Marx, Sigmund Freud
Explorador: Cristóbal Colón, Marco Polo, Magallanes, Neil Armstrong, Hernán Cortés
Reina o rey: Isabel la Católica, Felipe II, Enrique VIII, María Antonieta, Carlos V
Con espada: El Cid, Juana de Arco, Napoleón, Gengis Kan, Espartaco
Pintor español: Pablo Picasso, Salvador Dalí, Francisco de Goya, Diego Velázquez, Joan Miró
Artista de fuera: Leonardo da Vinci, Vincent van Gogh, Frida Kahlo, Miguel Ángel, Andy Warhol
De ciencias: Albert Einstein, Marie Curie, Isaac Newton, Charles Darwin, Stephen Hawking
Inventor: Thomas Edison, Nikola Tesla, Alexander Graham Bell, Gutenberg, Isaac Peral
Escribe en español: Miguel de Cervantes, Federico García Lorca, Gabriel García Márquez, Gloria Fuertes, Lope de Vega
Escribe en otra lengua: William Shakespeare, Agatha Christie, Julio Verne, J. K. Rowling, Stephen King
Compositor: Mozart, Beethoven, Bach, Vivaldi, Manuel de Falla
Momento histórico: Revolución francesa, Llegada a la Luna, Caída del Muro de Berlín, Descubrimiento de América, Hundimiento del Titanic
Obra de arte: La Gioconda, Las Meninas, El Guernica, La noche estrellada, El David
`),
  category('ficcion', 'Personajes de ficción', '🦸', `
Con capa o traje: Superman, Batman, Spiderman, Wonder Woman, Iron Man
Villano: Joker, Darth Vader, Voldemort, Thanos, Cruella de Vil
De cuento: Caperucita Roja, Blancanieves, Cenicienta, Pinocho, El Gato con Botas
De Disney: Mickey Mouse, Pato Donald, Simba, Elsa, Peter Pan
De Pixar: Buzz Lightyear, Woody, Nemo, Rayo McQueen, Wall-E
Dibujos de la tele: Bob Esponja, Homer Simpson, Doraemon, Shin Chan, Peppa Pig
Animación japonesa: Goku, Pikachu, Naruto, Heidi, Oliver Atom
De videojuego: Super Mario, Sonic, Lara Croft, Pac-Man, Link
De aventuras: Indiana Jones, James Bond, El Zorro, Jack Sparrow, Tarzán
De magia o fantasía: Harry Potter, Gandalf, Gollum, Merlín, Maléfica
Da miedo: Drácula, Frankenstein, King Kong, Freddy Krueger, La momia
De tebeo: Mortadelo, Astérix, Tintín, Zipi, Mafalda
De libro: Don Quijote, Sherlock Holmes, Sancho Panza, El Principito, Robin Hood
Serie española: El Profesor de La casa de papel, Antonio Recio, Paco el de Los hombres de Paco, Emilio el portero, Chanquete
Ser fantástico: Unicornio, Dragón, Sirena, Hada, Duende
Visita de noche: Papá Noel, Ratoncito Pérez, Los Reyes Magos, El Coco, El hombre lobo
`),
  category('cine', 'Películas y series', '🎬', `
Película taquillera: Titanic, Avatar, Parque Jurásico, King Kong contra Godzilla, E.T.
Saga: Star Wars, El señor de los anillos, Piratas del Caribe, Fast and Furious, Misión imposible
De dibujos: El rey león, Shrek, Toy Story, Frozen, Buscando a Nemo
Clásico: Casablanca, Lo que el viento se llevó, El padrino, Psicosis, El mago de Oz
Musical: Grease, Mamma Mia, La La Land, Sonrisas y lágrimas, Dirty Dancing
De miedo: El exorcista, El resplandor, Scream, It, Verónica
Española: Ocho apellidos vascos, Campeones, Torrente, Los otros, Volver
De acción: Gladiator, Matrix, Terminator, Rocky, Jungla de cristal
De risa: Solo en casa, La máscara, Resacón en Las Vegas, Aterriza como puedas, La vida de Brian
Serie española: La casa de papel, Aquí no hay quien viva, La que se avecina, Cuéntame, Médico de familia
Serie internacional: Friends, Juego de tronos, Breaking Bad, Stranger Things, El juego del calamar
Programa de la tele: Pasapalabra, Saber y ganar, MasterChef, Operación Triunfo, Gran Hermano
`),
  category('marcas', 'Marcas y tecnología', '📱', `
Para vestir: Zara, Nike, Adidas, Gucci, Levi's
De coches: Ferrari, Seat, Tesla, Toyota, Mercedes
De comida rápida: McDonald's, Burger King, Telepizza, KFC, Starbucks
Para comprar: Mercadona, Ikea, El Corte Inglés, Amazon, Lidl
Bebida de marca: Coca-Cola, Fanta, Red Bull, Cola Cao, Aquarius
Dulce de marca: Nutella, Chupa Chups, Oreo, Donuts, Kinder Sorpresa
Red social: Instagram, TikTok, Facebook, WhatsApp, YouTube
Ver o escuchar: Netflix, Spotify, HBO, Disney Plus, Twitch
Para jugar: PlayStation, Nintendo, Lego, Playmobil, Barbie
Tecnología: Apple, Google, Samsung, Microsoft, Siri
Videojuego: Tetris, Minecraft, Fortnite, Candy Crush, Los Sims
Juego de mesa: Monopoly, Trivial, Cluedo, Uno, Scrabble
`),
]

export const TOTAL_WORDS = CATEGORIES.reduce(
  (sum, c) => sum + c.groups.reduce((n, g) => n + g.words.length, 0),
  0,
)
