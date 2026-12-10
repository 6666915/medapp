import * as store from '../store.js';
import * as nav from '../nav.js';
import { h, esc, texto, ico, barraNav, hoja, confeti, vibrar, toast } from '../ui.js';
import { barajar, rng, sistemas } from '../content.js';
import { miMascota, procesarEventos, LETRAS } from './comun.js';
import { sonar } from '../sonido.js';
import { ecg } from '../ecg.js';
import { BETA } from '../config.js';

const cache = {};
async function datos(nombre) {
  if (!cache[nombre]) cache[nombre] = (await (await fetch(`data/juegos/${nombre}.json`)).json())[nombre];
  return cache[nombre];
}

let colores = {};
sistemas().then((l) => l.forEach((s) => (colores[s.id] = s)));
const ETIQ = { neuro: 'Neurología', infecto: 'Infectología', cirugia: 'Cirugía', inmuno: 'Urgencias' };
const etiqueta = (s) => `<span class="etiq" style="color:${colores[s]?.color || '#5EEAD4'}">${esc(colores[s]?.corto || ETIQ[s] || '')}</span>`;

export const JUEGOS = [
  { id: 'paciente', nombre: 'Paciente del día', desc: 'Un caso por etapas, cada día uno nuevo', icono: 'paciente', color: '#F472B6' },
  { id: 'contrarreloj', nombre: 'Contrarreloj', desc: '60 segundos de verdadero o falso', icono: 'rayo', color: '#FDE047' },
  { id: 'estudio', nombre: 'Interpreta el estudio', desc: 'ECG, gasometrías y laboratorios', icono: 'onda', color: '#F87171' },
  { id: 'scores', nombre: 'Calcula el score', desc: 'CURB-65, Wells, Child-Pugh, Glasgow…', icono: 'calc', color: '#60A5FA' },
  { id: 'ordenar', nombre: 'Ordena el manejo', desc: 'Pon los pasos en el orden correcto', icono: 'lista', color: '#34D399' }
];

export function abrirJuego(id) {
  const v = { contrarreloj: vistaContrarreloj, scores: vistaScores, ordenar: vistaOrdenar, paciente: vistaPaciente, estudio: vistaEstudio }[id];
  if (v) nav.abrir(v);
}

function finJuego(cont, { titulo, sub = '', stats, xp, juego, record, otra, extra = '' }) {
  store.contarJuego(juego);
  if (xp) store.sumarXP(xp);
  const nuevo = record != null && store.record(juego, record);
  const bueno = stats.bueno;
  if (bueno) { confeti(); sonar('fin'); }
  cont.innerHTML = `
    <div class="resultado">
      ${miMascota(bueno ? 'fiesta' : 'feliz', 140)}
      <div class="big">${titulo}</div>
      ${sub ? `<div class="sub" style="text-align:center">${sub}</div>` : ''}
      ${nuevo ? `<div class="pill" style="color:#FDE047">🏆 ¡Nuevo récord!</div>` : ''}
      <div class="stats3">${stats.items.map(([v, l, c]) => `<div class="stat"><b style="color:${c}">${v}</b><small>${l}</small></div>`).join('')}</div>
    </div>
    ${extra}
    ${otra ? `<button class="btn" data-otra>${ico('repaso')}Jugar otra vez</button>` : ''}
    <button class="btn ${otra ? 'sec' : ''}" data-fin>Listo</button>`;
  cont.scrollTop = 0;
  cont.querySelector('[data-fin]').addEventListener('click', () => nav.atras());
  cont.querySelector('[data-otra]')?.addEventListener('click', otra);
  procesarEventos({ sinConfeti: !bueno });
}

function hojaExp(ok, titulo, cuerpo, onSig, textoBtn = 'Continuar', codigo = '') {
  const sh = hoja(`<h2 style="color:${ok ? '#4ADE80' : '#FB7185'}">${ico(ok ? 'check' : 'equis', { size: 28, sw: 3 })}${esc(titulo)}</h2>
    ${cuerpo}
    ${BETA && codigo ? `<div class="codigo">${esc(codigo)}</div>` : ''}
    <button class="btn ${ok ? '' : 'rojo'}" data-sig>${textoBtn}</button>`, { cerrable: false });
  sh.classList.add(ok ? 'bien' : 'malo');
  sh.querySelector('[data-sig]').addEventListener('click', () => { sh.cerrar(); onSig(); });
  procesarEventos();
  return sh;
}

/* ───────── Contrarreloj ───────── */
export function vistaContrarreloj() {
  const el = h(`<div class="vista">${barraNav('Contrarreloj', '<div class="vidas reloj" data-t></div>')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  const tEl = el.querySelector('[data-t]');
  let timer = null;

  async function intro() {
    clearInterval(timer);
    tEl.innerHTML = '';
    const rec = store.estado().records.contrarreloj || 0;
    cont.innerHTML = `
      <div class="resultado">
        <div style="font-size:64px">⚡</div>
        <div class="big">Contrarreloj</div>
        <div class="sub" style="text-align:center">60 segundos. Responde verdadero o falso lo más rápido que puedas.<br>Cada acierto suma 1 punto; cada error te quita 3 segundos.</div>
        <div class="pill" style="color:#FDE047">🏆 Tu récord: ${rec}</div>
      </div>
      <button class="btn" data-go>${ico('play', { fill: true, size: 20 })}¡Empezar!</button>`;
    cont.querySelector('[data-go]').addEventListener('click', jugar);
  }

  async function jugar() {
    const todo = barajar(await datos('rapidas'));
    let n = 0, puntos = 0, errores = 0, restante = 60, bloqueado = false;
    const fallas = [];
    cont.innerHTML = `
      <div class="cronometro" data-c>60</div>
      <div class="barra" style="height:10px"><i data-b style="width:100%;animation:none;transition:width 1s linear"></i></div>
      <div class="entre"><span data-e></span><span class="pill" style="color:#4ADE80" data-p>0 pts</span></div>
      <div class="card afirmacion" data-a></div>
      <div class="vf"><button class="btn v" data-r="1">${ico('check', { sw: 3 })}Verdadero</button><button class="btn f" data-r="0">${ico('equis', { sw: 3 })}Falso</button></div>`;
    const aEl = cont.querySelector('[data-a]'), cEl = cont.querySelector('[data-c]'), bEl = cont.querySelector('[data-b]');
    const mostrar = () => {
      const q = todo[n % todo.length];
      cont.querySelector('[data-e]').innerHTML = etiqueta(q.sistema);
      aEl.className = 'card afirmacion sal';
      aEl.textContent = q.texto;
    };
    const pintar = () => {
      cEl.textContent = Math.max(0, restante);
      cEl.classList.toggle('poco', restante <= 10);
      bEl.style.width = (Math.max(0, restante) / 60) * 100 + '%';
      tEl.innerHTML = `${ico('reloj', { size: 20 })}${Math.max(0, restante)}s`;
    };
    mostrar(); pintar();
    timer = setInterval(() => {
      if (!el.isConnected) return clearInterval(timer);
      restante--; pintar();
      if (restante <= 5 && restante > 0) sonar('tic');
      if (restante <= 0) terminar();
    }, 1000);
    cont.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
      if (bloqueado || restante <= 0) return;
      const q = todo[n % todo.length];
      const ok = (b.dataset.r === '1') === q.v;
      bloqueado = true;
      if (ok) { puntos++; sonar('bien'); vibrar(10); aEl.classList.add('bien'); }
      else { errores++; restante = Math.max(0, restante - 3); pintar(); sonar('mal'); vibrar([20, 30, 20]); aEl.classList.add('mal'); fallas.push(q); }
      cont.querySelector('[data-p]').textContent = `${puntos} pts`;
      setTimeout(() => { bloqueado = false; n++; if (restante > 0) mostrar(); else terminar(); }, ok ? 220 : 420);
    }));
    function terminar() {
      if (!timer) return;
      clearInterval(timer); timer = null;
      tEl.innerHTML = '';
      if (puntos >= 15) store.darLogro('rayo');
      finJuego(cont, {
        titulo: `${puntos} puntos`,
        sub: puntos >= 15 ? '¡Velocidad de residente!' : puntos >= 8 ? '¡Bien! Ya casi rompes tu récord.' : 'Calienta motores y vuelve a intentarlo.',
        stats: { bueno: puntos >= 10, items: [[puntos, 'Aciertos', '#4ADE80'], [errores, 'Errores', '#FB7185'], [`+${puntos * 2}`, 'XP', '#FDE047']] },
        xp: puntos * 2, juego: 'contrarreloj', record: puntos, otra: jugar,
        extra: fallas.length ? `<div class="seccion">Lo que fallaste</div><div class="lista">${fallas.map((q) => `<div class="item" style="cursor:default"><span class="tx"><b>${esc(q.texto)}</b><small style="color:${q.v ? '#4ADE80' : '#FB7185'}">${q.v ? 'Verdadero' : 'Falso'} · ${esc(q.exp)}</small></span></div>`).join('')}</div>` : ''
      });
    }
  }

  intro();
  return { el, juego: true };
}

/* ───────── Calcula el score ───────── */
export function vistaScores() {
  const el = h(`<div class="vista">${barraNav('Calcula el score')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  let lista = [], i = 0, aciertos = 0;

  async function iniciar() {
    lista = barajar(await datos('scores')).slice(0, 6);
    i = 0; aciertos = 0;
    render();
  }

  function render() {
    const q = lista[i];
    const orden = barajar(q.opciones.map((t, k) => ({ t, k })));
    cont.innerHTML = `
      <div class="juego-top"><div class="barra"><i style="width:${(i / lista.length) * 100}%;animation:none"></i></div><span class="sub" style="font-size:14px">${i + 1}/${lista.length}</span></div>
      <div class="entre">${etiqueta(q.sistema)}<span class="pill" style="color:#93C5FD;font-size:14px">${ico('calc', { size: 18 })}${esc(q.score)}</span></div>
      <div class="card vineta">${texto(q.caso)}</div>
      <div class="pregunta">¿Cuántos puntos tiene en ${esc(q.score)}?</div>
      <div class="opciones" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        ${orden.map((o) => `<button class="opcion" data-k="${o.k}" style="justify-content:center;font-size:24px;font-weight:900">${esc(o.t)}</button>`).join('')}
      </div>`;
    cont.scrollTop = 0;
    cont.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => {
      const ok = +b.dataset.k === q.correcta;
      cont.querySelectorAll('.opcion').forEach((x) => { x.disabled = true; if (+x.dataset.k === q.correcta) x.classList.add('ok'); });
      if (ok) { aciertos++; sonar('bien'); store.sumarXP(10); } else { b.classList.add('mal'); sonar('mal'); }
      setTimeout(() => hojaExp(ok, ok ? `¡Exacto! ${q.opciones[q.correcta]} puntos` : `Eran ${q.opciones[q.correcta]} puntos`,
        `<div class="desglose">${q.desglose.map(([a, p]) => `<div><span style="${p ? '' : 'color:#6B7686'}">${esc(a)}</span><b style="${p ? '' : 'color:#6B7686'}">${p ? '+' + p : '0'}</b></div>`).join('')}</div>
         <div class="exp">${texto(q.interpretacion)}</div>`,
        () => { i++; i < lista.length ? render() : fin(); }, i + 1 < lista.length ? 'Siguiente' : 'Ver resultado', q.id), ok ? 220 : 380);
    }));
  }

  function fin() {
    if (aciertos === lista.length) store.darLogro('calculadora');
    finJuego(cont, {
      titulo: aciertos === lista.length ? '¡Calculadora humana!' : `${aciertos}/${lista.length} correctos`,
      sub: 'Los scores se repiten mucho en el examen: practícalos hasta que salgan solos.',
      stats: { bueno: aciertos >= lista.length - 1, items: [[`${aciertos}/${lista.length}`, 'Correctos', '#4ADE80'], [`+${aciertos * 10}`, 'XP', '#FDE047'], [Math.max(store.estado().records.scores || 0, aciertos), 'Récord', '#93C5FD']] },
      juego: 'scores', record: aciertos, otra: iniciar
    });
  }

  iniciar();
  return { el, juego: true };
}

/* ───────── Ordena el manejo ───────── */
export function vistaOrdenar() {
  const el = h(`<div class="vista">${barraNav('Ordena el manejo')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  let lista = [], i = 0, perfectos = 0;

  async function iniciar() {
    lista = barajar(await datos('ordenar')).slice(0, 4);
    i = 0; perfectos = 0;
    render();
  }

  function render() {
    const q = lista[i];
    const mezcla = barajar(q.pasos.map((t, k) => ({ t, k })));
    const elegidos = [];
    cont.innerHTML = `
      <div class="juego-top"><div class="barra"><i style="width:${(i / lista.length) * 100}%;animation:none"></i></div><span class="sub" style="font-size:14px">${i + 1}/${lista.length}</span></div>
      <div class="entre">${etiqueta(q.sistema)}</div>
      <div style="font-size:22px;font-weight:900">${esc(q.titulo)}</div>
      <div class="sub">${esc(q.contexto)} Toca los pasos en orden.</div>
      <div class="ranuras" data-ran>${q.pasos.map((_, n) => `<div class="ranura" data-n="${n}"><span class="num">${n + 1}</span><span></span></div>`).join('')}</div>
      <div class="lista" style="gap:8px;display:flex;flex-direction:column" data-pasos>${mezcla.map((p) => `<button class="paso" data-k="${p.k}"><span class="num">•</span><span>${esc(p.t)}</span></button>`).join('')}</div>
      <div class="fila" style="gap:10px"><button class="btn sec" data-undo style="flex:1" disabled>Deshacer</button><button class="btn" data-check style="flex:2" disabled>Revisar</button></div>`;
    cont.scrollTop = 0;
    const pintar = () => {
      cont.querySelectorAll('.ranura').forEach((r, n) => {
        const e = elegidos[n];
        r.classList.toggle('llena', e != null);
        r.lastElementChild.textContent = e != null ? q.pasos[e] : '';
      });
      cont.querySelectorAll('.paso').forEach((b) => b.classList.toggle('puesto', elegidos.includes(+b.dataset.k)));
      cont.querySelector('[data-undo]').disabled = !elegidos.length;
      cont.querySelector('[data-check]').disabled = elegidos.length !== q.pasos.length;
    };
    cont.querySelectorAll('.paso').forEach((b) => b.addEventListener('click', () => {
      const k = +b.dataset.k;
      if (elegidos.includes(k)) return;
      elegidos.push(k); sonar('tap'); vibrar(8); pintar();
    }));
    cont.querySelector('[data-undo]').addEventListener('click', () => { elegidos.pop(); pintar(); });
    cont.querySelector('[data-check]').addEventListener('click', () => {
      const bien = elegidos.filter((k, n) => k === n).length;
      const ok = bien === q.pasos.length;
      if (ok) { perfectos++; sonar('bien'); } else sonar('mal');
      store.sumarXP(bien * 3);
      cont.querySelectorAll('.ranura').forEach((r, n) => { r.style.borderColor = elegidos[n] === n ? '#22C55E' : '#F43F5E'; });
      setTimeout(() => hojaExp(ok, ok ? '¡Orden perfecto!' : `${bien} de ${q.pasos.length} en su lugar`,
        `<div class="sub">Orden correcto:</div><div style="display:flex;flex-direction:column;gap:6px">${q.pasos.map((p, n) => `<div class="paso ${elegidos[n] === n ? 'ok' : 'mal'}" style="padding:10px"><span class="num">${n + 1}</span><span>${esc(p)}</span></div>`).join('')}</div>
         <div class="exp">${texto(q.explicacion)}</div>`,
        () => { i++; i < lista.length ? render() : fin(); }, i + 1 < lista.length ? 'Siguiente' : 'Ver resultado', q.id), 350);
    });
  }

  function fin() {
    if (perfectos === lista.length) store.darLogro('protocolo');
    finJuego(cont, {
      titulo: perfectos === lista.length ? '¡Protocolo impecable!' : `${perfectos}/${lista.length} perfectos`,
      sub: 'Saber el orden salva vidas en urgencias.',
      stats: { bueno: perfectos >= lista.length - 1, items: [[`${perfectos}/${lista.length}`, 'Perfectos', '#4ADE80'], ['✓', 'Jugado', '#5EEAD4'], [Math.max(store.estado().records.ordenar || 0, perfectos), 'Récord', '#93C5FD']] },
      juego: 'ordenar', record: perfectos, otra: iniciar
    });
  }

  iniciar();
  return { el, juego: true };
}

/* ───────── Paciente del día ───────── */
export function vistaPaciente() {
  const el = h(`<div class="vista">${barraNav('Paciente del día')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');

  async function iniciar(extra = false) {
    const todos = await datos('pacientes');
    const hoyIdx = Math.floor(rng('pac-' + store.fechaHoy())() * todos.length);
    const s = store.estado();
    const hecho = s.pacienteHoy?.fecha === store.fechaHoy();
    const p = extra ? barajar(todos.filter((x) => x.id !== todos[hoyIdx].id))[0] : todos[hoyIdx];
    if (hecho && !extra) return resumenHecho(p, s.pacienteHoy);
    jugar(p, !extra);
  }

  function resumenHecho(p, r) {
    cont.innerHTML = `
      <div class="resultado">${miMascota('feliz', 130)}<div class="big">Ya atendiste al paciente de hoy</div>
      <div class="sub" style="text-align:center">${esc(p.titulo)} · ${r.aciertos}/${r.total} decisiones correctas.<br>Mañana llega uno nuevo.</div></div>
      <button class="btn" data-extra>${ico('paciente')}Atender un caso extra</button>
      <button class="btn sec" data-fin>Listo</button>`;
    cont.querySelector('[data-fin]').addEventListener('click', () => nav.atras());
    cont.querySelector('[data-extra]').addEventListener('click', () => iniciar(true));
  }

  function jugar(p, delDia) {
    const marcas = [];
    let e = 0;
    const etapas = () => `<div class="etapas">${p.etapas.map((_, n) => `<i class="${n < marcas.length ? (marcas[n] ? 'si' : 'no') : n === e ? 'ya' : ''}"></i>`).join('')}</div>`;
    const historial = () => p.etapas.slice(0, e).map((x) => `<div class="card" style="font-size:14px;font-weight:700;color:#A9B3BF;padding:10px 14px">${texto(x.dato)}</div>`).join('');
    function render() {
      const x = p.etapas[e];
      const orden = barajar(x.opciones.map((t, k) => ({ t, k })));
      cont.innerHTML = `
        ${etapas()}
        <div class="entre">${etiqueta(p.sistema)}<span class="sub" style="font-size:14px">Etapa ${e + 1} de ${p.etapas.length}</span></div>
        <div style="font-size:22px;font-weight:900">${esc(p.titulo)}</div>
        <div class="card vineta">${texto(p.intro)}</div>
        ${historial()}
        <div class="card" style="border:2px solid #F472B655;background:#2A1426;font-weight:800">${texto(x.dato)}</div>
        <div class="pregunta">${esc(x.pregunta)}</div>
        <div class="opciones">${orden.map((o, n) => `<button class="opcion" data-k="${o.k}"><span class="letra">${LETRAS[n]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
      const ops = cont.querySelector('.opciones');
      requestAnimationFrame(() => cont.scrollTo({ top: Math.max(0, ops.offsetTop - cont.clientHeight * 0.45), behavior: 'smooth' }));
      cont.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => {
        const ok = +b.dataset.k === x.correcta;
        marcas.push(ok);
        cont.querySelectorAll('.opcion').forEach((y) => { y.disabled = true; if (+y.dataset.k === x.correcta) y.classList.add('ok'); });
        if (ok) { sonar('bien'); store.sumarXP(12); } else { b.classList.add('mal'); sonar('mal'); }
        setTimeout(() => hojaExp(ok, ok ? '¡Buena decisión!' : 'No era por ahí',
          `${ok ? '' : `<div style="font-weight:800;font-size:15px">Correcto: <span style="color:#4ADE80">${esc(x.opciones[x.correcta])}</span></div>`}<div class="exp">${texto(x.explicacion)}</div>`,
          () => { e++; e < p.etapas.length ? render() : fin(); }, e + 1 < p.etapas.length ? 'Siguiente etapa' : 'Ver desenlace', `${p.id}-${e + 1}`), ok ? 220 : 380);
      }));
    }
    function fin() {
      const ac = marcas.filter(Boolean).length;
      if (delDia) store.setOpcion('pacienteHoy', { fecha: store.fechaHoy(), aciertos: ac, total: marcas.length });
      if (ac === marcas.length) store.darLogro('paciente');
      finJuego(cont, {
        titulo: ac === marcas.length ? '¡Paciente salvado!' : ac >= marcas.length / 2 ? 'Paciente estable' : 'Hay que repasar el caso',
        sub: esc(p.cierre),
        stats: { bueno: ac >= marcas.length - 1, items: [[`${ac}/${marcas.length}`, 'Decisiones', '#4ADE80'], [`+${ac * 12}`, 'XP', '#FDE047'], [delDia ? 'Hoy' : 'Extra', 'Caso', '#F9A8D4']] },
        juego: 'paciente',
        extra: `<div class="etapas">${marcas.map((m) => `<i class="${m ? 'si' : 'no'}"></i>`).join('')}</div>`
      });
    }
    render();
  }

  iniciar();
  return { el, juego: true };
}

/* ───────── Interpreta el estudio ───────── */
export function vistaEstudio() {
  const el = h(`<div class="vista">${barraNav('Interpreta el estudio')}<div class="contenido"></div></div>`);
  const cont = el.querySelector('.contenido');
  let lista = [], i = 0, aciertos = 0;

  async function iniciar(tipo = 'mix') {
    const todos = await datos('estudios');
    const base = tipo === 'mix' ? todos : todos.filter((x) => x.tipo === tipo);
    lista = barajar(base).slice(0, 6);
    i = 0; aciertos = 0;
    render();
  }

  function menu() {
    cont.innerHTML = `
      <div class="resultado"><div style="font-size:60px">🩺</div><div class="big">Interpreta el estudio</div>
      <div class="sub" style="text-align:center">Lee el trazo o los resultados y decide.</div></div>
      <button class="btn" data-t="mix">${ico('play', { fill: true, size: 20 })}Mezcla (6)</button>
      <div class="fila" style="gap:10px"><button class="btn sec" data-t="ecg" style="flex:1">${ico('onda')}Solo ECG</button><button class="btn sec" data-t="labs" style="flex:1">🧪 Solo labs</button></div>`;
    cont.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => iniciar(b.dataset.t)));
  }

  function tabla(t) {
    return `<table class="labs">${t.map(([n, v, r, f]) => `<tr><td>${esc(n)}${r ? `<br><small class="sub" style="font-size:12px">${esc(r)}</small>` : ''}</td><td class="${f === 'a' ? 'alto' : f === 'b' ? 'bajo' : ''}">${esc(v)}${f === 'a' ? ' ↑' : f === 'b' ? ' ↓' : ''}</td></tr>`).join('')}</table>`;
  }

  function render() {
    const q = lista[i];
    const orden = barajar(q.opciones.map((t, k) => ({ t, k })));
    cont.innerHTML = `
      <div class="juego-top"><div class="barra"><i style="width:${(i / lista.length) * 100}%;animation:none"></i></div><span class="sub" style="font-size:14px">${i + 1}/${lista.length}</span></div>
      <div class="card vineta">${texto(q.contexto)}</div>
      ${q.tipo === 'ecg' ? ecg(q.ritmo) : `<div class="card">${tabla(q.tabla)}</div>`}
      <div class="pregunta">${esc(q.pregunta)}</div>
      <div class="opciones">${orden.map((o, n) => `<button class="opcion" data-k="${o.k}"><span class="letra">${LETRAS[n]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
    cont.scrollTop = 0;
    cont.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => {
      const ok = +b.dataset.k === q.correcta;
      cont.querySelectorAll('.opcion').forEach((x) => { x.disabled = true; if (+x.dataset.k === q.correcta) x.classList.add('ok'); });
      if (ok) { aciertos++; sonar('bien'); store.sumarXP(12); } else { b.classList.add('mal'); sonar('mal'); }
      setTimeout(() => hojaExp(ok, ok ? '¡Bien leído!' : 'Mira otra vez',
        `${ok ? '' : `<div style="font-weight:800;font-size:15px">Correcto: <span style="color:#4ADE80">${esc(q.opciones[q.correcta])}</span></div>`}<div class="exp">${texto(q.explicacion)}</div>`,
        () => { i++; i < lista.length ? render() : fin(); }, i + 1 < lista.length ? 'Siguiente' : 'Ver resultado', q.id), ok ? 220 : 380);
    }));
  }

  function fin() {
    if (aciertos === lista.length) store.darLogro('lector');
    finJuego(cont, {
      titulo: aciertos === lista.length ? '¡Ojo de cardiólogo!' : `${aciertos}/${lista.length} correctos`,
      stats: { bueno: aciertos >= lista.length - 1, items: [[`${aciertos}/${lista.length}`, 'Correctos', '#4ADE80'], [`+${aciertos * 12}`, 'XP', '#FDE047'], [Math.max(store.estado().records.estudio || 0, aciertos), 'Récord', '#93C5FD']] },
      juego: 'estudio', record: aciertos, otra: menu
    });
  }

  menu();
  return { el, juego: true };
}
