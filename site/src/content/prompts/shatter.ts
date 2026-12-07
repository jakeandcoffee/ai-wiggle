export default String.raw`# Build "Shatter": a card that breaks into 3D shards on scroll

Build one client component (Shatter.tsx, "use client") in a React / Next.js + Tailwind CSS project.
Install framer-motion if missing. Render it as a full page section (e.g. from app/page.tsx).
No images: the card, aurora and grid are pure CSS.

## How it works
- A section 320vh tall with a sticky 100vh stage. useScroll({ target, offset: ["start start", "end end"] })
  gives scrollYProgress 0..1, smoothed with useSpring({ stiffness: 120, damping: 24, mass: 0.4 }) = p.
- t = useTransform(p, [0.08, 0.42, 0.6, 0.92], [0, 1, 1, 0]). 0 = whole card, 1 = fully exploded.
  The card breaks, holds apart, then reassembles while you keep scrolling.
- The trick: every shard is a FULL copy of the card face, clipped with clip-path: polygon(...) to one
  triangle. Stacked at t=0 they look like one card; spread apart they show the real content.

## Triangle mesh (24 shards)
~~~ts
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
        clip: "polygon(" + t.map(([x, y]) => x + "% " + y + "%").join(", ") + ")",
        dx: (cx - 50) * (5 + (seed % 3)),        // fly outward from the center
        dy: (cy - 50) * (5 + ((seed + 1) % 3)),
        rot: ((seed * 47) % 120) - 60,
        rx: ((seed * 31) % 140) - 70,
        ry: ((seed * 53) % 140) - 70,
      });
    });
  }
}
~~~

## Card face (rendered once per shard)
~~~tsx
function CardFace() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[28px] border border-white/30"
      style={{
        background: "radial-gradient(120% 90% at 0% 0%, #a78bfa 0%, transparent 55%), radial-gradient(90% 90% at 100% 100%, #22d3ee 0%, transparent 55%), linear-gradient(135deg, #4c1d95, #be185d 55%, #f59e0b)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), inset 0 0 60px rgba(255,255,255,.15)",
      }}>
      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,.35)_45%,transparent_60%)]" />
      <div className="absolute left-[7%] top-[10%] text-xs uppercase tracking-[0.35em] text-white/80">Motion · 01</div>
      <div className="absolute bottom-[12%] left-[7%] text-[clamp(2.4rem,7vw,5rem)] font-black leading-none tracking-tight text-white">SHATTER</div>
      <div className="absolute right-[7%] top-[10%] h-10 w-10 rounded-full border border-white/50 bg-white/20" />
    </div>
  );
}
~~~
Replace the face with anything (logo, product shot, pricing card): the shards always show it.

## Shard
~~~tsx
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
      <motion.div style={{ opacity: glow }} className="absolute inset-0 bg-white/10 mix-blend-overlay" />
    </motion.div>
  );
}
~~~

## Stage
- Page background #05060f, white text.
- Card wrapper: motion.div, relative, aspect-[16/10], w-[min(78vw,560px)], [transform-style:preserve-3d],
  [perspective:1200px], style rotateX = useTransform(p, [0, 1], [8, -8]). Map all 24 shardDefs to Shard.
- Captions near the top (absolute top-[12%], centered, text-2xl sm:text-4xl font-semibold). Each fades by range
  with opacity [0,1,1,0] and rises 16px -> 0:
  "Scroll to break it." [0, 0.02, 0.1, 0.16]; "Every shard is the real card." [0.2, 0.3, 0.5, 0.58];
  "...and back together." [0.66, 0.76, 0.96, 1.01].
- "SCROLL ↓" hint at bottom-10, text-xs uppercase tracking-[0.35em] white/50, opacity fades [0, 0.05] -> [1, 0].
- After the section, a 60vh block: "End of demo · scroll back up to replay" in white/40.

## Background (behind everything in the sticky stage)
1. Aurora: three blurred circles (absolute, aspect-square, rounded-full, opacity-40, blur-[120px]),
   each animating x and y forever with easeInOut:
   - #6d28d9, 60vw, left -10%, top -20%, 22s, x 0% -> 12% -> 0%
   - #0891b2, 50vw, left 55%, top 5%, 26s, x 0% -> -14% -> 0%
   - #db2777, 45vw, left 20%, top 55%, 30s, x 0% -> 10% -> 0%
   all with y 0% -> 8% -> 0%.
2. Glowing perspective grid floor: absolute bottom-0, h-[55%], opacity-40,
   transform perspective(600px) rotateX(60deg), origin bottom; two 1px linear-gradients in rgba(167,139,250,.6)
   at 60px spacing, masked "linear-gradient(to top, black, transparent)".
3. Vignette: radial-gradient(ellipse at center, transparent 35%, #05060f 85%).

## Done when
The card sits whole at load, cracks into 24 tumbling 3D triangles as you scroll, holds apart with the text
visibly split across shards, then snaps back into one clean card. Scrolling up plays it in reverse.
Respect prefers-reduced-motion by setting t to 0 (no explosion) when it is on.
`;
