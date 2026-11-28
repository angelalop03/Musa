// Look del día: combina lo que hay en el armario según las reglas de su colorimetría
import { LABIOS, paleta, type Prenda } from '../data';
import { deltaE, hexToLab } from './color';
import type { EntradaDiario } from './stores';

export type Pieza = { nombre: string; hex: string | null; prenda?: Prenda; sugerido?: boolean };
export type Look = { arriba: Pieza; abajo: Pieza; bolso?: Pieza; joya: string; labio: (typeof LABIOS)[number]; rutina: string; porque: string };

const BASICOS_ABAJO: Pieza[] = [
  { nombre: 'Pantalón negro de vestir', hex: '#111111', sugerido: true },
  { nombre: 'Vaquero azul oscuro', hex: '#1C2541', sugerido: true },
  { nombre: 'Falda midi negra satinada', hex: '#151316', sugerido: true },
  { nombre: 'Pantalón gris marengo', hex: '#4A4D55', sugerido: true },
];

const parecido = (hex: string) => {
  const lab = hexToLab(hex);
  return paleta.colores.map((c) => ({ c, d: deltaE(lab, hexToLab(c.hex)) })).sort((a, b) => a.d - b.d)[0].c;
};

function estilo(top: Prenda) {
  const hex = top.hex ?? '#7E8B6A';
  const c = parecido(hex);
  const nombre = top.nombre.toLowerCase();
  if (/salvia|caqui/.test(nombre) || c.nombre.startsWith('Salvia'))
    return { labio: LABIOS[0], joya: 'Aros plateados', rutina: 'soft-bronze-glam', porque: 'El salvia te funciona con maquillaje rosado y plata: no lo lleves con la cara lavada.' };
  if (['especial', 'sensual'].includes(c.categoria) || /burdeos|vino|granate/.test(nombre))
    return { labio: LABIOS[3], joya: 'Aros dorados grandes', rutina: 'diaria', porque: 'La prenda ya es el punto fuerte: maquillaje suave y labio natural con brillo.' };
  if (/choco|marr|espresso/.test(nombre) || ['Espresso', 'Chocolate frío'].includes(c.nombre))
    return { labio: LABIOS[2], joya: 'Collar con estrella dorado', rutina: 'diaria', porque: 'El marrón oscuro armoniza con tu pelo; dale luz con oro y un labio ladrillo rosado.' };
  if (c.categoria === 'neutro')
    return { labio: LABIOS[0], joya: 'Pendientes de gota con piedras', rutina: 'soft-bronze-glam', porque: 'Un neutro limpio te deja poner el punto fuerte en el labio baya.' };
  return { labio: LABIOS[1], joya: 'Aros plateados', rutina: 'diaria', porque: 'Color con presencia: labio rosa malva para que el protagonista sean tus ojos.' };
}

export function looksDelDia(armario: Prenda[], diario: EntradaDiario[], semilla: number): Look[] {
  const tengo = armario.filter((p) => p.estado === 'tengo');
  const recientes = new Set(diario.slice(0, 3).flatMap((e) => e.prendas));
  let arriba = tengo.filter((p) => ['top', 'body', 'jersey', 'vestido'].includes(p.tipo) && p.veredicto !== 'evitar');
  const frescos = arriba.filter((p) => !recientes.has(p.id));
  if (frescos.length >= 3) arriba = frescos;
  if (!arriba.length) return [];
  const abajos: Pieza[] = tengo.filter((p) => ['pantalon', 'falda'].includes(p.tipo)).map((p) => ({ nombre: p.nombre, hex: p.hex, prenda: p }));
  const opcionesAbajo = abajos.length ? abajos : BASICOS_ABAJO;
  const bolsos = tengo.filter((p) => p.tipo === 'bolso');

  // Puntuación de cada prenda de arriba según el diario (lo que mejor te hizo sentir sube)
  const nota = (pid: string) => {
    const es = diario.filter((e) => e.prendas.includes(pid));
    return es.length ? es.reduce((s, e) => s + e.puntuacion, 0) / es.length : 3.5;
  };
  const orden = [...arriba].sort((a, b) => nota(b.id) - nota(a.id));
  const n = orden.length;
  const out: Look[] = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const top = orden[(semilla + i * Math.max(1, Math.floor(n / 3))) % n];
    if (out.some((l) => l.arriba.prenda?.id === top.id)) continue;
    const e = estilo(top);
    const abajo = top.tipo === 'vestido' ? { nombre: 'Medias o pierna desnuda con salón negro', hex: '#111111', sugerido: true } : opcionesAbajo[(semilla + i) % opcionesAbajo.length];
    const bolso = bolsos.length ? { nombre: bolsos[(semilla + i) % bolsos.length].nombre, hex: bolsos[(semilla + i) % bolsos.length].hex, prenda: bolsos[(semilla + i) % bolsos.length] } : undefined;
    out.push({ arriba: { nombre: top.nombre, hex: top.hex, prenda: top }, abajo, bolso, ...e });
  }
  return out;
}

export function lookSVG(arriba: string, abajo: string, bolso?: string | null) {
  return `<svg viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" fill="#ece7e4"/>
  <circle cx="50" cy="20" r="10" fill="#D3A486"/><path d="M40 16 Q50 2 60 16 L62 34 Q50 28 38 34Z" fill="#3A2A22"/>
  <rect x="46" y="29" width="8" height="7" fill="#D3A486"/>
  <path d="M30 40 Q50 32 70 40 L72 74 L28 74Z" fill="${arriba}" stroke="rgba(0,0,0,.15)"/>
  <path d="M44 37 L50 48 L56 37" fill="#D3A486"/>
  <path d="M30 74 L70 74 L68 132 L54 132 L50 86 L46 132 L32 132Z" fill="${abajo}" stroke="rgba(0,0,0,.15)"/>
  ${bolso ? `<rect x="72" y="70" width="18" height="14" rx="3" fill="${bolso}"/><path d="M75 70 Q81 60 87 70" stroke="${bolso}" stroke-width="2" fill="none"/>` : ''}</svg>`;
}
