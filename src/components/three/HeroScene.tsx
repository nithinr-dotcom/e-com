"use client";

import { ContactShadows, Float, PresentationControls, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { Gem, Hoops, Pearl, Ring } from "./pieces";
import { Studio } from "./Studio";

function Rig({ children, still }: { children: React.ReactNode; still: boolean }) {
  const ref = useRef<Group>(null);
  // Gentle parallax that follows the pointer.
  useFrame((state, dt) => {
    if (!ref.current || still) return;
    const k = 1 - Math.pow(0.02, dt);
    ref.current.rotation.y += (state.pointer.x * 0.25 - ref.current.rotation.y) * k;
    ref.current.rotation.x += (-state.pointer.y * 0.12 - ref.current.rotation.x) * k;
  });
  return <group ref={ref}>{children}</group>;
}

function Spinner({ children, speed, still }: { children: React.ReactNode; speed: number; still: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current && !still) ref.current.rotation.y += dt * speed;
  });
  return <group ref={ref}>{children}</group>;
}

export default function HeroScene({ active, still }: { active: boolean; still: boolean }) {
  const f = still ? 0 : 1;
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.2, 7], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Studio />
      <Rig still={still}>
        <PresentationControls
          global={false}
          cursor
          snap
          speed={1.4}
          rotation={[0, 0, 0]}
          polar={[-0.3, 0.3]}
          azimuth={[-0.9, 0.9]}
        >
          {/* Centrepiece: pink-stone solitaire */}
          <Float speed={1.6 * f} rotationIntensity={0.25 * f} floatIntensity={0.6 * f}>
            <Spinner speed={0.35} still={still}>
              <Ring stone="pink" variant="halo" rotation={[0.2, 0, 0]} position={[0, -0.35, 0]} scale={0.82} />
            </Spinner>
          </Float>
        </PresentationControls>

        <Float speed={2 * f} rotationIntensity={0.8 * f} floatIntensity={1.2 * f}>
          <Hoops stone="none" scale={0.5} position={[-1.55, 1.45, -1.4]} rotation={[0.3, 0.6, 0.2]} />
        </Float>
        <Float speed={2.4 * f} floatIntensity={1.4 * f}>
          <Pearl scale={0.4} position={[1.75, 1.05, -0.6]} />
        </Float>
        <Float speed={1.8 * f} floatIntensity={1 * f}>
          <Pearl scale={0.26} position={[-1.6, -1.35, 0.4]} />
        </Float>
        <Float speed={2.2 * f} rotationIntensity={2 * f} floatIntensity={1.2 * f}>
          <Gem stone="zircon" scale={0.3} position={[1.55, -1.05, 0.6]} rotation={[0.4, 0, 0.3]} />
        </Float>
        <Float speed={2.6 * f} rotationIntensity={2 * f} floatIntensity={1.5 * f}>
          <Gem stone="pink" scale={0.2} position={[-1.9, -0.1, 0.3]} rotation={[-0.3, 0, 0.5]} />
        </Float>
        <Float speed={2 * f} rotationIntensity={2 * f} floatIntensity={1 * f}>
          <Gem stone="emerald" scale={0.16} position={[2.35, 0.1, -1.4]} />
        </Float>
      </Rig>

      <Sparkles count={60} scale={[7, 4.5, 3]} size={2.4} speed={0.25 * f} opacity={0.8} color="#fff1d6" />
      <ContactShadows position={[0, -2.05, 0]} opacity={0.28} scale={9} blur={2.8} far={4} color="#9c4f5a" />
    </Canvas>
  );
}
