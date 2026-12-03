export default String.raw`# Build "Orbit": a space-mission page with a scroll-driven warp-speed starfield

Build one page in an existing Next.js (App Router) + Tailwind CSS v4 + TypeScript project.
Install framer-motion if missing. app/page.tsx is a client component ("use client").
The starfield is a plain 2D canvas: do NOT use three.js or any other library.

## Look & feel
- Background #03050a. Text white. Accent: Tailwind cyan-200/300 and indigo-300/400.
- Labels: font-mono, text-xs, uppercase, tracking 0.3-0.4em, cyan-200/80.
- Headlines: font-semibold, tracking -0.05em, leading 0.85.

## 1. Fixed canvas starfield (the signature effect)
A canvas fixed behind everything (fixed inset-0 h-full w-full). All page content sits above it in a
relative z-10 wrapper. Star speed comes from a ref so scrolling never re-renders React:

~~~tsx
function Starfield({ speedRef }: { speedRef: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const stars = Array.from({ length: 700 }, () => ({
      x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(),
    }));
    let raf = 0, w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const tick = () => {
      const speed = 0.0015 + speedRef.current * 0.03;
      ctx.fillStyle = "rgba(3,5,10,0.35)";          // low alpha = motion trails
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      for (const s of stars) {
        const pz = s.z;
        s.z -= speed;
        if (s.z <= 0.01) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; continue; }
        const sx = cx + (s.x / s.z) * cx, sy = cy + (s.y / s.z) * cy;   // projected now
        const px = cx + (s.x / pz) * cx,  py = cy + (s.y / pz) * cy;    // projected last frame
        const a = 1 - s.z;
        ctx.strokeStyle = "rgba(" + (170 + a * 85) + "," + (220 + a * 35) + ",255," + a + ")";
        ctx.lineWidth = a * 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke();  // streak
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [speedRef]);
  return <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />;
}
~~~

Drive the speed from page scroll. Warp peaks at 25% of the page, then settles to a cruise:

~~~tsx
const speed = useRef(0);
const { scrollYProgress } = useScroll();
useEffect(() => scrollYProgress.on("change", (v) => {
  speed.current = v < 0.25 ? v / 0.25 : Math.max(0.15, 1 - (v - 0.25) * 3);
}), [scrollYProgress]);
~~~

## 2. Nav
px-8 py-6, mono uppercase labels: "◉ Orbit" left, "Mission · Crew · Science" middle (sm+), "T-minus 412d" right.

## 3. Hero that flies into the camera
motion.header, h-[92vh], centered. style = { opacity, scale } where
opacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]) and scale = useTransform(scrollYProgress, [0, 0.18], [1, 1.6]).
- Eyebrow "Mission 07 · Sample return" (mono, cyan-300, tracking 0.4em).
- H1 at clamp(3rem, 10vw, 9rem): "Beyond the" line break, "last light" with
  bg-gradient-to-r from-cyan-200 via-white to-indigo-300 bg-clip-text text-transparent.
- "Scroll to engage drive ↓" in mono, white/50.
Then an empty h-[60vh] spacer so the warp has room to play.

## 4. Stats with count-up
Three glass cards (rounded-2xl, border cyan-200/15, bg #03050a at 70%, backdrop-blur, p-8):
412 "M km" Distance to target · 7 " yrs" Mission duration · 38 Instruments aboard.
Numbers count up once when visible. Write to textContent so React doesn't re-render each frame:

~~~tsx
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString() + suffix; } });
    return () => c.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}
~~~

## 5. Flight-plan timeline that draws itself
H2 "Flight plan". A vertical rail (left 7px, w-px, white/10) with a second rail on top:
motion.div with origin-top, gradient from cyan-300 to indigo-400, style={{ scaleY }} where
scaleY = useTransform(useScroll({ target: timelineRef, offset: ["start 70%", "end 60%"] }).scrollYProgress, [0, 1], [0, 1]).
Each milestone slides in from x -20 when in view (margin -120px), with a 14px ring dot (border-2 cyan-300) on the rail:
2027 Launch from Kourou on a heavy-lift rocket. · 2028 Gravity assist around Venus. ·
2031 Arrival and orbital insertion. · 2032 First surface samples returned to orbit. · 2034 Capsule returns to Earth.

## 6. Closing CTA
"Follow the launch live." at clamp(2rem, 6vw, 4.5rem) and a cyan-200 pill "Get mission alerts" with black text.

## Quality bar
- 60fps on a laptop: one canvas, no per-frame React state.
- Cap devicePixelRatio at 2. Clean up rAF and listeners on unmount.
- If prefers-reduced-motion is set, keep speed at the cruise value and skip the hero scale.
- Swap in my mission name, numbers and dates if provided; keep every visual value.
`;
