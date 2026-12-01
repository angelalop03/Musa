// Tu avatar ilustrado: el mismo retrato que sale en el Probador y en Maquillaje. Aquí ajustas sus colores.
import Retrato, { COLORES_INICIALES, useColoresAvatar, type ColoresAvatar } from '../components/Retrato';
import { Cabecera, toast } from '../components/comun';

type ClaveColor = 'piel' | 'pelo' | 'puntas' | 'ojos' | 'cejas' | 'labios' | 'rubor';
const AJUSTES: [ClaveColor, string, string[]][] = [
  ['piel', 'Piel', ['#E2B89A', '#CFA285', '#C08B6B', '#A8734F']],
  ['pelo', 'Pelo', ['#2A1B14', '#3A2A22', '#4E3323', '#6B4733']],
  ['puntas', 'Reflejos', ['#5A3A28', '#7A4E33', '#9A6A48', '#B88A5E']],
  ['ojos', 'Ojos', ['#8FA6AA', '#7C9A8E', '#6B5440', '#4A3626']],
  ['cejas', 'Cejas', ['#1E1815', '#2E211A', '#4A3627']],
  ['labios', 'Labios', ['#C27A76', '#B4676A', '#A85A5E']],
  ['rubor', 'Rubor', ['#C98A78', '#D08C8C', '#B97A70']],
];

export default function TuAvatar() {
  const [c, set] = useColoresAvatar();
  const cambiar = (p: Partial<ColoresAvatar>) => set({ ...c, ...p });
  return (
    <div>
      <Cabecera volver kicker="Tu retrato" titulo="Tu avatar" lede="Tu retrato ilustrado. Es el que se prueba los colores en el Probador y el que se maquilla contigo. Ajusta sus colores para que se parezca a ti." />

      <section className="escenario cara" style={{ height: 'min(66vh, 600px)' }}>
        <div className="retrato-lienzo" style={{ paddingTop: 12 }}><Retrato encuadre="busto" prenda="chaqueta" colorPrenda="#2F4A7A" /></div>
      </section>

      <section className="ajustes">
        {AJUSTES.map(([k, nombre, muestras]) => (
          <div key={k} className="opcion">
            <span>{nombre}</span>
            <div className="row">
              {muestras.map((h) => <button key={h} className="chip" aria-pressed={c[k].toLowerCase() === h.toLowerCase()} onClick={() => cambiar({ [k]: h })} aria-label={`${nombre} ${h}`}><i className="dot" style={{ background: h }} /></button>)}
              <label className="chip" title="Cualquier color"><i className="dot" style={{ background: c[k] }} /><input type="color" value={c[k]} onChange={(e) => cambiar({ [k]: e.target.value.toUpperCase() })} aria-label={`Elegir color de ${nombre.toLowerCase()}`} style={{ width: 0, height: 0, opacity: 0, position: 'absolute' }} />Otro</label>
            </div>
          </div>
        ))}
        <div className="opcion">
          <span>Largo</span>
          <div className="seg full">
            <button aria-pressed={c.largo === 'media'} onClick={() => cambiar({ largo: 'media' })}>Media melena</button>
            <button aria-pressed={c.largo === 'largo'} onClick={() => cambiar({ largo: 'largo' })}>Largo</button>
          </div>
        </div>
        <div className="opcion">
          <span>Pecas</span>
          <div className="seg full">
            <button aria-pressed={c.pecas} onClick={() => cambiar({ pecas: true })}>Con pecas</button>
            <button aria-pressed={!c.pecas} onClick={() => cambiar({ pecas: false })}>Sin pecas</button>
          </div>
        </div>
        <button className="btn ghost" onClick={() => { set(COLORES_INICIALES); toast('Vuelve a tener tus colores del diagnóstico'); }}>Volver a mis colores</button>
      </section>
    </div>
  );
}
