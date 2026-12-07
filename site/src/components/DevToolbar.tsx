"use client";
import { useState } from "react";
import { DEV_PLAN_COOKIE, DEV_PLANS } from "@/lib/dev";
import type { PlanId } from "@/lib/config";

// Floating dev-only panel (rendered by the layout only under `npm run dev`).
// Lets you act as any plan to test "Get the prompt" without paying through Stripe.

const labels: Record<PlanId, string> = { free: "Free", monthly: "Monthly", yearly: "Yearly", lifetime: "Lifetime" };

// set (or clear, with null) the dev plan cookie the server reads in getViewer()
function writeDevPlanCookie(plan: PlanId | null) {
  document.cookie = plan
    ? `${DEV_PLAN_COOKIE}=${plan}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`
    : `${DEV_PLAN_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function DevToolbar({
  signedIn,
  configured,
  plan,
  realPlan,
  overriding,
}: {
  signedIn: boolean;
  configured: boolean;
  plan: PlanId;
  realPlan: PlanId;
  overriding: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  function actAs(next: PlanId | null) {
    writeDevPlanCookie(next);
    // full reload so open prompt panels forget their old locked state
    window.location.reload();
  }

  async function resetUnlocks() {
    setNote("Clearing…");
    const res = await fetch("/api/dev/reset-unlocks", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setNote(res.ok ? `Cleared ${data.deleted} unlock${data.deleted === 1 ? "" : "s"}.` : data.error ?? "Failed.");
  }

  return (
    <div className="fixed bottom-4 left-4 z-[100] font-sans text-xs">
      {open && (
        <div className="mb-2 w-64 rounded-2xl border border-amber-300/40 bg-[#1a1306]/95 p-4 text-amber-50 shadow-[0_20px_50px_-10px_rgba(0,0,0,.8)] backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <p className="font-semibold uppercase tracking-[0.2em] text-amber-300">Dev tools</p>
            <span className="text-[10px] text-amber-100/50">npm run dev only</span>
          </div>

          {!configured ? (
            <p className="mt-3 text-amber-100/70">Supabase isn&apos;t configured, so every prompt is open. Nothing to switch.</p>
          ) : !signedIn ? (
            <p className="mt-3 text-amber-100/70">
              Sign in first. Plans attach to an account. (Signed out, you can test the &quot;create a free account&quot; gate.)
            </p>
          ) : (
            <>
              <p className="mt-3 text-amber-100/70">
                Act as plan <span className="text-amber-100/40">(your real plan: {labels[realPlan]})</span>
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {DEV_PLANS.map((p) => (
                  <button
                    key={p}
                    onClick={() => actAs(p)}
                    className={`rounded-lg border px-2 py-1.5 transition ${
                      overriding && plan === p
                        ? "border-amber-300 bg-amber-300 font-semibold text-[#1a1306]"
                        : "border-amber-300/30 hover:border-amber-300"
                    }`}
                  >
                    {labels[p]}
                  </button>
                ))}
              </div>
              <button
                onClick={() => actAs(null)}
                disabled={!overriding}
                className="mt-1.5 w-full rounded-lg border border-amber-300/30 px-2 py-1.5 transition hover:border-amber-300 disabled:opacity-40"
              >
                Use my real plan
              </button>
              <button
                onClick={resetUnlocks}
                className="mt-3 w-full rounded-lg bg-amber-300/15 px-2 py-1.5 transition hover:bg-amber-300/25"
              >
                Reset my unlock history
              </button>
              <p className="mt-1.5 text-[10px] leading-snug text-amber-100/50">
                {note ?? "Monthly allows 10 new premium unlocks a week. Reset to test the limit again."}
              </p>
            </>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-amber-300/50 bg-[#1a1306]/90 px-3 py-1.5 font-semibold text-amber-200 shadow-lg backdrop-blur-xl hover:border-amber-300"
      >
        <span className="h-2 w-2 rounded-full bg-amber-300" />
        DEV{overriding ? ` · acting as ${labels[plan]}` : ""}
      </button>
    </div>
  );
}
