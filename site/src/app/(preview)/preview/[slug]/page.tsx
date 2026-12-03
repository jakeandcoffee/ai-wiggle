import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demos } from "@/demos";
import { getTemplate, templates } from "@/lib/templates";

export function generateStaticParams() {
  return templates.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/preview/[slug]">): Promise<Metadata> {
  const t = getTemplate((await params).slug);
  return { title: t ? `${t.name} preview` : "Preview", robots: { index: false } };
}

// Full-screen live template, rendered without the store's nav/footer.
export default async function PreviewPage({ params }: PageProps<"/preview/[slug]">) {
  const Demo = demos[(await params).slug];
  if (!Demo) notFound();
  return <Demo />;
}
