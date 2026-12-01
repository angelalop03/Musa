// Pelo: casco + mechones, con degradado de raíz a puntas
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MetricasCabeza } from '../cara/geometria';
import type { Esqueleto } from '../cuerpo/esqueleto';
import { geometriaCasco, geometriaMechones, type OpcionesPelo } from '../pelo/geometria';

export function Pelo({ h, e, o }: { h: MetricasCabeza; e: Esqueleto; o: OpcionesPelo }) {
  const casco = useMemo(() => geometriaCasco(h), [h]);
  const mechones = useMemo(() => geometriaMechones(h, e, o), [h, e, o]);
  const matCasco = useMemo(() => new THREE.MeshStandardMaterial({ color: o.color, flatShading: true, roughness: 0.6 }), [o.color]);
  const matMechones = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55, side: THREE.DoubleSide }), []);
  return (
    <group name="pelo">
      <mesh geometry={casco} material={matCasco} castShadow />
      <mesh geometry={mechones} material={matMechones} castShadow />
    </group>
  );
}
