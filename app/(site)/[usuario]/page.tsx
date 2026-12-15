import Link from "next/link";
import { Suspense } from "react";

async function ConteudoCapa({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <>
      <h1>Capa do Wrapped — {usuario} (provisório)</h1>
      <p>Rota dinâmica `/[usuario]`.</p>
      <nav style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        <Link href={`/${usuario}/numeros`}>Começar (numeros)</Link>
        <Link href={`/${usuario}/compartilhar`}>Compartilhar</Link>
        <Link href="/">Voltar ao início</Link>
      </nav>
    </>
  );
}

export default function PaginaUsuario({
  params,
}: PageProps<"/[usuario]">) {
  return (
    <main style={{ padding: "2rem" }}>
      <Suspense fallback={<p>Carregando capa...</p>}>
        <ConteudoCapa params={params} />
      </Suspense>
    </main>
  );
}
