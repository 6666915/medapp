# MedApp

App de estudio para medicina: casos clínicos, juegos, flashcards y mnemotecnias, con racha, niveles y mascota.

**Link:** https://6666915.github.io/medapp/

## Cómo está hecha
- HTML + CSS + JavaScript puro (módulos ES), sin compilar.
- PWA: se instala en el celular y funciona sin internet (`manifest.webmanifest` + `sw.js`).
- El progreso se guarda en el celular (`localStorage`).

## Contenido
`data/materias.json` lista materias y sistemas. Cada sistema es un JSON en `data/<materia>/<sistema>.json` con:
- `casos`: `id`, `titulo`, `caso`, `pregunta`, `opciones` (4), `correcta` (índice desde 0), `pista`, `explicacion`
- `quiensoy`: `id`, `respuesta`, `pistas` (4), `opciones` (4, incluye la respuesta)
- `flashcards`: `id`, `tipo` (`mnemotecnia` | `concepto`), `frente`, `reverso`

Para agregar una materia nueva (Derma, Gine…), crea su carpeta con sus JSON y regístrala en `materias.json`. Los `id` nunca se deben cambiar: el progreso se guarda por `id`.

Al publicar cambios, sube la versión en `sw.js` (`VERSION`) para que los celulares descarguen lo nuevo.
