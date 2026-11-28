// Envoltorio React del avatar 3D (se carga bajo demanda: three.js solo en Probador y Maquillaje)
import { useEffect, useRef, useState } from 'react';
import { EscenaAvatar, type EstadoAvatar } from '../three/avatar';

export default function Avatar3D({ estado, className, alFallar }: { estado: Partial<EstadoAvatar>; className?: string; alFallar?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const escena = useRef<EscenaAvatar | null>(null);
  const [error, setError] = useState(false);
  const clave = JSON.stringify(estado);

  useEffect(() => {
    try { escena.current = new EscenaAvatar(ref.current!, estado); }
    catch { setError(true); alFallar?.(); }
    return () => { escena.current?.destruir(); escena.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { escena.current?.actualizar(estado); }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className={className} style={{ display: 'grid', placeItems: 'center', padding: 20, textAlign: 'center' }}><p className="small">Tu móvil no puede mostrar el 3D. Usa «Mi foto».</p></div>;
  return <div className={className}><canvas ref={ref} aria-label="Tu avatar en 3D: arrastra para girarlo" style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none' }} /></div>;
}
