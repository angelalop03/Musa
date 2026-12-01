import { useMemo, useState } from 'react';
import { TIPOS_PRENDA, joyas, paleta, cercaDeLaCara, nombreTipo, type Prenda } from '../data';
import { veredicto, hexValido, NIVEL_A_VEREDICTO, esClaro } from '../lib/color';
import { siluetaSVG } from '../components/Siluetas';
import { reducirFoto } from '../lib/img';
import { id } from '../lib/db';
import { useArmario } from '../lib/stores';
import { FotoColor } from '../components/FotoColor';
import { Cabecera, Hoja, SubirFoto, Veredicto, toast } from '../components/comun';
import { Icono } from '../components/Iconos';

const VER: Record<Prenda['veredicto'], string> = { ok: 'Te favorece', limite: 'Al límite', evitar: 'Lejos de la cara' };
const ESTADOS: [Prenda['estado'], string][] = [['tengo', 'La tengo'], ['pedido', 'Pedida'], ['deseo', 'La quiero']];

export default function Armario() {
  const [armario, setArmario, borrar] = useArmario();
  const [tipo, setTipo] = useState<string>('todo');
  const [estado, setEstado] = useState<string>('todo');
  const [sel, setSel] = useState<Prenda | null>(null);
  const [nueva, setNueva] = useState(false);
  const lista = armario.filter((p) => (tipo === 'todo' || p.tipo === tipo) && (estado === 'todo' || p.estado === estado));
  const tiposUsados = TIPOS_PRENDA.filter((t) => armario.some((p) => p.tipo === t.id));

  const guardar = (p: Prenda) => {
    setArmario((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [p, ...l]));
    setSel(null); setNueva(false); toast('Guardado');
  };

  return (
    <div>
      <Cabecera kicker="Tu lookbook" titulo="Tu armario" lede="Tus prendas con su semáforo de color." />
      <div className="resumen" aria-label="Resumen del semáforo">
        <span><b style={{ color: 'var(--ink)' }}>{armario.filter((p) => p.estado === 'tengo').length}</b> prendas</span>
        <span><i className="sema ok" />{armario.filter((p) => p.veredicto === 'ok').length} te favorecen</span>
        <span><i className="sema limite" />{armario.filter((p) => p.veredicto === 'limite').length} al límite</span>
        <span><i className="sema evitar" />{armario.filter((p) => p.veredicto === 'evitar').length} lejos de la cara</span>
      </div>
      <div className="chips" style={{ marginTop: 14 }}>
        <button className="chip" aria-pressed={tipo === 'todo'} onClick={() => setTipo('todo')}>Todo</button>
        {tiposUsados.map((t) => <button key={t.id} className="chip" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>{t.nombre}</button>)}
      </div>
      <div className="chips" style={{ marginTop: 6 }}>
        <button className="chip" aria-pressed={estado === 'todo'} onClick={() => setEstado('todo')}>Todas</button>
        {ESTADOS.map(([k, t]) => <button key={k} className="chip" aria-pressed={estado === k} onClick={() => setEstado(k)}>{t}</button>)}
      </div>

      <section className="prendas" style={{ marginTop: 14 }}>
        <button className="prenda" onClick={() => setNueva(true)} style={{ alignItems: 'center', justifyContent: 'center', minHeight: 200, color: 'var(--mute)' }}>
          <Icono n="mas" size={30} /><b style={{ marginTop: 6 }}>Añadir prenda</b>
        </button>
        {lista.map((p) => (
          <button key={p.id} className="prenda" onClick={() => setSel(p)}>
            <div className="foto" style={{ ['--tinte' as string]: p.hex ? `color-mix(in srgb, ${p.hex} ${esClaro(p.hex) ? 30 : 14}%, var(--paper))` : undefined }}>
              {p.foto ? <img src={p.foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: siluetaSVG(p.tipo, p.hex, p.id) }} />}
              <span className={'sema ' + p.veredicto} title={VER[p.veredicto]} />
            </div>
            <div className="txt"><b>{p.nombre}</b><span className="small">{nombreTipo(p.tipo)}{p.estado !== 'tengo' ? ' · ' + ESTADOS.find((e) => e[0] === p.estado)![1] : ''}</span></div>
          </button>
        ))}
      </section>

      <section>
        <h2>Joyas</h2>
        <div className="stack">
          {joyas.map((j) => (
            <div key={j.nombre} className="row"><i className="dot" style={{ background: j.metal.startsWith('oro') ? '#e0bf5a' : '#c9ccd3' }} /><span style={{ flex: 1 }}>{j.nombre}</span><span className="tag ok">Pulido</span></div>
          ))}
        </div>
        <p className="tip" style={{ marginTop: 10 }}>Oro y plata te funcionan siempre que sean brillantes. Con el salvia, plata; con burdeos y chocolate, oro.</p>
      </section>

      <Hoja abierta={!!sel || nueva} onCerrar={() => { setSel(null); setNueva(false); }} titulo={nueva ? 'Nueva prenda' : 'Prenda'}>
        <FormPrenda p={sel} onGuardar={guardar} onBorrar={sel ? () => { borrar(sel.id); setSel(null); toast('Prenda eliminada'); } : undefined} />
      </Hoja>
    </div>
  );
}

function FormPrenda({ p, onGuardar, onBorrar }: { p: Prenda | null; onGuardar: (p: Prenda) => void; onBorrar?: () => void }) {
  const [f, setF] = useState<Prenda>(p ?? { id: id(), nombre: '', tipo: 'top', hex: null, veredicto: 'limite', estado: 'tengo' });
  const [detectar, setDetectar] = useState(false);
  const set = <K extends keyof Prenda>(k: K, v: Prenda[K]) => setF((x) => ({ ...x, [k]: v }));
  const cerca = cercaDeLaCara(f.tipo);
  const v = useMemo(() => (f.hex && hexValido(f.hex) ? veredicto(f.hex, paleta.colores, { cercaCara: cerca }) : null), [f.hex, cerca]);

  const guardar = () => onGuardar({ ...f, veredicto: v && (!p || p.hex !== f.hex || p.tipo !== f.tipo) ? NIVEL_A_VEREDICTO[v.nivel] : f.veredicto });

  return (
    <div className="stack">
      {f.foto
        ? <>{detectar ? <FotoColor foto={f.foto} onColor={(h) => set('hex', h)} /> : <img src={f.foto} alt="" style={{ borderRadius: 12, maxHeight: 260, margin: '0 auto' }} />}
          <div className="row">
            <button className="btn ghost sm" onClick={() => setDetectar((d) => !d)}>{detectar ? 'Listo' : 'Detectar color tocando la foto'}</button>
            <button className="btn ghost sm" onClick={() => set('foto', undefined)}>Quitar foto</button>
          </div></>
        : <SubirFoto onFoto={async (file) => { set('foto', await reducirFoto(file, 600, 0.78)); setDetectar(true); }} texto="Foto de la prenda" sub="Detecto el color automáticamente" />}
      <label className="field"><span>Nombre</span><input className="input" value={f.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Ej.: Camisa satinada vino" /></label>
      <div className="grid2">
        <label className="field"><span>Tipo</span><select className="input" value={f.tipo} onChange={(e) => set('tipo', e.target.value as Prenda['tipo'])}>{TIPOS_PRENDA.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}</select></label>
        <label className="field"><span>Estado</span><select className="input" value={f.estado} onChange={(e) => set('estado', e.target.value as Prenda['estado'])}>{ESTADOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      </div>
      <div className="field"><span>Color</span>
        <div className="row">
          <input type="color" className="input" value={f.hex ?? '#7E8B6A'} onChange={(e) => set('hex', e.target.value.toUpperCase())} aria-label="Color de la prenda" />
          <span className="small">{f.hex ?? 'Sin confirmar'}</span>
        </div>
      </div>
      {v && f.hex && <Veredicto hex={f.hex} v={v} />}
      <label className="field"><span>Notas</span><textarea className="input" value={f.notas ?? ''} onChange={(e) => set('notas', e.target.value)} placeholder="Con qué te gusta, cómo te sentiste…" /></label>
      <div className="row">
        <button className="btn wine" disabled={!f.nombre.trim()} onClick={guardar}>Guardar</button>
        {onBorrar && <button className="btn ghost" onClick={onBorrar}><Icono n="basura" size={18} /> Eliminar</button>}
      </div>
    </div>
  );
}
