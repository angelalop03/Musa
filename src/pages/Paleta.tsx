import { useState } from 'react';
import { CATEGORIAS, paleta, type ColorPaleta } from '../data';
import { Cabecera, Hoja, toast } from '../components/comun';
import { tinta, sombrear } from '../lib/color';

export default function Paleta() {
  const [sel, setSel] = useState<ColorPaleta | null>(null);
  const copiar = async (hex: string) => {
    try { await navigator.clipboard.writeText(hex); toast(`${hex} copiado`); } catch { toast(hex); }
  };
  return (
    <div>
      <Cabecera volver kicker="Invierno Profundo" titulo="Mi paleta" lede="Toca un color para ver por qué te favorece y con qué combinarlo. Desde el detalle puedes copiar el HEX." />
      {CATEGORIAS.map((cat) => {
        const cs = paleta.colores.filter((c) => c.categoria === cat.id);
        if (!cs.length) return null;
        return (
          <section key={cat.id}>
            <h2 style={{ marginBottom: 2 }}>{cat.nombre}</h2>
            <p className="small" style={{ marginTop: 0, marginBottom: 10 }}>{cat.texto}</p>
            <div className="perchero">
              {cs.map((c, i) => (
                <button key={c.hex} className={'colgada' + (c.categoria === 'evitar' ? ' mal' : '')} onClick={() => setSel(c)}
                  style={{ ['--c' as string]: c.hex, ['--c2' as string]: sombrear(c.hex, 0.68), color: tinta(c.hex), animationDelay: `${i * 60}ms` }}>
                  <span className="gancho" aria-hidden="true" />
                  <b>{c.nombre}</b><small>{c.hex}</small>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      <section>
        <h2>Metales</h2>
        <div className="grid2">
          <div className="card"><span className="tag ok">Sí</span><p>Oro o plata <b>pulidos y brillantes</b>.</p></div>
          <div className="card"><span className="tag no">No</span><p>{paleta.metales.evitar}.</p></div>
        </div>
      </section>

      <Hoja abierta={!!sel} onCerrar={() => setSel(null)} titulo={sel?.nombre ?? ''}>
        {sel && (
          <div className="stack">
            <div style={{ background: sel.hex, color: tinta(sel.hex), borderRadius: 14, height: 120, display: 'flex', alignItems: 'flex-end', padding: 12, fontWeight: 600, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.12)' }}>{sel.hex}</div>
            <span className={'tag ' + (sel.categoria === 'evitar' ? 'no' : 'ok')}>{sel.categoria === 'evitar' ? 'Lejos de la cara' : sel.cercaCara ? 'Puedes llevarlo junto a la cara' : 'Mejor lejos de la cara'}</span>
            <p><b>Por qué:</b> {sel.porque}.</p>
            <p><b>Combínalo con:</b> {sel.combina}.</p>
            <div className="row">
              <button className="btn sm" onClick={() => copiar(sel.hex)}>Copiar {sel.hex}</button>
              <a className="btn ghost sm" href={`#/probador?c=${sel.hex.slice(1)}`} onClick={() => setSel(null)}>Probármelo</a>
            </div>
          </div>
        )}
      </Hoja>
    </div>
  );
}
