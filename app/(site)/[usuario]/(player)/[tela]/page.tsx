import Link from "next/link";
import { Suspense } from "react";

async function ConteudoTela({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;

  return (
    <>
      <h1>
        Tela {tela} — {usuario} (provisório)
      </h1>
      <p>Rota dinâmica `/[usuario]/[tela]`.</p>
      <nav style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        <Link href={`/${usuario}`}>Voltar à capa</Link>
        <Link href={`/${usuario}/compartilhar`}>Compartilhar</Link>
      </nav>
    </>
  );
}

export default function PaginaTela({
  params,
}: PageProps<"/[usuario]/[tela]">) {
  return (
    <main style={{ padding: "2rem" }}>
      <Suspense fallback={<p>Carregando tela...</p>}>
        <ConteudoTela params={params} />
      </Suspense>
    </main>
  );
}
