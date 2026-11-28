// Laboratorio del avatar (fase 2): tu cara medida con MediaPipe, en 3D low poly, comparada con tu foto
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAvatar } from '../avatar/estado';
import { medirFoto } from '../avatar/medir';
import { proporcionesFoto, proporciones3D, ipdMm, type Proporciones } from '../avatar/cara/procesar';
import { TRIANGULOS } from '../avatar/cara/topologia';
import { Escena, type EscenaRef } from '../avatar/Escena';
import { Cabeza, useCaraProcesada } from '../avatar/partes/Cabeza';
import { cargarImagen, reducirFoto } from '../lib/img';
import { Cabecera, SubirFoto, Cargando, toast } from '../components/comun';

const NOMBRES: Record<keyof Proporciones, string> = {
  anchoCara: 'Ancho de la cara (sienes)', altoCara: 'Alto (frente–mentón)', intercantal: 'Entre lagrimales', anchoOjo: 'Ancho del ojo',
  nariz: 'Aletas de la nariz', largoNariz: 'Largo de la nariz', boca: 'Ancho de la boca', menton: 'Nariz–mentón', labios: 'Labio inferior / superior',
};

export default function AvatarLab() {
  const s = useAvatar();
  const [estado, setEstado] = useState<string | null>(null);
  const escena = useRef<EscenaRef>(null);
  useEffect(() => { s.cargar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const c = useCaraProcesada(s.medida, s.ajustes);
  const color = useMemo(() => s.medida && ({ modo: s.modoColor, contraste: s.contraste, piel: s.medida.colores.piel, labios: s.medida.colores.labios, cejas: s.medida.colores.cejas }), [s.medida, s.modoColor, s.contraste]);
  const prF = useMemo(() => (s.medida ? proporcionesFoto(s.medida) : null), [s.medida]);
  const pr3 = useMemo(() => (c ? proporciones3D(c) : null), [c]);

  const analizar = async (src: string) => {
    try {
      setEstado('Preparando MediaPipe (la primera vez descarga el modelo, unos segundos)…');
      const foto = await reducirFoto(src, 1600, 0.9);
      const img = await cargarImagen(foto);
      setEstado('Midiendo tu cara…');
      const m = await medirFoto(img);
      s.fijarMedida(m, foto);
      setEstado(null);
      toast('Cara medida: se guarda solo en este dispositivo');
    } catch (e) {
      setEstado(null);
      toast(e instanceof Error ? e.message : 'No he podido medir la foto');
    }
  };

  return (
    <div>
      <Cabecera volver titulo="Tu avatar" lede="Fase 2: tu cara en 3D low poly, construida con los 478 puntos que MediaPipe mide en tu foto. Todo se calcula en este dispositivo." />

      {!s.medida && (
        <section className="stack">
          {estado ? <div className="card row"><Cargando /><span className="small">{estado}</span></div> : (
            <>
              <SubirFoto onFoto={async (f) => analizar(await reducirFoto(f, 1600, 0.92))} texto="Elegir una foto de frente" sub="Cara entera, de frente, con luz natural y sin gafas. No sale de tu móvil." />
              {import.meta.env.DEV && <button className="btn ghost" onClick={() => analizar('/privado/ref-frente.jpg')}>Usar la foto de referencia (privado/)</button>}
            </>
          )}
        </section>
      )}

      {s.medida && c && color && prF && pr3 && (
        <>
          <section className="escenario cara" style={{ height: 'min(62vh, 560px)' }}>
            <div className="avatar-lienzo"><Escena ref={escena}><Cabeza m={s.medida} c={c} color={color} malla={s.verMalla} /></Escena></div>
            <div className="escenario-top">
              <div className="seg mini"><button aria-pressed={s.modoColor === 'foto'} onClick={() => s.set({ modoColor: 'foto' })}>Color foto</button><button aria-pressed={s.modoColor === 'paleta'} onClick={() => s.set({ modoColor: 'paleta' })}>Paleta</button></div>
              <span className="sp" />
              
              <button className="chip vidrio" aria-pressed={s.verMalla} onClick={() => s.set({ verMalla: !s.verMalla })}>Malla</button>
            </div>
            <div className="escenario-pie" style={{ pointerEvents: 'auto' }}><div className="seg mini" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>{([['Frente', 0], ['¾', 35], ['Perfil', 90], ['Detrás', 180]] as const).map(([t, g]) => <button key={t} onClick={() => escena.current?.vista(g)}>{t}</button>)}</div><span className="small" style={{ color: 'inherit', opacity: 0.75 }}>{TRIANGULOS.length} triángulos · giro corregido {c.giro.yaw.toFixed(1)}° · inclinación {c.giro.roll.toFixed(1)}° · cabeceo {c.giro.pitch.toFixed(1)}°</span></div>
          </section>

          <div className="sec"><div><span className="kicker">Comprobación</span><h2>Tu foto y la malla</h2></div></div>
          {s.foto && <Superpuesta foto={s.foto} puntos={s.medida.puntos} />}

          <div className="sec"><div><span className="kicker">Medidas reales (mm)</span><h2>Proporciones</h2></div></div>
          <p className="small">Cada medida, dividida entre la distancia entre tus pupilas ({ipdMm(c).toFixed(1)} mm reales, medidos con el tamaño de tu iris). La diferencia se debe sobre todo a la corrección del gran angular, que encoge un poco lo que estaba más cerca de la cámara.</p>
          <table className="tabla-medidas">
            <thead><tr><th>Medida</th><th>Tu foto</th><th>3D</th><th>Dif.</th></tr></thead>
            <tbody>
              {(Object.keys(NOMBRES) as (keyof Proporciones)[]).map((k) => {
                const dif = (pr3[k] / prF[k] - 1) * 100;
                return <tr key={k}><td>{NOMBRES[k]}</td><td>{prF[k].toFixed(2)}</td><td>{pr3[k].toFixed(2)}</td><td style={{ color: Math.abs(dif) > 8 ? '#c0392b' : 'inherit' }}>{dif > 0 ? '+' : ''}{dif.toFixed(0)} %</td></tr>;
              })}
            </tbody>
          </table>

          <div className="sec"><div><span className="kicker">Afinar</span><h2>Ajustes de la medida</h2></div></div>
          <div className="stack">
            <Deslizador etiqueta="Distancia del selfi (corrige el gran angular)" valor={s.ajustes.distancia} min={250} max={1500} paso={10} sufijo=" mm" onChange={(v) => s.ajustar({ distancia: v })} />
            <Deslizador etiqueta="Profundidad (relieve de la cara)" valor={s.ajustes.profundidad} min={0.6} max={1.6} paso={0.05} onChange={(v) => s.ajustar({ profundidad: v })} />
            <Deslizador etiqueta="Perfil: el mentón por detrás de la frente" valor={s.ajustes.perfil} min={-4} max={20} paso={1} sufijo="°" onChange={(v) => s.ajustar({ perfil: v })} />
            <Deslizador etiqueta="Simetría" valor={s.ajustes.simetria} min={0} max={1} paso={0.05} onChange={(v) => s.ajustar({ simetria: v })} />
            <Deslizador etiqueta="Contraste del color de la foto" valor={s.contraste} min={0} max={1} paso={0.05} onChange={(v) => s.set({ contraste: v })} />
            <div className="row" style={{ marginTop: 6 }}>
              {(['piel', 'labios', 'cejas', 'iris'] as const).map((k) => <span key={k} className="chip" style={{ cursor: 'default' }}><i className="dot" style={{ background: s.medida!.colores[k] }} />{k} {s.medida!.colores[k]}</span>)}
            </div>
            <button className="btn ghost sm" onClick={() => s.borrar()}>Medir otra foto</button>
          </div>
        </>
      )}
    </div>
  );
}

function Deslizador({ etiqueta, valor, min, max, paso, sufijo = '', onChange }: { etiqueta: string; valor: number; min: number; max: number; paso: number; sufijo?: string; onChange: (v: number) => void }) {
  return (
    <label className="field">
      <span>{etiqueta}: <b style={{ color: 'var(--ink)' }}>{paso < 1 ? valor.toFixed(2) : valor}{sufijo}</b></span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

// Foto con la malla de MediaPipe encima: comprueba que los puntos caen en tus rasgos
function Superpuesta({ foto, puntos }: { foto: string; puntos: [number, number, number][] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [mezcla, setMezcla] = useState(0.5);
  useEffect(() => {
    let vivo = true;
    cargarImagen(foto).then((img) => {
      if (!vivo || !cv.current) return;
      const W = img.naturalWidth, H = img.naturalHeight;
      const xs = puntos.slice(0, 468).map((p) => p[0] * W), ys = puntos.slice(0, 468).map((p) => p[1] * H);
      const m = 0.18 * (Math.max(...xs) - Math.min(...xs));
      const x0 = Math.max(0, Math.min(...xs) - m), y0 = Math.max(0, Math.min(...ys) - m), w = Math.min(W - x0, Math.max(...xs) - Math.min(...xs) + 2 * m), h = Math.min(H - y0, Math.max(...ys) - Math.min(...ys) + 2 * m);
      const c = cv.current, k = 720 / w;
      c.width = 720; c.height = Math.round(h * k);
      const x = c.getContext('2d')!;
      x.drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);
      x.strokeStyle = `rgba(109,26,54,${mezcla})`; x.lineWidth = 1;
      for (const [a, b, d] of TRIANGULOS) {
        x.beginPath();
        for (const [n, i] of [a, b, d, a].entries()) { const X = (puntos[i][0] * W - x0) * k, Y = (puntos[i][1] * H - y0) * k; if (n) x.lineTo(X, Y); else x.moveTo(X, Y); }
        x.stroke();
      }
    });
    return () => { vivo = false; };
  }, [foto, puntos, mezcla]);
  return (
    <div className="stack">
      <canvas ref={cv} style={{ width: '100%', borderRadius: 4 }} aria-label="Tu foto con la malla facial superpuesta" />
      <label className="field"><span>Malla sobre la foto</span><input type="range" min={0} max={1} step={0.05} value={mezcla} onChange={(e) => setMezcla(+e.target.value)} /></label>
    </div>
  );
}
