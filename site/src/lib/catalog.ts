import type { Tier } from "./config";

// ---------------------------------------------------------------------------
// Kinds: the sections of the library. Add a new kind here and it gets its own
// page (/<id>), nav link, filters and "coming soon" state automatically.
// ---------------------------------------------------------------------------
export type KindId = "websites" | "components" | "apps" | "motion";

export type Kind = {
  id: KindId;
  label: string; // "Websites"
  singular: string; // "website"
  blurb: string;
  icon: string;
  // How cards show the live preview: "page" = scaled-down full page, "stage" = centered, larger.
  previewMode: "page" | "stage";
  howTo: string[];
};

export const kinds: Kind[] = [
  {
    id: "websites",
    label: "Websites",
    singular: "website",
    blurb: "Complete, motion-rich landing pages and portfolios. One prompt builds the whole site.",
    icon: "◐",
    previewMode: "page",
    howTo: [
      "Start a fresh Next.js + Tailwind project (or open your own).",
      "Open Claude Code, Cursor or v0 in that project.",
      "Paste the whole prompt and let it build.",
      "Compare with the live preview and ask for tweaks.",
    ],
  },
  {
    id: "components",
    label: "Components",
    singular: "component",
    blurb: "Drop-in UI pieces: heroes, navbars, pricing tables, cards, footers. One prompt, one piece.",
    icon: "◇",
    previewMode: "stage",
    howTo: [
      "Open the project you want to add it to.",
      "Paste the prompt into Claude Code, Cursor or v0.",
      "Tell it where the component should go.",
      "Swap in your own copy and colors.",
    ],
  },
  {
    id: "apps",
    label: "Apps",
    singular: "app",
    blurb: "Small, working web apps: dashboards, tools and games, wired up and ready to extend.",
    icon: "▣",
    previewMode: "page",
    howTo: [
      "Start a fresh Next.js project.",
      "Paste the prompt into Claude Code or Cursor.",
      "Run it, click around, then ask for your own features.",
      "Deploy to Vercel when you're happy.",
    ],
  },
  {
    id: "motion",
    label: "Motion",
    singular: "motion effect",
    blurb: "Scroll effects, text reveals, cursors, shaders and transitions you can add to any site.",
    icon: "∿",
    previewMode: "stage",
    howTo: [
      "Open any React / Next.js project.",
      "Paste the prompt into your AI tool.",
      "Point it at the element that should move.",
      "Tune the timing values in the prompt to taste.",
    ],
  },
];

export function getKind(id: string) {
  return kinds.find((k) => k.id === id);
}

// ---------------------------------------------------------------------------
// Items: everything you sell. Public metadata only. The prompt text lives in
// src/content/prompts and is only ever read on the server.
// ---------------------------------------------------------------------------
export type Item = {
  slug: string; // unique across ALL kinds
  kind: KindId;
  name: string;
  tagline: string;
  description: string;
  category: string; // free text, shown as a filter within its kind
  tier: Tier;
  stack: string[];
  tags: string[];
  added: string; // ISO date, used for "New" badges and sorting
};

export const items: Item[] = [
  // ----------------------------- Motion -----------------------------
  {
    slug: "shatter",
    kind: "motion",
    name: "Shatter",
    tagline: "A card that breaks into 3D shards as you scroll",
    description:
      "Scroll and the card cracks into 24 tumbling 3D shards, holds apart, then pieces itself back together. Every shard is a clipped copy of the real card, so it works with any content: a logo, a product shot, a pricing card. Set on a drifting aurora with a glowing perspective grid.",
    category: "Break apart",
    tier: "core",
    stack: ["React", "Tailwind", "Framer Motion"],
    tags: ["scroll-scrub", "3d", "clip-path", "aurora"],
    added: "2026-12-03",
  },
  {
    slug: "flow",
    kind: "motion",
    name: "Flow",
    tagline: "Giant text that fills with liquid on scroll",
    description:
      "A stream pours into an outlined word and the liquid level follows your scroll, with two wave layers rolling across the surface and a live percentage. The word is an SVG clip path, so any text or logo shape works. Set on a sunset gradient with rising glass bubbles.",
    category: "Fill",
    tier: "core",
    stack: ["React", "Tailwind", "Framer Motion", "SVG"],
    tags: ["scroll-scrub", "svg", "liquid", "sunset"],
    added: "2026-12-03",
  },
  {
    slug: "chapters",
    kind: "motion",
    name: "Chapters",
    tagline: "Pinned product story with a turning phone",
    description:
      "The classic pinned scroll story. The scene stays put while three chapters of copy step through, a phone turns in 3D and swaps its screen, progress rails fill, and the pastel mesh background shifts color with each chapter.",
    category: "Storytelling",
    tier: "free",
    stack: ["React", "Tailwind", "Framer Motion"],
    tags: ["scroll-scrub", "sticky", "3d", "pastel"],
    added: "2026-12-03",
  },
  // ----------------------------- Websites ---------------------------
  {
    slug: "halune",
    kind: "websites",
    name: "Halune",
    tagline: "Perfume launch with a scroll-driven 3D flask",
    description:
      "A dusk-lit perfume page built around one pinned 3D scene: a faceted crystal flask of amber on wet obsidian, standing in still water that mirrors the sunset. Scroll lifts the brass cap, releases a veil of mist, moves in close on the etched glass, then pulls back to a product panel with sizes and add to bag. Real glass refraction, all in code.",
    category: "Beauty",
    tier: "core",
    stack: ["Next.js", "Tailwind", "Framer Motion", "Three.js"],
    tags: ["scroll-story", "3d", "product", "luxury", "webgl"],
    added: "2026-12-04",
  },
  {
    slug: "aurel",
    kind: "websites",
    name: "Aurel",
    tagline: "Luxury chocolatier with a scroll-driven snap",
    description:
      "A dark, gold-lit chocolate brand site with a real 3D chocolate bar. Scroll to snap it in two as crumbs fly past a glowing ring, watch chocolate pour into a glass mold, spin through three flavors with real drizzle and hazelnuts, then build a six-piece praline box that packs itself into the cart.",
    category: "E-commerce",
    tier: "core",
    stack: ["Next.js", "Tailwind", "Framer Motion", "Three.js"],
    tags: ["scroll-story", "3d-css", "product", "interactive", "luxury"],
    added: "2026-12-03",
  },
  {
    slug: "nocturne",
    kind: "websites",
    name: "Nocturne",
    tagline: "AI product launch page with a living aurora",
    description:
      "A dark SaaS landing page. Drifting aurora light behind a word-by-word headline, a product window that tilts flat as you scroll, and feature cards that rise into place.",
    category: "SaaS",
    tier: "free",
    stack: ["Next.js", "Tailwind", "Framer Motion"],
    tags: ["hero", "scroll", "gradient", "dark"],
    added: "2026-12-01",
  },
  {
    slug: "atelier",
    kind: "websites",
    name: "Atelier",
    tagline: "Architecture studio with a pinned horizontal gallery",
    description:
      "An editorial portfolio. Oversized serif type, a gallery that slides sideways while you scroll down, and a project index that reveals its rows on hover.",
    category: "Portfolio",
    tier: "core",
    stack: ["Next.js", "Tailwind", "Framer Motion"],
    tags: ["portfolio", "horizontal-scroll", "editorial", "light"],
    added: "2026-12-01",
  },
  {
    slug: "ferro",
    kind: "websites",
    name: "Ferro & Fig",
    tagline: "Warm trattoria site with hand-drawn steam",
    description:
      "A restaurant site in terracotta and cream. Animated SVG steam rises from a bowl, a menu ticker loops forever, and dishes fade in course by course.",
    category: "Restaurant",
    tier: "core",
    stack: ["Next.js", "Tailwind", "Framer Motion", "SVG"],
    tags: ["restaurant", "svg", "marquee", "warm"],
    added: "2026-12-02",
  },
  {
    slug: "orbit",
    kind: "websites",
    name: "Orbit",
    tagline: "Space mission page with a scroll-driven warp",
    description:
      "A canvas starfield that accelerates into hyperspace as you scroll, mission stats that count up, and a launch timeline that draws itself.",
    category: "Space",
    tier: "pro",
    stack: ["Next.js", "Tailwind", "Framer Motion", "Canvas"],
    tags: ["canvas", "scroll", "counters", "dark"],
    added: "2026-12-03",
  },
];

export function getItem(slug: string) {
  return items.find((i) => i.slug === slug);
}

export function itemsOfKind(kind: KindId) {
  return items.filter((i) => i.kind === kind);
}

export function itemHref(item: Pick<Item, "kind" | "slug">) {
  return `/${item.kind}/${item.slug}`;
}

export function byNewest(a: Item, b: Item) {
  return b.added.localeCompare(a.added);
}

export const tierLabel: Record<Tier, string> = {
  free: "Free",
  core: "Core",
  pro: "Pro",
};
