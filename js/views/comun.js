import * as store from '../store.js';
import { toast, confeti, esc, vibrar, hoja } from '../ui.js';
import { mascota, ACCESORIOS } from '../mascota.js';
import { sonar } from '../sonido.js';

export function miMascota(estado, size = 140) {
  const s = store.estado();
  const acc = s.accesorio && s.logros[ACCESORIOS.find((a) => a.id === s.accesorio)?.logro] ? s.accesorio : null;
  return mascota(s.perfil?.mascota || 'pulsito', estado, store.nivelInfo().outfit, size, acc);
}

export function animoMascota() {
  const s = store.estado();
  const hora = new Date().getHours();
  const nombre = s.perfil?.nombre ? esc(s.perfil.nombre) : '';
  const metaHoy = s.ultimaMeta === store.fechaHoy();
  if (hora >= 23 || hora < 5) return { estado: 'dormida', msg: `Zzz… ya es tarde${nombre ? ', ' + nombre : ''}. Un caso rápido y a dormir.` };
  if (s.vidas === 0) return { estado: 'triste', msg: 'Nos quedamos sin vidas 😢 Repasa un error para recuperar una.' };
  if (metaHoy) return { estado: 'fiesta', msg: `¡Meta de hoy cumplida! Racha de ${s.racha} ${s.racha === 1 ? 'día' : 'días'} 🔥` };
  if (s.racha > 0 && hora >= 20) return { estado: 'triste', msg: `¡Tu racha de ${s.racha} se apaga! Te faltan ${Math.max(0, store.META_XP - s.xpDia.xp)} XP hoy.` };
  if (s.xpDia.xp > 0) return { estado: 'feliz', msg: `Vas ${s.xpDia.xp}/${store.META_XP} XP hoy. ¡Sigue así!` };
  return { estado: 'feliz', msg: nombre ? `¡Hola, ${nombre}! ¿Le entramos a unos casos?` : '¡Hola! ¿Le entramos a unos casos?' };
}

export function procesarEventos({ sinConfeti = false } = {}) {
  const ev = store.tomarEventos();
  let t = 0;
  for (const e of ev) {
    setTimeout(() => {
      if (e.tipo === 'logro') {
        toast(`<span style="font-size:26px">${e.logro.icono}</span><span>Logro desbloqueado<br><b style="color:#5EEAD4">${esc(e.logro.nombre)}</b></span>`, 2600);
        vibrar([10, 40, 10]);
        sonar('logro');
      } else if (e.tipo === 'nivel') {
        confeti(90);
        vibrar([20, 50, 20, 50, 40]);
        const sh = hoja(`<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">
          ${miMascota('fiesta', 150)}
          <div class="sub">¡Subiste al nivel ${e.nivel.num}!</div>
          <h2 style="justify-content:center;font-size:26px;color:#FDE047">${esc(e.nivel.nombre)}</h2>
          <div class="exp">${ROPA[e.nivel.outfit] || ''}</div></div>
          <button class="btn" data-x>¡Vamos!</button>`);
        sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
      } else if (e.tipo === 'meta') {
        if (!sinConfeti) confeti(50);
        toast(`<span style="font-size:26px">🔥</span><span>¡Meta diaria cumplida!<br><b style="color:#FDBA74">Racha: ${e.racha} ${e.racha === 1 ? 'día' : 'días'}</b></span>`, 2800);
      }
    }, t);
    t += e.tipo === 'nivel' ? 0 : 120;
  }
}

const ROPA = {
  estudiante: 'Tu compañero estrena sus lentes de desvelado 🤓',
  interno: 'Ya trae gorro quirúrgico, cubrebocas y gafete del hospital 🏥',
  residente: 'Ahora usa bata blanca, gorro de quirófano y estetoscopio 🩺',
  adscrito: 'Espejo frontal, bata bordada y estetoscopio dorado. ¡Eres leyenda! 👑'
};

export const LETRAS = ['A', 'B', 'C', 'D', 'E'];
