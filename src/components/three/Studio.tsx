"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Soft studio lighting built from light panels: no HDR file is downloaded.
 * Warm and blush panels give the gold a rosy, flattering glow.
 */
export function Studio() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} color="#fff4e8" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#2a1d22"]} />
        <Lightformer intensity={2.2} position={[0, 5, -2]} scale={[12, 2, 1]} color="#fff6ea" />
        <Lightformer intensity={1.6} rotation-y={Math.PI / 2} position={[-6, 1, 0]} scale={[12, 3, 1]} color="#ffd9e2" />
        <Lightformer intensity={1.6} rotation-y={-Math.PI / 2} position={[6, 1, 0]} scale={[12, 3, 1]} color="#ffeccc" />
        <Lightformer form="ring" intensity={4} position={[0, 0.5, 6]} scale={3} color="#ffffff" />
        <Lightformer intensity={0.8} position={[0, -4, 2]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#f7c8d0" />
      </Environment>
    </>
  );
}
