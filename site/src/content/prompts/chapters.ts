export default String.raw`# Build "Chapters": a pinned product story with a turning phone

Build one client component (Chapters.tsx, "use client") in a React / Next.js + Tailwind CSS project.
Install framer-motion if missing. Render it as a full page section (e.g. from app/page.tsx).
No images: the phone and its three screens are built from divs.

## How it works
- A section 400vh tall with a sticky 100vh stage. useScroll({ target, offset: ["start start", "end end"] })
  -> scrollYProgress, smoothed with useSpring({ stiffness: 110, damping: 24, mass: 0.4 }) = p.
- The scene stays pinned while scroll steps through 3 chapters. Each chapter owns a third of the scroll.
- Left column: copy that crossfades per chapter + 3 progress rails. Right column: a phone that turns in 3D
  and swaps its screen. The pastel background changes color with each chapter.

## Data
~~~ts
const chapters = [
  { n: "01", title: "Capture anything.", body: "Point, tap, done. Lumi grabs notes, receipts and whiteboards in one motion.", accent: "#7c5cff" },
  { n: "02", title: "It sorts itself.", body: "Everything lands in the right place, tagged and searchable, before you look.", accent: "#f97362" },
  { n: "03", title: "Share in a tap.", body: "Send a clean, beautiful page to anyone. No account needed on their end.", accent: "#12b886" },
];
// [in, full, hold, out] for chapter i
const stops = (i: number): [number, number, number, number] => {
  const a = i / 3, b = (i + 1) / 3;
  return [a - 0.06, a + 0.04, b - 0.06, b + 0.02];
};
~~~
Chapter 0 must be visible at load and chapter 2 must stay at the end, so for i === 0 use the input
[0, 0.001, s[2], s[3]] (never two equal stops) with output starting at 1; for i === 2 keep the last output at 1.

## Pieces
~~~tsx
function ChapterCopy({ p, i }) {
  const s = stops(i);
  const input = i === 0 ? [0, 0.001, s[2], s[3]] : s;
  const opacity = useTransform(p, input, [i === 0 ? 1 : 0, 1, 1, i === 2 ? 1 : 0]);
  const y = useTransform(p, input, [i === 0 ? 0 : 40, 0, 0, i === 2 ? 0 : -40]);
  const c = chapters[i];
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col justify-center">
      <span className="font-mono text-sm" style={{ color: c.accent }}>{c.n} / 03</span>
      <h2 className="mt-3 text-[clamp(2.4rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-[#1d1b2e]">{c.title}</h2>
      <p className="mt-5 max-w-sm text-lg text-[#1d1b2e]/60">{c.body}</p>
    </motion.div>
  );
}

function RailItem({ p, i }) {
  const fill = useTransform(p, [i / 3, (i + 1) / 3], [0, 1]);
  return (
    <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#1d1b2e]/10">
      <motion.div style={{ scaleX: fill, background: chapters[i].accent }} className="h-full origin-left rounded-full" />
    </div>
  );
}

function Screen({ p, i, children }) {
  const s = stops(i);
  const input = i === 0 ? [0, 0.001, s[2], s[3]] : s;
  const opacity = useTransform(p, input, [i === 0 ? 1 : 0, 1, 1, i === 2 ? 1 : 0]);
  const scale = useTransform(p, input, [1, 1, 1, i === 2 ? 1 : 0.94]);
  return <motion.div style={{ opacity, scale }} className="absolute inset-0 p-5">{children}</motion.div>;
}
~~~

## Layout
- Root bg #f7f5fb. Sticky stage: h-screen overflow-hidden. Content: relative mx-auto grid h-full max-w-6xl
  items-center gap-10 px-6 md:grid-cols-2.
- Left: brand row (20px rounded-md square with gradient #7c5cff -> #f97362 -> #12b886, then "Lumi"), mb-8;
  a relative h-[260px] box holding the 3 ChapterCopy layers; then mt-10 flex max-w-sm gap-2 with 3 RailItems.
- Right (hidden below md): wrapper [perspective:1400px], centered. The phone is a motion.div:
  aspect-[9/19] w-[min(26vw,300px)] rounded-[46px] bg-[#16141f] p-3,
  shadow 0 60px 80px -20px rgba(29,27,46,.45), style:
  rotateY = useTransform(p, [0, 0.33, 0.66, 1], [-28, -8, 12, 26])
  rotateZ = useTransform(p, [0, 0.5, 1], [4, -2, 3])
  y       = useTransform(p, [0, 0.5, 1], [20, -10, 20])
  Inside: white rounded-[36px] screen, overflow-hidden, with a dynamic-island pill (h-6 w-24, top-2, centered, z-10).

## The three screens
1. Capture: rounded-[28px], gradient #2a2346 -> #7c5cff, pt-12. A 3:4 viewfinder with a white/70 2px border and
   four thick white corner brackets; inside it a white/90 "document" with 4 grey lines (widths 90/70/80/50%).
   A 56px shutter ring (border-4 white, bg white/30) pinned at the bottom.
2. Sort: bg #fff5f2, stacked cards gap-3: Receipts 12 (#f97362), Ideas 31 (#7c5cff), Travel 7 (#12b886),
   Work 18 (#f5a524). Each card: white, rounded-2xl, shadow-sm, colored 24px rounded-lg chip, bold label,
   count on the right in 40% ink, and a thin grey bar under it.
3. Share: gradient #e7fbf3 -> #b5ecd5. A white card with a #12b886 -> #7c5cff image block and two grey lines.
   A bottom share sheet (absolute inset-x-3 bottom-3, white, rounded-3xl, shadow-lg): "Share page" and
   four 40px circles (#12b886, #7c5cff, #f97362, #1d1b2e).

## Background: pastel mesh that changes per chapter
Three blurred blobs whose colors are motion values:
~~~ts
const blobA = useTransform(p, [0, 0.33, 0.66, 1], ["#c9b8ff", "#c9b8ff", "#ffc2b4", "#b5ecd5"]);
const blobB = useTransform(p, [0, 0.33, 0.66, 1], ["#ffd6f2", "#ffe0b8", "#ffd1d1", "#d6f5ff"]);
const blobC = useTransform(p, [0, 0.33, 0.66, 1], ["#bfe3ff", "#d9ccff", "#ffe8b0", "#c9f2c7"]);
~~~
- A: -left-[10%] -top-[20%] h-[70vh] w-[60vw] rounded-full blur-[100px]
- B: -right-[10%] top-[10%] h-[70vh] w-[55vw] rounded-full blur-[110px]
- C: -bottom-[25%] left-[25%] h-[60vh] w-[55vw] rounded-full blur-[110px]
On top, a dot grid at opacity-50: radial-gradient(rgba(29,27,46,.18) 1px, transparent 1px), size 22px.
After the section, a 60vh block with "End of demo · scroll back up to replay" in ink/40.

## Done when
Chapter 01 and the capture screen show at load. Scrolling fills the rails one by one, crossfades the copy
and the phone screens, turns the phone from facing right to facing left, and tints the background
violet -> peach -> mint. Scrolling up reverses it all. To add a chapter, add data and divide by the new count.
`;
