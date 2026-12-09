import * as store from '../store.js';
import { h, esc, ico, llamaSVG, etapaLlama } from '../ui.js';

const ETAPAS = [
  { r: 0, hecha: false, t: 'Apagándose', d: 'No cumples la meta' },
  { r: 1, hecha: true, t: '1 – 6 días', d: 'Llamita' },
  { r: 7, hecha: true, t: '7 – 29 días', d: 'Con chispas' },
  { r: 30, hecha: true, t: '30 – 99', d: 'Llama azul' },
  { r: 100, hecha: true, t: '100+', d: 'Legendaria' }
];

export function vistaRacha() {
  const el = h('<div class="vista"><div class="contenido"></div></div>');
  const cont = el.querySelector('.contenido');

  function pintar() {
    const s = store.estado();
    const metaHoy = s.ultimaMeta === store.fechaHoy();
    const et = etapaLlama(s.racha, metaHoy);
    const pct = Math.min(1, s.xpDia.xp / store.META_XP);
    const halo = metaHoy ? (s.racha >= 100 ? '#A855F7' : s.racha >= 30 ? '#3B82F6' : s.racha >= 7 ? '#FACC15' : '#FB923C') : '#475569';
    cont.innerHTML = `
      <h1 class="titulo-grande">Racha</h1>
      <div class="card" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:6px">
        <div class="llama-grande">
          <div class="halo" style="background:${halo}"></div>
          ${s.racha >= 7 && metaHoy ? '<span style="position:absolute;left:38%;top:30px;width:6px;height:6px;border-radius:50%;background:#FDE047;animation:xpup 1.4s infinite"></span><span style="position:absolute;right:38%;top:20px;width:5px;height:5px;border-radius:50%;background:#FDE047;animation:xpup 1.4s .6s infinite"></span>' : ''}
          ${llamaSVG(s.racha, metaHoy, 150)}
        </div>
        <div style="font-size:44px;font-weight:900;line-height:1">${s.racha}</div>
        <div style="font-weight:900;font-size:16px">${s.racha === 1 ? 'día de racha' : 'días de racha'}</div>
        <div style="font-weight:900;color:${et.color}">${esc(et.nombre)}</div>
        <div class="sub" style="font-size:13px;text-align:center">${esc(et.desc)}</div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px">
        <div class="entre"><b style="font-weight:900">Meta diaria</b><span class="sub">${Math.min(s.xpDia.xp, store.META_XP)}/${store.META_XP} XP</span></div>
        <div class="barra"><i style="width:${pct * 100}%;background:${metaHoy ? '#FB923C' : 'var(--acento)'}"></i></div>
        <div class="semana">${store.semana().map((d) => `<div class="dia ${d.hecho ? 'hecho' : ''} ${d.hoy ? 'hoy' : ''}"><span>${d.letra}</span><span class="bola">${d.hecho ? ico('flama', { size: 18, fill: true }) : ''}</span></div>`).join('')}</div>
      </div>
      <div class="stats3">
        <div class="stat"><b style="color:#FDBA74">${s.rachaMax}</b><small>Mejor racha</small></div>
        <div class="stat"><b style="color:#4ADE80">${s.correctasTotal}</b><small>Correctas</small></div>
        <div class="stat"><b style="color:#FDE047">${s.xp}</b><small>XP total</small></div>
      </div>
      <div class="seccion">Logros</div>
      <div class="logros">${store.LOGROS.map((l) => `<div class="logro ${s.logros[l.id] ? 'on' : ''}"><span class="em">${l.icono}</span><b>${esc(l.nombre)}</b><small>${esc(l.desc)}</small></div>`).join('')}</div>
      <div class="seccion">Así evoluciona tu llama</div>
      <div class="card" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;padding:12px 6px">
        ${ETAPAS.map((e) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px">${llamaSVG(e.r, e.hecha, 34)}<b style="font-size:11px;font-weight:900">${e.t}</b><small style="font-size:10px;color:var(--muted);font-weight:700">${e.d}</small></div>`).join('')}
      </div>`;
  }
  pintar();
  return { el, onShow: pintar };
}
