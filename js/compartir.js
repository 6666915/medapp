import { toast } from './ui.js';

const FECHA = () => new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });

function redondo(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function imagenResultado({ titulo, aciertos, total, marcas = [], extra = '', racha = 0, nombre = '' }) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#0D1117'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, 380, 40, W / 2, 380, 700);
  g.addColorStop(0, 'rgba(45,212,191,.22)'); g.addColorStop(1, 'rgba(45,212,191,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const F = (p, w = 900) => `${w} ${p}px Nunito, system-ui, -apple-system, sans-serif`;
  c.textAlign = 'center';
  c.font = F(64); c.fillStyle = '#E6EDF3'; c.fillText('Med', W / 2 - 62, 150);
  c.fillStyle = '#2DD4BF'; c.fillText('App', W / 2 + 70, 150);
  c.font = F(44, 800); c.fillStyle = '#9AA4B2'; c.fillText(`${titulo} · ${FECHA()}`, W / 2, 230);
  c.font = F(260); c.fillStyle = '#FFFFFF'; c.fillText(`${aciertos}/${total}`, W / 2, 520);
  const pct = total ? aciertos / total : 0;
  c.font = F(56, 800); c.fillStyle = pct >= 0.8 ? '#4ADE80' : pct >= 0.5 ? '#FDE047' : '#FB7185';
  c.fillText(pct === 1 ? '¡Perfecto!' : pct >= 0.8 ? '¡Excelente guardia!' : pct >= 0.5 ? '¡Bien hecho!' : 'Mañana me desquito', W / 2, 610);
  const n = marcas.length, s = 110, gap = 22, x0 = (W - (n * s + (n - 1) * gap)) / 2;
  marcas.forEach((ok, i) => {
    c.fillStyle = ok === null ? '#2A313C' : ok ? '#16A34A' : '#E11D48';
    redondo(c, x0 + i * (s + gap), 690, s, s, 26); c.fill();
    c.fillStyle = '#fff'; c.font = F(64);
    c.fillText(ok === null ? '–' : ok ? '✓' : '✗', x0 + i * (s + gap) + s / 2, 690 + s / 2 + 23);
  });
  let y = 920;
  if (extra) { c.font = F(46, 800); c.fillStyle = '#D5DBE1'; c.fillText(extra, W / 2, y); y += 80; }
  if (racha > 0) { c.font = F(50, 900); c.fillStyle = '#FDBA74'; c.fillText(`🔥 Racha de ${racha} ${racha === 1 ? 'día' : 'días'}`, W / 2, y); y += 80; }
  c.font = F(42, 800); c.fillStyle = '#5EEAD4';
  c.fillText(nombre ? `${nombre} te reta a superarlo` : '¿Lo superas?', W / 2, H - 170);
  c.font = F(36, 700); c.fillStyle = '#6B7686';
  c.fillText(location.host + location.pathname.replace(/index\.html$/, ''), W / 2, H - 110);
  return cv;
}

export async function compartirCanvas(cv, texto) {
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  const archivo = new File([blob], 'medapp-reto.png', { type: 'image/png' });
  const url = location.origin + location.pathname;
  try {
    if (navigator.canShare?.({ files: [archivo] })) {
      await navigator.share({ files: [archivo], text: `${texto}\n${url}` });
      return;
    }
    if (navigator.share) {
      await navigator.share({ text: texto, url });
      return;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'medapp-reto.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Imagen descargada');
}
