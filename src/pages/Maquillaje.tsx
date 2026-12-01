import { useEffect, useMemo, useRef, useState } from 'react';
import { RUTINAS, C, type Zona } from '../data/rutinas';
import { VALORACION, comprasIniciales, type Producto } from '../data';
import { useGuardado, id } from '../lib/db';
import { useProductos } from '../lib/stores';
import { DibujoProducto } from '../components/Dibujos';
import type { Producto as Prod } from '../data';
import { Cabecera, Hoja, toast } from '../components/comun';
import { Icono } from '../components/Iconos';
import Retrato, { type Capa, type Llamada } from '../components/Retrato';
type Vista = 'maquillate' | 'tocador';

export default function Maquillaje() {
  const [vista, setVista] = useGuardado<Vista>('maq-vista3', 'maquillate');
  return (
    <div>
      <Cabecera kicker="Belleza" titulo="Tu maquillaje" lede="Tu avatar se maquilla contigo, paso a paso: la zona de cada paso late en tu cara para que sepas exactamente dónde va. En el tocador te pruebas tus productos." />
      <div className="seg full" style={{ marginTop: 14 }}>
        <button aria-pressed={vista === 'maquillate'} onClick={() => setVista('maquillate')}>Maquíllate</button>
        <button aria-pressed={vista === 'tocador'} onClick={() => setVista('tocador')}>Tocador</button>
      </div>
      {vista === 'maquillate' && <Maquillate />}
      {vista === 'tocador' && <Tocador />}
    </div>
  );
}

// Zonas que se señalan en la vista global, por orden de importancia, con su nombre corto
const ZONA_NOMBRE: Partial<Record<Zona, string>> = {
  lips: 'Labios', cheeks: 'Colorete', hollows: 'Bronceador', high: 'Iluminador', crease: 'Sombra', lids: 'Párpado', outerV: 'Esquina',
  lashes: 'Máscara', upperLine: 'Línea', lower: 'Kohl', brows: 'Cejas', under: 'Corrector', inner: 'Lagrimal', nose: 'Nariz', temples: 'Sienes', jaw: 'Mandíbula',
};

const EscenarioCara = ({ capas, labio, resalte, llamadas, children }: { capas: Capa[]; labio?: string | null; resalte?: Zona[]; llamadas?: Llamada[]; children?: React.ReactNode }) => (
  <section className="escenario cara">
    {/* Tu avatar en primer plano: cada capa se pinta en su zona exacta y la del paso actual late */}
    <div className="retrato-lienzo"><Retrato encuadre="cara" prenda="redondo" colorPrenda="#1C1A1E" maquillaje={capas} labio={labio ?? null} resalte={resalte ?? []} llamadas={llamadas} titulo="Tu avatar maquillado" /></div>
    {children}
  </section>
);

// Lo que se pinta en la cara: sin hidratante, polvos ni spray (no se ven)
const visible = (z: [Zona, string, number?]) => z[0] !== 'spray' && z[1].toLowerCase() !== '#ffffff';

function useCuentaAtras() {
  const [fin, setFin] = useState<number | null>(null);
  const [total, setTotal] = useState(1);
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => {
    if (!fin) return;
    const t = setInterval(() => {
      const n = Date.now(); setAhora(n);
      if (n >= fin) { setFin(null); navigator.vibrate?.([200, 100, 200]); toast('¡Tiempo! Pasa al siguiente paso'); }
    }, 250);
    return () => clearInterval(t);
  }, [fin]);
  const restante = fin ? Math.max(0, (fin - ahora) / 1000) : 0;
  return { activo: !!fin, restante, fraccion: fin ? restante / total : 0, iniciar: (min: number) => { setTotal(min * 60); setAhora(Date.now()); setFin(Date.now() + min * 60000); }, parar: () => setFin(null) };
}

function Maquillate() {
  const [rid, setRid] = useGuardado('maq-rutina', RUTINAS[1].id);
  const r = RUTINAS.find((x) => x.id === rid) ?? RUTINAS[0];
  const [hechos, setHechos] = useGuardado<number[]>('rutina:' + r.id, []);
  const [paso, setPaso] = useState(0);
  const [antes, setAntes] = useState(false);
  const [productos] = useProductos();
  const reloj = useCuentaAtras();
  const toque = useRef<number | null>(null);
  const i = Math.min(paso, r.pasos.length - 1);
  const p = r.pasos[i];
  const total = r.pasos.reduce((s, x) => s + x.min, 0);

  useEffect(() => { setPaso(Math.min(r.pasos.length - 1, hechos.length)); }, [r.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const capas = useMemo<Capa[]>(() => antes ? [] : r.pasos.flatMap((s, k) => (hechos.includes(k) || k === i ? s.z.filter(visible) : [])), [antes, r, hechos, i]);
  const ir = (k: number) => { reloj.parar(); setPaso(Math.max(0, Math.min(r.pasos.length - 1, k))); };
  const hecho = () => {
    navigator.vibrate?.(12);
    setHechos((h) => (h.includes(i) ? h : [...h, i]));
    if (i < r.pasos.length - 1) ir(i + 1); else toast('¡Lista! Estás espectacular');
  };
  const prod = (pid: string) => productos.find((x) => x.id === pid);
  const [modo, setModo] = useState<'global' | 'paso'>('global');
  const lookCompleto = useMemo<Capa[]>(() => r.pasos.flatMap((s) => s.z.filter(visible)), [r]);
  // Etiquetas del look completo: cada zona con el producto de su último paso (el que queda a la vista)
  const llamadas = useMemo<Llamada[]>(() => {
    const porZona = new Map<Zona, string>();
    r.pasos.forEach((s) => s.z.filter(visible).forEach(([z]) => {
      const p = s.p.map((pid) => (pid.startsWith('~') ? pid.slice(1) : prod(pid)?.nombre)).find(Boolean);
      if (ZONA_NOMBRE[z] && p) porZona.set(z, p);
    }));
    return (Object.keys(ZONA_NOMBRE) as Zona[]).filter((z) => porZona.has(z)).slice(0, 6).map((z) => ({ zona: z, titulo: ZONA_NOMBRE[z]!, sub: porZona.get(z) }));
  }, [r, productos]); // eslint-disable-line react-hooks/exhaustive-deps
  const necesitas = useMemo(() => [...new Set(r.pasos.flatMap((s) => s.p))].map((pid) => (pid.startsWith('~') ? null : prod(pid))).filter(Boolean) as Prod[], [r, productos]); // eslint-disable-line react-hooks/exhaustive-deps
  const empezar = (k: number) => { setModo('paso'); ir(k); scrollTo({ top: 0, behavior: 'smooth' }); };

  const pestañas = (
    <div className="rutinas" role="tablist">
      {RUTINAS.map((x) => <button key={x.id} role="tab" aria-selected={x.id === r.id} onClick={() => { setRid(x.id); setModo('global'); }}><b>{x.corto}</b><span>{x.pasos.reduce((s, y) => s + y.min, 0)} min</span></button>)}
    </div>
  );

  if (modo === 'global') return (
    <>
      {pestañas}
      <EscenarioCara capas={lookCompleto} llamadas={llamadas}>
        <div className="escenario-top">
          <span className="chip vidrio" style={{ cursor: 'default' }}>El look completo</span>
          <span className="sp" />
          <span className="chip vidrio" style={{ cursor: 'default' }}>{r.pasos.length} pasos · {total}′</span>
        </div>
        <div className="escenario-pie">
          <span className="paso-num">{r.momento}</span>
          <span className="nombre-color" style={{ fontSize: 'clamp(26px, 8vw, 38px)' }}>{r.nombre}</span>
        </div>
      </EscenarioCara>
      <p className="lede" style={{ marginTop: 14 }}>{r.descripcion}</p>
      <button className="btn wine hecho-btn" style={{ width: '100%', marginTop: 14 }} onClick={() => empezar(hechos.length < r.pasos.length ? hechos.length : 0)}>
        {hechos.length && hechos.length < r.pasos.length ? `Seguir por el paso ${hechos.length + 1}` : 'Empezar paso a paso'} <Icono n="flecha" size={18} />
      </button>

      <div className="sec"><div><span className="kicker">Antes de empezar</span><h2>Lo que vas a usar</h2></div><span className="small">{necesitas.length}</span></div>
      <div className="balda">
        {necesitas.map((x) => <figure key={x.id} className={'frasco' + (x.agotado ? ' agotado' : '')}><DibujoProducto p={x} /><figcaption><b>{x.marca !== '—' && x.marca !== '?' ? x.marca : ''}</b>{x.nombre}</figcaption></figure>)}
      </div>

      <div className="sec"><div><span className="kicker">Vista global</span><h2>Todos los pasos</h2></div></div>
      <ol className="linea-pasos">
        {r.pasos.map((s, k) => (
          <li key={k} className={hechos.includes(k) ? 'hecho' : ''}>
            <button onClick={() => empezar(k)}>
              <span className="mini-cara"><Retrato encuadre="detalle" prenda="redondo" maquillaje={s.z.filter(visible)} titulo="" /></span>
              <span className="lp-txt"><span className="kicker">{String(k + 1).padStart(2, '0')} · {s.min}′</span><b>{s.t}</b><span className="small">{s.p.map((pid) => (pid.startsWith('~') ? pid.slice(1) : prod(pid)?.nombre)).filter(Boolean).join(' · ')}</span></span>
              <Icono n="flecha" size={16} />
            </button>
          </li>
        ))}
      </ol>
    </>
  );

  return (
    <>
      {pestañas}
      <div className="row" style={{ justifyContent: 'space-between', marginTop: 10 }}>
        <button className="btn ghost sm" onClick={() => setModo('global')}><Icono n="atras" size={16} /> Vista global</button>
        <span className="small">Paso {i + 1} de {r.pasos.length}</span>
      </div>

      <EscenarioCara capas={capas} resalte={antes ? [] : p.z.map((z) => z[0]).filter((z) => z !== 'spray' && z !== 'face')}>
        <div className="escenario-top">
          <div className="seg mini"><button aria-pressed={antes} onClick={() => setAntes(true)}>Antes</button><button aria-pressed={!antes} onClick={() => setAntes(false)}>Después</button></div>
          <span className="sp" />
          <span className="chip vidrio" style={{ cursor: 'default' }}>{hechos.length}/{r.pasos.length} · {total}′</span>
        </div>
        <div className="escenario-pie">
          <span className="paso-num">{String(i + 1).padStart(2, '0')}</span>
          <span className="nombre-color" style={{ fontSize: 'clamp(24px, 7vw, 34px)' }}>{p.t}</span>
        </div>
      </EscenarioCara>

      <div className="tramos" aria-label="Pasos">
        {r.pasos.map((s, k) => <button key={k} className={(hechos.includes(k) ? 'hecho ' : '') + (k === i ? 'actual' : '')} onClick={() => ir(k)} aria-label={`Paso ${k + 1}: ${s.t}`} />)}
      </div>

      <section className="paso-panel"
        onPointerDown={(e) => { toque.current = e.clientX; }}
        onPointerUp={(e) => { if (toque.current === null) return; const dx = e.clientX - toque.current; toque.current = null; if (Math.abs(dx) > 60) ir(i + (dx < 0 ? 1 : -1)); }}>
        <div className="estante-paso">
          {p.p.map((pid) => {
            if (pid.startsWith('~')) return <figure key={pid} className="frasco"><span className="drw vacio-prod">?</span><figcaption>{pid.slice(1)}</figcaption></figure>;
            const x = prod(pid);
            if (!x) return null;
            return <figure key={pid} className={'frasco' + (x.agotado ? ' agotado' : '')}><DibujoProducto p={x} /><figcaption><b>{x.marca !== '—' && x.marca !== '?' ? x.marca : ''}</b>{x.nombre}</figcaption></figure>;
          })}
        </div>
        <ol className="how grande">{p.h.map((h) => <li key={h}>{h}</li>)}</ol>
        {p.tip && <div className="consejo"><b>Truco</b>{p.tip}</div>}
        {p.no && <div className="evita"><b>Evita</b>{p.no}</div>}

        <div className="mando">
          <button className="iconbtn" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Paso anterior"><Icono n="atras" /></button>
          <button className={'reloj' + (reloj.activo ? ' on' : '')} onClick={() => (reloj.activo ? reloj.parar() : reloj.iniciar(p.min))} aria-label={reloj.activo ? 'Parar temporizador' : `Temporizador de ${p.min} minutos`} style={{ ['--f' as string]: reloj.fraccion }}>
            <span>{reloj.activo ? `${Math.floor(reloj.restante / 60)}:${String(Math.floor(reloj.restante % 60)).padStart(2, '0')}` : `${p.min}′`}</span>
          </button>
          <button className="btn wine hecho-btn" onClick={hecho}>{hechos.includes(i) ? 'Siguiente' : 'Hecho'} <Icono n="flecha" size={18} /></button>
        </div>
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 10 }}>
          <span className="small">Desliza para cambiar de paso · Toca la cara para girarla</span>
          {hechos.length > 0 && <button className="btn ghost sm" onClick={() => { setHechos([]); ir(0); }}>Empezar de nuevo</button>}
        </div>
      </section>
      <p className="tip" style={{ marginTop: 18 }}>Regla de oro: un único punto fuerte. O labio intenso, o ojo intenso.</p>
    </>
  );
}

// ---------- Tocador: pruébate tus productos ----------
const ESTANTES: [string, string[]][] = [
  ['Labios', ['gloss', 'perfilador']],
  ['Mejillas', ['colorete', 'colorete-barra', 'bronceador-crema', 'bronceador-polvo', 'polvo-bronce', 'iluminador', 'iluminador-crema']],
  ['Ojos', ['paleta-sombras', 'sombra-barra', 'lapiz-ojos', 'mascara', 'prebase-ojos']],
  ['Piel', ['hidratante', 'contorno-ojos', 'precorrector', 'corrector', 'base', 'polvos', 'fijador']],
  ['Brochas', ['brocha']],
];

// Qué zona pinta cada tipo de producto al probarlo
function capasDe(p: Producto): { capas: Capa[]; labio?: string } | null {
  const h = p.hex ?? '#b46a78';
  switch (p.tipo) {
    case 'gloss': case 'perfilador': return { capas: [], labio: h };
    case 'colorete': case 'colorete-barra': return { capas: [['cheeks', h, 0.6]] };
    case 'bronceador-crema': case 'bronceador-polvo': case 'polvo-bronce': return { capas: [['hollows', h, 0.6], ['temples', h, 0.45], ['jaw', h, 0.35]] };
    case 'iluminador': case 'iluminador-crema': return { capas: [['high', h, 0.95]] };
    case 'paleta-sombras': return { capas: [['crease', '#8a5a43', 0.6], ['lids', h, 0.55], ['outerV', C.plum, 0.6]] };
    case 'sombra-barra': return { capas: [['inner', h, 0.95], ['lids', h, 0.35]] };
    case 'lapiz-ojos': return { capas: [['lower', h, 0.85], ['upperLine', h, 0.7]] };
    case 'mascara': return { capas: [['lashes', C.brow, 0.95]] };
    case 'base': return { capas: [['face', h, 0.35]] };
    case 'corrector': case 'precorrector': return { capas: [['under', h, 0.75]] };
    default: return null;
  }
}

function Tocador() {
  const [productos, setProductos, borrar] = useProductos();
  const [sel, setSel] = useState<Producto | null>(null);
  const [puestos, setPuestos] = useState<string[]>([]);
  const [editar, setEditar] = useState<Producto | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [compras, setCompras] = useGuardado<{ txt: string; hecho: boolean }[]>('compras-maq', comprasIniciales.map((txt) => ({ txt, hecho: false })));

  const probados = puestos.map((pid) => productos.find((x) => x.id === pid)).filter(Boolean) as Producto[];
  const capas = probados.flatMap((p) => capasDe(p)?.capas ?? []);
  const labio = [...probados].reverse().map((p) => capasDe(p)?.labio).find(Boolean) ?? null;
  const tocar = (p: Producto) => {
    setSel(p);
    if (!capasDe(p)) return;
    navigator.vibrate?.(8);
    setPuestos((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l.filter((x) => { const o = productos.find((y) => y.id === x); return !(o && capasDe(o)?.labio && capasDe(p)?.labio); }), p.id]));
  };
  const guardar = (p: Producto) => {
    setProductos((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [p, ...l]));
    setEditar(null); setNuevo(false); setSel(p);
  };

  return (
    <>
      <EscenarioCara capas={capas} labio={labio}>
        <div className="escenario-top">
          <span className="chip vidrio" style={{ cursor: 'default' }}>{probados.length ? `Llevas ${probados.length}` : 'Toca un producto para probártelo'}</span>
          <span className="sp" />
          {probados.length > 0 && <button className="chip vidrio" onClick={() => setPuestos([])}>Desmaquillar</button>}
        </div>
        {sel && (
          <div className="escenario-pie">
            <span className="small" style={{ color: 'inherit', opacity: .75 }}>{sel.marca}</span>
            <span className="nombre-color" style={{ fontSize: 'clamp(22px, 6.5vw, 30px)' }}>{sel.nombre}</span>
          </div>
        )}
      </EscenarioCara>

      {sel && (
        <section className="ficha-prod">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className={'tag ' + VALORACION[sel.valoracion].cls}>{sel.agotado ? 'Agotado' : VALORACION[sel.valoracion].txt}</span>
            <button className="btn ghost sm" onClick={() => setEditar(sel)}>Editar</button>
          </div>
          <p style={{ margin: '8px 0 0' }}>{sel.uso}</p>
          {sel.nota && <p className="small">{sel.nota}</p>}
          {!capasDe(sel) && <p className="small">Este no se ve en la cara: es de preparación o de fijar.</p>}
        </section>
      )}

      {ESTANTES.map(([nombre, tipos]) => {
        const lista = productos.filter((p) => tipos.includes(p.tipo));
        if (!lista.length) return null;
        return (
          <section key={nombre} className="estante">
            <h3 className="estante-tit"><span className="it">{nombre}</span><span className="small">{lista.length}</span></h3>
            <div className="balda">
              {lista.map((p) => (
                <button key={p.id} className={'frasco' + (puestos.includes(p.id) ? ' puesto' : '') + (sel?.id === p.id ? ' sel' : '') + (p.agotado ? ' agotado' : '')} onClick={() => tocar(p)} aria-pressed={puestos.includes(p.id)}>
                  <DibujoProducto p={p} />
                  <span className="etq">{p.nombre}</span>
                  {p.valoracion === 'revisar' && <i className="aviso-punto" title="Revisar tono" />}
                </button>
              ))}
            </div>
          </section>
        );
      })}
      <div className="row" style={{ marginTop: 16 }}><button className="btn ghost sm" onClick={() => setNuevo(true)}><Icono n="mas" size={16} /> Añadir producto</button></div>

      <section>
        <div className="sec"><div><span className="kicker">Lista de la compra</span><h2>Te falta</h2></div></div>
        <ol className="indice">
          {compras.map((c, k) => (
            <li key={c.txt}><label className="check" style={{ display: 'flex', margin: 0 }}>
              <input type="checkbox" checked={c.hecho} onChange={(e) => setCompras((l) => l.map((x, j) => (j === k ? { ...x, hecho: e.target.checked } : x)))} />
              <span style={c.hecho ? { textDecoration: 'line-through', color: 'var(--mute)' } : undefined}>{c.txt}</span>
            </label></li>
          ))}
        </ol>
      </section>

      <Hoja abierta={!!editar || nuevo} onCerrar={() => { setEditar(null); setNuevo(false); }} titulo={nuevo ? 'Nuevo producto' : editar?.nombre ?? ''}>
        <FormProducto p={editar} onGuardar={guardar} onBorrar={editar ? () => { borrar(editar.id); setEditar(null); setSel(null); toast('Producto eliminado'); } : undefined} />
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
