export default String.raw`# Build "Atelier": an architecture studio portfolio with a pinned horizontal gallery

Build one page in an existing Next.js (App Router) + Tailwind CSS v4 + TypeScript project.
Install framer-motion if missing. Make app/page.tsx a client component ("use client").
Load "Instrument Serif" (normal + italic) with next/font/google and expose it as a font-display utility.
No images. Project "photos" are made from CSS gradients and simple shapes (exact recipes below).

## Look & feel
- Background #efe9df (warm paper). Ink #1c1b19. Muted text: black at 50-60%. Accent (italic word): #8c6f4e.
- Small UI labels: text-xs, uppercase, tracking 0.25em.
- Display type: Instrument Serif, tracking -0.03em, leading 0.88.
- Signature easing for reveals and hovers: cubic-bezier(0.76, 0, 0.24, 1).

## Sections

### 1. Nav (px-8 py-6, small uppercase labels)
Left "Atelier Nord" (semibold). Middle (sm+): Work, Studio, Journal. Right: Contact.

### 2. Hero headline with masked line reveal
H1 at clamp(3.5rem, 11vw, 11rem), two lines: "Spaces shaped" / "by <em>light</em>." (em in #8c6f4e).
Each line slides up from behind a mask:

~~~tsx
function RevealLine({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }}
        transition={{ duration: 1.2, delay, ease: [0.76, 0, 0.24, 1] }}>
        {children}
      </motion.span>
    </span>
  );
}
// delays: 0.1 and 0.22
~~~

Below it (fade in at 0.9s): a row with a top border (black/15), left text
"An independent architecture practice designing homes, libraries and public rooms that age gracefully."
and right "Est. 2011 · Copenhagen & Lisbon".

### 3. Pinned horizontal gallery (the signature effect)
A 400vh-tall section. Inside, a sticky full-screen viewport. The row of cards moves left as you scroll down:

~~~tsx
const track = useRef<HTMLElement>(null);
const { scrollYProgress } = useScroll({ target: track });
const x = useTransform(scrollYProgress, [0, 1], ["2%", "-72%"]);
const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

<section ref={track} className="relative h-[400vh]">
  <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
    <motion.div style={{ x }} className="flex gap-8 pl-8">{/* cards */}</motion.div>
    <div className="mx-8 mt-10 h-px bg-black/15">
      <motion.div style={{ width: progress }} className="h-px bg-black" />
    </div>
  </div>
</section>
~~~

Cards: w-[70vw] on mobile, w-[46vw] on sm+, shrink-0. Image area aspect 4/3 with the gradient as background,
a small "01".."05" label top-left in white/80, then name (serif text-3xl) and "Place · Year" (text-sm black/50).

Projects and their CSS "photos":
1. Casa Lumen, Lisbon, 2025: linear-gradient(160deg,#d9cfc0 0%,#b7a68f 55%,#6f6152 100%), shape arch
2. Fjord House, Bergen, 2024: linear-gradient(180deg,#c9d3d6 0%,#8a9ba1 60%,#3e4a4f 100%), shape slab
3. Terra Pavilion, Oaxaca, 2024: linear-gradient(140deg,#e2b48f 0%,#c27d52 60%,#6b3a22 100%), shape circle
4. Quiet Tower, Osaka, 2023: linear-gradient(170deg,#e9e6df 0%,#bdb7aa 50%,#57534b 100%), shape tower
5. Salt Library, Trapani, 2022: linear-gradient(150deg,#f1ece2 0%,#d5c6a8 60%,#8c7a57 100%), shape arch

Shapes (absolute inside the image):
- arch: bottom-0, centered, h 62%, w 38%, rounded-t-full, bg-black/25, inset shadow 0 20px 40px rgba(0,0,0,.3)
- circle: centered, h 46%, aspect-square, rounded-full, 18px border in white/25
- tower: bottom-0, left 30%, h 85%, w 22%, gradient from black/30 to black/10 (left to right)
- slab: bottom 18%, left 12%, h 28%, w 76%, bg-black/25, shadow 0 30px 60px rgba(0,0,0,.25)

### 4. Project index with hover wipe
Label "Index". For each project, a row with border-top black/15 (last row also border-bottom).
On hover a dark panel wipes in from the left and the text turns paper-colored, the name nudges right:
- Background span: absolute inset-0, origin-left, scale-x-0 -> group-hover:scale-x-100, bg #1c1b19,
  transition-transform 500ms with the signature easing.
- Row grid: [2fr 1fr auto] on sm+, name in serif text-4xl (group-hover:translate-x-4), place, year.

### 5. Footer
Dark (#1c1b19) with paper text, px-8 py-24. Label "Start a project" (white/50) and a huge serif email
"studio@ateliernord.dk" at clamp(2.5rem, 8vw, 7rem).

## Quality bar
- Smooth at 60fps: animate only transform and opacity.
- Check 375px and 1440px widths. Gallery must never cause horizontal page scroll (the sticky wrapper clips it).
- Swap in my studio name, projects and email if I provide them; keep all visual values.
`;
