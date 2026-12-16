import Link from "next/link";
import styles from "./wrapped.module.css";

export default function UsuarioNotFound() {
  return (
    <main className={styles.coverPage}>
      <section className={styles.coverCard}>
        <p className={styles.coverKicker}>Erro 404</p>
        <h1 className={styles.coverName}>Wrapped não encontrado</h1>
        <p className={styles.emptyState}>
          Não encontramos uma retrospectiva para este usuário. Ela pode ainda
          não ter sido gerada.
        </p>
        <Link className={styles.startLink} href="/">
          Voltar para o início
        </Link>
      </section>
    </main>
  );
}
