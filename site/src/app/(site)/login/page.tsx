import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/access";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : "/library";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/library";
  const notice = sp.notice === "confirmed" || sp.notice === "link-expired" ? sp.notice : undefined;
  // after an email confirmation the next step is always "sign in"
  const mode = notice ? "signin" : sp.mode === "signup" ? "signup" : "signin";

  const viewer = await getViewer();
  if (viewer.user) redirect(next);

  return (
    <div className="mx-auto max-w-md px-5 py-24">
      {viewer.configured ? (
        <LoginForm mode={mode} next={next} notice={notice} />
      ) : (
        <>
        <h1 className="font-display text-5xl">Welcome back</h1>
        <p className="mb-8 mt-2 text-mute">A free account unlocks every free prompt. Upgrade anytime.</p>
        <div className="rounded-2xl border border-zest/40 bg-zest/5 p-5 text-sm">
          <p className="font-medium text-zest">Accounts aren&apos;t connected yet</p>
          <p className="mt-2 text-mute">
            Add your Supabase keys to <code className="text-paper">.env.local</code> (see README.md) to turn on
            sign-up. Until then, free prompts are open to everyone so you can test the site.
          </p>
        </div>
        </>
      )}
    </div>
  );
}
