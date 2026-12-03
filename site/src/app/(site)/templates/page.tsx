import type { Metadata } from "next";
import Link from "next/link";
import { TemplateCard } from "@/components/TemplateCard";
import { templates } from "@/lib/templates";

export const metadata: Metadata = { title: "Templates" };

const categories = ["All", ...Array.from(new Set(templates.map((t) => t.category)))];
const tiers = [
  { id: "", label: "Any tier" },
  { id: "free", label: "Free" },
  { id: "core", label: "Core" },
  { id: "pro", label: "Pro" },
];

export default async function TemplatesPage({ searchParams }: PageProps<"/templates">) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "All";
  const tier = typeof sp.tier === "string" ? sp.tier : "";

  const list = templates
    .filter((t) => category === "All" || t.category === category)
    .filter((t) => !tier || t.tier === tier)
    .sort((a, b) => b.added.localeCompare(a.added));

  const href = (next: { category?: string; tier?: string }) => {
    const p = new URLSearchParams();
    const c = next.category ?? category;
    const t = next.tier ?? tier;
    if (c !== "All") p.set("category", c);
    if (t) p.set("tier", t);
    const s = p.toString();
    return s ? `/templates?${s}` : "/templates";
  };

  const pill = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-sm transition ${
      active ? "border-paper bg-paper text-ink shadow-[0_0_24px_-6px_rgb(143_227_255/0.6)]" : "glass text-mute hover:text-paper"
    }`;

  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <h1 className="font-display text-6xl sm:text-7xl">Templates</h1>
      <p className="mt-3 max-w-xl text-mute">
        Every card is the real site running live. Open one to watch it full-screen and grab its prompt.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <Link key={c} href={href({ category: c })} className={pill(c === category)}>
            {c}
          </Link>
        ))}
        <span className="mx-2 h-5 w-px bg-line" />
        {tiers.map((t) => (
          <Link key={t.id} href={href({ tier: t.id })} className={pill(t.id === tier)}>
            {t.label}
          </Link>
        ))}
      </div>

      {list.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <TemplateCard key={t.slug} template={t} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-mute">Nothing here yet. New templates drop every week.</p>
      )}
    </div>
  );
}
