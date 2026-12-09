// An exploded 3D view of how each piece is made, drawn with CSS 3D transforms.

const layers = [
  {
    n: "03",
    title: "Anti-tarnish seal",
    text: "A clear protective coat locks the gold in against water, sweat and perfume.",
    face: "bg-[linear-gradient(135deg,rgb(255_255_255/0.75),rgb(255_255_255/0.25))] border border-white backdrop-blur-sm",
  },
  {
    n: "02",
    title: "18K gold plating",
    text: "A rich layer of real 18K gold for the warm glow of fine jewellery.",
    face: "bg-[linear-gradient(135deg,#f7e2ae,#d6aa5f_45%,#a87b3a_70%,#efd59b)]",
  },
  {
    n: "01",
    title: "Hypoallergenic base",
    text: "316L stainless steel: strong, nickel-free and lead-free. Kind to sensitive skin.",
    face: "bg-[linear-gradient(135deg,#f1eff0,#c9c4c7_50%,#e9e6e8)]",
  },
];

export function LayerStack() {
  return (
    <div className="grid items-center gap-8 sm:grid-cols-[1fr_1.1fr]">
      <div className="relative mx-auto h-72 w-72 [perspective:1100px]" aria-hidden>
        <div className="group absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(58deg)_rotateZ(-38deg)]">
          {layers.map((l, i) => (
            <div
              key={l.n}
              className={`absolute inset-6 rounded-[2.2rem] shadow-[0_30px_40px_-20px_rgb(156_79_90/0.45)] transition-transform duration-700 ease-out ${l.face}`}
              style={{ transform: `translateZ(${(layers.length - 1 - i) * 46}px)` }}
            >
              <span className="absolute left-5 top-4 font-serif text-xl text-ink/60">{l.n}</span>
            </div>
          ))}
        </div>
      </div>
      <ol className="space-y-5">
        {layers.map((l) => (
          <li key={l.n} className="glass rounded-3xl p-5">
            <p className="font-serif text-2xl">
              <span className="mr-2 text-gold-dark">{l.n}</span>
              {l.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{l.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
