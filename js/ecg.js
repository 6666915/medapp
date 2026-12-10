const PXS = 100;
const MV = 38;
const DUR = 4;

const g = (t, c, w, a) => a * Math.exp(-((t - c) ** 2) / (2 * w * w));

function latido(t, o = {}) {
  const { pr = 0.16, qrs = 1, st = 0, tAmp = 0.3, tAncho = 0.07, conP = true, ancho = false, inv = false } = o;
  let y = 0;
  if (conP) y += g(t, 0, 0.035, 0.15);
  const q = pr;
  const k = ancho ? 3.2 : 1;
  y += g(t, q, 0.01 * k, -0.08 * qrs);
  y += g(t, q + 0.035 * k, 0.012 * k, (inv ? -1 : 1.25) * qrs);
  y += g(t, q + 0.065 * k, 0.012 * k, (inv ? 0.5 : -0.3) * qrs);
  if (st) {
    const a = q + 0.08 * k, b = q + 0.3;
    if (t > a && t < b) y += st * Math.sin(((t - a) / (b - a)) * Math.PI) ** 0.6;
  }
  y += g(t, q + (ancho ? 0.36 : 0.3), tAncho * (ancho ? 1.3 : 1), (ancho ? -0.45 : tAmp));
  return y;
}

function rand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function senal(tipo) {
  const r = rand(tipo.length * 7919 + 13);
  const pts = [];
  const add = (fn) => { for (let t = 0; t <= DUR; t += 0.004) pts.push([t, fn(t)]); };
  const regular = (fc, o) => {
    const rr = 60 / fc;
    return (t) => {
      let y = 0;
      for (let b = -1; b < DUR / rr + 1; b++) { const t0 = 0.2 + b * rr; if (Math.abs(t - t0) < 0.9) y += latido(t - t0, o); }
      return y;
    };
  };
  if (tipo === 'sinusal') add(regular(75));
  else if (tipo === 'taqui') add(regular(130, { tAmp: 0.25 }));
  else if (tipo === 'bradi') add(regular(42));
  else if (tipo === 'bav1') add(regular(70, { pr: 0.32 }));
  else if (tipo === 'hiperk') add(regular(72, { tAmp: 0.95, tAncho: 0.045, pr: 0.18 }));
  else if (tipo === 'stemi') add(regular(88, { st: 0.55, tAmp: 0.35 }));
  else if (tipo === 'fa') {
    const beats = []; let t = 0.15;
    while (t < DUR + 1) { beats.push(t); t += 0.42 + r() * 0.55; }
    const ph = [r() * 6, r() * 6, r() * 6];
    add((t) => {
      let y = 0.04 * Math.sin(2 * Math.PI * 6.5 * t + ph[0]) + 0.03 * Math.sin(2 * Math.PI * 8.3 * t + ph[1]) + 0.02 * Math.sin(2 * Math.PI * 11 * t + ph[2]);
      for (const b of beats) if (Math.abs(t - b) < 0.9) y += latido(t - b, { conP: false, pr: 0 });
      return y;
    });
  } else if (tipo === 'flutter') {
    add((t) => {
      const f = (t * 5) % 1;
      let y = -0.34 * (f < 0.75 ? f / 0.75 : (1 - f) / 0.25) + 0.17;
      const rr = 0.8;
      for (let b = 0; b < DUR / rr + 1; b++) { const t0 = 0.12 + b * rr; if (Math.abs(t - t0) < 0.9) y += latido(t - t0, { conP: false, pr: 0, tAmp: 0.05 }); }
      return y;
    });
  } else if (tipo === 'tv') add(regular(175, { conP: false, ancho: true, qrs: 1.4 }));
  else if (tipo === 'fv') {
    const fs = [3.1, 4.7, 6.2, 5.3], ph = fs.map(() => r() * 6);
    add((t) => fs.reduce((y, f, i) => y + (0.5 - i * 0.09) * Math.sin(2 * Math.PI * f * t + ph[i]) * (0.6 + 0.4 * Math.sin(t * 1.7 + i)), 0));
  } else if (tipo === 'asistolia') add((t) => 0.015 * Math.sin(t * 9) + 0.01 * Math.sin(t * 23 + 1));
  else if (tipo === 'bav3') {
    add((t) => {
      let y = 0;
      for (let b = 0; b < DUR / 0.66 + 1; b++) y += g(t, 0.1 + b * 0.66, 0.035, 0.15);
      for (let b = 0; b < DUR / 1.55 + 1; b++) { const t0 = 0.55 + b * 1.55; if (Math.abs(t - t0) < 0.9) y += latido(t - t0, { conP: false, pr: 0, ancho: true }); }
      return y;
    });
  } else if (tipo === 'wenckebach') {
    const prs = [0.18, 0.26, 0.34, null];
    add((t) => {
      let y = 0; const pp = 0.78;
      for (let b = 0; b < DUR / pp + 1; b++) {
        const tp = 0.1 + b * pp, pr = prs[b % 4];
        y += g(t, tp, 0.035, 0.15);
        if (pr && Math.abs(t - tp) < 1.2) y += latido(t - tp, { pr, conP: false });
      }
      return y;
    });
  }
  return pts;
}

export function ecg(tipo) {
  const W = PXS * DUR, H = 190, base = 115;
  const pts = senal(tipo);
  const d = pts.map(([t, y], i) => `${i ? 'L' : 'M'}${(t * PXS).toFixed(1)},${(base - y * MV).toFixed(1)}`).join('');
  let grid = '';
  for (let x = 0; x <= W; x += 4) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${x % 20 ? '#F9D3D3' : '#F0A3A3'}" stroke-width="${x % 20 ? 0.5 : 1}"/>`;
  for (let y = 0; y <= H; y += 4) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${y % 20 ? '#F9D3D3' : '#F0A3A3'}" stroke-width="${y % 20 ? 0.5 : 1}"/>`;
  return `<svg class="ecg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trazo de ECG"><rect width="${W}" height="${H}" rx="10" fill="#FFF5F5"/>${grid}<path d="${d}" fill="none" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/><text x="6" y="14" font-size="11" font-weight="700" fill="#7F1D1D">DII · 25 mm/s · 10 mm/mV</text></svg>`;
}
