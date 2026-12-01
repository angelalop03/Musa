// Tu avatar ilustrado en 2D: colores planos, contorno marrón y una sola sombra, como un retrato de ilustración.
// Está dibujado en las MISMAS coordenadas que la «face chart» de las rutinas (240 de ancho; ojos en x 98/142, y 107;
// labios en y 157): cada zona de maquillaje (Z) cae exactamente sobre su sitio en la cara.
import { useId, useMemo } from 'react';
import { Z } from './Dibujos';
import type { Zona } from '../data/rutinas';
import { perfil } from '../data';
import { useGuardado } from '../lib/db';
import { peloRetrato } from './pelo2d';

export type Capa = [Zona, string, number?];
export type Prenda = 'v' | 'redondo' | 'camisa' | 'chaqueta';
export type Tejido = 'mate' | 'saten' | 'terciopelo';
export type ColoresAvatar = { piel: string; pelo: string; puntas: string; ojos: string; cejas: string; labios: string; rubor: string; pecas: boolean; largo: 'media' | 'largo' };

// Tus colores reales, del diagnóstico (data/perfil.json)
const rasgo = (r: string, def: string) => (perfil.rasgos as { rasgo: string; hex: string }[]).find((x) => x.rasgo === r)?.hex ?? def;
export const COLORES_INICIALES: ColoresAvatar = {
  piel: rasgo('piel', '#CFA285'), pelo: rasgo('cabello', '#3A2A22'), puntas: '#7A4E33', ojos: rasgo('ojos', '#8FA6AA'),
  cejas: rasgo('cejas', '#1E1815'), labios: rasgo('labios', '#C27A76'), rubor: rasgo('rubor', '#C98A78'), pecas: true, largo: 'media',
};

/** Colores de tu avatar, guardados en este móvil y compartidos por todas las pantallas. */
export function useColoresAvatar() {
  const [c, set, listo] = useGuardado<ColoresAvatar>('avatar2d', COLORES_INICIALES);
  return [{ ...COLORES_INICIALES, ...c }, set, listo] as const;
}

// Mezcla de dos colores hex (t = 0 → a, t = 1 → b)
function mezclar(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const TINTA = '#2A1712';
// Cuánto sube el cuerpo respecto a la cara (cuello más corto)
const SUBIR = 14;
// Lo que no se ve en la cara: hidratante, polvos transparentes, spray
const visible = ([z, c]: Capa) => z !== 'spray' && c.toLowerCase() !== '#ffffff';
const NITIDAS: Zona[] = ['lashes', 'upperLine', 'lower', 'inner'];
const ENCIMA: Zona[] = ['lashes', 'upperLine', 'lower', 'inner', 'brows', 'lips'];

// Formas (coordenadas de la carta)
const CARA = 'M120,30 C165,30 176,72 175,105 C174,145 152,178 120,190 C88,178 66,145 65,105 C64,72 75,30 120,30Z';
const OJO = 'M85.5,106 Q97,96.5 110.5,106.8 Q97,114.5 85.5,106Z';
const espejo = 'translate(240 0) scale(-1 1)';

const PELO_ATRAS = {
  media: 'M120,10 C72,8 40,42 38,92 C36,128 28,150 32,178 C26,200 36,222 30,240 C44,254 56,242 66,254 C76,246 84,256 94,248 L146,248 C156,256 164,246 174,254 C184,242 196,254 210,240 C204,222 214,200 208,178 C212,150 204,128 202,92 C200,42 168,8 120,10Z',
  largo: 'M120,10 C72,8 40,42 38,92 C36,128 28,150 32,178 C26,206 36,232 28,258 C26,276 34,290 30,300 L210,300 C206,290 214,276 212,258 C204,232 214,206 208,178 C212,150 204,128 202,92 C200,42 168,8 120,10Z',
};
// Copete con la raya a su derecha y el pelo barrido hacia el otro lado
const PELO_ARRIBA = 'M120,12 C82,10 56,34 52,70 C50,88 54,100 60,114 C62,98 66,86 72,76 C80,60 94,50 106,44 C103,38 102,31 104,25 C112,37 128,45 146,49 C160,53 170,65 174,81 C178,93 180,105 182,116 C188,102 190,86 188,70 C184,34 158,12 120,12Z';
const PECAS = [[96, 127], [102, 131], [90, 132], [144, 127], [138, 131], [150, 132], [116, 125], [124, 125], [108, 123], [132, 123], [86, 128], [154, 128], [112, 129], [128, 129], [119, 121], [99, 124], [141, 124], [93, 136], [147, 136], [105, 134], [135, 134], [121, 118]];

const PRENDAS: Record<Prenda, string> = {
  v: 'M24,300 C28,262 50,238 86,226 L97,223 L120,262 L143,223 L154,226 C190,238 212,262 216,300Z',
  redondo: 'M24,300 C28,262 50,238 86,226 L98,222 C104,236 136,236 142,222 L154,226 C190,238 212,262 216,300Z',
  camisa: 'M24,300 C28,262 50,238 86,226 L97,223 L120,258 L143,223 L154,226 C190,238 212,262 216,300Z',
  chaqueta: 'M24,300 C28,262 50,238 86,226 L98,223 C100,246 104,272 108,300Z M216,300 C212,262 190,238 154,226 L142,223 C140,246 136,272 132,300Z',
};

export type PropsRetrato = {
  // busto: de pecho arriba · cara: primer plano · detalle: solo la cara (miniaturas)
  encuadre?: 'busto' | 'cara' | 'detalle';
  colores?: Partial<ColoresAvatar>;
  prenda?: Prenda; colorPrenda?: string; tejido?: Tejido;
  metal?: 'oro' | 'plata' | null;
  labio?: string | null; maquillaje?: Capa[]; resalte?: Zona[];
  // Etiquetas de producto unidas a su zona de la cara con una línea fina (vista global de una rutina)
  llamadas?: Llamada[];
  className?: string; titulo?: string;
};
export type Llamada = { zona: Zona; titulo: string; sub?: string };

// Punto de la cara donde apunta cada zona (lado izquierdo de la carta; el derecho es su reflejo en x = 240)
const ANCLA: Partial<Record<Zona, [number, number]>> = {
  lips: [128, 163], cheeks: [84, 124], hollows: [78, 136], high: [80, 116], lids: [98, 101], crease: [96, 95], outerV: [86, 101],
  primerEye: [100, 99], lashes: [94, 98], upperLine: [92, 103], lower: [96, 113], inner: [110, 108], brows: [96, 89],
  under: [98, 120], nose: [120, 128], temples: [70, 88], jaw: [82, 160], tzone: [120, 62], forehead: [104, 56], face: [150, 140],
};

function colocarLlamadas(llamadas: Llamada[]) {
  // Se reparten por altura, alternando lados, y se separan para que no se pisen
  const conAncla = llamadas.filter((l) => ANCLA[l.zona]).map((l) => ({ ...l, a: ANCLA[l.zona]! })).sort((p, q) => p.a[1] - q.a[1]);
  const lados: Record<'izq' | 'der', { l: Llamada; ax: number; ay: number; y: number }[]> = { izq: [], der: [] };
  conAncla.forEach((l, i) => {
    const der = l.zona === 'lips' || l.zona === 'nose' || l.zona === 'tzone' ? l.a[0] >= 120 : i % 2 === 1;
    const ax = der && l.a[0] < 120 ? 240 - l.a[0] : l.a[0];
    lados[der ? 'der' : 'izq'].push({ l, ax, ay: l.a[1], y: l.a[1] });
  });
  for (const col of Object.values(lados)) for (let i = 1; i < col.length; i++) col[i].y = Math.max(col[i].y, col[i - 1].y + 19);
  return lados;
}

export default function Retrato({ encuadre = 'busto', colores, prenda = 'v', colorPrenda = '#6D1A36', tejido = 'mate', metal = 'plata', labio = null, maquillaje = [], resalte = [], llamadas = [], className, titulo = 'Tu avatar ilustrado' }: PropsRetrato) {
  const [guardados] = useColoresAvatar();
  const k = { ...guardados, ...colores };
  const id = useId().replace(/:/g, '');
  const t = useMemo(() => {
    const sombraPiel = mezclar(k.piel, '#7A3E2C', 0.32);
    return {
      sombraPiel, lineaPiel: mezclar(k.piel, TINTA, 0.55), luzPiel: mezclar(k.piel, '#FFF4EA', 0.35),
      peloOscuro: mezclar(k.pelo, '#0E0805', 0.45), peloLuz: mezclar(k.puntas, '#E0A070', 0.25),
      irisAro: mezclar(k.ojos, TINTA, 0.55), prendaSombra: mezclar(colorPrenda, '#000000', 0.28), prendaLuz: mezclar(colorPrenda, '#FFFFFF', 0.3),
      metal: metal === 'oro' ? '#D9AE55' : '#C9CDD4',
      tonosPelo: [mezclar(k.pelo, '#0E0805', 0.3), k.pelo, mezclar(k.pelo, k.puntas, 0.55)],
    };
  }, [k.piel, k.pelo, k.puntas, k.ojos, colorPrenda, metal]);
  const pelo = useMemo(() => peloRetrato(k.largo), [k.largo]);

  const capas = maquillaje.filter(visible);
  const suaves = capas.filter(([z]) => !NITIDAS.includes(z) && z !== 'lips' && z !== 'brows');
  const nitidas = capas.filter(([z]) => NITIDAS.includes(z));
  const cejas = capas.filter(([z]) => z === 'brows');
  const colorLabios = labio ?? maquillaje.find(([z]) => z === 'lips')?.[1] ?? k.labios;
  const capa = ([z, c, o]: Capa, i: number) => {
    // Las pestañas de la carta son trazos gruesos (para verse en pequeño): aquí, más finos
    const forma = z === 'lashes' ? Z[z].replace(/stroke-width="[\d.]+"/, 'stroke-width="1.3"') : Z[z];
    const trazo = /stroke-width/.test(forma);
    return <g key={z + i} {...(trazo ? { stroke: c } : { fill: c })} opacity={o ?? 0.55} dangerouslySetInnerHTML={{ __html: forma }} />;
  };
  // En primer plano se deja aire abajo: ahí va el nombre del paso sin tapar los labios
  const viewBox = encuadre === 'cara' ? '36 6 168 236' : encuadre === 'detalle' ? '56 62 128 128' : `0 0 240 ${300 - SUBIR}`;
  // La zona del paso actual late para que se vea dónde va el producto
  const latido = (zonas: Zona[]) => zonas.length > 0 && (
    <g className="resalte-zona" fill="#E0739A" stroke="#fff" strokeWidth=".8" strokeDasharray="2 2">
      {zonas.filter((z) => z !== 'spray').map((z) => <g key={z} dangerouslySetInnerHTML={{ __html: Z[z].replace(/stroke-width="[\d.]+"/, 'stroke-width="2.4"') }} />)}
    </g>
  );
  const linea = { stroke: TINTA, strokeWidth: 1.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  const ojo = (
    <g>
      <path d={OJO} fill="#FBF7F2" />
      <clipPath id={`ojo${id}`}><path d={OJO} /></clipPath>
      <g clipPath={`url(#ojo${id})`}>
        <circle cx="98" cy="106" r="5.3" fill={k.ojos} stroke={t.irisAro} strokeWidth="1.1" />
        <circle cx="98" cy="106" r="2.3" fill={TINTA} />
        <circle cx="99.8" cy="104.2" r="1.1" fill="#fff" />
        <path d="M85,104 Q97,98 111,105 L111,100 L85,100Z" fill={t.sombraPiel} opacity=".35" />
      </g>
      {/* Línea de pestañas gruesa con rabillo, pliegue y párpado inferior */}
      <path d="M84.5,106.6 Q97,95.6 111,106.6" fill="none" stroke={TINTA} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M85.5,106 L81.8,103" stroke={TINTA} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M87.5,102.6 l-1.6,-2.2 M91,100.4 l-1,-2.4 M95,99.2 l-.4,-2.4" stroke={TINTA} strokeWidth=".9" strokeLinecap="round" />
      <path d="M86.5,100.6 Q98,92.5 110,99.6" fill="none" stroke={t.lineaPiel} strokeWidth=".8" opacity=".55" />
      <path d="M88,110.6 Q98,114.6 109,109.4" fill="none" stroke={t.lineaPiel} strokeWidth=".8" opacity=".6" />
    </g>
  );

  return (
    <svg className={className} viewBox={viewBox} preserveAspectRatio="xMidYMid meet" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })} style={{ display: 'block', width: '100%', height: '100%' }}>
      <defs>
        <filter id={`suave${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <filter id={`fina${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".4" /></filter>
        <radialGradient id={`tercio${id}`} cx="120" cy="268" r="110" gradientUnits="userSpaceOnUse"><stop offset=".35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".4" /></radialGradient>
        <clipPath id={`cara${id}`}><path d={CARA} /></clipPath>
        <clipPath id={`prenda${id}`}><path d={PRENDAS[prenda === 'chaqueta' ? 'redondo' : prenda]} /></clipPath>
      </defs>

      {/* Pelo de detrás (más oscuro: da profundidad) */}
      <path d={PELO_ATRAS[k.largo]} fill={t.peloOscuro} {...linea} />
      {pelo.atras.map((m, i) => <path key={i} d={m.d} fill={t.tonosPelo[0]} stroke={TINTA} strokeWidth="1" strokeLinejoin="round" />)}

      {/* Cuello, hombros y orejas */}
      {/* Cuello y hombros en una sola silueta: el cuello se abre hacia los hombros sin línea de corte
          (el borde de arriba queda escondido detrás de la cara). El cuerpo sube SUBIR unidades para que
          el cuello no quede largo; la cara no se mueve porque el maquillaje va alineado con ella. */}
      <g transform={`translate(0 ${-SUBIR})`}>
      <path d="M24,300 C28,262 50,238 88,227 C97,224 102,217 103,206 L103,160 L137,160 L137,206 C138,217 143,224 152,227 C190,238 212,262 216,300Z" fill={k.piel} {...linea} />
      <path d="M98,232 Q108,237 115,234 M142,232 Q132,237 125,234" fill="none" stroke={t.lineaPiel} strokeWidth=".9" opacity=".5" />
      </g>
      {/* Sombra del mentón sobre el cuello */}
      <path d="M102,166 C110,190 130,190 138,166 L138,186 C128,198 112,198 102,186Z" fill={t.sombraPiel} />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? espejo : undefined}>
          <path d="M68,98 C57,94 55,112 59,121 C61,127 66,130 71,127Z" fill={k.piel} {...linea} />
          <path d="M64,105 C61,110 62,116 65,121" fill="none" stroke={t.lineaPiel} strokeWidth=".9" />
        </g>
      ))}

      {/* Prenda y collar (suben con el cuerpo) */}
      <g transform={`translate(0 ${-SUBIR})`}>
      {prenda === 'chaqueta' && <path d={PRENDAS.redondo} fill="#EFE4CF" {...linea} />}
      {prenda === 'chaqueta' && <path d="M100,226 C108,240 132,240 140,226" fill="none" stroke="#C9B99C" strokeWidth="1.2" />}
      <path d={PRENDAS[prenda]} fill={colorPrenda} {...linea} />
      <g clipPath={prenda === 'chaqueta' ? undefined : `url(#prenda${id})`}>
        <path d="M156,228 C188,240 210,262 216,300 L178,300 C180,272 172,248 156,228Z" fill={t.prendaSombra} opacity=".55" />
        {tejido === 'terciopelo' && <path d={PRENDAS[prenda]} fill={`url(#tercio${id})`} />}
        {tejido === 'saten' && <g fill="none" stroke="#fff" strokeLinecap="round" opacity=".3"><path d="M56,272 C64,256 76,246 90,240" strokeWidth="5" /><path d="M150,246 C160,260 165,278 167,298" strokeWidth="3" /></g>}
      </g>
      {prenda === 'redondo' && <path d="M100,226 C108,240 132,240 140,226" fill="none" stroke={t.prendaSombra} strokeWidth="1.4" />}
      {prenda === 'camisa' && <g {...linea}>
        <path d="M97,223 L120,256 L110,264 L88,233Z" fill={t.prendaLuz} /><path d="M143,223 L120,256 L130,264 L152,233Z" fill={t.prendaLuz} />
        <path d="M120,258 L120,300" fill="none" strokeWidth="1" /><circle cx="124" cy="272" r="1.6" fill={t.prendaSombra} strokeWidth=".6" /><circle cx="124" cy="288" r="1.6" fill={t.prendaSombra} strokeWidth=".6" />
      </g>}
      {prenda === 'chaqueta' && <path d="M98,223 C100,246 104,272 108,300 M142,223 C140,246 136,272 132,300" fill="none" stroke={t.prendaLuz} strokeWidth="2.2" opacity=".6" />}

      {/* Collar fino con estrella */}
      {metal && prenda !== 'redondo' && <g>
        <path d="M105,224 Q120,246 135,224" fill="none" stroke={t.metal} strokeWidth=".9" />
        <path d="M120,240.5 l1.3,2.8 3,.3 -2.3,2 .7,3 -2.7,-1.6 -2.7,1.6 .7,-3 -2.3,-2 3,-.3Z" fill={t.metal} stroke={TINTA} strokeWidth=".4" />
      </g>}
      </g>

      {/* Cara */}
      <path d={CARA} fill={k.piel} {...linea} />
      <g clipPath={`url(#cara${id})`}>
        <path d="M162,48 C172,66 176,88 175,106 C174,140 158,168 136,184 C152,166 162,142 165,116 C167,92 168,68 162,48Z" fill={t.sombraPiel} opacity=".5" />
        <path d="M66,76 C82,58 98,50 108,48 C126,50 150,58 172,80 C150,68 128,62 110,64 C94,66 80,72 66,86Z" fill={t.sombraPiel} opacity=".35" />
        <ellipse cx="120" cy="177" rx="9" ry="3" fill={t.sombraPiel} opacity=".35" />
        <g filter={`url(#suave${id})`} opacity=".3"><ellipse cx="85" cy="128" rx="12" ry="6.5" fill={k.rubor} /><ellipse cx="155" cy="128" rx="12" ry="6.5" fill={k.rubor} /></g>
        {/* Maquillaje difuminado (base, sombras, bronceador, colorete, iluminador…) */}
        <g filter={`url(#suave${id})`}>{suaves.map(capa)}</g>
        {k.pecas && PECAS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.55 + (i % 3) * 0.22} fill={mezclar(k.piel, '#5A2A18', 0.55)} opacity=".55" />)}
      </g>

      {/* Zonas amplias del paso actual (párpado, pliegue, ojera, pómulo…): bajo los ojos, para que se sigan viendo */}
      {latido(resalte.filter((z) => !ENCIMA.includes(z)))}

      {/* Ojos, pestañas y cejas */}
      {ojo}
      <g transform={espejo}>{ojo}</g>
      <g filter={`url(#fina${id})`}>{nitidas.map(capa)}</g>
      {[0, 1].map((i) => <path key={i} transform={i ? espejo : undefined} d="M79.5,95.5 C85,86.5 99,83.5 112.5,88 L111.6,93.6 C101,90.2 90,91.2 81.5,98.6 C80,98.4 79.2,97 79.5,95.5Z" fill={k.cejas} stroke={TINTA} strokeWidth=".6" />)}
      <g filter={`url(#fina${id})`}>{cejas.map(capa)}</g>

      {/* Nariz: solo la línea del lado en sombra y la base */}
      <path d="M123.5,108 C124.5,118 127.5,127 129.2,133.5" fill="none" stroke={t.lineaPiel} strokeWidth="1" opacity=".75" />
      <path d="M113,136.6 C116,140.6 124,140.6 127.4,136.6" fill="none" stroke={t.lineaPiel} strokeWidth="1.1" />
      <path d="M114.6,134.6 C115.4,136.8 117.2,137.6 118.4,137.2 M125.4,134.6 C124.6,136.8 122.8,137.6 121.6,137.2" fill="none" stroke={t.lineaPiel} strokeWidth=".8" />
      <ellipse cx="120" cy="131" rx="2.6" ry="1.5" fill={t.luzPiel} opacity=".5" />

      {/* Labios con sonrisa suave */}
      <path d="M104,156.6 Q112,150.6 120,153.6 Q128,150.6 136,156.6 Q128,158.4 120,158 Q112,158.4 104,156.6Z" fill={mezclar(colorLabios, '#3a1410', 0.18)} />
      <path d="M104.5,157 Q112,159 120,158.6 Q128,159 135.5,157 Q130,167.6 120,168.4 Q110,167.6 104.5,157Z" fill={colorLabios} />
      <ellipse cx="121" cy="162.6" rx="5.5" ry="1.4" fill="#fff" opacity=".28" />
      <path d="M103,156 Q112,159.6 120,159 Q128,159.6 137,156" fill="none" stroke={TINTA} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M102.2,154.6 Q102.6,156.6 104.4,157.2 M137.8,154.6 Q137.4,156.6 135.6,157.2" fill="none" stroke={TINTA} strokeWidth=".9" strokeLinecap="round" />

      {/* Zonas finas del paso actual (líneas, pestañas, cejas, labios): por encima de los rasgos */}
      {latido(resalte.filter((z) => ENCIMA.includes(z)))}

      {/* Aros (el pelo los tapa en parte) */}
      {metal && [0, 1].map((i) => <circle key={i} transform={i ? espejo : undefined} cx="62" cy="130" r="3.4" fill="none" stroke={t.metal} strokeWidth="1.3" />)}
      {/* Pelo de delante: mechones a los lados (sobre los hombros) y copete desde la raya, con su brillo */}
      {pelo.lados.map((m, i) => <g key={i}><path d={m.d} fill={t.tonosPelo[m.tono]} {...linea} strokeWidth="1.1" />{m.luz && <path d={m.luz} fill="none" stroke={t.peloLuz} strokeWidth="1.6" strokeLinecap="round" opacity=".7" />}</g>)}
      <path d={PELO_ARRIBA} fill={k.pelo} {...linea} />
      {pelo.arriba.map((m, i) => <g key={i}><path d={m.d} fill={t.tonosPelo[m.tono]} {...linea} strokeWidth="1.1" />{m.luz && <path d={m.luz} fill="none" stroke={t.peloLuz} strokeWidth="1.8" strokeLinecap="round" opacity=".75" />}</g>)}

      {/* Etiquetas de producto con su línea hasta la zona */}
      {llamadas.length > 0 && (() => {
        const { izq, der } = colocarLlamadas(llamadas);
        const ancho = (l: Llamada) => Math.max(l.titulo.length * 3.45, (l.sub ?? '').length * 2.75) + 9;
        const etiqueta = (e: { l: Llamada; ax: number; ay: number; y: number }, lado: 'izq' | 'der') => {
          const w = ancho(e.l), x = lado === 'izq' ? 38 : 202 - w, borde = lado === 'izq' ? x + w : x;
          return (
            <g key={e.l.zona + lado}>
              <path d={`M${borde},${e.y} L${borde + (lado === 'izq' ? 4 : -4)},${e.y} L${e.ax},${e.ay}`} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".9" />
              <path d={`M${borde},${e.y} L${borde + (lado === 'izq' ? 4 : -4)},${e.y} L${e.ax},${e.ay}`} fill="none" stroke={TINTA} strokeWidth=".5" />
              <circle cx={e.ax} cy={e.ay} r="1.6" fill="#fff" stroke={TINTA} strokeWidth=".6" />
              <rect x={x} y={e.y - 8.5} width={w} height={e.l.sub ? 17 : 11} rx="4" fill="#fff" opacity=".95" />
              <text x={x + 4.5} y={e.y - 1.2} fontFamily="Inter, sans-serif" fontSize="6.1" fontWeight="600" fill={TINTA}>{e.l.titulo}</text>
              {e.l.sub && <text x={x + 4.5} y={e.y + 5.6} fontFamily="Inter, sans-serif" fontSize="4.8" fill="#6E5F66">{e.l.sub}</text>}
            </g>
          );
        };
        return <g>{izq.map((e) => etiqueta(e, 'izq'))}{der.map((e) => etiqueta(e, 'der'))}</g>;
      })()}
    </svg>
  );
}
