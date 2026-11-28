// Foto de una prenda: toca la zona y se extrae el color dominante (en el navegador, sin IA)
import { useEffect, useRef, useState } from 'react';
import { cargarImagen } from '../lib/img';
import { dominanteDeDatos } from '../lib/color';

export function FotoColor({ foto, onColor }: { foto: string; onColor: (hex: string) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let vivo = true;
    cargarImagen(foto).then((img) => {
      if (!vivo || !cv.current) return;
      const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = cv.current;
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d', { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height);
      setPos({ x: 0.5, y: 0.5 });
      setListo(true);
    });
    return () => { vivo = false; };
  }, [foto]);

  useEffect(() => {
    if (!listo || !cv.current) return;
    const c = cv.current, ctx = c.getContext('2d', { willReadFrequently: true })!;
    const r = Math.max(8, Math.round(Math.min(c.width, c.height) * 0.05));
    const x0 = Math.max(0, Math.round(pos.x * c.width - r)), y0 = Math.max(0, Math.round(pos.y * c.height - r));
    const w = Math.min(c.width - x0, r * 2), h = Math.min(c.height - y0, r * 2);
    onColor(dominanteDeDatos(ctx.getImageData(x0, y0, w, h).data, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, listo]);

  const tocar = (e: React.PointerEvent) => {
    const b = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setPos({ x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)) });
  };

  return (
    <div className="fotobox" onPointerDown={tocar} onPointerMove={(e) => e.buttons && tocar(e)}>
      <canvas ref={cv} aria-label="Foto de la prenda: toca la zona cuyo color quieres analizar" />
      {listo && <span className="mira" style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }} />}
    </div>
  );
}
