// Geometría low poly por secciones («loft»): anillos elípticos unidos con caras planas.
// Sirve para cuello, torso, brazos, piernas, ropa y mechones de pelo.
import * as THREE from 'three';

export type Anillo = {
  c: THREE.Vector3;          // centro
  rx: number; rz: number;    // radios (ancho y fondo)
  ejeX?: THREE.Vector3;      // dirección del radio rx (por defecto X)
  ejeZ?: THREE.Vector3;      // dirección del radio rz (por defecto Z)
  color?: THREE.Color;
};

export type OpcionesLoft = {
  segmentos?: number;
  tapaInicio?: boolean; tapaFin?: boolean;
  fase?: number;                                   // giro del primer vértice del anillo
  filtro?: (centro: THREE.Vector3, normal: THREE.Vector3) => boolean; // descarta caras (escotes, sisas…)
  color?: THREE.Color;
};

export function loft(anillos: Anillo[], o: OpcionesLoft = {}) {
  const N = o.segmentos ?? 10;
  const ex = new THREE.Vector3(1, 0, 0), ez = new THREE.Vector3(0, 0, 1);
  const pts = anillos.map((a) => {
    const X = a.ejeX ?? ex, Zv = a.ejeZ ?? ez;
    return Array.from({ length: N }, (_, k) => {
      const t = ((k + (o.fase ?? 0.5)) / N) * Math.PI * 2;
      return a.c.clone().addScaledVector(X, Math.sin(t) * a.rx).addScaledVector(Zv, Math.cos(t) * a.rz);
    });
  });
  const pos: number[] = [], col: number[] = [];
  const base = o.color ?? new THREE.Color('#ffffff');
  // Cada cara se orienta hacia fuera: su normal se aleja del punto interior dado
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: THREE.Color, interior: THREE.Vector3) => {
    const cen = a.clone().add(b).add(c).divideScalar(3);
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if (n.dot(cen.clone().sub(interior)) < 0) { [b, c] = [c, b]; n.negate(); }
    if (o.filtro && !o.filtro(cen, n)) return;
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for (let i = 0; i < 3; i++) col.push(color.r, color.g, color.b);
  };
  for (let i = 0; i < anillos.length - 1; i++) {
    const A = pts[i], B = pts[i + 1];
    const color = anillos[i].color ?? base;
    const medio = anillos[i].c.clone().add(anillos[i + 1].c).multiplyScalar(0.5);
    for (let k = 0; k < N; k++) {
      const k2 = (k + 1) % N;
      tri(A[k], B[k], B[k2], color, medio);
      tri(A[k], B[k2], A[k2], color, medio);
    }
  }
  const tapa = (P: THREE.Vector3[], c: THREE.Vector3, vecino: THREE.Vector3, color: THREE.Color) => {
    // El interior queda hacia el anillo vecino: la tapa mira hacia fuera del tubo
    const interior = c.clone().lerp(vecino, 0.5);
    for (let k = 0; k < N; k++) tri(c, P[k], P[(k + 1) % N], color, interior);
  };
  const ult = anillos.length - 1;
  if (o.tapaInicio) tapa(pts[0], anillos[0].c, anillos[Math.min(1, ult)].c, anillos[0].color ?? base);
  if (o.tapaFin) tapa(pts[ult], anillos[ult].c, anillos[Math.max(0, ult - 1)].c, anillos[ult].color ?? base);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

// Tubo entre dos puntos con radios que cambian (para brazos y piernas), con anillos intermedios
export function segmento(desde: THREE.Vector3, hasta: THREE.Vector3, radios: [number, number][], o: OpcionesLoft = {}) {
  const dir = hasta.clone().sub(desde);
  const L = dir.length(); dir.normalize();
  const ref = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const ejeX = new THREE.Vector3().crossVectors(ref, dir).normalize();
  const ejeZ = new THREE.Vector3().crossVectors(dir, ejeX).normalize();
  // Que el radio «ancho» quede de lado a lado aunque el miembro sea vertical
  if (Math.abs(dir.y) > 0.9) { ejeX.set(1, 0, 0); ejeZ.set(0, 0, 1); }
  const anillos: Anillo[] = radios.map(([rx, rz], i) => ({ c: desde.clone().addScaledVector(dir, (L * i) / (radios.length - 1)), rx, rz, ejeX, ejeZ }));
  return loft(anillos, o);
}

// Orienta cada triángulo de una malla sin índices para que mire hacia fuera desde un punto interior
// (las cáscaras deformadas, como el cráneo o el casco del pelo, no conservan el sentido del icosaedro).
export function orientarFuera(pos: number[] | Float32Array, centro: THREE.Vector3) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 9) {
    a.fromArray(pos, i); b.fromArray(pos, i + 3); c.fromArray(pos, i + 6);
    n.subVectors(b, a).cross(c.clone().sub(a));
    const m = a.clone().add(b).add(c).multiplyScalar(1 / 3).sub(centro);
    if (n.dot(m) < 0) for (let k = 0; k < 3; k++) { const t = pos[i + 3 + k]; pos[i + 3 + k] = pos[i + 6 + k]; pos[i + 6 + k] = t; }
  }
  return pos;
}

// Acabado low poly: cada faceta recibe un matiz de luminosidad propio (estable, según su posición),
// como en las ilustraciones low poly. Multiplica el color por vértice (lo crea si no existe). Idempotente.
export function facetas(g: THREE.BufferGeometry, variacion = 0.045) {
  if (g.userData.facetas) return g;
  const geo = g.index ? g.toNonIndexed() : g;
  if (geo !== g) { g.setIndex(null); g.setAttribute('position', geo.attributes.position); if (geo.attributes.normal) g.setAttribute('normal', geo.attributes.normal); }
  const pos = g.attributes.position as THREE.BufferAttribute;
  let col = g.attributes.color as THREE.BufferAttribute | undefined;
  if (!col) { col = new THREE.Float32BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3); g.setAttribute('color', col); }
  for (let i = 0; i + 2 < pos.count; i += 3) {
    const cx = pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2), cy = pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2), cz = pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2);
    const s = Math.sin(cx * 1271.3 + cy * 3117.7 + cz * 1789.1) * 43758.5453;
    const k = 1 + (s - Math.floor(s) - 0.5) * 2 * variacion;
    for (let j = 0; j < 3; j++) col.setXYZ(i + j, col.getX(i + j) * k, col.getY(i + j) * k, col.getZ(i + j) * k);
  }
  col.needsUpdate = true;
  g.userData.facetas = true;
  return g;
}
