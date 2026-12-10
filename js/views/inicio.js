import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, ico, llamaSVG, hoja, confeti, xpPop, toast, mmss } from '../ui.js';
import { sistemas, todosLosCasos, barajar, rng, elegir } from '../content.js';
import { miMascota, animoMascota, procesarEventos } from './comun.js';
import { vistaQuiz, preguntasRepaso, compartirReto } from './quiz.js';
import { abrirJuego } from './nuevos.js';
import { vistaSistema, vistaCasosLista } from './sistema.js';
import { vistaQuienSoy } from './quiensoy.js';
import { vistaFlash } from './flash.js';

function saludo() {
  const hr = new Date().getHours();
  if (hr < 5) return 'Buenas noches';
  if (hr < 12) return 'Buenos días';
  if (hr < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function sinVidas() {
  const sh = hoja(`<div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">${miMascota('triste', 100)}<h2>Sin vidas</h2><div class="sub">Este modo usa vidas. Recupera una primero o espera a que se recarguen (1 cada 30 min).</div></div>
    <button class="btn" data-op="rescate">${ico('repaso')}Repasa un error · +1 ❤️</button>
    <button class="btn sec" data-op="mini">${ico('diana')}Mini-reto: 3 seguidas · +1 ❤️</button>`);
  sh.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', async () => {
    sh.cerrar();
    if (b.dataset.op === 'rescate') {
      const qs = await preguntasRepaso();
      nav.abrir(vistaQuiz, { titulo: 'Recupera una vida', preguntas: qs.length ? qs.slice(0, 1) : barajar(await todosLosCasos()).slice(0, 1), modo: 'rescate' });
    } else nav.abrir(vistaQuiz, { titulo: 'Mini-reto', preguntas: await elegir(await todosLosCasos(), 3), modo: 'mini' });
  }));
}

export async function abrirReto() {
  if (store.retoHoy()) {
    const r = store.retoHoy();
    const m = r.marcas || [];
    const sh = hoja(`<h2>🎯 Reto de hoy completado</h2>
      ${m.length ? `<div class="marcas">${m.map((x) => `<span class="${x === null ? '' : x ? 'si' : 'no'}">${x === null ? '–' : x ? '✓' : '✗'}</span>`).join('')}</div>` : ''}
      <div class="exp">Sacaste ${r.aciertos}/${r.total}. Mañana hay uno nuevo y es el mismo para todos: compártelo y compárate con tus compañeros.</div>
      <button class="btn" data-comp>${ico('compartir')}Compartir mi resultado</button>
      <button class="btn sec" data-x>Cerrar</button>`);
    sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
    sh.querySelector('[data-comp]').addEventListener('click', () => compartirReto(m.length ? m : Array(r.total).fill(null).map((_, i) => i < r.aciertos), r.aciertos, r.total));
    return;
  }
  const casos = await todosLosCasos();
  const preguntas = barajar(casos, rng('reto-' + store.fechaHoy())).slice(0, 5);
  if (store.primerReto()) {
    nav.abrir(vistaQuiz, { titulo: 'Reto del día', preguntas, modo: 'reto', sinVidas: true });
    setTimeout(() => toast('🎁 Tu primer reto no cuesta vidas'), 450);
    return;
  }
  if (store.estado().vidas === 0) return sinVidas();
  nav.abrir(vistaQuiz, { titulo: 'Reto del día', preguntas, modo: 'reto' });
}

export async function abrirSimulacro() {
  const rec = store.estado().records.simulacro;
  const sh = hoja(`<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">
      <div style="font-size:54px">📝</div><h2 style="justify-content:center">Simulacro de examen</h2>
      <div class="exp">15 casos de todos los sistemas · 18:45 min<br>Sin vidas ni comodines, como examen real.<br>Ves tus respuestas y tu calificación al final.</div>
      ${rec ? `<div class="pill" style="color:#93C5FD">🏆 Tu récord: ${rec}</div>` : ''}</div>
    <button class="btn" data-ok>${ico('play', { fill: true, size: 20 })}Empezar</button><button class="btn sec" data-x>Ahora no</button>`);
  sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
  sh.querySelector('[data-ok]').addEventListener('click', async () => {
    sh.cerrar();
    nav.abrir(vistaQuiz, { titulo: 'Simulacro', preguntas: await elegir(await todosLosCasos(), 15), modo: 'simulacro' });
  });
}

export function abrirCofre(boton) {
  const p = store.abrirCofre();
  if (!p) return;
  const txt = {
    xp: `+${p.n} XP`,
    vida: '+1 vida ❤️',
    comodin: { mitad: 'Comodín 50/50', pista: 'Comodín Pista del R4', saltar: 'Comodín Saltar' }[p.c]
  }[p.tipo];
  confeti(50);
  if (p.tipo === 'xp') xpPop(p.n, boton);
  const sh = hoja(`<div style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center"><div style="font-size:64px;animation:pop .5s">🎁</div><h2>¡Abriste el cofre del día!</h2><div style="font-size:24px;font-weight:900;color:#FDE047">${txt}</div><div class="sub">Vuelve mañana por otro</div></div><button class="btn" data-x>¡Va!</button>`);
  sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
  procesarEventos();
}

export function vistaInicio() {
  const el = h('<div class="vista"><div class="contenido"></div></div>');
  const cont = el.querySelector('.contenido');

  async function pintar() {
    const s = store.estado();
    const n = store.nivelInfo();
    const an = animoMascota();
    const reto = store.retoHoy();
    const metaHoy = s.ultimaMeta === store.fechaHoy();
    const lista = await sistemas();
    cont.innerHTML = `
      <div class="entre" style="min-height:40px">
        <div class="sub">${saludo()}${s.perfil?.nombre ? ', ' + esc(s.perfil.nombre) : ''}</div>
        <div class="fila" style="gap:8px">
          <button class="pill" data-racha style="color:#FDBA74" aria-label="Racha de ${s.racha} días">${llamaSVG(s.racha, metaHoy, 22)}${s.racha}</button>
          <button class="pill" data-vidas style="color:#FDA4AF" aria-label="${s.vidas} vidas"><span style="color:#FB7185">${ico('corazon', { fill: true, size: 20 })}</span>${s.vidas}</button>
        </div>
      </div>
      <h1 class="titulo-grande">Med<em>App</em></h1>
      <div class="card" style="display:flex;gap:12px;align-items:center;padding:12px 14px">
        ${miMascota(an.estado, 92)}
        <div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">
          <div class="burbuja">${an.msg}</div>
        </div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px">
        <div class="entre" style="font-size:15px;font-weight:800"><span>Nivel ${n.num} · ${esc(n.nombre)}</span><span style="color:#A9B3BF">${n.hasta ? `${s.xp} / ${n.hasta} XP` : `${s.xp} XP`}</span></div>
        <div class="barra"><i style="width:${Math.round(n.progreso * 100)}%"></i></div>
      </div>
      <button class="reto ${reto ? 'hecho' : ''}" data-reto>
        <div style="display:flex;flex-direction:column;gap:2px">
          <div class="eti">Reto del día</div>
          <div class="tit">${reto ? `Completado · ${reto.aciertos}/${reto.total}` : (store.primerReto() ? '5 casos mixtos · ¡el primero es gratis!' : '5 casos mixtos · usa vidas')}</div>
        </div>
        <div class="boton">${ico(reto ? 'check' : 'play', { fill: !reto, size: 22, sw: 3 })}</div>
      </button>
      ${store.cofreDisponible() ? `<button class="card fila" data-cofre style="width:100%;text-align:left;border:2px solid #574A12;background:#211D0E">
        <span style="font-size:34px;animation:bob 1.6s ease-in-out infinite;display:inline-block">🎁</span>
        <span style="flex:1"><b style="display:block;font-size:17px;font-weight:900;color:#FDE047">Cofre diario</b><small class="sub" style="font-size:13px">Tócalo para abrirlo</small></span>
        ${ico('chev', { cls: 'chev' })}
      </button>` : ''}
      <button class="card fila juego-nuevo" data-ir="paciente" style="width:100%;text-align:left;border:2px solid #831843;background:#2A1426">
        <span class="fila" style="width:46px;height:46px;border-radius:14px;background:#F472B6;color:#3B0A24;justify-content:center;flex:none">${ico('paciente', { size: 26 })}</span>
        <span style="flex:1"><b style="display:block;font-size:17px;font-weight:900;color:#F9A8D4">Paciente del día</b><small class="sub" style="font-size:13px">${s.pacienteHoy?.fecha === store.fechaHoy() ? `Atendido · ${s.pacienteHoy.aciertos}/${s.pacienteHoy.total} decisiones` : 'Un caso nuevo por etapas · 4 decisiones'}</small></span>
        ${ico('chev', { cls: 'chev' })}
      </button>
      <div class="grid2">
        <button class="tile" data-ir="casos" style="background:#BE123C;box-shadow:0 5px 0 #881337">${ico('steto', { size: 32 })}<b>Casos clínicos</b></button>
        <button class="tile" data-ir="quien" style="background:#1D4ED8;box-shadow:0 5px 0 #1E3A8A;animation-delay:.06s">${ico('pregunta', { size: 32 })}<b>¿Quién soy?</b></button>
        <button class="tile" data-ir="mnemo" style="background:#C2410C;box-shadow:0 5px 0 #7C2D12;animation-delay:.12s">${ico('foco', { size: 32 })}<b>Mnemotecnias</b></button>
        <button class="tile" data-ir="flash" style="background:#6D28D9;box-shadow:0 5px 0 #4C1D95;animation-delay:.18s">${ico('cartas', { size: 32 })}<b>Flashcards</b></button>
        <button class="tile juego-nuevo" data-ir="contrarreloj" style="background:#A16207;box-shadow:0 5px 0 #713F12;animation-delay:.24s">${ico('rayo', { size: 32 })}<b>Contrarreloj</b></button>
        <button class="tile juego-nuevo" data-ir="estudio" style="background:#B91C1C;box-shadow:0 5px 0 #7F1D1D;animation-delay:.3s">${ico('onda', { size: 32 })}<b>Interpreta el estudio</b></button>
        <button class="tile juego-nuevo" data-ir="scores" style="background:#1E40AF;box-shadow:0 5px 0 #172554;animation-delay:.36s">${ico('calc', { size: 32 })}<b>Calcula el score</b></button>
        <button class="tile juego-nuevo" data-ir="ordenar" style="background:#047857;box-shadow:0 5px 0 #064E3B;animation-delay:.42s">${ico('lista', { size: 32 })}<b>Ordena el manejo</b></button>
      </div>
      ${s.errores.length ? `<button class="card fila" data-ir="repaso" style="width:100%;text-align:left">
        <span class="fila" style="width:42px;height:42px;border-radius:14px;background:#3B1219;color:#FB7185;justify-content:center">${ico('repaso')}</span>
        <span style="flex:1"><b style="display:block;font-size:17px;font-weight:900">Repaso de errores</b><small class="sub" style="font-size:13px">${textoRepaso()}</small></span>
        ${ico('chev', { cls: 'chev' })}
      </button>` : ''}
      ${instalable() ? `<button class="card fila" data-instalar style="width:100%;text-align:left;border:2px solid #4C1D95;background:#1E1636">
        <span style="font-size:30px">📲</span>
        <span style="flex:1"><b style="display:block;font-size:16px;font-weight:900">Instala MedApp</b><small class="sub" style="font-size:13px">Pantalla completa y sin internet</small></span>
        ${ico('chev', { cls: 'chev' })}
      </button>` : ''}
      <div class="seccion">Practica por sistema</div>
      <div class="chips">
        ${lista.map((x) => `<button class="chip" data-sis="${x.id}"><span class="punto" style="background:${x.color}"></span>${esc(x.nombre)}</button>`).join('')}
      </div>`;

    cont.querySelector('[data-reto]').addEventListener('click', abrirReto);
    cont.querySelector('[data-instalar]')?.addEventListener('click', instrucciones);
    cont.querySelector('[data-racha]').addEventListener('click', () => nav.cambiarTab('racha'));
    cont.querySelector('[data-vidas]').addEventListener('click', () => {
      const ms = store.siguienteVidaMs();
      toast(ms ? `❤️ ${store.estado().vidas}/${store.VIDAS} · siguiente vida en ${mmss(ms)}` : `❤️ Vidas llenas (${store.estado().vidas}). Se usan en el reto y el simulacro.`);
    });
    cont.querySelector('[data-cofre]')?.addEventListener('click', (e) => {
      abrirCofre(e.currentTarget);
      pintar();
    });
    cont.querySelectorAll('[data-sis]').forEach((b) => b.addEventListener('click', () => nav.abrir(vistaSistema, b.dataset.sis)));
    cont.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => irA(b.dataset.ir)));
  }

  pintar();
  return { el, onShow: pintar };
}

function textoRepaso() {
  const n = store.erroresPendientes().length;
  if (n) return `${n} para hoy · vuelven a los 1, 3 y 7 días`;
  const p = store.proximoRepaso();
  if (!p) return 'Sin pendientes';
  const d = Math.round((new Date(p + 'T12:00:00') - new Date(store.fechaHoy() + 'T12:00:00')) / 86400000);
  return `Al día ✓ · el siguiente repaso ${d <= 1 ? 'es mañana' : `en ${d} días`}`;
}

function instalable() {
  return !(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone);
}

export function instrucciones() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const sh = hoja(`<h2>📲 Instala MedApp</h2>
    <div class="exp">${ios
      ? '1. Abre esta página en <b>Safari</b>.<br>2. Toca el botón <b>Compartir</b> (el cuadrito con flecha hacia arriba).<br>3. Elige <b>Agregar a pantalla de inicio</b> y luego <b>Agregar</b>.'
      : '1. Abre esta página en <b>Chrome</b>.<br>2. Toca el menú <b>⋮</b> (arriba a la derecha).<br>3. Elige <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.'}
    <br><br>Se abre en pantalla completa, como app normal, y funciona sin internet.</div>
    <button class="btn" data-x>Entendido</button>`);
  sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
}

export async function irA(dest) {
  if (dest === 'casos') nav.abrir(vistaCasosLista);
  if (dest === 'quien') nav.abrir(vistaQuienSoy, null);
  if (dest === 'mnemo') nav.abrir(vistaFlash, { filtro: 'mnemotecnia' });
  if (dest === 'flash') nav.abrir(vistaFlash, { filtro: 'todas' });
  if (dest === 'repaso') {
    const qs = await preguntasRepaso();
    nav.abrir(vistaQuiz, { titulo: 'Repaso de errores', preguntas: qs, modo: 'repaso' });
  }
  if (dest === 'mini') nav.abrir(vistaQuiz, { titulo: 'Mini-reto', preguntas: await elegir(await todosLosCasos(), 3), modo: 'mini' });
  if (['contrarreloj', 'scores', 'ordenar', 'paciente', 'estudio'].includes(dest)) abrirJuego(dest);
  if (dest === 'reto') abrirReto();
  if (dest === 'simulacro') abrirSimulacro();
}
