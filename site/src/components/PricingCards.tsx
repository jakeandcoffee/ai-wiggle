import { Suspense } from "react";
import { plans } from "@/lib/config";
import { BuyButton } from "./BuyButton";

export function PricingCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={`relative flex flex-col rounded-3xl border p-7 ${
            plan.highlight ? "glass-glow [&_.text-mute]:text-paper/80" : "glass"
          }`}
        >
          {plan.highlight && (
            <span className="absolute -top-3 left-7 rounded-full bg-zest px-3 py-0.5 text-xs font-medium text-ink">
              Best value
            </span>
          )}
          <h3 className="text-lg font-medium">{plan.name}</h3>
          <p className="mt-1 min-h-10 text-sm text-mute">{plan.blurb}</p>
          <div className="mt-6 flex items-baseline gap-2">
            {plan.compareAt && <span className="text-mute line-through">${plan.compareAt}</span>}
            <span className="font-display text-6xl">${plan.price}</span>
            <span className="text-sm text-mute">{plan.cadence}</span>
          </div>
          <ul className="mt-6 flex-1 space-y-2.5 text-sm">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-zest">✓</span>
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Suspense>
              <BuyButton plan={plan.id} label={`Get ${plan.name}`} highlight={plan.highlight} />
            </Suspense>
          </div>
        </div>
      ))}
    </div>
  );
}
