export default String.raw`# Build "Ferro & Fig": a warm trattoria website with hand-drawn animated steam

Build one page in an existing Next.js (App Router) + Tailwind CSS v4 + TypeScript project.
Install framer-motion if missing. app/page.tsx is a client component ("use client").
Load "Instrument Serif" (normal + italic) via next/font/google as a font-display utility; body uses the project sans.
No images: the hero illustration is inline SVG (exact paths below).

## Palette
const C = { clay: "#c4532f", cream: "#f6ecdc", olive: "#4f5d32", ink: "#2b1d16" };
Extra: pasta yellow #e6b86a, pasta shadow #d49a45.
Page background cream, text ink.

## Sections

### 1. Nav (max-w-6xl, px-6 py-6)
Left: "Ferro & Fig" in italic serif, text-3xl, clay. Middle (md+): Menu, Wine, Private dining.
Right: clay pill "Book a table" with white text.

### 2. Hero (2 columns on md: 1.1fr / 1fr)
Left column:
- Eyebrow "Trattoria · since 1998": uppercase, tracking 0.3em, olive, fades up.
- H1 at clamp(3.5rem, 8vw, 7.5rem), leading 0.9: "Slow pasta," line break, "<em>loud</em> tables." (em in clay).
  Fades up from y 30 over 1s with ease [0.22, 1, 0.36, 1].
- Paragraph (opacity 75%): "Hand-rolled every morning. Served family-style until the candles burn down."

Right column: this exact SVG (viewBox 0 0 300 300, max width 380px), scaling in from 0.92:

~~~tsx
function Steam({ d, delay }: { d: string; delay: number }) {
  return (
    <motion.path d={d} stroke={C.clay} strokeWidth="5" strokeLinecap="round" fill="none"
      initial={{ pathLength: 0, opacity: 0, y: 10 }}
      animate={{ pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [10, -6, -22] }}
      transition={{ duration: 3.2, delay, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 1] }} />
  );
}

<circle cx="150" cy="170" r="128" fill={C.clay} opacity="0.12" />
<Steam d="M115 120 C100 100 130 90 115 65" delay={0} />
<Steam d="M150 115 C135 92 165 82 150 52" delay={0.9} />
<Steam d="M185 120 C170 100 200 90 185 65" delay={1.8} />
<ellipse cx="150" cy="160" rx="105" ry="22" fill={C.ink} />
<ellipse cx="150" cy="158" rx="96" ry="16" fill="#e6b86a" />
<path d="M78 156 q12 -14 26 0 t26 0 t26 0 t26 0 t26 0 t26 0" stroke="#d49a45" strokeWidth="4" fill="none" />
<path d="M45 162 C55 240 245 240 255 162 Z" fill={C.clay} />
<path d="M70 190 C110 205 190 205 230 190" stroke={C.cream} strokeWidth="5" fill="none" strokeLinecap="round" />
<rect x="125" y="228" width="50" height="12" rx="4" fill={C.ink} />
<circle cx="132" cy="150" r="6" fill={C.olive} />
<circle cx="170" cy="153" r="5" fill={C.olive} />
~~~

### 3. Infinite dish marquee
Full-width olive band, py-5, white italic serif text-3xl. Render the list twice in a w-max flex row and
translate it -50% forever (28s linear). Put a "✺" in #e6b86a between items.
Dishes: Tagliatelle al ragù, Cacio e pepe, Burrata, Branzino, Tiramisù, Negroni sbagliato.
Add to globals.css:

~~~css
@keyframes marquee { to { transform: translateX(-50%); } }
~~~
and use className="animate-[marquee_28s_linear_infinite]".

### 4. Menu (max-w-4xl, py-28)
Centered serif H2 "Tonight's menu" (text-6xl). Each course block fades up on scroll
(initial opacity 0 y 40, whileInView, viewport once, margin -60px, duration 0.8, delay index*0.05).
Course title: uppercase, tracking 0.3em, clay, text-sm. Each item row: name, a flex-1 dotted leader
(border-b-2 border-dotted, ink at 30% opacity), and the price in serif text-2xl.

- Antipasti: Burrata, blood orange, basil oil 14 · Fried artichokes, lemon salt 11 · Anchovy toast, cultured butter 9
- Primi: Tagliatelle al ragù bianco 22 · Cacio e pepe, aged pecorino 19 · Pumpkin tortelli, sage brown butter 21
- Secondi: Wood-fired branzino, salsa verde 32 · Braised short rib, polenta 34
- Dolci: Olive oil cake, figs, mascarpone 10 · Affogato with hazelnut 8

### 5. Footer
Clay background, cream text, centered, py-24. Serif "Come hungry." at clamp(2.5rem, 6vw, 5rem),
"Via dei Fichi 12 · Tue–Sun · 6pm till late" at 80% opacity, and a cream pill "Reserve now" with clay text.

## Quality bar
- Check 375px and 1440px. On mobile the SVG sits under the text, centered.
- Respect prefers-reduced-motion (stop the marquee and steam loops).
- Replace restaurant name, dishes, prices and address with mine if I give them; keep the visual system.
`;
