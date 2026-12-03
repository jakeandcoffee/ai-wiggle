import { getViewer } from "@/lib/access";
import { plans, site } from "@/lib/config";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { plan: planId } = (await req.json().catch(() => ({}))) as { plan?: string };
  const plan = plans.find((p) => p.id === planId);
  if (!plan) return Response.json({ error: "Unknown plan" }, { status: 400 });

  const viewer = await getViewer();
  if (!viewer.configured || !process.env.STRIPE_SECRET_KEY) {
    return Response.json(
      { error: "Payments aren't set up yet. Add the Supabase and Stripe keys to .env.local." },
      { status: 503 },
    );
  }
  if (!viewer.user) return Response.json({ error: "login" }, { status: 401 });
  if (viewer.plan === "lifetime") {
    return Response.json({ error: "You already have Lifetime access." }, { status: 400 });
  }

  const price = process.env[plan.stripePriceEnv];
  if (!price) return Response.json({ error: `${plan.stripePriceEnv} is not set` }, { status: 503 });

  const stripe = getStripe();
  const admin = createAdminClient();

  // Reuse one Stripe customer per user.
  const { data: profile } = await admin
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", viewer.user.id)
    .maybeSingle();
  let customer = profile?.stripe_customer_id as string | undefined;
  if (!customer) {
    const created = await stripe.customers.create({
      email: viewer.user.email ?? undefined,
      metadata: { user_id: viewer.user.id },
    });
    customer = created.id;
    await admin.from("profiles").update({ stripe_customer_id: customer }).eq("id", viewer.user.id);
  }

  const metadata = { user_id: viewer.user.id, plan: plan.id };
  const session = await stripe.checkout.sessions.create({
    mode: plan.mode,
    customer,
    client_reference_id: viewer.user.id,
    line_items: [{ price, quantity: 1 }],
    metadata,
    ...(plan.mode === "subscription" ? { subscription_data: { metadata } } : {}),
    allow_promotion_codes: true,
    success_url: `${site.url}/account?checkout=success`,
    cancel_url: `${site.url}/pricing`,
  });

  return Response.json({ url: session.url });
}
