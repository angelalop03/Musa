// Almacenamiento local en IndexedDB (sin cuenta). Todo se queda en el móvil.
import { get, set, del, keys, createStore } from 'idb-keyval';
import { useCallback, useEffect, useRef, useState } from 'react';

const store = createStore('musa', 'datos');
const oyentes = new Map<string, Set<(v: unknown) => void>>();

export const leer = <T,>(k: string) => get<T>(k, store);
export async function guardar<T>(k: string, v: T) {
  await set(k, v, store);
  oyentes.get(k)?.forEach((f) => f(v));
}
export async function borrar(k: string) {
  await del(k, store);
  oyentes.get(k)?.forEach((f) => f(undefined));
}

/** Estado persistente en IndexedDB, sincronizado entre pantallas. */
export function useGuardado<T>(clave: string, inicial: T | (() => T)) {
  const ini = useRef(inicial);
  const [valor, setValor] = useState<T>(() => (typeof ini.current === 'function' ? (ini.current as () => T)() : ini.current));
  const [listo, setListo] = useState(false);
  const actual = useRef(valor);

  useEffect(() => {
    let vivo = true;
    leer<T>(clave).then((v) => {
      if (!vivo) return;
      if (v !== undefined) { actual.current = v; setValor(v); }
      setListo(true);
    });
    const f = (v: unknown) => {
      const nv = (v === undefined ? (typeof ini.current === 'function' ? (ini.current as () => T)() : ini.current) : v) as T;
      actual.current = nv; setValor(nv);
    };
    if (!oyentes.has(clave)) oyentes.set(clave, new Set());
    oyentes.get(clave)!.add(f);
    return () => { vivo = false; oyentes.get(clave)?.delete(f); };
  }, [clave]);

  const actualizar = useCallback((v: T | ((prev: T) => T)) => {
    const nv = typeof v === 'function' ? (v as (p: T) => T)(actual.current) : v;
    actual.current = nv;
    setValor(nv);
    guardar(clave, nv);
  }, [clave]);

  return [valor, actualizar, listo] as const;
}

// Copia de seguridad (todo menos fotos grandes si se pide)
export async function exportarTodo() {
  const ks = (await keys(store)) as string[];
  const out: Record<string, unknown> = {};
  for (const k of ks) out[k] = await get(k, store);
  return out;
}
export async function importarTodo(datos: Record<string, unknown>) {
  for (const [k, v] of Object.entries(datos)) await guardar(k, v);
}

export const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
