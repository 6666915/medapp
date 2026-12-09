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

## Reglas
- Los `id` del contenido no se cambian nunca (el progreso se guarda por `id`).
- Contenido médico: verificar contra guías actuales antes de agregarlo; corregir errores de los apuntes.
- Al publicar, subir `VERSION` en `sw.js` y agregar archivos nuevos a su lista.
- Probar con Playwright en viewport de iPhone antes de subir.

## Versiones
- Ahora: **beta** (la prueban médicos). `js/config.js` → `BETA = true` muestra "Versión beta · de prueba" y el código de cada pregunta en su explicación.
- Siguiente (corregida tras las pruebas): **v1**. Al lanzarla poner `BETA = false` (quita los códigos) y subir `VERSION` en `sw.js`.
- Después: **v2** con Supabase (cuentas, progreso entre aparatos, liga del salón, duelos, panel de admin).
