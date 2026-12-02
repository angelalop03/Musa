// Inicio: portada con tu retrato, accesos por categoría, tus colores, tus rituales y tus reglas de oro
import { paleta, perfil } from '../data';
import { Icono, type NombreIcono } from '../components/Iconos';
import Retrato from '../components/Retrato';

const CATEGORIAS: [string, string, NombreIcono][] = [
  ['#/compras', 'De compras', 'camara'],
  ['#/probador', 'Probador', 'probador'],
  ['#/maquillaje', 'Maquillaje', 'maquillaje'],
  ['#/paleta', 'Paleta', 'paleta'],
  ['#/pelo', 'Pelo', 'pelo'],
  ['#/olor', 'Olor', 'olor'],
  ['#/asesora', 'Asesora', 'asesora'],
  ['#/perfil', 'Perfil', 'perfil'],
];

const MAS: [string, string, string, NombreIcono][] = [
  ['#/deseos', 'Lista de deseos', 'Lo que te estás pensando comprar', 'corazon'],
  ['#/diario', 'Tu diario', 'Qué te pusiste y cómo te sentiste', 'libro'],
  ['#/avatar', 'Tu avatar', 'Ajusta los colores de tu retrato', 'perfil'],
];

const ONDAS = Array.from({ length: 9 }, (_, i) => {
  const x = 20 + i * 34;
  return `M${x},-10 C${x - 26},30 ${x + 26},60 ${x},100 S${x - 26},170 ${x},210`;
});

export default function Inicio() {
  const tuyos = paleta.colores.filter((c) => c.categoria !== 'evitar').slice(0, 10);
  return (
    <div>
      <section className="portada">
        <div className="portada-txt">
          <span className="kicker">Hola, {perfil.nombre}</span>
          <h1 data-corto="Inicio" style={{ marginTop: 8 }}>Tu estilo, <em>en su mejor versión</em></h1>
          <p>Colores, maquillaje, pelo y olor pensados para ti: Invierno Profundo.</p>
          <a className="btn" href="#/compras">¿Me lo compro? <span className="ir"><Icono n="flecha" size={18} /></span></a>
        </div>
        <div className="retrato" aria-hidden="true"><Retrato encuadre="busto" prenda="v" colorPrenda="#6D1A36" metal="plata" titulo="" /></div>
      </section>

      <nav className="categorias" aria-label="Secciones">
        {CATEGORIAS.map(([href, t, ic]) => <a key={href} className="cat" href={href}><span className="ic"><Icono n={ic} size={24} /></span>{t}</a>)}
      </nav>

      <div className="sec"><div><span className="kicker">Te favorecen</span><h2>Tus <em>colores</em></h2></div><a className="ver" href="#/paleta">Ver paleta <Icono n="flecha" size={16} /></a></div>
      <div className="muestras">
        {tuyos.map((c) => <a key={c.hex} className="muestra" href={`#/probador?c=${c.hex.slice(1)}`} title={`Probar ${c.nombre}`}><i style={{ ['--c' as string]: c.hex }} />{c.nombre}</a>)}
      </div>

      <div className="sec"><div><span className="kicker">Paso a paso</span><h2>Tus <em>rituales</em></h2></div></div>
      <div className="rituales">
        <a className="ritual" href="#/maquillaje">
          <div className="img" style={{ background: 'radial-gradient(110% 90% at 50% 20%, #fbefec, #f0d3ce 60%, #e2b5ae)' }}>
            <span className="kicker">Maquillaje</span>
            <Retrato encuadre="cara" prenda="redondo" colorPrenda="#1C1A1E" maquillaje={[['cheeks', '#C98A8E', 0.55], ['lids', '#B98A9A', 0.45], ['crease', '#8A6A5A', 0.5], ['lips', '#8E2E4A', 0.85]]} titulo="" />
          </div>
          <div className="txt"><b>Bronce rosado</b><span>Tu look, con la zona de cada paso marcada en tu cara</span><span className="ir"><Icono n="flecha" size={18} /></span></div>
        </a>
        <a className="ritual" href="#/pelo">
          <div className="img" style={{ background: 'linear-gradient(160deg, #5a3a2a, #241710)' }}>
            <span className="kicker">Pelo</span>
            <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" style={{ width: '100%' }} aria-hidden="true">
              {ONDAS.map((d, i) => <path key={i} d={d} fill="none" stroke={i % 3 ? '#8a5a3c' : '#c08a5e'} strokeWidth={i % 3 ? 10 : 6} strokeLinecap="round" opacity=".85" />)}
            </svg>
          </div>
          <div className="txt"><b>Blowout que dura</b><span>Ondas grandes hasta el día siguiente</span><span className="ir"><Icono n="flecha" size={18} /></span></div>
        </a>
        <a className="ritual" href="#/olor">
          <div className="img" style={{ background: 'radial-gradient(90% 90% at 30% 30%, #f6e9d8, #e7c9a8 55%, #b98055)' }}>
            <span className="kicker">Olor</span>
            <svg viewBox="0 0 320 150" style={{ width: '100%' }} aria-hidden="true">
              <circle cx="200" cy="70" r="42" fill="#fbf3e6" /><text x="200" y="77" textAnchor="middle" fontFamily="Bodoni Moda, serif" fontStyle="italic" fontSize="20" fill="#6b4a2a">coco</text>
              <circle cx="120" cy="84" r="32" fill="#6b3f26" /><text x="120" y="90" textAnchor="middle" fontFamily="Bodoni Moda, serif" fontStyle="italic" fontSize="16" fill="#f6e8d8">cacao</text>
            </svg>
          </div>
          <div className="txt"><b>Huele a ti todo el día</b><span>Tu ritual en capas, de la ducha a la colonia</span><span className="ir"><Icono n="flecha" size={18} /></span></div>
        </a>
      </div>

      <div className="sec"><div><span className="kicker">Para no olvidar</span><h2>Reglas de <em>oro</em></h2></div></div>
      <ol className="indice reglas">{perfil.reglas.map((r) => <li key={r}><span>{r}</span></li>)}</ol>

      <div className="sec"><div><span className="kicker">Y además</span><h2>Más para <em>ti</em></h2></div></div>
      <nav className="toc" aria-label="Más secciones">
        {MAS.map(([href, t, s, ic]) => (
          <a key={href} href={href}><span className="toc-ic"><Icono n={ic} size={20} /></span><span className="toc-t"><b>{t}</b><span>{s}</span></span><Icono n="flecha" size={18} /></a>
        ))}
      </nav>
    </div>
  );
}
