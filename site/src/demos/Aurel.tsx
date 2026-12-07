"use client";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";

// three.js is ~1 MB: load it only when Aurel renders, never in the other demos' previews.
const SnapCanvas = dynamic(() => import("./Chocolate3D").then((m) => m.SnapCanvas), { ssr: false });
const FlavorCanvas = dynamic(() => import("./Chocolate3D").then((m) => m.FlavorCanvas), { ssr: false });

// ---------------------------------------------------------------------------
// Aurel Chocolatier: a scroll-driven luxury chocolate site.
// The chocolate bar is real 3D (Chocolate3D.tsx); pour, box and pralines are CSS. No images.
// ---------------------------------------------------------------------------

const C = {
  espresso: "#0f0907",
  cocoa: "#24160f",
  gold: "#d6aa5c",
  goldSoft: "#f2d59b",
  cream: "#f4ede2",
  ink: "#1b120d",
};
const ease = [0.22, 1, 0.36, 1] as const;

type FlavorId = "dark" | "milk" | "caramel";
// hi = specular top bevel, light = lit bevel, base = face, dark = shaded bevel, deep = grooves / slab edge
type Flavor = { label: string; hi: string; light: string; base: string; dark: string; deep: string; bg: string; note: string };

const flavors: Record<FlavorId, Flavor> = {
  dark: {
    label: "Dark 70%",
    hi: "#7d4c37",
    light: "#52301f",
    base: "#3b2116",
    dark: "#24130c",
    deep: "#140a06",
    bg: "#140d09",
    note: "Single-origin Ecuador. Red cherry, roasted cacao, a long dry finish.",
  },
  milk: {
    label: "Milk Hazelnut",
    hi: "#c08a62",
    light: "#8f5c3b",
    base: "#6f432a",
    dark: "#4b2b1a",
    deep: "#2c180d",
    bg: "#24170f",
    note: "Piedmont hazelnuts folded into 45% milk chocolate. Soft, toasty, generous.",
  },
  caramel: {
    label: "Salted Caramel",
    hi: "#ad754d",
    light: "#78492c",
    base: "#5d371f",
    dark: "#3b2113",
    deep: "#22120a",
    bg: "#33200f",
    note: "Dark milk with burnt-sugar caramel and Maldon salt flakes on top.",
  },
};

// ------------------------------- Ambient dust -------------------------------

const dust = [
  [8, 20, 6], [18, 70, 9], [27, 35, 7], [38, 85, 11], [46, 15, 8], [57, 60, 10],
  [66, 28, 6], [74, 78, 9], [83, 45, 12], [92, 18, 7], [12, 50, 10], [62, 92, 8],
];

function Dust({ color = C.gold }: { color?: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {dust.map(([x, y, d], i) => (
        <motion.span
          key={i}
          className="absolute h-1 w-1 rounded-full"
          style={{ left: `${x}%`, top: `${y}%`, background: color, boxShadow: `0 0 6px ${color}` }}
          animate={{ y: [0, -24, 0], opacity: [0.15, 0.7, 0.15] }}
          transition={{ duration: d, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
        />
      ))}
    </div>
  );
}

// --------------------------------- Nav --------------------------------------

function Nav({ cart }: { cart: number }) {
  const { scrollYProgress } = useScroll();
  const left = useTransform(scrollYProgress, (v) => `${v * 100}%`);
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-md px-6 py-3 shadow-[0_10px_30px_rgba(0,0,0,.35)]" style={{ background: C.cream, color: C.ink }}>
        <span className="font-display text-xl tracking-[0.12em]">AUREL</span>
        <nav className="hidden gap-8 text-sm sm:flex">
          <span>Bars</span><span>Pralines</span><span>Gifts</span><span>Story</span>
        </nav>
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <span className="relative">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 4h2l2.4 11h11L21 7H6.2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></svg>
            <motion.span
              key={cart}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-semibold text-white"
              style={{ background: C.gold }}
            >
              {cart}
            </motion.span>
          </span>
        </div>
      </div>
      {/* gold scroll progress line with a travelling dot */}
      <div className="relative mx-auto mt-2 h-px max-w-6xl" style={{ background: "rgba(214,170,92,.35)" }}>
        <motion.span
          style={{ left, background: C.goldSoft, boxShadow: `0 0 10px ${C.gold}` }}
          className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      </div>
    </header>
  );
}

// ------------------------------ Scene 1: Snap -------------------------------

function Label({ p, at, className, children }: { p: MotionValue<number>; at: number; className: string; children: React.ReactNode }) {
  const opacity = useTransform(p, [at, at + 0.08, 0.85, 0.95], [0, 1, 1, 0]);
  const scale = useTransform(p, [at, at + 0.08], [0.7, 1]);
  return (
    <motion.div
      style={{ opacity, scale }}
      className={`absolute rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-center text-xs uppercase tracking-[0.18em] text-white shadow-[0_8px_30px_rgba(0,0,0,.4)] backdrop-blur-md sm:text-sm ${className}`}
    >
      {children}
    </motion.div>
  );
}

function SnapScene() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });

  const ringScale = useTransform(p, [0, 0.35], [0.75, 1.08]);
  const ringOpacity = useTransform(p, [0, 0.3, 0.9, 1], [0.35, 1, 1, 0.3]);
  const titleOpacity = useTransform(p, [0.12, 0.24, 0.45, 0.55], [0, 1, 1, 0]);
  const hint = useTransform(p, [0, 0.06], [1, 0]);

  return (
    <section ref={ref} className="relative h-[320vh]" style={{ background: C.espresso }}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <div className="absolute inset-0" style={{ background: `radial-gradient(60% 50% at 50% 55%, #3a2416 0%, ${C.espresso} 70%)` }} />
        <Dust />

        {/* glowing gold ring */}
        <motion.div
          style={{ scale: ringScale, opacity: ringOpacity, boxShadow: `0 0 40px 6px ${C.gold}, inset 0 0 40px 4px ${C.gold}` }}
          className="absolute aspect-square w-[min(64vw,460px)] rounded-full border-2 border-[#f2d59b]"
        />

        {/* real 3D bar: bends at the middle groove, snaps, and throws crumbs */}
        <div className="absolute inset-0">
          <SnapCanvas p={p} />
        </div>

        <motion.h2
          style={{ opacity: titleOpacity }}
          className="absolute right-[8%] top-[24%] rounded-xl border border-white/25 bg-white/10 px-5 py-2 font-display text-2xl tracking-[0.12em] text-white backdrop-blur-md sm:text-4xl"
        >
          THE SNAP.
        </motion.h2>

        <Label p={p} at={0.5} className="left-[12%] top-[26%]">
          <span className="block font-display text-2xl normal-case tracking-normal sm:text-3xl">70%</span>Cacao
        </Label>
        <Label p={p} at={0.58} className="right-[10%] top-[32%]">Single origin</Label>
        <Label p={p} at={0.66} className="left-[8%] top-[60%]">Stone-ground</Label>
        <Label p={p} at={0.74} className="right-[16%] top-[70%]">Hand-tempered</Label>

        <motion.p style={{ opacity: hint }} className="absolute bottom-10 text-xs uppercase tracking-[0.3em] text-white/50">
          Scroll to snap
        </motion.p>
      </div>
    </section>
  );
}

// ------------------------------ Scene 2: Pour -------------------------------

function PourScene() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

  const stream = useTransform(p, [0.02, 0.3], [0, 1]);
  const streamOut = useTransform(p, [0.78, 0.92], [1, 0]);
  const fill = useTransform(p, [0.22, 0.85], [0.08, 1]);
  const fillOpacity = useTransform(p, [0.2, 0.3], [0, 1]);
  const title = useTransform(p, [0.05, 0.18], [0, 1]);
  const titleY = useTransform(p, [0.05, 0.18], [20, 0]);

  return (
    <section ref={ref} className="relative h-[260vh]" style={{ background: C.espresso }}>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0" style={{ background: "radial-gradient(50% 45% at 50% 70%, #2c1b12, transparent 70%)" }} />
        <motion.h2 style={{ opacity: title, y: titleY }} className="absolute top-[20%] z-10 font-display text-4xl tracking-[0.1em] text-[#f4ede2] sm:text-6xl">
          FROM BEAN TO BAR.
        </motion.h2>

        {/* molten stream */}
        <motion.div
          style={{ scaleY: stream, opacity: streamOut }}
          className="absolute top-0 h-[64%] w-[18px] origin-top"
        >
          {/* molten, glossy, slightly wobbling */}
          <motion.div
            animate={{ scaleX: [1, 0.86, 1.06, 0.94, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-full w-full rounded-b-full"
            style={{
              background:
                "linear-gradient(90deg, #120804, #3b1f12 22%, #6b3d26 38%, #c9906c 46%, #8a5236 52%, #4a2716 72%, #120804)",
              boxShadow: "0 0 18px rgba(120,70,40,.35)",
            }}
          >
            {/* highlight that runs down the stream */}
            <motion.span
              animate={{ y: ["-30%", "130%"] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
              className="absolute left-[38%] top-0 h-1/4 w-[3px] rounded-full bg-[#ffe3cc]/45 blur-[1px]"
            />
          </motion.div>
        </motion.div>

        {/* glass mold, seen in perspective */}
        <div className="absolute top-[58%] [transform:perspective(900px)_rotateX(58deg)]">
          <div className="relative grid h-[200px] w-[min(80vw,380px)] grid-cols-4 grid-rows-2 gap-3 overflow-hidden rounded-xl border border-white/30 bg-white/[0.05] p-3 shadow-[0_40px_80px_rgba(0,0,0,.7),inset_0_0_30px_rgba(255,255,255,.06)]">
            <motion.div
              style={{ scale: fill, opacity: fillOpacity }}
              className="absolute inset-2 overflow-hidden rounded-lg"
              transition={{ ease }}
            >
              {/* glossy liquid chocolate with a slow swirl and a specular highlight */}
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(120% 95% at 50% 40%, #86533a 0%, #5a321f 35%, #32190d 70%, #180b05 100%)" }}
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[-60%] blur-[6px]"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0%, rgba(255,214,180,.16) 8%, transparent 18%, rgba(0,0,0,.3) 30%, transparent 44%, rgba(255,214,180,.12) 58%, transparent 70%, rgba(0,0,0,.25) 84%, transparent 100%)",
                }}
              />
              <div className="absolute left-[14%] top-[10%] h-[22%] w-[38%] rounded-full bg-[#ffe6d2]/20 blur-md" />
              <div className="absolute left-[20%] top-[14%] h-[6%] w-[18%] rounded-full bg-[#fff3ea]/35 blur-[2px]" />
            </motion.div>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="relative rounded-md border border-white/20 shadow-[inset_0_2px_6px_rgba(0,0,0,.5)]" />
            ))}
            {/* impact ripples */}
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a06a45]"
                animate={{ scale: [0.3, 2.6], opacity: [0.8, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6, ease: "easeOut" }}
              />
            ))}
          </div>
        </div>

        <motion.p style={{ opacity: title }} className="absolute bottom-[8%] max-w-sm px-6 text-center text-sm text-white/55">
          Beans roasted in-house, stone-ground for 72 hours, then tempered and poured by hand.
        </motion.p>
      </div>
    </section>
  );
}

// ---------------------------- Scene 3: Flavor -------------------------------

function FlavorScene() {
  const [id, setId] = useState<FlavorId>("dark");
  const f = flavors[id];

  return (
    <motion.section
      animate={{ backgroundColor: f.bg }}
      transition={{ duration: 0.8 }}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-28"
    >
      <Dust color="#e9c98f" />
      <h2 className="font-display text-3xl tracking-[0.14em] text-[#f4ede2] sm:text-5xl">CHOOSE YOUR FLAVOR.</h2>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {(Object.keys(flavors) as FlavorId[]).map((key) => (
          <button
            key={key}
            onClick={() => setId(key)}
            className={`rounded-full border px-5 py-2 text-sm transition ${
              key === id
                ? "border-[#f2d59b] bg-[#f2d59b]/20 text-white shadow-[0_0_20px_rgba(214,170,92,.45)]"
                : "border-white/25 bg-white/5 text-white/70 backdrop-blur-md hover:text-white"
            }`}
          >
            {flavors[key].label}
          </button>
        ))}
      </div>

      {/* real 3D bar: spins and re-colors on each flavor change */}
      <div className="relative mt-6 h-[min(56vh,460px)] w-full max-w-4xl">
        <FlavorCanvas flavor={id} />
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-4 max-w-md text-center text-white/65"
        >
          {f.note}
        </motion.p>
      </AnimatePresence>
    </motion.section>
  );
}

// --------------------------- Scene 4: Build a box ---------------------------

type Praline = { id: string; name: string; shape: "round" | "square" | "dome"; bg: string; top?: string };

const pralineSets: Praline[][] = [
  [
    { id: "truffle", name: "Dark truffle", shape: "round", bg: "radial-gradient(circle at 35% 30%, #7a4c38, #2c1810 60%, #130a06)", top: "radial-gradient(circle at 50% 50%, #d6aa5c 0 2px, transparent 3px)" },
    { id: "hazel", name: "Hazelnut praliné", shape: "dome", bg: "radial-gradient(circle at 35% 30%, #c79a62, #7a4f2c 60%, #3d2615)" },
    { id: "rasp", name: "Raspberry rose", shape: "dome", bg: "radial-gradient(circle at 35% 30%, #f4c3d0, #c86b88 55%, #7b3049)", top: "conic-gradient(from 0deg, transparent 0 20%, rgba(255,255,255,.5) 22% 25%, transparent 27% 60%, rgba(255,255,255,.4) 62% 65%, transparent 67%)" },
    { id: "caramel", name: "Salted caramel", shape: "square", bg: "linear-gradient(145deg, #f0c27d, #d08a3e 55%, #8b5320)" },
  ],
  [
    { id: "pistachio", name: "Pistachio", shape: "round", bg: "radial-gradient(circle at 35% 30%, #c8d79a, #7f9a4a 60%, #3f5222)" },
    { id: "espresso", name: "Espresso", shape: "square", bg: "linear-gradient(145deg, #5a3a2b, #2a170f 60%, #120905)", top: "radial-gradient(circle at 30% 30%, #d6aa5c 0 1.5px, transparent 2px), radial-gradient(circle at 70% 60%, #d6aa5c 0 1.5px, transparent 2px)" },
    { id: "coconut", name: "Coconut", shape: "round", bg: "radial-gradient(circle at 35% 30%, #ffffff, #e8dfd0 60%, #b9ab95)" },
    { id: "orange", name: "Blood orange", shape: "dome", bg: "radial-gradient(circle at 35% 30%, #ffb27a, #d0582b 60%, #7a2a10)" },
  ],
];

function PralineDot({ p, size = 44 }: { p: Praline; size?: number }) {
  const radius = p.shape === "square" ? "10px" : p.shape === "dome" ? "50% 50% 44% 44%" : "50%";
  return (
    <span
      className="relative block"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: p.top ? `${p.top}, ${p.bg}` : p.bg,
        boxShadow: "inset -3px -4px 8px rgba(0,0,0,.45), inset 2px 2px 4px rgba(255,255,255,.25), 0 6px 12px rgba(0,0,0,.45)",
      }}
    >
      {/* glossy shell: soft window reflection + a sharp specular dot */}
      <span
        className="absolute inset-0"
        style={{
          borderRadius: radius,
          background:
            "radial-gradient(circle at 30% 24%, rgba(255,255,255,.55) 0 5%, rgba(255,255,255,.14) 12%, transparent 30%), linear-gradient(160deg, transparent 55%, rgba(255,255,255,.08) 70%, transparent 80%)",
        }}
      />
    </span>
  );
}

const BOX_SIZE = 6;
const BOX_PRICE = 32;

function BoxScene({ onAdd }: { onAdd: () => void }) {
  const [page, setPage] = useState(0);
  const [picks, setPicks] = useState<{ uid: number; p: Praline }[]>([]);
  const [closing, setClosing] = useState(false);
  const uid = useRef(0);
  const full = picks.length === BOX_SIZE;

  function pick(p: Praline) {
    if (full || closing) return;
    setPicks((prev) => [...prev, { uid: ++uid.current, p }]);
  }

  function addToBag() {
    if (!full || closing) return;
    setClosing(true);
    setTimeout(() => {
      onAdd();
      setPicks([]);
      setClosing(false);
    }, 1400);
  }

  return (
    <section
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-28"
      style={{ background: "radial-gradient(70% 60% at 50% 45%, #7a4a26, #3b2213 60%, #1c100a)" }}
    >
      <Dust color="#f2d59b" />
      <h2 className="font-display text-4xl tracking-[0.12em] text-[#f4ede2] sm:text-6xl">BUILD YOUR BOX.</h2>
      <p className="mt-3 text-sm text-white/60">Pick six. We hand-pack them the morning they ship.</p>

      <div className="mt-12 flex w-full max-w-5xl flex-col items-center justify-center gap-10 lg:flex-row lg:items-end">
        {/* closed gift box */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: -4 }}
          whileInView={{ opacity: 1, y: 0, rotate: -4 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease }}
          className="relative hidden h-[150px] w-[230px] rounded-md lg:block"
          style={{ background: "linear-gradient(160deg, #2b2b2b, #0d0d0d)", boxShadow: "0 30px 50px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.1)" }}
        >
          <span className="absolute inset-y-0 left-[22%] w-[10px]" style={{ background: `linear-gradient(90deg, #a77d3a, ${C.goldSoft}, #a77d3a)` }} />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-[#d6aa5c] px-4 py-1.5 font-display text-sm tracking-[0.2em] text-[#f2d59b]">
            AUREL
          </span>
        </motion.div>

        {/* open box with 6 slots */}
        <div className="relative">
          <div
            className="relative grid grid-cols-3 gap-3 rounded-lg p-4"
            style={{
              background: "linear-gradient(160deg, #e9c98f, #b98a46)",
              boxShadow: "0 30px 60px rgba(0,0,0,.6), inset 0 0 0 6px #1a1a1a",
            }}
          >
            {Array.from({ length: BOX_SIZE }).map((_, i) => {
              const item = picks[i];
              return (
                <button
                  key={i}
                  onClick={() => item && !closing && setPicks((prev) => prev.filter((x) => x.uid !== item.uid))}
                  className="grid h-[72px] w-[72px] place-items-center rounded-md bg-[#1a1210] shadow-[inset_0_4px_10px_rgba(0,0,0,.8)]"
                  aria-label={item ? `Remove ${item.p.name}` : "Empty slot"}
                >
                  <AnimatePresence>
                    {item && (
                      <motion.span
                        key={item.uid}
                        initial={{ y: -80, scale: 0.4, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ scale: 0.3, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 380, damping: 22 }}
                      >
                        <PralineDot p={item.p} size={46} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}

            {/* lid closes over the box when added to bag */}
            <AnimatePresence>
              {closing && (
                <motion.div
                  initial={{ y: "-120%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease }}
                  className="absolute inset-0 grid place-items-center rounded-lg"
                  style={{ background: "linear-gradient(160deg, #2b2b2b, #0d0d0d)" }}
                >
                  <span className="border border-[#d6aa5c] px-4 py-1.5 font-display text-sm tracking-[0.2em] text-[#f2d59b]">
                    AUREL
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-4 text-center text-xs uppercase tracking-[0.25em] text-white/70">
            {picks.length} / {BOX_SIZE} pieces · ${BOX_PRICE}
          </p>
        </div>

        {/* glass praline tray with paging arrows */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPage((p) => (p + pralineSets.length - 1) % pralineSets.length)}
            className="text-2xl text-white/60 hover:text-white"
            aria-label="Previous pralines"
          >
            ‹
          </button>
          <div className="rounded-2xl border border-white/25 bg-white/10 p-3 shadow-[0_20px_40px_rgba(0,0,0,.4)] backdrop-blur-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-3"
              >
                {pralineSets[page].map((p) => (
                  <motion.button
                    key={p.id}
                    onClick={() => pick(p)}
                    whileHover={{ scale: 1.12, rotate: -4 }}
                    whileTap={{ scale: 0.9 }}
                    disabled={full}
                    title={p.name}
                    className="group relative grid place-items-center disabled:opacity-40"
                  >
                    <PralineDot p={p} />
                    <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-md bg-black/60 px-2 py-1 text-[11px] text-white opacity-0 transition group-hover:opacity-100">
                      {p.name}
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
          <button
            onClick={() => setPage((p) => (p + 1) % pralineSets.length)}
            className="text-2xl text-white/60 hover:text-white"
            aria-label="More pralines"
          >
            ›
          </button>
        </div>
      </div>

      <motion.button
        onClick={addToBag}
        animate={full ? { boxShadow: ["0 0 0px rgba(242,213,155,.0)", "0 0 36px rgba(242,213,155,.8)", "0 0 0px rgba(242,213,155,.0)"] } : {}}
        transition={full ? { duration: 1.8, repeat: Infinity } : {}}
        className={`mt-12 rounded-full border px-8 py-3 font-display text-lg tracking-[0.16em] transition ${
          full ? "border-[#f2d59b] bg-[#f2d59b] text-[#2a170e]" : "border-[#f2d59b]/60 bg-[#f2d59b]/10 text-[#f2d59b]"
        }`}
      >
        {closing ? "PACKING…" : full ? `ADD TO BAG · $${BOX_PRICE}` : "BUILD YOUR BOX"}
      </motion.button>
    </section>
  );
}

// ------------------------------- Story band ---------------------------------

function Story() {
  return (
    <section className="px-6 py-28" style={{ background: C.cream, color: C.ink }}>
      <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[1.2fr_1fr] md:items-center">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease }}
          className="font-display text-5xl leading-[0.95] sm:text-6xl"
        >
          Made slowly,
          <br />
          <em style={{ color: "#a7743a" }}>in small batches.</em>
        </motion.h2>
        <div className="grid grid-cols-3 gap-6 border-t border-black/15 pt-6">
          {[
            ["72h", "stone-ground"],
            ["3", "single origins"],
            ["0", "shortcuts"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-4xl">{n}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-black/55">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------- Page ------------------------------------

export default function Aurel() {
  const [cart, setCart] = useState(0);
  return (
    <div className="font-sans" style={{ background: C.espresso }}>
      <Nav cart={cart} />
      <SnapScene />
      <PourScene />
      <FlavorScene />
      <BoxScene onAdd={() => setCart((c) => c + 1)} />
      <Story />
      <footer className="px-6 py-14 text-center text-xs uppercase tracking-[0.3em] text-white/40" style={{ background: C.espresso }}>
        Aurel Chocolatier · Hand-made in small batches
      </footer>
    </div>
  );
}
