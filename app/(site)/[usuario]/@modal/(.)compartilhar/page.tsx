import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import styles from "../../compartilhar.module.css";
import { CompartilharView } from "../../compartilhar/CompartilharView";

async function ConteudoModalCompartilhar({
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
    <CompartilharView
      isModal
      username={wrapped.username}
      year={wrapped.year}
    />
  );
}

export default function PaginaModalCompartilhar({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className={styles.modalLayer}>
          <p className={styles.shareCopy}>Carregando compartilhamento...</p>
        </div>
      }
    >
      <ConteudoModalCompartilhar params={params} />
    </Suspense>
  );
}
