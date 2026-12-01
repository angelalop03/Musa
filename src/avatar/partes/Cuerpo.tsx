// Cuerpo low poly articulado. Cada miembro es una cadena de grupos con su pivote
// (hombro → codo → muñeca, cadera → rodilla → tobillo): en la fase 5 se animan girando esos grupos.
import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { loft, segmento, facetas, type Anillo } from '../geo/loft';
import { material, tipoTela, type TipoMaterial } from '../materiales';
import type { Esqueleto } from '../cuerpo/esqueleto';
import type { MetricasCabeza } from '../cara/geometria';

// Cada malla del cuerpo: geometría con facetas y material compartido por tipo y color
function Malla({ g, color, tipo = 'piel' }: { g: THREE.BufferGeometry; color: string; tipo?: TipoMaterial }) {
  const geo = useMemo(() => facetas(g), [g]);
  return <mesh geometry={geo} material={material(tipo, color)} castShadow receiveShadow />;
}

export function Cuello({ h, e, piel }: { h: MetricasCabeza; e: Esqueleto; piel: string }) {
  const g = useMemo(() => loft([
    { c: new THREE.Vector3(0, h.menton.y + 0.03, e.zCuello + 0.006), rx: 0.043, rz: 0.042 },
    { c: new THREE.Vector3(0, (h.menton.y + e.baseCuello) / 2, e.zCuello), rx: 0.045, rz: 0.044 },
    { c: new THREE.Vector3(0, e.baseCuello + 0.012, e.zT), rx: 0.05, rz: 0.046 },
  ], { segmentos: 10 }), [h, e]);
  return <Malla g={g} color={piel} />;
}

export const anillosTorso = (e: Esqueleto, extra = 0, desde = 0, hasta = e.torso.length - 1): Anillo[] =>
  e.torso.slice(desde, hasta + 1).map((s) => ({ c: new THREE.Vector3(0, s.y, e.zT + s.cz), rx: s.rx + extra, rz: s.rz + extra }));

export function Torso({ e, piel }: { e: Esqueleto; piel: string }) {
  const g = useMemo(() => loft(anillosTorso(e), { segmentos: 14, tapaFin: true }), [e]);
  return <Malla g={g} color={piel} />;
}

// Mano con el pulgar hacia delante y la palma mirando al muslo
function geometriaMano(escala = 1) {
  const R = (y: number, rx: number, rz: number, z = 0): Anillo => ({ c: new THREE.Vector3(0, y * escala, z * escala), rx: rx * escala, rz: rz * escala });
  const palma = loft([R(0, 0.014, 0.025), R(-0.05, 0.016, 0.04), R(-0.09, 0.014, 0.043), R(-0.13, 0.011, 0.035), R(-0.165, 0.008, 0.018)], { segmentos: 8, tapaFin: true });
  const pulgar = segmento(new THREE.Vector3(0, -0.035 * escala, 0.02 * escala), new THREE.Vector3(0.004, -0.095 * escala, 0.045 * escala), [[0.011, 0.01], [0.01, 0.009], [0.007, 0.006]], { segmentos: 6, tapaFin: true });
  return [palma, pulgar];
}

export function Brazo({ lado, e, piel, manga, hijos }: { lado: 1 | -1; e: Esqueleto; piel: string; manga?: string | null; hijos?: ReactNode }) {
  const b = lado === 1 ? e.brazoI : e.brazoD;
  const geo = useMemo(() => {
    const o = new THREE.Vector3();
    const brazo = segmento(o, new THREE.Vector3(0, -b.largoBrazo, 0), [[0.043, 0.04], [0.04, 0.037], [0.035, 0.032], [0.032, 0.03]], { segmentos: 9 });
    const antebrazo = segmento(o, new THREE.Vector3(0, -b.largoAntebrazo, 0), [[0.031, 0.03], [0.03, 0.027], [0.025, 0.021], [0.019, 0.016]], { segmentos: 9 });
    const hombro = new THREE.IcosahedronGeometry(0.041, 1);
    // Rótula del codo: tapa la junta entre brazo y antebrazo (sin ella se ve una rendija de fondo)
    const codo = new THREE.IcosahedronGeometry(0.031, 1);
    const mangaB = segmento(o, new THREE.Vector3(0, -b.largoBrazo, 0), [[0.05, 0.047], [0.047, 0.044], [0.042, 0.039], [0.039, 0.037]], { segmentos: 9 });
    const mangaA = segmento(o, new THREE.Vector3(0, -b.largoAntebrazo + 0.012, 0), [[0.038, 0.037], [0.037, 0.034], [0.033, 0.03], [0.03, 0.028]], { segmentos: 9 });
    return { brazo, antebrazo, hombro, codo, mano: geometriaMano(), mangaB, mangaA };
  }, [b]);
  return (
    <group position={b.hombro} rotation={[0, 0, lado * b.apertura]} name={`hombro-${lado}`}>
      <Malla g={geo.hombro} color={manga ?? piel} tipo={manga ? tipoTela(manga) : 'piel'} />
      <Malla g={geo.brazo} color={piel} />
      {manga && <Malla g={geo.mangaB} color={manga} tipo={tipoTela(manga)} />}
      <group position={[0, -b.largoBrazo, 0]} rotation={[-0.1, 0, -lado * 0.03]} name={`codo-${lado}`}>
        <Malla g={geo.codo} color={manga ?? piel} tipo={manga ? tipoTela(manga) : 'piel'} />
        <Malla g={geo.antebrazo} color={piel} />
        {manga && <Malla g={geo.mangaA} color={manga} tipo={tipoTela(manga)} />}
        <group position={[0, -b.largoAntebrazo, 0]} rotation={[0, lado * 0.15, 0]} name={`muneca-${lado}`}>
          {geo.mano.map((g, i) => <Malla key={i} g={g} color={piel} />)}
          {hijos}
        </group>
      </group>
    </group>
  );
}

export type Pernera = { color: string; ancho: number } | null;

export function Pierna({ lado, e, piel, pernera, zapato }: { lado: 1 | -1; e: Esqueleto; piel: string; pernera?: Pernera; zapato?: string | null }) {
  const p = lado === 1 ? e.piernaI : e.piernaD;
  const tobilloAlt = 0.045 * e.altura;
  const geo = useMemo(() => {
    const o = new THREE.Vector3();
    const muslo = segmento(o, new THREE.Vector3(0, -p.largoMuslo, 0.004), [[0.088, 0.09], [0.08, 0.083], [0.07, 0.072], [0.058, 0.058], [0.05, 0.05]], { segmentos: 10 });
    const gemelo = segmento(o, new THREE.Vector3(0, -p.largoGemelo, -0.008), [[0.049, 0.05], [0.05, 0.055], [0.043, 0.046], [0.033, 0.034], [0.028, 0.029]], { segmentos: 10 });
    // Pie apoyado en el suelo, hacia delante
    const P = (z: number, w: number, hh: number, ext = 0): Anillo => ({ c: new THREE.Vector3(0, -tobilloAlt + hh + ext * 0.5, z), rx: w + ext, rz: hh + ext, ejeX: new THREE.Vector3(1, 0, 0), ejeZ: new THREE.Vector3(0, 1, 0) });
    const forma = [[-0.045, 0.03, 0.045], [0, 0.036, 0.042], [0.06, 0.042, 0.028], [0.12, 0.036, 0.017], [0.165, 0.017, 0.009]];
    const pie = loft(forma.map(([z, w, hh]) => P(z, w, hh)), { segmentos: 8, tapaInicio: true, tapaFin: true });
    const calzado = loft(forma.map(([z, w, hh]) => P(z, w, hh, 0.006)), { segmentos: 8, tapaInicio: true, tapaFin: true });
    const a = pernera?.ancho ?? 1;
    const perneraM = segmento(o, new THREE.Vector3(0, -p.largoMuslo, 0.004), [[0.097, 0.099], [0.09, 0.093], [0.08, 0.082], [0.068, 0.07], [0.061 * a, 0.062 * a]], { segmentos: 10 });
    const perneraG = segmento(o, new THREE.Vector3(0, -p.largoGemelo + 0.01, -0.008), [[0.061 * a, 0.062 * a], [0.062 * a, 0.065 * a], [0.062 * a, 0.064 * a], [0.063 * a, 0.065 * a], [0.066 * a, 0.068 * a]], { segmentos: 10 });
    return { muslo, gemelo, pie, calzado, perneraM, perneraG };
  }, [p, tobilloAlt, pernera?.ancho]);
  return (
    <group position={p.cadera} name={`cadera-${lado}`}>
      <Malla g={geo.muslo} color={piel} />
      {pernera && <Malla g={geo.perneraM} color={pernera.color} tipo={tipoTela(pernera.color)} />}
      <group position={[0, -p.largoMuslo, 0.004]} name={`rodilla-${lado}`}>
        <Malla g={geo.gemelo} color={piel} />
        {pernera && <Malla g={geo.perneraG} color={pernera.color} tipo={tipoTela(pernera.color)} />}
        <group position={[0, -p.largoGemelo, -0.008]} name={`tobillo-${lado}`}>
          <Malla g={geo.pie} color={piel} />
          {zapato && <Malla g={geo.calzado} color={zapato} tipo="calzado" />}
        </group>
      </group>
    </group>
  );
}
