import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";

async function ConteudoCompartilhar({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const wrapped = await getWrapped(
    usuario.toLowerCase(),
    await getCurrentYear(),
  );
  if (!wrapped) notFound();

  return (
    <>
      <h1>Compartilhar Wrapped de {usuario} (provisório)</h1>
      <p>Página completa da rota `/[usuario]/compartilhar`.</p>
      <nav style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        <Link href={`/${usuario}`}>Voltar à capa</Link>
        <Link href={`/${usuario}/resumo`}>Ir para resumo</Link>
      </nav>
    </>
  );
}

export default function PaginaCompartilhar({
  params,
}: PageProps<"/[usuario]/compartilhar">) {
  return (
    <main style={{ padding: "2rem" }}>
      <Suspense fallback={<p>Carregando compartilhamento...</p>}>
        <ConteudoCompartilhar params={params} />
      </Suspense>
    </main>
  );
}
