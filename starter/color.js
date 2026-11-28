// Utilidades de color para el comprobador (sin IA, 100 % en el navegador).
// Uso: const hex = dominantHex(canvas); const v = veredicto(hex, paleta.colores, { cercaCara: true });

export const hexToRgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const rgbToHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

export function rgbToLab([r, g, b]) {
  const f = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)];
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  let y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  [x, y, z] = [t(x), t(y), t(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

// CIEDE2000
export function deltaE([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = a1 * (1 + G), a2p = a2 * (1 + G);
  const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h = (a, b) => { const v = Math.atan2(b, a) * deg; return v < 0 ? v + 360 : v; };
  const h1p = h(a1p, b1), h2p = h(a2p, b2);
  const dL = L2 - L1, dC = C2p - C1p;
  let dh = h2p - h1p; if (C1p * C2p === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh / 2) * rad);
  const Lm = (L1 + L2) / 2, Cmp = (C1p + C2p) / 2;
  let hm = h1p + h2p; if (C1p * C2p !== 0) { if (Math.abs(h1p - h2p) > 180) hm += h1p + h2p < 360 ? 360 : -360; hm /= 2; }
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cmp, SH = 1 + 0.015 * Cmp * T;
  const RT = -2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

// Color dominante de la zona central del canvas (ignora píxeles muy oscuros o quemados)
export function dominantHex(canvas, area = 0.4) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const x0 = Math.floor((w * (1 - area)) / 2), y0 = Math.floor((h * (1 - area)) / 2);
  const d = ctx.getImageData(x0, y0, Math.floor(w * area), Math.floor(h * area)).data;
  const bins = new Map();
  for (let i = 0; i < d.length; i += 16) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
    const k = (r >> 4) << 8 | (g >> 4) << 4 | (b >> 4);
    const e = bins.get(k) || [0, 0, 0, 0]; e[0] += r; e[1] += g; e[2] += b; e[3]++; bins.set(k, e);
  }
  const [r, g, b, n] = [...bins.values()].sort((a, b) => b[3] - a[3])[0];
  return rgbToHex(r / n, g / n, b / n);
}

// Semáforo según las reglas de docs/04-especificacion-app.md
export function veredicto(hex, colores, { cercaCara = true } = {}) {
  const lab = rgbToLab(hexToRgb(hex));
  const ranked = colores.map((c) => ({ ...c, d: deltaE(lab, rgbToLab(hexToRgb(c.hex))) })).sort((a, b) => a.d - b.d);
  const top = ranked[0];
  const chroma = Math.hypot(lab[1], lab[2]);
  const hue = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
  let nivel = 'ambar', motivo = `Se parece a ${top.nombre} (ΔE ${top.d.toFixed(1)})`;
  if (top.d < 12) nivel = top.categoria === 'evitar' ? 'rojo' : 'verde';
  if (cercaCara && chroma > 70) { nivel = nivel === 'rojo' ? 'rojo' : 'ambar'; motivo = 'Muy saturado: puede quitar protagonismo a tus ojos'; }
  if (cercaCara && lab[0] > 55 && lab[0] < 75 && chroma < 20 && hue > 50 && hue < 100) { nivel = 'ambar'; motivo = 'Tono medio, cálido y apagado: puede apagarte'; }
  return { nivel, motivo, parecido: top, alternativas: ranked.filter((c) => c.categoria !== 'evitar').slice(0, 3) };
}
