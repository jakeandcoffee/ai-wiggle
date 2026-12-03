import Link from "next/link";
import { tierLabel, type Template } from "@/lib/templates";

const tierStyle = {
  free: "bg-zest text-ink",
  core: "bg-ink/70 text-paper backdrop-blur-md border border-white/20",
  pro: "bg-gradient-to-r from-nova to-zest text-ink",
} as const;

export function isNew(t: Template) {
  return Date.now() - new Date(t.added).getTime() < 14 * 24 * 60 * 60 * 1000;
}

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Link href={`/templates/${template.slug}`} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl glass transition duration-500 group-hover:-translate-y-1 group-hover:border-zest/40 group-hover:shadow-[0_0_60px_-12px_rgb(143_227_255/0.45)]">
        {/* Live, scaled-down preview of the real template. */}
        <iframe
          src={`/preview/${template.slug}`}
          title={`${template.name} preview`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 h-[400%] w-[400%] origin-top-left scale-[0.25] border-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tierStyle[template.tier]}`}>
            {tierLabel[template.tier]}
          </span>
          {isNew(template) && (
            <span className="rounded-full bg-ink/70 px-2.5 py-0.5 text-[11px] text-paper backdrop-blur">New</span>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-2xl">{template.name}</h3>
        <span className="text-xs text-mute">{template.category}</span>
      </div>
      <p className="mt-1 text-sm text-mute">{template.tagline}</p>
    </Link>
  );
}
