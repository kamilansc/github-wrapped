import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import styles from "../compartilhar.module.css";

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
    <main className={styles.sharePage}>
      <section className={styles.shareCard}>
        <p className={styles.shareKicker}>GITHUB / WRAPPED</p>
        <span aria-hidden="true" className={styles.shareDecor}>
          {"{ }"}
        </span>
        <h1 className={styles.shareTitle}>
          Compartilhe a história de <span>@{wrapped.username}</span>
        </h1>
        <p className={styles.shareCopy}>
          Uma retrospectiva anual feita com os projetos e a atividade pública
          deste perfil.
        </p>
        <div className={styles.sharePreview}>
          <strong>@{wrapped.username}</strong>
          <span>GITHUB WRAPPED / {wrapped.year}</span>
        </div>
        <nav aria-label="Ações do Wrapped" className={styles.shareActions}>
          <Link className={styles.sharePrimary} href={`/${usuario}/resumo`}>
            Ver resumo
          </Link>
          <Link className={styles.shareSecondary} href={`/${usuario}`}>
            Voltar à capa
          </Link>
        </nav>
      </section>
    </main>
  );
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
