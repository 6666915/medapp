export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function esc(s = '') {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function texto(s = '') {
  return esc(s).replace(/\n/g, '<br>');
}

export function vibrar(p = 12) {
  try { navigator.vibrate?.(p); } catch (e) {}
}

const P = {
  flama: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  corazon: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>',
  casa: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  control: '<rect x="3" y="7" width="18" height="11" rx="4"/><path d="M8 11v3M6.5 12.5h3M15 12h.01M17 14h.01"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  steto: '<path d="M6 3v6a6 6 0 0 0 12 0V3"/><circle cx="18" cy="17" r="3"/><path d="M12 15v2a4 4 0 0 0 4 4"/>',
  pregunta: '<path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15M12 18h.01"/><circle cx="12" cy="12" r="10"/>',
  foco: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  cartas: '<rect x="4" y="4" width="13" height="16" rx="2"/><path d="M8 8h5M8 12h5"/><path d="M17 8l3 1-3 11"/>',
  repaso: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  equis: '<path d="M6 6l12 12M18 6L6 18"/>',
  mitad: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>',
  saltar: '<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cofre: '<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M3 10a9 5 0 0 1 18 0"/><path d="M10 13h4v3h-4z"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  trofeo: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
  pulmon: '<path d="M12 4v8M12 9l-3 3M12 9l3 3"/><path d="M9 8C6 8 4 13 4 17c0 2 1 3 3 3s3-1 3-3V12M15 8c3 0 5 5 5 9 0 2-1 3-3 3s-3-1-3-3V12"/>',
  gota: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  estomago: '<path d="M9 3v4c0 2 1 3 3 3h2c3 0 5 2 5 5 0 4-3 6-7 6-5 0-8-3-8-7 0-2 1-3 3-3"/>',
  tubo: '<path d="M9 3h6M10 3v13a2 2 0 0 0 4 0V3M10 11h4"/>',
  compartir: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h2M16 15v3"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  paciente: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/><path d="M12 13v4M10 15h4"/>',
  onda: '<path d="M2 12h4l2-6 4 12 3-9 2 3h5"/>',
  campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  bocina: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'
};

export function ico(nombre, { size = 24, fill = false, sw = 2.2, cls = '' } = {}) {
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" ${fill ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor"'} stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[nombre] || ''}</svg>`;
}

export function barraNav(titulo = '', derecha = '') {
  return `<header class="navbar">
    <button class="nav-back" data-back aria-label="Regresar">${ico('atras', { size: 24, sw: 2.6 })}</button>
    <div class="nav-title">${esc(titulo)}</div>
    <div class="nav-der">${derecha}</div>
  </header>`;
}

const colaToast = [];
let toastActivo = false;
export function toast(html, ms = 2200) {
  colaToast.push([html, ms]);
  if (!toastActivo) sigToast();
}
function sigToast() {
  const x = colaToast.shift();
  if (!x) { toastActivo = false; return; }
  toastActivo = true;
  const t = h(`<div class="toast" role="status">${x[0]}</div>`);
  document.body.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('on')));
  setTimeout(() => {
    t.classList.remove('on');
    setTimeout(() => { t.remove(); sigToast(); }, 380);
  }, x[1]);
}

export function hoja(contenido, { cerrable = true, onClose } = {}) {
  const fondo = h('<div class="hoja-fondo"></div>');
  const hojaEl = h(`<div class="hoja" role="dialog" aria-modal="true"><div class="hoja-asa"></div></div>`);
  if (typeof contenido === 'string') hojaEl.insertAdjacentHTML('beforeend', contenido);
  else hojaEl.appendChild(contenido);
  document.body.append(fondo, hojaEl);
  requestAnimationFrame(() => {
    fondo.classList.add('on');
    hojaEl.classList.add('on');
  });
  const cerrar = () => {
    fondo.classList.remove('on');
    hojaEl.classList.remove('on');
    setTimeout(() => {
      fondo.remove();
      hojaEl.remove();
    }, 350);
    onClose?.();
  };
  if (cerrable) fondo.addEventListener('click', cerrar);
  hojaEl.cerrar = cerrar;
  return hojaEl;
}

export function confeti(n = 60) {
  const cont = h('<div class="confeti" aria-hidden="true"></div>');
  const cols = ['#2DD4BF', '#FDE047', '#FB7185', '#A78BFA', '#60A5FA', '#FB923C'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.background = cols[i % cols.length];
    p.style.animationDelay = Math.random() * 0.4 + 's';
    p.style.animationDuration = 1.6 + Math.random() * 1.2 + 's';
    p.style.setProperty('--r', Math.random() * 720 - 360 + 'deg');
    p.style.setProperty('--x', Math.random() * 120 - 60 + 'px');
    cont.appendChild(p);
  }
  document.body.appendChild(cont);
  setTimeout(() => cont.remove(), 3400);
}

export function xpPop(n, desde) {
  const r = desde?.getBoundingClientRect?.();
  const p = h(`<div class="xp-pop">+${n} XP</div>`);
  if (r) {
    p.style.left = r.left + r.width / 2 + 'px';
    p.style.top = r.top + 'px';
  }
  document.body.appendChild(p);
  setTimeout(() => p.remove(), 1200);
}

export function llamaSVG(racha, hecha, size = 24) {
  let c1 = '#64748B', c2 = null, anim = 'weak 1.8s';
  if (hecha) {
    if (racha >= 100) { c1 = '#A855F7'; c2 = '#F5D0FE'; anim = 'flick .9s'; }
    else if (racha >= 30) { c1 = '#3B82F6'; c2 = '#BAE6FD'; anim = 'flick 1s'; }
    else if (racha >= 7) { c1 = '#FACC15'; c2 = '#FEF9C3'; anim = 'flick 1.2s'; }
    else { c1 = '#FB923C'; c2 = '#FDE68A'; anim = 'flick 1.4s'; }
  }
  return `<svg class="llama" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="animation:${anim} ease-in-out infinite"><path d="M12 2c1.2 4.5 6 5.8 6 11.2a6 6 0 0 1-12 0c0-2.4 1.2-3.6 2.4-4.8 0 2.4 1.2 3.6 2.4 3.6 0-3.6-1.2-6 1.2-10z" fill="${c1}"/>${c2 ? `<path d="M12 12c.6 2 2.6 2.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.2.6-1.8 1.2-2.4 0 1 .6 1.6 1 1.6 0-1.6-.4-2.6.4-4.2z" fill="${c2}"/>` : ''}</svg>`;
}

export function etapaLlama(racha, hecha) {
  if (!hecha) return { nombre: racha > 0 ? 'Apagándose' : 'Sin racha', color: '#94A3B8', desc: racha > 0 ? 'Cumple tu meta de hoy para no perderla' : 'Gana 50 XP hoy para encenderla' };
  if (racha >= 100) return { nombre: 'Legendaria', color: '#D8B4FE', desc: '100+ días' };
  if (racha >= 30) return { nombre: 'Llama azul', color: '#93C5FD', desc: '30 – 99 días' };
  if (racha >= 7) return { nombre: 'Llama con chispas', color: '#FDE047', desc: '7 – 29 días' };
  return { nombre: 'Llamita', color: '#FDBA74', desc: '1 – 6 días' };
}

export function mmss(ms) {
  const t = Math.ceil(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
