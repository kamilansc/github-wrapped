"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "../compartilhar.module.css";

export function CompartilharView({
  isModal = false,
  username,
  year,
}: {
  isModal?: boolean;
  username: string;
  year: number;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const publicPath = `/${encodeURIComponent(username)}`;

  async function copiarLinkPublico() {
    const publicUrl = new URL(publicPath, window.location.origin).toString();

    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopyStatus("Link público copiado!");
    } catch {
      setCopyStatus("Não foi possível copiar o link público.");
    }
  }

  const content = (
    <>
      <p className={styles.shareKicker}>GITHUB / WRAPPED</p>
      <span aria-hidden="true" className={styles.shareDecor}>
        {"{ }"}
      </span>
      <h1 className={styles.shareTitle} id="share-dialog-title">
        Compartilhe a história de <span>@{username}</span>
      </h1>
      <p className={styles.shareCopy}>
        Uma retrospectiva anual feita com os projetos e a atividade pública
        deste perfil.
      </p>
      <div className={styles.sharePreview}>
        <strong>@{username}</strong>
        <span>GITHUB WRAPPED / {year}</span>
        <span>{publicPath}</span>
      </div>
      <nav aria-label="Ações do Wrapped" className={styles.shareActions}>
        <button
          className={`${styles.sharePrimary} ${styles.copyButton}`}
          onClick={copiarLinkPublico}
          type="button"
        >
          Copiar link público
        </button>
        <Link
          className={styles.shareSecondary}
          href={`/${encodeURIComponent(username)}/resumo`}
        >
          Ver resumo
        </Link>
        <Link
          className={styles.shareSecondary}
          href={publicPath}
          scroll={isModal ? false : undefined}
        >
          Voltar à capa
        </Link>
      </nav>
      {copyStatus && (
        <p aria-live="polite" className={styles.shareCopy} role="status">
          {copyStatus}
        </p>
      )}
    </>
  );

  if (isModal) {
    return (
      <div className={styles.modalLayer}>
        <Link
          aria-label="Fechar compartilhamento"
          className={styles.modalBackdrop}
          href={publicPath}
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
            href={publicPath}
            scroll={false}
          >
            ×
          </Link>
          {content}
        </section>
      </div>
    );
  }

  return (
    <main className={styles.sharePage}>
      <section aria-labelledby="share-dialog-title" className={styles.shareCard}>
        {content}
      </section>
    </main>
  );
}
