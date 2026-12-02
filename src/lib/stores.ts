// Colecciones guardadas en el móvil, sembradas con data/*.json
import { useEffect } from 'react';
import { useGuardado } from './db';
import { productosIniciales, type Producto } from '../data';
import type { Nivel } from './color';

export type Deseo = {
  id: string; nombre: string; enlace?: string; tienda?: string; precio?: string; foto?: string; hex?: string;
  nivel?: Nivel; cercaCara?: boolean; nota?: string; respuesta?: string; fecha: string; comprado?: boolean;
};
// «look»: lo que llevabas, en tus palabras («prendas» queda de las entradas antiguas, cuando había armario)
export type EntradaDiario = { id: string; fecha: string; look?: string; prendas?: string[]; maquillaje?: string; labio?: string; puntuacion: number; nota?: string };

// Mezcla las semillas nuevas de /data sin pisar lo que Ángela ha cambiado o borrado
function useSembrado<T extends { id: string }>(clave: string, semillas: T[]) {
  const [lista, setLista, listo] = useGuardado<T[]>(clave, semillas);
  const [borrados, setBorrados, listoB] = useGuardado<string[]>(clave + ':borrados', []);
  useEffect(() => {
    if (!listo || !listoB) return;
    const faltan = semillas.filter((s) => !lista.some((x) => x.id === s.id) && !borrados.includes(s.id));
    if (faltan.length) setLista([...lista, ...faltan]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, listoB]);
  const borrar = (id: string) => { setLista((l) => l.filter((x) => x.id !== id)); setBorrados((b) => [...b, id]); };
  return [lista, setLista, borrar, listo && listoB] as const;
}

export const useProductos = () => useSembrado<Producto>('productos', productosIniciales);
export const useDeseos = () => useGuardado<Deseo[]>('deseos', []);
export const useDiario = () => useGuardado<EntradaDiario[]>('diario', []);
