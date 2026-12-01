import { useState } from 'react';
import { cuidado } from '../data';
import { useGuardado } from '../lib/db';
import { Cabecera } from '../components/comun';
import { DibujoProducto } from '../components/Dibujos';

const prod = (id: string) => cuidado.olor.productos.find((p) => p.id === id)!;

const CAPAS: { n: string; cuando: string; d: string; p: string[]; dura: number }[] = [
  { n: 'Pelo con coco', cuando: 'En la ducha', d: 'Champú y mascarilla OGX. El pelo es el mejor «difusor»: guarda el olor horas y lo suelta cada vez que te mueves.', p: ['ogx-champu', 'ogx-mascarilla'], dura: 0.9 },
  { n: 'Piel hidratada', cuando: 'Al salir, con la piel aún húmeda', d: 'Crema Dove de coco por todo el cuerpo. El perfume se evapora mucho más despacio sobre piel hidratada: es la base que lo fija.', p: ['dove-coco'], dura: 0.7 },
  { n: 'Cocoa Sunset en los puntos de pulso', cuando: 'Ya vestida, sobre la crema', d: 'Cuello, detrás de las orejas, escote, muñecas y codos. Sin frotar: frotar rompe las notas y dura menos.', p: ['zara-cocoa'], dura: 0.45 },
  { n: 'Una gota de aceite en las puntas', cuando: 'Al peinarte', d: 'El aceite OGX huele a coco y une el pelo con la colonia: coco y cacao son de la misma familia.', p: ['ogx-aceite'], dura: 0.8 },
  { n: 'Un toque en la ropa', cuando: 'Antes de salir', d: 'Un pulverizado en la bufanda, el jersey o el interior de la chaqueta. La tela guarda el olor mucho más que la piel.', p: ['zara-cocoa'], dura: 1 },
];

const PUNTOS: { id: string; x: number; y: number; n: string; d: string }[] = [
  { id: 'pelo', x: 100, y: 22, n: 'Pelo', d: 'Pulveriza el cepillo, no el pelo directamente (el alcohol reseca), y péinate. El coco de OGX ya hace la base.' },
  { id: 'orejas', x: 86, y: 52, n: 'Detrás de las orejas', d: 'Piel fina y caliente: difunde el olor cerca de la cara, donde te huelen al saludarte.' },
  { id: 'cuello', x: 112, y: 70, n: 'Cuello', d: 'Un toque a cada lado. Es el punto que más se percibe en distancia corta.' },
  { id: 'escote', x: 100, y: 104, n: 'Escote', d: 'El calor del pecho sube el olor hacia la cara durante todo el día.' },
  { id: 'codos', x: 56, y: 150, n: 'Flexura de los codos', d: 'Se calienta al mover los brazos y va soltando el perfume poco a poco.' },
  { id: 'munecas', x: 150, y: 196, n: 'Muñecas', d: 'Pulveriza y deja secar. Nunca frotes una muñeca contra otra: calienta y rompe las notas.' },
  { id: 'ropa', x: 132, y: 92, n: 'Ropa', d: 'Bufanda, cuello del jersey o forro de la chaqueta. La tela lo retiene horas, incluso al día siguiente.' },
];

const TRUCOS = [
  'Guarda la colonia fuera del baño: el calor y la luz la estropean y pierde fuerza.',
  'Una pizca de crema en los puntos de pulso antes de la colonia hace de ancla.',
  'Lleva un atomizador pequeño y reaplica a media tarde, en el cuello y la ropa.',
  'A las dos horas tu nariz se acostumbra y dejas de olerte, pero los demás te siguen oliendo: no te eches más por eso.',
  'Coco y cacao son de la misma familia (gourmand): combinarlos hace que el olor dure y se note más que mezclar familias distintas.',
];

export default function Olor() {
  const [punto, setPunto] = useState(PUNTOS[3]);
  const [hechas, setHechas] = useGuardado<number[]>('olor-capas', []);
  const marcar = (i: number) => { navigator.vibrate?.(8); setHechas((h) => (h.includes(i) ? h.filter((x) => x !== i) : [...h, i])); };

  return (
    <div>
      <Cabecera volver kicker="Coco y cacao" titulo="Tu olor" lede="Que tu coco y cacao duren de la mañana a la noche." />

      <section className="olor-hero">
        <span className="nota coco">coco</span>
        <span className="nota cacao">cacao</span>
        <div className="olor-hero-txt">
          <span className="kicker" style={{ color: '#6b3f26' }}>Tu firma</span>
          <b>Gourmand, cálida y dulce</b>
          <span>{cuidado.olor.firma}.</span>
        </div>
      </section>

      <div className="sec"><div><span className="kicker">{hechas.length} de {CAPAS.length}{hechas.length ? ' · ' : ''}{hechas.length > 0 && <button className="enlace" onClick={() => setHechas([])}>desmarcar</button>}</span><h2>Tu ritual en capas</h2></div></div>
      <ol className="capas-olor">
        {CAPAS.map((c, i) => (
          <li key={i} className={hechas.includes(i) ? 'hecho' : ''} style={{ ['--i' as string]: i }}>
            <button className="marca-paso" onClick={() => marcar(i)} aria-label={hechas.includes(i) ? `Desmarcar: ${c.n}` : `Marcar como hecho: ${c.n}`}>{hechas.includes(i) ? '✓' : i + 1}</button>
            <div className="capa-cuerpo">
              <span className="kicker">{c.cuando}</span>
              <b>{c.n}</b>
              <p>{c.d}</p>
              <div className="mini-prods">{c.p.map((pid) => { const x = prod(pid); return <span key={pid}><DibujoProducto p={x} size="sm" />{x.marca} {x.nombre}</span>; })}</div>
              <div className="dura"><i style={{ width: `${c.dura * 100}%` }} /><span>{c.dura >= 0.9 ? 'Dura todo el día' : c.dura >= 0.7 ? 'Dura muchas horas' : 'Dura unas horas: reaplica'}</span></div>
            </div>
          </li>
        ))}
      </ol>

      <div className="sec"><div><span className="kicker">Toca un punto</span><h2>Dónde aplicarla</h2></div></div>
      <section className="mapa-olor">
        <svg viewBox="0 0 200 250" role="img" aria-label="Silueta con los puntos donde aplicar la colonia">
          <defs><radialGradient id="aura"><stop offset="0" stopColor="#b5774a" stopOpacity=".55" /><stop offset="1" stopColor="#b5774a" stopOpacity="0" /></radialGradient></defs>
          <path d="M100,8 C82,8 74,22 75,40 C76,54 82,64 90,68 L90,78 C70,82 52,90 46,104 C40,120 40,150 44,170 C46,186 40,204 38,222 L52,224 C56,204 60,186 62,168 L66,128 L68,250 L132,250 L134,128 L138,168 C140,186 144,204 148,224 L162,222 C160,204 154,186 156,170 C160,150 160,120 154,104 C148,90 130,82 110,78 L110,68 C118,64 124,54 125,40 C126,22 118,8 100,8Z" fill="var(--paper)" stroke="var(--line)" strokeWidth="1.5" />
          <path d="M76,40 C70,56 66,80 70,110 M124,40 C130,56 134,80 130,110" stroke="#3a271d" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".85" />
          <path d="M118,84 Q132,90 140,104 L136,116 Q128,98 116,92Z" fill="#b5774a" opacity=".35" />
          {PUNTOS.map((p) => (
            <g key={p.id} className={'punto' + (punto.id === p.id ? ' on' : '')} onClick={() => setPunto(p)} role="button" tabIndex={0} aria-label={p.n} onKeyDown={(e) => { if (e.key === 'Enter') setPunto(p); }}>
              <circle cx={p.x} cy={p.y} r="16" fill="url(#aura)" className="halo" />
              <circle cx={p.x} cy={p.y} r="5" fill={punto.id === p.id ? 'var(--wine)' : '#b5774a'} stroke="#fff" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
        <div className="mapa-info" key={punto.id}>
          <span className="kicker">Punto</span>
          <h3 className="it" style={{ fontSize: 26, margin: '2px 0 6px' }}>{punto.n}</h3>
          <p>{punto.d}</p>
        </div>
      </section>

      <div className="sec"><div><span className="kicker">De 8:00 a 23:00</span><h2>Tu reloj de olor</h2></div></div>
      <div className="reloj-olor">
        {[['8:00', 'Ritual completo', 'Pelo, crema, colonia, aceite y ropa.'], ['11:00', 'Bajan las notas de salida', 'Es normal: queda el fondo de cacao, más suave.'], ['15:00', 'Reaplica', 'Atomizador en el cuello y la ropa. Nada de muñecas otra vez.'], ['20:00', 'Lo que sigue oliendo', 'El pelo y la ropa: por eso las capas.']].map(([h, t, d]) => (
          <div key={h} className="hito"><span className="hora">{h}</span><b>{t}</b><span className="small">{d}</span></div>
        ))}
      </div>

      <div className="sec"><div><span className="kicker">Trucos</span><h2>Para que dure más</h2></div></div>
      <ol className="indice reglas">{TRUCOS.map((t) => <li key={t}><span>{t}</span></li>)}</ol>

      <div className="sec"><div><span className="kicker">Para comprar</span><h2>Te falta</h2></div></div>
      <ol className="indice">{cuidado.olor.te_falta.map((t) => <li key={t}><span>{t}</span></li>)}</ol>
    </div>
  );
}
