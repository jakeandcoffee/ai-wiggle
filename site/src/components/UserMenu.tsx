"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Signed-in profile button for the top-right of the nav: an avatar with the
// user's initial that opens a glass dropdown with their email, plan and links.

const planLabel: Record<string, string> = {
  free: "Free",
  monthly: "Monthly",
  yearly: "Yearly",
  lifetime: "Lifetime",
};

export function UserMenu({ email, plan }: { email: string | null; plan: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const name = email?.split("@")[0] ?? "Account";
  const initial = name.charAt(0).toUpperCase() || "?";
  const paid = plan !== "free";

  // close on outside click, Escape, and after navigating
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        className="glass flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition hover:border-paper/40"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-zest via-nova to-nebula text-xs font-semibold text-ink">
          {initial}
        </span>
        <span className="hidden max-w-[10rem] truncate sm:block">{name}</span>
        <svg viewBox="0 0 12 12" className={`h-3 w-3 text-mute transition ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="m3 4.5 3 3 3-3" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="glass absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-2xl bg-ink/90 shadow-[0_20px_60px_-10px_rgba(0,0,0,.7)]"
        >
          <div className="flex items-center gap-3 border-b border-line p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-zest via-nova to-nebula font-semibold text-ink">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium text-paper">{name}</p>
              <p className="truncate text-xs text-mute">{email}</p>
            </div>
          </div>

          <div className="flex items-center justify-between px-4 py-3 text-xs">
            <span className="text-mute">Plan</span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-medium ${
                paid ? "bg-gradient-to-r from-zest to-nova text-ink" : "border border-line text-paper"
              }`}
            >
              {planLabel[plan] ?? plan}
            </span>
          </div>

          <nav className="border-t border-line py-1 text-sm">
            <Link href="/account" role="menuitem" className="block px-4 py-2 text-paper/90 hover:bg-white/5">
              Account & billing
            </Link>
            <Link href="/library" role="menuitem" className="block px-4 py-2 text-paper/90 hover:bg-white/5">
              Library
            </Link>
            {!paid && (
              <Link href="/pricing" role="menuitem" className="block px-4 py-2 text-zest hover:bg-white/5">
                Upgrade ✦
              </Link>
            )}
          </nav>

          <form action="/auth/signout" method="post" className="border-t border-line">
            <button type="submit" role="menuitem" className="w-full px-4 py-2.5 text-left text-sm text-mute hover:bg-white/5 hover:text-paper">
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
