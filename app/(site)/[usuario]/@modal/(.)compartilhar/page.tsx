import { Suspense } from "react";

async function ConteudoModalCompartilhar({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <>
      <h2>Modal de compartilhar — {usuario} (provisório)</h2>
      <p>Rota interceptada `@modal/(.)compartilhar`.</p>
    </>
  );
}

export default function PaginaModalCompartilhar({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <aside style={{ padding: "1.5rem", border: "1px solid currentColor" }}>
      <Suspense fallback={<p>Carregando modal...</p>}>
        <ConteudoModalCompartilhar params={params} />
      </Suspense>
    </aside>
  );
}
