// Medición de la cara con MediaPipe Face Landmarker, 100 % en el navegador: la foto no sale del dispositivo.
// Solo se descargan el motor (WASM) y el modelo público la primera vez.
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { TRIANGULOS, IRIS_A, IRIS_B, clasificar } from './cara/topologia';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const MODELO = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

export type MedidaCara = {
  ancho: number; alto: number;
  puntos: [number, number, number][]; // normalizados como los da MediaPipe (x, y en 0..1; z relativa)
  colorTri: string[];                  // color de la foto en el centro de cada triángulo
  colores: { piel: string; labios: string; cejas: string; iris: string; pestanas: string };
};

let detector: Promise<FaceLandmarker> | null = null;
function obtenerDetector() {
  if (!detector) {
    detector = (async () => {
      const fs = await FilesetResolver.forVisionTasks(WASM);
      const base = { runningMode: 'IMAGE' as const, numFaces: 1 };
      try { return await FaceLandmarker.createFromOptions(fs, { ...base, baseOptions: { modelAssetPath: MODELO, delegate: 'GPU' } }); }
      catch { return await FaceLandmarker.createFromOptions(fs, { ...base, baseOptions: { modelAssetPath: MODELO, delegate: 'CPU' } }); }
    })();
    detector.catch(() => { detector = null; });
  }
  return detector;
}

const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lum = (c: [number, number, number]) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
const tramo = (cs: [number, number, number][], desde: number, hasta: number) => [...cs].sort((a, b) => lum(a) - lum(b)).slice(Math.floor(cs.length * desde), Math.max(1, Math.ceil(cs.length * hasta)));
const media = (cs: [number, number, number][]) => { const n = cs.length || 1; return cs.reduce((a, c) => [a[0] + c[0] / n, a[1] + c[1] / n, a[2] + c[2] / n], [0, 0, 0]) as [number, number, number]; };

export async function medirFoto(img: HTMLImageElement): Promise<MedidaCara> {
  const fl = await obtenerDetector();
  const r = fl.detect(img);
  const lm = r.faceLandmarks?.[0];
  if (!lm || lm.length < 478) throw new Error('No encuentro una cara de frente en la foto. Prueba con otra con buena luz y la cara entera.');
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const muestra = (x: number, y: number, rad: number): [number, number, number] => {
    const x0 = Math.max(0, Math.round(x - rad)), y0 = Math.max(0, Math.round(y - rad)), s = Math.max(1, Math.round(rad * 2));
    const d = ctx.getImageData(x0, y0, Math.min(s, W - x0), Math.min(s, H - y0)).data;
    let R = 0, G = 0, B = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; }
    return [R / n, G / n, B / n];
  };
  const px = (i: number) => [lm[i].x * W, lm[i].y * H] as [number, number];
  const triRGB = TRIANGULOS.map(([a, b, d]) => {
    const [x1, y1] = px(a), [x2, y2] = px(b), [x3, y3] = px(d);
    const lado = Math.min(Math.hypot(x2 - x1, y2 - y1), Math.hypot(x3 - x2, y3 - y2), Math.hypot(x1 - x3, y1 - y3));
    return muestra((x1 + x2 + x3) / 3, (y1 + y2 + y3) / 3, Math.max(1, lado * 0.25));
  });
  const regiones = clasificar(px);
  const por = (rg: string) => triRGB.filter((_, i) => regiones[i] === rg);
  // Piel: mediana de luminosidad de los triángulos de piel (descarta sombras y mechones de pelo)
  const piel = [...por('piel')].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const pielMedia = media(piel.slice(Math.floor(piel.length * 0.35), Math.floor(piel.length * 0.85)));
  // Iris: anillo entre la pupila y el borde, en los dos ojos
  const iris: [number, number, number][] = [];
  for (const I of [IRIS_A, IRIS_B]) {
    const [cx, cy] = px(I[0]);
    const rad = (Math.hypot(px(I[1])[0] - px(I[3])[0], px(I[1])[1] - px(I[3])[1]) / 2) || 5;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; for (const f of [0.5, 0.7]) iris.push(muestra(cx + Math.cos(a) * rad * f, cy + Math.sin(a) * rad * f, Math.max(1, rad * 0.1))); }
  }
  return {
    ancho: W, alto: H,
    puntos: lm.map((p) => [p.x, p.y, p.z]),
    colorTri: triRGB.map((c) => hex(...c)),
    colores: { piel: hex(...pielMedia), labios: hex(...media(por('labios'))), cejas: hex(...media(tramo(por('cejas'), 0, 0.4))), iris: hex(...media(tramo(iris, 0.5, 0.9))), pestanas: hex(...media(por('pestanas'))) },
  };
}
