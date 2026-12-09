import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, texto, ico, barraNav, xpPop, vibrar, confeti } from '../ui.js';
import { todo, sistema, sistemas, barajar } from '../content.js';
import { procesarEventos } from './comun.js';
import { BETA } from '../config.js';

export function vistaFlash({ sistema: sistemaId = null, filtro = 'todas' } = {}) {
  const el = h(`<div class="vista">${barraNav(filtro === 'mnemotecnia' ? 'Mnemotecnias' : 'Flashcards')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  let todas = [], lista = [], i = 0, volteada = false, nombres = {};
  const sabidas = new Set();

  async function cargar() {
    (await sistemas()).forEach((s) => (nombres[s.id] = s));
    const fuentes = sistemaId ? [await sistema(sistemaId)] : await todo();
    todas = fuentes.flatMap((s) => s.flashcards);
    aplicar();
  }

  function aplicar() {
    lista = barajar(filtro === 'todas' ? todas : todas.filter((f) => f.tipo === filtro));
    i = 0;
    volteada = false;
    render();
  }

  function render() {
    if (!lista.length) {
      cont.innerHTML = segmentado() + `<div class="vacio"><b>Sin tarjetas aquí</b>Prueba con otro filtro.</div>`;
      enlazarSeg();
      return;
    }
    if (i >= lista.length) return terminado();
    const f = lista[i];
    const s = nombres[f.sistema];
    cont.innerHTML = `
      ${segmentado()}
      <div class="entre"><span class="etiq" style="color:${s?.color}">${esc(s?.corto || '')} · ${f.tipo === 'mnemotecnia' ? '💡 Mnemotecnia' : '📘 Concepto'}</span><span class="sub" style="font-size:14px">${i + 1}/${lista.length}</span></div>
      <div class="flash-escena">
        <div class="flash ${volteada ? 'volteada' : ''}" data-carta role="button" aria-label="Voltear tarjeta">
          <div class="flash-cara frente">
            <div class="mini">${f.tipo === 'mnemotecnia' ? 'Mnemotecnia' : 'Pregunta'}</div>
            <div class="grande">${esc(f.frente)}</div>
            <div class="sub" style="font-size:13px">Toca para voltear</div>
          </div>
          <div class="flash-cara reverso">
            <div class="mini" style="color:#5EEAD4">${esc(f.frente)}</div>
            <div class="cuerpo">${texto(f.reverso)}</div>
            ${BETA ? `<div class="codigo" style="margin-top:auto">${esc(f.id)}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="fila" data-acciones style="gap:10px;${volteada ? '' : 'visibility:hidden'}">
        <button class="btn sec" data-otra>${ico('repaso', { size: 20 })}Repasar</button>
        <button class="btn" data-sabe>${ico('check', { size: 20, sw: 3 })}Me la sé</button>
      </div>
      <div class="puntos">${lista.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).slice(Math.max(0, Math.min(i - 3, lista.length - 7)), Math.max(0, Math.min(i - 3, lista.length - 7)) + 7).join('')}</div>`;
    enlazarSeg();
    const carta = cont.querySelector('[data-carta]');
    carta.addEventListener('click', () => {
      volteada = !volteada;
      carta.classList.toggle('volteada', volteada);
      cont.querySelector('[data-acciones]').style.visibility = volteada ? 'visible' : 'hidden';
      vibrar(6);
    });
    cont.querySelector('[data-otra]').addEventListener('click', () => {
      lista.push(lista[i]);
      avanzar(false);
    });
    cont.querySelector('[data-sabe]').addEventListener('click', (e) => {
      if (!sabidas.has(f.id)) {
        sabidas.add(f.id);
        store.marcarFlash(f.id);
        store.sumarXP(2);
        xpPop(2, e.currentTarget);
        procesarEventos();
      }
      avanzar(true);
    });
  }

  function avanzar() {
    i++;
    volteada = false;
    render();
  }

  function terminado() {
    confeti(40);
    cont.innerHTML = segmentado() + `<div class="vacio" style="padding-top:40px"><span style="font-size:60px">🧠</span><b>¡Terminaste el mazo!</b>Te supiste ${sabidas.size} ${sabidas.size === 1 ? 'tarjeta' : 'tarjetas'}.</div>
      <button class="btn sec" data-re>Barajar de nuevo</button><button class="btn" data-fin>Listo</button>`;
    enlazarSeg();
    cont.querySelector('[data-re]').addEventListener('click', aplicar);
    cont.querySelector('[data-fin]').addEventListener('click', () => nav.atras());
  }

  function segmentado() {
    const op = [['todas', 'Todas'], ['mnemotecnia', 'Mnemotecnias'], ['concepto', 'Conceptos']];
    return `<div class="seg">${op.map(([k, t]) => `<button data-f="${k}" class="${filtro === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  }
  function enlazarSeg() {
    cont.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
      if (filtro === b.dataset.f) return;
      filtro = b.dataset.f;
      el.querySelector('.nav-title').textContent = filtro === 'mnemotecnia' ? 'Mnemotecnias' : 'Flashcards';
      aplicar();
    }));
  }

  cargar();
  return { el, juego: true };
}
