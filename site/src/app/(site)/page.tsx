import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ItemCard } from "@/components/ItemCard";
import { PricingCards } from "@/components/PricingCards";
import { site } from "@/lib/config";
import { byNewest, items, itemsOfKind, kinds } from "@/lib/catalog";

const steps = [
  { n: "01", title: "Pick what you need", body: "A whole website, a single component, a small app or one motion effect. Every card is the real thing running live." },
  { n: "02", title: "Copy one prompt", body: "Each item ships as a single, tested prompt with exact colors, type, timings and motion code." },
  { n: "03", title: "Paste & ship", body: `Drop it into ${site.aiTools.join(", ")}. You get real code in your own project, ready to edit.` },
];

const faqs = [
  {
    q: "What exactly do I get?",
    a: "A prompt for every website, component, app and motion effect, written for AI coding tools. It specifies layout, palette, typography and animation timings, and includes the tricky motion code, so the AI builds it instead of guessing.",
  },
  {
    q: "Will my result look exactly like the preview?",
    a: "Very close, but AI tools vary slightly between runs. Prompts pin down the details that matter and are tested in Claude Code, Cursor and v0. If something drifts, tell your AI to match the live preview.",
  },
  {
    q: "Can I use them for client work?",
    a: "Yes. Every paid plan includes a personal and client-project license. You can't resell or redistribute the prompts themselves.",
  },
  {
    q: "Do I need to know how to code?",
    a: "No, but it helps. If you can run a Next.js project and paste a prompt, you can ship these.",
  },
];

export default function Home() {
  const free = items.filter((i) => i.tier === "free").length;
  const latest = [...items].sort(byNewest);

  return (
    <>
      <Hero count={items.length} free={free} />

      <div className="overflow-hidden border-y border-line bg-ink/30 py-4 backdrop-blur-md">
        <div className="flex w-max animate-[marquee_30s_linear_infinite] gap-10 whitespace-nowrap text-sm text-mute">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ["Claude Code", "Cursor", "v0", "Next.js", "Tailwind", "Framer Motion", "SVG", "Canvas", "WebGL"].map(
              (x) => (
                <span key={`${k}-${x}`} className="flex items-center gap-10">
                  {x} <span className="text-zest">~</span>
                </span>
              ),
            ),
          )}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-5 pt-24">
        <h2 className="font-display text-5xl sm:text-6xl">One library, four ways to build</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kinds.map((k) => {
            const count = itemsOfKind(k.id).length;
            return (
              <Link
                key={k.id}
                href={`/${k.id}`}
                className="glass group flex flex-col rounded-3xl p-6 transition duration-500 hover:-translate-y-1 hover:border-zest/40 hover:shadow-[0_0_60px_-12px_rgb(143_227_255/0.45)]"
              >
                <span className="text-3xl text-zest">{k.icon}</span>
                <h3 className="mt-5 font-display text-3xl">{k.label}</h3>
                <p className="mt-2 flex-1 text-sm text-mute">{k.blurb}</p>
                <span className="mt-6 text-sm">
                  {count > 0 ? (
                    <>
                      {count} {count === 1 ? k.singular : k.label.toLowerCase()}{" "}
                      <span className="text-zest transition group-hover:translate-x-1">→</span>
                    </>
                  ) : (
                    <span className="rounded-full border border-nova/40 bg-nova/10 px-2.5 py-0.5 text-xs text-nova">
                      Coming soon
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 className="font-display text-5xl sm:text-6xl">Latest drops</h2>
          <Link href="/library" className="text-sm text-mute hover:text-paper">
            View all {items.length} →
          </Link>
        </div>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
          {latest.slice(0, 4).map((i) => (
            <ItemCard key={i.slug} item={i} showKind />
          ))}
        </div>
      </section>
      <section className="glass border-x-0">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-24 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n}>
              <span className="font-mono text-sm text-zest">{s.n}</span>
              <h3 className="mt-3 font-display text-3xl">{s.title}</h3>
              <p className="mt-3 text-mute">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <h2 className="font-display text-5xl sm:text-6xl">Simple pricing</h2>
        <p className="mb-12 mt-3 text-mute">Start with the free prompts. Upgrade when you&apos;re ready to ship more.</p>
        <PricingCards />
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-28">
        <h2 className="mb-8 font-display text-5xl">Questions</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg">
                {f.q}
                <span className="text-zest transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-mute">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
