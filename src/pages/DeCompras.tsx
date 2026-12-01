import { useMemo, useState } from 'react';
import { paleta, TIPOS_PRENDA, cercaDeLaCara, type TipoPrenda } from '../data';
import { veredicto, hexValido, NIVEL_A_VEREDICTO } from '../lib/color';
import { reducirFoto } from '../lib/img';
import { id, hoyISO } from '../lib/db';
import { preguntar } from '../lib/asesora';
import { useArmario, useDeseos } from '../lib/stores';
import { FotoColor } from '../components/FotoColor';
import { Cabecera, Cargando, SubirFoto, Veredicto, toast } from '../components/comun';
import { Icono } from '../components/Iconos';
import { Texto } from '../components/Texto';

type Modo = 'foto' | 'ref' | 'color';

export default function DeCompras() {
  const inicial = (new URLSearchParams(location.hash.split('?')[1]).get('modo') as Modo) || 'foto';
  const [modo, setModo] = useState<Modo>(inicial);
  const [foto, setFoto] = useState<string | null>(null);
  const [hex, setHex] = useState<string>(inicial === 'ref' ? '' : '#6D1A36');
  const cambiarModo = (m: Modo) => {
    setModo(m); setIa(null);
    if (m === 'ref') setHex('');
    else if (!hexValido(hex)) setHex('#6D1A36');
  };
  const [tipo, setTipo] = useState<TipoPrenda>('top');
  const [nombre, setNombre] = useState('');
  const [ref, setRef] = useState('');
  const [captura, setCaptura] = useState<string | null>(null);
  const [ia, setIa] = useState<{ txt: string; fuentes?: { titulo: string; url: string }[] } | null>(null);
  const [pensando, setPensando] = useState(false);
  const [, setDeseos] = useDeseos();
  const [, setArmario] = useArmario();

  const cerca = cercaDeLaCara(tipo);
  const v = useMemo(() => (hexValido(hex) ? veredicto(hex, paleta.colores, { cercaCara: cerca }) : null), [hex, cerca]);
  const tieneColor = modo !== 'ref' || hexValido(hex);
  const listoParaVer = modo === 'foto' ? !!foto : modo === 'ref' ? !!(ref.trim() || captura || hexValido(hex)) : hexValido(hex);

  const nuevaFoto = async (f: File) => { setFoto(await reducirFoto(f, 900, 0.82)); setIa(null); };

  const consultar = async () => {
    setPensando(true); setIa(null);
    const t = TIPOS_PRENDA.find((x) => x.id === tipo)?.nombre.toLowerCase();
    const r = modo === 'ref'
      ? await preguntar([{ role: 'user', content: `Estoy de compras y me planteo este ${t}: ${ref || 'el de la captura'}.${hexValido(hex) ? ` El color es aproximadamente ${hex}.` : ''}${captura ? ' Te adjunto una captura de la página del producto.' : ''} Dime cómo me quedaría según mi colorimetría (color, corte, escote y tejido).` }], { modo: 'referencia', foto: captura ?? undefined })
      : await preguntar([{ role: 'user', content: `Estoy de compras y me estoy planteando este ${t}${nombre ? ` (${nombre})` : ''}. El semáforo local dice: ${v?.titulo} (${hex}). ¿Me favorece? Valora color, corte, escote y tejido, y dime con qué de mi armario lo combinaría.` }], { foto: foto ?? undefined, modo: 'prenda' });
    setIa({ txt: r.reply, fuentes: r.fuentes });
    setPensando(false);
  };

  const aDeseos = () => {
    setDeseos((d) => [{ id: id(), nombre: nombre || ref || 'Prenda vista de compras', enlace: /^https?:/.test(ref) ? ref : undefined, foto: foto ?? captura ?? undefined, hex: tieneColor ? hex : undefined, nivel: tieneColor ? v?.nivel : undefined, cercaCara: cerca, respuesta: ia?.txt, fecha: hoyISO() }, ...d]);
    toast('Guardada en tu lista de deseos');
  };
  const aArmario = () => {
    setArmario((a) => [{ id: id(), nombre: nombre || ref || 'Prenda nueva', tipo, hex: tieneColor ? hex : null, foto: foto ?? undefined, veredicto: v ? NIVEL_A_VEREDICTO[v.nivel] : 'limite', estado: 'tengo', notas: ia?.txt?.slice(0, 280) }, ...a]);
    toast('Añadida a tu armario');
  };

  return (
    <div>
      <Cabecera volver kicker="Antes de pagar" titulo="¿Me lo compro?" lede="Te digo si una prenda te favorece según tu colorimetría antes de pasar por caja." />

      <div className="pason hecho"><i>1</i><b>¿Qué es?</b></div>
      <div className="chips">
        {TIPOS_PRENDA.map((t) => <button key={t.id} className="chip" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>{t.nombre}</button>)}
      </div>

      <div className={'pason' + (listoParaVer ? ' hecho' : '')}><i>2</i><b>La prenda</b></div>
      <div className="seg full" role="group" aria-label="Cómo quieres analizarla">
        <button aria-pressed={modo === 'foto'} onClick={() => cambiarModo('foto')}>Foto</button>
        <button aria-pressed={modo === 'ref'} onClick={() => cambiarModo('ref')}>Web o ref.</button>
        <button aria-pressed={modo === 'color'} onClick={() => cambiarModo('color')}>Color</button>
      </div>

      <section className="stack" style={{ marginTop: 12 }}>

        {modo === 'foto' && (!foto
          ? <SubirFoto onFoto={nuevaFoto} sub="Con luz natural si puedes: las luces de tienda calientan los colores." />
          : <>
            <FotoColor foto={foto} onColor={setHex} />
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="small">Toca o arrastra sobre la tela para elegir la zona.</span>
              <button className="btn ghost sm" onClick={() => { setFoto(null); setIa(null); }}>Otra foto</button>
            </div>
          </>)}

        {modo === 'ref' && (
          <div className="stack">
            <label className="field"><span>Referencia, enlace o descripción</span>
              <textarea className="input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Ej.: Stradivarius 6519/208 caqui · o pega el enlace de la web" />
            </label>
            {captura
              ? <div className="adjunto"><img src={captura} alt="Captura de la web" /><span style={{ flex: 1 }}>Captura lista</span><button className="btn ghost sm" onClick={() => setCaptura(null)}>Quitar</button></div>
              : <label className="btn ghost" style={{ alignSelf: 'flex-start' }}>
                  <Icono n="camara" size={18} /> Añadir captura de la web
                  <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setCaptura(await reducirFoto(f, 1024, 0.8)); e.target.value = ''; }} />
                </label>}
            <p className="small">Lo mejor: haz una captura de pantalla de la página del producto (con los colores y la composición) y adjúntala. Así la asesora ve la prenda real; si solo escribes la referencia, no se inventará los colores y te los preguntará. Si sabes el color, ponlo abajo para el semáforo.</p>
          </div>
        )}

        {(modo === 'color' || modo === 'ref') && (
          <div className="row">
            <input type="color" className="input" value={hexValido(hex) ? hex : '#000000'} onChange={(e) => setHex(e.target.value.toUpperCase())} aria-label="Elegir color" />
            <input className="input" style={{ width: 130 }} value={hex} placeholder="#HEX" onChange={(e) => setHex(!e.target.value || e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value)} aria-label="Código HEX" />
            {modo === 'ref' && <span className="small">Color (opcional)</span>}
          </div>
        )}

        {listoParaVer && <div className="pason"><i>3</i><b>Veredicto</b></div>}

        {(modo !== 'foto' || foto) && v && <Veredicto hex={hex} v={v} extra={!cerca && <p className="small">Como es un {TIPOS_PRENDA.find((t) => t.id === tipo)?.nombre.toLowerCase()}, va lejos de la cara: el color importa menos.</p>} />}

        {(modo !== 'foto' || foto) && (
          <div className="card stack">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b>Opinión de la asesora</b>
              <button className="btn wine sm" onClick={consultar} disabled={pensando || (modo === 'ref' && !ref.trim() && !captura)}>
                <Icono n="asesora" size={18} /> {modo === 'ref' ? 'Analizar' : 'Preguntar'}
              </button>
            </div>
            {pensando && <Cargando />}
            {ia && <div className="respuesta"><Texto>{ia.txt}</Texto></div>}
            {ia?.fuentes && ia.fuentes.length > 0 && (
              <div className="small">Fuentes: {ia.fuentes.slice(0, 4).map((f, i) => <span key={f.url}>{i > 0 && ' · '}<a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a></span>)}</div>
            )}
            {!ia && !pensando && <p className="small" style={{ margin: 0 }}>{modo === 'foto' ? 'Valora también el corte, el escote y el tejido. Usa una de tus 20 consultas diarias.' : 'Usa una de tus 20 consultas diarias.'}</p>}
          </div>
        )}

        {(modo !== 'foto' || foto) && (
          <div className="stack">
            <label className="field"><span>Nombre (opcional)</span><input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej.: Body escote en V caqui" /></label>
            <div className="grid2">
              <button className="btn ghost" onClick={aDeseos}><Icono n="corazon" size={18} /> A deseos</button>
              <button className="btn" onClick={aArmario}>Me la llevo</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
