import type { Difficulty } from '../../lib/storage'

/**
 * Pistas crípticas escritas a mano. Cada línea es: RESPUESTA;truco;pista marcada.
 *
 * Marcas dentro de la pista (no se ven en el juego hasta la explicación):
 *   {…}            la definición
 *   (…)            las palabras que avisan del truco
 *   [texto=LETRAS] un trozo de la pista y las letras que da (con + si salen de varias partes)
 *   [texto]        las letras se toman del propio texto (oculta y mezcla)
 *
 * Trucos: une, dentro, oculta, mezcla, reves, sin-primera, sin-ultima (ver engine.ts).
 * engine.test.ts comprueba que todas cuadran letra a letra y que no sobra ninguna palabra.
 */
export const PISTAS: Record<Difficulty, string> = {
  facil: `
ROSA;oculta;{Flor} que (esconde) el [libro sagrado]
GATO;oculta;{Felino} que (se cuela cuando) [llega Tomás]
LORO;oculta;{Ave parlanchina} que [solo roba] (por dentro)
PERA;oculta;{Fruta} (guardada en) la [cooperativa]
MESA;oculta;{Mueble} (dentro del) que [come Salvador]
LUNA;oculta;{Satélite} que (asoma cuando) [Lulú nada]
RANA;oculta;{Anfibio} que (aparece si) [compran avena]
TREN;oculta;{Transporte} que (lleva dentro) el [entrenador]
ALMA;oculta;{Espíritu} que (hay en) toda [palmada]
ARENA;oculta;{Está en la playa} y (sale al) [bailar en Ávila]
OSO;oculta;{Animal} que (habita en) todo [perezoso]
ISLA;oculta;{Tierra rodeada de agua} (en la que está) el [aislado]
RATON;oculta;{Roedor} que (se esconde en) quien [quedará tonto]
CERO;oculta;{Nada} es lo que (hay dentro de) quien [hace rosquillas]
SETA;oculta;{Hongo} que (hay dentro de) [ese tarro]
LAGO;oculta;{Agua tranquila} que (se esconde donde) [hiela gota] a gota
TORO;oculta;{Bravo animal} (escondido en) lo que [cantó Rosa]
CAMA;oculta;Quien [toca maracas] (esconde) {dónde dormir}
NUBE;oculta;{Está en el cielo} y (en) el [menú belga]
VINO;oculta;{Bebida} que (hay en) todo lo [divino]
SAL;oculta;{Condimento} que (hay dentro de) la [ensalada]
REINA;oculta;{Monarca} que (vive) [entre inauguraciones]
ASNO;oculta;{Burro} que (llega) [tras noviembre]
PIANO;oculta;{Instrumento} que (esconde) [Olimpia Nogales]
MANO;oculta;{Tiene cinco dedos} y (está en) todo [romano]
UVA;oculta;{Fruta} que (se esconde en) [tu vaso]
PATO;oculta;{Ave que nada} (dentro del) [zapato]
LEON;oculta;{Fiera} que (llevaba dentro) [Napoleón]
CASA;oculta;{Hogar} que (hay dentro de) quien [pesca sardinas]
MAGO;oculta;{Hace trucos} (desde dentro del) [estómago]
TAZA;oculta;{Recipiente} que (va escondido) [hasta Zaragoza]
NIDO;oculta;{Hogar de pájaros} (en el corazón de) los [unidos]
RISA;oculta;{Carcajada} (escondida) de [París a] Londres
SOL;oculta;{Estrella} que (se guarda en) la [consola]
SOLDADO;une;[Astro=SOL] y [cubo de juego=DADO] para un {militar}
CARACOL;une;[Rostro=CARA] y [verdura=COL] de un {animal lento}
GIRASOL;une;[Da vueltas=GIRA] [el astro=SOL] convertido en {flor}
PASATIEMPO;une;[Uva seca=PASA] y [clima=TIEMPO] para un {entretenimiento}
MEDIODIA;une;[Mitad=MEDIO] de [jornada=DIA] {a las doce}
CAMALEON;une;[Lecho=CAMA] de [un felino=LEON] {que cambia de color}
BALONCESTO;une;[Esfera=BALON] y [canasto=CESTO] para un {deporte}
MARTES;une;[Océano=MAR] con [infusiones=TES] en {un día laborable}
PUNTAPIE;une;[Extremo=PUNTA] y [extremidad=PIE] para dar {una patada}
NOCHEBUENA;une;[Oscuridad=NOCHE] [bondadosa=BUENA] {para cenar en familia}
LADO;une;[Dos notas=LA+DO] {al costado}
SOBREMESA;une;[Envoltorio de carta=SOBRE] y [mueble=MESA] para la {charla tras la comida}
PARASOL;une;[Detiene=PARA] [al astro=SOL] y {da sombra en la playa}
VERDURA;une;[Mirar=VER] a la [inflexible=DURA] {hortaliza}
`,
  media: `
TIOVIVO;une;[Familiar=TIO] [espabilado=VIVO] {que da vueltas en la feria}
CASAMIENTO;une;[Hogar=CASA] en el que [no digo la verdad=MIENTO]: {una boda}
COMEDIA;une;[Almuerza=COME] [una jornada=DIA] en {la obra que hace reír}
PIMIENTA;une;Que [3,14=PI] [no diga la verdad=MIENTA] {da picante al plato}
PIRATA;une;[3,14=PI] y [un roedor=RATA] forman {un ladrón del mar}
PINO;une;[3,14=PI] y [una negación=NO] dan {un árbol}
DOMINO;une;[Dos notas=DO+MI] y [una negación=NO] para {un juego de fichas}
FAMILIA;une;Con [dos notas=FA+MI] [enreda=LIA] a {los parientes}
SOLDAR;une;[Nota=SOL] que hay que [entregar=DAR] para {unir metales}
RETIRO;une;[Nota=RE] [un disparo=TIRO] en {el parque de Madrid}
REMOTO;une;[Nota=RE] que [un vehículo de dos ruedas=MOTO] {está muy lejos}
REGALO;une;[Nota=RE] que [Astérix=GALO] trae {un obsequio}
DOCENA;une;[Nota=DO] en [la comida nocturna=CENA] a {un grupo de doce}
SIMIO;une;[Afirmo=SI] que [no es tuyo=MIO] este {primate}
NOVELA;une;[Una negación=NO] y [un cirio=VELA] en {el libro}
SINCERO;une;[Carece de=SIN] [nada=CERO] {el que dice la verdad}
AVELLANA;une;[Gallina=AVE] [sencilla=LLANA] convertida en {fruto seco}
AVERIA;une;[Pájaro=AVE] en [un estuario gallego=RIA] con {un fallo mecánico}
TRASPIE;une;[Detrás de=TRAS] [una extremidad=PIE] hay {un tropezón}
ANTEOJO;une;[Delante=ANTE] del [órgano de la vista=OJO], {para ver de lejos}
CONTRATO;une;[Con=CON] [un acuerdo=TRATO] que {se firma para trabajar}
COLMENA;une;[Verdura=COL] con [mineral=MENA] para {la casa de las abejas}
CABALGATA;une;[Honrada=CABAL] [minina=GATA] en {el desfile de Reyes}
PELICANO;une;[Filme=PELI] [con canas=CANO] para {un ave de gran pico}
CANDADO;une;[Perro=CAN] [entregado=DADO] que {guarda la puerta}
CASINO;une;[Por poco=CASI] [no=NO] {se juega a la ruleta}
GOLOSO;une;[Tanto=GOL] del [animal=OSO] que {no puede resistirse al dulce}
MASCARA;une;[Signo de sumar=MAS] en [el rostro=CARA] {para el carnaval}
HELADO;une;[Congela=HELA] [una nota=DO] de {postre}
ENFADO;une;[En=EN] [dos notas=FA+DO] se ve {un cabreo}
PESCADO;une;[Atrapa=PESCA] [la nota=DO] que {se vende en la lonja}
AMOR;reves;{Sentimiento} que (da la vuelta a) [la capital de Italia=ROMA]
NOTAR;reves;[Roedor=RATON] (al revés) para {darse cuenta}
NOEL;reves;[Fiera=LEON] que (vuelve) como {Papá en diciembre}
SER;reves;[Vaca=RES] que (vuelve) a {existir}
AVE;reves;[La primera mujer=EVA], (de espaldas), {tiene plumas}
ATAR;reves;[Roedora=RATA] que (vuelve) para {hacer un nudo}
NADA;reves;[El primer hombre=ADAN] (vuelve) y no trae {ni una cosa}
OIR;reves;[El Ebro=RIO] (al revés) se puede {escuchar}
ALAS;reves;[Habitación=SALA] (del revés) {para poder volar}
FRESA;mezcla;[Frase] (mal ordenada) para {una fruta roja}
JAMON;mezcla;[Monja] (revuelta) con {un manjar ibérico}
PARED;mezcla;[Padre] (descolocado) contra {el tabique}
PARO;mezcla;[Ropa] (revuelta) por {falta de trabajo}
CORAL;mezcla;[Calor] (mal repartido) en {el arrecife}
CEDRO;mezcla;[Cerdo] (mal puesto) a la sombra de {un árbol}
ASCO;mezcla;[Caso] (muy revuelto) que da {repugnancia}
DINERO;mezcla;[Riendo] (de forma alocada) por {la pasta}
ESPOSA;mezcla;[Paseos] (sin rumbo) con {la mujer}
OPERA;mezcla;[Pareo] (revuelto) en {el teatro lírico}
POSTRE;mezcla;[Presto] (mal), y llega {el final de la comida}
ALERGIA;mezcla;[Alegría] (mal llevada) que {hace estornudar}
`,
  dificil: `
MIRADA;une;[Nota=MI] en [la bahía=RADA] {un vistazo}
ALACENA;une;[Extremidad de pájaro=ALA] que [come de noche=CENA] en {el armario de la cocina}
MALVADO;une;[Daño=MAL] en [el paso del río=VADO] hecho por {un villano}
OSADIA;une;[Plantígrada=OSA] en [jornada=DIA] de {atrevimiento}
SALMON;une;[Canto bíblico=SALMO] hacia el [norte=N], como {un pez río arriba}
LIMON;une;[Barro=LIMO] del [norte=N] en {una fruta ácida}
TAPON;une;[Cubro=TAPO] el [norte=N] {para que no se salga el agua}
TACON;une;[Palabrota=TACO] del [norte=N] que {te hace más alta}
VAGON;une;[Perezoso=VAGO] del [norte=N] que {va en el tren}
TIMON;une;[Estafa=TIMO] en el [norte=N] para {llevar el rumbo del barco}
GUION;une;[Dirijo=GUIO] hacia el [norte=N] {el texto de la película}
PASEO;une;[Billete=PASE] hacia el [oeste=O] para {una caminata}
LUNAR;une;[Satélite=LUNA] del [rey=R] con {una mancha en la piel}
CIVIL;une;[Cien=C], [cuatro=IV], [uno=I] y [cincuenta=L]: {nada militar}
CLIMA;une;[Cien=C] en [la capital de Perú=LIMA] hablan del {tiempo}
CLORO;une;[Cien=C] veces [el ave parlanchina=LORO] {está en la piscina}
CLAVO;une;[Cien=C] veces [friego=LAVO] {lo que sostiene el cuadro}
MARTE;une;[Mil=M] con [talento=ARTE] en {el planeta rojo}
DUNA;une;[Quinientos=D] y [una=UNA] hacen {una montaña de arena}
VIDA;une;[Seis=VI] [entrega=DA] {la existencia}
CUÑADO;une;[Calzo=CUÑA] con [una nota=DO] para {el marido de tu hermana}
OBUS;reves;[Asciendo=SUBO] (al revés), como {un proyectil}
AVAL;reves;[Sale del volcán=LAVA] y (vuelve) como {garantía}
LAMINA;reves;[Bestia=ANIMAL] que, (vista del revés), es {una hoja de metal}
ABAD;reves;[Entregaba=DABA] (del revés) {el jefe del monasterio}
ASIR;reves;[La carcajada=RISA] (al revés) sirve para {agarrar}
MAESTRO;mezcla;[Tomarse] (mal) {al profesor}
PATRIA;mezcla;[Pirata] (desorientado) en {su nación}
INSECTO;mezcla;[Cientos] (alborotados) por {un bicho}
PRESIDENTE;mezcla;[Despierten], que (hay lío) con {el que manda en el país}
ESPAÑA;mezcla;[Apañes] (poco claros) en {nuestro país}
TIERRA;mezcla;[Retira] (mal) {lo que pisamos}
SARTEN;mezcla;[Restan] (mal) {lo que se usa para freír}
TRACA;mezcla;[Carta] (revuelta) entre {petardos valencianos}
PLATA;dentro;[Extremidad=PATA] que (traga) [cincuenta=L] para ganar {la segunda medalla}
COPLA;dentro;[Trofeo=COPA] que (guarda) [cincuenta=L] {versos cantados}
PERLA;dentro;[Fruta=PERA] con [cincuenta=L] (dentro): {una joya del mar}
GALLO;dentro;[Astérix=GALO] con [cincuenta=L] (dentro) {canta al amanecer}
CARTA;dentro;[Degustación=CATA] con [el rey=R] (dentro) y {se echa al buzón}
BARCA;dentro;[Portaequipajes=BACA] con [el rey=R] (dentro) que {cruza el lago}
CERDO;dentro;[Doy mi sitio=CEDO], [rey=R] (incluido), {al animal de la pocilga}
TRONO;dentro;[Matiz=TONO] que (acoge) [al rey=R] {donde se sienta}
BRAZO;dentro;[Órgano=BAZO] que (lleva) [al rey=R] (dentro), {del hombro a la mano}
GRASA;dentro;[Vendaje=GASA] que (envuelve) [al rey=R] con {manteca}
PRESA;dentro;[Mancuerna=PESA] que (encierra) [al rey=R] en {el muro del pantano}
TRAPO;dentro;[Cubro=TAPO] (por fuera) [al rey=R] {para limpiar el polvo}
SOMBRA;dentro;[Está de más=SOBRA] (guardar) [mil=M] {donde no da el sol}
CUMBRE;dentro;[Tapa=CUBRE], con [mil=M] (en su interior), {lo más alto de la montaña}
MUNDO;dentro;[Sin voz=MUDO] y con [el norte=N] (dentro), {da vueltas al sol}
MANTA;dentro;[Arbusto=MATA] con [el norte=N] (dentro) {para abrigarse en el sofá}
CINTA;dentro;[Encuentro=CITA] con [el norte=N] (dentro) {para atar el regalo}
PASTA;dentro;[Extremidad=PATA] que (esconde) [el sur=S] en {un plato italiano}
COSTA;dentro;[Altitud=COTA] con [el sur=S] (dentro) {a la orilla del mar}
RIESGO;dentro;[Echo agua=RIEGO] con [el sur=S] (dentro) y hay {peligro}
GASTO;dentro;[Felino=GATO] que (se traga) [el sur=S] en cada {desembolso}
PLATO;dentro;[Ave=PATO] que (se traga) [cincuenta=L] y {acaba en el lavavajillas}
CALMA;dentro;[Lecho=CAMA] con [cincuenta=L] (dentro) y {mucha tranquilidad}
LATA;sin-primera;[Metal precioso=PLATA] (sin cabeza) {para las sardinas}
RAMPA;sin-primera;[Engaño=TRAMPA] (sin principio) que acaba en {cuesta}
ORO;sin-primera;[Cantantes=CORO] (descabezados) por {un metal precioso}
ABUELO;sin-primera;[Perro=SABUELO] (descabezado) que {mima a sus nietos}
LOBO;sin-primera;[Flota en el aire=GLOBO] (sin cabeza) {la fiera que aúlla}
ALETA;sin-primera;[Equipaje=MALETA] (sin principio) que {lleva el buceador}
RONCO;sin-primera;[Leño=TRONCO] (sin cabeza) que {se ha quedado sin voz}
ANCHA;sin-primera;[Pista=CANCHA] (sin principio) y {nada estrecha}
RATO;sin-ultima;[Roedor=RATON] (sin cola), {un momento}
TIMO;sin-ultima;[Gobierna el barco=TIMON] (sin llegar al final) y es {una estafa}
`,
}
