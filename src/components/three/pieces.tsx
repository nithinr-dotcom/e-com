"use client";

// Procedural 3D jewellery: everything is built from geometry in code, so there
// are no model files to download. Swap any piece for a real GLB later.

import { useMemo } from "react";
import * as THREE from "three";
import type { Product } from "@/lib/products";

export type Tone = "gold" | "rose";
export type Stone = NonNullable<Product["stone"]> | "pink";

export const stoneColor: Record<Exclude<Stone, "none" | "pearl">, string> = {
  zircon: "#ffffff",
  emerald: "#1f9d6b",
  ruby: "#d0204a",
  pink: "#f59ab4",
};

// ---- Materials --------------------------------------------------------------

// Materials are shared singletons: chains have 100+ links, and one material
// per link would be wasteful. <primitive> attachments are never auto-disposed.
const cache = new Map<string, THREE.Material>();
function shared<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key) as T | undefined;
  if (!m) cache.set(key, (m = make()));
  return m;
}

export function GoldMaterial({ tone = "gold" }: { tone?: Tone }) {
  const m = shared(`gold-${tone}`, () =>
    new THREE.MeshPhysicalMaterial({
      color: tone === "rose" ? "#f0b9a3" : "#f1cc85",
      metalness: 1,
      roughness: 0.14,
      clearcoat: 0.4,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.5,
    }),
  );
  return <primitive object={m} attach="material" />;
}

export function PearlMaterial() {
  const m = shared("pearl", () =>
    new THREE.MeshPhysicalMaterial({
      color: "#fbf1ea",
      roughness: 0.22,
      metalness: 0,
      sheen: 1,
      sheenColor: new THREE.Color("#ffd6e0"),
      sheenRoughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
      iridescence: 0.55,
      iridescenceIOR: 1.3,
      envMapIntensity: 1.2,
    }),
  );
  return <primitive object={m} attach="material" />;
}

function GemMaterial({ color, cheap = false }: { color: string; cheap?: boolean }) {
  if (cheap) {
    // Small accent stones: no transmission pass, still sparkly.
    const m = shared(`accent-${color}`, () =>
      new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.02, flatShading: true, envMapIntensity: 3 }),
    );
    return <primitive object={m} attach="material" />;
  }
  return (
    <meshPhysicalMaterial
      color={color}
      transmission={1}
      thickness={0.6}
      roughness={0}
      ior={2.2}
      specularIntensity={1}
      envMapIntensity={2.5}
      flatShading
      attenuationColor={color}
      attenuationDistance={1.2}
    />
  );
}

// ---- Shapes -----------------------------------------------------------------

/** A brilliant-cut silhouette: pointed pavilion, girdle, flat table. */
function useBrilliant() {
  return useMemo(() => {
    const pts = [
      new THREE.Vector2(0, -0.62),
      new THREE.Vector2(0.5, -0.02),
      new THREE.Vector2(0.5, 0.04),
      new THREE.Vector2(0.32, 0.26),
      new THREE.Vector2(0, 0.26),
    ];
    return new THREE.LatheGeometry(pts, 10);
  }, []);
}

export function Gem({ stone = "zircon", cheap = false, ...props }: { stone?: Exclude<Stone, "none" | "pearl">; cheap?: boolean } & React.ComponentProps<"group">) {
  const geo = useBrilliant();
  // Clear stones read better as faceted mirrors than as see-through glass on a pale page.
  const mirror = cheap || stone === "zircon";
  return (
    <group {...props}>
      <mesh geometry={geo} castShadow>
        <GemMaterial color={stone === "zircon" ? "#eef0ff" : stoneColor[stone]} cheap={mirror} />
      </mesh>
    </group>
  );
}

export function Pearl(props: React.ComponentProps<"group">) {
  return (
    <group {...props}>
      <mesh castShadow>
        <sphereGeometry args={[0.5, 64, 64]} />
        <PearlMaterial />
      </mesh>
    </group>
  );
}

function StoneOrPearl({ stone, size = 1, tone, ...props }: { stone: Stone; size?: number; tone?: Tone } & React.ComponentProps<"group">) {
  if (stone === "none") return null;
  if (stone === "pearl") return <Pearl scale={size * 0.75} {...props} />;
  return (
    <group {...props}>
      <Gem stone={stone} scale={size * 0.5} />
      {/* four-prong basket */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.2 * size, -0.05 * size, Math.sin(a) * 0.2 * size]}>
            <cylinderGeometry args={[0.025 * size, 0.03 * size, 0.3 * size, 8]} />
            <GoldMaterial tone={tone} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Solitaire / halo / signet / twist ring, standing upright. */
export function Ring({
  stone = "zircon",
  tone = "gold",
  variant = "solitaire",
  ...props
}: { stone?: Stone; tone?: Tone; variant?: "solitaire" | "halo" | "signet" | "twist" } & React.ComponentProps<"group">) {
  const twist = useMemo(() => {
    if (variant !== "twist") return null;
    class Strand extends THREE.Curve<THREE.Vector3> {
      constructor(private phase: number) {
        super();
      }
      getPoint(t: number, target = new THREE.Vector3()) {
        const a = t * Math.PI * 2;
        const r = 0.055;
        const n = 36;
        const R = 1 + r * Math.cos(n * a + this.phase);
        return target.set(R * Math.cos(a), R * Math.sin(a), r * Math.sin(n * a + this.phase));
      }
    }
    return [0, Math.PI].map((p) => new THREE.TubeGeometry(new Strand(p), 720, 0.05, 8, true));
  }, [variant]);

  return (
    <group {...props}>
      {twist ? (
        twist.map((g, i) => (
          <mesh key={i} geometry={g} castShadow>
            <GoldMaterial tone={tone} />
          </mesh>
        ))
      ) : (
        <mesh castShadow>
          <torusGeometry args={[1, variant === "signet" ? 0.15 : 0.11, 48, 180]} />
          <GoldMaterial tone={tone} />
        </mesh>
      )}

      {variant === "signet" && (
        <mesh position={[0, 1.1, 0]} scale={[0.42, 0.16, 0.34]}>
          <sphereGeometry args={[1, 48, 32]} />
          <GoldMaterial tone={tone} />
        </mesh>
      )}

      {(variant === "solitaire" || variant === "halo") && stone !== "none" && (
        <StoneOrPearl stone={stone} tone={tone} size={variant === "halo" ? 0.9 : 1} position={[0, 1.33, 0]} />
      )}

      {variant === "halo" &&
        Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <Gem key={i} stone="zircon" cheap scale={0.12} position={[Math.cos(a) * 0.36, 1.34 + Math.sin(a) * 0.02, Math.sin(a) * 0.36]} />
          );
        })}
    </group>
  );
}

/** A pair of hoops (or huggies) with optional drops. */
export function Hoops({ stone = "none", tone = "gold", huggie = true, ...props }: { stone?: Stone; tone?: Tone; huggie?: boolean } & React.ComponentProps<"group">) {
  return (
    <group {...props}>
      {[-0.75, 0.75].map((x, i) => (
        <group key={x} position={[x, 0, 0]} rotation={[0, i ? -0.5 : 0.5, 0]}>
          {stone === "pearl" ? (
            <Pearl scale={0.6} />
          ) : (
            <mesh castShadow>
              <torusGeometry args={[0.5, huggie ? 0.13 : 0.05, 40, 120]} />
              <GoldMaterial tone={tone} />
            </mesh>
          )}
          {stone !== "none" && stone !== "pearl" && <Gem stone={stone} scale={0.32} position={[0, -0.8, 0]} rotation={[Math.PI, 0, 0]} />}
        </group>
      ))}
    </group>
  );
}

function useChain(curve: THREE.Curve<THREE.Vector3>, links: number, size = 0.05) {
  return useMemo(() => {
    const out: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
    for (let i = 0; i < links; i++) {
      const t = i / (links - 1);
      const p = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), tangent);
      if (i % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
      out.push({ p, q });
    }
    return { out, size };
  }, [curve, links, size]);
}

function Chain({ curve, links, tone, size = 0.05 }: { curve: THREE.Curve<THREE.Vector3>; links: number; tone?: Tone; size?: number }) {
  const { out } = useChain(curve, links, size);
  const link = useMemo(() => new THREE.TorusGeometry(size, size * 0.32, 8, 20), [size]);
  return (
    <group>
      {out.map(({ p, q }, i) => (
        <mesh key={i} position={p} quaternion={q} geometry={link}>
          <GoldMaterial tone={tone} />
        </mesh>
      ))}
    </group>
  );
}

function Crescent({ tone }: { tone?: Tone }) {
  const geo = useMemo(() => {
    // Outer circle minus an offset inner circle, traced between their two
    // intersection points so the shape stays a clean, closed crescent.
    const R = 0.45, r = 0.4, cx = 0.2, cy = 0.14;
    const d = Math.hypot(cx, cy);
    const a = (R * R - r * r + d * d) / (2 * d);
    const h = Math.sqrt(R * R - a * a);
    const ux = cx / d, uy = cy / d;
    const p1 = { x: a * ux - h * uy, y: a * uy + h * ux };
    const p2 = { x: a * ux + h * uy, y: a * uy - h * ux };
    const s = new THREE.Shape();
    s.absarc(0, 0, R, Math.atan2(p1.y, p1.x), Math.atan2(p2.y, p2.x), false);
    s.absarc(cx, cy, r, Math.atan2(p2.y - cy, p2.x - cx), Math.atan2(p1.y - cy, p1.x - cx), true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 6, curveSegments: 64 });
    g.center();
    return g;
  }, []);
  return (
    <mesh geometry={geo} castShadow>
      <GoldMaterial tone={tone} />
    </mesh>
  );
}

/** Pendant necklace: a U-shaped chain with a crescent, pearl or gem. */
export function PendantNecklace({ stone = "none", tone = "gold", layered = false, ...props }: { stone?: Stone; tone?: Tone; layered?: boolean } & React.ComponentProps<"group">) {
  const curves = useMemo(() => {
    const make = (depth: number, width: number) =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-width, 1.4, -0.4),
        new THREE.Vector3(-width * 0.8, 0.2, 0),
        new THREE.Vector3(0, -depth, 0.15),
        new THREE.Vector3(width * 0.8, 0.2, 0),
        new THREE.Vector3(width, 1.4, -0.4),
      ]);
    return [make(0.85, 1.3), make(1.25, 1.5)];
  }, []);
  return (
    <group {...props}>
      <Chain curve={curves[0]} links={90} tone={tone} size={0.045} />
      {layered && <Chain curve={curves[1]} links={110} tone={tone} size={0.06} />}
      <group position={[0, -1.25, 0.15]}>
        {stone === "none" ? <Crescent tone={tone} /> : <StoneOrPearl stone={stone} tone={tone} size={0.9} rotation={[Math.PI, 0, 0]} />}
      </group>
    </group>
  );
}

/** Tennis bracelet (stones all round) or chain bracelet with a heart. */
export function Bracelet({ stone = "zircon", tone = "gold", ...props }: { stone?: Stone; tone?: Tone } & React.ComponentProps<"group">) {
  const n = 26;
  return (
    <group {...props}>
      <mesh>
        <torusGeometry args={[1.2, 0.06, 24, 160]} />
        <GoldMaterial tone={tone} />
      </mesh>
      {stone === "zircon"
        ? Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2;
            return (
              <Gem key={i} stone="zircon" cheap scale={0.24} position={[Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.08]} rotation={[Math.PI / 2, 0, 0]} />
            );
          })
        : stone !== "none" && (
            <Heart color={stone === "pearl" ? "#fbf1ea" : stoneColor[stone as keyof typeof stoneColor] ?? "#d0204a"} position={[0, -1.45, 0.05]} />
          )}
    </group>
  );
}

function Heart({ color, ...props }: { color: string } & React.ComponentProps<"group">) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.3);
    s.bezierCurveTo(-0.45, 0, -0.3, 0.35, 0, 0.18);
    s.bezierCurveTo(0.3, 0.35, 0.45, 0, 0, -0.3);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 6, curveSegments: 48 });
    g.center();
    return g;
  }, []);
  return (
    <group {...props}>
      <mesh geometry={geo}>
        <GemMaterial color={color} />
      </mesh>
    </group>
  );
}

/** Anklet: fine chain with satellite beads. */
export function Anklet({ tone = "gold", ...props }: { tone?: Tone } & React.ComponentProps<"group">) {
  const curve = useMemo(() => new THREE.EllipseCurve(0, 0, 1.4, 0.9, 0, Math.PI * 2, false, 0), []);
  const curve3 = useMemo(() => {
    const pts = curve.getPoints(200).map((p) => new THREE.Vector3(p.x, p.y, 0));
    return new THREE.CatmullRomCurve3(pts, true);
  }, [curve]);
  return (
    <group {...props}>
      <Chain curve={curve3} links={140} tone={tone} size={0.04} />
      {Array.from({ length: 14 }, (_, i) => {
        const p = curve3.getPoint(i / 14);
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.07, 24, 24]} />
            <GoldMaterial tone={tone} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Picks a 3D model for a product from its category, stone and slug. */
export function PieceForProduct({ product }: { product: Pick<Product, "category" | "stone" | "slug"> }) {
  const stone = (product.stone ?? "none") as Stone;
  const s = product.slug;
  switch (product.category) {
    case "rings":
      return (
        <Ring
          stone={stone}
          variant={s.includes("signet") ? "signet" : s.includes("twist") ? "twist" : s.includes("halo") ? "halo" : "solitaire"}
          rotation={[0.15, 0, 0]}
        />
      );
    case "earrings":
      return <Hoops stone={stone} huggie={stone === "none"} scale={1.3} />;
    case "necklaces":
      return <PendantNecklace stone={stone} layered={s.includes("layered")} position={[0, 0.3, 0]} />;
    case "bracelets":
      return <Bracelet stone={stone} rotation={[-0.5, 0, 0]} />;
    case "anklets":
      return <Anklet rotation={[-0.6, 0, 0]} />;
  }
}
