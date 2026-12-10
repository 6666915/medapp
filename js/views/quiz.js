import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, texto, ico, barraNav, hoja, confeti, xpPop, vibrar, mmss, toast } from '../ui.js';
import { barajar, todosLosCasos, buscarPregunta, sistemas, elegir } from '../content.js';
import { miMascota, procesarEventos, LETRAS } from './comun.js';
import { BETA } from '../config.js';
import { sonar } from '../sonido.js';
import { imagenResultado, compartirCanvas } from '../compartir.js';

const MODOS = {
  practica: { vidas: false, comodines: false, xp: 10 },
  reto: { vidas: true, comodines: true, xp: 15, bonus: 30 },
  simulacro: { vidas: false, comodines: false, xp: 12, examen: true, segundos: 75 },
  repaso: { vidas: false, comodines: false, xp: 8 },
  mini: { vidas: false, comodines: false, xp: 5 },
  rescate: { vidas: false, comodines: false, xp: 5 }
};

let nombresSistema = {};
sistemas().then((l) => l.forEach((s) => (nombresSistema[s.id] = s)));

export function vistaQuiz({ titulo, preguntas, modo = 'practica', sinVidas: gratis = false }) {
  const cfg = { ...MODOS[modo], ...(gratis ? { vidas: false } : {}) };
  const derecha = cfg.vidas ? '<div class="vidas" data-vidas></div>' : cfg.examen ? '<div class="vidas reloj" data-reloj></div>' : '';
  const el = h(`<div class="vista">${barraNav(titulo, derecha)}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  const vidasEl = el.querySelector('[data-vidas]');
  const relojEl = el.querySelector('[data-reloj]');
  let i = 0, aciertos = 0, combo = 0, mejorCombo = 0, xpGanada = 0, saltadas = 0;
  let enPausa = false, terminado = false;
  let usados = new Set();
  const lista = preguntas.slice();
  const marcas = lista.map(() => null);
  const elegidas = lista.map(() => null);
  let restante = cfg.examen ? lista.length * cfg.segundos : 0;
  let timer = null;

  function pintarVidas(golpe) {
    if (!vidasEl) return;
    vidasEl.innerHTML = `${ico('corazon', { fill: true, size: 22 })}${store.estado().vidas}`;
    if (golpe) {
      vidasEl.classList.remove('golpe');
      void vidasEl.offsetWidth;
      vidasEl.classList.add('golpe');
    }
  }

  function pintarReloj() {
    if (!relojEl) return;
    relojEl.innerHTML = `${ico('reloj', { size: 20 })}${mmss(restante * 1000)}`;
    relojEl.classList.toggle('poco', restante <= 60);
  }

  function arrancarReloj() {
    if (!cfg.examen || timer) return;
    timer = setInterval(() => {
      if (!el.isConnected) { clearInterval(timer); return; }
      restante--;
      pintarReloj();
      if (restante <= 10 && restante > 0) sonar('tic');
      if (restante <= 0) {
        clearInterval(timer);
        toast(`${ico('reloj', { size: 20 })} ¡Se acabó el tiempo!`);
        terminar();
      }
    }, 1000);
  }

  function render() {
    const q = lista[i];
    const s = nombresSistema[q.sistema];
    const orden = barajar(q.opciones.map((t, k) => ({ t, k })));
    const com = store.estado().comodines;
    usados = new Set();
    cont.innerHTML = `
      <div class="juego-top">
        <div class="barra"><i style="width:${(i / lista.length) * 100}%;animation:none"></i></div>
        <span class="sub" style="font-size:14px">${i + 1}/${lista.length}</span>
      </div>
      <div class="entre">
        <span class="etiq" style="color:${s?.color || '#5EEAD4'}">${esc(s?.corto || '')} · ${esc(q.titulo)}</span>
        ${combo >= 2 && !cfg.examen ? `<span class="combo">⚡ Combo x${combo}</span>` : ''}
      </div>
      <div class="card vineta">${texto(q.caso)}</div>
      <div class="pregunta">${esc(q.pregunta)}</div>
      <div data-pista></div>
      <div class="opciones">
        ${orden.map((o, n) => `<button class="opcion" data-k="${o.k}"><span class="letra">${LETRAS[n]}</span><span>${esc(o.t)}</span></button>`).join('')}
      </div>
      ${cfg.comodines ? `<div class="comodines">
        <button class="comodin" data-c="mitad" ${com.mitad ? '' : 'disabled'}>${ico('mitad', { size: 22 })}50/50 <span class="n">×${com.mitad}</span></button>
        <button class="comodin" data-c="pista" ${com.pista ? '' : 'disabled'}>${ico('foco', { size: 22 })}Pista del R4 <span class="n">×${com.pista}</span></button>
        <button class="comodin" data-c="saltar" ${com.saltar ? '' : 'disabled'}>${ico('saltar', { size: 22 })}Saltar <span class="n">×${com.saltar}</span></button>
      </div>` : ''}
      ${cfg.examen ? `<div class="sub" style="text-align:center">Modo examen: verás las respuestas al final.</div>` : ''}`;
    cont.scrollTop = 0;
    cont.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => responder(q, b)));
    cont.querySelectorAll('.comodin').forEach((b) => b.addEventListener('click', () => usar(q, b.dataset.c)));
  }

  function usar(q, c) {
    if (usados.has(c) || !store.usarComodin(c)) return;
    usados.add(c);
    vibrar();
    sonar('tap');
    if (c === 'mitad') {
      const malas = [...cont.querySelectorAll('.opcion')].filter((b) => +b.dataset.k !== q.correcta);
      barajar(malas).slice(0, 2).forEach((b) => { b.classList.add('tachada'); b.disabled = true; });
    } else if (c === 'pista') {
      cont.querySelector('[data-pista]').innerHTML = `<div class="pista-box">💡 <b>Pista del R4:</b> ${esc(q.pista || 'Lee con calma la viñeta: la respuesta está en el dato más llamativo.')}</div>`;
    } else if (c === 'saltar') {
      saltadas++;
      combo = 0;
      siguiente();
      return;
    }
    cont.querySelectorAll('.comodin').forEach((b) => {
      const n = store.estado().comodines[b.dataset.c];
      b.querySelector('.n').textContent = '×' + n;
      b.disabled = !n || usados.has(b.dataset.c);
    });
  }

  function responder(q, boton) {
    if (terminado) return;
    const k = +boton.dataset.k;
    const ok = k === q.correcta;
    marcas[i] = ok;
    elegidas[i] = k;
    cont.querySelectorAll('.opcion').forEach((b) => (b.disabled = true));
    cont.querySelectorAll('.comodin').forEach((b) => (b.disabled = true));
    store.registrarRespuesta(q.id, ok, { modo, combo: ok ? combo + 1 : 0 });
    if (ok) aciertos++;

    if (cfg.examen) {
      boton.classList.add('marcada');
      sonar('tap');
      vibrar(10);
      if (ok) { xpGanada += cfg.xp; store.sumarXP(cfg.xp); }
      setTimeout(siguiente, 260);
      return;
    }

    cont.querySelectorAll('.opcion').forEach((b) => { if (+b.dataset.k === q.correcta) b.classList.add('ok'); });
    let ganado = 0;
    if (ok) {
      combo++;
      mejorCombo = Math.max(mejorCombo, combo);
      ganado = cfg.xp + (combo >= 3 ? 5 : 0);
      xpGanada += ganado;
      vibrar(15);
      sonar('bien');
    } else {
      boton.classList.add('mal');
      combo = 0;
      vibrar([30, 40, 30]);
      sonar('mal');
    }
    if (ganado) {
      store.sumarXP(ganado);
      xpPop(ganado, boton);
    }
    let sinVidas = false;
    if (!ok && cfg.vidas) {
      sinVidas = store.perderVida() === 0;
      pintarVidas(true);
    }
    setTimeout(() => mostrarExplicacion(q, ok, ganado, sinVidas), ok ? 220 : 380);
  }

  function hojaExplicacion(q, ok, { ganado = 0, boton = '', elegida = null } = {}) {
    return hoja(`
      <h2 style="color:${ok ? '#4ADE80' : '#FB7185'}">${ico(ok ? 'check' : 'equis', { size: 28, sw: 3 })}${frase(ok)}</h2>
      ${!ok && elegida !== null ? `<div style="font-size:15px;color:#FDA4AF;font-weight:700">Elegiste: ${esc(q.opciones[elegida])}</div>` : ''}
      ${ok ? '' : `<div style="font-weight:800;font-size:15px">Respuesta correcta: <span style="color:#4ADE80">${esc(q.opciones[q.correcta])}</span></div>`}
      <div class="exp">${texto(q.explicacion)}</div>
      ${ganado ? `<div class="fila" style="font-weight:900;color:#FDE047">+${ganado} XP${combo >= 3 ? ' · ⚡ bonus de combo' : ''}</div>` : ''}
      ${BETA ? `<div class="codigo">${esc(q.id)}</div>` : ''}
      ${boton}`, { cerrable: !boton });
  }

  function mostrarExplicacion(q, ok, ganado, sinVidas) {
    const sheet = hojaExplicacion(q, ok, {
      ganado,
      boton: `<button class="btn ${ok ? '' : 'rojo'}" data-sig>${sinVidas ? 'Ver opciones' : i + 1 < lista.length ? 'Continuar' : 'Ver resultado'}</button>`
    });
    sheet.classList.add(ok ? 'bien' : 'malo');
    sheet.querySelector('[data-sig]').addEventListener('click', () => {
      sheet.cerrar();
      if (modo === 'rescate') return finRescate(ok);
      if (sinVidas) return sinVidasHoja();
      siguiente();
    });
    procesarEventos();
  }

  function frase(ok) {
    const b = ['¡Exacto!', '¡Bien diagnosticado!', '¡Eso, doc!', '¡Correcto!', '¡Lo sabías!'];
    const m = ['Casi…', 'Esta no era', 'Ups, repasemos', 'No pasa nada'];
    const a = ok ? b : m;
    return a[Math.floor(Math.random() * a.length)];
  }

  function siguiente() {
    if (terminado) return;
    i++;
    if (i < lista.length) render();
    else terminar();
  }

  function sinVidasHoja() {
    enPausa = true;
    const sheet = hoja(`
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">
        ${miMascota('triste', 110)}
        <h2 style="justify-content:center">Te quedaste sin vidas</h2>
        <div class="sub">Recupera una para seguir</div>
      </div>
      <button class="btn" data-op="rescate">${ico('repaso')}Repasa un error · +1 ❤️</button>
      <button class="btn sec" data-op="mini">${ico('diana')}Mini-reto: 3 seguidas · +1 ❤️</button>
      <div class="sub" style="text-align:center" data-espera>${ico('reloj', { size: 16 })} Siguiente vida en ${mmss(store.siguienteVidaMs())}</div>
      <button class="btn sec" data-op="salir">Terminar aquí y ver resultado</button>`, { cerrable: false });
    const t = setInterval(() => {
      const ms = store.siguienteVidaMs();
      const e = sheet.querySelector('[data-espera]');
      if (e) e.innerHTML = `${ico('reloj', { size: 16 })} Siguiente vida en ${mmss(ms)}`;
      if (store.estado().vidas > 0) {
        clearInterval(t);
        sheet.cerrar();
        reanudar();
      }
    }, 1000);
    sheet.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', async () => {
      clearInterval(t);
      sheet.cerrar();
      const op = b.dataset.op;
      if (op === 'salir') { enPausa = false; return terminar(); }
      if (op === 'rescate') nav.abrir(vistaQuiz, { titulo: 'Recupera una vida', preguntas: await preguntaRescate(), modo: 'rescate' });
      if (op === 'mini') nav.abrir(vistaQuiz, { titulo: 'Mini-reto', preguntas: await elegir(await todosLosCasos(), 3), modo: 'mini' });
    }));
  }

  function reanudar() {
    enPausa = false;
    pintarVidas();
    toast(`${ico('corazon', { fill: true, size: 20 })} ¡Seguimos! Tienes ${store.estado().vidas} ${store.estado().vidas === 1 ? 'vida' : 'vidas'}`);
    siguiente();
  }

  function finRescate(ok) {
    if (ok) {
      store.ganarVida();
      confeti(40);
      toast(`${ico('corazon', { fill: true, size: 20 })} ¡Recuperaste una vida!`);
    } else toast('Casi… intenta otra vez');
    nav.atras();
  }

  function resumenSistemas() {
    const por = {};
    lista.forEach((q, n) => {
      const k = q.sistema;
      por[k] = por[k] || { bien: 0, total: 0 };
      por[k].total++;
      if (marcas[n]) por[k].bien++;
    });
    return Object.entries(por).sort((a, b) => a[1].bien / a[1].total - b[1].bien / b[1].total).map(([k, v]) => {
      const s = nombresSistema[k];
      const p = v.bien / v.total;
      return `<div class="fila" style="gap:10px"><span style="flex:1;font-weight:800">${esc(s?.nombre || k)}</span>
        <span class="barra" style="width:38%;height:8px"><i style="width:${p * 100}%;background:${p >= 0.7 ? '#4ADE80' : p >= 0.4 ? '#FDE047' : '#FB7185'};animation:none"></i></span>
        <b style="width:44px;text-align:right">${v.bien}/${v.total}</b></div>`;
    }).join('');
  }

  function terminar() {
    if (terminado) return;
    terminado = true;
    clearInterval(timer);
    if (modo === 'reto') {
      store.terminarReto(aciertos, lista.length, marcas);
      store.sumarXP(cfg.bonus);
      xpGanada += cfg.bonus;
    }
    if (modo === 'mini') {
      if (aciertos === lista.length) {
        store.ganarVida();
        toast(`${ico('corazon', { fill: true, size: 20 })} ¡Mini-reto superado! +1 vida`);
      } else toast('Necesitas las 3 correctas para ganar la vida');
    }
    if (cfg.examen) {
      const cal = Math.round((aciertos / lista.length) * 100);
      if (store.record('simulacro', cal)) store.darLogro('simulacro');
      if (cal >= 90) store.darLogro('simulacro90');
      store.contarJuego('simulacro');
    }
    const contestadas = marcas.filter((m) => m !== null).length;
    const total = cfg.examen ? lista.length : Math.max(1, contestadas);
    const pct = total ? aciertos / total : 0;
    const est = pct >= 0.8 ? 'fiesta' : 'feliz';
    const tituloFin = pct === 1 ? '¡Perfecto!' : pct >= 0.8 ? '¡Excelente guardia!' : pct >= 0.5 ? '¡Bien hecho!' : 'Cada error es un caso aprendido';
    const sub = pct >= 0.5 ? '' : 'Repasa las explicaciones y vuelve a intentarlo: así se aprende.';
    if (pct >= 0.8) { confeti(); sonar('fin'); }
    const fallas = store.erroresPendientes().length;
    const cal = Math.round(pct * 100);
    cont.innerHTML = `
      <div class="resultado">
        ${miMascota(est, 150)}
        <div class="big">${cfg.examen ? `Calificación: ${cal}` : tituloFin}</div>
        ${cfg.examen ? `<div class="sub">${tituloFin}${restante <= 0 ? ' · se acabó el tiempo' : ` · te sobraron ${mmss(restante * 1000)}`}</div>` : sub ? `<div class="sub" style="text-align:center">${sub}</div>` : ''}
        <div class="stats3">
          <div class="stat"><b style="color:#4ADE80">${aciertos}/${lista.length}</b><small>Correctas</small></div>
          <div class="stat"><b style="color:#FDE047">+${xpGanada}</b><small>XP</small></div>
          ${cfg.examen ? `<div class="stat"><b style="color:#93C5FD">${store.estado().records.simulacro || cal}</b><small>Tu récord</small></div>` : `<div class="stat"><b style="color:#FDBA74">x${mejorCombo}</b><small>Mejor combo</small></div>`}
        </div>
        ${modo === 'reto' ? `<div class="card" style="width:100%;font-weight:800">🎯 Reto del día completado · bonus +${cfg.bonus} XP</div>
          <div class="marcas">${marcas.map((m) => `<span class="${m === null ? '' : m ? 'si' : 'no'}">${m === null ? '–' : m ? '✓' : '✗'}</span>`).join('')}</div>` : ''}
        ${cfg.examen ? `<div class="card" style="width:100%;display:flex;flex-direction:column;gap:12px"><b>Por sistema</b>${resumenSistemas()}</div>` : ''}
      </div>
      ${cfg.examen ? `<div class="seccion">Revisa tus respuestas</div><div class="lista">${lista.map((q, n) => `<button class="item" data-rev="${n}">
          <span class="ic" style="background:var(--card2)">${marcas[n] === null ? '<span style="color:#6B7686;font-weight:900">–</span>' : marcas[n] ? `<span class="estado-ok">${ico('check', { sw: 3 })}</span>` : `<span class="estado-mal">${ico('equis', { sw: 3 })}</span>`}</span>
          <span class="tx"><b>${esc(q.titulo)}</b><small>${esc(q.pregunta)}</small></span>${ico('chev', { cls: 'chev' })}</button>`).join('')}</div>` : ''}
      ${modo === 'reto' ? `<button class="btn sec" data-compartir>${ico('compartir')}Compartir mi resultado</button>` : ''}
      ${fallas && modo !== 'repaso' ? `<button class="btn sec" data-rep>${ico('repaso')}Repasar mis errores (${fallas})</button>` : ''}
      <button class="btn" data-fin>Listo</button>`;
    cont.scrollTop = 0;
    cont.querySelector('[data-fin]').addEventListener('click', () => nav.atras());
    cont.querySelector('[data-rep]')?.addEventListener('click', async () => {
      nav.reemplazar(vistaQuiz, { titulo: 'Repaso de errores', preguntas: await preguntasRepaso(), modo: 'repaso' });
    });
    cont.querySelector('[data-compartir]')?.addEventListener('click', () => compartirReto(marcas, aciertos, lista.length));
    cont.querySelectorAll('[data-rev]').forEach((b) => b.addEventListener('click', () => {
      const n = +b.dataset.rev;
      const sh = hojaExplicacion(lista[n], !!marcas[n], { elegida: elegidas[n] });
      sh.classList.add(marcas[n] ? 'bien' : 'malo');
    }));
    procesarEventos({ sinConfeti: pct < 0.5 });
  }

  pintarVidas();
  pintarReloj();
  if (lista.length) { render(); arrancarReloj(); }
  else cont.innerHTML = `<div class="vacio"><b>No hay preguntas aquí todavía</b></div>`;

  return {
    el,
    juego: true,
    onShow() {
      pintarVidas();
      if (enPausa && store.estado().vidas > 0) reanudar();
      else if (enPausa) sinVidasHoja();
    },
    onHide() {}
  };
}

export function compartirReto(marcas, aciertos, total) {
  const s = store.estado();
  const cv = imagenResultado({ titulo: 'Reto del día', aciertos, total, marcas, racha: s.ultimaMeta === store.fechaHoy() ? s.racha : 0, nombre: s.perfil?.nombre || '' });
  compartirCanvas(cv, `Saqué ${aciertos}/${total} en el Reto del día de MedApp ${marcas.map((m) => (m ? '🟩' : '🟥')).join('')}`);
}

export async function preguntasRepaso() {
  let ids = store.erroresPendientes();
  if (!ids.length) ids = store.estado().errores;
  const qs = await Promise.all(ids.map(buscarPregunta));
  return barajar(qs.filter(Boolean)).slice(0, 10);
}

async function preguntaRescate() {
  const qs = await preguntasRepaso();
  if (qs.length) return qs.slice(0, 1);
  return elegir(await todosLosCasos(), 1);
}
