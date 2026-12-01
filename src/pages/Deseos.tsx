import { useState } from 'react';
import { useArmario, useDeseos, type Deseo } from '../lib/stores';
import { id } from '../lib/db';
import { Cabecera, Hoja, toast, Vacio } from '../components/comun';
import { Icono } from '../components/Iconos';
import { Texto } from '../components/Texto';

const ETQ = { verde: ['ok', 'Te favorece'], ambar: ['mid', 'Al límite'], rojo: ['no', 'Lejos de la cara'] } as const;

export default function Deseos() {
  const [deseos, setDeseos] = useDeseos();
  const [, setArmario] = useArmario();
  const [sel, setSel] = useState<Deseo | null>(null);
  const pendientes = deseos.filter((d) => !d.comprado);
  const comprados = deseos.filter((d) => d.comprado);

  const comprar = (d: Deseo) => {
    setDeseos((l) => l.map((x) => (x.id === d.id ? { ...x, comprado: true } : x)));
    setArmario((a) => [{ id: id(), nombre: d.nombre, tipo: d.cercaCara === false ? 'pantalon' : 'top', hex: d.hex ?? null, foto: d.foto, veredicto: d.nivel === 'verde' ? 'ok' : d.nivel === 'rojo' ? 'evitar' : 'limite', estado: 'tengo', notas: d.respuesta?.slice(0, 280) }, ...a]);
    setSel(null); toast('¡A tu armario! Revisa allí el tipo de prenda');
  };

  const Tarjeta = ({ d }: { d: Deseo }) => (
    <button className="card" style={{ display: 'flex', gap: 12, textAlign: 'left', width: '100%', cursor: 'pointer', alignItems: 'center' }} onClick={() => setSel(d)}>
      {d.foto ? <img src={d.foto} alt="" style={{ width: 64, height: 80, objectFit: 'cover', borderRadius: 8 }} /> : <span style={{ width: 64, height: 80, borderRadius: 8, background: d.hex ?? 'var(--line)', flex: 'none' }} />}
      <div style={{ flex: 1 }}>
        <b>{d.nombre}</b>
        <div className="row" style={{ marginTop: 4 }}>
          {d.nivel && <span className={'tag ' + ETQ[d.nivel][0]}>{ETQ[d.nivel][1]}</span>}
          {d.precio && <span className="small">{d.precio}</span>}
        </div>
      </div>
    </button>
  );

  return (
    <div>
      <Cabecera volver kicker="Lo que te estás pensando" titulo="Lista de deseos" lede="Lo que te estás pensando comprar, con su veredicto. Añade cosas desde «De compras»." />
      <div className="row" style={{ marginTop: 14 }}>
        <a className="btn wine" href="#/compras"><Icono n="camara" size={18} /> Foto de una prenda</a>
        <a className="btn ghost" href="#/compras?modo=ref">Referencia o enlace</a>
      </div>
      <section className="stack">
        {pendientes.length === 0 && <Vacio>Tu lista está vacía. Cuando veas algo en una tienda, analízalo en «De compras» y guárdalo aquí.</Vacio>}
        {pendientes.map((d) => <Tarjeta key={d.id} d={d} />)}
      </section>
      {comprados.length > 0 && <section className="stack"><h2>Ya comprado</h2>{comprados.map((d) => <Tarjeta key={d.id} d={d} />)}</section>}

      <Hoja abierta={!!sel} onCerrar={() => setSel(null)} titulo={sel?.nombre ?? ''}>
        {sel && (
          <div className="stack">
            {sel.foto && <img src={sel.foto} alt="" style={{ borderRadius: 12, maxHeight: 280, margin: '0 auto' }} />}
            {sel.hex && <p className="row"><i className="dot" style={{ background: sel.hex }} />{sel.hex}{sel.nivel && <span className={'tag ' + ETQ[sel.nivel][0]}>{ETQ[sel.nivel][1]}</span>}</p>}
            {sel.enlace && <a href={sel.enlace} target="_blank" rel="noreferrer">Abrir el enlace</a>}
            <label className="field"><span>Precio</span><input className="input" defaultValue={sel.precio} onBlur={(e) => setDeseos((l) => l.map((x) => (x.id === sel.id ? { ...x, precio: e.target.value } : x)))} placeholder="Ej.: 25,99 €" /></label>
            {sel.respuesta && <div className="card respuesta" style={{ fontSize: 14 }}><Texto>{sel.respuesta}</Texto></div>}
            <div className="row">
              {!sel.comprado && <button className="btn wine" onClick={() => comprar(sel)}>Lo he comprado</button>}
              <button className="btn ghost" onClick={() => { setDeseos((l) => l.filter((x) => x.id !== sel.id)); setSel(null); }}><Icono n="basura" size={18} /> Quitar</button>
            </div>
          </div>
        )}
      </Hoja>
    </div>
  );
}
