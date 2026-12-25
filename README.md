# Pasatiempos

App familiar de pasatiempos para el móvil (Android e iPhone), hecha como app web instalable.
Funciona sin conexión y genera partidas nuevas sin repetir.

## Juegos
- Sudoku (Fácil, Media, Difícil) con pistas, comprobar y resolver
- Palabra Oculta: adivina la palabra (4, 5 o 6 letras según dificultad)
- Cifrado: descubre el refrán oculto donde cada número es una letra
- Letras en Juego: forma palabras en un tablero y bate tu récord (en solitario)
- Entre Líneas: pistas crípticas (definición + juego de palabras) escritas a mano en `src/games/entrelineas/pistas.ts`; las pruebas comprueban que cuadran letra a letra
- Las Diferencias: escenas dibujadas por ordenador, infinitas
- Crucigrama y Autodefinido (rejilla compacta tipo revista): generados con un diccionario propio de unas 1.350 definiciones
- Reto del día: la misma partida para toda la familia en cada juego y nivel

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
