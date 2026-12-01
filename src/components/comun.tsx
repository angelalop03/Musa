import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Veredicto as V } from '../lib/color';
import { tinta, sombrear } from '../lib/color';
import { Icono } from './Iconos';

export function Semaforo({ nivel }: { nivel: V['nivel'] }) {
  return (
    <div className="semaforo" aria-hidden="true">
      <i className={'rojo' + (nivel === 'rojo' ? ' on' : '')} />
      <i className={'ambar' + (nivel === 'ambar' ? ' on' : '')} />
      <i className={'verde' + (nivel === 'verde' ? ' on' : '')} />
    </div>
  );
}

export const CLASE_NIVEL = { verde: 'ok', ambar: 'mid', rojo: 'no' } as const;

export function Veredicto({ hex, v, extra }: { hex: string; v: V; extra?: ReactNode }) {
  return (
    <div className="stack">
      <div className={'veredicto2 ' + v.nivel} role="status" style={{ ['--c' as string]: hex, ['--c2' as string]: sombrear(hex, 0.72), color: tinta(hex) }}>
        <div className="v2-cab"><span className="kicker" style={{ color: 'inherit', opacity: 0.8 }}>Veredicto · {hex.toUpperCase()}</span><Semaforo nivel={v.nivel} /></div>
        <b className="v2-tit">{v.titulo}.</b>
        <p>{v.motivo}</p>
      </div>
      {v.nivel !== 'verde' && (
        <div>
          <p className="small" style={{ margin: '0 0 8px' }}>Mejor en estos tonos de tu paleta:</p>
          <div className="mini-telas">
            {v.alternativas.map((a) => (
              <span key={a.hex} className="mini-tela"><i style={{ ['--c' as string]: a.hex, ['--c2' as string]: sombrear(a.hex, 0.7) }} />{a.nombre}</span>
            ))}
          </div>
        </div>
      )}
      {extra}
    </div>
  );
}

export function Muestra({ hex, nombre, sub, pressed, bad, onClick }: { hex: string; nombre: string; sub?: string; pressed?: boolean; bad?: boolean; onClick?: () => void }) {
  return (
    <button className={'sw' + (bad ? ' bad' : '')} style={{ background: hex, color: tinta(hex) }} aria-pressed={pressed} onClick={onClick}>
      <b>{nombre}</b>{sub && <span>{sub}</span>}
    </button>
  );
}

export function Hoja({ abierta, onCerrar, titulo, children }: { abierta: boolean; onCerrar: () => void; titulo: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);
  return (
    <dialog ref={ref} className="hoja" onClose={onCerrar} onClick={(e) => { if (e.target === ref.current) onCerrar(); }}>
      <div className="in">
        <div className="asa" aria-hidden="true" />
        <div className="row" style={{ marginBottom: 12 }}>
          <h2 style={{ flex: 1, margin: 0 }}>{titulo}</h2>
          <button className="iconbtn" onClick={onCerrar} aria-label="Cerrar"><Icono n="cerrar" /></button>
        </div>
        {abierta && children}
      </div>
    </dialog>
  );
}

let mostrarToast: (t: string) => void = () => {};
export const toast = (t: string) => mostrarToast(t);
export function Toasts() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    let h: number;
    mostrarToast = (x) => { setT(x); clearTimeout(h); h = window.setTimeout(() => setT(null), 2200); };
  }, []);
  return t ? <div className="toast" role="status">{t}</div> : null;
}

export function SubirFoto({ onFoto, texto = 'Hacer o subir una foto', sub }: { onFoto: (f: File) => void; texto?: string; sub?: string }) {
  return (
    <label className="subir">
      <Icono n="camara" size={32} />
      <b style={{ color: 'var(--ink)' }}>{texto}</b>
      {sub && <span className="small">{sub}</span>}
      <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFoto(f); e.target.value = ''; }} />
    </label>
  );
}

// Estado vacío con una percha dibujada
export function Vacio({ children }: { children: ReactNode }) {
  return (
    <div className="vacio">
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M40 22a5 5 0 1 1 5 5c-2.5.7-5 2.4-5 5" /><path d="M40 32L10 54c-2 1.5-1 3.5 1.5 3.5h57c2.5 0 3.5-2 1.5-3.5z" /><path d="M24 64h32" opacity=".4" />
      </svg>
      <div>{children}</div>
    </div>
  );
}

export function Cargando() {
  return <span className="cargando" aria-label="Cargando"><i /><i /><i /></span>;
}

// Cabecera de cada pantalla: antetítulo opcional y título serif con la última palabra en cursiva
export function Cabecera({ titulo, lede, volver, kicker }: { titulo: string; lede?: ReactNode; volver?: boolean; kicker?: string }) {
  const palabras = titulo.split(' ');
  const ultima = palabras.length > 1 ? palabras.pop() : null;
  return (
    <header className="cabecera">
      {volver && <a href="#/inicio" className="volver"><Icono n="atras" size={16} /> Inicio</a>}
      {kicker && <span className="kicker">{kicker}</span>}
      <h1 data-corto={titulo}>{palabras.join(' ')}{ultima && <> <em>{ultima}</em></>}</h1>
      {lede && <p className="lede">{lede}</p>}
    </header>
  );
}
