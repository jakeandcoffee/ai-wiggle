import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { countUnlocksThisWeek, getViewer } from "@/lib/access";
import { access, plans } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { getItem, itemHref } from "@/lib/catalog";
import { ManageBilling } from "./ManageBilling";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const viewer = await getViewer();
  if (!viewer.user) redirect("/login?next=/account");
  const sp = await searchParams;

  const supabase = (await createClient())!;
  const [{ data: profile }, { data: unlocks }] = await Promise.all([
    supabase
      .from("profiles")
      .select("subscription_status, current_period_end, stripe_customer_id")
      .eq("id", viewer.user.id)
      .maybeSingle(),
    supabase
      .from("prompt_unlocks")
      .select("slug, created_at")
      .eq("user_id", viewer.user.id)
      .order("created_at", { ascending: false }),
  ]);

  const planName = plans.find((p) => p.id === viewer.plan)?.name ?? "Free";
  const usedThisWeek = countUnlocksThisWeek(unlocks ?? []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      {sp.checkout === "success" && (
        <div className="mb-8 rounded-2xl border border-zest/50 bg-zest/10 p-4 text-sm">
          Payment received. Your plan updates within a few seconds. Refresh if it still says Free.
        </div>
      )}

      <h1 className="font-display text-6xl">Account</h1>
      <p className="mt-2 text-mute">{viewer.user.email}</p>

      <div className="mt-10 rounded-3xl border border-line glass p-7">
        <p className="text-sm text-mute">Current plan</p>
        <p className="mt-1 font-display text-5xl">{planName}</p>
        {profile?.current_period_end && viewer.plan !== "lifetime" && (
          <p className="mt-2 text-sm text-mute">
            {profile.subscription_status === "active" ? "Renews" : "Status: " + profile.subscription_status + " ·"}{" "}
            {new Date(profile.current_period_end).toLocaleDateString()}
          </p>
        )}
        {viewer.plan === "monthly" && (
          <p className="mt-2 text-sm text-mute">
            {Math.max(0, access.monthlyWeeklyUnlocks - usedThisWeek)} of {access.monthlyWeeklyUnlocks} unlocks left
            this week
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {viewer.plan !== "lifetime" && (
            <Link href="/pricing" className="rounded-full bg-zest px-5 py-2 text-sm font-medium text-ink">
              {viewer.plan === "free" ? "Upgrade" : "Change plan"}
            </Link>
          )}
          {profile?.stripe_customer_id && <ManageBilling />}
          <form action="/auth/signout" method="post">
            <button className="rounded-full px-5 py-2 text-sm text-mute hover:text-paper">Sign out</button>
          </form>
        </div>
      </div>

      <h2 className="mt-14 font-display text-3xl">Your unlocked prompts</h2>
      {unlocks?.length ? (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {unlocks.map((u) => (
            <li key={u.slug} className="flex justify-between py-3 text-sm">
              <Link href={getItem(u.slug) ? itemHref(getItem(u.slug)!) : "/library"} className="hover:text-zest">
                {getItem(u.slug)?.name ?? u.slug}
              </Link>
              <span className="text-mute">{new Date(u.created_at).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-mute">
          Nothing yet. <Link href="/library" className="text-paper underline">Browse the library</Link>.
        </p>
      )}
    </div>
  );
}
