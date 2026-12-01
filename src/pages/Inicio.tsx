import { perfil } from '../data';
import { sombrear } from '../lib/color';
import { Icono } from '../components/Iconos';

const INDICE: [string, string, string][] = [
  ['#/paleta', 'Tu paleta', 'Telas que te favorecen'],
  ['#/armario', 'Armario', 'Tu lookbook con semáforo'],
  ['#/deseos', 'Deseos', 'Lo que te estás pensando'],
  ['#/perfil', 'Perfil', 'Invierno Profundo, lado neutro'],
  ['#/diario', 'Diario', 'Qué te pusiste y cómo te sentiste'],
  ['#/pelo', 'Pelo', 'Ondas tipo blowout que duran'],
  ['#/olor', 'Olor', 'Tu coco y cacao, en capas'],
  ['#/avatar', 'Tu avatar', 'Tu retrato ilustrado, con tus colores'],
  ['#/asesora', 'Asesora', 'Pregúntale lo que quieras'],
];

export default function Inicio() {
  const telas = ['#6D1A36', '#5B2A4A', '#0B4D3C', '#1C2541', '#A8325A', '#4B302B', '#7E8B6A', '#111111'];

  return (
    <div>
      <section className="portada">
        <div className="portada-cab"><span>Edición personal</span><span>Invierno Profundo</span></div>
        <h1 className="masthead" data-corto="Inicio">MUSA</h1>
        <p className="portada-sub"><span className="it">Hola, {perfil.nombre}.</span> Tu asesora de estilo, colorimetría y belleza.</p>
        <div className="telas-portada" aria-hidden="true">
          {telas.map((c, i) => <i key={c} style={{ ['--c' as string]: c, ['--c2' as string]: sombrear(c, 0.65), animationDelay: `${i * 70}ms` }} />)}
        </div>
        <nav className="titulares" aria-label="Lo principal">
          <a href="#/compras"><span className="kicker">De compras</span><b>¿Me lo compro?</b><span>Foto o captura de una prenda y te digo si te favorece</span><Icono n="flecha" /></a>
          <a href="#/maquillaje"><span className="kicker">Belleza</span><b>Maquíllate conmigo</b><span>Tu cara en 3D, paso a paso</span><Icono n="flecha" /></a>
          <a href="#/pelo"><span className="kicker">Pelo</span><b>Blowout que dura</b><span>Tu rutina para que las ondas aguanten</span><Icono n="flecha" /></a>
          <a href="#/olor"><span className="kicker">Olor</span><b>Huele a coco todo el día</b><span>Tu ritual en capas con Dove, OGX y Cocoa Sunset</span><Icono n="flecha" /></a>
          <a href="#/probador"><span className="kicker">Color</span><b>Pruébate colores</b><span>En tu figura 3D o en tu foto</span><Icono n="flecha" /></a>
        </nav>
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
