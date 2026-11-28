import { LABIOS, paleta, perfil } from '../data';
import { sombrear, tinta } from '../lib/color';
import { Icono } from '../components/Iconos';

const diaDelAno = () => { const d = new Date(); return Math.floor((+d - +new Date(d.getFullYear(), 0, 0)) / 864e5); };
const saludo = () => { const h = new Date().getHours(); return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; };

const labiosSVG = (hex: string) => `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 20 Q16 4 26 10 Q32 6 38 10 Q48 4 60 20 Q32 26 4 20Z" fill="${sombrear(hex, 0.82)}"/><path d="M4 20 Q32 26 60 20 Q48 38 32 38 Q16 38 4 20Z" fill="${hex}"/><path d="M22 30 Q32 33 40 30" stroke="#fff" stroke-width="2" opacity=".4" fill="none" stroke-linecap="round"/></svg>`;

const INDICE: [string, string, string][] = [
  ['#/paleta', 'Tu paleta', 'Telas que te favorecen'],
  ['#/armario', 'Armario', 'Tu lookbook con semáforo'],
  ['#/deseos', 'Deseos', 'Lo que te estás pensando'],
  ['#/perfil', 'Perfil', 'Invierno Profundo, lado neutro'],
  ['#/diario', 'Diario', 'Qué te pusiste y cómo te sentiste'],
  ['#/pelo', 'Pelo', 'Ondas tipo blowout que duran todo el día'],
  ['#/olor', 'Olor', 'Tu coco y cacao, de la mañana a la noche'],
  ['#/asesora', 'Asesora', 'Pregúntale lo que quieras'],
];

export default function Hoy() {
  const dia = diaDelAno();
  const buenos = paleta.colores.filter((c) => c.categoria !== 'evitar');
  const color = buenos[dia % buenos.length];
  const labio = LABIOS[dia % LABIOS.length];
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const telas = ['#6D1A36', '#5B2A4A', '#0B4D3C', '#1C2541', '#A8325A', '#4B302B', '#7E8B6A', '#111111'];

  return (
    <div>
      <section className="portada">
        <div className="portada-cab"><span>Nº {dia}</span><span>{fecha}</span></div>
        <h1 className="masthead" data-corto="Inicio">MUSA</h1>
        <p className="portada-sub"><span className="it">{saludo()}, {perfil.nombre}.</span> Edición de invierno profundo.</p>
        <div className="telas-portada" aria-hidden="true">
          {telas.map((c, i) => <i key={c} style={{ ['--c' as string]: c, ['--c2' as string]: sombrear(c, 0.65), animationDelay: `${i * 70}ms` }} />)}
        </div>
        <nav className="titulares" aria-label="Lo principal">
          <a href="#/compras"><span className="kicker">De compras</span><b>¿Me lo compro?</b><span>Foto o captura de una prenda y te digo si te favorece</span><Icono n="flecha" /></a>
          <a href="#/maquillaje"><span className="kicker">Belleza</span><b>Maquíllate conmigo</b><span>Tu cara en 3D, paso a paso</span><Icono n="flecha" /></a>
          <a href="#/pelo"><span className="kicker">Pelo</span><b>Blowout que dura</b><span>Tu rutina para que las ondas aguanten todo el día</span><Icono n="flecha" /></a>
          <a href="#/olor"><span className="kicker">Olor</span><b>Huele a coco todo el día</b><span>Tu ritual en capas con Dove, OGX y Cocoa Sunset</span><Icono n="flecha" /></a>
          <a href={`#/probador?c=${color.hex.slice(1)}`}><span className="kicker">Color</span><b>Pruébate el {color.nombre.toLowerCase()}</b><span>En tu figura 3D o en tu foto</span><Icono n="flecha" /></a>
        </nav>
      </section>

      <a className="color-dia" href={`#/probador?c=${color.hex.slice(1)}`} style={{ ['--c' as string]: color.hex, ['--c2' as string]: sombrear(color.hex, 0.72), color: tinta(color.hex) }}>
        <span className="kicker" style={{ color: 'inherit', opacity: .8 }}>Tu color de hoy</span>
        <b>{color.nombre}</b>
        <p>{color.porque}. Combínalo con {color.combina.toLowerCase()}.</p>
        <span className="small" style={{ color: 'inherit', opacity: .75 }}>{color.hex} · Pruébatelo →</span>
      </a>

      <section className="labial-dia">
        <span className="labios" dangerouslySetInnerHTML={{ __html: labiosSVG(labio.hex) }} />
        <div>
          <span className="kicker">Labial del día</span>
          <h2 className="it" style={{ margin: '4px 0 6px', fontSize: 30 }}>{labio.nombre}</h2>
          <p className="small" style={{ margin: 0 }}>{labio.productos}. Ideal con {labio.cuando.toLowerCase()}.</p>
        </div>
      </section>

      <div className="sec"><div><span className="kicker">Para no olvidar</span><h2>Tus reglas de oro</h2></div></div>
      <ol className="indice reglas">{perfil.reglas.map((r) => <li key={r}><span>{r}</span></li>)}</ol>

      <div className="sec"><div><span className="kicker">En este número</span><h2>Índice</h2></div></div>
      <nav className="toc">
        {INDICE.map(([href, t, s], i) => (
          <a key={href} href={href}><span className="toc-n">{String(i + 2).padStart(2, '0')}</span><span className="toc-t"><b>{t}</b><span>{s}</span></span><Icono n="flecha" size={18} /></a>
        ))}
      </nav>
    </div>
  );
}
