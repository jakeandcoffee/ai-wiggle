"use client";
import { useState } from "react";

export function ManageBilling() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setBusy(true);
    const res = await fetch("/api/portal", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (data.url) return void (window.location.href = data.url);
    setError(data.error ?? "Couldn't open billing.");
    setBusy(false);
  }

  return (
    <div>
      <button
        onClick={open}
        disabled={busy}
        className="rounded-full border border-line px-5 py-2 text-sm hover:border-paper disabled:opacity-60"
      >
        {busy ? "Opening…" : "Manage billing & invoices"}
      </button>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
