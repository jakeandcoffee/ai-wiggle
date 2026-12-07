export default String.raw`# Build "Flow": giant text that fills with liquid as you scroll

Build one client component (Flow.tsx, "use client") in a React / Next.js + Tailwind CSS project.
Install framer-motion if missing. Render it as a full page section (e.g. from app/page.tsx).
No images: the word, liquid, sun and bubbles are inline SVG and CSS.

## How it works
- A section 320vh tall with a sticky 100vh stage (flex column, centered, overflow-hidden).
  useScroll({ target, offset: ["start start", "end end"] }) -> scrollYProgress, smoothed with
  useSpring({ stiffness: 90, damping: 22, mass: 0.5 }) = p.
- The word is an SVG clipPath built from a <text> element. The liquid is a group of wave paths inside
  that clip, and its y position follows scroll. So the liquid only ever shows inside the letters.
- Any word or logo shape works: change WORD, or swap the clipPath <text> for a <path>.

## Values
~~~ts
const WORD = "FLOW";
// Wave path that repeats every 500 units, so sliding it by -500 loops seamlessly.
const wave = (amp: number) =>
  "M0 0 Q125 " + -amp + " 250 0 T500 0 T750 0 T1000 0 T1250 0 T1500 0 T1750 0 T2000 0 V900 H0 Z";

const level = useTransform(p, [0.08, 0.85], [360, 40]);     // y=360 is the letters' baseline, 40 their top
const streamH = useTransform(level, (v) => v + 320);        // stream always reaches the surface
const streamOpacity = useTransform(p, [0.02, 0.08, 0.82, 0.9], [0, 1, 1, 0]);
const sun = useTransform(p, [0, 1], ["0%", "-25%"]);        // the sun rises as it fills
const [pct, setPct] = useState(0);
useMotionValueEvent(p, "change", (v) => setPct(Math.round(Math.min(1, Math.max(0, (v - 0.08) / 0.77)) * 100)));
~~~

## The SVG
~~~tsx
<svg viewBox="0 -320 1000 720" className="relative z-10 w-[min(92vw,1000px)] overflow-visible">
  <defs>
    <clipPath id="flow-text">
      <text x="500" y="360" textAnchor="middle" fontSize="330" fontWeight="900" letterSpacing="-10"
        fontFamily="Arial Black, Arial, sans-serif">{WORD}</text>
    </clipPath>
    <linearGradient id="flow-liquid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffe08a" />
      <stop offset="1" stopColor="#ff7a3d" />
    </linearGradient>
  </defs>

  {/* pouring stream */}
  <motion.rect x="491" y="-320" width="18" rx="9" style={{ height: streamH, opacity: streamOpacity }} fill="url(#flow-liquid)" />

  {/* the empty "glass": outlined word */}
  <text x="500" y="360" textAnchor="middle" fontSize="330" fontWeight="900" letterSpacing="-10"
    fontFamily="Arial Black, Arial, sans-serif" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.75)" strokeWidth="3">{WORD}</text>

  {/* liquid, clipped to the letters */}
  <g clipPath="url(#flow-text)">
    <motion.g style={{ y: level }}>
      <motion.path d={wave(26)} fill="#ff9a4d" opacity=".75"
        animate={{ x: [-500, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }} />
      <motion.path d={wave(18)} fill="url(#flow-liquid)"
        animate={{ x: [0, -500] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }} />
    </motion.g>
  </g>
</svg>
~~~
The two waves slide in opposite directions at different speeds, so the surface looks alive even when
the user stops scrolling.

## Around the word
- Above: "Motion · Pour & fill", text-xs uppercase tracking-[0.4em] white/80, mb-4.
- Below: a 160px progress bar (h-1, rounded, white/25 track, white fill at pct%) and the number in
  font-mono tabular-nums. Under it a status line, text-xs uppercase tracking-[0.35em] white/70:
  pct 0 -> "Scroll to pour ↓", pct 100 -> "Full. Scroll up to drain.", otherwise "Pouring...".
- After the section, a 60vh block with "End of demo · scroll back up to replay" in white/50.

## Background: synthwave sunset
1. Page bg #2b1055. Stage fill: linear-gradient(180deg, #ff9a76 0%, #ff6a88 38%, #a83279 68%, #2b1055 100%).
2. Sun: motion.div at left-1/2, top-[58%], -translate-x-1/2, aspect-square, w-[min(70vw,620px)], style y = sun.
   Inside, a circle with radial-gradient(circle, #ffe29a 0%, #ffb36b 35%, rgba(255,140,100,0) 70%).
3. Horizon stripes over the lower 35%: opacity-30,
   repeating-linear-gradient(180deg, transparent 0 14px, rgba(43,16,85,.9) 14px 18px).
4. Rising glass bubbles: 12 spans (absolute, bottom -40px, rounded-full, border white/50, bg white/10, backdrop-blur-sm).
   [leftPercent, size, seconds]: [6,14,9] [14,8,12] [23,18,10] [35,10,14] [48,6,11] [57,16,13]
   [66,9,9] [74,20,15] [83,12,10] [91,7,12] [40,22,16] [70,5,11].
   animate y 0 -> -1100, x 0 -> +/-20 -> 0 (alternate by index), opacity 0 -> 0.9 -> 0;
   repeat Infinity, delay index * 0.9s, ease easeOut.
Everything content-related sits at relative z-10 above the background.

## Done when
At load the outlined word is empty with 0%. Scrolling starts the stream and the liquid climbs through
every letter with rolling waves, the counter tracks it, the sun rises, and at 100% the stream stops.
Scrolling up drains it. Under prefers-reduced-motion, stop the wave and bubble loops (keep the scroll fill).
`;
