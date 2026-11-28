// Siluetas SVG de prendas y figura de look (dibujos propios, se tiñen con el color de la prenda)
import type { TipoPrenda } from '../data';
import { sombrear } from '../lib/color';

const grad = (id: string, hex: string) =>
  `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${sombrear(hex, 1.08)}"/><stop offset=".55" stop-color="${hex}"/><stop offset="1" stop-color="${sombrear(hex, 0.78)}"/></linearGradient>`;

const FORMAS: Record<TipoPrenda, (f: string, l: string) => string> = {
  top: (f, l) => `<path d="M34 18 L46 14 Q50 26 54 14 L66 18 L82 34 L74 44 L66 38 L66 86 L34 86 L34 38 L26 44 L18 34Z" fill="${f}" stroke="${l}"/><path d="M50 26 L50 86" stroke="${l}" opacity=".5"/><circle cx="50" cy="40" r="1.3" fill="${l}"/><circle cx="50" cy="54" r="1.3" fill="${l}"/><circle cx="50" cy="68" r="1.3" fill="${l}"/>`,
  body: (f, l) => `<path d="M33 16 L44 13 L50 34 L56 13 L67 16 L84 52 L77 56 L66 36 L66 70 Q60 82 54 88 L46 88 Q40 82 34 70 L34 36 L23 56 L16 52Z" fill="${f}" stroke="${l}"/><path d="M38 46 Q50 52 62 46" stroke="${l}" opacity=".5" fill="none"/>`,
  jersey: (f, l) => `<path d="M34 16 Q50 24 66 16 L84 30 L82 82 L72 82 L68 40 L68 86 L32 86 L32 40 L28 82 L18 82 L16 30Z" fill="${f}" stroke="${l}"/><path d="M40 17 Q50 22 60 17" stroke="${l}" fill="none"/><path d="M32 80 L68 80" stroke="${l}" opacity=".5"/>`,
  vestido: (f, l) => `<path d="M38 10 L44 10 L50 26 L56 10 L62 10 L64 40 Q60 44 58 46 L76 90 L24 90 L42 46 Q40 44 36 40Z" fill="${f}" stroke="${l}"/><path d="M36 42 Q50 47 64 42" stroke="${l}" opacity=".6" fill="none"/>`,
  abrigo: (f, l) => `<path d="M34 12 L44 10 L50 30 L56 10 L66 12 L82 26 L84 84 L72 84 L70 44 L70 90 L30 90 L30 44 L28 84 L16 84 L18 26Z" fill="${f}" stroke="${l}"/><path d="M44 10 L40 28 L50 40 L60 28 L56 10" fill="none" stroke="${l}"/><path d="M50 40 L50 90" stroke="${l}"/><circle cx="46" cy="52" r="1.6" fill="${l}"/><circle cx="46" cy="66" r="1.6" fill="${l}"/>`,
  pantalon: (f, l) => `<path d="M32 10 L68 10 L74 90 L56 90 L50 34 L44 90 L26 90Z" fill="${f}" stroke="${l}"/><path d="M32 18 L68 18" stroke="${l}" opacity=".6"/>`,
  falda: (f, l) => `<path d="M36 18 L64 18 L80 82 Q50 90 20 82Z" fill="${f}" stroke="${l}"/><path d="M36 24 L64 24" stroke="${l}" opacity=".6"/><path d="M44 26 L38 84 M56 26 L62 84" stroke="${l}" opacity=".35"/>`,
  zapato: (f, l) => `<path d="M18 66 L22 40 Q30 44 34 56 Q48 70 74 68 Q84 70 82 78 L22 78 Z" fill="${f}" stroke="${l}"/><path d="M24 78 L22 90" stroke="${l}" stroke-width="3"/>`,
  bolso: (f, l) => `<path d="M36 36 Q36 16 50 16 Q64 16 64 36" fill="none" stroke="${l}" stroke-width="3"/><rect x="22" y="34" width="56" height="46" rx="8" fill="${f}" stroke="${l}"/><path d="M22 48 L78 48" stroke="${l}" opacity=".5"/><rect x="46" y="44" width="8" height="8" rx="2" fill="${l}"/>`,
  joya: (f, l) => `<circle cx="36" cy="54" r="16" fill="none" stroke="${f}" stroke-width="5"/><circle cx="64" cy="54" r="16" fill="none" stroke="${f}" stroke-width="5"/><circle cx="36" cy="54" r="16" fill="none" stroke="${l}" opacity=".4"/><circle cx="64" cy="54" r="16" fill="none" stroke="${l}" opacity=".4"/>`,
};

export function siluetaSVG(tipo: TipoPrenda, hex: string | null, id = 'g') {
  const h = hex ?? '#b9b3ad';
  const gid = `${id}-${h.slice(1)}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>${grad(gid, h)}</defs><g stroke-width="1.2" stroke-linejoin="round">${FORMAS[tipo](`url(#${gid})`, sombrear(h, 0.6))}</g>${hex ? '' : '<text x="50" y="98" font-size="7" text-anchor="middle" fill="#7a7380" font-family="Inter,sans-serif">color por confirmar</text>'}</svg>`;
}

// Figura de moda con el look completo
export function figuraSVG(o: { id: string; arriba: string; tipoArriba: TipoPrenda; abajo: string; falda: boolean; bolso?: string | null; metal: 'oro' | 'plata'; labio: string }) {
  const skin = '#D3A486', hair = '#3A2A22';
  const m = o.metal === 'oro' ? '#e0bf5a' : '#c9ccd3';
  const ga = `<linearGradient id="fa${o.id}" x1="0" x2="1"><stop offset="0" stop-color="${sombrear(o.arriba, 1.06)}"/><stop offset=".6" stop-color="${o.arriba}"/><stop offset="1" stop-color="${sombrear(o.arriba, 0.8)}"/></linearGradient>`;
  const gb = `<linearGradient id="fb${o.id}" x1="0" x2="1"><stop offset="0" stop-color="${sombrear(o.abajo, 1.1)}"/><stop offset=".6" stop-color="${o.abajo}"/><stop offset="1" stop-color="${sombrear(o.abajo, 0.75)}"/></linearGradient>`;
  const vestido = o.tipoArriba === 'vestido';
  const escote = o.tipoArriba === 'body' || o.tipoArriba === 'vestido' ? 'L56 58 L60 76 L64 58' : o.tipoArriba === 'jersey' ? 'L55 58 Q60 64 65 58' : 'L56 58 L60 70 L64 58';
  const bajo = vestido
    ? `<path d="M46 104 L74 104 L84 176 L36 176Z" fill="url(#fa${o.id})"/>`
    : o.falda
      ? `<path d="M46 104 L74 104 L82 162 L38 162Z" fill="url(#fb${o.id})"/><path d="M50 162 L50 190 M70 162 L70 190" stroke="${skin}" stroke-width="5" stroke-linecap="round"/>`
      : `<path d="M46 104 L74 104 L76 188 L64 188 L60 122 L56 188 L44 188Z" fill="url(#fb${o.id})"/>`;
  const piernas = vestido ? `<path d="M50 176 L50 190 M70 176 L70 190" stroke="${skin}" stroke-width="5" stroke-linecap="round"/>` : '';
  return `<svg viewBox="0 0 120 200" role="img" aria-label="Figura con el look"><defs>${ga}${gb}</defs>
  <path d="M60 12 C46 12 42 24 43 38 C44 54 40 66 44 78 L76 78 C80 66 76 54 77 38 C78 24 74 12 60 12Z" fill="${hair}"/>
  <rect x="55" y="44" width="10" height="16" fill="${skin}"/>
  <ellipse cx="60" cy="32" rx="11" ry="14" fill="${skin}"/>
  <path d="M49 28 C50 18 56 16 60 16 C66 16 71 20 71 30 C68 22 62 20 56 24 C53 26 50 28 49 28Z" fill="${hair}"/>
  <path d="M53 28 h5 M62 28 h5" stroke="#1E1815" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M56 39 Q60 42 64 39" stroke="${o.labio}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
  <circle cx="48.5" cy="36" r="2.4" fill="none" stroke="${m}" stroke-width="1.2"/><circle cx="71.5" cy="36" r="2.4" fill="none" stroke="${m}" stroke-width="1.2"/>
  <path d="M42 60 Q50 56 56 58 ${escote} Q70 56 78 60 L82 100 L74 104 L46 104 L38 100Z" fill="url(#fa${o.id})"/>
  <path d="M42 60 L34 98 L39 100 L46 72 M78 60 L86 98 L81 100 L74 72" fill="url(#fa${o.id})"/>
  <circle cx="36" cy="101" r="3" fill="${skin}"/><circle cx="84" cy="101" r="3" fill="${skin}"/>
  ${bajo}${piernas}
  <path d="M42 190 l10 0 l0 4 l-12 0Z M62 190 l10 0 l2 4 l-12 0Z" fill="#141216"/>
  ${o.bolso ? `<path d="M88 92 Q93 80 98 92" fill="none" stroke="${o.bolso}" stroke-width="1.6"/><rect x="84" y="92" width="18" height="14" rx="3" fill="${o.bolso}"/>` : ''}
  </svg>`;
}
