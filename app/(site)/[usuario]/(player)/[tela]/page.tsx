import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import { isTelaSlug } from "../telas";
import { TelasWrapped } from "./TelasWrapped";

async function ConteudoTela({
  params,
}: Pick<PageProps<"/[usuario]/[tela]">, "params">) {
  const { usuario, tela } = await params;
  if (!isTelaSlug(tela)) notFound();

  const wrapped = await getWrapped(
    usuario.toLowerCase(),
    await getCurrentYear(),
  );
  if (!wrapped) notFound();

  const metrics = wrapped.data.metrics;
  if (!metrics) {
    throw new Error(`O Wrapped de ${usuario} não contém métricas salvas.`);
  }

  return (
    <TelasWrapped
      metrics={metrics}
      tela={tela}
      username={wrapped.username}
      year={wrapped.year}
    />
  );
}

export default function PaginaTela({
  params,
}: PageProps<"/[usuario]/[tela]">) {
  return (
    <Suspense fallback={<p>Carregando tela...</p>}>
      <ConteudoTela params={params} />
    </Suspense>
  );
}
