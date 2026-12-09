import * as store from './store.js';
import * as nav from './nav.js';
import { installDefs } from './mascota.js';
import { vistaOnboarding } from './views/onboarding.js';
import { vistaInicio } from './views/inicio.js';
import { vistaJuegos } from './views/juegos.js';
import { vistaRacha } from './views/racha.js';
import { vistaPerfil } from './views/perfil.js';

installDefs();

function ajustarAlto() {
  const app = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const vertical = window.innerHeight >= window.innerWidth;
  const alto = app && vertical ? Math.max(window.innerHeight, screen.height) : window.innerHeight;
  document.documentElement.style.setProperty('--app-h', alto + 'px');
}
ajustarAlto();
window.addEventListener('resize', ajustarAlto);
window.addEventListener('orientationchange', () => setTimeout(ajustarAlto, 300));

const TABS = { inicio: vistaInicio, juegos: vistaJuegos, racha: vistaRacha, perfil: vistaPerfil };

function arrancar() {
  nav.iniciarTabs(TABS, 'inicio');
}

document.getElementById('tabbar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (b) nav.cambiarTab(b.dataset.tab);
});

nav.activarSwipe();

if (store.estado().perfil?.mascota) arrancar();
else {
  const stack = document.getElementById('stack');
  const sec = document.createElement('section');
  sec.className = 'screen raiz activa';
  sec.appendChild(vistaOnboarding(arrancar).el);
  stack.appendChild(sec);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') nav.refrescar();
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
