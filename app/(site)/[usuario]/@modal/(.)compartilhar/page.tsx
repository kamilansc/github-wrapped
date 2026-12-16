import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";
import styles from "../../compartilhar.module.css";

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
    <div className={styles.modalLayer}>
      <Link
        aria-label="Fechar compartilhamento"
        className={styles.modalBackdrop}
        href={`/${usuario}`}
        scroll={false}
      />
      <section
        aria-labelledby="share-dialog-title"
        aria-modal="true"
        className={styles.modalCard}
        role="dialog"
      >
        <Link
          aria-label="Fechar compartilhamento"
          className={styles.modalClose}
          href={`/${usuario}`}
          scroll={false}
        >
          ×
        </Link>
        <p className={styles.shareKicker}>GITHUB / WRAPPED</p>
        <span aria-hidden="true" className={styles.shareDecor}>
          {"{ }"}
        </span>
        <h2 className={styles.shareTitle} id="share-dialog-title">
          Sua história merece ser compartilhada.
        </h2>
        <p className={styles.shareCopy}>
          Uma retrospectiva de <strong>@{wrapped.username}</strong>, feita com
          seus dados reais do GitHub.
        </p>
        <div className={styles.sharePreview}>
          <strong>@{wrapped.username}</strong>
          <span>GITHUB WRAPPED / {wrapped.year}</span>
        </div>
        <div className={styles.shareActions}>
          <Link className={styles.sharePrimary} href={`/${usuario}/resumo`}>
            Ver resumo
          </Link>
          <Link className={styles.shareSecondary} href={`/${usuario}`}>
            Voltar à capa
          </Link>
        </div>
      </section>
    </div>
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
