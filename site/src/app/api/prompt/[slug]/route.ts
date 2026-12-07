import { getViewer, unlockItem } from "@/lib/access";
import { getItem } from "@/lib/catalog";
import { prompts } from "@/content/prompts";

export async function POST(_req: Request, ctx: RouteContext<"/api/prompt/[slug]">) {
  const { slug } = await ctx.params;
  const item = getItem(slug);
  const prompt = prompts[slug];
  if (!item || !prompt) return Response.json({ error: "Not found" }, { status: 404 });

  const viewer = await getViewer();
  const result = await unlockItem(viewer, item);
  if (!result.ok) {
    return Response.json(result, { status: result.reason === "login" ? 401 : 403 });
  }
  return Response.json(
    { ok: true, prompt, remaining: result.remaining },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
