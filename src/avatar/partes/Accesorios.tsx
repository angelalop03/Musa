// Accesorios: aros y collar fino con estrella (los que lleva en sus fotos)
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MetricasCabeza } from '../cara/geometria';
import { seccionA, type Esqueleto } from '../cuerpo/esqueleto';

export type OpcionesAccesorios = { aros: boolean; collar: boolean; metal: 'oro' | 'plata' };
export const ACCESORIOS_INICIAL: OpcionesAccesorios = { aros: true, collar: true, metal: 'plata' };

function estrella(r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.42 : r, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * rr, y = -Math.sin(a) * rr;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false });
}

export function Accesorios({ h, e, o }: { h: MetricasCabeza; e: Esqueleto; o: OpcionesAccesorios }) {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: o.metal === 'oro' ? '#e2b85a' : '#d9dce2', metalness: 1, roughness: 0.25, flatShading: true }), [o.metal]);
  const aro = useMemo(() => new THREE.TorusGeometry(0.019, 0.0028, 6, 16), []);
  const cadena = useMemo(() => new THREE.TorusGeometry(0.062, 0.0012, 4, 28), []);
  const colgante = useMemo(() => estrella(0.011), []);
  const sec = seccionA(e, e.baseCuello - 0.05);
  return (
    <group name="accesorios">
      {o.aros && [-1, 1].map((s) => <mesh key={s} geometry={aro} material={metal} position={[s * (h.oreja.x + 0.004), h.oreja.y - 0.032, h.oreja.z]} rotation={[0, Math.PI / 2, 0]} castShadow />)}
      {o.collar && (
        <group>
          <mesh geometry={cadena} material={metal} position={[0, e.baseCuello - 0.02, e.zT + 0.012]} rotation={[Math.PI / 2 - 0.55, 0, 0]} scale={[1, 0.85, 1]} />
          <mesh geometry={colgante} material={metal} position={[0, e.baseCuello - 0.058, e.zT + sec.rz + sec.cz + 0.006]} rotation={[-0.15, 0, 0]} />
        </group>
      )}
    </group>
  );
}
