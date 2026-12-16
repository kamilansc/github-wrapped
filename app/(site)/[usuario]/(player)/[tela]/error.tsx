"use client";

import styles from "../../wrapped.module.css";

type TelaErrorProps = {
  error: unknown;
  retry: () => void;
};

export default function TelaError({ retry }: TelaErrorProps) {
  return (
    <section className={styles.slide} role="alert">
      <p className={styles.coverKicker}>Não foi possível carregar esta tela</p>
      <h1 className={styles.slideTitle}>Algo deu errado</h1>
      <p className={styles.emptyState}>
        Tente novamente. Se o problema continuar, volte para a capa do Wrapped.
      </p>
      <button
        className={styles.startLink}
        onClick={retry}
        style={{ border: 0, cursor: "pointer" }}
        type="button"
      >
        Tentar de novo
      </button>
    </section>
  );
}
