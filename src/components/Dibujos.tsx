// Dibujos SVG propios: cara con zonas de maquillaje (face chart) y productos
import type { Zona } from '../data/rutinas';
import type { Producto } from '../data';

const SKIN = '#D3A486', HAIR = '#3A2A22', BROW = '#1E1815';

export const Z: Record<Zona, string> = {
  face: '<path d="M120,30 C165,30 176,72 175,105 C174,145 152,178 120,190 C88,178 66,145 65,105 C64,72 75,30 120,30Z"/>',
  forehead: '<path d="M78,70 Q120,30 162,70 Q150,52 120,46 Q90,52 78,70Z"/><ellipse cx="72" cy="84" rx="6" ry="13"/><ellipse cx="168" cy="84" rx="6" ry="13"/>',
  lids: '<ellipse cx="98" cy="102" rx="13" ry="6"/><ellipse cx="142" cy="102" rx="13" ry="6"/>',
  primerEye: '<path d="M84,104 Q98,82 112,104 Q98,96 84,104Z"/><path d="M128,104 Q142,82 156,104 Q142,96 128,104Z"/><path d="M86,112 Q98,118 110,112 Q98,121 86,112Z"/><path d="M130,112 Q142,118 154,112 Q142,121 130,112Z"/>',
  crease: '<path d="M83,101 Q98,86 113,101 Q98,92 83,101Z"/><path d="M127,101 Q142,86 157,101 Q142,92 127,101Z"/>',
  outerV: '<path d="M84,108 L80,96 Q88,90 96,94 Q88,98 84,108Z"/><path d="M156,108 L160,96 Q152,90 144,94 Q152,98 156,108Z"/>',
  lower: '<path d="M86,112 Q98,118 111,112 Q98,121 86,112Z"/><path d="M129,112 Q142,118 154,112 Q142,121 129,112Z"/>',
  upperLine: '<path d="M84,106 Q98,95 112,105 Q98,99 84,106Z"/><path d="M128,105 Q142,95 156,106 Q142,99 128,105Z"/>',
  inner: '<circle cx="110" cy="108" r="3"/><circle cx="130" cy="108" r="3"/>',
  under: '<path d="M88,115 Q98,121 110,114 Q104,128 96,128 Q90,124 88,115Z"/><path d="M152,115 Q142,121 130,114 Q136,128 144,128 Q150,124 152,115Z"/>',
  nose: '<path d="M112,128 Q120,124 128,128 Q126,138 120,139 Q114,138 112,128Z"/>',
  temples: '<ellipse cx="72" cy="86" rx="7" ry="15"/><ellipse cx="168" cy="86" rx="7" ry="15"/>',
  hollows: '<ellipse cx="80" cy="135" rx="17" ry="5" transform="rotate(-24 80 135)"/><ellipse cx="160" cy="135" rx="17" ry="5" transform="rotate(24 160 135)"/>',
  jaw: '<path d="M70,140 Q86,175 112,186 Q90,182 72,156Z"/><path d="M170,140 Q154,175 128,186 Q150,182 168,156Z"/>',
  cheeks: '<ellipse cx="84" cy="124" rx="14" ry="7" transform="rotate(-24 84 124)"/><ellipse cx="156" cy="124" rx="14" ry="7" transform="rotate(24 156 124)"/>',
  high: '<ellipse cx="80" cy="117" rx="10" ry="3" transform="rotate(-22 80 117)"/><ellipse cx="160" cy="117" rx="10" ry="3" transform="rotate(22 160 117)"/><ellipse cx="120" cy="122" rx="2" ry="7"/><ellipse cx="120" cy="152" rx="4" ry="1.6"/><circle cx="110" cy="107" r="2"/><circle cx="130" cy="107" r="2"/>',
  tzone: '<ellipse cx="120" cy="60" rx="30" ry="14"/><rect x="113" y="92" width="14" height="44" rx="7"/><ellipse cx="120" cy="174" rx="12" ry="6"/>',
  brows: '<path d="M80,93 C88,84 104,84 112,88 L111,94 C102,90 90,91 81,97Z"/><path d="M160,93 C152,84 136,84 128,88 L129,94 C138,90 150,91 159,97Z"/>',
  lips: '<path d="M104,158 Q112,152 120,155 Q128,152 136,158 Q120,172 104,158Z"/>',
  lashes: '<path d="M84,102 l-4,-6 M89,99 l-2,-7 M95,97 l-1,-7 M101,97 l1,-7 M107,98 l2,-6 M156,102 l4,-6 M151,99 l2,-7 M145,97 l1,-7 M139,97 l-1,-7 M133,98 l-2,-6" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
  spray: '<path d="M60,40 L180,180 M180,40 L60,180 M120,24 L120,196 M60,110 L180,110" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" fill="none"/>',
};

export function caraSVG(zonas: [Zona, string, number?][]) {
  const ov = zonas.map(([k, c, o]) => {
    const s = Z[k];
    const st = /stroke-width/.test(s);
    return `<g ${st ? `stroke="${c}"` : `fill="${c}"`} opacity="${o ?? 0.55}">${s}</g>`;
  }).join('');
  const labios = zonas.some((z) => z[0] === 'lips');
  return `<svg viewBox="0 0 240 230" role="img" aria-label="Rostro con la zona de aplicación marcada">
 <path d="M120,12 C56,12 36,70 40,130 C42,175 30,200 36,228 L204,228 C210,200 198,175 200,130 C204,70 184,12 120,12Z" fill="${HAIR}"/>
 <rect x="104" y="170" width="32" height="60" fill="${SKIN}"/>
 <path d="M120,30 C165,30 176,72 175,105 C174,145 152,178 120,190 C88,178 66,145 65,105 C64,72 75,30 120,30Z" fill="${SKIN}"/>
 ${[[96, 127], [102, 131], [90, 132], [144, 127], [138, 131], [150, 132], [116, 126], [124, 126]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#9a6449" opacity=".5"/>`).join('')}
 ${ov}
 <path d="M120,26 C92,26 74,44 70,74 C80,52 98,40 120,36 C142,40 160,52 170,74 C166,44 148,26 120,26Z" fill="${HAIR}"/>
 <path d="M80,93 C88,84 104,84 112,88 L111,94 C102,90 90,91 81,97Z" fill="${BROW}"/><path d="M160,93 C152,84 136,84 128,88 L129,94 C138,90 150,91 159,97Z" fill="${BROW}"/>
 <path d="M85,107 Q98,99 111,107 Q98,113 85,107Z" fill="#f6f1ed"/><path d="M129,107 Q142,99 155,107 Q142,113 129,107Z" fill="#f6f1ed"/>
 <circle cx="98" cy="107" r="4.6" fill="#8FA6AA" stroke="#5E7479" stroke-width="1.2"/><circle cx="142" cy="107" r="4.6" fill="#8FA6AA" stroke="#5E7479" stroke-width="1.2"/>
 <circle cx="98" cy="107" r="1.8" fill="#151313"/><circle cx="142" cy="107" r="1.8" fill="#151313"/>
 <path d="M84,107 Q98,96 112,106 M128,106 Q142,96 156,107" stroke="${BROW}" stroke-width="1.8" fill="none"/>
 <path d="M120,112 C118,124 115,132 116,137 M114,140 Q120,143 126,140" stroke="#a8735a" stroke-width="1.2" fill="none" opacity=".6"/>
 ${labios ? '' : '<path d="M106,158 Q113,153 120,156 Q127,153 134,158 Q120,168 106,158Z" fill="#C27A76"/>'}
 </svg>`;
}

export function Cara({ zonas, className }: { zonas: [Zona, string, number?][]; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: caraSVG(zonas) }} />;
}

// ---------- Productos ----------
const PALETAS: Record<string, string[]> = {
  'w7-london': ['#e9d3c0', '#c9a083', '#a8735a', '#8a5a43', '#6e4a3a', '#b77a6a', '#5b3a31', '#d8b49a', '#4a2e27'],
  'catrice-tiny': ['#ecc9c3', '#e3b0a8', '#c98a8e', '#b46a78', '#7a3f55', '#5B2A4A'],
};
const hl = (x: number, y: number, w: number, h: number, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" opacity=".28"/>`;

function forma(p: Pick<Producto, 'id' | 'tipo' | 'hex'>): string {
  const a = p.hex || '#d8c8bc';
  const t = p.tipo;
  if (PALETAS[p.id]) {
    const cs = PALETAS[p.id];
    if (cs.length === 9) return `<rect x="14" y="4" width="72" height="72" rx="5" fill="#6b4a3f"/>` + cs.map((c, i) => `<rect x="${20 + (i % 3) * 21}" y="${10 + Math.floor(i / 3) * 21}" width="18" height="18" rx="3" fill="${c}"/>`).join('');
    return `<rect x="10" y="12" width="80" height="56" rx="5" fill="#efe8e6" stroke="#d9cfcd"/>` + cs.map((c, i) => `<rect x="${16 + (i % 3) * 24}" y="${18 + Math.floor(i / 3) * 24}" width="21" height="20" rx="3" fill="${c}"/>`).join('');
  }
  switch (t) {
    case 'prebase-ojos': return `<path d="M10,32 L16,30 L16,50 L10,48Z" fill="#d8d2ca"/><rect x="16" y="29" width="58" height="22" rx="3" fill="#f4f1ec" stroke="#d6cfc6"/><rect x="74" y="32" width="16" height="16" rx="2" fill="#1b1b1b"/>${hl(20, 32, 46, 4)}<rect x="28" y="36" width="30" height="2" fill="#9a9a9a" opacity=".5"/>`;
    case 'lapiz-ojos': case 'perfilador': return `<g transform="rotate(-20 50 40)"><rect x="8" y="35" width="70" height="10" rx="2" fill="${a}"/><path d="M78,35 L92,40 L78,45Z" fill="#e8c9a0"/><path d="M88,38.6 L92,40 L88,41.4Z" fill="${a}"/>${hl(10, 36, 60, 2, 1)}</g>`;
    case 'base': return `<rect x="28" y="24" width="44" height="52" rx="16" fill="${a}"/><rect x="33" y="6" width="34" height="22" rx="10" fill="#fff" stroke="#ddd"/>${hl(33, 32, 8, 34, 4)}`;
    case 'hidratante': case 'contorno-ojos': return `<rect x="34" y="20" width="32" height="56" rx="6" fill="${a}" stroke="#d4dbe2"/><rect x="40" y="8" width="20" height="14" rx="3" fill="#e9edf1" stroke="#cfd6dd"/><rect x="42" y="40" width="16" height="16" rx="1" fill="#2a7fd4"/>${hl(37, 24, 5, 46, 2)}`;
    case 'corrector': case 'precorrector': return `<g transform="rotate(-20 50 40)"><circle cx="14" cy="40" r="7" fill="${a}"/><rect x="18" y="32" width="46" height="16" rx="4" fill="${a}"/><rect x="62" y="31" width="28" height="18" rx="4" fill="${t === 'precorrector' ? '#f0b99f' : '#8a2a4a'}"/>${hl(22, 34, 36, 3)}</g>`;
    case 'bronceador-crema': case 'iluminador': case 'iluminador-crema': return `<ellipse cx="50" cy="44" rx="34" ry="30" fill="${t === 'bronceador-crema' ? '#c99a62' : '#e6c3b4'}"/><ellipse cx="50" cy="42" rx="26" ry="23" fill="${a}"/><ellipse cx="42" cy="34" rx="9" ry="5" fill="#fff" opacity=".3"/>`;
    case 'polvos': return `<rect x="24" y="10" width="52" height="24" rx="4" fill="#141414"/><rect x="24" y="34" width="52" height="38" rx="4" fill="${a}" stroke="#d7c3b0"/>${hl(28, 38, 6, 30)}`;
    case 'bronceador-polvo': case 'polvo-bronce': return `<rect x="20" y="6" width="60" height="68" rx="${t === 'polvo-bronce' ? 30 : 7}" fill="${t === 'polvo-bronce' ? '#b8714b' : '#9b2a5a'}"/><rect x="28" y="14" width="44" height="52" rx="${t === 'polvo-bronce' ? 22 : 5}" fill="${a}"/>${hl(31, 17, 10, 40, 4)}`;
    case 'colorete': return `<circle cx="50" cy="12" r="8" fill="#d6b56a"/><rect x="43" y="18" width="14" height="14" rx="2" fill="#d6b56a"/><rect x="36" y="30" width="28" height="44" rx="6" fill="${a}"/>${hl(39, 34, 5, 34, 2)}`;
    case 'colorete-barra': case 'sombra-barra': return t === 'sombra-barra'
      ? `<g transform="rotate(-20 50 40)"><rect x="10" y="34" width="60" height="12" rx="5" fill="#111"/><rect x="70" y="35" width="18" height="10" rx="4" fill="${a}"/>${hl(14, 36, 50, 2, 1)}</g>`
      : `<rect x="34" y="8" width="32" height="66" rx="9" fill="${a}"/><rect x="34" y="34" width="32" height="2" fill="#000" opacity=".15"/>${hl(38, 12, 6, 56, 3)}`;
    case 'mascara': return `<rect x="38" y="3" width="24" height="36" rx="12" fill="#a8527f"/><rect x="38" y="41" width="24" height="36" rx="12" fill="#a8527f"/>${hl(42, 8, 5, 26, 3)}${hl(42, 46, 5, 26, 3)}`;
    case 'gloss': return `<g transform="rotate(-20 50 40)"><rect x="10" y="33" width="52" height="14" rx="4" fill="${a}"/><rect x="62" y="32" width="30" height="16" rx="3" fill="#c9a0a0"/>${hl(14, 35, 42, 3)}</g>`;
    case 'fijador': return `<rect x="42" y="4" width="16" height="14" rx="3" fill="#8b6bb0"/><rect x="56" y="8" width="8" height="4" rx="1" fill="#8b6bb0"/><rect x="32" y="18" width="36" height="58" rx="7" fill="#1b1b1b"/><rect x="38" y="30" width="24" height="30" rx="3" fill="#8b6bb0" opacity=".85"/>${hl(35, 22, 5, 50, 3)}`;
    case 'champu': return `<rect x="34" y="18" width="32" height="58" rx="9" fill="${a}" stroke="#cdbfa8"/><rect x="40" y="6" width="20" height="14" rx="3" fill="#7a5a3a"/><rect x="38" y="38" width="24" height="20" rx="2" fill="#5b3b25"/><circle cx="50" cy="48" r="5" fill="#f3e6cf"/>${hl(37, 22, 5, 50, 3)}`;
    case 'mascarilla': return `<rect x="22" y="22" width="56" height="12" rx="4" fill="#5b3b25"/><path d="M24 34 L76 34 L72 72 Q50 78 28 72Z" fill="${a}" stroke="#cdbfa8"/><circle cx="50" cy="53" r="7" fill="#f3e6cf" stroke="#5b3b25"/>${hl(30, 38, 6, 28, 3)}`;
    case 'aceite-pelo': return `<rect x="42" y="4" width="16" height="10" rx="2" fill="#2a2a2a"/><rect x="45" y="13" width="10" height="8" fill="#c9c2b6"/><path d="M38 24 Q38 20 44 20 L56 20 Q62 20 62 24 L64 74 Q50 78 36 74Z" fill="${a}" opacity=".92"/><rect x="40" y="44" width="20" height="16" rx="2" fill="#5b3b25"/>${hl(41, 26, 4, 44, 2)}`;
    case 'espuma': return `<rect x="38" y="4" width="24" height="12" rx="4" fill="#d8d2cc"/><rect x="35" y="15" width="30" height="62" rx="8" fill="#1f5c8a"/><rect x="35" y="36" width="30" height="18" fill="${a}"/><circle cx="50" cy="45" r="5" fill="#d9a85b"/>${hl(38, 18, 4, 54, 2)}`;
    case 'moldeador': return `<g transform="rotate(-25 50 40)"><rect x="8" y="34" width="44" height="14" rx="7" fill="${a}"/><rect x="50" y="35" width="40" height="12" rx="6" fill="#6b6b74"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${53 + i * 5}" y="30" width="1.6" height="22" rx=".8" fill="#e7b8c4"/>`).join('')}<circle cx="18" cy="41" r="2.4" fill="#e7b8c4"/></g>`;
    case 'rulos': return [0, 1, 2].map((i) => `<g transform="rotate(${-30 + i * 22} 50 40) translate(0 ${-14 + i * 14})"><rect x="14" y="36" width="72" height="11" rx="5.5" fill="${i === 1 ? '#c98da0' : a}"/><path d="M20 41.5 h60" stroke="#fff" stroke-width="1" opacity=".5" stroke-dasharray="3 4"/></g>`).join('');
    case 'crema-corporal': return `<path d="M30 74 L70 74 L74 22 Q74 14 66 14 L34 14 Q26 14 26 22Z" fill="${a}" stroke="#d6cdbf"/><rect x="38" y="4" width="24" height="11" rx="3" fill="#2b5b9a"/><text x="50" y="44" font-size="9" text-anchor="middle" fill="#2b5b9a" font-family="Georgia" font-weight="700">coco</text>${hl(30, 20, 5, 48, 3)}`;
    case 'perfume': return `<rect x="42" y="6" width="16" height="12" rx="2" fill="#1b1b1b"/><rect x="46" y="16" width="8" height="6" fill="#c9a35b"/><rect x="28" y="22" width="44" height="54" rx="4" fill="${a}" opacity=".9"/><rect x="34" y="40" width="32" height="16" fill="#f6efe6" opacity=".9"/><text x="50" y="51" font-size="6.5" text-anchor="middle" fill="#3a2418" font-family="Georgia" letter-spacing=".5">ZARA</text>${hl(31, 25, 5, 46, 2)}`;
    case 'brocha': return `<g transform="rotate(-30 50 40)"><rect x="8" y="37" width="50" height="6" rx="3" fill="#d1665a"/><rect x="58" y="35" width="14" height="10" rx="2" fill="#e0a59a"/><path d="M72,34 Q92,32 94,40 Q92,48 72,46Z" fill="#222"/><path d="M84,34 Q94,34 94,40 Q94,46 84,46Z" fill="#f4f4f4"/></g>`;
    default: return `<rect x="26" y="14" width="48" height="52" rx="8" fill="${a}"/>${hl(30, 18, 6, 44, 3)}`;
  }
}

export function productoSVG(p: Pick<Producto, 'id' | 'tipo' | 'hex'>) {
  return `<svg viewBox="0 0 100 80" aria-hidden="true">${forma(p)}</svg>`;
}

export function DibujoProducto({ p, size }: { p: Pick<Producto, 'id' | 'tipo' | 'hex'>; size?: 'sm' }) {
  return <span className={'drw' + (size ? ' sm' : '')} dangerouslySetInnerHTML={{ __html: productoSVG(p) }} />;
}
