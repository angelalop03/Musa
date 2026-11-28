// Texturas de la cara 3D, dibujadas como SVG en las mismas coordenadas que la «face chart» (240×230)
// y proyectadas de frente sobre la cabeza. El recuadro 58..182 × 20..200 cubre la cabeza entera.
import { Z } from '../components/Dibujos';
import type { Zona } from '../data/rutinas';
import { sombrear } from '../lib/color';

export const VB = { x: 58, y: 20, w: 124, h: 180 };
export type Capa = [Zona, string, number?];

const SKIN = '#C99677';
const NITIDAS: Zona[] = ['lashes', 'upperLine', 'lower', 'brows', 'lips', 'inner'];

function capa([k, c, o]: Capa) {
  const s = Z[k];
  const trazo = /stroke-width/.test(s);
  return `<g ${trazo ? `stroke="${c}"` : `fill="${c}"`} opacity="${o ?? 0.55}">${s}</g>`;
}

// Ojo izquierdo (el derecho es su reflejo): pliegue, blanco, iris gris azulado con halo verde agua y pestañas
const OJO = `<g transform="translate(98 106.5) scale(1.24) translate(-98 -106.5)">
 <path d="M84,103 Q98,93 112,102" stroke="#a87660" stroke-width="1" fill="none" opacity=".6"/>
 <path d="M85,107 Q98,99 111,107 Q98,113 85,107Z" fill="#f3eee9"/>
 <g clip-path="url(#oi)"><circle cx="98" cy="106.5" r="5" fill="#8FA6AA"/><circle cx="98" cy="106.5" r="5" fill="none" stroke="#56696d" stroke-width="1.1"/><circle cx="98" cy="106.5" r="2.6" fill="#9fbcb4" opacity=".5"/><circle cx="98" cy="106.5" r="1.9" fill="#141212"/><circle cx="99.6" cy="104.9" r="1" fill="#fff"/><rect x="84" y="99" width="28" height="3.2" fill="#000" opacity=".14"/></g>
 <path d="M84,107 Q98,97.5 112,106" stroke="#1E1815" stroke-width="1.8" fill="none" stroke-linecap="round"/>
 <path d="M84,107 l-2.6,-2.3" stroke="#1E1815" stroke-width="1.2" stroke-linecap="round"/>
 <path d="M87,110 Q98,114.5 110,109" stroke="#6b4a3d" stroke-width=".6" fill="none" opacity=".7"/></g>`;
const OJOS = `<defs><clipPath id="oi"><path d="M85,107 Q98,99 111,107 Q98,113 85,107Z"/></clipPath></defs>${OJO}<g transform="translate(240 0) scale(-1 1)">${OJO}</g>`;

export function svgCara(maquillaje: Capa[], labio: string | null) {
  const suaves = maquillaje.filter(([k]) => !NITIDAS.includes(k) && k !== 'spray' && k !== 'face');
  const base = maquillaje.filter(([k]) => k === 'face');
  const nitidas = maquillaje.filter(([k]) => NITIDAS.includes(k) && k !== 'lips' && k !== 'brows');
  const cejas = maquillaje.filter(([k]) => k === 'brows');
  const lab = maquillaje.find(([k]) => k === 'lips');
  const colorLabio = labio ?? (lab ? lab[1] : '#C27A76');
  const pecas = [[96, 127], [102, 131], [90, 132], [144, 127], [138, 131], [150, 132], [116, 126], [124, 126], [108, 124], [132, 124], [86, 128], [154, 128], [112, 130], [128, 130]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${0.7 + (i % 3) * 0.25}" fill="#8f5a40" opacity=".42"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="1024" height="1024" preserveAspectRatio="none">
<defs>
 <radialGradient id="tono" cx="120" cy="112" r="78" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D2A285"/><stop offset=".75" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN}"/></radialGradient>
 <filter id="suave" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
 <filter id="fina" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".45"/></filter>
 <filter id="leve" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs>
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="${SKIN}"/>
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="url(#tono)"/>
<g filter="url(#suave)" opacity=".5"><ellipse cx="86" cy="126" rx="12" ry="6" fill="#d98a86"/><ellipse cx="154" cy="126" rx="12" ry="6" fill="#d98a86"/><ellipse cx="120" cy="131" rx="6" ry="4" fill="#d98a86"/></g>
<g filter="url(#leve)" opacity=".55"><path d="M84,112 Q98,120 112,112 Q104,124 96,124 Q88,120 84,112Z" fill="#b07a64"/><path d="M156,112 Q142,120 128,112 Q136,124 144,124 Q152,120 156,112Z" fill="#b07a64"/></g>
<g filter="url(#leve)" opacity=".35"><path d="M112,96 L114,132 M128,96 L126,132" stroke="#9c6b52" stroke-width="2.4"/></g>
${pecas}
<g filter="url(#suave)">${base.map(capa).join('')}</g>
<g filter="url(#suave)">${suaves.map(capa).join('')}</g>
${OJOS}
<g filter="url(#fina)">${nitidas.map(capa).join('')}</g>
<g filter="url(#fina)"><path d="M78,94 C86,83 104,82 113,87 L112,94 C102,89 90,90 80,98Z" fill="#1E1815"/><path d="M162,94 C154,83 136,82 127,87 L128,94 C138,89 150,90 160,98Z" fill="#1E1815"/>${cejas.map(capa).join('')}</g>
<g filter="url(#fina)" transform="translate(120 160) scale(1.12) translate(-120 -160)">
 <path d="M104,157 Q112,151 120,154.5 Q128,151 136,157 Q120,159 104,157Z" fill="${sombrear(colorLabio, 0.84)}"/>
 <path d="M104,157 Q120,159 136,157 Q129,169 120,169.5 Q111,169 104,157Z" fill="${colorLabio}"/>
 <path d="M104,157 Q120,159.5 136,157" stroke="#6a3b36" stroke-width=".7" fill="none" opacity=".7"/>
 <ellipse cx="120" cy="163.5" rx="6" ry="1.6" fill="#fff" opacity="${lab || labio ? 0.38 : 0.18}"/>
</g>
<path d="M114,140 Q120,143.5 126,140" stroke="#8d5a43" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>
<rect x="${VB.x}" y="${VB.y}" width="5" height="5" fill="${SKIN}"/>
</svg>`;
}

// Capa que brilla sobre la zona del paso actual (fondo negro = sin efecto en mezcla aditiva)
export function svgResalte(zonas: Zona[]) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="512" height="512" preserveAspectRatio="none">
<defs><filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#000"/>
<g filter="url(#b)">${zonas.filter((z) => z !== 'spray').map((z) => `<g fill="#fff" stroke="#fff">${Z[z].replace(/stroke-width="[\d.]+"/, 'stroke-width="4"')}</g>`).join('')}</g></svg>`;
}

// Máscara del casco de pelo: blanco = pelo, negro = se ve la cara. por debajo de la nariz no hay casco (ahí caen los mechones)
export function svgMascaraPelo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="512" height="512" preserveAspectRatio="none">
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/>
<path d="M120,52 C128,51 136,54 144,58 C156,62 166,70 170,84 L172,98 L175,112 C174,146 152,180 120,196 C88,180 66,146 65,112 L68,98 L70,84 C74,70 84,62 96,58 C104,54 112,51 120,52Z" fill="#000"/>
<rect x="${VB.x}" y="133" width="${VB.w}" height="70" fill="#000"/></svg>`;
}

export function pintarSVG(svg: string, canvas: HTMLCanvasElement): Promise<void> {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ok();
    };
    img.onerror = ko;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
