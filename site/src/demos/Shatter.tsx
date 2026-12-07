"use client";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

// ---------------------------------------------------------------------------
// Shatter: a card breaks into 3D shards as you scroll, then reassembles.
// Trick: every shard is a FULL copy of the card, clipped to one triangle.
// So the pieces show the real card face, not a fake texture.
// ---------------------------------------------------------------------------

// Triangle mesh over the card, in % coordinates. A 4x3 grid of points with a
// little hand-picked jitter, each cell split into two triangles = 24 shards.
const cols = [0, 27, 52, 76, 100];
const rows = [0, 36, 68, 100];
const jitter = [
  [0, 0, 0, 0, 0],
  [0, 4, -5, 3, 0],
  [0, -3, 4, -4, 0],
  [0, 0, 0, 0, 0],
];
const pt = (c: number, r: number) => {
  const j = jitter[r][c];
  return [cols[c] + (c > 0 && c < 4 ? j : 0), rows[r] + (r > 0 && r < 3 ? -j : 0)] as const;
};

type ShardDef = { clip: string; dx: number; dy: number; rot: number; rx: number; ry: number };
const shardDefs: ShardDef[] = [];
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 4; c++) {
    const a = pt(c, r), b = pt(c + 1, r), d = pt(c, r + 1), e = pt(c + 1, r + 1);
    const tris = (r + c) % 2 === 0 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
    tris.forEach((t, k) => {
      const cx = (t[0][0] + t[1][0] + t[2][0]) / 3;
      const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      const seed = r * 8 + c * 2 + k;
      shardDefs.push({
        clip: `polygon(${t.map(([x, y]) => `${x}% ${y}%`).join(", ")})`,
        // fly outward from the center, further for edge pieces
        dx: (cx - 50) * (5 + (seed % 3)),
        dy: (cy - 50) * (5 + ((seed + 1) % 3)),
        rot: ((seed * 47) % 120) - 60,
        rx: ((seed * 31) % 140) - 70,
        ry: ((seed * 53) % 140) - 70,
      });
    });
  }
}

function CardFace() {
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-[28px] border border-white/30"
      style={{
        background:
          "radial-gradient(120% 90% at 0% 0%, #a78bfa 0%, transparent 55%), radial-gradient(90% 90% at 100% 100%, #22d3ee 0%, transparent 55%), linear-gradient(135deg, #4c1d95, #be185d 55%, #f59e0b)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), inset 0 0 60px rgba(255,255,255,.15)",
      }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,.35)_45%,transparent_60%)]" />
      <div className="absolute left-[7%] top-[10%] text-xs uppercase tracking-[0.35em] text-white/80">Motion · 01</div>
      <div className="absolute bottom-[12%] left-[7%] text-[clamp(2.4rem,7vw,5rem)] font-black leading-none tracking-tight text-white">
        SHATTER
      </div>
      <div className="absolute right-[7%] top-[10%] h-10 w-10 rounded-full border border-white/50 bg-white/20" />
    </div>
  );
}

function Shard({ t, d }: { t: MotionValue<number>; d: ShardDef }) {
  const x = useTransform(t, (v) => v * d.dx);
  const y = useTransform(t, (v) => v * d.dy);
  const rotate = useTransform(t, (v) => v * d.rot);
  const rotateX = useTransform(t, (v) => v * d.rx);
  const rotateY = useTransform(t, (v) => v * d.ry);
  const glow = useTransform(t, [0, 0.15, 1], [0, 1, 0.6]);
  return (
    <motion.div className="absolute inset-0" style={{ x, y, rotate, rotateX, rotateY, clipPath: d.clip }}>
      <CardFace />
      {/* bright edge light that appears while the shards are apart */}
      <motion.div style={{ opacity: glow }} className="absolute inset-0 bg-white/10 mix-blend-overlay" />
    </motion.div>
  );
}

function Caption({ p, range, children }: { p: MotionValue<number>; range: [number, number, number, number]; children: React.ReactNode }) {
  const opacity = useTransform(p, range, [0, 1, 1, 0]);
  const y = useTransform(p, [range[0], range[1]], [16, 0]);
  return (
    <motion.p style={{ opacity, y }} className="absolute inset-x-0 text-center text-2xl font-semibold tracking-tight text-white sm:text-4xl">
      {children}
    </motion.p>
  );
}

export default function Shatter() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  // 0 = whole card, 1 = fully exploded. Breaks, holds, then reassembles.
  const t = useTransform(p, [0.08, 0.42, 0.6, 0.92], [0, 1, 1, 0]);
  const cardTilt = useTransform(p, [0, 1], [8, -8]);
  const hint = useTransform(p, [0, 0.05], [1, 0]);

  return (
    <div className="bg-[#05060f] font-sans text-white">
      <section ref={ref} className="relative h-[320vh]">
        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
          {/* Aurora background */}
          <div className="absolute inset-0">
            {[
              { c: "#6d28d9", w: 60, l: "-10%", t: "-20%", d: 22, x: ["0%", "12%", "0%"] },
              { c: "#0891b2", w: 50, l: "55%", t: "5%", d: 26, x: ["0%", "-14%", "0%"] },
              { c: "#db2777", w: 45, l: "20%", t: "55%", d: 30, x: ["0%", "10%", "0%"] },
            ].map((b, i) => (
              <motion.div
                key={i}
                className="absolute aspect-square rounded-full opacity-40 blur-[120px]"
                style={{ background: b.c, width: `${b.w}vw`, left: b.l, top: b.t }}
                animate={{ x: b.x, y: ["0%", "8%", "0%"] }}
                transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
            {/* glowing perspective grid */}
            <div
              className="absolute inset-x-0 bottom-0 h-[55%] opacity-40 [transform:perspective(600px)_rotateX(60deg)] [transform-origin:bottom]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(167,139,250,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,.6) 1px, transparent 1px)",
                backgroundSize: "60px 60px",
                maskImage: "linear-gradient(to top, black, transparent)",
                WebkitMaskImage: "linear-gradient(to top, black, transparent)",
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#05060f_85%)]" />
          </div>

          <div className="absolute top-[12%] h-12 w-full">
            <Caption p={p} range={[0, 0.02, 0.1, 0.16]}>Scroll to break it.</Caption>
            <Caption p={p} range={[0.2, 0.3, 0.5, 0.58]}>Every shard is the real card.</Caption>
            <Caption p={p} range={[0.66, 0.76, 0.96, 1.01]}>…and back together.</Caption>
          </div>

          <motion.div
            style={{ rotateX: cardTilt }}
            className="relative aspect-[16/10] w-[min(78vw,560px)] [transform-style:preserve-3d] [perspective:1200px]"
          >
            {shardDefs.map((d, i) => (
              <Shard key={i} t={t} d={d} />
            ))}
          </motion.div>

          <motion.p style={{ opacity: hint }} className="absolute bottom-10 text-xs uppercase tracking-[0.35em] text-white/50">
            Scroll ↓
          </motion.p>
        </div>
      </section>
      <section className="flex h-[60vh] items-center justify-center text-white/40">End of demo · scroll back up to replay</section>
    </div>
  );
}
