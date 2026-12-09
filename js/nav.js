const stackEl = () => document.getElementById('stack');
const tabbar = () => document.getElementById('tabbar');
const pila = [];
let roots = {};
let tabActual = null;
let saltarAnim = false;
let ocupado = false;

const DUR = 380;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const HIST = !IOS;

function crearPantalla(vista, args, esRaiz) {
  const el = document.createElement('section');
  el.className = 'screen' + (esRaiz ? ' raiz' : '');
  const r = vista(...args);
  el.appendChild(r.el || r);
  el._vista = r;
  if (!esRaiz && !r.juego) el.classList.add('con-tabs');
  if (!esRaiz) {
    const back = el.querySelector('[data-back]');
    if (back) back.addEventListener('click', () => atras());
  }
  return el;
}

function mostrar(el) {
  el.classList.add('activa');
}

function ajustarTabs() {
  const top = pila[pila.length - 1];
  tabbar().classList.toggle('oculta', !!top?._vista?.juego);
}

export function refrescar() {
  pila[pila.length - 1]?._vista?.onShow?.();
}

export function iniciarTabs(def, inicial) {
  roots = def;
  stackEl().innerHTML = '';
  pila.length = 0;
  tabbar().hidden = false;
  cambiarTab(inicial, true);
  window.addEventListener('popstate', () => {
    if (pila.length > 1) pop();
  });
}

export function cambiarTab(nombre, forzar) {
  if (nombre === tabActual && !forzar) {
    if (pila.length > 1) {
      const n = pila.length - 1;
      pila.splice(1).forEach((p) => p.remove());
      pila[0].classList.remove('atras');
      ajustarTabs();
      if (HIST) {
        saltarAnim = true;
        history.go(-n);
        setTimeout(() => (saltarAnim = false), 50);
      }
    }
    pila[0]?._vista?.onShow?.();
    pila[0]?.querySelector('.contenido')?.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const extra = pila.length - 1;
  pila.splice(0).forEach((p) => p.remove());
  if (extra > 0 && HIST) {
    saltarAnim = true;
    history.go(-extra);
    setTimeout(() => (saltarAnim = false), 50);
  }
  tabActual = nombre;
  const el = crearPantalla(roots[nombre], [], true);
  stackEl().appendChild(el);
  pila.push(el);
  mostrar(el);
  tabbar().hidden = false;
  ajustarTabs();
  tabbar().querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === nombre));
}

export function abrir(vista, ...args) {
  if (ocupado) return;
  const el = crearPantalla(vista, args, false);
  const prev = pila[pila.length - 1];
  stackEl().appendChild(el);
  pila.push(el);
  if (HIST) history.pushState({ n: pila.length }, '');
  ajustarTabs();
  ocupado = true;
  el.classList.add('entrando');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.classList.remove('entrando');
      el.classList.add('activa');
      prev?.classList.add('atras');
      setTimeout(() => {
        ocupado = false;
      }, DUR);
    });
  });
}

export function atras() {
  if (pila.length <= 1 || ocupado) return;
  if (HIST) history.back();
  else pop();
}

function pop() {
  document.querySelectorAll('.hoja.on').forEach((x) => x.cerrar?.());
  const el = pila.pop();
  const prev = pila[pila.length - 1];
  el._vista?.onHide?.();
  if (saltarAnim) {
    el.remove();
    prev?.classList.remove('atras');
  } else {
    ocupado = true;
    el.classList.add('saliendo');
    prev?.classList.remove('atras');
    setTimeout(() => {
      el.remove();
      ocupado = false;
    }, DUR);
  }
  prev?._vista?.onShow?.();
  ajustarTabs();
}

export function reemplazar(vista, ...args) {
  const top = pila.pop();
  const el = crearPantalla(vista, args, pila.length === 0);
  stackEl().appendChild(el);
  pila.push(el);
  el.classList.add('activa', 'sin-anim');
  top?.remove();
  ajustarTabs();
}

export function profundidad() { return pila.length; }

export function activarSwipe() {
  const st = stackEl();
  let x0 = 0, y0 = 0, dx = 0, activo = false, t0 = 0, cur = null, prev = null, decidido = false;
  st.addEventListener('touchstart', (e) => {
    if (pila.length <= 1 || ocupado) return;
    const t = e.touches[0];
    if (t.clientX > 28) return;
    x0 = t.clientX; y0 = t.clientY; dx = 0; t0 = Date.now(); activo = true; decidido = false;
    cur = pila[pila.length - 1]; prev = pila[pila.length - 2];
  }, { passive: true });
  st.addEventListener('touchmove', (e) => {
    if (!activo) return;
    const t = e.touches[0];
    dx = Math.max(0, t.clientX - x0);
    if (!decidido) {
      if (Math.abs(t.clientY - y0) > 12 && Math.abs(t.clientY - y0) > dx) { activo = false; return; }
      if (dx > 8) {
        decidido = true;
        cur.classList.add('arrastrando');
        prev.classList.add('arrastrando');
      } else return;
    }
    const w = st.clientWidth;
    cur.style.transform = `translateX(${dx}px)`;
    prev.style.transform = `translateX(${-30 + (dx / w) * 30}%)`;
    prev.style.filter = `brightness(${0.7 + (dx / w) * 0.3})`;
  }, { passive: true });
  const fin = () => {
    if (!activo) return;
    activo = false;
    if (!decidido) return;
    const w = st.clientWidth;
    const vel = dx / (Date.now() - t0);
    cur.classList.remove('arrastrando');
    prev.classList.remove('arrastrando');
    cur.style.transform = '';
    prev.style.transform = '';
    prev.style.filter = '';
    if (dx > w * 0.35 || vel > 0.5) {
      cur.style.transform = `translateX(${dx}px)`;
      requestAnimationFrame(() => {
        cur.style.transform = '';
        atras();
      });
    }
  };
  st.addEventListener('touchend', fin);
  st.addEventListener('touchcancel', fin);
}
