import type { Metadata } from "next";
import { LibraryBrowser } from "@/components/LibraryBrowser";
import { items } from "@/lib/catalog";

export const metadata: Metadata = { title: "Library" };

export default async function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <LibraryBrowser
      basePath="/library"
      title="Library"
      intro="Websites, components, apps and motion: every prompt in one place. Each card is the real thing running live."
      pool={items}
      search={await searchParams}
    />
  );
}
