import { notFound } from "next/navigation";
import {
  getReactionCounts,
  getWrapped,
  type ReactionCounts,
} from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import { isTelaSlug } from "../telas";
import { TelasWrapped } from "./TelasWrapped";

const EMPTY_REACTION_COUNTS: ReactionCounts = {
  fogo: 0,
  palmas: 0,
  uau: 0,
};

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

  const reactionCounts =
    tela === "resumo"
      ? await getReactionCounts(wrapped.id)
      : EMPTY_REACTION_COUNTS;

  return (
    <TelasWrapped
      metrics={metrics}
      reactionCounts={reactionCounts}
      tela={tela}
      wrappedId={wrapped.id}
      username={wrapped.username}
      year={wrapped.year}
    />
  );
}

export default function PaginaTela({
  params,
}: PageProps<"/[usuario]/[tela]">) {
  return <ConteudoTela params={params} />;
}
