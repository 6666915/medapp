import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, ico, llamaSVG, hoja, confeti, xpPop, toast, mmss } from '../ui.js';
import { sistemas, todosLosCasos, barajar, rng } from '../content.js';
import { miMascota, animoMascota, procesarEventos } from './comun.js';
import { vistaQuiz, preguntasRepaso } from './quiz.js';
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
    } else nav.abrir(vistaQuiz, { titulo: 'Mini-reto', preguntas: barajar(await todosLosCasos()).slice(0, 3), modo: 'mini' });
  }));
}

export async function abrirReto() {
  if (store.retoHoy()) {
    const r = store.retoHoy();
    const sh = hoja(`<h2>🎯 Reto de hoy completado</h2><div class="exp">Sacaste ${r.aciertos}/${r.total}. Mañana hay uno nuevo. Mientras, prueba un simulacro, practica por sistema o repasa tus errores.</div><button class="btn" data-x>Va</button>`);
    sh.querySelector('[data-x]').addEventListener('click', () => sh.cerrar());
    return;
  }
  if (store.estado().vidas === 0) return sinVidas();
  const casos = await todosLosCasos();
  const preguntas = barajar(casos, rng('reto-' + store.fechaHoy())).slice(0, 5);
  nav.abrir(vistaQuiz, { titulo: 'Reto del día', preguntas, modo: 'reto' });
}

export async function abrirSimulacro() {
  if (store.estado().vidas === 0) return sinVidas();
  const casos = await todosLosCasos();
  nav.abrir(vistaQuiz, { titulo: 'Simulacro', preguntas: barajar(casos).slice(0, 15), modo: 'simulacro' });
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
          <div class="tit">${reto ? `Completado · ${reto.aciertos}/${reto.total}` : '5 casos mixtos · usa vidas'}</div>
        </div>
        <div class="boton">${ico(reto ? 'check' : 'play', { fill: !reto, size: 22, sw: 3 })}</div>
      </button>
      ${store.cofreDisponible() ? `<button class="card fila" data-cofre style="width:100%;text-align:left;border:2px solid #574A12;background:#211D0E">
        <span style="font-size:34px;animation:bob 1.6s ease-in-out infinite;display:inline-block">🎁</span>
        <span style="flex:1"><b style="display:block;font-size:17px;font-weight:900;color:#FDE047">Cofre diario</b><small class="sub" style="font-size:13px">Tócalo para abrirlo</small></span>
        ${ico('chev', { cls: 'chev' })}
      </button>` : ''}
      <div class="grid2">
        <button class="tile" data-ir="casos" style="background:#BE123C;box-shadow:0 5px 0 #881337">${ico('steto', { size: 32 })}<b>Casos clínicos</b></button>
        <button class="tile" data-ir="quien" style="background:#1D4ED8;box-shadow:0 5px 0 #1E3A8A;animation-delay:.06s">${ico('pregunta', { size: 32 })}<b>¿Quién soy?</b></button>
        <button class="tile" data-ir="mnemo" style="background:#C2410C;box-shadow:0 5px 0 #7C2D12;animation-delay:.12s">${ico('foco', { size: 32 })}<b>Mnemotecnias</b></button>
        <button class="tile" data-ir="flash" style="background:#6D28D9;box-shadow:0 5px 0 #4C1D95;animation-delay:.18s">${ico('cartas', { size: 32 })}<b>Flashcards</b></button>
      </div>
      ${s.errores.length ? `<button class="card fila" data-ir="repaso" style="width:100%;text-align:left">
        <span class="fila" style="width:42px;height:42px;border-radius:14px;background:#3B1219;color:#FB7185;justify-content:center">${ico('repaso')}</span>
        <span style="flex:1"><b style="display:block;font-size:17px;font-weight:900">Repaso de errores</b><small class="sub" style="font-size:13px">${s.errores.length} ${s.errores.length === 1 ? 'pregunta pendiente' : 'preguntas pendientes'}</small></span>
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
  if (dest === 'mini') nav.abrir(vistaQuiz, { titulo: 'Mini-reto', preguntas: barajar(await todosLosCasos()).slice(0, 3), modo: 'mini' });
  if (dest === 'reto') abrirReto();
  if (dest === 'simulacro') abrirSimulacro();
}
