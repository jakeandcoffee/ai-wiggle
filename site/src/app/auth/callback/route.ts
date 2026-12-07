import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Email confirmation / magic links land here with a one-time code.
// Supabase has already confirmed the email before redirecting here; this route
// only turns the code into a logged-in session. If that step fails (link opened
// in a different browser or app, link reused or expired), send the person to the
// sign-in page with a clear note instead of failing silently.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/account";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  const toLogin = (notice: string) => {
    const login = new URL("/login", url.origin);
    login.searchParams.set("next", safeNext);
    login.searchParams.set("notice", notice);
    return NextResponse.redirect(login);
  };

  // Supabase reports problems (e.g. expired link) as query params
  if (url.searchParams.get("error")) return toLogin("link-expired");

  const supabase = await createClient();
  if (!code || !supabase) return toLogin("confirmed");

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return toLogin("confirmed");
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
