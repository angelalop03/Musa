// Estado del avatar (Zustand). La medida, la foto y el look se guardan solo en este dispositivo (IndexedDB).
import { create } from 'zustand';
import { leer, guardar } from '../lib/db';
import type { MedidaCara } from './medir';
import { AJUSTES_INICIALES, type AjustesCara } from './cara/procesar';
import type { ModoColor } from './cara/geometria';
import { PELO_INICIAL, type OpcionesPelo } from './pelo/geometria';
import { ROPA_INICIAL, type OpcionesRopa } from './partes/Ropa';
import { ACCESORIOS_INICIAL, type OpcionesAccesorios } from './partes/Accesorios';

export type Look = { altura: number; pelo: OpcionesPelo; ropa: OpcionesRopa; accesorios: OpcionesAccesorios };
export const LOOK_INICIAL: Look = { altura: 1.65, pelo: PELO_INICIAL, ropa: ROPA_INICIAL, accesorios: ACCESORIOS_INICIAL };

type Estado = {
  cargado: boolean;
  medida: MedidaCara | null;
  foto: string | null;
  ajustes: AjustesCara;
  look: Look;
  modoColor: ModoColor;
  contraste: number;
  verMalla: boolean;
  sinPelo: boolean;
  cargar: () => Promise<void>;
  fijarMedida: (m: MedidaCara, foto: string) => void;
  ajustar: (a: Partial<AjustesCara>) => void;
  vestir: <K extends 'pelo' | 'ropa' | 'accesorios'>(parte: K, p: Partial<Look[K]>) => void;
  fijarAltura: (a: number) => void;
  set: (p: Partial<Pick<Estado, 'modoColor' | 'contraste' | 'verMalla' | 'sinPelo'>>) => void;
  borrar: () => void;
};

export const useAvatar = create<Estado>((set, get) => ({
  cargado: false, medida: null, foto: null, ajustes: AJUSTES_INICIALES, look: LOOK_INICIAL, modoColor: 'foto', contraste: 0.45, verMalla: false, sinPelo: false,
  cargar: async () => {
    if (get().cargado) return;
    const [medida, foto, ajustes, look] = await Promise.all([leer<MedidaCara>('avatar-medida'), leer<string>('avatar-foto'), leer<AjustesCara>('avatar-ajustes'), leer<Look>('avatar-look')]);
    set({
      cargado: true, medida: medida ?? null, foto: foto ?? null, ajustes: { ...AJUSTES_INICIALES, ...(ajustes ?? {}) },
      look: look ? { ...LOOK_INICIAL, ...look, pelo: { ...PELO_INICIAL, ...look.pelo }, ropa: { ...ROPA_INICIAL, ...look.ropa }, accesorios: { ...ACCESORIOS_INICIAL, ...look.accesorios } } : LOOK_INICIAL,
    });
  },
  fijarMedida: (m, foto) => { set({ medida: m, foto }); guardar('avatar-medida', m); guardar('avatar-foto', foto); },
  ajustar: (a) => { const ajustes = { ...get().ajustes, ...a }; set({ ajustes }); guardar('avatar-ajustes', ajustes); },
  vestir: (parte, p) => { const look = { ...get().look, [parte]: { ...get().look[parte], ...p } }; set({ look }); guardar('avatar-look', look); },
  fijarAltura: (altura) => { const look = { ...get().look, altura }; set({ look }); guardar('avatar-look', look); },
  set: (p) => set(p),
  borrar: () => { set({ medida: null, foto: null }); guardar('avatar-medida', undefined); guardar('avatar-foto', undefined); },
}));
