import { getViewer, unlockTemplate } from "@/lib/access";
import { getTemplate } from "@/lib/templates";
import { prompts } from "@/content/prompts";

export async function POST(_req: Request, ctx: RouteContext<"/api/prompt/[slug]">) {
  const { slug } = await ctx.params;
  const template = getTemplate(slug);
  const prompt = prompts[slug];
  if (!template || !prompt) return Response.json({ error: "Not found" }, { status: 404 });

  const viewer = await getViewer();
  const result = await unlockTemplate(viewer, template);
  if (!result.ok) {
    return Response.json(result, { status: result.reason === "login" ? 401 : 403 });
  }
  return Response.json(
    { ok: true, prompt, remaining: result.remaining },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
