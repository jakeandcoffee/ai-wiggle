// Central place for everything you will want to tweak: brand, prices, plan rules.

export const site = {
  name: "AI Wiggle",
  tagline: "Websites, components, apps and motion, delivered as one prompt.",
  description:
    "A library of motion-rich websites, components, apps and effects. Preview it live, copy its prompt, paste it into Claude Code, Cursor or v0, and ship.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: "hello@example.com", // TODO: replace with your support address
  aiTools: ["Claude Code", "Cursor", "v0"],
};

export type PlanId = "free" | "monthly" | "yearly" | "lifetime";
export type PaidPlanId = Exclude<PlanId, "free">;

export type Plan = {
  id: PaidPlanId;
  name: string;
  price: number; // in USD, what you charge
  compareAt?: number; // only set this if you genuinely sold at this price before
  cadence: string;
  blurb: string;
  features: string[];
  highlight?: boolean;
  stripePriceEnv: string; // env var holding the Stripe Price ID
  mode: "subscription" | "payment";
};

export const plans: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: 29,
    cadence: "/ month",
    blurb: "Try the core library. Cancel anytime.",
    features: [
      "Every core prompt in the library",
      "10 new premium unlocks per week",
      "Personal & client-project license",
      "New drops every week",
    ],
    stripePriceEnv: "STRIPE_PRICE_MONTHLY",
    mode: "subscription",
  },
  {
    id: "yearly",
    name: "Yearly",
    price: 99,
    cadence: "/ year",
    blurb: "Everything, unlimited, for less than 3 months of Monthly.",
    features: [
      "Everything in Monthly",
      "Unlimited unlocks",
      "Pro prompts (3D, WebGL, canvas)",
      "Personal & client-project license",
    ],
    stripePriceEnv: "STRIPE_PRICE_YEARLY",
    mode: "subscription",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: 199,
    cadence: "one-time",
    blurb: "Pay once. Everything we ever ship.",
    features: [
      "Everything in Yearly",
      "All future drops, forever",
      "No renewals, ever",
      "Personal & client-project license",
    ],
    highlight: true,
    stripePriceEnv: "STRIPE_PRICE_LIFETIME",
    mode: "payment",
  },
];

// Item tiers (apply to every kind: websites, components, apps, motion):
//  free -> anyone with a free account
//  core -> any paid plan
//  pro  -> yearly + lifetime only
export type Tier = "free" | "core" | "pro";

export const access = {
  // Require a (free) account before copying free prompts. Good for building an email list.
  freeRequiresAccount: true,
  // Monthly fair-use: how many *new* premium prompts per rolling 7 days.
  monthlyWeeklyUnlocks: 10,
};

export function planCanAccess(plan: PlanId, tier: Tier): boolean {
  if (tier === "free") return true;
  if (plan === "free") return false;
  if (tier === "core") return true;
  return plan === "yearly" || plan === "lifetime";
}

export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
