import "server-only";
import { cookies } from "next/headers";
import { DEV_PLAN_COOKIE, isDev, parseDevPlan } from "./dev";
import { access, isSupabaseConfigured, planCanAccess, type PlanId } from "./config";
import { createAdminClient, createClient } from "./supabase/server";
import type { Item } from "./catalog";

export type Viewer = {
  configured: boolean;
  user: { id: string; email: string | null } | null;
  plan: PlanId; // the plan access checks use
  realPlan: PlanId; // the plan stored in the database
  devPlan: boolean; // true when the dev toolbar is overriding the plan
};

export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  if (!supabase) return { configured: false, user: null, plan: "free", realPlan: "free", devPlan: false };

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { configured: true, user: null, plan: "free", realPlan: "free", devPlan: false };

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();
  const realPlan = (profile?.plan as PlanId | undefined) ?? "free";

  // Dev toolbar: act as another plan while running `npm run dev`. Never in production.
  const override = isDev ? parseDevPlan((await cookies()).get(DEV_PLAN_COOKIE)?.value) : null;

  return {
    configured: true,
    user: { id: user.id, email: user.email ?? null },
    plan: override ?? realPlan,
    realPlan,
    devPlan: override !== null,
  };
}

export type UnlockResult =
  | { ok: true; remaining?: number }
  | { ok: false; reason: "login" | "upgrade" | "pro" | "limit"; message: string };

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Decides whether the viewer may read an item's prompt, and records premium
// unlocks so the Monthly fair-use limit can be enforced.
export async function unlockItem(viewer: Viewer, item: Item): Promise<UnlockResult> {
  if (item.tier === "free") {
    // Before Supabase is set up (local dev) free prompts are open to everyone.
    if (!isSupabaseConfigured || !access.freeRequiresAccount || viewer.user) return { ok: true };
    return { ok: false, reason: "login", message: "Create a free account to copy this prompt." };
  }

  if (!viewer.user) {
    return { ok: false, reason: "login", message: "Sign in to unlock premium prompts." };
  }
  if (!planCanAccess(viewer.plan, item.tier)) {
    return viewer.plan === "monthly"
      ? { ok: false, reason: "pro", message: "Pro prompts come with Yearly and Lifetime." }
      : { ok: false, reason: "upgrade", message: "Pick a plan to unlock this prompt." };
  }
  const admin = createAdminClient();
  if (viewer.plan !== "monthly") {
    // Unlimited plans: just keep a history for the account page.
    await admin
      .from("prompt_unlocks")
      .upsert({ user_id: viewer.user.id, slug: item.slug }, { onConflict: "user_id,slug", ignoreDuplicates: true });
    return { ok: true };
  }

  // Monthly fair use: re-opening a prompt you already unlocked is always free.
  const { data: existing } = await admin
    .from("prompt_unlocks")
    .select("id")
    .eq("user_id", viewer.user.id)
    .eq("slug", item.slug)
    .maybeSingle();
  if (existing) return { ok: true };

  const since = new Date(Date.now() - WEEK_MS).toISOString();
  const { count } = await admin
    .from("prompt_unlocks")
    .select("id", { count: "exact", head: true })
    .eq("user_id", viewer.user.id)
    .gte("created_at", since);
  const used = count ?? 0;
  const limit = access.monthlyWeeklyUnlocks;
  if (used >= limit) {
    return {
      ok: false,
      reason: "limit",
      message: `You've used all ${limit} unlocks this week. They refill on a rolling 7-day window, or go Yearly for unlimited.`,
    };
  }

  await admin.from("prompt_unlocks").insert({ user_id: viewer.user.id, slug: item.slug });
  return { ok: true, remaining: limit - used - 1 };
}

export function countUnlocksThisWeek(unlocks: { created_at: string }[]) {
  const since = Date.now() - WEEK_MS;
  return unlocks.filter((u) => new Date(u.created_at).getTime() > since).length;
}
