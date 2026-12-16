import Link from "next/link";
import {
  getTopReactedWrappeds,
  getTopViewedWrappeds,
  REACTION_KINDS,
  type ReactionKind,
} from "@/lib/supabase";
import { Pagina } from "../pagina";
import styles from "./ranking.module.css";

const reactionEmojis: Record<ReactionKind, string> = {
  fogo: "🔥",
  palmas: "👏",
  uau: "😮",
};

export default async function PaginaRanking() {
  const [maisVistos, maisReagidos] = await Promise.all([
    getTopViewedWrappeds(),
    getTopReactedWrappeds(),
  ]);

  return (
    <Pagina>
      <header className={styles.header}>
        <p className={styles.eyebrow}>GitHub Wrapped</p>
        <h1>Ranking</h1>
      </header>

      <div className={styles.rankings}>
        <section className={styles.rankingSection}>
          <h2>Mais vistos</h2>
          {maisVistos.length > 0 ? (
            <ol className={styles.list}>
              {maisVistos.map((wrapped) => (
                <li className={styles.item} key={wrapped.id}>
                  <Link
                    className={styles.wrappedLink}
                    href={`/${wrapped.username}`}
                  >
                    <span>
                      {wrapped.username} <span>({wrapped.year})</span>
                    </span>
                    <strong>
                      {wrapped.views.toLocaleString("pt-BR")} visualizações
                    </strong>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.emptyState}>
              Ainda não há Wrapped publicados.
            </p>
          )}
        </section>

        <section className={`${styles.rankingSection} ${styles.reactionsSection}`}>
          <h2>Mais reagidos</h2>
          {maisReagidos.length > 0 ? (
            <ol className={`${styles.list} ${styles.reactionList}`}>
              {maisReagidos.map((wrapped) => (
                <li className={styles.item} key={wrapped.id}>
                  <Link
                    className={styles.wrappedLink}
                    href={`/${wrapped.username}`}
                  >
                    <span>
                      {wrapped.username} <span>({wrapped.year})</span>
                    </span>
                    <strong>
                      {wrapped.reactions.toLocaleString("pt-BR")} reações
                    </strong>
                    <span
                      aria-label="Reações por tipo"
                      className={styles.reactionBreakdown}
                    >
                      {REACTION_KINDS.map((kind) => (
                        <span
                          aria-label={`${kind}: ${wrapped.reactionCounts[kind]}`}
                          className={styles.reactionCount}
                          key={kind}
                        >
                          <span aria-hidden="true">{reactionEmojis[kind]}</span>
                          {wrapped.reactionCounts[kind].toLocaleString("pt-BR")}
                        </span>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.emptyState}>
              Ainda não há reações registradas.
            </p>
          )}
        </section>
      </div>

      <nav className={styles.navigation}>
        <Link href="/">Voltar ao início</Link>
      </nav>
    </Pagina>
  );
}
