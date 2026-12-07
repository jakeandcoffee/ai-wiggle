import { getViewer } from "@/lib/access";
import { isDev } from "@/lib/dev";
import { createAdminClient } from "@/lib/supabase/server";

// Dev only: clear the signed-in account's unlock history, so the Monthly
// "10 unlocks per week" limit can be tested again from zero.
export async function POST() {
  if (!isDev) return Response.json({ error: "Not found" }, { status: 404 });
  const viewer = await getViewer();
  if (!viewer.user) return Response.json({ error: "Sign in first" }, { status: 401 });
  const { error, count } = await createAdminClient()
    .from("prompt_unlocks")
    .delete({ count: "exact" })
    .eq("user_id", viewer.user.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true, deleted: count ?? 0 });
}
