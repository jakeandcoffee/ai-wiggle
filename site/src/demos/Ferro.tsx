"use client";
import { motion } from "framer-motion";

const C = { clay: "#c4532f", cream: "#f6ecdc", olive: "#4f5d32", ink: "#2b1d16" };

const menu = [
  { course: "Antipasti", items: [["Burrata, blood orange, basil oil", 14], ["Fried artichokes, lemon salt", 11], ["Anchovy toast, cultured butter", 9]] },
  { course: "Primi", items: [["Tagliatelle al ragù bianco", 22], ["Cacio e pepe, aged pecorino", 19], ["Pumpkin tortelli, sage brown butter", 21]] },
  { course: "Secondi", items: [["Wood-fired branzino, salsa verde", 32], ["Braised short rib, polenta", 34]] },
  { course: "Dolci", items: [["Olive oil cake, figs, mascarpone", 10], ["Affogato with hazelnut", 8]] },
] as const;

const dishes = ["Tagliatelle al ragù", "Cacio e pepe", "Burrata", "Branzino", "Tiramisù", "Negroni sbagliato"];

function Steam({ d, delay }: { d: string; delay: number }) {
  return (
    <motion.path
      d={d}
      stroke={C.clay}
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
      initial={{ pathLength: 0, opacity: 0, y: 10 }}
      animate={{ pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [10, -6, -22] }}
      transition={{ duration: 3.2, delay, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 1] }}
    />
  );
}

export default function Ferro() {
  return (
    <div className="min-h-screen font-sans" style={{ background: C.cream, color: C.ink }}>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-3xl italic" style={{ color: C.clay }}>Ferro & Fig</span>
        <div className="hidden gap-8 text-sm md:flex"><span>Menu</span><span>Wine</span><span>Private dining</span></div>
        <span className="rounded-full px-5 py-2 text-sm text-white" style={{ background: C.clay }}>Book a table</span>
      </nav>

      <header className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-sm uppercase tracking-[0.3em]"
            style={{ color: C.olive }}
          >
            Trattoria · since 1998
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-[clamp(3.5rem,8vw,7.5rem)] leading-[0.9]"
          >
            Slow pasta,<br />
            <em style={{ color: C.clay }}>loud</em> tables.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-6 max-w-md text-lg opacity-75"
          >
            Hand-rolled every morning. Served family-style until the candles burn down.
          </motion.p>
        </div>

        {/* Hand-drawn bowl with looping steam */}
        <motion.svg
          viewBox="0 0 300 300"
          className="mx-auto w-full max-w-[380px]"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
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
        </motion.svg>
      </header>

      <div className="overflow-hidden py-5 text-white" style={{ background: C.olive }}>
        <div className="flex w-max animate-[marquee_28s_linear_infinite] gap-10 whitespace-nowrap font-display text-3xl italic">
          {[...dishes, ...dishes].map((d, i) => (
            <span key={i} className="flex items-center gap-10">{d} <span style={{ color: "#e6b86a" }}>✺</span></span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-4xl px-6 py-28">
        <h2 className="text-center font-display text-6xl">Tonight&apos;s menu</h2>
        {menu.map((m, i) => (
          <motion.div
            key={m.course}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, delay: i * 0.05 }}
            className="mt-16"
          >
            <h3 className="mb-6 text-sm uppercase tracking-[0.3em]" style={{ color: C.clay }}>{m.course}</h3>
            {m.items.map(([name, price]) => (
              <div key={name} className="flex items-baseline gap-3 py-2 text-lg">
                <span>{name}</span>
                <span className="flex-1 border-b-2 border-dotted opacity-30" style={{ borderColor: C.ink }} />
                <span className="font-display text-2xl">{price}</span>
              </div>
            ))}
          </motion.div>
        ))}
      </section>

      <footer className="px-6 py-24 text-center" style={{ background: C.clay, color: C.cream }}>
        <p className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-none">Come hungry.</p>
        <p className="mt-6 opacity-80">Via dei Fichi 12 · Tue–Sun · 6pm till late</p>
        <span className="mt-8 inline-block rounded-full px-7 py-3 text-sm" style={{ background: C.cream, color: C.clay }}>
          Reserve now
        </span>
      </footer>
    </div>
  );
}
