// Texturas de la cara 3D, dibujadas como SVG en las mismas coordenadas que la «face chart» (240×230)
// y proyectadas de frente sobre la cabeza. El recuadro 58..182 × 20..200 cubre la cabeza entera.
import { Z } from '../components/Dibujos';
import type { Zona } from '../data/rutinas';
import { sombrear } from '../lib/color';

export const VB = { x: 58, y: 20, w: 124, h: 180 };
export const OJOS_CHART = { x: 97.8, y: 106.6 }; // centro del ojo izquierdo (el derecho es su reflejo en x = 120)
export type Capa = [Zona, string, number?];

const SKIN = '#C08B6B';
const NITIDAS: Zona[] = ['lashes', 'upperLine', 'lower', 'brows', 'lips', 'inner'];
const ABERTURA = 'M85.5,105.6 Q97,95.6 110,107 Q97,116.6 85.5,105.6Z';
const espejo = (s: string) => `${s}<g transform="translate(240 0) scale(-1 1)">${s}</g>`;

function capa([k, c, o]: Capa) {
  const s = k === 'lashes' ? Z[k].replace(/stroke-width="[\d.]+"/, 'stroke-width="1"') : Z[k];
  const trazo = /stroke-width/.test(s);
  return `<g ${trazo ? `stroke="${c}"` : `fill="${c}"`} opacity="${o ?? 0.55}">${s}</g>`;
}

// Párpado alrededor de la abertura: pliegue, sombra suave, línea de pestañas con rabillo y pestañas inferiores
const PARPADO = `
 <path d="M84,101 Q97,91.5 112,100.5" stroke="#9c6a55" stroke-width="1.1" fill="none" opacity=".55"/>
 <path d="M85,104 Q97,95 111,105" stroke="#a27058" stroke-width="3" fill="none" opacity=".25"/>
 <path d="M85.3,106 Q97,95.6 110.4,107.2" stroke="#1a1311" stroke-width="2.1" fill="none" stroke-linecap="round"/>
 <path d="M86,105.8 L82.4,103.6" stroke="#1a1311" stroke-width="1.5" stroke-linecap="round"/>
 ${[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 87.5 + i * 3.2; const y = 101.3 - Math.sin((i / 6) * Math.PI) * 3.6; return `<path d="M${x},${y + 1.5} l${-0.8 + i * 0.15},-1.5" stroke="#1a1311" stroke-width=".7" opacity=".8" stroke-linecap="round"/>`; }).join('')}
 <path d="M87.5,108.8 Q97.5,115.6 109,108.6" stroke="#5e4136" stroke-width=".7" fill="none" opacity=".75"/>`;

export function svgCara(maquillaje: Capa[], labio: string | null) {
  const suaves = maquillaje.filter(([k]) => !NITIDAS.includes(k) && k !== 'spray' && k !== 'face');
  const base = maquillaje.filter(([k]) => k === 'face');
  const nitidas = maquillaje.filter(([k]) => NITIDAS.includes(k) && k !== 'lips' && k !== 'brows');
  const cejas = maquillaje.filter(([k]) => k === 'brows');
  const lab = maquillaje.find(([k]) => k === 'lips');
  const colorLabio = labio ?? (lab ? lab[1] : '#C0756F');
  const pecas = [[96, 127], [102, 131], [90, 132], [144, 127], [138, 131], [150, 132], [116, 125], [124, 125], [108, 123], [132, 123], [86, 128], [154, 128], [112, 129], [128, 129], [119, 121], [99, 124], [141, 124]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${0.55 + (i % 3) * 0.22}" fill="#8a5139" opacity=".38"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="1024" height="1024" preserveAspectRatio="none">
<defs>
 <radialGradient id="tono" cx="120" cy="112" r="80" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#C99677"/><stop offset=".75" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN}"/></radialGradient>
 <filter id="suave" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
 <filter id="fina" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".4"/></filter>
 <filter id="leve" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs>
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="url(#tono)"/>
<g filter="url(#suave)" opacity=".55"><ellipse cx="86" cy="125" rx="13" ry="7" fill="#d4847c"/><ellipse cx="154" cy="125" rx="13" ry="7" fill="#d4847c"/><ellipse cx="120" cy="126" rx="9" ry="5" fill="#d4847c"/></g>
<g filter="url(#leve)" opacity=".5"><path d="M86,112 Q98,120 110,113 Q104,124 96,124 Q89,120 86,112Z" fill="#a8735d"/><path d="M154,112 Q142,120 130,113 Q136,124 144,124 Q151,120 154,112Z" fill="#a8735d"/></g>
${pecas}
<g filter="url(#suave)">${base.map(capa).join('')}</g>
<g filter="url(#suave)">${suaves.map(capa).join('')}</g>
<g filter="url(#fina)">${espejo(PARPADO)}</g>
<g filter="url(#fina)">${nitidas.map(capa).join('')}</g>
<g filter="url(#fina)"><path d="M77,95 C84,85 103,83.5 113.5,87.5 L112.5,94.5 C102,90.5 90,91.5 79,99Z" fill="#1E1815"/><path d="M163,95 C156,85 137,83.5 126.5,87.5 L127.5,94.5 C138,90.5 150,91.5 161,99Z" fill="#1E1815"/>${cejas.map(capa).join('')}</g>
<g filter="url(#leve)" opacity=".75"><ellipse cx="115.6" cy="139.6" rx="2.2" ry="1.1" transform="rotate(18 115.6 139.6)" fill="#6a3a2e"/><ellipse cx="124.4" cy="139.6" rx="2.2" ry="1.1" transform="rotate(-18 124.4 139.6)" fill="#6a3a2e"/></g>
<g filter="url(#fina)">
 <path d="M103,156 Q111,149.5 120,153.5 Q129,149.5 137,156 Q120,158.5 103,156Z" fill="${sombrear(colorLabio, 0.84)}"/>
 <path d="M103,156 Q120,158.5 137,156 Q130,170.5 120,171 Q110,170.5 103,156Z" fill="${colorLabio}"/>
 <path d="M103,156 Q120,159 137,156" stroke="#5e332e" stroke-width=".8" fill="none" opacity=".75"/>
 <ellipse cx="120" cy="164" rx="7" ry="1.8" fill="#fff" opacity="${lab || labio ? 0.4 : 0.2}"/>
</g>
<path d="M115,145.5 Q120,147.5 125,145.5" stroke="#8d5a43" stroke-width=".9" fill="none" opacity=".4" stroke-linecap="round"/>
</svg>`;
}

// Huecos de los ojos en la piel (negro = transparente): por ahí se ven los globos oculares 3D
export function svgHuecosOjos() {
  const hueco = `<g transform="translate(${OJOS_CHART.x} ${OJOS_CHART.y}) scale(.97) translate(${-OJOS_CHART.x} ${-OJOS_CHART.y})"><path d="${ABERTURA}" fill="#000"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="1024" height="1024" preserveAspectRatio="none">
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/>${espejo(hueco)}</svg>`;
}

// Capa que brilla sobre la zona del paso actual (fondo negro = sin efecto en mezcla aditiva)
export function svgResalte(zonas: Zona[]) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="512" height="512" preserveAspectRatio="none">
<defs><filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#000"/>
<g filter="url(#b)">${zonas.filter((z) => z !== 'spray').map((z) => `<g fill="#fff" stroke="#fff">${Z[z].replace(/stroke-width="[\d.]+"/, 'stroke-width="4"')}</g>`).join('')}</g></svg>`;
}

// Máscara del casco de pelo: blanco = pelo, negro = se ve la cara; por debajo de la nariz no hay casco (caen los mechones)
export function svgMascaraPelo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="512" height="512" preserveAspectRatio="none">
<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/>
<path d="M120,50 C126,50 131,52 138,55 C152,60 164,68 169,82 L171,98 L175,112 C174,146 152,180 120,196 C88,180 66,146 65,112 L69,98 L71,82 C76,68 88,60 102,55 C109,52 114,50 120,50Z" fill="#000"/>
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
