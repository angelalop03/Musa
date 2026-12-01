// Avatar completo: cabeza medida + pelo + cuerpo articulado + ropa + accesorios
import { useMemo } from 'react';
import type { MedidaCara } from './medir';
import type { CaraProcesada } from './cara/procesar';
import { metricasCabeza, pielMedia, type OpcionesColor } from './cara/geometria';
import { esqueleto } from './cuerpo/esqueleto';
import { Cabeza } from './partes/Cabeza';
import { Pelo } from './partes/Pelo';
import { Cuello, Torso, Brazo, Pierna } from './partes/Cuerpo';
import { Ropa } from './partes/Ropa';
import { Accesorios } from './partes/Accesorios';
import type { Look } from './estado';

export function useEsqueleto(c: CaraProcesada | null, altura: number) {
  return useMemo(() => {
    if (!c) return null;
    const h = metricasCabeza(c);
    return { h, e: esqueleto(h, altura) };
  }, [c, altura]);
}

export function Avatar({ m, c, color, look, malla = false, sinPelo = false }: { m: MedidaCara; c: CaraProcesada; color: OpcionesColor; look: Look; malla?: boolean; sinPelo?: boolean }) {
  const esq = useEsqueleto(c, look.altura)!;
  const { h, e } = esq;
  // El cuerpo toma el tono medio de la cara tal como se pinta, para que cráneo, cuello y brazos no se vean de otro color
  const piel = useMemo(() => pielMedia(m, c, color), [m, c, color]);
  const r = look.ropa;
  const manga = r.arriba === 'camisa' ? r.colorArriba : null;
  const pernera = r.abajo === 'pantalon' ? { color: r.colorAbajo, ancho: r.anchoPernera } : null;
  return (
    <group name="avatar">
      <Cabeza m={m} c={c} color={color} malla={malla} piel={piel} />
      {!sinPelo && <Pelo h={h} e={e} o={look.pelo} />}
      <Cuello h={h} e={e} piel={piel} />
      <Torso e={e} piel={piel} />
      <Brazo lado={-1} e={e} piel={piel} manga={manga} />
      <Brazo lado={1} e={e} piel={piel} manga={manga} />
      <Pierna lado={-1} e={e} piel={piel} pernera={pernera} zapato={r.zapatos} />
      <Pierna lado={1} e={e} piel={piel} pernera={pernera} zapato={r.zapatos} />
      <Ropa e={e} o={r} />
      <Accesorios h={h} e={e} o={look.accesorios} />
    </group>
  );
}
