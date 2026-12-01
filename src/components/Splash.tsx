// Entrada de la app: «Musa» aparece letra a letra, se traza una línea burdeos y todo se desvanece.
// Solo al abrir la app (una vez por sesión) y se puede saltar tocando.
import { useEffect, useState } from 'react';

const DURACION = 1900;

function yaVista() {
  try { return sessionStorage.getItem('musa-entrada') === '1'; } catch { return false; }
}

export function Splash() {
  const [fase, setFase] = useState<'dentro' | 'sale' | 'fuera'>(() => (yaVista() ? 'fuera' : 'dentro'));
  useEffect(() => {
    if (fase === 'fuera') return;
    try { sessionStorage.setItem('musa-entrada', '1'); } catch { /* sin almacenamiento */ }
    const corto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = setTimeout(() => setFase('sale'), corto ? 500 : DURACION);
    const t2 = setTimeout(() => setFase('fuera'), (corto ? 500 : DURACION) + 450);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (fase === 'fuera') return null;
  return (
    <div className={'splash' + (fase === 'sale' ? ' sale' : '')} onClick={() => setFase('sale')} aria-hidden="true">
      <div className="splash-in">
        <span className="splash-marca">{'Musa'.split('').map((l, i) => <i key={i} style={{ animationDelay: `${120 + i * 110}ms` }}>{l}</i>)}</span>
        <span className="splash-linea" />
        <span className="splash-sub">tu asesora de estilo</span>
      </div>
    </div>
  );
}
