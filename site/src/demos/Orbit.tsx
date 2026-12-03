"use client";
import { animate, motion, useInView, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

// Fixed canvas starfield. Speed rises with page scroll, stretching stars into warp streaks.
function Starfield({ speedRef }: { speedRef: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const stars = Array.from({ length: 700 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random(),
    }));
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      const speed = 0.0015 + speedRef.current * 0.03;
      ctx.fillStyle = "rgba(3,5,10,0.35)";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      for (const s of stars) {
        const pz = s.z;
        s.z -= speed;
        if (s.z <= 0.01) {
          s.x = (Math.random() - 0.5) * 2;
          s.y = (Math.random() - 0.5) * 2;
          s.z = 1;
          continue;
        }
        const sx = cx + (s.x / s.z) * cx;
        const sy = cy + (s.y / s.z) * cy;
        const px = cx + (s.x / pz) * cx;
        const py = cy + (s.y / pz) * cy;
        const a = 1 - s.z;
        ctx.strokeStyle = `rgba(${170 + a * 85},${220 + a * 35},255,${a})`;
        ctx.lineWidth = a * 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [speedRef]);

  return <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />;
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString() + suffix;
      },
    });
    return () => controls.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

const stats = [
  { to: 412, suffix: "M km", label: "Distance to target" },
  { to: 7, suffix: " yrs", label: "Mission duration" },
  { to: 38, suffix: "", label: "Instruments aboard" },
];

const timeline = [
  ["2027", "Launch from Kourou on a heavy-lift rocket."],
  ["2028", "Gravity assist around Venus."],
  ["2031", "Arrival and orbital insertion."],
  ["2032", "First surface samples returned to orbit."],
  ["2034", "Capsule returns to Earth."],
];

export default function Orbit() {
  const speed = useRef(0);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.18], [1, 1.6]);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: tl } = useScroll({ target: timelineRef, offset: ["start 70%", "end 60%"] });
  const lineScale = useTransform(tl, [0, 1], [0, 1]);

  useEffect(() => {
    // Warp peaks in the first part of the page, then settles to a cruise.
    return scrollYProgress.on("change", (v) => {
      speed.current = v < 0.25 ? v / 0.25 : Math.max(0.15, 1 - (v - 0.25) * 3);
    });
  }, [scrollYProgress]);

  return (
    <div className="bg-[#03050a] font-sans text-white">
      <Starfield speedRef={speed} />

      <div className="relative z-10">
        <nav className="flex items-center justify-between px-8 py-6 font-mono text-xs uppercase tracking-[0.3em] text-cyan-200/80">
          <span>◉ Orbit</span>
          <span className="hidden sm:block">Mission · Crew · Science</span>
          <span>T-minus 412d</span>
        </nav>

        <motion.header
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="flex h-[92vh] flex-col items-center justify-center px-6 text-center"
        >
          <p className="font-mono text-xs uppercase tracking-[0.4em] text-cyan-300">Mission 07 · Sample return</p>
          <h1 className="mt-6 text-[clamp(3rem,10vw,9rem)] font-semibold leading-[0.85] tracking-[-0.05em]">
            Beyond the
            <br />
            <span className="bg-gradient-to-r from-cyan-200 via-white to-indigo-300 bg-clip-text text-transparent">
              last light
            </span>
          </h1>
          <p className="mt-8 font-mono text-xs text-white/50">Scroll to engage drive ↓</p>
        </motion.header>

        <div className="h-[60vh]" />

        <section className="mx-auto grid max-w-5xl gap-6 px-6 py-24 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-cyan-200/15 bg-[#03050a]/70 p-8 backdrop-blur">
              <p className="text-5xl font-semibold tracking-tight text-cyan-100">
                <Counter to={s.to} suffix={s.suffix} />
              </p>
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-white/50">{s.label}</p>
            </div>
          ))}
        </section>

        <section ref={timelineRef} className="relative mx-auto max-w-3xl px-6 py-24">
          <h2 className="mb-14 text-4xl font-semibold tracking-tight">Flight plan</h2>
          <div className="relative pl-10">
            <div className="absolute bottom-0 left-[7px] top-0 w-px bg-white/10" />
            <motion.div
              style={{ scaleY: lineScale }}
              className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-gradient-to-b from-cyan-300 to-indigo-400"
            />
            {timeline.map(([year, text]) => (
              <motion.div
                key={year}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-120px" }}
                transition={{ duration: 0.7 }}
                className="relative mb-14 last:mb-0"
              >
                <span className="absolute -left-10 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-cyan-300 bg-[#03050a]" />
                <p className="font-mono text-sm text-cyan-300">{year}</p>
                <p className="mt-1 text-xl text-white/85">{text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="px-6 py-32 text-center">
          <h2 className="text-[clamp(2rem,6vw,4.5rem)] font-semibold tracking-tight">Follow the launch live.</h2>
          <span className="mt-8 inline-block rounded-full bg-cyan-200 px-7 py-3 text-sm font-medium text-black">
            Get mission alerts
          </span>
        </section>
      </div>
    </div>
  );
}
