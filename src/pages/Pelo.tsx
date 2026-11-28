import { paleta, perfil } from '../data';
import { Cabecera } from '../components/comun';
import { tinta } from '../lib/color';

// Sección preparada para crecer: rutina de pelo, productos y peinados paso a paso
export default function Pelo() {
  return (
    <div>
      <Cabecera volver titulo="Pelo" lede="Tu castaño oscuro natural es parte de tu contraste alto: es lo que hace que tus ojos claros destaquen." />

      <section>
        <h2>Tonos que te favorecen</h2>
        <div className="swatches">
          {paleta.pelo.si.map(([n, h]) => <div key={h} className="sw" style={{ background: h, color: tinta(h), cursor: 'default' }}><b>{n}</b><span>{h}</span></div>)}
        </div>
        <p className="small">Como mucho, un baño de brillo chocolate frío o cereza negra sutil.</p>
        <h2 style={{ marginTop: 20 }}>Mejor no</h2>
        <div className="swatches">
          {paleta.pelo.no.map(([n, h]) => <div key={h} className="sw bad" style={{ background: h, color: tinta(h), cursor: 'default' }}><b>{n}</b><span>{h}</span></div>)}
        </div>
        <p className="small">Caramelo, cobrizo y rubios bajan tu contraste y amarillean la piel oliva.</p>
      </section>

      <section>
        <h2>Peinados para tu cara</h2>
        <div className="grid2">
          <div className="card"><span className="tag ok">Sí</span><p>{perfil.visagismo.peinado.split(';')[0]}.</p></div>
          <div className="card"><span className="tag no">Evita</span><p>{perfil.visagismo.peinado.split(';')[1]?.replace(/^\s*evitar\s*/, '') ?? ''}.</p></div>
        </div>
        <p className="tip" style={{ marginTop: 12 }}>Tu rostro ovalado alargado agradece volumen a los lados: ondas grandes o un flequillo cortina acortan visualmente y enmarcan las cejas.</p>
      </section>

      <section className="aviso">
        <b>Próximamente</b>
        <p style={{ margin: '4px 0 0' }}>Aquí irán tu rutina de pelo, tus productos y peinados paso a paso, como en Maquillaje. Mientras, pregúntale a la asesora por cortes, tintes o peinados.</p>
      </section>
    </div>
  );
}
