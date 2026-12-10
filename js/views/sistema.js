import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, ico, barraNav } from '../ui.js';
import { sistemas, sistema, barajar, todosLosCasos, elegir } from '../content.js';
import { vistaQuiz } from './quiz.js';
import { vistaQuienSoy } from './quiensoy.js';
import { vistaFlash } from './flash.js';

function progreso(casos) {
  const r = store.estado().respuestas;
  const hechos = casos.filter((c) => r[c.id]?.bien).length;
  return { hechos, total: casos.length, pct: casos.length ? hechos / casos.length : 0 };
}

export function vistaCasosLista() {
  const el = h(`<div class="vista">${barraNav('Casos clínicos')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  async function pintar() {
    const lista = await Promise.all((await sistemas()).map((s) => sistema(s.id)));
    cont.innerHTML = `
      <div class="sub">Elige un sistema o mezcla todo. Aquí practicas sin perder vidas.</div>
      <button class="btn" data-mix>${ico('play', { fill: true, size: 20 })}Mezclar 10 casos</button>
      <div class="lista">
        ${lista.map((s) => {
          const p = progreso(s.casos);
          return `<button class="item" data-sis="${s.id}">
            <span class="ic" style="background:${s.color}22;color:${s.color}">${ico(s.icono)}</span>
            <span class="tx"><b>${esc(s.nombre)}</b><small>${p.hechos}/${p.total} casos resueltos</small>
              <span class="barra" style="height:6px;margin-top:8px;display:block"><i style="width:${p.pct * 100}%;background:${s.color}"></i></span></span>
            ${ico('chev', { cls: 'chev' })}
          </button>`;
        }).join('')}
      </div>`;
    cont.querySelector('[data-mix]').addEventListener('click', async () => {
      nav.abrir(vistaQuiz, { titulo: 'Casos mezclados', preguntas: await elegir(await todosLosCasos(), 10), modo: 'practica' });
    });
    cont.querySelectorAll('[data-sis]').forEach((b) => b.addEventListener('click', () => nav.abrir(vistaSistema, b.dataset.sis)));
  }
  pintar();
  return { el, onShow: pintar };
}

export function vistaSistema(id) {
  const el = h(`<div class="vista">${barraNav('')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  async function pintar() {
    const s = await sistema(id);
    el.querySelector('.nav-title').textContent = s.nombre;
    const r = store.estado().respuestas;
    const p = progreso(s.casos);
    const nuevas = s.casos.filter((c) => !r[c.id]);
    const falladas = s.casos.filter((c) => r[c.id] && r[c.id].ultima === false);
    cont.innerHTML = `
      <div class="card fila" style="gap:14px;background:${s.color}1A;border:2px solid ${s.color}55">
        <span class="fila" style="width:56px;height:56px;border-radius:18px;background:${s.color};color:#0D1117;justify-content:center;flex:none">${ico(s.icono, { size: 30, sw: 2.4 })}</span>
        <div style="flex:1">
          <div style="font-size:22px;font-weight:900">${esc(s.nombre)}</div>
          <div class="sub">${p.hechos}/${p.total} casos · ${s.quiensoy.length} ¿Quién soy? · ${s.flashcards.length} tarjetas</div>
        </div>
      </div>
      <button class="btn" data-todo style="background:${s.color};box-shadow:0 5px 0 #0A0E13;color:#0D1117">${ico('play', { fill: true, size: 20 })}Ronda de 10 casos</button>
      <div class="fila" style="gap:8px">
        <button class="btn sec" data-ronda="nuevas" style="flex:1;font-size:15px;min-height:46px" ${nuevas.length ? '' : 'disabled'}>✨ No vistos (${nuevas.length})</button>
        <button class="btn sec" data-ronda="falladas" style="flex:1;font-size:15px;min-height:46px" ${falladas.length ? '' : 'disabled'}>❌ Fallados (${falladas.length})</button>
      </div>
      <div class="grid2">
        <button class="tile" data-quien style="background:#1D4ED8;box-shadow:0 5px 0 #1E3A8A;min-height:96px">${ico('pregunta', { size: 28 })}<b>¿Quién soy?</b></button>
        <button class="tile" data-flash style="background:#6D28D9;box-shadow:0 5px 0 #4C1D95;min-height:96px">${ico('cartas', { size: 28 })}<b>Flashcards</b></button>
      </div>
      <div class="seccion">Casos</div>
      <div class="lista">
        ${s.casos.map((c, i) => {
          const st = r[c.id];
          const icono = st?.ultima === true ? `<span class="estado-ok">${ico('check', { sw: 3 })}</span>` : st?.ultima === false ? `<span class="estado-mal">${ico('equis', { sw: 3 })}</span>` : `<span style="color:#4B5563;font-weight:900">${i + 1}</span>`;
          return `<button class="item" data-caso="${c.id}">
            <span class="ic" style="background:var(--card2)">${icono}</span>
            <span class="tx"><b>${esc(c.titulo)}</b><small>${esc(c.pregunta)}</small></span>
            ${ico('chev', { cls: 'chev' })}
          </button>`;
        }).join('')}
      </div>`;
    cont.querySelector('[data-todo]').addEventListener('click', async () => nav.abrir(vistaQuiz, { titulo: s.nombre, preguntas: await elegir(s.casos, 10), modo: 'practica' }));
    cont.querySelectorAll('[data-ronda]').forEach((b) => b.addEventListener('click', () => {
      const base = b.dataset.ronda === 'nuevas' ? nuevas : falladas;
      nav.abrir(vistaQuiz, { titulo: b.dataset.ronda === 'nuevas' ? 'No vistos' : 'Fallados', preguntas: barajar(base).slice(0, 10), modo: 'practica' });
    }));
    cont.querySelector('[data-quien]').addEventListener('click', () => nav.abrir(vistaQuienSoy, id));
    cont.querySelector('[data-flash]').addEventListener('click', () => nav.abrir(vistaFlash, { sistema: id, filtro: 'todas' }));
    cont.querySelectorAll('[data-caso]').forEach((b) => b.addEventListener('click', () => {
      const c = s.casos.find((x) => x.id === b.dataset.caso);
      nav.abrir(vistaQuiz, { titulo: c.titulo, preguntas: [c], modo: 'practica' });
    }));
  }
  pintar();
  return { el, onShow: pintar };
}
