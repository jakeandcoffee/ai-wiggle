"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;
const headline = "Think at the speed of night.".split(" ");

const blobs = [
  { c: "#7c5cff", s: 620, x: ["-10%", "15%", "-10%"], y: ["-20%", "5%", "-20%"], d: 18, l: "10%", t: "-10%" },
  { c: "#2dd4bf", s: 520, x: ["10%", "-15%", "10%"], y: ["0%", "15%", "0%"], d: 22, l: "45%", t: "5%" },
  { c: "#f472b6", s: 460, x: ["0%", "20%", "0%"], y: ["10%", "-10%", "10%"], d: 26, l: "65%", t: "-15%" },
];

const features = [
  { icon: "◐", title: "Context that remembers", body: "Nocturne keeps every doc, thread and decision in one searchable memory." },
  { icon: "✦", title: "Drafts in one keystroke", body: "Press ⌘J anywhere and get a first draft written in your team's voice." },
  { icon: "⌁", title: "Private by default", body: "Your data is encrypted at rest and never used to train shared models." },
];

export default function Nocturne() {
  const windowRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: windowRef, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const glow = useTransform(scrollYProgress, [0, 1], [0, 0.6]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#07060b] font-sans text-[#ecebf5]">
      {/* Aurora */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden">
        {blobs.map((b, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full opacity-40 blur-[110px]"
            style={{ background: b.c, width: b.s, height: b.s, left: b.l, top: b.t }}
            animate={{ x: b.x, y: b.y }}
            transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_40%,#07060b)]" />
      </div>

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="h-5 w-5 rounded-full bg-[conic-gradient(#7c5cff,#2dd4bf,#f472b6,#7c5cff)]" /> Nocturne
        </span>
        <div className="hidden gap-8 text-sm text-white/60 md:flex">
          <span>Product</span><span>Security</span><span>Pricing</span><span>Changelog</span>
        </div>
        <span className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm backdrop-blur">Sign in</span>
      </nav>

      <header className="relative z-10 mx-auto max-w-6xl px-6 pb-16 pt-20 text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70"
        >
          ✦ Nocturne 2.0 is here
        </motion.span>
        <h1 className="mx-auto mt-8 max-w-4xl text-[clamp(2.8rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
          {headline.map((w, i) => (
            <motion.span
              key={i}
              className="mr-[0.25em] inline-block"
              initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="mx-auto mt-6 max-w-xl text-lg text-white/60"
        >
          The AI workspace that drafts, recalls and plans while you focus on the work that matters.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease }}
          className="mt-10 flex justify-center gap-3"
        >
          <span className="rounded-full bg-white px-6 py-3 text-sm font-medium text-black">Start for free</span>
          <span className="rounded-full border border-white/15 px-6 py-3 text-sm">Watch demo</span>
        </motion.div>
      </header>

      {/* Product window that tilts flat on scroll */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 [perspective:1400px]">
        <motion.div
          ref={windowRef}
          style={{ rotateX, scale }}
          className="relative origin-top overflow-hidden rounded-2xl border border-white/10 bg-[#0f0e17] shadow-2xl"
        >
          <motion.div style={{ opacity: glow }} className="absolute -inset-px rounded-2xl bg-[linear-gradient(120deg,#7c5cff55,transparent_40%,#2dd4bf44)]" />
          <div className="relative flex h-[460px]">
            <aside className="hidden w-52 border-r border-white/10 p-4 sm:block">
              {["Inbox", "Projects", "Memory", "Drafts", "Settings"].map((x, i) => (
                <div key={x} className={`mb-1 rounded-md px-3 py-2 text-sm ${i === 2 ? "bg-white/10" : "text-white/50"}`}>{x}</div>
              ))}
            </aside>
            <div className="flex-1 p-6">
              <div className="mb-6 h-3 w-40 rounded bg-white/15" />
              {[85, 70, 92, 55].map((w, i) => (
                <div key={i} className="mb-3 h-2.5 rounded bg-white/8" style={{ width: `${w}%` }} />
              ))}
              <div className="mt-8 rounded-xl border border-[#7c5cff]/40 bg-[#7c5cff]/10 p-4">
                <p className="text-xs text-[#b5a6ff]">Nocturne · drafting</p>
                {[95, 80, 60].map((w, i) => (
                  <div key={i} className="mt-2 h-2.5 rounded bg-white/15" style={{ width: `${w}%` }} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto mt-24 max-w-5xl px-6 text-center text-sm text-white/40">
        <p>Trusted by teams at</p>
        <div className="mt-5 flex flex-wrap justify-center gap-x-12 gap-y-3 text-lg font-semibold tracking-tight text-white/30">
          <span>Halcyon</span><span>Northwind</span><span>Parallax</span><span>Quartzline</span><span>Ember&nbsp;Labs</span>
        </div>
      </section>

      <section className="relative z-10 mx-auto grid max-w-6xl gap-5 px-6 py-28 md:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay: i * 0.12, ease }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-7"
          >
            <span className="text-2xl text-[#b5a6ff]">{f.icon}</span>
            <h3 className="mt-5 text-xl font-semibold tracking-tight">{f.title}</h3>
            <p className="mt-2 text-white/55">{f.body}</p>
          </motion.div>
        ))}
      </section>

      <section className="relative z-10 px-6 pb-28 text-center">
        <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold tracking-[-0.03em]">Your best work happens after dark.</h2>
        <span className="mt-8 inline-block rounded-full bg-white px-7 py-3 text-sm font-medium text-black">Get Nocturne</span>
      </section>
    </div>
  );
}
