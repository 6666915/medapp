import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, ico } from '../ui.js';
import { materias } from '../content.js';
import { irA } from './inicio.js';
import { vistaSistema } from './sistema.js';
import { JUEGOS, abrirJuego } from './nuevos.js';

export function vistaJuegos() {
  const el = h('<div class="vista"><div class="contenido"></div></div>');
  const cont = el.querySelector('.contenido');

  async function pintar() {
    const s = store.estado();
    const reto = store.retoHoy();
    const mats = await materias();
    const modos = [
      ['reto', 'diana', '#2DD4BF', 'Reto del día', reto ? `Completado · ${reto.aciertos}/${reto.total}` : '5 casos · usa vidas y comodines'],
      ['simulacro', 'trofeo', '#FBBF24', 'Simulacro de examen', `15 casos · con reloj, como examen${s.records.simulacro ? ` · récord ${s.records.simulacro}` : ''}`],
      ['casos', 'steto', '#FB7185', 'Casos clínicos', 'Practica sin perder vidas'],
      ['quien', 'pregunta', '#60A5FA', '¿Quién soy?', 'Adivina con la menor cantidad de pistas'],
      ['mnemo', 'foco', '#FB923C', 'Mnemotecnias', 'Trucos para no olvidar'],
      ['flash', 'cartas', '#A78BFA', 'Flashcards', 'Voltea, repasa y marca las que te sabes'],
      ['repaso', 'repaso', '#F87171', 'Repaso de errores', s.errores.length ? `${store.erroresPendientes().length} para hoy · ${s.errores.length} en total` : 'Sin errores pendientes 🎉'],
      ['mini', 'saltar', '#FDE047', 'Mini-reto', '3 seguidas · si las sacas, +1 ❤️']
    ];
    cont.innerHTML = `
      <h1 class="titulo-grande">Juegos</h1>
      <div class="fila" style="gap:8px">
        <div class="pill" style="font-size:14px">${ico('mitad', { size: 18 })}50/50 ×${s.comodines.mitad}</div>
        <div class="pill" style="font-size:14px">${ico('foco', { size: 18 })}Pista ×${s.comodines.pista}</div>
        <div class="pill" style="font-size:14px">${ico('saltar', { size: 18 })}Saltar ×${s.comodines.saltar}</div>
      </div>
      <div class="seccion">Juegos nuevos</div>
      <div class="lista">
        ${JUEGOS.map((j) => `<button class="item juego-nuevo" data-j="${j.id}">
          <span class="ic" style="background:${j.color}22;color:${j.color}">${ico(j.icono)}</span>
          <span class="tx"><b>${j.nombre}</b><small>${j.desc}${s.records[j.id] ? ` · récord ${s.records[j.id]}` : ''}</small></span>${ico('chev', { cls: 'chev' })}
        </button>`).join('')}
      </div>
      <div class="seccion">Clásicos</div>
      <div class="lista">
        ${modos.map(([k, ic, c, t, d]) => `<button class="item" data-ir="${k}" ${k === 'repaso' && !s.errores.length ? 'disabled style="opacity:.5"' : ''}>
          <span class="ic" style="background:${c}22;color:${c}">${ico(ic)}</span>
          <span class="tx"><b>${t}</b><small>${d}</small></span>${ico('chev', { cls: 'chev' })}
        </button>`).join('')}
      </div>
      ${mats.map((m) => `<div class="seccion">${esc(m.nombre)}</div>
        <div class="lista">${m.sistemas.map((x) => `<button class="item" data-sis="${x.id}">
          <span class="ic" style="background:${x.color}22;color:${x.color}">${ico(x.icono)}</span>
          <span class="tx"><b>${esc(x.nombre)}</b></span>${ico('chev', { cls: 'chev' })}</button>`).join('')}</div>`).join('')}
      <div class="sub" style="text-align:center;font-size:13px">Pronto: Dermatología, Pediatría, Traumatología…</div>`;
    cont.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => irA(b.dataset.ir)));
    cont.querySelectorAll('[data-j]').forEach((b) => b.addEventListener('click', () => abrirJuego(b.dataset.j)));
    cont.querySelectorAll('[data-sis]').forEach((b) => b.addEventListener('click', () => nav.abrir(vistaSistema, b.dataset.sis)));
  }
  pintar();
  return { el, onShow: pintar };
}
