// Topología de la malla facial de MediaPipe (468 puntos + 10 de iris).
// Los triángulos se deducen de las aristas de la teselación: cada triángulo de la malla es un ciclo de 3 aristas.
// Los ojos y la boca quedan como huecos (no hay triángulos dentro de sus contornos).
import { FaceLandmarker as F } from '@mediapipe/tasks-vision';

export type Tri = [number, number, number];

function deducirTriangulos(): Tri[] {
  const adj = new Map<number, Set<number>>();
  const unir = (a: number, b: number) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a)!.add(b); };
  for (const { start, end } of F.FACE_LANDMARKS_TESSELATION) { unir(start, end); unir(end, start); }
  const cand: Tri[] = [];
  for (const [a, s] of adj) for (const b of s) if (b > a) for (const c of s) if (c > b && adj.get(b)!.has(c)) cand.push([a, b, c]);
  // Una arista de una superficie la comparten como mucho 2 caras: los triángulos «fantasma»
  // (ciclos de 3 aristas que no son caras) tienen sus tres aristas con más de dos candidatos.
  const k = (u: number, v: number) => (u < v ? `${u}-${v}` : `${v}-${u}`);
  const cuenta = new Map<string, number>();
  for (const [a, b, c] of cand) for (const e of [k(a, b), k(b, c), k(a, c)]) cuenta.set(e, (cuenta.get(e) ?? 0) + 1);
  return cand.filter(([a, b, c]) => ![k(a, b), k(b, c), k(a, c)].every((e) => (cuenta.get(e) ?? 0) > 2));
}

export const TRIANGULOS: Tri[] = deducirTriangulos();

// Contornos ordenados (índices de MediaPipe). «D» = lado derecho de Ángela (izquierda de la imagen).
export const LABIO_EXT = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
export const LABIO_INT = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
export const CEJA_D = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
export const CEJA_I = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
export const PARPADO_SUP_D = [33, 246, 161, 160, 159, 158, 157, 173, 133];
export const PARPADO_SUP_I = [263, 466, 388, 387, 386, 385, 384, 398, 362];
export const PARPADO_INF_D = [33, 7, 163, 144, 145, 153, 154, 155, 133];
export const PARPADO_INF_I = [263, 249, 390, 373, 374, 380, 381, 382, 362];
export const OVALO = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
export const IRIS_A = [468, 469, 470, 471, 472];
export const IRIS_B = [473, 474, 475, 476, 477];

// Puntos de referencia antropométricos
export const P = {
  frente: 10, glabela: 9, nasion: 168, puntaNariz: 1, subnasal: 2, menton: 152,
  alaD: 129, alaI: 358, comisuraD: 61, comisuraI: 291,
  labioSupTop: 0, labioSupInt: 13, labioInfInt: 14, labioInfBot: 17,
  ojoExtD: 33, ojoIntD: 133, ojoExtI: 263, ojoIntI: 362,
  mejillaD: 234, mejillaI: 454, mandibulaD: 172, mandibulaI: 397,
};

export type Region = 'piel' | 'labios' | 'cejas' | 'pestanas' | 'parpadoInf';
const setDe = (l: number[]) => new Set(l);
const S = {
  cejas: [setDe(CEJA_D), setDe(CEJA_I)],
  pestanas: [setDe(PARPADO_SUP_D), setDe(PARPADO_SUP_I)],
  inf: [setDe(PARPADO_INF_D), setDe(PARPADO_INF_I)],
};

function dentro(x: number, y: number, poli: [number, number][]) {
  let d = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i], [xj, yj] = poli[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}

// Clasifica cada triángulo según la región de la cara (con coordenadas 2D de frente)
export function clasificar(xy: (i: number) => [number, number]): Region[] {
  const ext = LABIO_EXT.map(xy), int = LABIO_INT.map(xy);
  return TRIANGULOS.map((t) => {
    const cx = (xy(t[0])[0] + xy(t[1])[0] + xy(t[2])[0]) / 3, cy = (xy(t[0])[1] + xy(t[1])[1] + xy(t[2])[1]) / 3;
    if (dentro(cx, cy, ext) && !dentro(cx, cy, int)) return 'labios';
    const n = (s: Set<number>) => t.filter((i) => s.has(i)).length;
    if (S.cejas.some((s) => n(s) >= 2)) return 'cejas';
    if (S.pestanas.some((s) => n(s) >= 2)) return 'pestanas';
    if (S.inf.some((s) => n(s) >= 2)) return 'parpadoInf';
    return 'piel';
  });
}
