# Pasatiempos

App familiar de pasatiempos para el móvil (Android e iPhone), hecha como app web instalable.
Funciona sin conexión y genera partidas nuevas sin repetir.

## Juegos
- Sudoku (Fácil, Media, Difícil) con pistas, comprobar y resolver
- Palabra Oculta: adivina la palabra (4, 5 o 6 letras según dificultad)
- Entre Líneas: pistas crípticas (definición + juego de palabras) escritas a mano en `src/games/entrelineas/pistas.ts`; las pruebas comprueban que cuadran letra a letra
- Crucigrama y Autodefinido (rejilla compacta tipo revista): generados con un diccionario propio de unas 1.350 definiciones
- Zona infantil (unos 5 años, explicada en voz alta, sin tiempo ni ranking): Parejas, ¿Qué sobra?, Contar, Sumar y restar, Leer, Diferencias y Colorear, con voz, en castellano o inglés (textos en `src/games/infantil/textos.ts`)
- Impostor: juego de grupo con un solo móvil, sin límite de jugadores y con cinco modalidades
- Los Seis Faros: preguntas difíciles y fáciles mezcladas, por equipos (cada uno con su color y su emoji) con dado y tablero propio, en un solo móvil; el banco está en `src/games/faros/preguntas.ts` y `preguntasFaciles.ts`
- Bingo: hace de bombo para cartones físicos de 90 números; los canta con la voz del móvil, al tocar o cada pocos segundos
- Reto del día: la misma partida para toda la familia en cada juego y nivel

Cifrado, Letras en Juego y la versión para adultos de Las Diferencias están retirados del menú, pero su código sigue en `src/games`
(ver `hidden` en `src/games/catalog.ts`).

## Desarrollo
```
npm install
npm run dev      # servidor local
npm test         # pruebas
npm run build    # versión para publicar (carpeta dist)
```

## Créditos
Las listas de palabras se han obtenido del diccionario español de LibreOffice
(proyecto RLA-ES, licencias GPL/LGPL/MPL) y se han ordenado por frecuencia de uso
con la lista FrequencyWords de Hermit Dave (CC BY-SA 4.0).
