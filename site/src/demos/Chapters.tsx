"use client";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

// ---------------------------------------------------------------------------
// Chapters: a pinned product story. The scene stays put while you scroll; the
// copy steps through three chapters, a phone turns in 3D and its screen
// changes, and the pastel background shifts color with each chapter.
// ---------------------------------------------------------------------------

const chapters = [
  {
    n: "01",
    title: "Capture anything.",
    body: "Point, tap, done. Lumi grabs notes, receipts and whiteboards in one motion.",
    accent: "#7c5cff",
  },
  {
    n: "02",
    title: "It sorts itself.",
    body: "Everything lands in the right place, tagged and searchable, before you look.",
    accent: "#f97362",
  },
  {
    n: "03",
    title: "Share in a tap.",
    body: "Send a clean, beautiful page to anyone. No account needed on their end.",
    accent: "#12b886",
  },
];

// Each chapter owns a third of the scroll. These are its [in, full, hold, out] stops.
const stops = (i: number): [number, number, number, number] => {
  const a = i / 3, b = (i + 1) / 3;
  return [a - 0.06, a + 0.04, b - 0.06, b + 0.02];
};

function ChapterCopy({ p, i }: { p: MotionValue<number>; i: number }) {
  const s = stops(i);
  const opacity = useTransform(p, i === 0 ? [0, 0.001, s[2], s[3]] : s, [i === 0 ? 1 : 0, 1, 1, i === 2 ? 1 : 0]);
  const y = useTransform(p, i === 0 ? [0, 0.001, s[2], s[3]] : s, [i === 0 ? 0 : 40, 0, 0, i === 2 ? 0 : -40]);
  const c = chapters[i];
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col justify-center">
      <span className="font-mono text-sm" style={{ color: c.accent }}>{c.n} / 03</span>
      <h2 className="mt-3 text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-[#1d1b2e]">{c.title}</h2>
      <p className="mt-5 max-w-sm text-lg text-[#1d1b2e]/60">{c.body}</p>
    </motion.div>
  );
}

function RailItem({ p, i }: { p: MotionValue<number>; i: number }) {
  const fill = useTransform(p, [i / 3, (i + 1) / 3], [0, 1]);
  return (
    <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#1d1b2e]/10">
      <motion.div style={{ scaleX: fill, background: chapters[i].accent }} className="h-full origin-left rounded-full" />
    </div>
  );
}

function Screen({ p, i, children }: { p: MotionValue<number>; i: number; children: React.ReactNode }) {
  const s = stops(i);
  const opacity = useTransform(p, i === 0 ? [0, 0.001, s[2], s[3]] : s, [i === 0 ? 1 : 0, 1, 1, i === 2 ? 1 : 0]);
  const scale = useTransform(p, i === 0 ? [0, 0.001, s[2], s[3]] : s, [1, 1, 1, i === 2 ? 1 : 0.94]);
  return (
    <motion.div style={{ opacity, scale }} className="absolute inset-0 p-5">
      {children}
    </motion.div>
  );
}

export default function Chapters() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.4 });

  const rotateY = useTransform(p, [0, 0.33, 0.66, 1], [-28, -8, 12, 26]);
  const rotateZ = useTransform(p, [0, 0.5, 1], [4, -2, 3]);
  const y = useTransform(p, [0, 0.5, 1], [20, -10, 20]);
  const blobA = useTransform(p, [0, 0.33, 0.66, 1], ["#c9b8ff", "#c9b8ff", "#ffc2b4", "#b5ecd5"]);
  const blobB = useTransform(p, [0, 0.33, 0.66, 1], ["#ffd6f2", "#ffe0b8", "#ffd1d1", "#d6f5ff"]);
  const blobC = useTransform(p, [0, 0.33, 0.66, 1], ["#bfe3ff", "#d9ccff", "#ffe8b0", "#c9f2c7"]);

  return (
    <div className="bg-[#f7f5fb] font-sans">
      <section ref={ref} className="relative h-[400vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          {/* Pastel mesh background that shifts with the chapter */}
          <motion.div style={{ background: blobA }} className="absolute -left-[10%] -top-[20%] h-[70vh] w-[60vw] rounded-full blur-[100px]" />
          <motion.div style={{ background: blobB }} className="absolute -right-[10%] top-[10%] h-[70vh] w-[55vw] rounded-full blur-[110px]" />
          <motion.div style={{ background: blobC }} className="absolute -bottom-[25%] left-[25%] h-[60vh] w-[55vw] rounded-full blur-[110px]" />
          <div
            className="absolute inset-0 opacity-50"
            style={{ backgroundImage: "radial-gradient(rgba(29,27,46,.18) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
          />

          <div className="relative mx-auto grid h-full max-w-6xl items-center gap-10 px-6 md:grid-cols-2">
            <div>
              <p className="mb-8 flex items-center gap-2 text-sm font-medium text-[#1d1b2e]">
                <span className="h-5 w-5 rounded-md bg-gradient-to-br from-[#7c5cff] via-[#f97362] to-[#12b886]" /> Lumi
              </p>
              <div className="relative h-[260px]">
                {chapters.map((_, i) => (
                  <ChapterCopy key={i} p={p} i={i} />
                ))}
              </div>
              <div className="mt-10 flex max-w-sm gap-2">
                {chapters.map((_, i) => (
                  <RailItem key={i} p={p} i={i} />
                ))}
              </div>
            </div>

            {/* Phone that turns as you scroll */}
            <div className="hidden justify-center [perspective:1400px] md:flex">
              <motion.div
                style={{ rotateY, rotateZ, y }}
                className="relative aspect-[9/19] w-[min(26vw,300px)] rounded-[46px] bg-[#16141f] p-3 shadow-[0_60px_80px_-20px_rgba(29,27,46,.45)]"
              >
                <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-white">
                  <div className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-[#16141f]" />
                  {/* 01 capture: viewfinder */}
                  <Screen p={p} i={0}>
                    <div className="flex h-full flex-col rounded-[28px] bg-gradient-to-b from-[#2a2346] to-[#7c5cff] p-5 pt-12">
                      <div className="relative mx-auto mt-6 aspect-[3/4] w-full rounded-2xl border-2 border-white/70">
                        {[["left-0 top-0", "border-l-4 border-t-4"], ["right-0 top-0", "border-r-4 border-t-4"], ["left-0 bottom-0", "border-l-4 border-b-4"], ["right-0 bottom-0", "border-r-4 border-b-4"]].map(([pos, b]) => (
                          <span key={pos} className={`absolute h-6 w-6 rounded-sm border-white ${pos} ${b}`} />
                        ))}
                        <div className="absolute inset-6 rounded-lg bg-white/90 p-3">
                          {[90, 70, 80, 50].map((w, k) => (
                            <div key={k} className="mb-2 h-2 rounded bg-[#2a2346]/20" style={{ width: `${w}%` }} />
                          ))}
                        </div>
                      </div>
                      <div className="mx-auto mt-auto h-14 w-14 rounded-full border-4 border-white bg-white/30" />
                    </div>
                  </Screen>
                  {/* 02 organise: sorted cards */}
                  <Screen p={p} i={1}>
                    <div className="flex h-full flex-col gap-3 rounded-[28px] bg-[#fff5f2] p-4 pt-12">
                      {["Receipts", "Ideas", "Travel", "Work"].map((label, k) => (
                        <div key={label} className="rounded-2xl bg-white p-3 shadow-sm">
                          <div className="flex items-center gap-2">
                            <span className="h-6 w-6 rounded-lg" style={{ background: ["#f97362", "#7c5cff", "#12b886", "#f5a524"][k] }} />
                            <span className="text-sm font-semibold text-[#1d1b2e]">{label}</span>
                            <span className="ml-auto text-xs text-[#1d1b2e]/40">{[12, 31, 7, 18][k]}</span>
                          </div>
                          <div className="mt-2 h-1.5 w-3/4 rounded bg-[#1d1b2e]/10" />
                        </div>
                      ))}
                    </div>
                  </Screen>
                  {/* 03 share: share sheet */}
                  <Screen p={p} i={2}>
                    <div className="relative h-full rounded-[28px] bg-gradient-to-b from-[#e7fbf3] to-[#b5ecd5] p-4 pt-12">
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <div className="h-24 rounded-xl bg-gradient-to-br from-[#12b886] to-[#7c5cff]" />
                        <div className="mt-3 h-2 w-2/3 rounded bg-[#1d1b2e]/15" />
                        <div className="mt-2 h-2 w-1/2 rounded bg-[#1d1b2e]/10" />
                      </div>
                      <div className="absolute inset-x-3 bottom-3 rounded-3xl bg-white p-4 shadow-lg">
                        <p className="text-center text-xs font-semibold text-[#1d1b2e]">Share page</p>
                        <div className="mt-3 flex justify-between">
                          {["#12b886", "#7c5cff", "#f97362", "#1d1b2e"].map((c) => (
                            <span key={c} className="h-10 w-10 rounded-full" style={{ background: c }} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </Screen>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
      <section className="flex h-[60vh] items-center justify-center text-[#1d1b2e]/40">End of demo · scroll back up to replay</section>
    </div>
  );
}
