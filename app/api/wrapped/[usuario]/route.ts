import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/wrapped/[usuario]">,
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

    return Response.json(wrapped);
  } catch (error) {
    console.error("Erro ao consultar Wrapped:", error);
    return Response.json(
      { error: "Não foi possível consultar o Wrapped." },
      { status: 500 },
    );
  }
}
