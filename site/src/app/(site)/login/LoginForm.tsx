"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ mode: initialMode, next }: { mode: "signin" | "signup"; next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const supabase = createClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      setBusy(false);
      if (error) return setMessage({ kind: "error", text: error.message });
      if (!data.session) {
        return setMessage({ kind: "info", text: "Check your inbox to confirm your email, then you're in." });
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMessage({ kind: "error", text: error.message });
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 rounded-full border border-line p-1 text-sm">
        {(["signup", "signin"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full py-2 transition ${mode === m ? "bg-paper text-ink" : "text-mute"}`}
          >
            {m === "signup" ? "Create account" : "Sign in"}
          </button>
        ))}
      </div>
      <input
        type="email"
        required
        placeholder="you@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-xl border border-line glass px-4 py-3 outline-none focus:border-paper"
      />
      <input
        type="password"
        required
        minLength={8}
        placeholder="Password (8+ characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded-xl border border-line glass px-4 py-3 outline-none focus:border-paper"
      />
      <button
        disabled={busy}
        className="w-full rounded-full bg-zest py-3 font-medium text-ink transition hover:bg-paper disabled:opacity-60"
      >
        {busy ? "One sec…" : mode === "signup" ? "Create free account" : "Sign in"}
      </button>
      {message && (
        <p className={`text-sm ${message.kind === "error" ? "text-red-300" : "text-zest"}`}>{message.text}</p>
      )}
    </form>
  );
}
