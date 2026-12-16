import type { WrappedMetrics } from "@/lib/metrics";
import styles from "../../wrapped.module.css";

const TELA_SLUGS = [
  "numeros",
  "linguagens",
  "destaque",
  "ritmo",
  "resumo",
] as const;

export type TelaSlug = (typeof TELA_SLUGS)[number];

export function isTelaSlug(value: string): value is TelaSlug {
  return TELA_SLUGS.some((tela) => tela === value);
}

type Props = {
  metrics: WrappedMetrics;
  tela: TelaSlug;
  username: string;
  year: number;
};

function Numero({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className={styles.statCard}>
      <strong className={styles.statValue}>{valor.toLocaleString("pt-BR")}</strong>
      <span className={styles.statLabel}>{rotulo}</span>
    </div>
  );
}

function TelaNumeros({ metrics }: { metrics: WrappedMetrics }) {
  return (
    <section className={styles.slide}>
      <p className={styles.eyebrow}>Seu ano em números</p>
      <h1 className={styles.slideTitle}>Você construiu bastante.</h1>
      <div className={styles.statGrid}>
        <Numero rotulo="commits estimados" valor={metrics.commits} />
        <Numero rotulo="pushes" valor={metrics.pushEvents} />
        <Numero rotulo="repositórios públicos" valor={metrics.publicRepos} />
        <Numero rotulo="seguidores" valor={metrics.followers} />
        <Numero rotulo="estrelas recebidas" valor={metrics.stars} />
      </div>
    </section>
  );
}

function TelaLinguagens({ metrics }: { metrics: WrappedMetrics }) {
  const maiorContagem = Math.max(
    1,
    ...metrics.topLanguages.map((language) => language.count),
  );

  return (
    <section className={styles.slide}>
      <p className={styles.eyebrow}>Seu jeito de programar</p>
      <h1 className={styles.slideTitle}>Linguagens favoritas</h1>
      {metrics.topLanguages.length > 0 ? (
        <ol className={styles.languageList}>
          {metrics.topLanguages.map((language) => (
            <li className={styles.languageItem} key={language.name}>
              <div className={styles.languageHeading}>
                <span>{language.name}</span>
                <span>{language.count} repos</span>
              </div>
              <div className={styles.languageTrack}>
                <span
                  className={styles.languageBar}
                  style={{
                    width: `${(language.count / maiorContagem) * 100}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.emptyState}>
          Ainda não há linguagens registradas nos seus repositórios públicos.
        </p>
      )}
    </section>
  );
}

function TelaDestaque({ metrics }: { metrics: WrappedMetrics }) {
  const repo = metrics.featuredRepo;

  return (
    <section className={styles.slide}>
      <p className={styles.eyebrow}>O projeto que brilhou</p>
      <h1 className={styles.slideTitle}>Repositório destaque</h1>
      {repo ? (
        <article className={styles.featuredCard}>
          <p className={styles.repoOwner}>{repo.full_name}</p>
          <h2 className={styles.repoName}>{repo.name}</h2>
          <p className={styles.repoDescription}>
            {repo.description ?? "Um projeto sem descrição — o código fala por si."}
          </p>
          <div className={styles.repoStats}>
            <span>★ {repo.stargazers_count.toLocaleString("pt-BR")}</span>
            <span>⑂ {repo.forks_count.toLocaleString("pt-BR")}</span>
            {repo.language && <span>{repo.language}</span>}
          </div>
          <a
            className={styles.repoLink}
            href={repo.html_url}
            rel="noreferrer"
            target="_blank"
          >
            Ver repositório
          </a>
        </article>
      ) : (
        <p className={styles.emptyState}>
          Não encontramos repositórios públicos para destacar.
        </p>
      )}
    </section>
  );
}

function TelaRitmo({ metrics }: { metrics: WrappedMetrics }) {
  return (
    <section className={styles.slide}>
      <p className={styles.eyebrow}>Seu ritmo de criação</p>
      <h1 className={styles.slideTitle}>Quando você entra no flow?</h1>
      <div className={styles.rhythmCard}>
        <span className={styles.rhythmLabel}>Dia mais ativo</span>
        <strong className={styles.rhythmValue}>{metrics.rhythm.topDay}</strong>
      </div>
      <div className={styles.rhythmCard}>
        <span className={styles.rhythmLabel}>Período favorito</span>
        <strong className={styles.rhythmValue}>{metrics.rhythm.topPeriod}</strong>
      </div>
      <p className={styles.rhythmNote}>
        {metrics.recent30Days.events} eventos nos últimos 30 dias
        {metrics.recent30Days.limited
          ? " (a API limitou a análise às últimas 300 atividades)"
          : ""}
      </p>
    </section>
  );
}

function TelaResumo({
  metrics,
  username,
  year,
}: {
  metrics: WrappedMetrics;
  username: string;
  year: number;
}) {
  return (
    <section className={styles.slide}>
      <p className={styles.eyebrow}>Sua história em uma frase</p>
      <h1 className={styles.slideTitle}>
        {username}, este foi seu {year}.
      </h1>
      <div className={styles.summaryCard}>
        <p>
          <strong>{metrics.commits.toLocaleString("pt-BR")}</strong> commits
          estimados
        </p>
        <p>
          Linguagem principal:{" "}
          <strong>{metrics.topLanguages[0]?.name ?? "sem dados"}</strong>
        </p>
        <p>
          Projeto destaque:{" "}
          <strong>
            {metrics.featuredRepo?.name ?? "nenhum repositório público"}
          </strong>
        </p>
        <p className={styles.reactionsPlaceholder}>Reações: em breve</p>
      </div>
    </section>
  );
}

export function TelasWrapped({ metrics, tela, username, year }: Props) {
  switch (tela) {
    case "numeros":
      return <TelaNumeros metrics={metrics} />;
    case "linguagens":
      return <TelaLinguagens metrics={metrics} />;
    case "destaque":
      return <TelaDestaque metrics={metrics} />;
    case "ritmo":
      return <TelaRitmo metrics={metrics} />;
    case "resumo":
      return (
        <TelaResumo metrics={metrics} username={username} year={year} />
      );
  }
}
