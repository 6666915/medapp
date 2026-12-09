import * as store from '../store.js';
import { h, esc, vibrar, confeti } from '../ui.js';
import { mascota, MASCOTAS } from '../mascota.js';

export function vistaOnboarding(alTerminar) {
  const el = h('<div class="vista" style="height:100%;overflow-y:auto"><div class="onb" style="display:flex;flex-direction:column;gap:16px"></div></div>');
  const cont = el.querySelector('.onb');
  let elegida = null;

  function pintar() {
    cont.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:6px">
        <div class="sub">Bienvenid@ a Med<span style="color:var(--acento)">App</span></div>
        <h1 class="titulo-grande" style="font-size:30px">Elige a tu compañero de guardia</h1>
        <div class="sub">Te acompaña en cada caso y crece contigo: de estudiante a adscrito.</div>
      </div>
      <div class="elige">
        ${MASCOTAS.map((m) => `<button data-m="${m.id}" class="${elegida === m.id ? 'on' : ''}" aria-pressed="${elegida === m.id}">
          ${mascota(m.id, elegida === m.id ? 'fiesta' : 'normal', 'ninguno', 104)}
          <b>${esc(m.nombre)}</b><small>${esc(m.lema)}</small></button>`).join('')}
      </div>
      <label style="display:flex;flex-direction:column;gap:8px">
        <span style="font-weight:900">¿Cómo te llamamos? <span class="sub">(opcional)</span></span>
        <input class="campo" maxlength="20" placeholder="Tu nombre" autocomplete="given-name">
      </label>
      <button class="btn" data-ok ${elegida ? '' : 'disabled'}>¡Vamos!</button>`;
    const inp = cont.querySelector('input');
    inp.value = nombre;
    inp.addEventListener('input', () => (nombre = inp.value));
    cont.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
      elegida = b.dataset.m;
      vibrar(10);
      pintar();
    }));
    cont.querySelector('[data-ok]').addEventListener('click', () => {
      if (!elegida) return;
      store.setPerfil({ mascota: elegida, nombre: nombre.trim(), desde: store.fechaHoy() });
      confeti(70);
      alTerminar();
    });
  }
  let nombre = '';
  pintar();
  return { el };
}
