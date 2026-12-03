"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { PaidPlanId } from "@/lib/config";

export function BuyButton({
  plan,
  label,
  highlight,
}: {
  plan: PaidPlanId;
  label: string;
  highlight?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoStarted = useRef(false);

  async function buy() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      // Not signed in: sign up first, then come straight back and continue checkout.
      router.push(`/login?mode=signup&next=${encodeURIComponent(`/pricing?buy=${plan}`)}`);
      return;
    }
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    setError(data.error ?? "Something went wrong.");
    setBusy(false);
  }

  // Returning from sign-up with ?buy=<plan>: continue to checkout automatically.
  useEffect(() => {
    if (params.get("buy") === plan && !autoStarted.current) {
      autoStarted.current = true;
      void buy();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, plan]);

  return (
    <div>
      <button
        onClick={buy}
        disabled={busy}
        className={`w-full rounded-full px-5 py-3 font-medium transition disabled:opacity-60 ${
          highlight ? "bg-zest text-ink hover:bg-paper" : "bg-paper text-ink hover:bg-zest"
        }`}
      >
        {busy ? "Opening checkout…" : label}
      </button>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
