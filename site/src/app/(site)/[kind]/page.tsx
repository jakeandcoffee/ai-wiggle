import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LibraryBrowser } from "@/components/LibraryBrowser";
import { getKind, itemsOfKind, kinds } from "@/lib/catalog";

// Only the kinds defined in lib/catalog.ts exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return kinds.map((k) => ({ kind: k.id }));
}

export async function generateMetadata({ params }: PageProps<"/[kind]">): Promise<Metadata> {
  const kind = getKind((await params).kind);
  return kind ? { title: kind.label, description: kind.blurb } : {};
}

export default async function KindPage({ params, searchParams }: PageProps<"/[kind]">) {
  const kind = getKind((await params).kind);
  if (!kind) notFound();

  return (
    <LibraryBrowser
      basePath={`/${kind.id}`}
      title={kind.label}
      intro={kind.blurb}
      pool={itemsOfKind(kind.id)}
      search={await searchParams}
      kind={kind}
    />
  );
}
