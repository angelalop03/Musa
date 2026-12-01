// Proporciones del cuerpo a partir de la cabeza medida y la altura (adulta: ≈ 7,5 cabezas).
// Complexión de Ángela según sus fotos: delgada, hombros estrechos y suaves, cuello largo, cintura marcada.
// Todo en metros, en el mismo espacio que la cabeza (origen en el nasion, y hacia arriba, z hacia delante).
import * as THREE from 'three';
import type { MetricasCabeza } from '../cara/geometria';

export type Seccion = { y: number; rx: number; rz: number; cz: number };

export function esqueleto(h: MetricasCabeza, altura = 1.65) {
  const suelo = h.top - altura;
  const A = (f: number) => suelo + f * altura;          // altura desde el suelo como fracción de la estatura
  const zCuello = Math.min(h.centro.z, h.menton.z - 0.07);
  const baseCuello = h.menton.y - 0.075;                 // cuello largo
  const hombros = baseCuello - 0.03;
  const entrepierna = A(0.47);
  const L = hombros - entrepierna;
  const yT = (t: number) => hombros - t * L;
  const zT = zCuello + 0.004;

  // Secciones del torso, de la base del cuello a la entrepierna
  const torso: Seccion[] = [
    { y: baseCuello + 0.012, rx: 0.05, rz: 0.046, cz: 0 },
    { y: hombros + 0.016, rx: 0.1, rz: 0.058, cz: -0.006 },    // trapecio (hombros caídos)
    { y: hombros - 0.01, rx: 0.15, rz: 0.068, cz: -0.004 },     // línea de hombros (estrecha)
    { y: yT(0.08), rx: 0.15, rz: 0.086, cz: 0 },
    { y: yT(0.2), rx: 0.15, rz: 0.106, cz: 0.012 },            // pecho
    { y: yT(0.3), rx: 0.133, rz: 0.092, cz: 0.006 },
    { y: yT(0.47), rx: 0.116, rz: 0.08, cz: 0 },               // cintura
    { y: yT(0.63), rx: 0.136, rz: 0.09, cz: -0.004 },
    { y: yT(0.8), rx: 0.162, rz: 0.102, cz: -0.01 },           // cadera
    { y: yT(0.93), rx: 0.156, rz: 0.096, cz: -0.008 },
    { y: yT(1), rx: 0.118, rz: 0.078, cz: -0.005 },
  ];

  const brazo = (lado: 1 | -1) => ({
    hombro: new THREE.Vector3(lado * 0.134, hombros - 0.036, zT - 0.004),
    largoBrazo: 0.29, largoAntebrazo: 0.25, largoMano: 0.17,
    apertura: THREE.MathUtils.degToRad(9),   // pose relajada en A
  });
  const pierna = (lado: 1 | -1) => ({
    cadera: new THREE.Vector3(lado * 0.082, entrepierna + 0.06, zT - 0.008),
    largoMuslo: entrepierna + 0.06 - A(0.285),
    largoGemelo: A(0.285) - A(0.045),
  });

  return {
    altura, suelo, zT, zCuello, baseCuello, hombros, entrepierna, yT, torso,
    brazoD: brazo(-1), brazoI: brazo(1), piernaD: pierna(-1), piernaI: pierna(1),
  };
}
export type Esqueleto = ReturnType<typeof esqueleto>;

// Sección del torso interpolada a una altura dada (para que el pelo y la ropa no lo atraviesen)
export function seccionA(e: Esqueleto, y: number): Seccion {
  const t = e.torso;
  if (y >= t[0].y) return t[0];
  for (let i = 0; i < t.length - 1; i++) {
    if (y <= t[i].y && y >= t[i + 1].y) {
      const k = (t[i].y - y) / (t[i].y - t[i + 1].y);
      return { y, rx: t[i].rx + (t[i + 1].rx - t[i].rx) * k, rz: t[i].rz + (t[i + 1].rz - t[i].rz) * k, cz: t[i].cz + (t[i + 1].cz - t[i].cz) * k };
    }
  }
  return t[t.length - 1];
}

// Distancia del eje del cuerpo a su superficie en una dirección (ángulo desde el frente, en radianes)
export function radioTorso(e: Esqueleto, a: number, y: number) {
  const s = seccionA(e, y);
  return 1 / Math.sqrt((Math.sin(a) / s.rx) ** 2 + (Math.cos(a) / s.rz) ** 2);
}
