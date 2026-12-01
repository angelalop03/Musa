// Ropa del torso y la cadera: capas ajustadas al cuerpo (las mangas y perneras van en Brazo y Pierna)
import { useMemo } from 'react';
import * as THREE from 'three';
import { loft, type Anillo } from '../geo/loft';
import type { Esqueleto } from '../cuerpo/esqueleto';
import { anillosTorso, materialPlano } from './Cuerpo';

export type PrendaArriba = 'body-v' | 'tirantes' | 'camisa';
export type PrendaAbajo = 'pantalon' | 'falda';
export type OpcionesRopa = { arriba: PrendaArriba; colorArriba: string; abajo: PrendaAbajo; colorAbajo: string; zapatos: string; anchoPernera: number };
export const ROPA_INICIAL: OpcionesRopa = { arriba: 'body-v', colorArriba: '#7E8B6A', abajo: 'pantalon', colorAbajo: '#151316', zapatos: '#1a1416', anchoPernera: 1.15 };

function geometriaArriba(e: Esqueleto, tipo: PrendaArriba) {
  const delante = (c: THREE.Vector3) => c.z > e.zT + 0.01;
  const ax = (c: THREE.Vector3) => Math.abs(c.x);
  const yBusto = e.yT(0.2), top = e.hombros + 0.03;
  let filtro: (c: THREE.Vector3) => boolean;
  if (tipo === 'body-v') {
    // Escote en V hasta el pecho, sin mangas, tirantes anchos y espalda escotada (como su body verde)
    filtro = (c) => {
      if (delante(c) && c.y > yBusto + (ax(c) / 0.085) * (top - yBusto)) return false;
      if (ax(c) > 0.108 && c.y > e.yT(0.11)) return false;
      if (c.z < e.zT - 0.01 && c.y > e.hombros - 0.05 && ax(c) < 0.085) return false;
      return true;
    };
  } else if (tipo === 'tirantes') {
    filtro = (c) => {
      if (c.y > e.yT(0.12) && !(ax(c) > 0.068 && ax(c) < 0.088)) return false;
      return true;
    };
  } else {
    // Camisa: escote en pico pequeño (las mangas van en los brazos)
    filtro = (c) => !(delante(c) && ax(c) < 0.05 && c.y > e.yT(0.1) + (ax(c) / 0.05) * (top - e.yT(0.1)));
  }
  const anillos = anillosTorso(e, 0.006, tipo === 'camisa' ? 0 : 1, tipo === 'camisa' ? 9 : 10);
  return loft(anillos, { segmentos: 14, filtro, tapaFin: tipo !== 'camisa' });
}

function geometriaAbajo(e: Esqueleto, tipo: PrendaAbajo) {
  if (tipo === 'pantalon') return loft(anillosTorso(e, 0.009, 6, 10), { segmentos: 14, tapaFin: true });
  const rodilla = e.suelo + 0.285 * e.altura;
  const R = (y: number, rx: number, rz: number, cz = 0): Anillo => ({ c: new THREE.Vector3(0, y, e.zT + cz), rx, rz });
  // Falda midi con vuelo, por debajo de la rodilla
  return loft([R(e.yT(0.47), 0.124, 0.088), R(e.yT(0.63), 0.145, 0.1, -0.004), R(e.yT(0.8), 0.172, 0.112, -0.01), R(e.yT(1), 0.19, 0.13, -0.01), R(rodilla + 0.06, 0.225, 0.175, -0.01), R(rodilla - 0.12, 0.25, 0.2, -0.01)], { segmentos: 16 });
}

export function Ropa({ e, o }: { e: Esqueleto; o: OpcionesRopa }) {
  const arriba = useMemo(() => geometriaArriba(e, o.arriba), [e, o.arriba]);
  const abajo = useMemo(() => geometriaAbajo(e, o.abajo), [e, o.abajo]);
  const mArriba = useMemo(() => materialPlano(o.colorArriba, { side: THREE.DoubleSide, roughness: 0.7 }), [o.colorArriba]);
  const mAbajo = useMemo(() => materialPlano(o.colorAbajo, { side: THREE.DoubleSide, roughness: 0.75 }), [o.colorAbajo]);
  return (
    <group name="ropa">
      <mesh geometry={arriba} material={mArriba} castShadow receiveShadow />
      <mesh geometry={abajo} material={mAbajo} castShadow receiveShadow />
    </group>
  );
}
