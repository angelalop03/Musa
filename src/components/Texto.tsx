// Formato ligero para las respuestas de la asesora: negrita, cursiva, listas y HEX con su muestra de color
import { Fragment, type ReactNode } from 'react';

function enLinea(t: string, k: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*|#[0-9a-fA-F]{6}\b)/g;
  let ultimo = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(t))) {
    if (m.index > ultimo) out.push(t.slice(ultimo, m.index));
    const s = m[0], key = `${k}-${i++}`;
    if (s.startsWith('**')) out.push(<b key={key}>{enLinea(s.slice(2, -2), key)}</b>);
    else if (s.startsWith('`') || s.startsWith('#')) {
      const x = s.replace(/`/g, '');
      out.push(/^#[0-9a-f]{6}$/i.test(x)
        ? <span key={key} className="hexin"><i className="dot" style={{ background: x }} />{x.toUpperCase()}</span>
        : <code key={key}>{x}</code>);
    } else out.push(<i key={key}>{enLinea(s.slice(1, -1), key)}</i>);
    ultimo = m.index + s.length;
  }
  if (ultimo < t.length) out.push(t.slice(ultimo));
  return out;
}

export function Texto({ children }: { children: string }) {
  const lineas = children.replace(/\r/g, '').split('\n');
  const bloques: ReactNode[] = [];
  let lista: string[] = [];
  const cerrarLista = (k: number) => {
    if (lista.length) bloques.push(<ul key={'l' + k}>{lista.map((l, i) => <li key={i}>{enLinea(l, `l${k}-${i}`)}</li>)}</ul>);
    lista = [];
  };
  lineas.forEach((l, k) => {
    const li = l.match(/^\s*(?:[*\-•]|\d+[.)])\s+(.*)$/);
    if (li) { lista.push(li[1]); return; }
    cerrarLista(k);
    if (!l.trim()) return;
    const h = l.match(/^#{1,4}\s+(.*)$/);
    bloques.push(h ? <p key={k}><b>{enLinea(h[1], 'h' + k)}</b></p> : <p key={k}>{enLinea(l, 'p' + k)}</p>);
  });
  cerrarLista(lineas.length);
  return <div className="texto">{bloques.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</div>;
}
