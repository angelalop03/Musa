// Avatar 3D de Ángela (estilizado, construido por código): piel oliva, pelo castaño oscuro largo con ondas,
// cejas oscuras, ojos gris azulado, pecas. La prenda se tiñe, cambia de escote, manga y tejido,
// y su color se refleja en la barbilla y el cuello, como en un draping real.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { svgCara, svgResalte, svgMascaraPelo, pintarSVG, type Capa } from './texturas';
import type { Zona } from '../data/rutinas';

export type Escote = 'V' | 'R' | 'B';
export type Manga = 'larga' | 'sin';
export type Tejido = 'mate' | 'saten' | 'terciopelo';
export type Metal = 'oro' | 'plata';
export type EstadoAvatar = {
  prenda: string; escote: Escote; manga: Manga; tejido: Tejido; metal: Metal;
  labio: string | null; maquillaje: Capa[]; resalte: Zona[]; encuadre: 'busto' | 'cara'; girar: boolean;
};
export const ESTADO_INICIAL: EstadoAvatar = {
  prenda: '#6D1A36', escote: 'V', manga: 'larga', tejido: 'saten', metal: 'plata', labio: null, maquillaje: [], resalte: [], encuadre: 'busto', girar: true,
};

// Medidas (metros, aprox.)
const RX = 0.079, RY = 0.099, RZ = 0.09;
const OFF = 0.042; // el cuerpo sube para acortar el cuello
const SKIN = '#C99677';
const g2 = (x: number, y: number) => Math.exp(-(x * x + y * y));

// Punto de la cabeza (elipsoide deformado: mandíbula definida, rasgos suaves)
function deformar(ux: number, uy: number, uz: number) {
  let X = ux * RX, Y = uy * RY, Z = uz * RZ;
  if (uy < 0) { const t = -uy; X *= 1 - 0.34 * Math.pow(t, 1.7); Z *= 1 - 0.12 * t * t; }
  if (uz < 0) Z *= 0.96;
  if (uz > 0.2) {
    const f = Math.min(1, (uz - 0.2) * 3);
    Z -= 0.0055 * f * (g2((X + 0.027) / 0.012, (Y - 0.004) / 0.009) + g2((X - 0.027) / 0.012, (Y - 0.004) / 0.009));
    Z += 0.004 * f * (g2((X + 0.026) / 0.016, (Y - 0.022) / 0.006) + g2((X - 0.026) / 0.016, (Y - 0.022) / 0.006));
    Z += 0.004 * f * g2(X / 0.007, (Y + 0.002) / 0.03);
    Z += 0.0035 * f * (g2((X + 0.038) / 0.016, (Y + 0.02) / 0.014) + g2((X - 0.038) / 0.016, (Y + 0.02) / 0.014));
    Z += 0.003 * f * g2(X / 0.02, (Y + 0.056) / 0.009);
    Z += 0.003 * f * g2(X / 0.022, (Y + 0.09) / 0.012);
  }
  return new THREE.Vector3(X, Y, Z);
}

// Cabeza con UV proyectada de frente (coincide con el recuadro de texturas.ts)
function geometriaCabeza(escala = 1, modo: 'piel' | 'pelo' = 'piel') {
  const g = new THREE.SphereGeometry(1, 128, 96);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const ux = p.getX(i), uy = p.getY(i), uz = p.getZ(i);
    const v = deformar(ux, uy, uz).multiplyScalar(escala);
    p.setXYZ(i, v.x, v.y, v.z);
    if (uz < -0.15) { if (modo === 'pelo' && uy < -0.25) uv.setXY(i, 0.5, 0.005); else uv.setXY(i, ux > 0 ? 0.99 : 0.01, 0.99); }
    else uv.setXY(i, (v.x / escala / RX + 1) / 2, (v.y / escala / RY + 1) / 2);
  }
  g.computeVertexNormals();
  return g;
}

// Torso: perfil de abajo (cadera) a arriba (cuello), girado; frente en +z
const PERFIL: [number, number][] = [[0.15, -0.8], [0.148, -0.7], [0.137, -0.6], [0.134, -0.55], [0.148, -0.46], [0.16, -0.4], [0.17, -0.335], [0.177, -0.29], [0.168, -0.258], [0.125, -0.228], [0.078, -0.208], [0.046, -0.192]];
const PROF = 0.62;
function geometriaTorso(extra = 0, pliegues = false) {
  const pts = PERFIL.map(([r, y]) => new THREE.Vector2(r + extra, y));
  const g = new THREE.LatheGeometry(pts, 128, Math.PI, Math.PI * 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i);
    const y = p.getY(i);
    if (pliegues && y < -0.44) { const a = Math.atan2(x, z); const k = 1 + 0.012 * Math.sin(a * 9 + y * 22) * Math.min(1, (-0.44 - y) * 6); x *= k; z *= k; }
    if (z > 0) z += 0.05 * (g2((x + 0.062) / 0.05, (y + 0.405) / 0.05) + g2((x - 0.062) / 0.05, (y + 0.405) / 0.05));
    p.setXYZ(i, x, y, z * PROF);
  }
  g.computeVertexNormals();
  return g;
}
const radioTorso = (a: number, y: number) => {
  let r = PERFIL[0][0];
  for (let i = 0; i < PERFIL.length - 1; i++) {
    const [r0, y0] = PERFIL[i], [r1, y1] = PERFIL[i + 1];
    if (y >= y0 && y <= y1) r = r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  if (y > PERFIL[PERFIL.length - 1][1]) r = 0.045;
  if (y < PERFIL[0][1]) r = PERFIL[0][0];
  const s = Math.sin(a), c = Math.cos(a);
  return 1 / Math.sqrt((s / r) ** 2 + (c / (r * PROF)) ** 2);
};

// Mechones de pelo largo con ondas
function geometriaPelo() {
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const geos: THREE.BufferGeometry[] = [];
  const enCabeza = (a: number, e: number, k: number) => new THREE.Vector3(RX * k * Math.cos(e) * Math.sin(a), RY * k * Math.sin(e), RZ * k * Math.cos(e) * Math.cos(a));
  const angulos: number[] = [];
  // Delante: flequillo cortina que enmarca la cara y cae sobre el pecho
  for (let i = 0; i < 110; i++) angulos.push((0.95 + rnd() * 0.5) * (i % 2 ? 1 : -1));
  // Lados y espalda (las orejas quedan despejadas para ver los pendientes)
  for (let i = 0; i < 300; i++) angulos.push((1.85 + rnd() * 1.29) * (i % 2 ? 1 : -1));
  for (const a0 of angulos) {
    const lado = Math.sign(a0), abs = Math.abs(a0);
    const delante = abs < 1.5;
    const largo = -0.46 - rnd() * 0.16;
    const fase = rnd() * Math.PI * 2, vol = 0.004 + rnd() * 0.016;
    const pts: THREE.Vector3[] = [];
    if (delante) {
      // Sale de la raya, pasa por encima de la frente (por la línea del pelo) y baja por fuera de la cara
      pts.push(enCabeza(lado * (0.06 + rnd() * 0.08), 1.3, 1.035));
      pts.push(enCabeza(lado * (0.35 + rnd() * 0.15), 1.02, 1.05));
      pts.push(enCabeza(a0, 0.78, 1.07));
      pts.push(enCabeza(a0 + lado * 0.08, 0.4, 1.1 + vol));
      pts.push(enCabeza(a0 + lado * 0.12, 0.02, 1.15 + vol));
    } else {
      pts.push(enCabeza(a0 * 0.9, 1.15 + rnd() * 0.3, 1.035));
      pts.push(enCabeza(a0, 0.7, 1.07));
      pts.push(enCabeza(a0, 0.3, 1.1 + vol));
      pts.push(enCabeza(a0, -0.05, 1.14 + vol));
    }
    for (let y = -0.07; y >= largo; y -= 0.04) {
      const t = Math.min(1, (-0.07 - y) / 0.45);
      let a = delante ? a0 + lado * 0.12 : a0;
      if (delante && y < -0.15) a = lado * (Math.abs(a) + (0.62 - Math.abs(a)) * Math.min(1, (-0.15 - y) / 0.18));
      const rCabeza = y > -0.11 ? Math.hypot(RX * Math.sin(a), RZ * Math.cos(a)) * 1.15 : 0;
      const r = Math.max(rCabeza, radioTorso(a, y - OFF) + 0.01) + vol + t * 0.024;
      const onda = 0.02 * t * Math.sin(y * 24 + fase);
      const px = Math.sin(a) * r + Math.cos(a) * onda, pz = Math.cos(a) * r - Math.sin(a) * onda;
      pts.push(new THREE.Vector3(px, y, pz));
    }
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    geos.push(new THREE.TubeGeometry(curva, 56, 0.0042 + rnd() * 0.0022, 5, false));
  }
  // Masa de pelo por detrás para dar volumen y que no se vea el fondo entre mechones
  const perfil = [[0.075, 0.06], [0.088, 0], [0.09, -0.08], [0.12, -0.16], [0.17, -0.26], [0.19, -0.36], [0.195, -0.46], [0.19, -0.56]].map(([r, y]) => new THREE.Vector2(r, y));
  const masa = new THREE.LatheGeometry(perfil, 64, Math.PI * 0.62, Math.PI * 0.76);
  const mp = masa.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < mp.count; i++) {
    const y = mp.getY(i), a = Math.atan2(mp.getX(i), mp.getZ(i));
    const k = 1 + 0.06 * Math.sin(a * 14 + y * 10) * Math.min(1, -y * 3);
    mp.setXYZ(i, mp.getX(i) * k * (RX / 0.074), y, mp.getZ(i) * k * 0.78);
  }
  masa.computeVertexNormals();
  geos.push(masa);
  const g = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  return g;
}

function capsula(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 8, 24), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

function estrella(r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * rr, y = -Math.sin(a) * rr;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 2 });
}

// Recorte del escote en la textura alfa de la prenda (blanco = tela)
function pintarEscote(c: HTMLCanvasElement, escote: Escote, manga: Manga) {
  const x = c.getContext('2d')!, W = c.width, H = c.height;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#000';
  const cx = W / 2;
  x.beginPath();
  if (escote === 'V') { x.moveTo(cx - W * 0.075, 0); x.lineTo(cx, H * 0.36); x.lineTo(cx + W * 0.075, 0); }
  else if (escote === 'R') { x.ellipse(cx, 0, W * 0.07, H * 0.1, 0, 0, Math.PI); }
  else { x.ellipse(cx, 0, W * 0.2, H * 0.05, 0, 0, Math.PI); x.ellipse(0, 0, W * 0.2, H * 0.05, 0, 0, Math.PI); x.ellipse(W, 0, W * 0.2, H * 0.05, 0, 0, Math.PI); }
  x.fill();
  // Espalda: escote pequeño
  x.beginPath(); x.ellipse(0, 0, W * 0.06, H * 0.05, 0, 0, Math.PI * 2); x.ellipse(W, 0, W * 0.06, H * 0.05, 0, 0, Math.PI * 2); x.fill();
  if (manga === 'sin' && escote !== 'B') {
    // Sisas: se ve el hombro, quedan tirantes anchos
    for (const u of [0.25, 0.75]) { x.beginPath(); x.ellipse(W * u, 0, W * 0.1, H * 0.075, 0, 0, Math.PI); x.fill(); }
  }
}

const TEJIDOS: Record<Tejido, Partial<THREE.MeshPhysicalMaterialParameters>> = {
  mate: { roughness: 0.88, sheen: 0.15, sheenRoughness: 0.9, clearcoat: 0 },
  saten: { roughness: 0.3, sheen: 0.9, sheenRoughness: 0.28, clearcoat: 0.35, clearcoatRoughness: 0.25 },
  terciopelo: { roughness: 1, sheen: 1, sheenRoughness: 0.75, clearcoat: 0 },
};

export class EscenaAvatar {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 20);
  private controls: OrbitControls;
  private estado: EstadoAvatar = { ...ESTADO_INICIAL };
  private telaMat: THREE.MeshPhysicalMaterial;
  private metalMat: THREE.MeshStandardMaterial;
  private caraCanvas = document.createElement('canvas');
  private caraTex: THREE.CanvasTexture;
  private resalteCanvas = document.createElement('canvas');
  private resalteTex: THREE.CanvasTexture;
  private resalteMat: THREE.MeshBasicMaterial;
  private escoteCanvas = document.createElement('canvas');
  private escoteTex: THREE.CanvasTexture;
  private reflejo: THREE.PointLight;
  private mangas: THREE.Mesh[] = [];
  private objetivo = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
  private ro: ResizeObserver;
  private reloj = new THREE.Clock();
  private parado = 0;
  private ficha = 0;

  constructor(private canvas: HTMLCanvasElement, inicial: Partial<EstadoAvatar> = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;

    // Luces de estudio
    this.scene.add(new THREE.HemisphereLight('#fff6f0', '#3b2a31', 0.6));
    const clave = new THREE.DirectionalLight('#fff3e6', 2.4); clave.position.set(0.7, 0.9, 1.3); this.scene.add(clave);
    const relleno = new THREE.DirectionalLight('#e6ecff', 0.7); relleno.position.set(-1.1, 0.2, 0.7); this.scene.add(relleno);
    const contra = new THREE.DirectionalLight('#ffffff', 1.6); contra.position.set(-0.3, 0.7, -1.3); this.scene.add(contra);
    this.reflejo = new THREE.PointLight('#ffffff', 0.12, 0.5, 2); this.reflejo.position.set(0, -0.2, 0.16); this.scene.add(this.reflejo);

    // Texturas
    this.caraCanvas.width = this.caraCanvas.height = 1024;
    this.caraTex = new THREE.CanvasTexture(this.caraCanvas); this.caraTex.colorSpace = THREE.SRGBColorSpace; this.caraTex.anisotropy = 4;
    this.resalteCanvas.width = this.resalteCanvas.height = 512;
    this.resalteTex = new THREE.CanvasTexture(this.resalteCanvas);
    this.escoteCanvas.width = 512; this.escoteCanvas.height = 256;
    this.escoteTex = new THREE.CanvasTexture(this.escoteCanvas);
    const peloCanvas = document.createElement('canvas'); peloCanvas.width = peloCanvas.height = 512;
    const peloTex = new THREE.CanvasTexture(peloCanvas);
    pintarSVG(svgMascaraPelo(), peloCanvas).then(() => { peloTex.needsUpdate = true; });

    // Materiales
    const piel = new THREE.MeshPhysicalMaterial({ color: SKIN, roughness: 0.6, sheen: 0.35, sheenColor: new THREE.Color('#ffb4a2'), sheenRoughness: 0.6, clearcoat: 0.05 });
    const cara = new THREE.MeshPhysicalMaterial({ map: this.caraTex, roughness: 0.58, sheen: 0.35, sheenColor: new THREE.Color('#ffb4a2'), sheenRoughness: 0.6, clearcoat: 0.08, clearcoatRoughness: 0.5 });
    const pelo = new THREE.MeshPhysicalMaterial({ color: '#2f211b', roughness: 0.5, sheen: 0.8, sheenColor: new THREE.Color('#6b4a36'), sheenRoughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.35 });
    const casco = pelo.clone(); casco.alphaMap = peloTex; casco.alphaTest = 0.5; casco.side = THREE.DoubleSide;
    this.telaMat = new THREE.MeshPhysicalMaterial({ color: '#6D1A36', side: THREE.DoubleSide, alphaMap: this.escoteTex, alphaTest: 0.5 });
    this.metalMat = new THREE.MeshStandardMaterial({ color: '#dfe2e8', metalness: 1, roughness: 0.16 });
    this.resalteMat = new THREE.MeshBasicMaterial({ map: this.resalteTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, color: '#c27d8f' });

    // Cabeza, rasgos y pelo
    const cabeza = new THREE.Group();
    cabeza.add(new THREE.Mesh(geometriaCabeza(), cara));
    const brillo = new THREE.Mesh(geometriaCabeza(1.002), this.resalteMat); brillo.renderOrder = 2; cabeza.add(brillo);
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), piel.clone()); (nariz.material as THREE.MeshPhysicalMaterial).color.set('#CF9E80');
    nariz.scale.set(0.0072, 0.017, 0.0085); nariz.position.set(0, -0.022, 0.0835); nariz.rotation.x = -0.32; cabeza.add(nariz);
    for (const s of [-1, 1]) {
      const oreja = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), piel);
      oreja.scale.set(0.007, 0.022, 0.014); oreja.position.set(s * RX * 0.97, -0.008, -0.006); cabeza.add(oreja);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0027, 12, 48), this.metalMat);
      aro.position.set(s * (RX + 0.006), -0.045, 0); aro.rotation.y = Math.PI / 2; cabeza.add(aro);
    }
    cabeza.add(new THREE.Mesh(geometriaCabeza(1.045, 'pelo'), casco));
    cabeza.add(new THREE.Mesh(geometriaPelo(), pelo));
    this.scene.add(cabeza);

    // Cuello, torso, prenda y brazos
    const cuerpo = new THREE.Group(); cuerpo.position.y = OFF; this.scene.add(cuerpo);
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.16, 32), piel); cuello.position.set(0, -0.15, -0.01); cuerpo.add(cuello);
    cuerpo.add(new THREE.Mesh(geometriaTorso(), piel));
    cuerpo.add(new THREE.Mesh(geometriaTorso(0.0035, true), this.telaMat));
    const brazos: [THREE.Vector3, THREE.Vector3, number][] = [];
    for (const s of [-1, 1]) {
      brazos.push([new THREE.Vector3(s * 0.163, -0.285, -0.005), new THREE.Vector3(s * 0.2, -0.54, -0.012), 0.031]);
      brazos.push([new THREE.Vector3(s * 0.2, -0.54, -0.012), new THREE.Vector3(s * 0.212, -0.79, 0.03), 0.027]);
    }
    for (const [a, b, r] of brazos) {
      cuerpo.add(capsula(a, b, r, piel));
      const m = capsula(a, b, r * 1.14, this.telaMat); this.mangas.push(m); cuerpo.add(m);
    }

    // Collar con estrella
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0011, 8, 96), this.metalMat);
    collar.rotation.x = Math.PI / 2 - 0.35; collar.scale.set(1, 0.72, 1); collar.position.set(0, -0.222, 0.006); cuerpo.add(collar);
    const colgante = new THREE.Mesh(estrella(0.009), this.metalMat); colgante.position.set(0, -0.258, 0.058); colgante.rotation.x = -0.35; cuerpo.add(colgante);

    // Cámara y controles
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, rotateSpeed: 0.75, minDistance: 0.3, maxDistance: 2.4, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.64, autoRotateSpeed: 0.9 });
    this.controls.addEventListener('start', () => { this.controls.autoRotate = false; this.parado = 0; });
    this.controls.addEventListener('end', () => { this.parado = performance.now(); });

    this.ro = new ResizeObserver(() => this.redimensionar());
    this.ro.observe(canvas.parentElement ?? canvas);
    this.actualizar({ ...inicial }, true);
    this.camera.position.copy(this.objetivo.pos); this.controls.target.copy(this.objetivo.mira);
    this.renderer.setAnimationLoop(() => this.fotograma());
  }

  private redimensionar() {
    const el = this.canvas.parentElement ?? this.canvas;
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h > 1 ? 22 : 26;
    this.camera.updateProjectionMatrix();
  }

  actualizar(p: Partial<EstadoAvatar>, forzar = false) {
    const antes = this.estado;
    const e = (this.estado = { ...this.estado, ...p });
    const tejido = TEJIDOS[e.tejido];
    this.telaMat.setValues({ color: new THREE.Color(e.prenda), sheenColor: new THREE.Color(e.prenda).lerp(new THREE.Color('#ffffff'), e.tejido === 'terciopelo' ? 0.35 : 0.55), ...tejido });
    this.telaMat.needsUpdate = true;
    this.reflejo.color.set(e.prenda);
    this.metalMat.color.set(e.metal === 'oro' ? '#e9c46f' : '#e1e4ea');
    this.mangas.forEach((m) => (m.visible = e.manga === 'larga'));
    if (forzar || antes.escote !== e.escote || antes.manga !== e.manga) { pintarEscote(this.escoteCanvas, e.escote, e.manga); this.escoteTex.needsUpdate = true; }
    if (forzar || antes.labio !== e.labio || JSON.stringify(antes.maquillaje) !== JSON.stringify(e.maquillaje)) {
      const yo = ++this.ficha;
      pintarSVG(svgCara(e.maquillaje, e.labio), this.caraCanvas).then(() => { if (yo === this.ficha) this.caraTex.needsUpdate = true; });
    }
    if (forzar || antes.resalte.join() !== e.resalte.join()) {
      if (e.resalte.length) pintarSVG(svgResalte(e.resalte), this.resalteCanvas).then(() => { this.resalteTex.needsUpdate = true; });
    }
    if (forzar || antes.encuadre !== e.encuadre) {
      if (e.encuadre === 'cara') { this.objetivo.mira.set(0, -0.012, 0); this.objetivo.pos.set(0.14, 0.0, 0.66); }
      else { this.objetivo.mira.set(0, -0.165, 0); this.objetivo.pos.set(0.26, -0.09, 1.42); }
      this.parado = -1;
    }
    this.controls.autoRotate = e.girar && this.parado !== 0;
  }

  private fotograma() {
    const t = this.reloj.getElapsedTime();
    if (this.parado === -1) {
      this.camera.position.lerp(this.objetivo.pos, 0.08);
      this.controls.target.lerp(this.objetivo.mira, 0.08);
      if (this.camera.position.distanceTo(this.objetivo.pos) < 0.002) this.parado = performance.now();
    } else if (this.estado.girar && this.parado > 0 && performance.now() - this.parado > 3500) {
      this.controls.autoRotate = true;
    }
    this.resalteMat.opacity = this.estado.resalte.length ? 0.32 + 0.26 * Math.sin(t * 3.2) : 0;
    this.reflejo.intensity = 0.1 + 0.08 * new THREE.Color(this.estado.prenda).getHSL({ h: 0, s: 0, l: 0 }).s;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  destruir() {
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((x) => x.dispose());
    });
    [this.caraTex, this.resalteTex, this.escoteTex].forEach((t) => t.dispose());
    this.renderer.dispose();
  }
}
