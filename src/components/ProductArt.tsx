import Image from "next/image";
import type { Product, ProductArtInfo } from "@/lib/products";

// Placeholder artwork drawn in SVG, so the store looks finished before
// photography is ready. As soon as a product has `image`, the photo is used.

const stoneFill: Record<NonNullable<Product["stone"]>, string> = {
  none: "",
  pearl: "#fbf4ec",
  zircon: "#f6f6fb",
  emerald: "#2f7d5b",
  ruby: "#b3263e",
};

function Stone({ x, y, r, stone, id }: { x: number; y: number; r: number; stone: Product["stone"]; id: string }) {
  if (!stone || stone === "none") return null;
  return (
    <g>
      <circle cx={x} cy={y} r={r + 4} fill={`url(#${id})`} />
      <circle cx={x} cy={y} r={r} fill={stoneFill[stone]} stroke="#00000014" />
      <circle cx={x - r / 3} cy={y - r / 3} r={r / 4} fill="#ffffffcc" />
    </g>
  );
}

function Piece({ product, id }: { product: ProductArtInfo; id: string }) {
  const g = `url(#${id})`;
  const s = product.stone;
  switch (product.category) {
    case "necklaces":
      return (
        <g>
          <path d="M80 40 Q200 360 320 40" fill="none" stroke={g} strokeWidth={4} strokeDasharray={product.slug.includes("layered") ? "10 5" : undefined} />
          {product.slug.includes("layered") && <path d="M60 40 Q200 440 340 40" fill="none" stroke={g} strokeWidth={5} />}
          {s === "none" || !s ? (
            product.slug.includes("luna") ? (
              <path d="M222 205a36 36 0 1 1-30-50 28 28 0 1 0 30 50z" fill={g} />
            ) : null
          ) : (
            <Stone x={200} y={225} r={20} stone={s} id={id} />
          )}
        </g>
      );
    case "earrings":
      return (
        <g>
          {[140, 260].map((x) => (
            <g key={x}>
              <circle cx={x} cy={210} r={s === "pearl" ? 0 : 42} fill="none" stroke={g} strokeWidth={s === "none" ? 18 : 6} />
              {s && s !== "none" && <Stone x={x} y={s === "pearl" ? 230 : 285} r={s === "pearl" ? 26 : 18} stone={s} id={id} />}
            </g>
          ))}
        </g>
      );
    case "rings":
      return (
        <g>
          <ellipse cx={200} cy={300} rx={95} ry={42} fill="none" stroke={g} strokeWidth={product.slug.includes("twist") ? 9 : 16} strokeDasharray={product.slug.includes("twist") ? "14 4" : undefined} />
          {product.slug.includes("signet") && <ellipse cx={200} cy={258} rx={40} ry={26} fill={g} />}
          {s && s !== "none" && (
            <>
              {[-34, -20, 20, 34].map((dx) => (
                <circle key={dx} cx={200 + dx} cy={252 + Math.abs(dx) / 4} r={5} fill="#f6f6fb" stroke={g} />
              ))}
              <Stone x={200} y={248} r={16} stone={s} id={id} />
            </>
          )}
        </g>
      );
    case "bracelets":
      return (
        <g>
          <ellipse cx={200} cy={260} rx={135} ry={62} fill="none" stroke={g} strokeWidth={5} />
          {s === "zircon" &&
            Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2;
              return <circle key={i} cx={200 + 135 * Math.cos(a)} cy={260 + 62 * Math.sin(a)} r={8} fill="#f6f6fb" stroke={g} strokeWidth={3} />;
            })}
          {s === "ruby" && <path d="M200 350c-30-22-40-34-40-48a20 20 0 0140-6 20 20 0 0140 6c0 14-10 26-40 48z" fill={stoneFill.ruby} stroke={g} strokeWidth={3} />}
        </g>
      );
    case "anklets":
      return (
        <g>
          <path d="M60 220 Q200 380 340 220" fill="none" stroke={g} strokeWidth={3} />
          {Array.from({ length: 9 }, (_, i) => {
            const t = (i + 1) / 10;
            const x = (1 - t) ** 2 * 60 + 2 * (1 - t) * t * 200 + t ** 2 * 340;
            const y = (1 - t) ** 2 * 220 + 2 * (1 - t) * t * 380 + t ** 2 * 220;
            return <circle key={i} cx={x} cy={y} r={7} fill={g} />;
          })}
        </g>
      );
  }
}

export function ProductArt({
  product,
  variant = 0,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, 50vw",
}: {
  product: ProductArtInfo;
  variant?: number;
  priority?: boolean;
  sizes?: string;
}) {
  if (product.image) {
    return (
      <Image
        src={product.image}
        alt={product.name}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    );
  }

  const id = `gold-${product.slug}-${variant}`;
  const zoom = variant === 1 ? "scale(1.35) translate(-52 -70)" : variant === 2 ? "rotate(-12 200 250)" : undefined;

  return (
    <svg viewBox="0 0 400 500" className="h-full w-full" role="img" aria-label={product.name}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe9bf" />
          <stop offset="0.35" stopColor="#e2bb72" />
          <stop offset="0.6" stopColor="#a87b3a" />
          <stop offset="0.85" stopColor="#f0d498" />
          <stop offset="1" stopColor="#c49450" />
        </linearGradient>
        <radialGradient id={`${id}-bg`} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor={variant === 2 ? "#f6e4dc" : product.tint} />
          <stop offset="1" stopColor={variant === 2 ? "#ecd3cb" : "#efdcd4"} />
        </radialGradient>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${id}-lift`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#9c4f5a" floodOpacity="0.22" />
        </filter>
      </defs>
      <rect width="400" height="500" fill={`url(#${id}-bg)`} />
      <ellipse cx="200" cy="410" rx="120" ry="16" fill="#9c4f5a" opacity="0.12" filter={`url(#${id}-soft)`} />
      <g transform={zoom} filter={`url(#${id}-lift)`}>
        <Piece product={product} id={id} />
      </g>
    </svg>
  );
}
