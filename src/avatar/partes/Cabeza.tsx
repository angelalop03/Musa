// Cabeza: cara medida, cráneo y ojos. Cada parte es un componente independiente.
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MedidaCara } from '../medir';
import { procesarCara, type AjustesCara, type CaraProcesada } from '../cara/procesar';
import { geometriaCara, geometriaCraneo, geometriaOjo, type OpcionesColor } from '../cara/geometria';
import { facetas } from '../geo/loft';
import { material } from '../materiales';
import { PARPADO_SUP_D, PARPADO_INF_D, PARPADO_SUP_I, PARPADO_INF_I } from '../cara/topologia';


export function Cara({ m, c, color, malla }: { m: MedidaCara; c: CaraProcesada; color: OpcionesColor; malla: boolean }) {
  const g = useMemo(() => geometriaCara(m, c, color), [m, c, color]);
  // Grupo 0 (piel y rasgos) y grupo 1 (labios). Los colores vienen de la foto: el material va en blanco.
  const mats = useMemo(() => [material('piel'), material('labios')], []);
  return (
    <group>
      <mesh geometry={g} material={mats} castShadow receiveShadow />
      {malla && <lineSegments><wireframeGeometry args={[g]} /><lineBasicMaterial color="#6D1A36" transparent opacity={0.35} /></lineSegments>}
    </group>
  );
}

export function Craneo({ c, piel }: { c: CaraProcesada; piel: string }) {
  const g = useMemo(() => facetas(geometriaCraneo(c), 0.035), [c]);
  return <mesh geometry={g} material={material('piel', piel)} castShadow receiveShadow />;
}

export function Ojos({ c, iris }: { c: CaraProcesada; iris: string }) {
  // Cada ojo se coloca en el centro de la abertura de sus párpados (la profundidad del iris que estima
  // MediaPipe no es fiable); la córnea queda un pelo por delante del plano de los párpados.
  const ojos = useMemo(() => [[c.irisD, [...PARPADO_SUP_D, ...PARPADO_INF_D]], [c.irisI, [...PARPADO_SUP_I, ...PARPADO_INF_I]]].map(([o, contorno]) => {
    const ir = o as CaraProcesada['irisD'], idx = contorno as number[];
    const pts = idx.map((i) => c.p[i]);
    const cx = pts.reduce((s, v) => s + v.x, 0) / pts.length, cy = pts.reduce((s, v) => s + v.y, 0) / pts.length;
    const zPar = Math.max(...pts.map((v) => v.z));
    const { g, R } = geometriaOjo(ir.r, iris);
    return { g, pos: new THREE.Vector3(cx * 0.4 + ir.c.x * 0.6, cy * 0.4 + ir.c.y * 0.6, zPar - R - 0.003) };
  }), [c, iris]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, flatShading: true, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }), []);
  return <>{ojos.map((o, i) => <mesh key={i} geometry={o.g} material={mat} position={o.pos} />)}</>;
}

export function useCaraProcesada(m: MedidaCara | null, a: AjustesCara) {
  return useMemo(() => (m ? procesarCara(m, a) : null), [m, a]);
}

export function Cabeza({ m, c, color, malla, piel }: { m: MedidaCara; c: CaraProcesada; color: OpcionesColor; malla: boolean; piel: string }) {
  return (
    <group>
      <Cara m={m} c={c} color={color} malla={malla} />
      <Craneo c={c} piel={piel} />
      <Ojos c={c} iris={m.colores.iris} />
    </group>
  );
}
