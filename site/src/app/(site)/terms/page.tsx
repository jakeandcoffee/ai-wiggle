import type { Metadata } from "next";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Terms & license" };

// TODO: This is a starting point, not legal advice. Have it reviewed before launch.
export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 text-mute [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-paper [&_p]:mt-3">
      <h1 className="font-display text-6xl text-paper">Terms & license</h1>
      <p>Last updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>

      <h2>What you buy</h2>
      <p>
        {site.name} sells access to prompts that describe websites, components, apps and motion effects. Prompts are digital goods, delivered
        instantly in your account. The code an AI tool generates from a prompt belongs to you.
      </p>

      <h2>License</h2>
      <p>
        You may use anything built from our prompts in unlimited personal and client projects. You may not resell,
        share, or redistribute the prompts themselves, or publish them in another prompt or template library.
      </p>

      <h2>Results</h2>
      <p>
        AI tools produce slightly different code on each run. Prompts are tested to match the live preview closely,
        but we can&apos;t guarantee pixel-identical output.
      </p>

      <h2>Subscriptions</h2>
      <p>
        Monthly and Yearly plans renew automatically until cancelled. You can cancel anytime from your account page,
        and access continues until the end of the paid period.
      </p>

      <h2>Refunds</h2>
      <p>
        TODO: write your refund policy here (for example, a 7-day refund if you haven&apos;t unlocked any premium
        prompts). Check the consumer laws where your customers live.
      </p>

      <h2>Contact</h2>
      <p>
        Questions? Email <a className="text-paper underline" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>
    </div>
  );
}
