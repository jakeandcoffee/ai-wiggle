import Link from "next/link";
import { Logo, WiggleMark } from "@/components/Logo";
import { SpaceBackground } from "@/components/SpaceBackground";
import { UserMenu } from "@/components/UserMenu";
import { DevToolbar } from "@/components/DevToolbar";
import { isDev } from "@/lib/dev";
import { getViewer } from "@/lib/access";
import { kinds } from "@/lib/catalog";
import { plans, site } from "@/lib/config";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  const lifetime = plans.find((p) => p.id === "lifetime")!;

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <SpaceBackground />
      <Link
        href="/pricing"
        className="block bg-gradient-to-r from-zest/90 via-nova/90 to-nebula/80 py-2 text-center text-xs font-medium text-ink hover:underline"
      >
        Launch pricing · Lifetime access ${lifetime.price} one-time →
      </Link>

      <header className="sticky top-0 z-50 border-b border-line bg-ink/60 shadow-[inset_0_-1px_0_rgb(255_255_255/0.04)] backdrop-blur-xl backdrop-saturate-150">
        <nav className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-5">
          <Logo />
          <div className="ml-4 hidden gap-5 text-sm text-mute md:flex">
            {kinds.map((k) => (
              <Link key={k.id} href={`/${k.id}`} className="hover:text-paper">
                {k.label}
              </Link>
            ))}
            <span className="h-5 w-px self-center bg-line" />
            <Link href="/pricing" className="hover:text-paper">Pricing</Link>
          </div>
          <Link href="/library" className="text-sm text-mute hover:text-paper md:hidden">Library</Link>
          <div className="ml-auto flex items-center gap-3 text-sm">
            {viewer.user ? (
              <UserMenu email={viewer.user.email} plan={viewer.plan} />
            ) : (
              <>
                <Link href="/login" className="text-mute hover:text-paper">Sign in</Link>
                <Link
                  href="/pricing"
                  className="rounded-full bg-paper px-4 py-1.5 font-medium text-ink transition hover:bg-zest"
                >
                  Get access
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      {isDev && (
        <DevToolbar
          signedIn={!!viewer.user}
          configured={viewer.configured}
          plan={viewer.plan}
          realPlan={viewer.realPlan}
          overriding={viewer.devPlan}
        />
      )}

      <footer className="border-t border-line bg-ink/40 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-mute">{site.description}</p>
          </div>
          <div className="flex flex-col gap-2 text-sm text-mute">
            <span className="text-paper">Library</span>
            <Link href="/library" className="hover:text-paper">Everything</Link>
            {kinds.map((k) => (
              <Link key={k.id} href={`/${k.id}`} className="hover:text-paper">
                {k.label}
              </Link>
            ))}
            <Link href="/library?tier=free" className="hover:text-paper">Free prompts</Link>
            <Link href="/pricing" className="hover:text-paper">Pricing</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm text-mute">
            <span className="text-paper">Company</span>
            <Link href="/terms" className="hover:text-paper">Terms & license</Link>
            <a href={`mailto:${site.supportEmail}`} className="hover:text-paper">Contact</a>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 pb-10 text-xs text-mute">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span className="text-zest/70"><WiggleMark className="h-3 w-6" /></span>
        </div>
      </footer>
    </div>
  );
}
