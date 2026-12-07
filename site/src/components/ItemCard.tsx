import Link from "next/link";
import { getKind, itemHref, tierLabel, type Item } from "@/lib/catalog";

const tierStyle = {
  free: "bg-zest text-ink",
  core: "bg-ink/70 text-paper backdrop-blur-md border border-white/20",
  pro: "bg-gradient-to-r from-nova to-zest text-ink",
} as const;

export function isNew(item: Item) {
  return Date.now() - new Date(item.added).getTime() < 14 * 24 * 60 * 60 * 1000;
}

export function ItemCard({ item, showKind = false }: { item: Item; showKind?: boolean }) {
  const kind = getKind(item.kind)!;
  // "page" previews render the full page at 4x and scale down; "stage" previews at 2x for bigger detail.
  const frame =
    kind.previewMode === "page"
      ? "h-[400%] w-[400%] scale-[0.25]"
      : "h-[200%] w-[200%] scale-[0.5]";

  return (
    <Link href={itemHref(item)} className="group block">
      <div className="glass relative aspect-[16/10] overflow-hidden rounded-2xl transition duration-500 group-hover:-translate-y-1 group-hover:border-zest/40 group-hover:shadow-[0_0_60px_-12px_rgb(143_227_255/0.45)]">
        {/* Live, scaled-down preview of the real item. */}
        <iframe
          src={`/preview/${item.slug}`}
          title={`${item.name} preview`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          className={`pointer-events-none absolute left-0 top-0 origin-top-left border-0 ${frame}`}
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tierStyle[item.tier]}`}>
            {tierLabel[item.tier]}
          </span>
          {isNew(item) && (
            <span className="rounded-full bg-ink/70 px-2.5 py-0.5 text-[11px] text-paper backdrop-blur">New</span>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-2xl">{item.name}</h3>
        <span className="text-xs text-mute">
          {showKind ? `${kind.label} · ` : ""}
          {item.category}
        </span>
      </div>
      <p className="mt-1 text-sm text-mute">{item.tagline}</p>
    </Link>
  );
}
