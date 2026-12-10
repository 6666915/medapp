import * as store from './store.js';

let ctx = null;

function audio() {
  if (!store.estado().sonido) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function nota(c, f, t0, dur, tipo = 'sine', vol = 0.16) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, c.currentTime + t0);
  g.gain.setValueAtTime(0.0001, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0);
  o.stop(c.currentTime + t0 + dur + 0.02);
}

export function sonar(tipo) {
  const c = audio();
  if (!c) return;
  if (tipo === 'bien') { nota(c, 660, 0, 0.12); nota(c, 990, 0.09, 0.18); }
  else if (tipo === 'mal') { nota(c, 220, 0, 0.18, 'triangle', 0.14); nota(c, 165, 0.12, 0.24, 'triangle', 0.12); }
  else if (tipo === 'tap') nota(c, 520, 0, 0.05, 'sine', 0.06);
  else if (tipo === 'logro') { nota(c, 523, 0, 0.12); nota(c, 659, 0.1, 0.12); nota(c, 784, 0.2, 0.12); nota(c, 1047, 0.3, 0.3); }
  else if (tipo === 'tic') nota(c, 880, 0, 0.04, 'square', 0.04);
  else if (tipo === 'fin') { nota(c, 392, 0, 0.14); nota(c, 523, 0.12, 0.14); nota(c, 659, 0.24, 0.3); }
}
