"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const ease = [0.76, 0, 0.24, 1] as const;

// Each "photo" is pure CSS: layered gradients suggest concrete, glass and light.
const projects = [
  { name: "Casa Lumen", place: "Lisbon", year: "2025", bg: "linear-gradient(160deg,#d9cfc0 0%,#b7a68f 55%,#6f6152 100%)", shape: "arch" },
  { name: "Fjord House", place: "Bergen", year: "2024", bg: "linear-gradient(180deg,#c9d3d6 0%,#8a9ba1 60%,#3e4a4f 100%)", shape: "slab" },
  { name: "Terra Pavilion", place: "Oaxaca", year: "2024", bg: "linear-gradient(140deg,#e2b48f 0%,#c27d52 60%,#6b3a22 100%)", shape: "circle" },
  { name: "Quiet Tower", place: "Osaka", year: "2023", bg: "linear-gradient(170deg,#e9e6df 0%,#bdb7aa 50%,#57534b 100%)", shape: "tower" },
  { name: "Salt Library", place: "Trapani", year: "2022", bg: "linear-gradient(150deg,#f1ece2 0%,#d5c6a8 60%,#8c7a57 100%)", shape: "arch" },
];

function Shape({ kind }: { kind: string }) {
  if (kind === "arch")
    return <div className="absolute bottom-0 left-1/2 h-[62%] w-[38%] -translate-x-1/2 rounded-t-full bg-black/25 shadow-[inset_0_20px_40px_rgba(0,0,0,.3)]" />;
  if (kind === "circle")
    return <div className="absolute left-1/2 top-1/2 h-[46%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-[18px] border-white/25" />;
  if (kind === "tower")
    return <div className="absolute bottom-0 left-[30%] h-[85%] w-[22%] bg-gradient-to-r from-black/30 to-black/10" />;
  return <div className="absolute bottom-[18%] left-[12%] h-[28%] w-[76%] bg-black/25 shadow-[0_30px_60px_rgba(0,0,0,.25)]" />;
}

function RevealLine({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.2, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function Atelier() {
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: track });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-72%"]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="bg-[#efe9df] font-sans text-[#1c1b19]">
      <nav className="flex items-center justify-between px-8 py-6 text-xs uppercase tracking-[0.25em]">
        <span className="font-semibold">Atelier Nord</span>
        <span className="hidden gap-10 sm:flex"><span>Work</span><span>Studio</span><span>Journal</span></span>
        <span>Contact</span>
      </nav>

      <header className="px-8 pb-20 pt-16">
        <h1 className="font-display text-[clamp(3.5rem,11vw,11rem)] leading-[0.88] tracking-[-0.03em]">
          <RevealLine delay={0.1}>Spaces shaped</RevealLine>
          <RevealLine delay={0.22}>
            by <em className="text-[#8c6f4e]">light</em>.
          </RevealLine>
        </h1>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="mt-12 flex flex-col justify-between gap-6 border-t border-black/15 pt-6 text-sm sm:flex-row"
        >
          <p className="max-w-sm text-black/60">
            An independent architecture practice designing homes, libraries and public rooms that age gracefully.
          </p>
          <p className="text-black/60">Est. 2011 · Copenhagen & Lisbon</p>
        </motion.div>
      </header>

      {/* Pinned horizontal gallery: tall section, sticky viewport, x driven by scroll */}
      <section ref={track} className="relative h-[400vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <motion.div style={{ x }} className="flex gap-8 pl-8">
            {projects.map((p, i) => (
              <article key={p.name} className="w-[70vw] shrink-0 sm:w-[46vw]">
                <div className="relative aspect-[4/3] overflow-hidden" style={{ background: p.bg }}>
                  <Shape kind={p.shape} />
                  <span className="absolute left-4 top-4 text-xs text-white/80">0{i + 1}</span>
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <h3 className="font-display text-3xl">{p.name}</h3>
                  <span className="text-sm text-black/50">{p.place} · {p.year}</span>
                </div>
              </article>
            ))}
          </motion.div>
          <div className="mx-8 mt-10 h-px bg-black/15">
            <motion.div style={{ width: progress }} className="h-px bg-black" />
          </div>
        </div>
      </section>

      <section className="px-8 py-28">
        <h2 className="mb-10 text-xs uppercase tracking-[0.25em] text-black/50">Index</h2>
        {projects.map((p) => (
          <div key={p.name} className="group relative overflow-hidden border-t border-black/15 last:border-b">
            <span className="absolute inset-0 origin-left scale-x-0 bg-[#1c1b19] transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:scale-x-100" />
            <div className="relative grid grid-cols-[1fr_auto] items-baseline gap-4 py-6 transition-colors duration-500 group-hover:text-[#efe9df] sm:grid-cols-[2fr_1fr_auto]">
              <span className="font-display text-4xl transition-transform duration-500 group-hover:translate-x-4">{p.name}</span>
              <span className="hidden text-sm sm:block">{p.place}</span>
              <span className="text-sm">{p.year}</span>
            </div>
          </div>
        ))}
      </section>

      <footer className="bg-[#1c1b19] px-8 py-24 text-[#efe9df]">
        <p className="text-xs uppercase tracking-[0.25em] text-white/50">Start a project</p>
        <p className="mt-6 font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">studio@ateliernord.dk</p>
      </footer>
    </div>
  );
}
