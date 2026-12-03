import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/access";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : "/templates";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/templates";
  const mode = sp.mode === "signup" ? "signup" : "signin";

  const viewer = await getViewer();
  if (viewer.user) redirect(next);

  return (
    <div className="mx-auto max-w-md px-5 py-24">
      <h1 className="font-display text-5xl">{mode === "signup" ? "Join free" : "Welcome back"}</h1>
      <p className="mb-8 mt-2 text-mute">Free account unlocks the free templates. Upgrade anytime.</p>
      {viewer.configured ? (
        <LoginForm mode={mode} next={next} />
      ) : (
        <div className="rounded-2xl border border-zest/40 bg-zest/5 p-5 text-sm">
          <p className="font-medium text-zest">Accounts aren&apos;t connected yet</p>
          <p className="mt-2 text-mute">
            Add your Supabase keys to <code className="text-paper">.env.local</code> (see README.md) to turn on
            sign-up. Until then, free prompts are open to everyone so you can test the site.
          </p>
        </div>
      )}
    </div>
  );
}
