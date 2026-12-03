export default String.raw`# Build "Nocturne": a dark AI-product landing page with a living aurora

You are building a single landing page in an existing Next.js (App Router) + Tailwind CSS v4 + TypeScript project.
Install framer-motion if it is missing. Create the page as one client component at app/page.tsx ("use client").
Do not add any other libraries. No images: everything is CSS, divs and text.

## Look & feel
- Background: #07060b. Body text: #ecebf5. Secondary text: white at 55-60% opacity.
- Accent palette (aurora + details): violet #7c5cff, teal #2dd4bf, pink #f472b6, soft violet text #b5a6ff.
- Font: the project's sans (Geist or Inter). Headlines are font-semibold with very tight tracking (-0.04em) and leading 0.95.
- Generous spacing, max content width 72rem (max-w-6xl), horizontal padding 1.5rem.
- Shared easing for every entrance: cubic-bezier [0.22, 1, 0.36, 1].

## Sections, top to bottom

### 1. Aurora background (absolute, behind the hero, 900px tall, overflow hidden)
Three blurred circles that drift forever. Exact values:

~~~tsx
const blobs = [
  { c: "#7c5cff", s: 620, x: ["-10%", "15%", "-10%"], y: ["-20%", "5%", "-20%"], d: 18, l: "10%", t: "-10%" },
  { c: "#2dd4bf", s: 520, x: ["10%", "-15%", "10%"], y: ["0%", "15%", "0%"], d: 22, l: "45%", t: "5%" },
  { c: "#f472b6", s: 460, x: ["0%", "20%", "0%"], y: ["10%", "-10%", "10%"], d: 26, l: "65%", t: "-15%" },
];
// each: <motion.div className="absolute rounded-full opacity-40 blur-[110px]"
//   style={{ background: c, width: s, height: s, left: l, top: t }}
//   animate={{ x, y }} transition={{ duration: d, repeat: Infinity, ease: "easeInOut" }} />
~~~

On top of the blobs add a fade overlay: linear-gradient(to bottom, transparent 40%, #07060b).

### 2. Nav (relative z-10)
Left: a 20px circle filled with conic-gradient(#7c5cff, #2dd4bf, #f472b6, #7c5cff) + the word "Nocturne".
Center (md+): Product, Security, Pricing, Changelog in white/60, text-sm, gap-8.
Right: pill "Sign in" with border-white/15, bg-white/5, backdrop-blur.

### 3. Hero (centered, pt-20)
- Pill badge "✦ Nocturne 2.0 is here" fades up (y 10 -> 0, 0.8s).
- H1 "Think at the speed of night." at clamp(2.8rem, 7vw, 6rem), max-w-4xl.
  Split into words; each word is an inline-block motion.span with
  initial { opacity: 0, y: 24, filter: "blur(10px)" } -> animate { opacity: 1, y: 0, filter: "blur(0px)" },
  duration 0.9, delay 0.15 + index * 0.07.
- Subtitle (fade in, delay 0.7): "The AI workspace that drafts, recalls and plans while you focus on the work that matters."
- Two pills (fade up, delay 0.9): solid white "Start for free" (black text) and outlined "Watch demo".

### 4. Product window that tilts flat on scroll (the signature effect)
Wrapper: max-w-5xl with [perspective:1400px]. The window is a motion.div with a ref:

~~~tsx
const windowRef = useRef<HTMLDivElement>(null);
const { scrollYProgress } = useScroll({ target: windowRef, offset: ["start end", "center center"] });
const rotateX = useTransform(scrollYProgress, [0, 1], [28, 0]);
const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
const glow = useTransform(scrollYProgress, [0, 1], [0, 0.6]);
// <motion.div ref={windowRef} style={{ rotateX, scale }} className="origin-top rounded-2xl border border-white/10 bg-[#0f0e17] shadow-2xl overflow-hidden relative">
~~~

Inside: a glow layer (motion.div, opacity = glow, absolute -inset-px, background linear-gradient(120deg, #7c5cff55, transparent 40%, #2dd4bf44)),
then a 460px-tall fake app: a 13rem sidebar (Inbox, Projects, Memory [active, bg-white/10], Drafts, Settings)
and a main area of skeleton bars (rounded, bg-white/8, widths 85/70/92/55%) plus a violet "drafting" card
(border #7c5cff at 40%, bg #7c5cff at 10%, label "Nocturne · drafting" in #b5a6ff, three skeleton lines).

### 5. Logo strip
"Trusted by teams at" (white/40), then fictional wordmarks in white/30, text-lg semibold:
Halcyon, Northwind, Parallax, Quartzline, Ember Labs.

### 6. Feature cards (3 columns on md, py-28)
Cards: rounded-2xl, border-white/10, bg-white/[0.03], p-7. Each rises in on scroll:
initial { opacity: 0, y: 40 }, whileInView { opacity: 1, y: 0 }, viewport { once: true, margin: "-80px" }, delay index * 0.12.
Content (icon in #b5a6ff text-2xl, title text-xl semibold, body white/55):
- ◐ "Context that remembers": "Nocturne keeps every doc, thread and decision in one searchable memory."
- ✦ "Drafts in one keystroke": "Press ⌘J anywhere and get a first draft written in your team's voice."
- ⌁ "Private by default": "Your data is encrypted at rest and never used to train shared models."

### 7. Closing CTA
Centered H2 "Your best work happens after dark." at clamp(2rem, 5vw, 3.5rem), then a white "Get Nocturne" pill.

## Quality bar
- Page root: min-h-screen overflow-x-hidden bg-[#07060b].
- Must look right at 375px and 1440px wide. Hide the sidebar under sm.
- Respect prefers-reduced-motion by letting the browser's reduced-motion setting skip infinite animations (wrap the blob animation so it only runs when useReducedMotion() is false).
- Replace the brand name and copy with my own product if I give you one; keep every visual value above.
`;
