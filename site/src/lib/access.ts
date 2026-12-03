import "server-only";
import { access, isSupabaseConfigured, planCanAccess, type PlanId } from "./config";
import { createAdminClient, createClient } from "./supabase/server";
import type { Template } from "./templates";

export type Viewer = {
  configured: boolean;
  user: { id: string; email: string | null } | null;
  plan: PlanId;
};

export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  if (!supabase) return { configured: false, user: null, plan: "free" };

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { configured: true, user: null, plan: "free" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();

  return {
    configured: true,
    user: { id: user.id, email: user.email ?? null },
    plan: (profile?.plan as PlanId | undefined) ?? "free",
  };
}

export type UnlockResult =
  | { ok: true; remaining?: number }
  | { ok: false; reason: "login" | "upgrade" | "pro" | "limit"; message: string };

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Decides whether the viewer may read a template's prompt, and records premium
// unlocks so the Monthly fair-use limit can be enforced.
export async function unlockTemplate(viewer: Viewer, template: Template): Promise<UnlockResult> {
  if (template.tier === "free") {
    // Before Supabase is set up (local dev) free prompts are open to everyone.
    if (!isSupabaseConfigured || !access.freeRequiresAccount || viewer.user) return { ok: true };
    return { ok: false, reason: "login", message: "Create a free account to copy this prompt." };
  }

  if (!viewer.user) {
    return { ok: false, reason: "login", message: "Sign in to unlock premium templates." };
  }
  if (!planCanAccess(viewer.plan, template.tier)) {
    return viewer.plan === "monthly"
      ? { ok: false, reason: "pro", message: "Pro templates come with Yearly and Lifetime." }
      : { ok: false, reason: "upgrade", message: "Pick a plan to unlock this template." };
  }
  const admin = createAdminClient();
  if (viewer.plan !== "monthly") {
    // Unlimited plans: just keep a history for the account page.
    await admin
      .from("prompt_unlocks")
      .upsert({ user_id: viewer.user.id, slug: template.slug }, { onConflict: "user_id,slug", ignoreDuplicates: true });
    return { ok: true };
  }

  // Monthly fair use: re-opening a template you already unlocked is always free.
  const { data: existing } = await admin
    .from("prompt_unlocks")
    .select("id")
    .eq("user_id", viewer.user.id)
    .eq("slug", template.slug)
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

  await admin.from("prompt_unlocks").insert({ user_id: viewer.user.id, slug: template.slug });
  return { ok: true, remaining: limit - used - 1 };
}

export function countUnlocksThisWeek(unlocks: { created_at: string }[]) {
  const since = Date.now() - WEEK_MS;
  return unlocks.filter((u) => new Date(u.created_at).getTime() > since).length;
}
