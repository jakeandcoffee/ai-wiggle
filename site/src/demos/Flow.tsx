"use client";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Flow: giant text fills with liquid as you scroll. A stream pours in from the
// top, two wave layers roll across the surface, and the level follows scroll.
// The text is an SVG clipPath, so any word or logo shape works.
// ---------------------------------------------------------------------------

const WORD = "FLOW";
// Wave path: repeats every 500 units so sliding it by -500 loops seamlessly.
const wave = (amp: number) =>
  `M0 0 Q125 ${-amp} 250 0 T500 0 T750 0 T1000 0 T1250 0 T1500 0 T1750 0 T2000 0 V900 H0 Z`;

const bubbles = [
  [6, 14, 9], [14, 8, 12], [23, 18, 10], [35, 10, 14], [48, 6, 11], [57, 16, 13],
  [66, 9, 9], [74, 20, 15], [83, 12, 10], [91, 7, 12], [40, 22, 16], [70, 5, 11],
];

export default function Flow() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.5 });

  // Liquid surface height inside the SVG (y=360 is the bottom of the letters, 40 the top).
  const level = useTransform(p, [0.08, 0.85], [360, 40]);
  const streamH = useTransform(level, (v) => v + 320);
  const streamOpacity = useTransform(p, [0.02, 0.08, 0.82, 0.9], [0, 1, 1, 0]);
  const sun = useTransform(p, [0, 1], ["0%", "-25%"]);
  const [pct, setPct] = useState(0);
  useMotionValueEvent(p, "change", (v) => setPct(Math.round(Math.min(1, Math.max(0, (v - 0.08) / 0.77)) * 100)));

  return (
    <div className="font-sans text-white" style={{ background: "#2b1055" }}>
      <section ref={ref} className="relative h-[320vh]">
        <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
          {/* Sunset background */}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, #ff9a76 0%, #ff6a88 38%, #a83279 68%, #2b1055 100%)" }}
          />
          <motion.div
            style={{ y: sun }}
            className="absolute left-1/2 top-[58%] aspect-square w-[min(70vw,620px)] -translate-x-1/2 rounded-full"
          >
            <div
              className="h-full w-full rounded-full"
              style={{ background: "radial-gradient(circle, #ffe29a 0%, #ffb36b 35%, rgba(255,140,100,0) 70%)" }}
            />
          </motion.div>
          {/* horizon stripes */}
          <div
            className="absolute inset-x-0 bottom-0 h-[35%] opacity-30"
            style={{ backgroundImage: "repeating-linear-gradient(180deg, transparent 0 14px, rgba(43,16,85,.9) 14px 18px)" }}
          />
          {/* rising bubbles */}
          {bubbles.map(([x, s, d], i) => (
            <motion.span
              key={i}
              className="absolute bottom-[-40px] rounded-full border border-white/50 bg-white/10 backdrop-blur-sm"
              style={{ left: `${x}%`, width: s, height: s }}
              animate={{ y: [0, -1100], x: [0, i % 2 ? 20 : -20, 0], opacity: [0, 0.9, 0] }}
              transition={{ duration: d, repeat: Infinity, delay: i * 0.9, ease: "easeOut" }}
            />
          ))}

          <p className="relative z-10 mb-4 text-xs uppercase tracking-[0.4em] text-white/80">Motion · Pour & fill</p>

          <svg viewBox="0 -320 1000 720" className="relative z-10 w-[min(92vw,1000px)] overflow-visible">
            <defs>
              <clipPath id="flow-text">
                <text x="500" y="360" textAnchor="middle" fontSize="330" fontWeight="900" letterSpacing="-10" fontFamily="Arial Black, Arial, sans-serif">
                  {WORD}
                </text>
              </clipPath>
              <linearGradient id="flow-liquid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffe08a" />
                <stop offset="1" stopColor="#ff7a3d" />
              </linearGradient>
            </defs>

            {/* the pouring stream */}
            <motion.rect x="491" y="-320" width="18" rx="9" style={{ height: streamH, opacity: streamOpacity }} fill="url(#flow-liquid)" />

            {/* empty "glass": the outlined word */}
            <text x="500" y="360" textAnchor="middle" fontSize="330" fontWeight="900" letterSpacing="-10" fontFamily="Arial Black, Arial, sans-serif" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.75)" strokeWidth="3">
              {WORD}
            </text>

            {/* liquid, clipped to the letters */}
            <g clipPath="url(#flow-text)">
              <motion.g style={{ y: level }}>
                <motion.path
                  d={wave(26)}
                  fill="#ff9a4d"
                  opacity=".75"
                  animate={{ x: [-500, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
                />
                <motion.path
                  d={wave(18)}
                  fill="url(#flow-liquid)"
                  animate={{ x: [0, -500] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
              </motion.g>
            </g>
          </svg>

          <div className="relative z-10 mt-6 flex items-center gap-4 text-sm">
            <span className="h-1 w-40 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
            </span>
            <span className="w-16 font-mono tabular-nums">{pct}%</span>
          </div>
          <p className="relative z-10 mt-3 text-xs uppercase tracking-[0.35em] text-white/70">
            {pct === 0 ? "Scroll to pour ↓" : pct === 100 ? "Full. Scroll up to drain." : "Pouring…"}
          </p>
        </div>
      </section>
      <section className="flex h-[60vh] items-center justify-center text-white/50">End of demo · scroll back up to replay</section>
    </div>
  );
}
