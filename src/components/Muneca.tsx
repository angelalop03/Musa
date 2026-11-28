// Muñeca ilustrada (de referencias/probador-colores.html) con el top del color elegido
import { sombrear } from '../lib/color';

export type Escote = 'V' | 'R' | 'B';
export type Metal = 'oro' | 'plata';
const METAL: Record<Metal, [string, string]> = { oro: ['#f3d77a', '#b8902f'], plata: ['#f1f2f5', '#9ea3ad'] };

export function munecaSVG(t: string, neck: Escote, metal: Metal, lip: string) {
  const td = sombrear(t, 0.72), tl = sombrear(t, 1.08), m = METAL[metal];
  const skin = '#D3A486', skinD = '#B98466', hair = '#3A2A22', hairL = '#5c4335', brow = '#1E1815', iris = '#8FA6AA', ring = '#5E7479';
  const necks = { V: 'L172 322 L200 412 L228 322', R: 'L168 322 Q200 362 232 322', B: 'L150 330 Q200 346 250 330' };
  const eye = (cx: number, s: string) => `<g><clipPath id="e${s}"><path d="M${cx - 19},181 Q${cx},166 ${cx + 19},180 Q${cx},192 ${cx - 19},181Z"/></clipPath>
  <path d="M${cx - 19},181 Q${cx},166 ${cx + 19},180 Q${cx},192 ${cx - 19},181Z" fill="#f5f0ec"/>
  <g clip-path="url(#e${s})"><circle cx="${cx}" cy="180" r="8.2" fill="${iris}" stroke="${ring}" stroke-width="1.8"/><circle cx="${cx}" cy="180" r="2.7" fill="#161414"/><circle cx="${cx + 2}" cy="177.6" r="1.5" fill="#fff"/></g>
  <path d="M${cx - 20},181 Q${cx},163 ${cx + 20},179" stroke="${brow}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  const freck = [[178, 206], [186, 212], [171, 214], [214, 206], [222, 212], [229, 214], [193, 203], [207, 203], [162, 210], [238, 210], [200, 212]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#9a6449" opacity=".55"/>`).join('');
  const cy = neck === 'V' ? 360 : neck === 'R' ? 347 : 351;
  return `<svg viewBox="0 0 400 520" role="img" aria-label="Muñeca ilustrada con el top del color elegido"><defs>
  <linearGradient id="topG" x1="0" x2="1"><stop offset="0" stop-color="${tl}"/><stop offset=".5" stop-color="${t}"/><stop offset="1" stop-color="${td}"/></linearGradient>
  <radialGradient id="refl" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="${t}" stop-opacity=".22"/><stop offset="1" stop-color="${t}" stop-opacity="0"/></radialGradient>
  <linearGradient id="hairG" x1="0" x2="1"><stop offset="0" stop-color="${hair}"/><stop offset=".5" stop-color="#4a3529"/><stop offset="1" stop-color="#2d201a"/></linearGradient></defs>
 <rect width="400" height="520" fill="#ece7e4"/>
 <path d="M200,56 C104,56 62,130 66,220 C70,280 40,320 52,370 C62,410 36,440 54,476 C76,506 112,488 128,500 C150,510 156,470 156,440 L244,440 C244,470 250,510 272,500 C288,488 324,506 346,476 C364,440 338,410 348,370 C360,320 330,280 334,220 C338,130 296,56 200,56Z" fill="url(#hairG)"/>
 <path d="M176,250 L176,330 L224,330 L224,250Z" fill="${skin}"/>
 <path d="M176,262 Q200,290 224,262 L224,292 Q200,306 176,292Z" fill="${skinD}" opacity=".55"/>
 <path d="M120,330 L280,330 L290,520 L110,520Z" fill="${skin}"/>
 <path d="M54,520 C56,440 62,384 96,358 Q118,340 140,332 ${necks[neck]} L260,332 Q282,340 304,358 C338,384 344,440 346,520Z" fill="url(#topG)" stroke="${td}" stroke-width="1.5"/>
 <path d="M${neck === 'B' ? 158 : 174},${neck === 'B' ? 336 : 326} Q200,${neck === 'V' ? 366 : neck === 'R' ? 352 : 356} ${neck === 'B' ? 242 : 226},${neck === 'B' ? 336 : 326}" stroke="${m[1]}" stroke-width="1.3" fill="none"/>
 <path d="M200,${cy} l3,6 l6,1 l-4.5,4 l1.2,6 l-5.7,-3 l-5.7,3 l1.2,-6 l-4.5,-4 l6,-1Z" fill="${m[0]}" stroke="${m[1]}" stroke-width=".6"/>
 <path d="M200,90 C262,90 274,142 272,182 C270,228 244,266 200,280 C156,266 130,228 128,182 C126,142 138,90 200,90Z" fill="${skin}"/>
 <path d="M200,280 C244,266 270,228 272,182 C266,236 238,270 200,280Z" fill="${skinD}" opacity=".5"/>
 <path d="M140,215 C150,255 175,272 200,277 C225,272 250,255 260,215 C250,262 226,282 200,284 C174,282 150,262 140,215Z" fill="url(#refl)"/>
 <ellipse cx="161" cy="222" rx="16" ry="9" fill="#c9506b" opacity=".18"/><ellipse cx="239" cy="222" rx="16" ry="9" fill="#c9506b" opacity=".18"/>
 ${freck}
 <path d="M147,163 C158,149 182,148 194,155 L193,164 C181,158 163,159 149,168Z" fill="${brow}"/>
 <path d="M253,163 C242,149 218,148 206,155 L207,164 C219,158 237,159 251,168Z" fill="${brow}"/>
 ${eye(171, 'l')}${eye(229, 'r')}
 <path d="M201,184 C199,204 195,220 196,228" stroke="${skinD}" stroke-width="1.4" fill="none" opacity=".7"/>
 <path d="M189,230 Q200,237 211,230" stroke="#8d5a43" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>
 <path d="M181,249 Q190,241 200,245 Q210,241 219,249 Q200,253 181,249Z" fill="${sombrear(lip, 0.85)}"/>
 <path d="M181,249 Q200,264 219,249 Q200,253 181,249Z" fill="${lip}"/>
 <path d="M192,255 Q200,258 208,255" stroke="#fff" stroke-width="1.6" opacity=".25" fill="none" stroke-linecap="round"/>
 <path d="M200,84 C154,82 120,110 114,160 C108,205 94,235 100,272 C106,306 80,332 86,372 C92,410 70,436 82,470 C94,494 124,482 126,452 C128,422 116,402 130,372 C144,342 128,312 140,286 C132,250 124,214 126,180 C128,134 158,100 200,94Z" fill="url(#hairG)"/>
 <path d="M200,84 C246,82 280,110 286,160 C292,205 306,235 300,272 C294,306 320,332 314,372 C308,410 330,436 318,470 C306,494 276,482 274,452 C272,422 284,402 270,372 C256,342 272,312 260,286 C268,250 276,214 274,180 C272,134 242,100 200,94Z" fill="url(#hairG)"/>
 <path d="M120,170 C114,220 100,250 106,290 C110,320 92,345 96,380 M134,300 C122,330 132,360 118,400 M280,170 C286,220 300,250 294,290 C290,320 308,345 304,380 M266,300 C278,330 268,360 282,400" stroke="${hairL}" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>
 <circle cx="130" cy="240" r="14" fill="none" stroke="${m[0]}" stroke-width="4"/><circle cx="130" cy="240" r="14" fill="none" stroke="${m[1]}" stroke-width="1" opacity=".6"/>
 <circle cx="270" cy="240" r="14" fill="none" stroke="${m[0]}" stroke-width="4"/><circle cx="270" cy="240" r="14" fill="none" stroke="${m[1]}" stroke-width="1" opacity=".6"/></svg>`;
}

export function Muneca(props: { color: string; escote: Escote; metal: Metal; labio: string }) {
  return <div className="muneca" dangerouslySetInnerHTML={{ __html: munecaSVG(props.color, props.escote, props.metal, props.labio) }} />;
}
