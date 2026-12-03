import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";

// Stripe calls this after payments and subscription changes. It is the only
// place that changes a user's plan, so access always follows real payments.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Missing signature", { status: 400 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  const admin = createAdminClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const userId = session.metadata?.user_id ?? session.client_reference_id;
      const plan = session.metadata?.plan;
      if (!userId || !plan) break;
      if (session.mode === "payment" && session.payment_status !== "paid") break;

      await admin
        .from("profiles")
        .update({
          plan,
          stripe_customer_id: typeof session.customer === "string" ? session.customer : undefined,
          stripe_subscription_id: typeof session.subscription === "string" ? session.subscription : null,
          subscription_status: plan === "lifetime" ? "lifetime" : "active",
        })
        .eq("id", userId);

      // Moving to Lifetime: stop any running subscription so they aren't billed twice.
      // The resulting subscription.deleted event is ignored because the plan is already lifetime.
      if (plan === "lifetime" && typeof session.customer === "string") {
        const subs = await stripe.subscriptions.list({ customer: session.customer, status: "active" });
        for (const sub of subs.data) await stripe.subscriptions.cancel(sub.id);
      }
      break;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const userId = sub.metadata?.user_id;
      if (!userId) break;

      const { data: profile } = await admin
        .from("profiles")
        .select("plan")
        .eq("id", userId)
        .maybeSingle();
      if (profile?.plan === "lifetime") break; // lifetime never gets downgraded

      const live = sub.status === "active" || sub.status === "trialing" || sub.status === "past_due";
      const periodEnd = sub.items.data[0]?.current_period_end;
      await admin
        .from("profiles")
        .update({
          plan: live && event.type !== "customer.subscription.deleted" ? (sub.metadata.plan ?? "monthly") : "free",
          subscription_status: sub.status,
          current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        })
        .eq("id", userId);
      break;
    }
  }

  return Response.json({ received: true });
}
