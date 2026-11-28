import { cuidado, paleta, perfil } from '../data';
import { useGuardado, hoyISO } from '../lib/db';
import { Cabecera } from '../components/comun';
import { DibujoProducto } from '../components/Dibujos';
import { tinta } from '../lib/color';

type Momento = 'lavado' | 'noche' | 'manana' | 'dia2';
type PasoPelo = { t: string; d: string; p?: string[]; truco?: string; falta?: string };

const MOMENTOS: { id: Momento; nombre: string; min: string; intro: string; pasos: PasoPelo[] }[] = [
  {
    id: 'lavado', nombre: 'Día de lavado', min: '≈ 45 min', intro: 'Aquí se gana el 80 % de lo que dura la onda: volumen en la raíz, memoria en los largos y frío para fijar.',
    pasos: [
      { t: 'Champú solo en la raíz', d: 'Masajea el cuero cabelludo con las yemas. La espuma limpia los largos al aclarar; si los frotas, se encrespan.', p: ['ogx-champu'] },
      { t: 'Mascarilla de medios a puntas', d: 'Déjala 3–5 minutos y desenreda con los dedos mientras actúa. Nunca en la raíz: le quita volumen al blowout.', p: ['ogx-mascarilla'] },
      { t: 'Aclarado final con agua fría', d: 'Diez segundos de agua fría cierran la cutícula: más brillo y menos frizz.' },
      { t: 'Seca a toquecitos', d: 'Con una toalla de microfibra o una camiseta, apretando sin frotar. Frotar es frizz asegurado.' },
      { t: 'Espuma en húmedo', d: 'Una bola del tamaño de una mandarina, de raíz a puntas. En la raíz da volumen y en los largos le da memoria a la onda.', p: ['pantene-espuma'], falta: 'Protector térmico antes de secar: el calor sin protector reseca y la onda dura menos.' },
      { t: 'Raíz al revés', d: 'Con la cabeza hacia abajo, seca la raíz hasta el 80 % levantándola con los dedos. Ese es el volumen del blowout.', p: ['cecotec-14'] },
      { t: 'Blowout por secciones', d: 'Secciones del ancho del cepillo redondo de la Cecotec. Tensa desde la raíz y enrolla las puntas hacia fuera de la cara. Temperatura media, nunca la máxima.', p: ['cecotec-14'] },
      { t: 'Golpe de aire frío', d: 'Con cada sección aún enrollada, aire frío 5–8 segundos y suelta. El calor da forma; el frío la fija.', p: ['cecotec-14'], truco: 'Si te saltas el frío, la onda se cae en una hora. Es el paso que más se nota.' },
      { t: 'Ondas extra (opcional)', d: 'Con el rizador de la Cecotec, mechones grandes de la cara hacia fuera. Déjalos enfriar sin tocar y separa con los dedos al final.', p: ['cecotec-14'] },
    ],
  },
  {
    id: 'noche', nombre: 'Por la noche', min: '≈ 5 min', intro: 'Los churritos mantienen el blowout sin calor mientras duermes.',
    pasos: [
      { t: 'Pelo seco y frío', d: 'Nunca enrolles el pelo húmedo: no se seca y amanece sin forma. Si está muy lacio, un poco de espuma en las manos por los largos.', p: ['pantene-espuma'] },
      { t: 'Churritos en 4–6 secciones grandes', d: 'Enrolla desde las puntas hacia la raíz, hacia fuera de la cara. Los mechones de delante, hacia atrás.', p: ['churritos'] },
      { t: 'Duerme protegida', d: 'Una funda de satén o un pañuelo reducen el roce: menos frizz y las ondas no se aplastan.', falta: 'Funda de almohada o gorro de satén.' },
    ],
  },
  {
    id: 'manana', nombre: 'Por la mañana', min: '≈ 3 min', intro: 'Deshacer con cuidado es la mitad del resultado.',
    pasos: [
      { t: 'Quita los churritos', d: 'Desenróllalos con suavidad, sin tirar, en la misma dirección en que los pusiste.', p: ['churritos'] },
      { t: 'Separa con los dedos', d: 'Nunca con cepillo: el cepillo convierte la onda en frizz. Abre cada onda en dos o tres con los dedos.' },
      { t: 'Una gota de aceite en las puntas', d: 'Una o dos gotas frotadas entre las palmas, solo en las puntas. En la raíz, apelmaza.', p: ['ogx-aceite'] },
      { t: 'Volumen en la raíz', d: 'Cabeza hacia abajo, sacude la raíz con los dedos diez segundos y vuelve arriba.' },
    ],
  },
  {
    id: 'dia2', nombre: 'Día 2 y 3', min: '≈ 10 min', intro: 'Sin lavar, solo hay que devolver volumen a la raíz y forma a los mechones de la cara.',
    pasos: [
      { t: 'Champú en seco en la raíz', d: 'Por secciones, a 20 cm. Déjalo un minuto y masajea con las yemas: absorbe la grasa y levanta la raíz.', falta: 'Champú en seco.' },
      { t: 'Retoca solo la parte de delante', d: 'Los mechones que enmarcan la cara son los que más se ven. Moldeador más aire frío, o churritos 20 minutos mientras te maquillas.', p: ['cecotec-14', 'churritos'] },
      { t: 'Piña para dormir', d: 'Si está más lacio, recógelo en un moño flojo en lo alto de la cabeza y pon churritos solo en los mechones de la cara.', p: ['churritos'] },
      { t: 'Manos quietas', d: 'Tocarlo durante el día pasa la grasa de las manos al pelo y aplasta la onda. Si hay humedad, lleva una pinza para recogerlo.' },
    ],
  },
];

const ERRORES = [
  'Aceite o mascarilla en la raíz: el blowout pierde el volumen en horas.',
  'No terminar con aire frío: la onda no se fija.',
  'Secar a máxima temperatura: reseca y encrespa.',
  'Cepillar las ondas ya hechas: se deshacen y salta el frizz.',
  'Demasiada espuma apelmaza; muy poca no sujeta. Una mandarina es la medida.',
  'Dormir con el pelo suelto sobre algodón: amanece aplastado.',
];

export default function Pelo() {
  const [vista, setVista] = useGuardado<'ondas' | 'color'>('pelo-vista', 'ondas');
  return (
    <div>
      <Cabecera volver titulo="Pelo" lede="Tu blowout de ondas, que aguante todo el día. Y los tonos y peinados que te favorecen." />
      <div className="seg full" style={{ marginTop: 14 }}>
        <button aria-pressed={vista === 'ondas'} onClick={() => setVista('ondas')}>Ondas que duran</button>
        <button aria-pressed={vista === 'color'} onClick={() => setVista('color')}>Color y corte</button>
      </div>
      {vista === 'ondas' ? <Ondas /> : <ColorCorte />}
    </div>
  );
}

const ondasSVG = `<svg viewBox="0 0 360 160" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => {
  const x = 8 + i * 16.2, c = ['#21150f', '#3a271d', '#5a3d2c', '#6e4b36'][i % 4];
  return `<path d="M${x},-10 C${x + 22},30 ${x - 22},60 ${x},95 S${x + 26},150 ${x - 6},175" stroke="${c}" stroke-width="${5 + (i % 3) * 2}" fill="none" stroke-linecap="round" opacity=".9"><animate attributeName="d" dur="${5 + (i % 4)}s" repeatCount="indefinite" values="M${x},-10 C${x + 22},30 ${x - 22},60 ${x},95 S${x + 26},150 ${x - 6},175;M${x},-10 C${x + 18},30 ${x - 26},62 ${x + 4},97 S${x + 20},150 ${x - 10},175;M${x},-10 C${x + 22},30 ${x - 22},60 ${x},95 S${x + 26},150 ${x - 6},175"/></path>`;
}).join('')}</svg>`;

function Ondas() {
  const [lavado, setLavado] = useGuardado<string>('pelo-lavado', '');
  const [hechos, setHechos] = useGuardado<Record<string, number[]>>('pelo-hechos:' + hoyISO(), {});
  const productos = cuidado.pelo.productos;
  const dias = lavado ? Math.round((+new Date(hoyISO()) - +new Date(lavado)) / 864e5) : null;
  const toca: Momento[] = dias === null ? [] : dias === 0 ? ['lavado', 'noche'] : dias === 1 ? ['manana', 'noche'] : ['manana', 'dia2', 'noche'];
  const marcar = (m: Momento, i: number) => { navigator.vibrate?.(8); setHechos((h) => { const l = h[m] ?? []; return { ...h, [m]: l.includes(i) ? l.filter((x) => x !== i) : [...l, i] }; }); };
  const fijarLavado = (d: number) => { const f = new Date(); f.setDate(f.getDate() - d); setLavado(`${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`); };

  return (
    <>
      <section className="pelo-hero">
        <span className="pelo-ondas" dangerouslySetInnerHTML={{ __html: ondasSVG }} />
        <div className="pelo-hero-txt">
          <span className="kicker" style={{ color: '#f3d2c2' }}>Tu objetivo</span>
          <b>Blowout que dura</b>
          <span>Raíz con volumen, ondas grandes y puntas curvadas, de la mañana a la noche.</span>
        </div>
      </section>

      <div className="sec"><div><span className="kicker">Plan de hoy</span><h2>¿Cuándo te lavaste el pelo?</h2></div></div>
      <div className="row">
        {[['Hoy', 0], ['Ayer', 1], ['Hace 2–3 días', 2]].map(([t, d]) => <button key={t} className="chip" aria-pressed={dias !== null && (d === 2 ? dias >= 2 : dias === d)} onClick={() => fijarLavado(d as number)}>{t}</button>)}
      </div>
      {dias !== null && <p className="small" style={{ marginTop: 8 }}>Hoy te toca: <b style={{ color: 'var(--ink)' }}>{toca.map((m) => MOMENTOS.find((x) => x.id === m)!.nombre.toLowerCase()).join(' y ')}</b>. Lo tienes marcado abajo.</p>}

      {MOMENTOS.map((m) => {
        const h = hechos[m.id] ?? [];
        return (
          <section key={m.id} className={'momento' + (toca.includes(m.id) ? ' toca' : '')}>
            <header className="momento-cab">
              <div><span className="kicker">{m.min}{toca.includes(m.id) ? ' · te toca hoy' : ''}</span><h2 className="it">{m.nombre}</h2></div>
              <span className="progreso-anillo" style={{ ['--f' as string]: h.length / m.pasos.length }}><span>{h.length}/{m.pasos.length}</span></span>
            </header>
            <p className="small" style={{ marginTop: 0 }}>{m.intro}</p>
            <ol className="pasos-pelo">
              {m.pasos.map((p, i) => (
                <li key={i} className={h.includes(i) ? 'hecho' : ''}>
                  <button className="marca-paso" onClick={() => marcar(m.id, i)} aria-label={h.includes(i) ? `Desmarcar: ${p.t}` : `Marcar como hecho: ${p.t}`}>{h.includes(i) ? '✓' : i + 1}</button>
                  <div>
                    <b>{p.t}</b>
                    <p>{p.d}</p>
                    {p.p && <div className="mini-prods">{p.p.map((pid) => { const x = productos.find((y) => y.id === pid)!; return <span key={pid}><DibujoProducto p={x} size="sm" />{x.marca !== '—' ? x.marca : x.nombre}</span>; })}</div>}
                    {p.truco && <div className="consejo"><b>Truco</b>{p.truco}</div>}
                    {p.falta && <div className="falta"><b>Te falta</b>{p.falta}</div>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      <div className="sec"><div><span className="kicker">Tu estante</span><h2>Lo que usas</h2></div></div>
      <div className="balda">
        {productos.map((p) => <figure key={p.id} className="frasco"><DibujoProducto p={p} /><figcaption><b>{p.marca !== '—' ? p.marca : ''}</b>{p.nombre}</figcaption></figure>)}
      </div>
      <ol className="indice" style={{ marginTop: 8 }}>{productos.map((p) => <li key={p.id}><b>{p.nombre}</b><span className="small">{p.uso}</span></li>)}</ol>

      <div className="sec"><div><span className="kicker">Para comprar</span><h2>Te falta</h2></div></div>
      <ol className="indice">{cuidado.pelo.te_falta.map((t) => <li key={t}><span>{t}</span></li>)}</ol>

      <div className="sec"><div><span className="kicker">Evítalo</span><h2>Lo que aplasta tus ondas</h2></div></div>
      <ol className="indice reglas">{ERRORES.map((e) => <li key={e}><span>{e}</span></li>)}</ol>
    </>
  );
}

function ColorCorte() {
  return (
    <>
      <section>
        <p className="lede">Tu castaño oscuro natural es parte de tu contraste alto: es lo que hace que tus ojos claros destaquen.</p>
        <h2 style={{ marginTop: 16 }}>Tonos que te favorecen</h2>
        <div className="perchero">
          {paleta.pelo.si.map(([n, h]) => <div key={h} className="colgada" style={{ ['--c' as string]: h, ['--c2' as string]: '#120c09', color: tinta(h), cursor: 'default' }}><b>{n}</b><small>{h}</small></div>)}
        </div>
        <p className="small">Como mucho, un baño de brillo chocolate frío o cereza negra sutil.</p>
        <h2 style={{ marginTop: 20 }}>Mejor no</h2>
        <div className="perchero">
          {paleta.pelo.no.map(([n, h]) => <div key={h} className="colgada mal" style={{ ['--c' as string]: h, ['--c2' as string]: '#3a2a1e', color: tinta(h), cursor: 'default' }}><b>{n}</b><small>{h}</small></div>)}
        </div>
        <p className="small">Caramelo, cobrizo y rubios bajan tu contraste y amarillean la piel oliva.</p>
      </section>
      <div className="sec"><div><span className="kicker">Visagismo</span><h2>Peinados para tu cara</h2></div></div>
      <ol className="indice">
        <li><b>Sí</b><span className="small">{perfil.visagismo.peinado.split(';')[0]}.</span></li>
        <li><b>Evita</b><span className="small">{perfil.visagismo.peinado.split(';')[1]?.replace(/^\s*evitar\s*/, '') ?? ''}.</span></li>
      </ol>
      <p className="tip" style={{ marginTop: 12 }}>Tu rostro ovalado alargado agradece volumen a los lados: el blowout con ondas grandes y un flequillo cortina enmarcan las cejas y equilibran el largo.</p>
    </>
  );
}
