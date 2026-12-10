let indice = null;
const cache = {};

export async function materias() {
  if (!indice) indice = await (await fetch('data/materias.json')).json();
  return indice.materias;
}

export async function sistemas() {
  return (await materias()).flatMap((m) => m.sistemas.map((s) => ({ ...s, materia: m.id })));
}

export async function sistema(id) {
  if (cache[id]) return cache[id];
  const meta = (await sistemas()).find((s) => s.id === id);
  if (!meta) throw new Error('Sistema no encontrado: ' + id);
  const data = await (await fetch(meta.archivo)).json();
  const tag = (x) => ({ ...x, sistema: id });
  cache[id] = {
    ...meta,
    casos: (data.casos || []).map(tag),
    quiensoy: (data.quiensoy || []).map(tag),
    flashcards: (data.flashcards || []).map(tag)
  };
  return cache[id];
}

export async function todo() {
  const lista = await sistemas();
  return Promise.all(lista.map((s) => sistema(s.id)));
}

export async function todosLosCasos() {
  return (await todo()).flatMap((s) => s.casos);
}

export async function buscarPregunta(id) {
  for (const s of await todo()) {
    const c = s.casos.find((x) => x.id === id);
    if (c) return c;
  }
  return null;
}

export function rng(semilla) {
  let h = 2166136261;
  for (const ch of String(semilla)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function barajar(arr, r = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function elegir(casos, n) {
  const store = await import('./store.js');
  const a = barajar(casos).map((c, i) => ({ c, p: store.prioridad(c.id), i }));
  a.sort((x, y) => x.p - y.p || x.i - y.i);
  return a.slice(0, n).map((x) => x.c);
}
