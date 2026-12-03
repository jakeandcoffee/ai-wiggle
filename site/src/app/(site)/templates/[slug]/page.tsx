import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PromptPanel } from "@/components/PromptPanel";
import { TemplateCard } from "@/components/TemplateCard";
import { site } from "@/lib/config";
import { getTemplate, templates, tierLabel } from "@/lib/templates";

export function generateStaticParams() {
  return templates.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/templates/[slug]">): Promise<Metadata> {
  const t = getTemplate((await params).slug);
  return t ? { title: `${t.name}: ${t.tagline}`, description: t.description } : {};
}

export default async function TemplatePage({ params }: PageProps<"/templates/[slug]">) {
  const template = getTemplate((await params).slug);
  if (!template) notFound();
  const more = templates.filter((t) => t.slug !== template.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <Link href="/templates" className="text-sm text-mute hover:text-paper">
        ← All templates
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-mute">
            {template.category} · {tierLabel[template.tier]}
          </p>
          <h1 className="font-display text-6xl sm:text-8xl">{template.name}</h1>
          <p className="mt-2 text-lg text-mute">{template.tagline}</p>
        </div>
        <a
          href={`/preview/${template.slug}`}
          target="_blank"
          rel="noreferrer"
          className="glass rounded-full px-5 py-2.5 text-sm hover:border-paper/40"
        >
          Open live preview ↗
        </a>
      </div>

      {/* Browser-chrome frame around the live template */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-line glass">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-paper/15" />
          <span className="mx-auto rounded-md bg-ink px-3 py-0.5 font-mono text-[11px] text-mute">
            {template.slug}.preview
          </span>
        </div>
        <iframe
          src={`/preview/${template.slug}`}
          title={`${template.name} live preview`}
          className="h-[78vh] w-full border-0 bg-white"
        />
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="font-display text-4xl">About this template</h2>
          <p className="mt-4 text-mute">{template.description}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 text-sm">
            <div>
              <dt className="text-mute">Stack</dt>
              <dd className="mt-1">{template.stack.join(", ")}</dd>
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
            {template.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-line px-3 py-1 text-xs text-mute">
                #{tag}
              </span>
            ))}
          </div>
          <div className="glass mt-10 rounded-2xl p-5 text-sm text-mute">
            <p className="text-paper">How to use it</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Start a fresh Next.js + Tailwind project (or open your own).</li>
              <li>Open Claude Code, Cursor or v0 in that project.</li>
              <li>Paste the whole prompt and let it build.</li>
              <li>Compare with the live preview and ask for tweaks.</li>
            </ol>
          </div>
        </div>
        <PromptPanel slug={template.slug} name={template.name} tierLabel={tierLabel[template.tier]} />
      </div>

      <section className="mt-28">
        <h2 className="mb-8 font-display text-4xl">More templates</h2>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((t) => (
            <TemplateCard key={t.slug} template={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
