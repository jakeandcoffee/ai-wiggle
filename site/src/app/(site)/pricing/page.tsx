import type { Metadata } from "next";
import { PricingCards } from "@/components/PricingCards";
import { access } from "@/lib/config";

export const metadata: Metadata = { title: "Pricing" };

const rows: [string, string, string, string][] = [
  ["Free templates", "✓", "✓", "✓"],
  ["Core templates", "✓", "✓", "✓"],
  ["Pro templates (3D, canvas, WebGL)", "–", "✓", "✓"],
  ["New premium unlocks", `${access.monthlyWeeklyUnlocks} / week`, "Unlimited", "Unlimited"],
  ["Future templates", "While subscribed", "While subscribed", "Forever"],
  ["Client-project license", "✓", "✓", "✓"],
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <h1 className="font-display text-6xl sm:text-7xl">Pricing</h1>
      <p className="mb-14 mt-3 max-w-xl text-mute">
        One library, three ways in. Secure checkout by Stripe, and instant access the moment you pay.
      </p>

      <PricingCards />

      <div className="mt-20 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-mute">
            <tr className="border-b border-line">
              <th className="py-3 font-normal">Compare</th>
              <th className="py-3 font-normal">Monthly</th>
              <th className="py-3 font-normal">Yearly</th>
              <th className="py-3 font-normal">Lifetime</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label} className="border-b border-line/60">
                <td className="py-3">{label}</td>
                {cells.map((c, i) => (
                  <td key={i} className={`py-3 ${c === "–" ? "text-mute" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-16 grid gap-8 text-sm text-mute md:grid-cols-3">
        <p>
          <span className="block text-paper">Fair use on Monthly</span>
          Only new premium templates count toward the weekly limit. Free templates and ones you&apos;ve already
          unlocked never count.
        </p>
        <p>
          <span className="block text-paper">Cancel anytime</span>
          Manage or cancel your subscription from your account page. Access lasts until the end of the period.
        </p>
        <p>
          <span className="block text-paper">Refunds</span>
          Prompts are digital goods delivered instantly. See the terms page for the refund policy.
        </p>
      </div>
    </div>
  );
}
