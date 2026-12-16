import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import styles from "../compartilhar.module.css";
import { CompartilharView } from "./CompartilharView";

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

  return <CompartilharView username={wrapped.username} year={wrapped.year} />;
}

export default function PaginaCompartilhar({
  params,
}: PageProps<"/[usuario]/compartilhar">) {
  return (
    <Suspense
      fallback={
        <main className={styles.sharePage}>
          <p className={styles.shareKicker}>Carregando compartilhamento...</p>
        </main>
      }
    >
      <ConteudoCompartilhar params={params} />
    </Suspense>
  );
}
