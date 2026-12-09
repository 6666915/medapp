import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, ico, barraNav, confeti, xpPop, vibrar } from '../ui.js';
import { todo, sistema, barajar } from '../content.js';
import { miMascota, procesarEventos } from './comun.js';
import { BETA } from '../config.js';

export function vistaQuienSoy(sistemaId) {
  const el = h(`<div class="vista">${barraNav('¿Quién soy?', '<div class="pill" style="color:#FDE047;min-height:34px;font-size:15px" data-pts>0 pts</div>')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  const ptsEl = el.querySelector('[data-pts]');
  let lista = [], i = 0, total = 0, aciertos = 0;

  async function cargar() {
    const fuentes = sistemaId ? [await sistema(sistemaId)] : await todo();
    lista = barajar(fuentes.flatMap((s) => s.quiensoy)).slice(0, 5);
    render();
  }

  function render() {
    const q = lista[i];
    let vistas = 1;
    let terminado = false;
    const opciones = barajar(q.opciones);
    cont.innerHTML = `
      <div class="juego-top"><div class="barra"><i style="width:${(i / lista.length) * 100}%;animation:none"></i></div><span class="sub" style="font-size:14px">${i + 1}/${lista.length}</span></div>
      <div class="fila" style="gap:12px">
        ${miMascota('normal', 70)}
        <div class="burbuja" style="flex:1">Adivina quién soy. Entre menos pistas uses, más puntos ganas.</div>
      </div>
      <div class="pistas" data-pistas></div>
      <button class="btn sec" data-mas>${ico('foco', { size: 20 })}Otra pista</button>
      <div class="seccion" style="font-size:16px">¿Quién soy?</div>
      <div class="opciones">${opciones.map((o) => `<button class="opcion" data-o="${esc(o)}"><span class="letra">?</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    const pistasEl = cont.querySelector('[data-pistas]');
    const mas = cont.querySelector('[data-mas]');
    const pintarPistas = () => {
      pistasEl.innerHTML = q.pistas.map((p, k) => k < vistas
        ? `<div class="pista" style="animation-delay:${k === vistas - 1 ? 0 : 0}s"><span class="num">${k + 1}</span><span>${esc(p)}</span></div>`
        : `<div class="pista bloq">🔒 Pista ${k + 1} · ${50 - (k + 1) * 10} pts</div>`).join('');
      mas.disabled = vistas >= q.pistas.length || terminado;
      mas.innerHTML = `${ico('foco', { size: 20 })}${vistas >= q.pistas.length ? 'Ya no hay más pistas' : `Otra pista (vale ${50 - (vistas + 1) * 10} pts)`}`;
    };
    pintarPistas();
    mas.addEventListener('click', () => {
      if (vistas < q.pistas.length) { vistas++; vibrar(8); pintarPistas(); }
    });
    cont.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => {
      if (terminado) return;
      const ok = b.dataset.o === q.respuesta;
      if (ok) {
        terminado = true;
        const pts = 50 - vistas * 10;
        total += pts;
        aciertos++;
        b.classList.add('ok');
        b.querySelector('.letra').innerHTML = ico('check', { size: 16, sw: 3 });
        ptsEl.textContent = total + ' pts';
        const xp = Math.max(5, pts / 2);
        store.sumarXP(xp);
        xpPop(xp, b);
        if (vistas === 1) store.logroQuienSoy();
        vibrar(15);
        vistas = q.pistas.length;
        pintarPistas();
        fin(true, pts);
      } else {
        b.classList.add('mal');
        b.disabled = true;
        vibrar([30, 40, 30]);
        if (vistas < q.pistas.length) { vistas++; pintarPistas(); }
        else {
          terminado = true;
          cont.querySelectorAll('.opcion').forEach((x) => { x.disabled = true; if (x.dataset.o === q.respuesta) x.classList.add('ok'); });
          fin(false, 0);
        }
      }
    }));
    cont.scrollTop = 0;
  }

  function fin(ok, pts) {
    const q = lista[i];
    const caja = h(`<div class="card" style="display:flex;flex-direction:column;gap:12px;animation:rise .35s;border:2px solid ${ok ? '#166534' : '#7F1D1D'}">
      <div style="font-size:20px;font-weight:900;color:${ok ? '#4ADE80' : '#FB7185'}">${ok ? `¡Era ${esc(q.respuesta)}! +${pts} pts` : `Era: ${esc(q.respuesta)}`}</div>
      ${BETA ? `<div class="codigo">${esc(q.id)}</div>` : ''}
      <button class="btn">${i + 1 < lista.length ? 'Siguiente' : 'Ver resultado'}</button></div>`);
    cont.appendChild(caja);
    caja.scrollIntoView({ behavior: 'smooth', block: 'end' });
    caja.querySelector('.btn').addEventListener('click', () => {
      i++;
      if (i < lista.length) render();
      else resultado();
    });
    procesarEventos();
  }

  function resultado() {
    const pct = aciertos / lista.length;
    if (pct >= 0.8) confeti();
    cont.innerHTML = `<div class="resultado">
      ${miMascota(pct >= 0.8 ? 'fiesta' : pct >= 0.5 ? 'feliz' : 'triste', 150)}
      <div class="big">${total} puntos</div>
      <div class="stats3">
        <div class="stat"><b style="color:#4ADE80">${aciertos}/${lista.length}</b><small>Adivinadas</small></div>
        <div class="stat"><b style="color:#FDE047">${Math.round(total / 2)}</b><small>XP aprox.</small></div>
        <div class="stat"><b style="color:#93C5FD">${Math.round(pct * 100)}%</b><small>Precisión</small></div>
      </div></div>
      <button class="btn sec" data-otra>Otra ronda</button>
      <button class="btn" data-fin>Listo</button>`;
    cont.querySelector('[data-fin]').addEventListener('click', () => nav.atras());
    cont.querySelector('[data-otra]').addEventListener('click', () => {
      i = 0; total = 0; aciertos = 0; ptsEl.textContent = '0 pts';
      cargar();
    });
  }

  cargar();
  return { el, juego: true };
}
