"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Product } from "@/lib/products";

// 3D scenes are client-only, loaded on demand, mounted when near the viewport
// and paused when scrolled away. Reduced-motion users get a still scene.

function Shimmer() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="h-24 w-24 animate-pulse rounded-full bg-gradient-to-br from-[#f7e2c0] via-[#f3d3d6] to-transparent blur-xl" />
    </div>
  );
}

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: Shimmer });
const ProductScene = dynamic(() => import("./ProductScene"), { ssr: false, loading: Shimmer });

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState({ seen: false, visible: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setState((s) => ({ seen: s.seen || e.isIntersecting, visible: e.isIntersecting })),
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

/** `className` must give the box a size (e.g. "absolute inset-0" or "h-96"). */
export function Hero3D({ className = "relative h-full" }: { className?: string }) {
  const [ref, { seen, visible }] = useInView<HTMLDivElement>();
  const still = useReducedMotion();
  return (
    <div ref={ref} className={className}>
      {seen && <HeroScene active={visible} still={still} />}
    </div>
  );
}

export function Product3D({
  product,
  className = "relative h-full",
}: {
  product: Pick<Product, "category" | "stone" | "slug">;
  className?: string;
}) {
  const [ref, { seen, visible }] = useInView<HTMLDivElement>();
  const still = useReducedMotion();
  return (
    <div ref={ref} className={className}>
      {seen && <ProductScene product={product} active={visible} still={still} />}
    </div>
  );
}
