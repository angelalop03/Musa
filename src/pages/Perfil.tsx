import { useRef } from 'react';
import { perfil, paleta } from '../data';
import { Cabecera, toast } from '../components/comun';
import { exportarTodo, importarTodo, hoyISO, useGuardado } from '../lib/db';

const DRAPING = [
  ['Fucsia frente a coral', 'Si con el coral se te marcan más las rojeces, confirma lo frío.'],
  ['Blanco óptico frente a crudo', 'Con el crudo la piel debería verse más amarilla.'],
  ['Verde botella frente a esmeralda', 'Con el esmeralda, ¿se ve antes la tela que tus ojos?'],
  ['Negro frente a chocolate', 'Los dos deberían funcionar; mira cuál deja la piel más uniforme.'],
];

export default function Perfil() {
  const [hecho, setHecho] = useGuardado<number[]>('draping', []);
  const archivo = useRef<HTMLInputElement>(null);

  const exportar = async () => {
    const datos = await exportarTodo();
    const blob = new Blob([JSON.stringify(datos)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `musa-copia-${hoyISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importar = async (f: File) => {
    try { await importarTodo(JSON.parse(await f.text())); toast('Copia restaurada'); }
    catch { toast('Ese archivo no es una copia válida'); }
  };

  return (
    <div>
      <Cabecera volver kicker="Tu diagnóstico" titulo="Mi perfil" lede={`Diagnóstico v${perfil.version} · ${perfil.fecha.split('-').reverse().join('/')}`} />

      <section className="hero">
        <span className="kicker">Tu estación</span>
        <h2 style={{ margin: '4px 0 6px', fontSize: 28 }}>{perfil.estacion}</h2>
        <p>Limítrofe con {perfil.secundaria}. Descartado: {perfil.descartada}.</p>
        <p style={{ marginTop: 10, fontStyle: 'italic' }}>«{perfil.estilo_objetivo}»</p>
      </section>

      <section>
        <h2>Tus rasgos</h2>
        <div className="grid3">
          {perfil.rasgos.map((r) => (
            <div key={r.rasgo} className="card" style={{ padding: 10 }}>
              <span className="dot" style={{ background: r.hex, width: 34, height: 34, borderRadius: 10 }} />
              <b style={{ display: 'block', textTransform: 'capitalize', marginTop: 6 }}>{r.rasgo}</b>
              <span className="small">{r.nota}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Tus variables</h2>
        <div className="card">
          {Object.entries(perfil.variables).map(([k, v]) => (
            <div key={k} className="row" style={{ justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="small" style={{ textTransform: 'capitalize' }}>{k}</span><b style={{ fontWeight: 600 }}>{v}</b>
            </div>
          ))}
          <p className="small" style={{ marginTop: 8 }}>Rostro: {perfil.rostro}.</p>
        </div>
      </section>

      <section>
        <h2>Reglas de oro</h2>
        <ol style={{ paddingLeft: '1.2em' }}>{perfil.reglas.map((r) => <li key={r} style={{ margin: '6px 0' }}>{r}</li>)}</ol>
        <div className="aviso"><b>Comprobado por ti</b><ul style={{ margin: '6px 0 0', paddingLeft: '1.2em' }}>{perfil.comprobado_por_angela.map((c) => <li key={c}>{c}</li>)}</ul></div>
      </section>

      <section>
        <h2>Visagismo</h2>
        <div className="stack">
          <p><b>Escotes:</b> {perfil.visagismo.escotes.join(', ')}. Tu cuello largo es un punto fuerte.</p>
          <p><b>Pendientes:</b> {perfil.visagismo.pendientes}.</p>
          <p><b>Peinado:</b> {perfil.visagismo.peinado}. <a href="#/pelo">Ver tu sección de pelo</a></p>
          <p><b>Cejas:</b> {perfil.visagismo.cejas}.</p>
          <p><b>Metales:</b> {paleta.metales.ideal}; evita {paleta.metales.evitar}.</p>
        </div>
      </section>

      <section>
        <h2>Pendiente: draping con luz de ventana</h2>
        <p className="small">Ponte cada par de telas o prendas bajo la cara, sin maquillaje, junto a una ventana. Marca los que ya hayas hecho.</p>
        {DRAPING.map(([t, d], i) => (
          <label key={t} className="check" style={{ display: 'flex', alignItems: 'flex-start' }}>
            <input type="checkbox" checked={hecho.includes(i)} onChange={(e) => setHecho((h) => (e.target.checked ? [...h, i] : h.filter((x) => x !== i)))} />
            <span><b>{t}</b><br /><span className="small">{d}</span></span>
          </label>
        ))}
      </section>

      <section>
        <h2>Copia de seguridad</h2>
        <p className="small">Todo se guarda solo en este móvil. Descarga una copia de vez en cuando (incluye fotos y diario).</p>
        <div className="row">
          <button className="btn ghost sm" onClick={exportar}>Descargar copia</button>
          <button className="btn ghost sm" onClick={() => archivo.current?.click()}>Restaurar copia</button>
          <input ref={archivo} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importar(f); }} />
        </div>
      </section>
    </div>
  );
}
