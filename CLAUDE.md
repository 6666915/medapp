# MedApp

PWA de estudio para medicina (estudiantes del ICB). HTML + CSS + JS puro con módulos ES, sin build. Se publica con GitHub Pages desde `main` (raíz).

## Estructura
- `index.html`, `css/app.css` — shell y estilos (tema oscuro "Juego nocturno", Nunito, acento #2DD4BF).
- `js/app.js` — arranque, tabs y service worker.
- `js/nav.js` — pila de pantallas estilo iOS (slide, swipe desde el borde izquierdo, botón atrás del sistema vía `history`).
- `js/store.js` — progreso en `localStorage` (`medapp:v1`): XP, niveles, racha, vidas, comodines, errores, logros, cofre, reto.
- `js/content.js` — carga `data/materias.json` y los JSON por sistema.
- `js/mascota.js` — mascotas SVG (generadas del diseño); `mascota(tipo, estado, nivel, size)`.
- `js/views/*` — pantallas. `quiz.js` corre todos los modos de preguntas (practica, reto, simulacro, repaso, mini, rescate).
- `js/views/nuevos.js` — juegos v1: Paciente del día, Contrarreloj, Interpreta el estudio, Calcula el score, Ordena el manejo. Datos en `data/juegos/*.json`.
- `js/ecg.js` (trazos de ECG en SVG generados por código), `js/sonido.js` (sonidos WebAudio), `js/compartir.js` (imagen del reto para compartir).
- Simulacro = modo examen (reloj, sin vidas, respuestas al final). Repaso de errores espaciado 1-3-7 días (`srs` en el store).

## Reglas
- Los `id` del contenido no se cambian nunca (el progreso se guarda por `id`).
- Contenido médico: verificar contra guías actuales antes de agregarlo; corregir errores de los apuntes.
- Al publicar, subir `VERSION` en `sw.js` y agregar archivos nuevos a su lista.
- Probar con Playwright en viewport de iPhone antes de subir.

## Versiones
- Beta (probada por médicos) → terminada.
- Ahora: **v1** (publicada 10 dic 2026). `js/config.js` → `BETA = false` (sin códigos de pregunta ni etiqueta beta). Para volver a mostrar códigos en pruebas, poner `BETA = true`.
- Siguiente: **v2** con Supabase (cuentas, progreso entre aparatos, liga del salón, duelos, ranking del reto, notificaciones push, panel de admin).
- Pendiente para el fin de semana: nuevas materias (Pediatría, Gineco-obstetricia, Cirugía/Trauma, Infectología, Farmacología).
