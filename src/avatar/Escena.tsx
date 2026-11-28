// Escena 3D del avatar (React Three Fiber + drei): luz suave de estudio, sombras y cámara orbital
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { OrbitControls as OC } from 'three-stdlib';
import type { ReactNode } from 'react';

export type EscenaRef = { vista: (grados: number) => void };

export const Escena = forwardRef<EscenaRef, { children: ReactNode; objetivo?: [number, number, number]; distancia?: number }>(function Escena({ children, objetivo = [0, -0.02, -0.04], distancia = 0.78 }, ref) {
  const controles = useRef<OC>(null);
  const vista = (grados: number) => {
    const c = controles.current; if (!c) return;
    const a = (grados * Math.PI) / 180;
    c.object.position.set(objetivo[0] + Math.sin(a) * distancia, objetivo[1] + 0.01, objetivo[2] + Math.cos(a) * distancia);
    c.target.set(...objetivo); c.update();
  };
  // Encuadre de frente en cuanto los controles están listos
  // (además, se fuerza a R3F a medir su contenedor: si se monta durante una transición, lo mide a 0 y no pinta)
  useEffect(() => {
    const ts = [60, 300, 900].map((ms) => setTimeout(() => { window.dispatchEvent(new Event('resize')); vista(0); }, ms));
    return () => ts.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, () => ({
    // Coloca la cámara alrededor de la cabeza: 0 = de frente, 90 = perfil, 180 = de espaldas
    vista: (grados) => {
      const c = controles.current; if (!c) return;
      const a = (grados * Math.PI) / 180;
      c.object.position.set(objetivo[0] + Math.sin(a) * distancia, objetivo[1] + 0.01, objetivo[2] + Math.cos(a) * distancia);
      c.target.set(...objetivo); c.update();
    },
  }));
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [objetivo[0], objetivo[1] + 0.01, objetivo[2] + distancia], fov: 24, near: 0.01, far: 10 }} gl={{ antialias: true }} style={{ touchAction: 'none' }}>
      <hemisphereLight args={['#fff6f0', '#4a3238', 0.75]} />
      <directionalLight position={[0.6, 0.8, 1.2]} intensity={2.1} color="#fff1e4" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-1, 0.2, 0.6]} intensity={0.6} color="#e8ecff" />
      <directionalLight position={[-0.3, 0.6, -1.2]} intensity={1.2} color="#ffe6d2" />
      {children}
      <ContactShadows position={[0, -0.2, 0]} opacity={0.35} scale={1} blur={2.4} far={0.4} />
      <OrbitControls ref={controles} target={objetivo} enablePan={false} enableDamping minDistance={0.18} maxDistance={2} />
    </Canvas>
  );
});
