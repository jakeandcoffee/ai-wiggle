import { getViewer } from "@/lib/access";
import { site } from "@/lib/config";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";

// Sends the user to Stripe's hosted billing page (cancel, change card, invoices).
export async function POST() {
  const viewer = await getViewer();
  if (!viewer.user) return Response.json({ error: "login" }, { status: 401 });

  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", viewer.user.id)
    .maybeSingle();
  if (!profile?.stripe_customer_id) {
    return Response.json({ error: "No billing account yet." }, { status: 400 });
  }

  const session = await getStripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${site.url}/account`,
  });
  return Response.json({ url: session.url });
}
