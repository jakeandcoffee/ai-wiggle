"use client";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Halune: a perfume launch page. One pinned 3D scene (HaluneScene) that the
// scroll drives through five chapters, with copy that blurs in and out, a
// chapter rail on the right, and a product panel at the end.
// ---------------------------------------------------------------------------

// three.js loads only when this demo renders
const HaluneCanvas = dynamic(() => import("./HaluneScene").then((m) => m.HaluneCanvas), { ssr: false });

const ease = [0.22, 1, 0.36, 1] as const;

// [label, start, end] of each chapter in scroll progress
const CHAPTERS: [string, number, number][] = [
  ["The Stone", 0, 0.17],
  ["The Cap", 0.17, 0.37],
  ["The Mist", 0.37, 0.57],
  ["The Glass", 0.57, 0.78],
  ["The Ritual", 0.78, 1.01],
];

function Mark({ className = "" }: { className?: string }) {
  // eight-point mark, same as the one etched on the flask
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="1.4">
      {Array.from({ length: 8 }).map((_, k) => (
        <line key={k} x1="20" y1="20" x2="20" y2={k % 2 ? 9 : 3} transform={`rotate(${k * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="2.2" fill="currentColor" />
    </svg>
  );
}

// Copy for one chapter: blurs and rises in at the start, drifts out at the end.
function Chapter({
  p,
  range,
  side,
  children,
}: {
  p: MotionValue<number>;
  range: [number, number];
  side: "left" | "right";
  children: React.ReactNode;
}) {
  const [a, b] = range;
  const first = a === 0;
  const last = b > 1;
  const inA = first ? -1 : a + 0.02, inB = first ? -0.5 : a + 0.07;
  const outA = last ? 2 : b - 0.06, outB = last ? 3 : b - 0.01;
  const stops = [inA, inB, outA, outB];
  const opacity = useTransform(p, stops, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const blur = useTransform(p, stops, [first ? 0 : 14, 0, 0, last ? 0 : 10]);
  const y = useTransform(p, stops, [first ? 0 : 40, 0, 0, last ? 0 : -30]);
  const filter = useTransform(blur, (v) => `blur(${v}px)`);
  const pointer = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div
      style={{ opacity, y, filter, pointerEvents: pointer }}
      className={`absolute bottom-[10vh] w-[min(90vw,30rem)] ${side === "left" ? "left-[6vw]" : "right-[9vw]"}`}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.35em] text-[#f6e7d2]/80">
      <span className="h-px w-8 bg-[#f6e7d2]/50" />
      {children}
    </p>
  );
}

function Title({ a, b }: { a: string; b: string }) {
  return (
    <h2 className="text-[clamp(2.1rem,4.2vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#fff6ea] [text-shadow:0_2px_30px_rgba(0,0,0,.35)]">
      {a}
      <br />
      <span className="font-display text-[1.08em] font-normal italic tracking-normal text-[#ffe3bd]">{b}</span>
    </h2>
  );
}

function Body({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#f6e7d2]/80">{children}</p>;
}

function Rail({ p }: { p: MotionValue<number> }) {
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, "change", (v) => {
    const i = CHAPTERS.findIndex(([, a, b]) => v >= a && v < b);
    if (i !== -1 && i !== active) setActive(i);
  });
  const fill = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div className="absolute right-[3vw] top-1/2 hidden -translate-y-1/2 md:block">
      <div className="relative h-56 w-px bg-white/20">
        <motion.div style={{ height: fill }} className="absolute left-0 top-0 w-px bg-[#ffe3bd]" />
        {CHAPTERS.map(([label], i) => (
          <div key={label} className="absolute -left-[3.5px] flex items-center" style={{ top: `${(i / (CHAPTERS.length - 1)) * 100}%` }}>
            <span
              className={`h-2 w-2 -translate-y-1/2 rounded-full transition-all duration-500 ${
                i === active ? "scale-150 bg-[#ffe3bd] shadow-[0_0_12px_#ffcf8f]" : i < active ? "bg-[#ffe3bd]/70" : "bg-white/40"
              }`}
            />
            <span
              className={`absolute right-5 -translate-y-1/2 whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-[#fff6ea] transition-all duration-500 ${
                i === active ? "opacity-100" : "translate-x-2 opacity-0"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const SIZES = [
  { ml: 50, price: 145 },
  { ml: 100, price: 195 },
];

export default function Halune() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });
  const [size, setSize] = useState(1);
  const [bag, setBag] = useState(0);
  const hint = useTransform(p, [0, 0.04], [1, 0]);

  return (
    <div className="bg-[#120f1c] font-sans text-[#fff6ea]">
      {/* nav */}
      <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-black/35 to-transparent">
        <div className="flex items-center justify-between px-[3vw] py-5 text-[11px] uppercase tracking-[0.25em]">
          <nav className="hidden gap-8 md:flex">
            <span className="border-b border-[#ffe3bd]/70 pb-1">Fragrance</span>
            <span className="text-white/75">Notes</span>
            <span className="text-white/75">Ritual</span>
          </nav>
          <div className="flex flex-col items-center gap-1.5 md:absolute md:left-1/2 md:-translate-x-1/2">
            <Mark className="h-5 w-5 text-[#ffe3bd]" />
            <span className="font-display text-base tracking-[0.55em] normal-case">HALUNE</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="hidden text-white/75 sm:inline">EN</span>
            <span className="flex items-center gap-2">
              Bag
              <motion.span
                key={bag}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="grid h-5 min-w-5 place-items-center rounded-full border border-[#ffe3bd]/60 px-1 text-[10px] tracking-normal"
              >
                {bag}
              </motion.span>
            </span>
          </div>
        </div>
      </header>

      <section ref={ref} className="relative h-[600vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute inset-0">
            <HaluneCanvas p={p} />
          </div>
          {/* soft vignette so copy reads over the scene */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_40%,transparent_55%,rgba(10,6,16,.55))]" />

          <Chapter p={p} range={[CHAPTERS[0][1], CHAPTERS[0][2]]} side="left">
            <Eyebrow>Eau de Parfum · N°7</Eyebrow>
            <Title a="Dusk keeps" b="its warmest hour." />
            <Body>Amber resin, smoked vanilla and a thread of black tea, poured into faceted glass and left to rest on stone.</Body>
          </Chapter>

          <Chapter p={p} range={[CHAPTERS[1][1], CHAPTERS[1][2]]} side="right">
            <Eyebrow>The Cap</Eyebrow>
            <Title a="Lift the brass," b="and the evening opens." />
            <Body>Hand-faceted brass, weighted to close with a soft click. Underneath, the first breath: bergamot and pink pepper.</Body>
          </Chapter>

          <Chapter p={p} range={[CHAPTERS[2][1], CHAPTERS[2][2]]} side="right">
            <Eyebrow>The Mist</Eyebrow>
            <Title a="One veil of mist," b="warm as late light." />
            <Body>A fine atomiser spreads the heart in a single cloud: labdanum, orris butter and a little smoke.</Body>
          </Chapter>

          <Chapter p={p} range={[CHAPTERS[3][1], CHAPTERS[3][2]]} side="right">
            <Eyebrow>The Glass</Eyebrow>
            <Title a="Faceted by hand," b="lit from within." />
            <Body>Every flask is cut from thick crystal, so the amber inside catches the light at every turn.</Body>
          </Chapter>

          <Chapter p={p} range={[CHAPTERS[4][1], CHAPTERS[4][2]]} side="left">
            <Eyebrow>Halune N°7 · Amber Hour</Eyebrow>
            <Title a="Wear the amber hour." b="At any hour." />
            <Body>Eau de Parfum in a refillable faceted flask, capped in solid brass.</Body>
            <div className="mt-7 flex items-center gap-3">
              {SIZES.map((s, i) => (
                <button
                  key={s.ml}
                  onClick={() => setSize(i)}
                  className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition ${
                    i === size ? "border-[#fff6ea] bg-[#fff6ea] text-[#1a1222]" : "border-white/35 text-white/85 hover:border-white/70"
                  }`}
                >
                  {s.ml} ml
                </button>
              ))}
              <motion.span key={size} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ease }} className="ml-2 font-display text-3xl italic">
                €{SIZES[size].price}
              </motion.span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <button
                onClick={() => setBag((n) => n + 1)}
                className="flex items-center gap-3 rounded-full border border-[#ffe3bd]/60 bg-white/10 px-6 py-3 text-[11px] uppercase tracking-[0.25em] backdrop-blur-md transition hover:bg-white/20"
              >
                <Mark className="h-4 w-4 text-[#ffe3bd]" /> Add to bag
              </button>
              <span className="border-b border-white/40 pb-1 text-[11px] uppercase tracking-[0.2em] text-white/80">Discovery set · €24</span>
            </div>
          </Chapter>

          <Rail p={p} />

          <motion.p
            style={{ opacity: hint }}
            className="pointer-events-none absolute bottom-8 right-[3vw] flex items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-white/70"
          >
            Scroll
            <span className="relative h-8 w-px overflow-hidden bg-white/25">
              <motion.span
                animate={{ y: ["-100%", "100%"] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-x-0 h-1/2 bg-white"
              />
            </span>
          </motion.p>
        </div>
      </section>

      <footer className="flex flex-col items-center gap-3 px-6 py-16 text-center text-[11px] uppercase tracking-[0.3em] text-white/45">
        <Mark className="h-5 w-5 text-[#ffe3bd]/70" />
        Halune Parfums · Bottled at dusk
      </footer>
    </div>
  );
}
