import Link from "next/link";
import { byNewest, kinds, type Item, type Kind } from "@/lib/catalog";
import { ItemCard } from "./ItemCard";

type Search = Record<string, string | string[] | undefined>;

const tiers = [
  { id: "", label: "Any tier" },
  { id: "free", label: "Free" },
  { id: "core", label: "Core" },
  { id: "pro", label: "Pro" },
];

const pill = (active: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm transition ${
    active
      ? "border-paper bg-paper text-ink shadow-[0_0_24px_-6px_rgb(143_227_255/0.6)]"
      : "glass text-mute hover:text-paper"
  }`;

// Shared grid + filters for /library (all kinds) and /<kind> (one kind).
export function LibraryBrowser({
  basePath,
  title,
  intro,
  pool,
  search,
  kind,
}: {
  basePath: string;
  title: string;
  intro: string;
  pool: Item[];
  search: Search;
  kind?: Kind; // set when browsing a single kind
}) {
  const get = (k: string) => (typeof search[k] === "string" ? (search[k] as string) : "");
  const tier = get("tier");
  const category = get("category") || "All";
  const kindFilter = kind ? kind.id : get("kind");

  const categories = ["All", ...Array.from(new Set(pool.map((i) => i.category)))];
  const list = pool
    .filter((i) => !kindFilter || i.kind === kindFilter)
    .filter((i) => category === "All" || i.category === category)
    .filter((i) => !tier || i.tier === tier)
    .sort(byNewest);

  const href = (next: Partial<Record<"tier" | "category" | "kind", string>>) => {
    const p = new URLSearchParams();
    const state = { kind: kind ? "" : kindFilter, category: category === "All" ? "" : category, tier, ...next };
    if (state.kind) p.set("kind", state.kind);
    if (state.category && state.category !== "All") p.set("category", state.category);
    if (state.tier) p.set("tier", state.tier);
    const s = p.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  // Empty kind: show a "coming soon" state instead of an empty grid.
  if (kind && pool.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16">
        <p className="text-sm text-mute">{kind.icon} Library</p>
        <h1 className="font-display text-6xl sm:text-7xl">{title}</h1>
        <div className="glass mt-12 rounded-3xl p-10 text-center sm:p-16">
          <span className="text-5xl text-zest">{kind.icon}</span>
          <h2 className="mt-6 font-display text-4xl">{kind.label} are coming soon</h2>
          <p className="mx-auto mt-3 max-w-md text-mute">{kind.blurb}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-mute">
            Yearly and Lifetime members get every new {kind.singular} the day it drops.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/websites" className="glass rounded-full px-5 py-2.5 text-sm hover:border-paper/40">
              Browse websites
            </Link>
            <Link href="/pricing" className="rounded-full bg-zest px-5 py-2.5 text-sm font-medium text-ink">
              See plans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      {kind && <p className="text-sm text-mute">{kind.icon} Library</p>}
      <h1 className="font-display text-6xl sm:text-7xl">{title}</h1>
      <p className="mt-3 max-w-xl text-mute">{intro}</p>

      {!kind && (
        <div className="mt-10 flex flex-wrap items-center gap-2">
          <Link href={href({ kind: "", category: "" })} className={pill(!kindFilter)}>
            Everything
          </Link>
          {kinds.map((k) => (
            <Link key={k.id} href={href({ kind: k.id, category: "" })} className={pill(kindFilter === k.id)}>
              {k.icon} {k.label}
            </Link>
          ))}
        </div>
      )}

      <div className={`${kind ? "mt-10" : "mt-3"} flex flex-wrap items-center gap-2`}>
        {kind &&
          categories.map((c) => (
            <Link key={c} href={href({ category: c })} className={pill(c === category)}>
              {c}
            </Link>
          ))}
        {kind && <span className="mx-2 h-5 w-px bg-line" />}
        {tiers.map((t) => (
          <Link key={t.id} href={href({ tier: t.id })} className={pill(t.id === tier)}>
            {t.label}
          </Link>
        ))}
      </div>

      {list.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((i) => (
            <ItemCard key={i.slug} item={i} showKind={!kind} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-mute">Nothing matches yet. New drops every week.</p>
      )}
    </div>
  );
}
