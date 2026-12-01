// Utilidades de color (basadas en starter/color.js). Todo se calcula en el navegador, sin IA.
import type { ColorPaleta } from '../data';

export type Lab = [number, number, number];
export type Nivel = 'verde' | 'ambar' | 'rojo';

export const hexToRgb = (h: string): [number, number, number] => {
  const n = parseInt(h.replace('#', ''), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const rgbToHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();

export const esClaro = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
};
export const tinta = (hex: string) => (esClaro(hex) ? '#141216' : '#FFFFFF');
export const sombrear = (hex: string, f: number) => {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * f, g * f, b * f);
};
export const hexValido = (h: string) => /^#[0-9a-f]{6}$/i.test(h);

export function rgbToLab([r, g, b]: [number, number, number]): Lab {
  const f = (c: number) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)];
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  let y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = (v: number) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  [x, y, z] = [t(x), t(y), t(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export const hexToLab = (h: string) => rgbToLab(hexToRgb(h));

// CIEDE2000
export function deltaE([L1, a1, b1]: Lab, [L2, a2, b2]: Lab) {
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = a1 * (1 + G), a2p = a2 * (1 + G);
  const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h = (a: number, b: number) => { const v = Math.atan2(b, a) * deg; return v < 0 ? v + 360 : v; };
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

// Color dominante de una zona de los datos de imagen (ignora píxeles quemados o casi negros)
export function dominanteDeDatos(d: Uint8ClampedArray, paso = 4): string {
  const bins = new Map<number, [number, number, number, number]>();
  const usar = (ignorarExtremos: boolean) => {
    bins.clear();
    for (let i = 0; i < d.length; i += 4 * paso) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (ignorarExtremos) {
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (mx < 12 || mn > 250) continue;
      }
      const k = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const e = bins.get(k) || [0, 0, 0, 0];
      e[0] += r; e[1] += g; e[2] += b; e[3]++;
      bins.set(k, e);
    }
  };
  usar(true);
  if (bins.size === 0) usar(false);
  if (bins.size === 0) return '#808080';
  // Junta el cubo ganador con sus vecinos para un color más estable
  const lista = [...bins.entries()].sort((a, b) => b[1][3] - a[1][3]);
  const [k0] = lista[0];
  const [r0, g0, b0] = [k0 >> 8, (k0 >> 4) & 15, k0 & 15];
  let R = 0, G = 0, B = 0, N = 0;
  for (const [k, e] of lista) {
    const [r, g, b] = [k >> 8, (k >> 4) & 15, k & 15];
    if (Math.abs(r - r0) <= 1 && Math.abs(g - g0) <= 1 && Math.abs(b - b0) <= 1) { R += e[0]; G += e[1]; B += e[2]; N += e[3]; }
  }
  return rgbToHex(R / N, G / N, B / N);
}

export type Veredicto = {
  nivel: Nivel;
  titulo: string;
  motivo: string;
  parecido: ColorPaleta & { d: number };
  alternativas: (ColorPaleta & { d: number })[];
};

const TITULOS: Record<Nivel, string> = { verde: 'Te favorece', ambar: 'Al límite', rojo: 'Mejor lejos de la cara' };

// Semáforo (docs/04-especificacion-app.md) + lo comprobado por Ángela
export function veredicto(hex: string, colores: ColorPaleta[], { cercaCara = true } = {}): Veredicto {
  const lab = hexToLab(hex);
  const ranked = colores.map((c) => ({ ...c, d: deltaE(lab, hexToLab(c.hex)) })).sort((a, b) => a.d - b.d);
  const top = ranked[0];
  const chroma = Math.hypot(lab[1], lab[2]);
  let hue = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI; if (hue < 0) hue += 360;
  let nivel: Nivel = 'ambar';
  let motivo = `No está en tu paleta; lo más parecido es ${top.nombre} (ΔE ${top.d.toFixed(1)}). Compáralo junto a la cara con luz de ventana.`;

  if (top.d < 12) {
    if (top.categoria === 'evitar') { nivel = 'rojo'; motivo = `Se parece a ${top.nombre}: ${top.porque.toLowerCase()}.`; }
    else { nivel = 'verde'; motivo = `Se parece a ${top.nombre}: ${top.porque.toLowerCase()}.`; }
  }

  // Caqui: solo el salvia grisáceo está comprobado; el caqui amarillento queda al límite
  if (nivel === 'verde' && top.nombre.startsWith('Salvia')) {
    if (hue < 108) { nivel = 'ambar'; motivo = 'Caqui tirando a amarillo: más cálido que tu salvia comprobado. Solo con maquillaje rosado, plata y nunca con la cara lavada.'; }
    else motivo = 'Salvia grisáceo, comprobado por ti: llévalo con maquillaje rosado y plata.';
  }

  if (cercaCara) {
    // Azules y verdes saturados: comprobado que le roban protagonismo a los ojos
    const azulVerde = hue > 130 && hue < 300;
    if (azulVerde && chroma > 28 && lab[0] < 80) {
      nivel = top.categoria === 'evitar' && top.d < 12 ? 'rojo' : 'ambar';
      motivo = 'Azul o verde muy saturado: compite con tus ojos gris azulado. Mejor en versión oscura o apagada (marino, verde botella, petróleo).';
    } else if (chroma > 70 && !(top.d < 8 && top.categoria !== 'evitar')) {
      // (los colores de su paleta ya están comprobados: su intensidad no los descarta, p. ej. el violeta amatista)
      nivel = nivel === 'rojo' ? 'rojo' : 'ambar';
      motivo = 'Muy saturado o eléctrico: puede quitar protagonismo a tus ojos.';
    }
    if (lab[0] > 55 && lab[0] < 75 && chroma < 20 && hue > 50 && hue < 100) {
      nivel = 'ambar';
      motivo = 'Tono medio, cálido y apagado: puede apagarte la piel oliva.';
    }
  } else if (nivel === 'rojo') {
    nivel = 'ambar';
    motivo = `Lejos de la cara puede funcionar como acento, aunque se parece a ${top.nombre}. Pon algo de tu paleta cerca del rostro.`;
  }

  return {
    nivel,
    titulo: cercaCara ? TITULOS[nivel] : nivel === 'verde' ? 'Te favorece' : 'Como acento, vale',
    motivo,
    parecido: top,
    alternativas: ranked.filter((c) => c.categoria !== 'evitar').slice(0, 3),
  };
}

export const NIVEL_A_VEREDICTO = { verde: 'ok', ambar: 'limite', rojo: 'evitar' } as const;
