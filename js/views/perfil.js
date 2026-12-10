import * as store from '../store.js';
import { h, esc, ico, hoja, toast } from '../ui.js';
import { mascota, MASCOTAS, ACCESORIOS } from '../mascota.js';
import { sonar } from '../sonido.js';
import { miMascota } from './comun.js';
import { BETA, VERSION } from '../config.js';
import { instrucciones } from './inicio.js';

export function vistaPerfil() {
  const el = h('<div class="vista"><div class="contenido"></div></div>');
  const cont = el.querySelector('.contenido');

  function pintar() {
    const s = store.estado();
    const n = store.nivelInfo();
    const m = MASCOTAS.find((x) => x.id === s.perfil?.mascota) || MASCOTAS[0];
    const resueltos = Object.values(s.respuestas).filter((r) => r.bien).length;
    cont.innerHTML = `
      <h1 class="titulo-grande">Perfil</h1>
      <div class="card" style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">
        ${miMascota('feliz', 150)}
        <div style="font-size:24px;font-weight:900">${esc(s.perfil?.nombre || 'Doc')}</div>
        <div class="sub">con ${esc(m.nombre)} · Nivel ${n.num} · ${esc(n.nombre)}</div>
        <div style="width:100%;display:flex;flex-direction:column;gap:6px;margin-top:6px">
          <div class="barra"><i style="width:${n.progreso * 100}%"></i></div>
          <div class="sub" style="font-size:13px">${n.hasta ? `${n.hasta - s.xp} XP para el siguiente nivel` : 'Nivel máximo 👑'}</div>
        </div>
      </div>
      <div class="stats3">
        <div class="stat"><b>${resueltos}</b><small>Casos resueltos</small></div>
        <div class="stat"><b>${s.rachaMax}</b><small>Mejor racha</small></div>
        <div class="stat"><b>${Object.keys(s.logros).length}/${store.LOGROS.length}</b><small>Logros</small></div>
      </div>
      <div class="seccion">Tu compañero crece contigo</div>
      <div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;padding:10px 4px">
        ${[['estudiante', 'Estudiante', 1], ['interno', 'Interno', 4], ['residente', 'Residente', 6], ['adscrito', 'Adscrito', 10]].map(([o, t, lv]) => `
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px;${n.num >= lv ? '' : 'opacity:.35;filter:grayscale(.8)'}">
            ${mascota(m.id, 'normal', o, 70)}<b style="font-size:12px;font-weight:900">${t}</b><small style="font-size:10px;color:var(--muted);font-weight:800">Nivel ${lv}</small>
          </div>`).join('')}
      </div>
      <div class="seccion">Accesorios</div>
      <div class="accesorios">
        ${ACCESORIOS.map((x) => {
          const ok = !!s.logros[x.logro];
          return `<button data-acc="${x.id}" class="${s.accesorio === x.id ? 'on' : ''}" ${ok ? '' : 'disabled'}><span class="em">${ok ? x.em : '🔒'}</span>${esc(x.nombre)}<small style="font-size:10px;color:var(--muted)">${ok ? (s.accesorio === x.id ? 'Puesto' : 'Toca para usar') : esc(x.req)}</small></button>`;
        }).join('')}
      </div>
      <div class="seccion">Ajustes</div>
      <div class="lista">
        <button class="item" data-a="sonido"><span class="ic" style="background:#34D39922;color:#34D399">${ico('bocina')}</span><span class="tx"><b>Sonidos</b><small>Al contestar, logros y juegos</small></span><span class="switch ${s.sonido ? 'on' : ''}"></span></button>
        <button class="item" data-a="recordatorio"><span class="ic" style="background:#FDBA7422;color:#FDBA74">${ico('campana')}</span><span class="tx"><b>Recordatorio diario</b><small>${s.recordatorio ? `Todos los días a las ${esc(s.recordatorio)}` : 'Agrégalo a tu calendario para no perder la racha'}</small></span>${ico('chev', { cls: 'chev' })}</button>
      </div>
      <div class="lista">
        <button class="item" data-a="mascota"><span class="ic" style="background:#2DD4BF22;color:#2DD4BF">${ico('persona')}</span><span class="tx"><b>Cambiar compañero</b><small>${esc(m.nombre)}</small></span>${ico('chev', { cls: 'chev' })}</button>
        <button class="item" data-a="nombre"><span class="ic" style="background:#60A5FA22;color:#60A5FA">✏️</span><span class="tx"><b>Cambiar nombre</b><small>${esc(s.perfil?.nombre || 'Sin nombre')}</small></span>${ico('chev', { cls: 'chev' })}</button>
        <button class="item" data-a="instalar"><span class="ic" style="background:#A78BFA22;color:#A78BFA">📲</span><span class="tx"><b>Instalar en el celular</b><small>Pantalla completa y sin internet</small></span>${ico('chev', { cls: 'chev' })}</button>
        <button class="item" data-a="acerca"><span class="ic" style="background:#FDE04722;color:#FDE047">ℹ️</span><span class="tx"><b>Acerca de MedApp</b><small>${VERSION}</small></span>${ico('chev', { cls: 'chev' })}</button>
        <button class="item" data-a="reset"><span class="ic" style="background:#FB718522;color:#FB7185">${ico('repaso')}</span><span class="tx"><b style="color:#FB7185">Reiniciar progreso</b><small>Borra XP, racha y logros de este celular</small></span></button>
      </div>`;
    cont.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => accion(b.dataset.a)));
    cont.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => {
      store.setOpcion('accesorio', store.estado().accesorio === b.dataset.acc ? null : b.dataset.acc);
      pintar();
    }));
  }

  function accion(a) {
    const s = store.estado();
    if (a === 'mascota') {
      const sh = hoja(`<h2>Elige a tu compañero</h2><div class="elige">${MASCOTAS.map((m) => `<button data-m="${m.id}" class="${s.perfil?.mascota === m.id ? 'on' : ''}">${mascota(m.id, s.perfil?.mascota === m.id ? 'fiesta' : 'normal', store.nivelInfo().outfit, 96)}<b>${esc(m.nombre)}</b><small>${esc(m.lema)}</small></button>`).join('')}</div>`);
      sh.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
        store.setPerfil({ mascota: b.dataset.m });
        sh.cerrar();
        pintar();
        toast(`¡Ahora te acompaña ${esc(MASCOTAS.find((x) => x.id === b.dataset.m).nombre)}!`);
      }));
    }
    if (a === 'nombre') {
      const sh = hoja(`<h2>¿Cómo te llamamos?</h2><input class="campo" maxlength="20" value="${esc(s.perfil?.nombre || '')}" placeholder="Tu nombre"><button class="btn" data-ok>Guardar</button>`);
      const inp = sh.querySelector('input');
      setTimeout(() => inp.focus(), 350);
      sh.querySelector('[data-ok]').addEventListener('click', () => {
        store.setPerfil({ nombre: inp.value.trim() });
        sh.cerrar();
        pintar();
      });
    }
    if (a === 'instalar') instrucciones();
    if (a === 'sonido') {
      store.setOpcion('sonido', !s.sonido);
      if (!s.sonido) sonar('bien');
      pintar();
    }
    if (a === 'recordatorio') {
      const sh = hoja(`<h2>${ico('campana', { size: 26 })}Recordatorio diario</h2>
        <div class="exp">Elige a qué hora quieres que te recordemos tu reto. Se agrega a tu calendario como evento diario con alarma (funciona aunque no abras la app).</div>
        <input class="campo" type="time" value="${esc(s.recordatorio || '20:00')}">
        <button class="btn" data-ok>Agregar a mi calendario</button>`);
      sh.querySelector('[data-ok]').addEventListener('click', () => {
        const hora = sh.querySelector('input').value || '20:00';
        store.setOpcion('recordatorio', hora);
        calendario(hora);
        sh.cerrar();
        pintar();
      });
    }
    if (a === 'acerca') {
      const sh = hoja(`<h2>MedApp</h2><div class="exp">App de estudio para medicina: casos clínicos, juegos, flashcards y mnemotecnias.<br><br>
        El contenido está revisado con guías actuales (BTS, KDIGO, ESC, ACC/AHA, IDSA, entre otras), pero es material de estudio: no sustituye tus clases, guías oficiales ni el criterio médico.<br><br>
        Tu progreso se guarda solo en este celular.${BETA ? '<br><br><b style="color:#FDE047">Versión beta:</b> la app está en pruebas y puede tener errores. Si encuentras uno, avísale a quien te compartió la app con el código que aparece en la explicación (por ejemplo <span class="codigo">cardio-c03</span>).' : ''}</div><button class="btn" data-x>Cerrar</button>`);
      sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
    }
    if (a === 'reset') {
      const sh = hoja(`<h2>¿Reiniciar todo?</h2><div class="exp">Se borran tu XP, nivel, racha, logros y errores guardados. No se puede deshacer.</div>
        <button class="btn rojo" data-si>Sí, reiniciar</button><button class="btn sec" data-no>Cancelar</button>`);
      sh.querySelector('[data-no]').addEventListener('click', () => sh.cerrar());
      sh.querySelector('[data-si]').addEventListener('click', () => {
        store.reiniciar();
        sh.cerrar();
        location.reload();
      });
    }
  }

  pintar();
  return { el, onShow: pintar };
}

function calendario(hora) {
  const [hh, mm] = hora.split(':');
  const d = new Date();
  const f = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const url = location.origin + location.pathname;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MedApp//ES', 'BEGIN:VEVENT',
    `UID:medapp-reto-${Date.now()}@medapp`, `DTSTAMP:${f}T000000Z`, `DTSTART:${f}T${hh}${mm}00`, 'DURATION:PT10M',
    'RRULE:FREQ=DAILY', 'SUMMARY:🔥 MedApp: tu reto del día', `DESCRIPTION:Haz tu reto del día y no pierdas la racha. ${url}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:MedApp: tu reto del día', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'medapp-recordatorio.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Abre el archivo para agregarlo a tu calendario');
}
