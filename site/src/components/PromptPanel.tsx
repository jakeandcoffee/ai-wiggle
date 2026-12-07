"use client";
import Link from "next/link";
import { useState } from "react";

type Gate = { reason: "login" | "upgrade" | "pro" | "limit"; message: string };

export function PromptPanel({ slug, name, href, label }: { slug: string; name: string; href: string; label: string }) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [remaining, setRemaining] = useState<number | undefined>();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function unlock() {
    setBusy(true);
    const res = await fetch(`/api/prompt/${slug}`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (data.ok) {
      setPrompt(data.prompt);
      setRemaining(data.remaining);
      setGate(null);
    } else {
      setGate({ reason: data.reason ?? "upgrade", message: data.message ?? data.error ?? "Unavailable." });
    }
  }

  async function copy() {
    if (!prompt) return;
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function download() {
    if (!prompt) return;
    const url = URL.createObjectURL(new Blob([prompt], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${slug}-prompt.md` });
    a.click();
    URL.revokeObjectURL(url);
  }

  if (prompt) {
    return (
      <div className="rounded-2xl border border-line glass">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          <span className="text-sm font-medium">{name} prompt</span>
          {remaining !== undefined && (
            <span className="text-xs text-mute">· {remaining} unlocks left this week</span>
          )}
          <div className="ml-auto flex gap-2">
            <button onClick={download} className="rounded-full border border-line px-3 py-1 text-xs hover:border-paper">
              Download .md
            </button>
            <button onClick={copy} className="rounded-full bg-zest px-3 py-1 text-xs font-medium text-ink">
              {copied ? "Copied ✓" : "Copy prompt"}
            </button>
          </div>
        </div>
        <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-paper/80">
          {prompt}
        </pre>
      </div>
    );
  }

  return (
    <div className="relative min-h-80 overflow-hidden rounded-2xl border border-line glass p-6">
      {/* Fake, blurred lines hint at the content without sending any of it. */}
      <div aria-hidden className="pointer-events-none select-none space-y-3 blur-[5px]">
        {[92, 78, 85, 60, 88, 70, 95, 50, 82, 66, 90, 74, 58, 86, 72, 94].map((w, i) => (
          <div key={i} className="h-2.5 rounded bg-paper/15" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/50 backdrop-blur-sm p-6 text-center">
        {gate ? (
          <>
            <p className="max-w-xs text-sm">{gate.message}</p>
            {gate.reason === "login" ? (
              <Link
                href={`/login?mode=signup&next=${encodeURIComponent(href)}`}
                className="rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink hover:bg-zest"
              >
                Create free account
              </Link>
            ) : (
              <Link href="/pricing" className="rounded-full bg-zest px-5 py-2 text-sm font-medium text-ink">
                See plans
              </Link>
            )}
          </>
        ) : (
          <>
            <p className="text-sm text-mute">{label} · one prompt, ready to paste</p>
            <button
              onClick={unlock}
              disabled={busy}
              className="rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition hover:bg-zest disabled:opacity-60"
            >
              {busy ? "Unlocking…" : "Get the prompt"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
