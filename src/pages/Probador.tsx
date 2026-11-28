import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { paleta } from '../data';
import { veredicto, hexToRgb, hexValido, sombrear } from '../lib/color';
import { cargarImagen, leerArchivo, reducirFoto } from '../lib/img';
import { useGuardado } from '../lib/db';
import { Cabecera, Hoja, SubirFoto, Veredicto, toast } from '../components/comun';
import { Icono } from '../components/Iconos';
import type { Escote, Manga, Metal, Tejido } from '../three/avatar';

const Avatar3D = lazy(() => import('../components/Avatar3D'));

type Datos = { foto: string; mascara: string } | null;
const LABIOS: [string, string | null][] = [['Natural', null], ['Baya', '#8E2E4A'], ['Rosa malva', '#c07a8a'], ['Vino', '#6A1B2E']];
const MAX = 800;

async function aImageData(src: string, w: number, h: number) {
  const img = await cargarImagen(src);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d')!; x.drawImage(img, 0, 0, w, h);
  return x.getImageData(0, 0, w, h);
}

function pintar(cv: HTMLCanvasElement, P: ImageData, M: ImageData, hex: string) {
  cv.width = P.width; cv.height = P.height;
  const ctx = cv.getContext('2d')!;
  const out = ctx.createImageData(P.width, P.height);
  const o = out.data, p = P.data, m = M.data;
  const [tr, tg, tb] = hexToRgb(hex);
  for (let i = 0; i < o.length; i += 4) {
    const a = m[i + 1] / 255;
    if (a < 0.01) { o[i] = p[i]; o[i + 1] = p[i + 1]; o[i + 2] = p[i + 2]; o[i + 3] = 255; continue; }
    const s = (m[i] / 255) * 1.25;
    o[i] = p[i] * (1 - a) + Math.min(255, tr * s) * a;
    o[i + 1] = p[i + 1] * (1 - a) + Math.min(255, tg * s) * a;
    o[i + 2] = p[i + 2] * (1 - a) + Math.min(255, tb * s) * a;
    o[i + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
}

function Opciones<T extends string>({ etiqueta, valor, opciones, onChange }: { etiqueta: string; valor: T; opciones: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="opcion">
      <span>{etiqueta}</span>
      <div className="seg full">{opciones.map(([k, t]) => <button key={k} aria-pressed={valor === k} onClick={() => onChange(k)}>{t}</button>)}</div>
    </div>
  );
}

export default function Probador() {
  const q = new URLSearchParams(location.hash.split('?')[1]).get('c');
  const [hex, setHex] = useState(q && hexValido('#' + q) ? '#' + q.toUpperCase() : '#6D1A36');
  const [pin, setPin] = useState<string | null>(null);
  const [vista, setVista] = useGuardado<'3d' | 'foto'>('probador-vista', '3d');
  const [escote, setEscote] = useState<Escote>('V');
  const [manga, setManga] = useState<Manga>('larga');
  const [tejido, setTejido] = useState<Tejido>('saten');
  const [metal, setMetal] = useState<Metal>('plata');
  const [labio, setLabio] = useState<string | null>(null);
  const [datos, setDatos, listo] = useGuardado<Datos>('probador', null);
  const [img, setImg] = useState<{ P: ImageData; M: ImageData } | null>(null);
  const [config, setConfig] = useState(false);
  const cvA = useRef<HTMLCanvasElement>(null), cvB = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!datos) { setImg(null); return; }
    let vivo = true;
    (async () => {
      const i = await cargarImagen(datos.foto);
      const k = Math.min(1, MAX / Math.max(i.naturalWidth, i.naturalHeight));
      const w = Math.round(i.naturalWidth * k), h = Math.round(i.naturalHeight * k);
      const [P, M] = await Promise.all([aImageData(datos.foto, w, h), aImageData(datos.mascara, w, h)]);
      if (vivo) setImg({ P, M });
    })();
    return () => { vivo = false; };
  }, [datos]);

  useEffect(() => { if (vista === 'foto' && img && cvA.current) pintar(cvA.current, img.P, img.M, hex); }, [img, hex, vista]);
  useEffect(() => { if (vista === 'foto' && img && pin && cvB.current) pintar(cvB.current, img.P, img.M, pin); }, [img, pin, vista]);

  const v = useMemo(() => veredicto(hex, paleta.colores, { cercaCara: true }), [hex]);
  const nombre = (h: string) => paleta.colores.find((c) => c.hex.toLowerCase() === h.toLowerCase())?.nombre ?? 'Tu color';
  const buenos = paleta.colores.filter((c) => c.categoria !== 'evitar');
  const malos = paleta.colores.filter((c) => c.categoria === 'evitar');
  const alternar = () => { if (pin) { const a = hex; setHex(pin); setPin(a); navigator.vibrate?.(8); } };
  const fondo = `radial-gradient(120% 80% at 50% 30%, color-mix(in srgb, ${hex} 30%, #f6f1ee), color-mix(in srgb, ${hex} 12%, var(--bg)) 70%)`;

  return (
    <div>
      <Cabecera titulo="Probador" lede="Pruébate cualquier color sobre ti. Gira la figura con el dedo y fíjate en cómo cambia la luz de tu cara." />

      <section className="escenario" style={{ background: fondo }}>
        <div className="escenario-top">
          <div className="seg mini" role="group" aria-label="Vista">
            <button aria-pressed={vista === '3d'} onClick={() => setVista('3d')}>3D</button>
            <button aria-pressed={vista === 'foto'} onClick={() => setVista('foto')}>Mi foto</button>
          </div>
          <span className="sp" />
          {pin
            ? <button className="chip vidrio" onClick={alternar} aria-label="Alternar entre los dos colores"><i className="dot" style={{ background: pin }} /> A / B</button>
            : <button className="chip vidrio" onClick={() => { setPin(hex); toast('Color fijado: elige otro y alterna A / B'); }}>Fijar</button>}
          {pin && <button className="chip vidrio" onClick={() => setPin(null)} aria-label="Quitar comparación"><Icono n="cerrar" size={16} /></button>}
        </div>

        {vista === '3d' && (
          <Suspense fallback={<div className="avatar-lienzo cargando3d"><span className="cargando"><i /><i /><i /></span></div>}>
            <Avatar3D className="avatar-lienzo" estado={{ prenda: hex, escote, manga, tejido, metal, labio, encuadre: 'busto', girar: true }} />
          </Suspense>
        )}
        {vista === 'foto' && (
          <div className={'fotos' + (pin && img ? ' dos' : '')}>
            {img ? <>
              <canvas ref={cvA} aria-label="Tu foto con la prenda en el color elegido" />
              {pin && <canvas ref={cvB} aria-label="Tu foto con el color fijado" />}
            </> : listo && <button className="aviso" style={{ border: 0, margin: 16, cursor: 'pointer', textAlign: 'left' }} onClick={() => setConfig(true)}><b>Añade tu foto</b> para ver los colores en ti. Se guarda solo en este móvil.</button>}
          </div>
        )}

        <div className="escenario-pie">
          <span className="nombre-color">{nombre(hex)}</span>
          <span className="small" style={{ color: 'inherit', opacity: .7 }}>{hex.toUpperCase()}{pin ? ` · comparando con ${nombre(pin)}` : ''}</span>
        </div>
      </section>

      <div className="carril" role="listbox" aria-label="Colores para probar">
        {buenos.map((c) => <button key={c.hex} role="option" aria-selected={c.hex === hex} className="tela" style={{ ['--c' as string]: c.hex, ['--c2' as string]: sombrear(c.hex, 0.7) }} onClick={() => setHex(c.hex)} title={c.nombre}><span>{c.nombre}</span></button>)}
        <span className="carril-sep">Mejor lejos</span>
        {malos.map((c) => <button key={c.hex} role="option" aria-selected={c.hex === hex} className="tela mal" style={{ ['--c' as string]: c.hex, ['--c2' as string]: sombrear(c.hex, 0.7) }} onClick={() => setHex(c.hex)} title={c.nombre}><span>{c.nombre}</span></button>)}
        <label className="tela libre" title="Cualquier color"><input type="color" value={hex} onChange={(e) => setHex(e.target.value.toUpperCase())} aria-label="Elegir cualquier color" /><span>Otro</span></label>
      </div>

      <section><Veredicto hex={hex} v={v} /></section>

      {vista === '3d' ? (
        <section className="ajustes">
          <Opciones etiqueta="Escote" valor={escote} onChange={setEscote} opciones={[['V', 'En V'], ['R', 'Redondo'], ['B', 'Barco']]} />
          <Opciones etiqueta="Manga" valor={manga} onChange={setManga} opciones={[['larga', 'Larga'], ['sin', 'Sin manga']]} />
          <Opciones etiqueta="Tejido" valor={tejido} onChange={setTejido} opciones={[['mate', 'Mate'], ['saten', 'Satén'], ['terciopelo', 'Terciopelo']]} />
          <Opciones etiqueta="Metal" valor={metal} onChange={setMetal} opciones={[['plata', 'Plata'], ['oro', 'Oro']]} />
          <div className="opcion"><span>Labios</span>
            <div className="row">{LABIOS.map(([t, h]) => <button key={t} className="chip" aria-pressed={labio === h} onClick={() => setLabio(h)}><i className="dot" style={{ background: h ?? '#C27A76' }} />{t}</button>)}</div>
          </div>
          <p className="tip">Es una figura estilizada con tus colores (piel, pelo, ojos y cejas). Para la prueba más fiel, usa «Mi foto»: un color te favorece si la piel se ve uniforme y los ojos más claros.</p>
        </section>
      ) : (
        <section className="row">
          <button className="btn ghost sm" onClick={() => setConfig(true)}>{datos ? 'Cambiar foto' : 'Añadir foto'}</button>
        </section>
      )}

      <Hoja abierta={config} onCerrar={() => setConfig(false)} titulo="Tu foto del probador">
        <ConfigFoto onListo={(d) => { setDatos(d); setConfig(false); toast('Foto guardada en este móvil'); }} onBorrar={datos ? () => { setDatos(null); setConfig(false); } : undefined} />
      </Hoja>
    </div>
  );
}

function ConfigFoto({ onListo, onBorrar }: { onListo: (d: Datos) => void; onBorrar?: () => void }) {
  const [foto, setFoto] = useState<string | null>(null);
  const [pintando, setPintando] = useState(false);
  return (
    <div className="stack">
      {!foto && (
        <>
          <p className="small">Una foto de frente, con una prenda lisa y clara (mejor blanca) y luz de día. Nunca sale de tu móvil.</p>
          <SubirFoto onFoto={async (f) => setFoto(await reducirFoto(f, MAX, 0.9))} texto="Elegir foto" />
          {onBorrar && <button className="btn ghost sm" onClick={onBorrar}>Borrar la foto actual</button>}
        </>
      )}
      {foto && !pintando && (
        <>
          <img src={foto} alt="Tu foto" style={{ borderRadius: 12, maxHeight: 280, margin: '0 auto' }} />
          <p>Ahora marca la prenda que se va a teñir:</p>
          <button className="btn" onClick={() => setPintando(true)}><Icono n="pincel" size={18} /> Pintar la prenda con el dedo</button>
          <label className="btn ghost">
            Ya tengo una máscara (PNG)
            <input type="file" accept="image/png" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) onListo({ foto, mascara: await leerArchivo(f) }); }} />
          </label>
          <p className="small">En tu ordenador, la carpeta <code>privado/</code> del proyecto tiene la foto y la máscara del prototipo (foto.jpg y mascara.png), listas para importar.</p>
        </>
      )}
      {foto && pintando && <PintarMascara foto={foto} onGuardar={(m) => onListo({ foto, mascara: m })} />}
    </div>
  );
}

function PintarMascara({ foto, onGuardar }: { foto: string; onGuardar: (mascara: string) => void }) {
  const base = useRef<HTMLCanvasElement>(null), capa = useRef<HTMLCanvasElement>(null);
  const [grosor, setGrosor] = useState(36);
  const [borrar, setBorrar] = useState(false);
  const ultimo = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    cargarImagen(foto).then((i) => {
      for (const c of [base.current!, capa.current!]) { c.width = i.naturalWidth; c.height = i.naturalHeight; }
      base.current!.getContext('2d')!.drawImage(i, 0, 0);
    });
  }, [foto]);

  const trazo = (e: React.PointerEvent) => {
    const c = capa.current!, b = c.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * c.width, y = ((e.clientY - b.top) / b.height) * c.height;
    const ctx = c.getContext('2d')!;
    const g = grosor * (c.width / b.width);
    ctx.globalCompositeOperation = borrar ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = '#e0306a'; ctx.lineWidth = g; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    const u = ultimo.current ?? { x, y };
    ctx.moveTo(u.x, u.y); ctx.lineTo(x, y); ctx.stroke();
    ultimo.current = { x, y };
  };

  const guardar = () => {
    const P = base.current!, L = capa.current!, w = P.width, h = P.height;
    // Bordes suaves
    const s = document.createElement('canvas'); s.width = w; s.height = h;
    const sx = s.getContext('2d')!; sx.filter = `blur(${Math.max(1, Math.round(w / 300))}px)`; sx.drawImage(L, 0, 0);
    const a = sx.getImageData(0, 0, w, h).data, p = P.getContext('2d')!.getImageData(0, 0, w, h).data;
    const lums: number[] = [];
    for (let i = 0; i < a.length; i += 16) if (a[i + 3] > 128) lums.push(0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]);
    if (!lums.length) { toast('Pinta primero la prenda'); return; }
    lums.sort((x, y) => x - y);
    const p90 = Math.max(40, lums[Math.floor(lums.length * 0.9)]);
    const m = sx.createImageData(w, h), d = m.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      d[i] = Math.min(255, (lum / p90) * 204); d[i + 1] = a[i + 3]; d[i + 2] = 0; d[i + 3] = 255;
    }
    sx.filter = 'none'; sx.putImageData(m, 0, 0);
    onGuardar(s.toDataURL('image/png'));
  };

  return (
    <div className="stack">
      <p className="small">Pinta encima de la prenda (no de la piel ni del pelo). Usa la goma para corregir los bordes.</p>
      <div className="pintar" onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); ultimo.current = null; trazo(e); }} onPointerMove={(e) => e.buttons && trazo(e)} onPointerUp={() => (ultimo.current = null)}>
        <canvas ref={base} />
        <canvas ref={capa} className="capa" />
      </div>
      <div className="row">
        <div className="seg"><button aria-pressed={!borrar} onClick={() => setBorrar(false)}>Pincel</button><button aria-pressed={borrar} onClick={() => setBorrar(true)}>Goma</button></div>
        <input type="range" min={8} max={80} value={grosor} onChange={(e) => setGrosor(+e.target.value)} aria-label="Grosor del pincel" style={{ flex: 1 }} />
      </div>
      <button className="btn wine" onClick={guardar}>Guardar</button>
    </div>
  );
}
