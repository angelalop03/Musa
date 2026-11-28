// Datos iniciales: se importan tal cual desde /data (fuente de verdad compartida con la IA)
import perfilJson from '../../data/perfil.json';
import paletaJson from '../../data/paleta.json';
import maquillajeJson from '../../data/maquillaje.json';
import armarioJson from '../../data/armario.json';
import cuidadoJson from '../../data/cuidado.json';

export const cuidado = cuidadoJson as {
  pelo: { objetivo: string; productos: { id: string; marca: string; nombre: string; tipo: string; hex: string; uso: string }[]; te_falta: string[] };
  olor: { firma: string; productos: { id: string; marca: string; nombre: string; tipo: string; hex: string; uso: string; capa: string }[]; te_falta: string[] };
};

export type Categoria = 'neutro' | 'top' | 'especial' | 'elegante' | 'romantico' | 'sensual' | 'evitar';
export type ColorPaleta = { nombre: string; hex: string; categoria: Categoria; porque: string; combina: string; cercaCara: boolean };
export type TipoPrenda = 'top' | 'body' | 'vestido' | 'abrigo' | 'jersey' | 'pantalon' | 'falda' | 'zapato' | 'bolso' | 'joya';
export type VeredictoPrenda = 'ok' | 'limite' | 'evitar';
export type Prenda = {
  id: string; nombre: string; tipo: TipoPrenda; hex: string | null; foto?: string;
  veredicto: VeredictoPrenda; notas?: string; estado: 'tengo' | 'pedido' | 'deseo'; temporada?: string; etiquetas?: string[];
};
export type Joya = { nombre: string; metal: string; veredicto: string };
export type Producto = {
  id: string; marca: string; nombre: string; tipo: string; tono?: string; hex?: string; uso: string;
  valoracion: 'si' | 'moderacion' | 'revisar' | 'no'; nota?: string; agotado?: boolean;
};

export const perfil = perfilJson;
export const paleta = paletaJson as unknown as { version: number; colores: ColorPaleta[]; metales: { ideal: string; evitar: string }; pelo: { si: [string, string][]; no: [string, string][] } };
export const productosIniciales = maquillajeJson.productos as Producto[];
export const comprasIniciales = maquillajeJson.compras_recomendadas as string[];
export const armarioInicial = (armarioJson.prendas as Prenda[]).map((p) => ({ ...p }));
export const joyas = armarioJson.joyas as Joya[];

export const CATEGORIAS: { id: Categoria; nombre: string; texto: string }[] = [
  { id: 'especial', nombre: 'Tu color estrella', texto: 'El que mejor te sienta: úsalo cerca de la cara siempre que puedas.' },
  { id: 'neutro', nombre: 'Neutros', texto: 'La base del armario. Oscuros y fríos, o blanco óptico.' },
  { id: 'top', nombre: 'Para iluminar', texto: 'Ecos apagados de tus ojos: los aclaran sin competir.' },
  { id: 'elegante', nombre: 'Elegantes', texto: 'Profundos y sofisticados, para el día a día con glamour.' },
  { id: 'romantico', nombre: 'Románticos', texto: 'Rosas con cuerpo, nunca pastel.' },
  { id: 'sensual', nombre: 'Sensuales', texto: 'Rojos profundos sin naranja, para la noche.' },
  { id: 'evitar', nombre: 'Mejor lejos de la cara', texto: 'Úsalos en bolso, zapato o pantalón, nunca junto al rostro.' },
];

export const TIPOS_PRENDA: { id: TipoPrenda; nombre: string; cercaCara: boolean }[] = [
  { id: 'top', nombre: 'Top / camisa', cercaCara: true },
  { id: 'body', nombre: 'Body', cercaCara: true },
  { id: 'jersey', nombre: 'Jersey', cercaCara: true },
  { id: 'vestido', nombre: 'Vestido', cercaCara: true },
  { id: 'abrigo', nombre: 'Abrigo / chaqueta', cercaCara: true },
  { id: 'pantalon', nombre: 'Pantalón', cercaCara: false },
  { id: 'falda', nombre: 'Falda', cercaCara: false },
  { id: 'zapato', nombre: 'Zapatos', cercaCara: false },
  { id: 'bolso', nombre: 'Bolso', cercaCara: false },
  { id: 'joya', nombre: 'Joya / accesorio', cercaCara: true },
];
export const cercaDeLaCara = (t: TipoPrenda) => TIPOS_PRENDA.find((x) => x.id === t)?.cercaCara ?? true;
export const nombreTipo = (t: TipoPrenda) => TIPOS_PRENDA.find((x) => x.id === t)?.nombre ?? t;

export const VALORACION: Record<Producto['valoracion'], { txt: string; cls: string }> = {
  si: { txt: 'Te favorece', cls: 'ok' },
  moderacion: { txt: 'Con moderación', cls: 'mid' },
  revisar: { txt: 'Revisar tono', cls: 'info' },
  no: { txt: 'No te favorece', cls: 'no' },
};

// Labiales del día: rotan con la fecha (todos de su inventario)
export const LABIOS = [
  { nombre: 'Baya jugosa', productos: 'Perfilador NYX + Fenty Gloss Bomb + toque de Lip Injection', hex: '#8E2E4A', cuando: 'Ojo suave con bronce y rosa' },
  { nombre: 'Rosa malva de día', productos: 'Catrice Plumping liner + gloss Kiko rosa malva', hex: '#c07a8a', cuando: 'Ojo ciruela intenso o look de oficina' },
  { nombre: 'Ladrillo rosado', productos: '3INA 362 a toquecitos + Lip Injection en el centro', hex: '#a8504f', cuando: 'Con bronceado, en tonos chocolate y salvia' },
  { nombre: 'Natural con brillo', productos: 'Perfilador NYX difuminado + Too Faced Lip Injection', hex: '#C27A76', cuando: 'Cuando la ropa ya es el punto fuerte (burdeos, vino)' },
];
