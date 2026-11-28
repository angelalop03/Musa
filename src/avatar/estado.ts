// Estado del avatar (Zustand). La medida y la foto se guardan solo en este dispositivo (IndexedDB).
import { create } from 'zustand';
import { leer, guardar } from '../lib/db';
import type { MedidaCara } from './medir';
import { AJUSTES_INICIALES, type AjustesCara } from './cara/procesar';
import type { ModoColor } from './cara/geometria';

type Estado = {
  cargado: boolean;
  medida: MedidaCara | null;
  foto: string | null;
  ajustes: AjustesCara;
  modoColor: ModoColor;
  contraste: number;
  verMalla: boolean;
  cargar: () => Promise<void>;
  fijarMedida: (m: MedidaCara, foto: string) => void;
  ajustar: (a: Partial<AjustesCara>) => void;
  set: (p: Partial<Pick<Estado, 'modoColor' | 'contraste' | 'verMalla'>>) => void;
  borrar: () => void;
};

export const useAvatar = create<Estado>((set, get) => ({
  cargado: false, medida: null, foto: null, ajustes: AJUSTES_INICIALES, modoColor: 'foto', contraste: 0.45, verMalla: false,
  cargar: async () => {
    if (get().cargado) return;
    const [medida, foto, ajustes] = await Promise.all([leer<MedidaCara>('avatar-medida'), leer<string>('avatar-foto'), leer<AjustesCara>('avatar-ajustes')]);
    set({ cargado: true, medida: medida ?? null, foto: foto ?? null, ajustes: { ...AJUSTES_INICIALES, ...(ajustes ?? {}) } });
  },
  fijarMedida: (m, foto) => { set({ medida: m, foto }); guardar('avatar-medida', m); guardar('avatar-foto', foto); },
  ajustar: (a) => { const ajustes = { ...get().ajustes, ...a }; set({ ajustes }); guardar('avatar-ajustes', ajustes); },
  set: (p) => set(p),
  borrar: () => { set({ medida: null, foto: null }); guardar('avatar-medida', undefined); guardar('avatar-foto', undefined); },
}));
