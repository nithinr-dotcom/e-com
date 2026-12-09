"use client";

import { ContactShadows, Float, OrbitControls, Sparkles } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { Product } from "@/lib/products";
import { PieceForProduct } from "./pieces";
import { Studio } from "./Studio";

export default function ProductScene({
  product,
  active,
  still,
}: {
  product: Pick<Product, "category" | "stone" | "slug">;
  active: boolean;
  still: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.3, 6.2], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <Studio />
      <Float speed={still ? 0 : 1.4} rotationIntensity={0.15} floatIntensity={still ? 0 : 0.4}>
        <PieceForProduct product={product} />
      </Float>
      <Sparkles count={30} scale={[5, 4, 3]} size={2} speed={still ? 0 : 0.2} color="#fff1d6" />
      <ContactShadows position={[0, -2, 0]} opacity={0.25} scale={8} blur={2.6} far={4} color="#9c4f5a" />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={!still}
        autoRotateSpeed={1.2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(2 * Math.PI) / 3}
      />
    </Canvas>
  );
}
