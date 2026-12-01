// Escena 3D del avatar (React Three Fiber + drei): estudio fotográfico con luz principal, relleno y contraluz,
// un entorno de paneles de luz (sin descargas: se genera aquí) para los reflejos, sombras y cámara orbital
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { OrbitControls as OC } from 'three-stdlib';
import type { ReactNode } from 'react';

export type EscenaRef = { vista: (grados: number) => void };

export const Escena = forwardRef<EscenaRef, { children: ReactNode; objetivo?: [number, number, number]; distancia?: number; suelo?: number }>(function Escena({ children, objetivo = [0, -0.02, -0.04], distancia = 0.78, suelo = -0.2 }, ref) {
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
    <Canvas
      shadows dpr={[1, 2]}
      camera={{ position: [objetivo[0], objetivo[1] + 0.01, objetivo[2] + distancia], fov: 24, near: 0.01, far: 10 }}
      gl={{ antialias: true }}
      // Tono neutro: el ACES por defecto oscurece y desatura la piel; este respeta los colores medidos
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; }}
      style={{ touchAction: 'none' }}
    >
      <Environment resolution={128} environmentIntensity={0.4}>
        {/* Caja de luz grande delante y arriba, dos tiras laterales y un rebote cálido desde el suelo */}
        <Lightformer form="rect" intensity={2.2} color="#fff4ea" position={[0.6, 1.4, 2.2]} scale={[2.6, 1.6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#eef1ff" position={[-2.4, 0.4, 0.4]} scale={[0.6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#ffe9dc" position={[2.2, 0.8, -1.6]} scale={[0.5, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#e9c9c0" position={[0, -2, 0.6]} scale={[3, 3, 1]} target={[0, 0, 0]} />
      </Environment>
      <hemisphereLight args={['#fff6f0', '#5a3a40', 0.35]} />
      {/* Luz principal: arriba a la derecha, cálida, la única que proyecta sombra */}
      <directionalLight position={[0.7, 1.1, 1.3]} intensity={2.3} color="#fff0e2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-1.2} shadow-camera-right={1.2} shadow-camera-top={1.2} shadow-camera-bottom={-2} shadow-bias={-0.0003} shadow-normalBias={0.012} />
      {/* Relleno frío y suave por la izquierda */}
      <directionalLight position={[-1.1, 0.3, 0.8]} intensity={0.55} color="#e6ebff" />
      {/* Contraluz: dibuja el borde del pelo y los hombros contra el fondo */}
      <directionalLight position={[-0.5, 1, -1.4]} intensity={1.7} color="#ffe2cc" />
      <directionalLight position={[0.8, 0.4, -1]} intensity={0.7} color="#ffd9c9" />
      {children}
      <ContactShadows position={[0, suelo, 0]} opacity={0.45} scale={1.6} blur={2.6} far={1} color="#3a2026" />
      <OrbitControls ref={controles} target={objetivo} enablePan={false} enableDamping minDistance={0.18} maxDistance={Math.max(2, distancia * 1.6)} />
    </Canvas>
  );
});
