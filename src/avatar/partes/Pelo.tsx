// Pelo: casco + mechones, con degradado de raíz a puntas
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MetricasCabeza } from '../cara/geometria';
import type { Esqueleto } from '../cuerpo/esqueleto';
import { geometriaCasco, geometriaMechones, type OpcionesPelo } from '../pelo/geometria';
import { facetas } from '../geo/loft';
import { material } from '../materiales';

export function Pelo({ h, e, o }: { h: MetricasCabeza; e: Esqueleto; o: OpcionesPelo }) {
  const casco = useMemo(() => facetas(geometriaCasco(h), 0.08), [h]);
  const mechones = useMemo(() => facetas(geometriaMechones(h, e, o), 0.06), [h, e, o]);
  // El casco lleva el color de raíz; los mechones traen su degradado en los vértices (material en blanco)
  const matCasco = material('pelo', o.color, { side: THREE.FrontSide });
  const matMechones = material('pelo');
  return (
    <group name="pelo">
      <mesh geometry={casco} material={matCasco} castShadow />
      <mesh geometry={mechones} material={matMechones} castShadow />
    </group>
  );
}
