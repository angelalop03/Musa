import { useEffect, useMemo, useState } from 'react';
import { RUTINAS, C } from '../data/rutinas';
import { VALORACION, comprasIniciales, type Producto } from '../data';
import { useGuardado, id } from '../lib/db';
import { useProductos } from '../lib/stores';
import { Cara, DibujoProducto } from '../components/Dibujos';
import { Cabecera, Hoja, toast } from '../components/comun';
import { Icono } from '../components/Iconos';

type Vista = 'rutinas' | 'neceser' | 'mascara';

export default function Maquillaje() {
  const [vista, setVista] = useGuardado<Vista>('maq-vista', 'rutinas');
  return (
    <div>
      <Cabecera titulo="Maquillaje" lede="Tus rutinas paso a paso, tu neceser y el arreglo para la máscara." />
      <div className="seg full" style={{ marginTop: 14 }}>
        <button aria-pressed={vista === 'rutinas'} onClick={() => setVista('rutinas')}>Rutinas</button>
        <button aria-pressed={vista === 'neceser'} onClick={() => setVista('neceser')}>Neceser</button>
        <button aria-pressed={vista === 'mascara'} onClick={() => setVista('mascara')}>Máscara</button>
      </div>
      {vista === 'rutinas' && <Rutinas />}
      {vista === 'neceser' && <Neceser />}
      {vista === 'mascara' && <Mascara />}
    </div>
  );
}

function useCuentaAtras() {
  const [fin, setFin] = useState<number | null>(null);
  const [ahora, setAhora] = useState(Date.now());
  const [etiqueta, setEtiqueta] = useState('');
  useEffect(() => {
    if (!fin) return;
    const t = setInterval(() => {
      const n = Date.now(); setAhora(n);
      if (n >= fin) { setFin(null); navigator.vibrate?.([200, 100, 200]); toast(`Listo: ${etiqueta}`); }
    }, 250);
    return () => clearInterval(t);
  }, [fin, etiqueta]);
  const restante = fin ? Math.max(0, Math.ceil((fin - ahora) / 1000)) : 0;
  return { activo: !!fin, restante, etiqueta, iniciar: (min: number, e: string) => { setEtiqueta(e); setAhora(Date.now()); setFin(Date.now() + min * 60000); }, parar: () => setFin(null) };
}

function Rutinas() {
  const [rid, setRid] = useGuardado('maq-rutina', RUTINAS[1].id);
  const r = RUTINAS.find((x) => x.id === rid) ?? RUTINAS[0];
  const [hechos, setHechos] = useGuardado<number[]>('rutina:' + r.id, []);
  const [productos] = useProductos();
  const reloj = useCuentaAtras();
  const total = r.pasos.reduce((s, p) => s + p.min, 0);
  const prod = (pid: string) => productos.find((x) => x.id === pid);
  const caraFinal = useMemo(() => r.pasos.flatMap((p) => p.z).filter(([k]) => !['face', 'spray', 'primerEye', 'under', 'tzone'].includes(k)), [r]);

  return (
    <>
      <div className="chips" style={{ marginTop: 12 }}>
        {RUTINAS.map((x) => <button key={x.id} className="chip" aria-pressed={x.id === r.id} onClick={() => setRid(x.id)}>{x.corto}</button>)}
      </div>
      <section className="rutina-hero">
        <Cara zonas={caraFinal} className="fc" />
        <div>
          <span className="kicker">{r.momento}</span>
          <h2 style={{ margin: '2px 0 4px' }}>{r.nombre}</h2>
          <p className="small" style={{ margin: 0 }}>{r.descripcion}</p>
          <p className="small" style={{ margin: '6px 0 0' }}>{r.pasos.length} pasos · ≈ {total} min</p>
        </div>
      </section>

      <div className="bar">
        <div className="track"><i style={{ width: `${(hechos.length / r.pasos.length) * 100}%` }} /></div>
        <span className="small" style={{ whiteSpace: 'nowrap' }}>{reloj.activo ? `⏱ ${Math.floor(reloj.restante / 60)}:${String(reloj.restante % 60).padStart(2, '0')}` : `${hechos.length} de ${r.pasos.length}`}</span>
        {reloj.activo
          ? <button className="btn ghost sm" onClick={reloj.parar}>Parar</button>
          : <button className="btn ghost sm" onClick={() => { setHechos([]); scrollTo({ top: 0 }); }}>Reiniciar</button>}
      </div>

      {r.pasos.map((p, i) => {
        const hecho = hechos.includes(i);
        return (
          <article key={r.id + i} className={'paso' + (hecho ? ' hecho' : '')}>
            <Cara zonas={p.z} className="fc" />
            <div className="cuerpo">
              <div className="sh">
                <button className="num btnnum" aria-label={hecho ? `Paso ${i + 1} hecho: desmarcar` : `Marcar el paso ${i + 1} como hecho`} onClick={() => { navigator.vibrate?.(10); setHechos((h) => (hecho ? h.filter((x) => x !== i) : [...h, i])); }}>{hecho ? '✓' : i + 1}</button>
                <h3>{p.t}</h3><span className="small">{p.min}′</span>
              </div>
              <div className="prods">
                {p.p.map((pid) => {
                  if (pid.startsWith('~')) return <span key={pid} className="prod" style={{ paddingLeft: 10 }}>{pid.slice(1)}</span>;
                  const x = prod(pid);
                  if (!x) return null;
                  return <span key={pid} className="prod" style={x.agotado ? { opacity: .5, textDecoration: 'line-through' } : undefined}><DibujoProducto p={x} />{x.marca !== '—' && x.marca !== '?' ? x.marca + ' ' : ''}{x.nombre}</span>;
                })}
              </div>
              <ol className="how">{p.h.map((h) => <li key={h}>{h}</li>)}</ol>
              {p.tip && <div className="consejo"><b>Truco</b>{p.tip}</div>}
              {p.no && <div className="evita"><b>Evita</b>{p.no}</div>}
              <div className="row" style={{ marginTop: 4 }}>
                <label className="check"><input type="checkbox" checked={hecho} onChange={(e) => setHechos((h) => (e.target.checked ? [...h, i] : h.filter((x) => x !== i)))} /> Hecho</label>
                <button className="btn ghost sm" onClick={() => reloj.iniciar(p.min, p.t)}><Icono n="reloj" size={16} /> {p.min} min</button>
              </div>
            </div>
          </article>
        );
      })}
      <p className="tip" style={{ marginTop: 16 }}>Regla de oro: un único punto fuerte. O labio intenso, o ojo intenso.</p>
    </>
  );
}

const GRUPOS: [string, string[]][] = [
  ['Todo', []],
  ['Piel', ['hidratante', 'contorno-ojos', 'base', 'corrector', 'precorrector', 'polvos', 'fijador']],
  ['Bronce y colorete', ['bronceador-crema', 'bronceador-polvo', 'polvo-bronce', 'colorete', 'colorete-barra', 'iluminador', 'iluminador-crema']],
  ['Ojos', ['prebase-ojos', 'paleta-sombras', 'lapiz-ojos', 'mascara', 'sombra-barra']],
  ['Labios', ['perfilador', 'gloss']],
  ['Brochas', ['brocha']],
];

function Neceser() {
  const [productos, setProductos, borrar] = useProductos();
  const [grupo, setGrupo] = useState('Todo');
  const [sel, setSel] = useState<Producto | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [compras, setCompras] = useGuardado<{ txt: string; hecho: boolean }[]>('compras-maq', comprasIniciales.map((txt) => ({ txt, hecho: false })));
  const tipos = GRUPOS.find((g) => g[0] === grupo)![1];
  const lista = productos.filter((p) => !tipos.length || tipos.includes(p.tipo));
  const revisar = productos.filter((p) => p.valoracion === 'revisar').length;

  const guardar = (p: Producto) => {
    setProductos((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [p, ...l]));
    setSel(null); setNuevo(false);
  };

  return (
    <>
      {revisar > 0 && <p className="aviso" style={{ marginTop: 14 }}>Tienes {revisar} productos marcados como «revisar»: son tonos deducidos de fotos o del tutorial antiguo. Tócalos para confirmarlos.</p>}
      <div className="chips" style={{ marginTop: 12 }}>
        {GRUPOS.map(([g]) => <button key={g} className="chip" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g}</button>)}
      </div>
      <div className="inv" style={{ marginTop: 12 }}>
        <button className="invp" onClick={() => setNuevo(true)} style={{ alignItems: 'center', justifyContent: 'center', color: 'var(--mute)' }}><Icono n="mas" size={28} /><b>Añadir producto</b></button>
        {lista.map((p) => (
          <button key={p.id} className={'invp' + (p.agotado ? ' agotado' : '')} onClick={() => setSel(p)}>
            <DibujoProducto p={p} />
            <span className="small">{p.marca}</span>
            <b>{p.nombre}</b>
            <span className={'tag ' + VALORACION[p.valoracion].cls} style={{ alignSelf: 'flex-start' }}>{p.agotado ? 'Agotado' : VALORACION[p.valoracion].txt}</span>
          </button>
        ))}
      </div>

      <section>
        <h2>Compras recomendadas</h2>
        {compras.map((c, i) => (
          <label key={c.txt} className="check" style={{ display: 'flex' }}>
            <input type="checkbox" checked={c.hecho} onChange={(e) => setCompras((l) => l.map((x, j) => (j === i ? { ...x, hecho: e.target.checked } : x)))} />
            <span style={c.hecho ? { textDecoration: 'line-through', color: 'var(--mute)' } : undefined}>{c.txt}</span>
          </label>
        ))}
        <p className="small">El polvo translúcido ya no hace falta: tu Huda Easy Bake hace ese papel.</p>
      </section>

      <Hoja abierta={!!sel || nuevo} onCerrar={() => { setSel(null); setNuevo(false); }} titulo={nuevo ? 'Nuevo producto' : sel?.nombre ?? ''}>
        <FormProducto p={sel} onGuardar={guardar} onBorrar={sel ? () => { borrar(sel.id); setSel(null); toast('Producto eliminado'); } : undefined} />
      </Hoja>
    </>
  );
}

const TIPOS_PROD = ['hidratante', 'contorno-ojos', 'precorrector', 'corrector', 'base', 'polvos', 'bronceador-crema', 'bronceador-polvo', 'polvo-bronce', 'colorete', 'colorete-barra', 'iluminador', 'iluminador-crema', 'prebase-ojos', 'paleta-sombras', 'sombra-barra', 'lapiz-ojos', 'mascara', 'perfilador', 'gloss', 'fijador', 'brocha'];

function FormProducto({ p, onGuardar, onBorrar }: { p: Producto | null; onGuardar: (p: Producto) => void; onBorrar?: () => void }) {
  const [f, setF] = useState<Producto>(p ?? { id: id(), marca: '', nombre: '', tipo: 'gloss', uso: '', valoracion: 'si', hex: '#B46A78' });
  const set = <K extends keyof Producto>(k: K, v: Producto[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <div className="stack">
      {p && <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><DibujoProducto p={f} /><div><span className="small">{f.marca}</span><p style={{ margin: 0 }}>{f.uso}</p>{f.nota && <p className="small">{f.nota}</p>}</div></div>}
      <div className="grid2">
        <label className="field"><span>Marca</span><input className="input" value={f.marca} onChange={(e) => set('marca', e.target.value)} /></label>
        <label className="field"><span>Tipo</span><select className="input" value={f.tipo} onChange={(e) => set('tipo', e.target.value)}>{TIPOS_PROD.map((t) => <option key={t} value={t}>{t.replace(/-/g, ' ')}</option>)}</select></label>
      </div>
      <label className="field"><span>Nombre y tono</span><input className="input" value={f.nombre} onChange={(e) => set('nombre', e.target.value)} /></label>
      <label className="field"><span>Uso</span><input className="input" value={f.uso} onChange={(e) => set('uso', e.target.value)} /></label>
      <div className="row">
        <input type="color" className="input" value={f.hex || '#cccccc'} onChange={(e) => set('hex', e.target.value)} aria-label="Color del producto" />
        <select className="input" style={{ flex: 1 }} value={f.valoracion} onChange={(e) => set('valoracion', e.target.value as Producto['valoracion'])}>
          {Object.entries(VALORACION).map(([k, v]) => <option key={k} value={k}>{v.txt}</option>)}
        </select>
      </div>
      <label className="check"><input type="checkbox" checked={!!f.agotado} onChange={(e) => set('agotado', e.target.checked)} /> Se me ha acabado</label>
      <div className="row">
        <button className="btn wine" disabled={!f.nombre.trim()} onClick={() => onGuardar(f)}>Guardar</button>
        {onBorrar && <button className="btn ghost" onClick={onBorrar}><Icono n="basura" size={18} /> Eliminar</button>}
      </div>
    </div>
  );
}

function Mascara() {
  const [r, setR] = useGuardado<Record<string, string>>('mascara-quiz', {});
  const P: [string, string, [string, string][]][] = [
    ['q1', '¿Cuándo te pasa?', [['pronto', 'A las 2–3 horas'], ['tarde', 'Al final del día']]],
    ['q2', '¿Te pones máscara abajo?', [['si', 'Sí'], ['no', 'No']]],
    ['q3', '¿Tu párpado o tu ojera brillan (son grasos)?', [['si', 'Sí, brillan'], ['no', 'No']]],
  ];
  const listo = P.every(([k]) => r[k]);
  const diag: string[] = [];
  if (listo) {
    if (r.q2 === 'si') diag.push('Deja la máscara en las pestañas inferiores durante una semana. Rozan la ojera y es lo que más mancha. El kohl burdeos ya define esa zona.');
    if (r.q3 === 'si') diag.push('Tu zona es grasa: prebase también bajo las pestañas inferiores, Easy Bake presionado y retoques con papel matificante, no con más polvo. Para ti, una máscara tubing es la solución definitiva.');
    if (r.q1 === 'pronto') diag.push('Si se corre tan pronto, casi seguro es el corrector sin sellar o demasiado contorno de ojos. Sella justo después del corrector y pon muy poca crema en la ojera.');
    else diag.push('Si se corre al final del día, es la grasa natural acumulada. Sellar con polvo y All Nighter debería bastar; si no, pon una capa waterproof solo en las puntas.');
    diag.push(r.q3 === 'si' || r.q1 === 'pronto' ? '¿Comprar otra máscara? Sí: una tubing o una waterproof te ahorrarán el problema.' : '¿Comprar otra máscara? Todavía no. Prueba primero los trucos durante una semana.');
  }
  return (
    <>
      <section>
        <h2>Por qué se te corre a la ojera</h2>
        <p>Casi nunca es solo culpa de la máscara. Suele fallar lo que hay debajo: corrector sin sellar, demasiado contorno de ojos, piel grasa o máscara en las pestañas de abajo.</p>
        <div className="stack" style={{ marginTop: 12 }}>
          {P.map(([k, t, ops]) => (
            <div key={k}><b>{t}</b><div className="row" style={{ marginTop: 6 }}>{ops.map(([v, l]) => <button key={v} className="chip" aria-pressed={r[k] === v} onClick={() => setR((x) => ({ ...x, [k]: v }))}>{l}</button>)}</div></div>
          ))}
        </div>
      </section>
      <section className="card">
        <h3>Tu diagnóstico</h3>
        {listo ? diag.map((d) => <p key={d}>{d}</p>) : <p className="small">Responde a las tres preguntas.</p>}
      </section>
      <section>
        <h2>Si al final compras otra</h2>
        <div className="stack">
          <div className="card"><span className="tag ok">La que más lo soluciona</span><h3 style={{ marginTop: 6 }}>Máscara tubing</h3><p>Forma tubitos alrededor de cada pestaña: no se emborrona con grasa ni lágrimas y se quita con agua templada. Ejemplo conocido: Clinique Lash Power.</p></div>
          <div className="card"><span className="tag info">Alternativa económica</span><h3 style={{ marginTop: 6 }}>Máscara waterproof</h3><p>Cualquier waterproof aguanta mucho más que una normal. Necesitarás desmaquillante bifásico.</p></div>
        </div>
        <p className="tip" style={{ marginTop: 12 }}>Truco con tu Bad Gal Bounce: úsala de base y pon la waterproof o tubing solo en las puntas. Volumen y aguante.</p>
        <div style={{ maxWidth: 160, marginTop: 12 }}><Cara zonas={[['lashes', C.brow, 0.95], ['under', C.white, 0.8]]} /></div>
      </section>
    </>
  );
}
