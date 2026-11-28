import { useMemo, useState } from 'react';
import { LABIOS, perfil } from '../data';
import { RUTINAS } from '../data/rutinas';
import { useArmario, useDiario } from '../lib/stores';
import { looksDelDia, lookSVG, type Look } from '../lib/looks';
import { hoyISO, id } from '../lib/db';
import { guardar } from '../lib/db';
import { toast } from '../components/comun';
import { Icono } from '../components/Iconos';

const diaDelAno = () => { const d = new Date(); return Math.floor((+d - +new Date(d.getFullYear(), 0, 0)) / 864e5); };

export default function Hoy() {
  const [armario] = useArmario();
  const [diario, setDiario] = useDiario();
  const [extra, setExtra] = useState(0);
  const looks = useMemo(() => looksDelDia(armario, diario, diaDelAno() + extra), [armario, diario, extra]);
  const labio = LABIOS[diaDelAno() % LABIOS.length];
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const yaHoy = diario.some((e) => e.fecha === hoyISO());

  const meLoPongo = (l: Look) => {
    const prendas = [l.arriba.prenda?.id, l.abajo.prenda?.id, l.bolso?.prenda?.id].filter(Boolean) as string[];
    setDiario((d) => [{ id: id(), fecha: hoyISO(), prendas, maquillaje: l.rutina, labio: l.labio.nombre, puntuacion: 4 }, ...d]);
    guardar('maq-rutina', l.rutina);
    toast('Guardado en tu diario: puntúalo esta noche');
  };

  return (
    <div>
      <p className="kicker" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14, margin: '4px 0 2px' }}>{fecha.charAt(0).toUpperCase() + fecha.slice(1)}</p>
      <h1>Hola, {perfil.nombre}</h1>
      <p className="lede">¿Qué te pones hoy, cómo te maquillas y qué te compras? Empieza por aquí.</p>

      <section className="grid2">
        <a className="tile dest" href="#/compras"><Icono n="camara" /><b>De compras</b><span>Foto o referencia de una prenda → ¿te queda bien?</span></a>
        <a className="tile" href="#/maquillaje"><Icono n="maquillaje" /><b>Maquillarme</b><span>Rutina paso a paso con tus productos</span></a>
      </section>

      <section>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>Look del día</h2>
          <button className="btn ghost sm" onClick={() => setExtra((x) => x + 1)}>Otras ideas</button>
        </div>
        {looks.length === 0 && <div className="vacio">Añade prendas de arriba a tu <a href="#/armario">armario</a> para recibir propuestas.</div>}
        <div className="stack">
          {looks.map((l, i) => (
            <article key={i} className="card look">
              <div className="mini" dangerouslySetInnerHTML={{ __html: lookSVG(l.arriba.hex ?? '#7E8B6A', l.abajo.hex ?? '#111', l.bolso?.hex) }} />
              <div>
                <span className="kicker">Propuesta {i + 1}</span>
                <div className="piezas">
                  <span><i className="dot" style={{ background: l.arriba.hex ?? '#ccc' }} />{l.arriba.nombre}</span>
                  <span><i className="dot" style={{ background: l.abajo.hex ?? '#ccc' }} />{l.abajo.nombre}{l.abajo.sugerido && <em className="small"> (básico)</em>}</span>
                  {l.bolso && <span><i className="dot" style={{ background: l.bolso.hex ?? '#ccc' }} />{l.bolso.nombre}</span>}
                  <span><i className="dot" style={{ background: l.joya.includes('lat') ? '#c9ccd3' : '#e0bf5a' }} />{l.joya}</span>
                  <span><i className="dot" style={{ background: l.labio.hex }} />Labios: {l.labio.nombre}</span>
                </div>
                <p className="small" style={{ margin: '4px 0 8px' }}>{l.porque} Maquillaje: <a href="#/maquillaje" onClick={() => guardar('maq-rutina', l.rutina)}>{RUTINAS.find((r) => r.id === l.rutina)?.nombre}</a>.</p>
                <button className="btn sm" onClick={() => meLoPongo(l)}>Me lo pongo</button>
              </div>
            </article>
          ))}
        </div>
        {!armario.some((p) => ['pantalon', 'falda'].includes(p.tipo)) && looks.length > 0 && <p className="small">Los pantalones y faldas son básicos sugeridos: añade los tuyos al armario y los usaré.</p>}
      </section>

      <section className="card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{ width: 54, height: 54, borderRadius: 14, background: labio.hex, flex: 'none', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.12)' }} />
        <div>
          <span className="kicker">Labial del día</span>
          <h3 style={{ margin: '2px 0' }}>{labio.nombre}</h3>
          <p className="small" style={{ margin: 0 }}>{labio.productos}. Ideal con: {labio.cuando.toLowerCase()}.</p>
        </div>
      </section>

      {!yaHoy && diario.length > 0 && <p className="aviso" style={{ marginTop: 16 }}>¿Qué te pusiste ayer? Puntuarlo en el <a href="#/diario">diario</a> me ayuda a afinar las propuestas.</p>}

      <section>
        <h2>Lo tuyo</h2>
        <div className="grid2">
          <a className="tile" href="#/paleta"><b>Mi paleta</b><span>Tus colores con HEX y cómo combinarlos</span></a>
          <a className="tile" href="#/perfil"><b>Mi perfil</b><span>Invierno Profundo neutro y reglas de oro</span></a>
          <a className="tile" href="#/deseos"><b>Lista de deseos</b><span>Lo que quieres comprar, con veredicto</span></a>
          <a className="tile" href="#/diario"><b>Diario</b><span>Qué te pusiste y cómo te sentiste</span></a>
          <a className="tile" href="#/pelo"><b>Pelo</b><span>Tonos, peinados y cuidados</span></a>
          <a className="tile" href="#/asesora"><b>Pregúntale</b><span>Tu asesora con IA</span></a>
        </div>
      </section>
    </div>
  );
}
