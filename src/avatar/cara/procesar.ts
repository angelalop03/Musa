// De los puntos de la foto a la cara 3D en milímetros reales:
// 1) escala real con el iris (≈ 11,7 mm de diámetro en cualquier adulto),
// 2) corrección del gran angular del selfi (lo cercano a la cámara sale ampliado),
// 3) enderezar la cabeza (giro e inclinación de la foto),
// 4) simetría opcional para limpiar el ruido de la estimación de profundidad.
import * as THREE from 'three';
import type { MedidaCara } from '../medir';
import { IRIS_A, IRIS_B, P } from './topologia';

export type AjustesCara = {
  distancia: number;   // mm de la cámara a la cara al hacer la foto (selfi ≈ 350–450)
  profundidad: number; // factor sobre la profundidad que estima MediaPipe
  simetria: number;    // 0 = tal cual, 1 = totalmente simétrica
  perfil: number;      // grados que queda el mentón por detrás de la frente (cabeza recta ≈ 6°)
};
export const AJUSTES_INICIALES: AjustesCara = { distancia: 650, profundidad: 1, simetria: 0.5, perfil: 6 };

export type CaraProcesada = {
  p: THREE.Vector3[];       // en metros, origen en el nasion, x a la derecha de la imagen, y arriba, z hacia delante
  irisD: { c: THREE.Vector3; r: number }; // ojo derecho de Ángela (izquierda de la imagen)
  irisI: { c: THREE.Vector3; r: number };
  mmPorPx: number;
  giro: { yaw: number; roll: number; pitch: number };
};

const IRIS_MM = 11.7;

function parejasEspejo(p: THREE.Vector3[]) {
  return p.map((v) => {
    let mejor = 0, d = Infinity;
    for (let j = 0; j < p.length; j++) { const e = (p[j].x + v.x) ** 2 + (p[j].y - v.y) ** 2 + (p[j].z - v.z) ** 2; if (e < d) { d = e; mejor = j; } }
    return mejor;
  });
}
let cacheEspejo: { n: number; pares: number[] } | null = null;

export function procesarCara(m: MedidaCara, a: AjustesCara): CaraProcesada {
  const W = m.ancho, H = m.alto;
  // Píxeles con y hacia arriba y z hacia la cámara
  const raw = m.puntos.map(([x, y, z]) => new THREE.Vector3(x * W, -y * H, -z * W * a.profundidad));
  const diam = (I: number[]) => (raw[I[1]].distanceTo(raw[I[3]]) + raw[I[2]].distanceTo(raw[I[4]])) / 2;
  const mmPorPx = IRIS_MM / ((diam(IRIS_A) + diam(IRIS_B)) / 2);
  const origen = raw[P.nasion].clone();
  let p = raw.map((v) => v.clone().sub(origen).multiplyScalar(mmPorPx));

  // Gran angular: un punto Δz más cerca de la cámara sale ampliado D/(D−Δz)
  const D = a.distancia;
  p = p.map((v) => { const k = Math.max(0.5, (D - v.z) / D); return new THREE.Vector3(v.x * k, v.y * k, v.z); });

  // Enderezar: inclinación (roll) con la línea de los ojos y giro (yaw) con su profundidad
  const ojos = p[P.ojoExtI].clone().sub(p[P.ojoExtD]);
  const roll = Math.atan2(ojos.y, ojos.x);
  const qr = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -roll);
  p.forEach((v) => v.applyQuaternion(qr));
  const ojos2 = p[P.ojoExtI].clone().sub(p[P.ojoExtD]);
  const yaw = Math.atan2(ojos2.z, ojos2.x);
  const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  p.forEach((v) => v.applyQuaternion(qy));
  // Inclinación (pitch): MediaPipe tiende a llevar el mentón hacia atrás; se endereza hasta el perfil indicado
  const vert = p[P.frente].clone().sub(p[P.menton]);
  const pitch = Math.atan2(vert.z, vert.y) - THREE.MathUtils.degToRad(a.perfil ?? 6);
  // Girar alrededor de X un ángulo θ suma θ a atan2(z, y): para llegar al perfil hay que girar −pitch
  const qp = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -pitch);
  p.forEach((v) => v.applyQuaternion(qp));
  const nas = p[P.nasion].clone();
  p.forEach((v) => v.sub(nas));
  // Recentrar en x con la línea media (nasion, punta de la nariz, mentón)
  const medioX = (p[P.nasion].x + p[P.puntaNariz].x + p[P.menton].x) / 3;
  p.forEach((v) => { v.x -= medioX; });

  // Simetría: mezcla cada punto con el reflejo de su pareja
  if (a.simetria > 0) {
    if (!cacheEspejo || cacheEspejo.n !== p.length) cacheEspejo = { n: p.length, pares: parejasEspejo(p) };
    const pares = cacheEspejo.pares;
    const ref = p.map((v) => v.clone());
    p.forEach((v, i) => {
      const e = ref[pares[i]];
      const sim = new THREE.Vector3((v.x - e.x) / 2, (v.y + e.y) / 2, (v.z + e.z) / 2);
      v.lerp(sim, a.simetria);
    });
  }

  const m2 = p.map((v) => v.multiplyScalar(0.001)); // a metros
  const iris = (I: number[]) => ({ c: m2[I[0]].clone(), r: (m2[I[1]].distanceTo(m2[I[3]]) + m2[I[2]].distanceTo(m2[I[4]])) / 4 });
  // El iris A es el que está junto al ángulo externo 33 (ojo derecho de Ángela)
  const aEsDerecho = m2[IRIS_A[0]].distanceTo(m2[P.ojoExtD]) < m2[IRIS_B[0]].distanceTo(m2[P.ojoExtD]);
  return {
    p: m2, mmPorPx, giro: { yaw: THREE.MathUtils.radToDeg(yaw), roll: THREE.MathUtils.radToDeg(roll), pitch: THREE.MathUtils.radToDeg(pitch) },
    irisD: iris(aEsDerecho ? IRIS_A : IRIS_B), irisI: iris(aEsDerecho ? IRIS_B : IRIS_A),
  };
}

// Proporciones comparables entre la foto (2D) y el modelo 3D visto de frente:
// todas divididas entre la distancia entre pupilas, que no depende de la escala ni del encuadre.
export type Proporciones = Record<'anchoCara' | 'altoCara' | 'intercantal' | 'anchoOjo' | 'nariz' | 'largoNariz' | 'boca' | 'menton' | 'labios', number>;
function proporciones(xy: (i: number) => [number, number], pupilaD: [number, number], pupilaI: [number, number]): Proporciones {
  const d = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ipd = d(pupilaD, pupilaI);
  const r = (a: number, b: number) => d(xy(a), xy(b)) / ipd;
  const dy = (a: number, b: number) => Math.abs(xy(a)[1] - xy(b)[1]) / ipd;
  return {
    anchoCara: Math.abs(xy(P.mejillaD)[0] - xy(P.mejillaI)[0]) / ipd,
    altoCara: dy(P.frente, P.menton),
    intercantal: r(P.ojoIntD, P.ojoIntI),
    anchoOjo: (r(P.ojoExtD, P.ojoIntD) + r(P.ojoExtI, P.ojoIntI)) / 2,
    nariz: r(P.alaD, P.alaI),
    largoNariz: dy(P.nasion, P.subnasal),
    boca: r(P.comisuraD, P.comisuraI),
    menton: dy(P.subnasal, P.menton),
    labios: dy(P.labioInfInt, P.labioInfBot) / Math.max(1e-6, dy(P.labioSupTop, P.labioSupInt)),
  };
}
export function proporcionesFoto(m: MedidaCara): Proporciones {
  const xy = (i: number): [number, number] => [m.puntos[i][0] * m.ancho, m.puntos[i][1] * m.alto];
  return proporciones(xy, xy(IRIS_A[0]), xy(IRIS_B[0]));
}
export function proporciones3D(c: CaraProcesada): Proporciones {
  const xy = (i: number): [number, number] => [c.p[i].x, c.p[i].y];
  return proporciones(xy, [c.irisD.c.x, c.irisD.c.y], [c.irisI.c.x, c.irisI.c.y]);
}
// Distancia real entre pupilas (mm), con la escala del iris
export const ipdMm = (c: CaraProcesada) => c.irisD.c.distanceTo(c.irisI.c) * 1000;
