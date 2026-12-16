import { revalidateTag } from "next/cache";
import { getWrapped, getSupabaseServerClient } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";

export async function POST(
  _request: Request,
  context: RouteContext<"/api/wrapped/[usuario]/view">,
) {
  const { usuario } = await context.params;

  try {
    const wrapped = await getWrapped(
      usuario.toLowerCase(),
      await getCurrentYear(),
    );

    if (!wrapped) {
      return Response.json(
        { error: "Wrapped não encontrado." },
        { status: 404 },
      );
    }

    const { error } = await getSupabaseServerClient().rpc("increment_views", {
      w: wrapped.id,
    });

    if (error) throw error;

    revalidateTag("ranking-views", { expire: 0 });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Erro ao registrar visualização do Wrapped:", error);
    return Response.json(
      { error: "Não foi possível registrar a visualização." },
      { status: 500 },
    );
  }
}
