// Iconos de línea propios (24×24)
const P = {
  hoy: 'M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z',
  armario: 'M12 5a2 2 0 1 1 2 2c-1 .3-2 1-2 2M12 9L3 15.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5L12 9z',
  probador: 'M7 3h10v18H7zM12 3v18M9.5 11v2M14.5 11v2',
  maquillaje: 'M9 21V11h6v10zM10 11V6l4-3v8M9 15h6',
  asesora: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  camara: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z',
  mas: 'M12 5v14M5 12h14',
  cerrar: 'M6 6l12 12M18 6L6 18',
  atras: 'M15 5l-7 7l7 7',
  luna: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  sol: 'M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3',
  copiar: 'M9 9h11v11H9zM5 15H4V4h11v1',
  enviar: 'M4 12l16-8l-6 16l-3-7z',
  basura: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  estrella: 'M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1L3.2 9.5l6.1-.9z',
  reloj: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2',
  pincel: 'M4 20c3 0 5-2 5-4.5S7 12 5 13s-1 7-1 7zM9 14l10-10l1 1l-10 10',
  goma: 'M8 20h12M4 15l9-9l6 6l-6 6H9z',
  paleta: 'M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1.2-1.8c-.6-1.2.2-2.2 1.4-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10zM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  perfil: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4 21c1.2-4 4.3-6 8-6s6.8 2 8 6',
  corazon: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  libro: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6',
  peine: 'M4 8h16v3H4zM6 11v8M9 11v8M12 11v8M15 11v8M18 11v8',
  flecha: 'M5 12h14M13 6l6 6l-6 6',
  casa: 'M4 11l8-7l8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5',
  olor: 'M9.5 3h5v3h-5zM8 6h8l1.5 3h-11zM6.5 9h11v11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1zM12 13v4',
  pelo: 'M7 3c-2.5 4 2.5 6 0 10s2.5 6 0 8M12 3c-2.5 4 2.5 6 0 10s2.5 6 0 8M17 3c-2.5 4 2.5 6 0 10s2.5 6 0 8',
  chispa: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8l1.8.7l-1.8.7L19 21l-.7-1.8l-1.8-.7l1.8-.7z',
};
export type NombreIcono = keyof typeof P;

export function Icono({ n, size = 22 }: { n: NombreIcono; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[n]} />
    </svg>
  );
}
