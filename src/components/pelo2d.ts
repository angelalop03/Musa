// Pelo del retrato 2D: mechones ondulados (cintas cerradas con contorno) generados a partir de una línea central.
// Cada mechón ensancha en el centro y acaba en punta curvada; con muchos mechones superpuestos en tres tonos
// sale la melena de ondas sueltas de la ilustración. Coordenadas de la carta (240 de ancho, ojos en y 107).

type Pt = [number, number];
export type Mechon = { d: string; tono: 0 | 1 | 2; luz?: string };

// Curva suave cerrada que pasa por los puntos (Catmull-Rom → Bézier cúbicas)
function cerrada(p: Pt[]) {
  const n = p.length, f = (v: number) => v.toFixed(1);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return d + 'Z';
}
function abierta(p: Pt[]) {
  const n = p.length, f = (v: number) => v.toFixed(1);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(n - 1, i + 2)];
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return d;
}

// Interpola una línea central dada por puntos de control
function muestrear(ctrl: Pt[], n: number): Pt[] {
  const out: Pt[] = [];
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * (ctrl.length - 1);
    const i = Math.min(ctrl.length - 2, Math.floor(u)), t = u - i;
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
}

// Cinta alrededor de la línea central: ancha en el medio, punta fina al final
function cinta(centro: Pt[], ancho: number, raiz = 0.35): { d: string; luz: string } {
  const n = centro.length - 1;
  const izq: Pt[] = [], der: Pt[] = [], luz: Pt[] = [];
  centro.forEach((c, k) => {
    const t = k / n;
    const a = centro[Math.max(0, k - 1)], b = centro[Math.min(n, k + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = (ancho / 2) * (raiz + (1 - raiz) * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5)) * Math.pow(1 - Math.pow(t, 2.4), 0.7) + 0.4;
    izq.push([c[0] + nx * w, c[1] + ny * w]);
    der.push([c[0] - nx * w, c[1] - ny * w]);
    if (t > 0.12 && t < 0.7) luz.push([c[0] + nx * w * 0.35, c[1] + ny * w * 0.35]);
  });
  return { d: cerrada([...izq, ...der.reverse()]), luz: luz.length > 2 ? abierta(luz) : '' };
}

function azar(semilla: number) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// Mechón que cae: ondas en «S» cada vez más amplias y la punta que se curva
function cae(x0: number, y0: number, lado: 1 | -1, largo: number, amp: number, ondas: number, fase: number, deriva: number): Pt[] {
  const pts: Pt[] = [];
  const N = 26;
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const a = amp * (0.25 + 0.75 * t);
    let x = x0 + lado * deriva * largo * t + a * Math.sin(fase + Math.PI * 2 * ondas * t);
    const y = y0 + largo * t;
    if (t > 0.82) x += lado * -1 * 10 * Math.pow((t - 0.82) / 0.18, 2); // la punta se recoge hacia dentro
    pts.push([x, y]);
  }
  return pts;
}

export type LargoPelo = 'media' | 'largo';

export function peloRetrato(largo: LargoPelo) {
  const r = azar(7);
  const extra = largo === 'largo' ? 55 : 0;
  const atras: Mechon[] = [], lados: Mechon[] = [], arriba: Mechon[] = [];

  // Detrás del cuello y los hombros: ondas oscuras que dan volumen
  for (let i = 0; i < 12; i++) {
    const lado = (i % 2 ? 1 : -1) as 1 | -1;
    const x0 = 120 + lado * (20 + (i >> 1) * 9 + r() * 6);
    const ancho = 22 + r() * 8;
    const m = cinta(cae(x0, 70 + r() * 20, lado, 160 + extra + r() * 20, 7 + r() * 4, 1.7 + r() * 0.5, r() * 6, 0.05 + r() * 0.06), ancho);
    atras.push({ d: m.d, tono: 0 });
  }

  // A los lados de la cara y sobre los hombros: de fuera hacia dentro (los de dentro tapan a los de fuera)
  for (const lado of [-1, 1] as const) {
    for (let i = 0; i < 7; i++) {
      const fuera = 1 - i / 6;
      // Volumen de blowout: los de fuera se abren más hacia los hombros
      // Nacen bajo el copete (su raíz no se ve) y por fuera del borde de la cara
      const x0 = 120 + lado * (58 + fuera * 12 + r() * 3);
      const y0 = 52 + i * 4 + r() * 5;
      const deriva = 0.04 + fuera * 0.11 - (i > 4 ? 0.08 : 0);
      const ancho = 17 + r() * 7;
      const m = cinta(cae(x0, y0, lado, 165 + extra - i * 3 + r() * 22, 6 + r() * 4, 1.6 + r() * 0.6, r() * 6.3, deriva), ancho, 0.15);
      lados.push({ d: m.d, tono: (i % 3 === 1 ? 2 : 1) as 1 | 2, luz: m.luz });
    }
  }

  // Copete: desde la raya (un poco a su derecha) hacia los dos lados; el lado grande barre la frente
  const raya: Pt = [106, 24];
  const copete: [Pt[], number][] = [
    [[raya, [90, 26], [74, 36], [62, 56], [56, 80]], 20],
    [[[104, 30], [88, 36], [76, 50], [68, 70], [64, 92]], 16],
    [[[102, 36], [90, 44], [80, 58], [72, 80]], 12],
    [[[108, 22], [132, 26], [156, 38], [174, 60], [182, 86]], 22],
    [[[108, 30], [132, 36], [154, 48], [170, 68], [178, 96]], 18],
    [[[106, 38], [124, 42], [144, 52], [160, 66], [170, 86]], 14],
    [[[104, 44], [118, 46], [134, 52], [150, 62], [160, 76]], 10],
  ];
  copete.forEach(([ctrl, ancho], i) => {
    const m = cinta(muestrear(ctrl, 20), ancho, 0.55);
    arriba.push({ d: m.d, tono: (i % 3 === 2 ? 2 : 1) as 1 | 2, luz: m.luz });
  });

  return { atras, lados, arriba };
}
