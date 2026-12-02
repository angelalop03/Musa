import { useState } from 'react';
import { RUTINAS } from '../data/rutinas';
import { useDiario, type EntradaDiario } from '../lib/stores';
import { hoyISO, id } from '../lib/db';
import { Cabecera, Hoja, toast, Vacio } from '../components/comun';
import { Icono } from '../components/Iconos';

function Estrellas({ v, onChange }: { v: number; onChange?: (n: number) => void }) {
  return (
    <span className="estrellas" aria-label={`${v} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className={n <= v ? 'on' : ''} onClick={() => onChange?.(n)} disabled={!onChange} aria-label={`${n} estrellas`}><Icono n="estrella" size={onChange ? 26 : 16} /></button>
      ))}
    </span>
  );
}

export default function Diario() {
  const [diario, setDiario] = useDiario();
  const [sel, setSel] = useState<EntradaDiario | null>(null);
  // Lo que mejor te hace sentir: los looks con 5 estrellas
  const mejores = diario.filter((e) => e.puntuacion === 5 && e.look);

  const guardar = (e: EntradaDiario) => {
    setDiario((d) => (d.some((x) => x.id === e.id) ? d.map((x) => (x.id === e.id ? e : x)) : [e, ...d]).sort((a, b) => b.fecha.localeCompare(a.fecha)));
    setSel(null); toast('Guardado');
  };

  return (
    <div>
      <Cabecera volver kicker="Qué te pusiste" titulo="Tu diario" lede="Lo que te pusiste y cómo te sentiste. Con el tiempo aprendo qué te funciona de verdad." />
      <div className="row" style={{ marginTop: 14 }}><button className="btn wine" onClick={() => setSel({ id: id(), fecha: hoyISO(), look: '', puntuacion: 4 })}><Icono n="mas" size={18} /> Apuntar un look</button></div>

      {mejores.length > 0 && (
        <section className="card">
          <h3>Tus looks de 5 estrellas</h3>
          {mejores.slice(0, 5).map((e) => <p key={e.id} className="small" style={{ margin: '4px 0' }}>{e.look}</p>)}
        </section>
      )}

      <section className="stack">
        {diario.length === 0 && <Vacio>Aún no hay entradas. Apunta lo que te pones y cómo te sientes: con el tiempo verás qué te funciona de verdad.</Vacio>}
        {diario.map((e) => (
          <button key={e.id} className="card" style={{ textAlign: 'left', width: '100%', cursor: 'pointer' }} onClick={() => setSel(e)}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b>{new Date(e.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</b>
              <Estrellas v={e.puntuacion} />
            </div>
            <p className="small" style={{ margin: '4px 0 0' }}>{e.look || 'Sin describir'}{e.labio ? ` · Labios: ${e.labio}` : ''}</p>
            {e.nota && <p style={{ margin: '4px 0 0', fontSize: 14 }}>{e.nota}</p>}
          </button>
        ))}
      </section>

      <Hoja abierta={!!sel} onCerrar={() => setSel(null)} titulo="Tu look">
        {sel && <FormEntrada e={sel} onGuardar={guardar} onBorrar={() => { setDiario((d) => d.filter((x) => x.id !== sel.id)); setSel(null); }} />}
      </Hoja>
    </div>
  );
}

function FormEntrada({ e, onGuardar, onBorrar }: { e: EntradaDiario; onGuardar: (e: EntradaDiario) => void; onBorrar: () => void }) {
  const [f, setF] = useState(e);
  return (
    <div className="stack">
      <label className="field"><span>Fecha</span><input type="date" className="input" value={f.fecha} onChange={(x) => setF({ ...f, fecha: x.target.value })} /></label>
      <label className="field"><span>Qué llevabas</span><input className="input" value={f.look ?? ''} onChange={(x) => setF({ ...f, look: x.target.value })} placeholder="Body burdeos, pantalón negro y aros de plata" /></label>
      <label className="field"><span>Maquillaje</span><select className="input" value={f.maquillaje ?? ''} onChange={(x) => setF({ ...f, maquillaje: x.target.value || undefined })}><option value="">—</option>{RUTINAS.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}</select></label>
      <div className="field"><span>¿Cómo te sentiste?</span><Estrellas v={f.puntuacion} onChange={(n) => setF({ ...f, puntuacion: n })} /></div>
      <label className="field"><span>Nota</span><textarea className="input" value={f.nota ?? ''} onChange={(x) => setF({ ...f, nota: x.target.value })} placeholder="Me dijeron que tenía buena cara, el escote en V me favorece…" /></label>
      <div className="row"><button className="btn wine" onClick={() => onGuardar(f)}>Guardar</button><button className="btn ghost" onClick={onBorrar}><Icono n="basura" size={18} /> Eliminar</button></div>
    </div>
  );
}
