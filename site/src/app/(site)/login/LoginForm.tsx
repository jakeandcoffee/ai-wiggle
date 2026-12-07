"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const notices = {
  confirmed: { kind: "info", text: "Your email is confirmed. Sign in with your password to continue." },
  "link-expired": { kind: "error", text: "That link has expired or was already used. Sign in, or create the account again to get a new link." },
} as const;

export function LoginForm({
  mode: initialMode,
  next,
  notice,
}: {
  mode: "signin" | "signup";
  next: string;
  notice?: keyof typeof notices;
}) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(
    notice ? notices[notice] : null,
  );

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
    <>
    {/* heading follows the selected tab */}
    <h1 className="font-display text-5xl">{mode === "signup" ? "Join free" : "Welcome back"}</h1>
    <p className="mb-8 mt-2 text-mute">A free account unlocks every free prompt. Upgrade anytime.</p>
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 rounded-full border border-line p-1 text-sm">
        {(["signup", "signin"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setMessage(null);
            }}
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
    </>
  );
}
