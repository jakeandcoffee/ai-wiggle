import type { Tier } from "./config";

// Public metadata only. The prompt text lives in src/content/prompts and is
// only ever read on the server, so it never ships to the browser.
export type Template = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: "SaaS" | "Portfolio" | "Restaurant" | "Space";
  tier: Tier;
  stack: string[];
  tags: string[];
  accent: string; // used for cards
  added: string; // ISO date, used for "New" badges and sorting
};

export const templates: Template[] = [
  {
    slug: "nocturne",
    name: "Nocturne",
    tagline: "AI product launch page with a living aurora",
    description:
      "A dark SaaS landing page. Drifting aurora light behind a word-by-word headline, a product window that tilts flat as you scroll, and feature cards that rise into place.",
    category: "SaaS",
    tier: "free",
    stack: ["Next.js", "Tailwind", "Framer Motion"],
    tags: ["hero", "scroll", "gradient", "dark"],
    accent: "#8b7bff",
    added: "2026-12-01",
  },
  {
    slug: "atelier",
    name: "Atelier",
    tagline: "Architecture studio with a pinned horizontal gallery",
    description:
      "An editorial portfolio. Oversized serif type, a gallery that slides sideways while you scroll down, and a project index that reveals its rows on hover.",
    category: "Portfolio",
    tier: "core",
    stack: ["Next.js", "Tailwind", "Framer Motion"],
    tags: ["portfolio", "horizontal-scroll", "editorial", "light"],
    accent: "#c9b79c",
    added: "2026-12-01",
  },
  {
    slug: "ferro",
    name: "Ferro & Fig",
    tagline: "Warm trattoria site with hand-drawn steam",
    description:
      "A restaurant site in terracotta and cream. Animated SVG steam rises from a bowl, a menu ticker loops forever, and dishes fade in course by course.",
    category: "Restaurant",
    tier: "core",
    stack: ["Next.js", "Tailwind", "Framer Motion", "SVG"],
    tags: ["restaurant", "svg", "marquee", "warm"],
    accent: "#d2643c",
    added: "2026-12-02",
  },
  {
    slug: "orbit",
    name: "Orbit",
    tagline: "Space mission page with a scroll-driven warp",
    description:
      "A canvas starfield that accelerates into hyperspace as you scroll, mission stats that count up, and a launch timeline that draws itself.",
    category: "Space",
    tier: "pro",
    stack: ["Next.js", "Tailwind", "Framer Motion", "Canvas"],
    tags: ["canvas", "scroll", "counters", "dark"],
    accent: "#4fd1ff",
    added: "2026-12-03",
  },
];

export function getTemplate(slug: string) {
  return templates.find((t) => t.slug === slug);
}

export const tierLabel: Record<Tier, string> = {
  free: "Free",
  core: "Core",
  pro: "Pro",
};
