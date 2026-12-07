import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demos } from "@/demos";
import { getItem, items } from "@/lib/catalog";

export function generateStaticParams() {
  return items.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/preview/[slug]">): Promise<Metadata> {
  const t = getItem((await params).slug);
  return { title: t ? `${t.name} preview` : "Preview", robots: { index: false } };
}

// Full-screen live item, rendered without the store's nav/footer.
export default async function PreviewPage({ params }: PageProps<"/preview/[slug]">) {
  const Demo = demos[(await params).slug];
  if (!Demo) notFound();
  return <Demo />;
}
