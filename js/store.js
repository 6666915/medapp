const KEY = 'medapp:v1';
const VIDAS_MAX = 5;
const REGEN_MS = 30 * 60 * 1000;
export const META_XP = 50;

export const NIVELES = [
  { xp: 0, nombre: 'Estudiante de 1.er año', outfit: 'estudiante' },
  { xp: 100, nombre: 'Estudiante', outfit: 'estudiante' },
  { xp: 250, nombre: 'Estudiante clínico', outfit: 'estudiante' },
  { xp: 500, nombre: 'Interno', outfit: 'interno' },
  { xp: 800, nombre: 'Interno estrella', outfit: 'interno' },
  { xp: 1200, nombre: 'Residente R1', outfit: 'residente' },
  { xp: 1700, nombre: 'Residente R2', outfit: 'residente' },
  { xp: 2300, nombre: 'Residente R3', outfit: 'residente' },
  { xp: 3000, nombre: 'Jefe de residentes R4', outfit: 'residente' },
  { xp: 4000, nombre: 'Médico adscrito', outfit: 'adscrito' },
  { xp: 5500, nombre: 'Jefe de servicio', outfit: 'adscrito' }
];

export const LOGROS = [
  { id: 'primer-caso', nombre: 'Primer paciente', desc: 'Resuelve tu primer caso', icono: '🩺' },
  { id: 'diez', nombre: 'Guardia completa', desc: '10 respuestas correctas', icono: '🏥' },
  { id: 'cincuenta', nombre: 'Ojo clínico', desc: '50 respuestas correctas', icono: '🔬' },
  { id: 'combo5', nombre: 'En racha', desc: 'Combo de 5 seguidas', icono: '⚡' },
  { id: 'reto', nombre: 'Reto cumplido', desc: 'Termina un reto del día', icono: '🎯' },
  { id: 'reto-perfecto', nombre: 'Sin un rasguño', desc: 'Reto del día sin fallar', icono: '💎' },
  { id: 'racha3', nombre: 'Constancia', desc: 'Racha de 3 días', icono: '🔥' },
  { id: 'racha7', nombre: 'Semana perfecta', desc: 'Racha de 7 días', icono: '🌟' },
  { id: 'racha30', nombre: 'Llama azul', desc: 'Racha de 30 días', icono: '💙' },
  { id: 'quiensoy', nombre: 'Detective', desc: 'Adivina un ¿Quién soy? con 1 pista', icono: '🕵️' },
  { id: 'errores', nombre: 'Aprendí la lección', desc: 'Corrige 5 errores en Repaso', icono: '📚' },
  { id: 'cofre', nombre: 'Buscador de tesoros', desc: 'Abre tu primer cofre', icono: '🎁' }
];

function hoy(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
function diasEntre(a, b) {
  return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
}
export const fechaHoy = hoy;

function base() {
  return {
    perfil: null,
    xp: 0,
    vidas: VIDAS_MAX,
    vidasTs: Date.now(),
    racha: 0,
    rachaMax: 0,
    ultimaMeta: null,
    xpDia: { fecha: hoy(), xp: 0 },
    diasMeta: [],
    comodines: { mitad: 2, pista: 2, saltar: 1 },
    respuestas: {},
    errores: [],
    corregidos: 0,
    correctasTotal: 0,
    logros: {},
    cofre: null,
    reto: null,
    vistasFlash: {}
  };
}

let s = cargar();
const subs = new Set();

function cargar() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...base(), ...JSON.parse(raw) };
  } catch (e) {}
  return base();
}
function guardar() {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  subs.forEach((f) => f(s));
}
export function suscribir(f) { subs.add(f); return () => subs.delete(f); }
export function estado() { tick(); return s; }

function tick() {
  const f = hoy();
  if (s.xpDia.fecha !== f) s.xpDia = { fecha: f, xp: 0 };
  if (s.ultimaMeta && diasEntre(s.ultimaMeta, f) > 1) s.racha = 0;
  if (s.vidas < VIDAS_MAX) {
    const n = Math.floor((Date.now() - s.vidasTs) / REGEN_MS);
    if (n > 0) {
      s.vidas = Math.min(VIDAS_MAX, s.vidas + n);
      s.vidasTs = s.vidas >= VIDAS_MAX ? Date.now() : s.vidasTs + n * REGEN_MS;
    }
  } else s.vidasTs = Date.now();
}

export function siguienteVidaMs() {
  tick();
  if (s.vidas >= VIDAS_MAX) return 0;
  return Math.max(0, REGEN_MS - (Date.now() - s.vidasTs));
}
export const VIDAS = VIDAS_MAX;

export function setPerfil(p) { s.perfil = { ...(s.perfil || {}), ...p }; guardar(); }

export function nivelInfo(xp = s.xp) {
  let i = 0;
  while (i + 1 < NIVELES.length && xp >= NIVELES[i + 1].xp) i++;
  const n = NIVELES[i], sig = NIVELES[i + 1];
  return {
    num: i + 1,
    nombre: n.nombre,
    outfit: n.outfit,
    desde: n.xp,
    hasta: sig ? sig.xp : null,
    progreso: sig ? (xp - n.xp) / (sig.xp - n.xp) : 1
  };
}

const eventos = [];
export function tomarEventos() { return eventos.splice(0); }

function logro(id) {
  if (s.logros[id]) return;
  s.logros[id] = hoy();
  const l = LOGROS.find((x) => x.id === id);
  if (l) eventos.push({ tipo: 'logro', logro: l });
}

export function sumarXP(n) {
  tick();
  const antes = nivelInfo().num;
  s.xp += n;
  s.xpDia.xp += n;
  const f = hoy();
  if (s.xpDia.xp >= META_XP && s.ultimaMeta !== f) {
    s.racha = s.ultimaMeta && diasEntre(s.ultimaMeta, f) === 1 ? s.racha + 1 : 1;
    s.ultimaMeta = f;
    s.rachaMax = Math.max(s.rachaMax, s.racha);
    if (!s.diasMeta.includes(f)) s.diasMeta = [...s.diasMeta.slice(-60), f];
    eventos.push({ tipo: 'meta', racha: s.racha });
    if (s.racha >= 3) logro('racha3');
    if (s.racha >= 7) logro('racha7');
    if (s.racha >= 30) logro('racha30');
  }
  const despues = nivelInfo().num;
  if (despues > antes) eventos.push({ tipo: 'nivel', nivel: nivelInfo() });
  guardar();
}

export function registrarRespuesta(id, ok, { modo = 'practica', combo = 0 } = {}) {
  tick();
  const r = s.respuestas[id] || { bien: 0, mal: 0 };
  ok ? r.bien++ : r.mal++;
  r.ultima = ok;
  s.respuestas[id] = r;
  if (ok) {
    s.correctasTotal++;
    if (s.correctasTotal >= 1) logro('primer-caso');
    if (s.correctasTotal >= 10) logro('diez');
    if (s.correctasTotal >= 50) logro('cincuenta');
    if (combo >= 5) logro('combo5');
    if (modo === 'repaso' && s.errores.includes(id)) {
      s.errores = s.errores.filter((e) => e !== id);
      s.corregidos++;
      if (s.corregidos >= 5) logro('errores');
    }
  } else if (!s.errores.includes(id)) {
    s.errores = [...s.errores, id];
  }
  guardar();
}

export function perderVida() {
  tick();
  if (s.vidas >= VIDAS_MAX) s.vidasTs = Date.now();
  s.vidas = Math.max(0, s.vidas - 1);
  guardar();
  return s.vidas;
}
export function ganarVida(n = 1) {
  tick();
  s.vidas = Math.min(VIDAS_MAX, s.vidas + n);
  if (s.vidas >= VIDAS_MAX) s.vidasTs = Date.now();
  guardar();
}

export function usarComodin(tipo) {
  if (!s.comodines[tipo]) return false;
  s.comodines[tipo]--;
  guardar();
  return true;
}

export function cofreDisponible() { return s.cofre !== hoy(); }
export function abrirCofre() {
  if (!cofreDisponible()) return null;
  s.cofre = hoy();
  const r = Math.random();
  let premio;
  if (r < 0.45) premio = { tipo: 'xp', n: 10 + Math.floor(Math.random() * 4) * 5 };
  else if (r < 0.65) premio = { tipo: 'comodin', c: 'mitad' };
  else if (r < 0.8) premio = { tipo: 'comodin', c: 'pista' };
  else if (r < 0.9) premio = { tipo: 'comodin', c: 'saltar' };
  else premio = { tipo: 'vida' };
  if (premio.tipo === 'comodin') s.comodines[premio.c] = (s.comodines[premio.c] || 0) + 1;
  if (premio.tipo === 'vida') {
    if (s.vidas >= VIDAS_MAX) {
      premio = { tipo: 'comodin', c: 'pista' };
      s.comodines.pista++;
    } else s.vidas++;
  }
  logro('cofre');
  guardar();
  if (premio.tipo === 'xp') sumarXP(premio.n);
  return premio;
}

export function retoHoy() { return s.reto && s.reto.fecha === hoy() ? s.reto : null; }
export function terminarReto(aciertos, total) {
  s.reto = { fecha: hoy(), aciertos, total };
  logro('reto');
  if (aciertos === total) logro('reto-perfecto');
  guardar();
}
export function logroQuienSoy() { logro('quiensoy'); guardar(); }

export function marcarFlash(id) { s.vistasFlash[id] = (s.vistasFlash[id] || 0) + 1; guardar(); }

export function semana() {
  const d = new Date();
  const dow = (d.getDay() + 6) % 7;
  const out = [];
  for (let i = 0; i < 7; i++) {
    const x = new Date(d);
    x.setDate(d.getDate() - dow + i);
    const f = hoy(x);
    out.push({ letra: 'LMMJVSD'[i], fecha: f, hecho: s.diasMeta.includes(f), hoy: f === hoy(), futuro: i > dow });
  }
  return out;
}

export function reiniciar() { s = base(); guardar(); }
