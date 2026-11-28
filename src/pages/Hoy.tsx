import { useMemo, useRef, useState } from 'react';
import { LABIOS, perfil } from '../data';
import { RUTINAS } from '../data/rutinas';
import { useArmario, useDiario } from '../lib/stores';
import { looksDelDia, type Look } from '../lib/looks';
import { hoyISO, id, guardar } from '../lib/db';
import { sombrear } from '../lib/color';
import { toast, Vacio } from '../components/comun';
import { Icono, type NombreIcono } from '../components/Iconos';
import { figuraSVG } from '../components/Siluetas';

const diaDelAno = () => { const d = new Date(); return Math.floor((+d - +new Date(d.getFullYear(), 0, 0)) / 864e5); };
const saludo = () => { const h = new Date().getHours(); return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; };

const ATAJOS: [string, string, NombreIcono][] = [
  ['#/paleta', 'Paleta', 'paleta'], ['#/perfil', 'Perfil', 'perfil'], ['#/deseos', 'Deseos', 'corazon'], ['#/diario', 'Diario', 'libro'], ['#/pelo', 'Pelo', 'peine'],
];

const labiosSVG = (hex: string) => `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 20 Q16 4 26 10 Q32 6 38 10 Q48 4 60 20 Q32 26 4 20Z" fill="${sombrear(hex, 0.85)}"/><path d="M4 20 Q32 26 60 20 Q48 38 32 38 Q16 38 4 20Z" fill="${hex}"/><path d="M22 30 Q32 33 40 30" stroke="#fff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/></svg>`;

function TarjetaLook({ l, i, onPoner }: { l: Look; i: number; onPoner: () => void }) {
  const tipo = l.arriba.prenda?.tipo ?? 'top';
  const hexA = l.arriba.hex ?? '#7E8B6A';
  const svg = figuraSVG({
    id: 'l' + i, arriba: hexA, tipoArriba: tipo, abajo: l.abajo.hex ?? '#111111',
    falda: /falda/i.test(l.abajo.nombre) || l.abajo.prenda?.tipo === 'falda',
    bolso: l.bolso?.hex, metal: /plat/i.test(l.joya) ? 'plata' : 'oro', labio: l.labio.hex,
  });
  return (
    <article className="lookv2">
      <div className="escena" style={{ background: `linear-gradient(170deg, color-mix(in srgb, ${hexA} 22%, var(--bg)), color-mix(in srgb, ${hexA} 6%, var(--bg)))` }}>
        <span className="kicker">Propuesta {i + 1}</span>
        <span style={{ height: '100%' }} dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="porque">{l.porque}</p>
      </div>
      <div className="cuerpo">
        <div className="piezas2">
          <span><i className="dot" style={{ background: hexA }} />{l.arriba.nombre}</span>
          <span><i className="dot" style={{ background: l.abajo.hex ?? '#ccc' }} />{l.abajo.nombre}{l.abajo.sugerido && <em> · básico</em>}</span>
          {l.bolso && <span><i className="dot" style={{ background: l.bolso.hex ?? '#ccc' }} />{l.bolso.nombre}</span>}
          <span><i className="dot" style={{ background: /plat/i.test(l.joya) ? '#c9ccd3' : '#e0bf5a' }} />{l.joya}</span>
          <span><i className="dot" style={{ background: l.labio.hex }} />{l.labio.nombre}</span>
        </div>
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 'auto' }}>
          <a className="small" href="#/maquillaje" onClick={() => guardar('maq-rutina', l.rutina)}>Maquillaje: {RUTINAS.find((r) => r.id === l.rutina)?.corto}</a>
          <button className="btn sm wine" onClick={onPoner}>Me lo pongo</button>
        </div>
      </div>
    </article>
  );
}

export default function Hoy() {
  const [armario] = useArmario();
  const [diario, setDiario] = useDiario();
  const [extra, setExtra] = useState(0);
  const [actual, setActual] = useState(0);
  const carrusel = useRef<HTMLDivElement>(null);
  const looks = useMemo(() => looksDelDia(armario, diario, diaDelAno() + extra), [armario, diario, extra]);
  const labio = LABIOS[diaDelAno() % LABIOS.length];
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const yaHoy = diario.some((e) => e.fecha === hoyISO());

  const meLoPongo = (l: Look) => {
    const prendas = [l.arriba.prenda?.id, l.abajo.prenda?.id, l.bolso?.prenda?.id].filter(Boolean) as string[];
    setDiario((d) => [{ id: id(), fecha: hoyISO(), prendas, maquillaje: l.rutina, labio: l.labio.nombre, puntuacion: 4 }, ...d]);
    guardar('maq-rutina', l.rutina);
    navigator.vibrate?.(15);
    toast('Guardado en tu diario: puntúalo esta noche');
  };
  const alDeslizar = () => {
    const c = carrusel.current; if (!c || !c.firstElementChild) return;
    const w = (c.firstElementChild as HTMLElement).offsetWidth + 12;
    setActual(Math.round(c.scrollLeft / w));
  };
  const otras = () => { setExtra((x) => x + 1); setActual(0); carrusel.current?.scrollTo({ left: 0, behavior: 'smooth' }); };

  return (
    <div>
      <header className="saludo">
        <span className="kicker">{fecha.charAt(0).toUpperCase() + fecha.slice(1)}</span>
        <h1 data-corto="Hoy">{saludo()}, {perfil.nombre}</h1>
      </header>

      <section style={{ marginTop: 18 }}>
        <a className="cta" href="#/compras">
          <span className="ic"><Icono n="camara" size={24} /></span>
          <span style={{ flex: 1 }}><b>¿Me lo compro?</b><span>Foto o captura de una prenda y te digo si te favorece.</span></span>
          <Icono n="flecha" />
        </a>
      </section>

      <nav className="atajos" aria-label="Accesos rápidos" style={{ marginTop: 18 }}>
        {ATAJOS.map(([href, txt, ic]) => <a key={href} className="atajo" href={href}><span className="ic"><Icono n={ic} /></span>{txt}</a>)}
      </nav>

      <div className="sec">
        <div><span className="kicker">Qué me pongo</span><h2>Look del día</h2></div>
        {looks.length > 0 && <button className="btn ghost sm" onClick={otras}>Otras ideas</button>}
      </div>
      {looks.length === 0
        ? <Vacio>Añade prendas de arriba a tu <a href="#/armario">armario</a> y te propondré looks.</Vacio>
        : <>
          <div className="carrusel" ref={carrusel} onScroll={alDeslizar}>
            {looks.map((l, i) => <TarjetaLook key={`${extra}-${i}`} l={l} i={i} onPoner={() => meLoPongo(l)} />)}
          </div>
          {looks.length > 1 && <div className="puntos" aria-hidden="true">{looks.map((_, i) => <i key={i} className={i === actual ? 'on' : ''} />)}</div>}
          {!armario.some((p) => ['pantalon', 'falda'].includes(p.tipo)) && <p className="small" style={{ textAlign: 'center' }}>Los pantalones y faldas son básicos sugeridos: añade los tuyos al armario.</p>}
        </>}

      <div className="sec"><div><span className="kicker">Cómo me maquillo</span><h2>Labial del día</h2></div></div>
      <a className="card" href="#/maquillaje" style={{ display: 'flex', gap: 14, alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
        <span style={{ width: 72, flex: 'none' }} dangerouslySetInnerHTML={{ __html: labiosSVG(labio.hex) }} />
        <span>
          <h3 style={{ margin: '0 0 2px' }}>{labio.nombre}</h3>
          <span className="small" style={{ display: 'block' }}>{labio.productos}.</span>
          <span className="small" style={{ display: 'block', marginTop: 2 }}>Ideal con: {labio.cuando.toLowerCase()}.</span>
        </span>
      </a>

      {!yaHoy && diario.length > 0 && <p className="aviso" style={{ marginTop: 16 }}>¿Qué te pusiste ayer? Puntuarlo en el <a href="#/diario">diario</a> me ayuda a afinar las propuestas.</p>}

      <a className="card" href="#/asesora" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'inherit', marginTop: 12 }}>
        <span className="atajo"><span className="ic" style={{ width: 44, height: 44, borderRadius: 14 }}><Icono n="asesora" /></span></span>
        <span style={{ flex: 1 }}><b>Pregúntale a tu asesora</b><span className="small" style={{ display: 'block' }}>Ropa, maquillaje, pelo o accesorios</span></span>
        <Icono n="flecha" size={18} />
      </a>
    </div>
  );
}
