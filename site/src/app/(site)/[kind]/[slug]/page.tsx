import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemCard } from "@/components/ItemCard";
import { PromptPanel } from "@/components/PromptPanel";
import { site } from "@/lib/config";
import { byNewest, getItem, getKind, itemHref, items, tierLabel } from "@/lib/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return items.map((i) => ({ kind: i.kind, slug: i.slug }));
}

async function load(params: PageProps<"/[kind]/[slug]">["params"]) {
  const { kind: kindId, slug } = await params;
  const item = getItem(slug);
  const kind = getKind(kindId);
  if (!item || !kind || item.kind !== kind.id) return null;
  return { item, kind };
}

export async function generateMetadata({ params }: PageProps<"/[kind]/[slug]">): Promise<Metadata> {
  const found = await load(params);
  return found ? { title: `${found.item.name}: ${found.item.tagline}`, description: found.item.description } : {};
}

export default async function ItemPage({ params }: PageProps<"/[kind]/[slug]">) {
  const found = await load(params);
  if (!found) notFound();
  const { item, kind } = found;

  // Prefer more of the same kind, then fill from the rest of the library.
  const others = items.filter((i) => i.slug !== item.slug).sort(byNewest);
  const more = [...others.filter((i) => i.kind === item.kind), ...others.filter((i) => i.kind !== item.kind)].slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <Link href={`/${kind.id}`} className="text-sm text-mute hover:text-paper">
        ← All {kind.label.toLowerCase()}
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-mute">
            {kind.icon} {kind.label} · {item.category} · {tierLabel[item.tier]}
          </p>
          <h1 className="font-display text-6xl sm:text-8xl">{item.name}</h1>
          <p className="mt-2 text-lg text-mute">{item.tagline}</p>
        </div>
        <a
          href={`/preview/${item.slug}`}
          target="_blank"
          rel="noreferrer"
          className="glass rounded-full px-5 py-2.5 text-sm hover:border-paper/40"
        >
          Open live preview ↗
        </a>
      </div>

      {/* Browser-chrome frame around the live item */}
      <div className="glass mt-10 overflow-hidden rounded-2xl">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="mx-auto rounded-md bg-ink px-3 py-0.5 font-mono text-[11px] text-mute">
            {item.slug}.preview
          </span>
        </div>
        <iframe
          src={`/preview/${item.slug}`}
          title={`${item.name} live preview`}
          className={`w-full border-0 bg-white ${kind.previewMode === "page" ? "h-[78vh]" : "h-[60vh]"}`}
        />
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="font-display text-4xl">About this {kind.singular}</h2>
          <p className="mt-4 text-mute">{item.description}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 text-sm">
            <div>
              <dt className="text-mute">Stack</dt>
              <dd className="mt-1">{item.stack.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-mute">Works with</dt>
              <dd className="mt-1">{site.aiTools.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-mute">Delivery</dt>
              <dd className="mt-1">One prompt · instant</dd>
            </div>
            <div>
              <dt className="text-mute">License</dt>
              <dd className="mt-1">Personal & client use</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-line px-3 py-1 text-xs text-mute">
                #{tag}
              </span>
            ))}
          </div>
          <div className="glass mt-10 rounded-2xl p-5 text-sm text-mute">
            <p className="text-paper">How to use it</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              {kind.howTo.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
        <PromptPanel
          slug={item.slug}
          name={item.name}
          href={itemHref(item)}
          label={`${tierLabel[item.tier]} ${kind.singular}`}
        />
      </div>

      {more.length > 0 && (
        <section className="mt-28">
          <h2 className="mb-8 font-display text-4xl">Keep exploring</h2>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((i) => (
              <ItemCard key={i.slug} item={i} showKind={i.kind !== item.kind} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
