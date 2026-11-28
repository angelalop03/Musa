import { useEffect, useMemo, useRef, useState } from 'react';
import { paleta } from '../data';
import { veredicto, hexToRgb, hexValido } from '../lib/color';
import { cargarImagen, leerArchivo, reducirFoto } from '../lib/img';
import { useGuardado } from '../lib/db';
import { Muneca, type Escote, type Metal } from '../components/Muneca';
import { Cabecera, Hoja, Muestra, SubirFoto, Veredicto, toast } from '../components/comun';
import { Icono } from '../components/Iconos';

type Datos = { foto: string; mascara: string } | null;
const LABIOS: [string, string][] = [['Natural', '#C27A76'], ['Baya', '#8E2E4A'], ['Rosa malva', '#c07a8a'], ['Vino', '#6A1B2E']];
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

export default function Probador() {
  const q = new URLSearchParams(location.hash.split('?')[1]).get('c');
  const [hex, setHex] = useState(q && hexValido('#' + q) ? '#' + q.toUpperCase() : '#6D1A36');
  const [pin, setPin] = useState<string | null>(null);
  const [escote, setEscote] = useState<Escote>('V');
  const [metal, setMetal] = useState<Metal>('plata');
  const [labio, setLabio] = useState('#C27A76');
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

  useEffect(() => { if (img && cvA.current) pintar(cvA.current, img.P, img.M, hex); }, [img, hex]);
  useEffect(() => { if (img && pin && cvB.current) pintar(cvB.current, img.P, img.M, pin); }, [img, pin]);

  const v = useMemo(() => veredicto(hex, paleta.colores, { cercaCara: true }), [hex]);
  const nombre = (h: string) => paleta.colores.find((c) => c.hex.toLowerCase() === h.toLowerCase())?.nombre ?? 'Personalizado';
  const buenos = paleta.colores.filter((c) => c.categoria !== 'evitar');
  const malos = paleta.colores.filter((c) => c.categoria === 'evitar');
  const n = (img ? 1 : 0) + (img && pin ? 1 : 0) + 1;

  return (
    <div>
      <Cabecera titulo="Probador" lede="Elige un color y míralo en tu muñeca y en tu foto: la camisa se tiñe y conserva sus sombras. Fija uno para compararlo con el siguiente." />

      <section>
        <div className={'stage' + (n === 3 ? ' tres' : '')} style={{ ['--n' as string]: n }}>
          {img && (
            <div className="pane"><div className="vis"><canvas ref={cvA} aria-label="Tu foto con la camisa en el color elegido" /></div>
              <div className="cap"><i className="dot" style={{ background: hex }} /><b>{nombre(hex)}</b></div></div>
          )}
          {img && pin && (
            <div className="pane"><div className="vis"><canvas ref={cvB} aria-label="Tu foto con el color fijado" /></div>
              <div className="cap"><i className="dot" style={{ background: pin }} /><b>Fijado:</b> {nombre(pin)}</div></div>
          )}
          <div className="pane"><div className="vis"><Muneca color={hex} escote={escote} metal={metal} labio={labio} /></div>
            <div className="cap"><b>Muñeca</b></div></div>
        </div>
        {listo && !datos && (
          <button className="aviso" style={{ width: '100%', textAlign: 'left', border: 0, marginTop: 10, cursor: 'pointer' }} onClick={() => setConfig(true)}>
            <b>Añade tu foto</b> para ver los colores en ti, no solo en la muñeca. Se guarda solo en este móvil.
          </button>
        )}
        <div className="row" style={{ marginTop: 10 }}>
          {img && !pin && <button className="btn sm" onClick={() => setPin(hex)}>Fijar para comparar</button>}
          {pin && <button className="btn ghost sm" onClick={() => setPin(null)}>Quitar comparación</button>}
          {datos && <button className="btn ghost sm" onClick={() => setConfig(true)}>Cambiar foto</button>}
        </div>
      </section>

      <section><Veredicto hex={hex} v={v} /></section>

      <section>
        <h2>Te favorecen</h2>
        <div className="swatches">{buenos.map((c) => <Muestra key={c.hex} hex={c.hex} nombre={c.nombre} pressed={c.hex === hex} onClick={() => setHex(c.hex)} />)}</div>
        <h2 style={{ marginTop: 20 }}>Para comparar (lejos de la cara)</h2>
        <div className="swatches">{malos.map((c) => <Muestra key={c.hex} hex={c.hex} nombre={c.nombre} bad pressed={c.hex === hex} onClick={() => setHex(c.hex)} />)}</div>
        <label className="row" style={{ marginTop: 12 }}>
          <input type="color" className="input" value={hex} onChange={(e) => setHex(e.target.value.toUpperCase())} />
          <span>Prueba cualquier otro color</span>
        </label>
      </section>

      <section>
        <h2>Ajustes de la muñeca</h2>
        <div className="stack">
          <div className="row"><span className="small" style={{ width: 64 }}>Escote</span><div className="seg">{([['V', 'En V'], ['R', 'Redondo'], ['B', 'Barco']] as const).map(([k, t]) => <button key={k} aria-pressed={escote === k} onClick={() => setEscote(k)}>{t}</button>)}</div></div>
          <div className="row"><span className="small" style={{ width: 64 }}>Metal</span><div className="seg">{([['oro', 'Oro'], ['plata', 'Plata']] as const).map(([k, t]) => <button key={k} aria-pressed={metal === k} onClick={() => setMetal(k)}>{t}</button>)}</div></div>
          <div className="row"><span className="small" style={{ width: 64 }}>Labios</span><div className="seg">{LABIOS.map(([t, h]) => <button key={h} aria-pressed={labio === h} onClick={() => setLabio(h)}>{t}</button>)}</div></div>
        </div>
        <p className="tip" style={{ marginTop: 16 }}>Fíjate en la foto, no en la muñeca. Un color te favorece si la piel se ve uniforme, las ojeras se suavizan y los ojos parecen más claros. Te perjudica si la piel amarillea o se ve gris, o si la ropa «llega» antes que tu cara.</p>
      </section>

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
