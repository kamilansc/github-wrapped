import Link from "next/link";
import type { WrappedMetrics } from "@/lib/metrics";
import type { TelaSlug } from "../telas";
import styles from "../../wrapped.module.css";
import shareStyles from "../../compartilhar.module.css";
import { AtualizarWrapped } from "../AtualizarWrapped";
import { ReacoesWrapped } from "./ReacoesWrapped";
import type { ReactionCounts } from "@/lib/supabase";

type Props = {
  metrics: WrappedMetrics;
  reactionCounts: ReactionCounts;
  tela: TelaSlug;
  wrappedId: string;
  username: string;
  year: number;
};

type StatIconName = "commits" | "pushes" | "repos" | "followers" | "stars";

function IconeEstatistica({ nome }: { nome: StatIconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {nome === "commits" && (
        <>
          <path d="M5 6h4m6 0h4M5 18h4m6 0h4M12 8v8" />
          <circle cx="12" cy="6" r="2" />
          <circle cx="12" cy="18" r="2" />
        </>
      )}
      {nome === "pushes" && (
        <>
          <path d="M12 19V5m-6 6 6-6 6 6M5 19h14" />
        </>
      )}
      {nome === "repos" && (
        <>
          <rect height="16" rx="2.5" width="14" x="5" y="4" />
          <path d="M9 8h6M9 12h6M9 16h3" />
        </>
      )}
      {nome === "followers" && (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19c.5-3 2.3-4.5 5.5-4.5s5 1.5 5.5 4.5M16 5.5a3 3 0 0 1 0 5.8m1 3.2c2.2.5 3.4 2 3.7 4.5" />
        </>
      )}
      {nome === "stars" && (
        <path
          d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"
          fill="currentColor"
          stroke="none"
        />
      )}
    </svg>
  );
}

function Numero({
  rotulo,
  valor,
  icone,
}: {
  rotulo: string;
  valor: number;
  icone: StatIconName;
}) {
  return (
    <div className={styles.statCard}>
      <span className={styles.statIcon}>
        <IconeEstatistica nome={icone} />
      </span>
      <span>
        <strong className={styles.statValue}>
          {valor.toLocaleString("pt-BR")}
        </strong>
        <span className={styles.statLabel}>{rotulo}</span>
      </span>
    </div>
  );
}

function TelaNumeros({ metrics }: { metrics: WrappedMetrics }) {
  return (
    <section className={`${styles.slide} ${styles.slideNumbers}`}>
      <p className={styles.eyebrow}>Seu ano em números</p>
      <h1 className={styles.slideTitle}>Você construiu bastante.</h1>
      <div className={styles.statGrid}>
        <Numero
          icone="commits"
          rotulo="commits estimados"
          valor={metrics.commits}
        />
        <Numero icone="pushes" rotulo="pushes" valor={metrics.pushEvents} />
        <Numero
          icone="repos"
          rotulo="repositórios públicos"
          valor={metrics.publicRepos}
        />
        <Numero
          icone="followers"
          rotulo="seguidores"
          valor={metrics.followers}
        />
        <Numero
          icone="stars"
          rotulo="estrelas recebidas"
          valor={metrics.stars}
        />
      </div>
    </section>
  );
}

const LANGUAGE_MARKS: Record<string, string> = {
  c: "C",
  "c++": "C++",
  css: "CSS",
  go: "GO",
  html: "HTML",
  java: "JV",
  javascript: "JS",
  kotlin: "KT",
  php: "PHP",
  python: "PY",
  ruby: "RB",
  rust: "RS",
  shell: "SH",
  swift: "SW",
  typescript: "TS",
};

function marcaLinguagem(name: string) {
  return LANGUAGE_MARKS[name.toLowerCase()] ?? name.slice(0, 2).toUpperCase();
}

function TelaLinguagens({ metrics }: { metrics: WrappedMetrics }) {
  const maiorContagem = Math.max(
    1,
    ...metrics.topLanguages.map((language) => language.count),
  );

  return (
    <section className={`${styles.slide} ${styles.slideLanguages}`}>
      <p className={styles.eyebrow}>Seu jeito de programar</p>
      <h1 className={styles.slideTitle}>Linguagens favoritas</h1>
      {metrics.topLanguages.length > 0 ? (
        <ol className={styles.languageList}>
          {metrics.topLanguages.map((language) => (
            <li className={styles.languageItem} key={language.name}>
              <span aria-hidden="true" className={styles.languageGlyph}>
                {marcaLinguagem(language.name)}
              </span>
              <div className={styles.languageContent}>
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
    <section className={`${styles.slide} ${styles.slideFeature}`}>
      <p className={styles.eyebrow}>O projeto que brilhou</p>
      <h1 className={styles.slideTitle}>Repositório destaque</h1>
      {repo ? (
        <article className={styles.featuredCard}>
          <p className={styles.repoOwner}>{repo.full_name}</p>
          <h2 className={styles.repoName}>{repo.name}</h2>
          <p className={styles.repoDescription}>
            {repo.description ??
              "Um projeto sem descrição — o código fala por si."}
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
  const weekdays = [
    { name: "domingo", initial: "D" },
    { name: "segunda-feira", initial: "S" },
    { name: "terça-feira", initial: "T" },
    { name: "quarta-feira", initial: "Q" },
    { name: "quinta-feira", initial: "Q" },
    { name: "sexta-feira", initial: "S" },
    { name: "sábado", initial: "S" },
  ];

  return (
    <section className={`${styles.slide} ${styles.slideRhythm}`}>
      <p className={styles.eyebrow}>Seu ritmo de criação</p>
      <h1 className={styles.slideTitle}>Quando você entra no flow?</h1>
      <div className={`${styles.rhythmCard} ${styles.rhythmPrimary}`}>
        <span className={styles.rhythmLabel}>Dia mais ativo</span>
        <strong className={styles.rhythmValue}>{metrics.rhythm.topDay}</strong>
      </div>
      <div
        aria-label={`Dias da semana, com destaque para ${metrics.rhythm.topDay}`}
        className={styles.weekTimeline}
        role="img"
      >
        {weekdays.map((day) => (
          <span
            className={[
              styles.dayNode,
              day.name === metrics.rhythm.topDay ? styles.dayNodeActive : "",
            ]
              .filter(Boolean)
              .join(" ")}
            key={day.name}
          >
            <span aria-hidden="true" className={styles.dayDot} />
            <span aria-hidden="true">{day.initial}</span>
          </span>
        ))}
      </div>
      <div className={`${styles.rhythmCard} ${styles.rhythmSecondary}`}>
        <span className={styles.rhythmLabel}>Período favorito</span>
        <strong className={styles.rhythmValue}>
          {metrics.rhythm.topPeriod}
        </strong>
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
  reactionCounts,
  username,
  year,
  wrappedId,
}: {
  metrics: WrappedMetrics;
  reactionCounts: ReactionCounts;
  wrappedId: string;
  username: string;
  year: number;
}) {
  const activeDay = metrics.rhythm?.topDay || "sem dados";
  const favoritePeriod = metrics.rhythm?.topPeriod || "sem dados";
  const followers =
    typeof metrics.followers === "number" &&
    Number.isFinite(metrics.followers)
      ? metrics.followers.toLocaleString("pt-BR")
      : "sem dados";
  const stars =
    typeof metrics.stars === "number" && Number.isFinite(metrics.stars)
      ? metrics.stars.toLocaleString("pt-BR")
      : "sem dados";
  const recent30Days =
    typeof metrics.recent30Days?.events === "number" &&
    Number.isFinite(metrics.recent30Days.events)
      ? `${metrics.recent30Days.events.toLocaleString("pt-BR")} eventos`
      : "sem dados";
  const mainLanguage = metrics.topLanguages?.[0]?.name || "sem dados";

  return (
    <section className={`${styles.slide} ${styles.slideSummary}`}>
      <p className={styles.eyebrow}>Sua história em uma frase</p>
      <h1 className={styles.slideTitle}>
        @{username}, este foi seu {year}.
      </h1>
      <div className={styles.summaryCard}>
        <div className={styles.summaryHeading}>
          <span aria-hidden="true" className={styles.summaryIcon}>
            {"{ }"}
          </span>
          <span>wrapped.json</span>
        </div>
        <div className={styles.summaryFacts}>
          <p className={styles.summaryFact}>
            <span>dia_mais_ativo</span>
            <strong>{activeDay}</strong>
          </p>
          <p className={styles.summaryFact}>
            <span>periodo_favorito</span>
            <strong>{favoritePeriod}</strong>
          </p>
          <p className={styles.summaryFact}>
            <span>seguidores</span>
            <strong>{followers}</strong>
          </p>
          <p className={styles.summaryFact}>
            <span>estrelas</span>
            <strong>{stars}</strong>
          </p>
          <p className={styles.summaryFact}>
            <span>linguagem_principal</span>
            <strong>{mainLanguage}</strong>
          </p>
          <p className={styles.summaryFact}>
            <span>atividade_30d</span>
            <strong>{recent30Days}</strong>
          </p>
          <p className={`${styles.summaryFact} ${styles.summaryFactWide}`}>
            <span>top_repository</span>
            <strong>
              {metrics.featuredRepo?.name ?? "nenhum repositório público"}
            </strong>
          </p>
        </div>
        <ReacoesWrapped counts={reactionCounts} wrappedId={wrappedId} />
        <Link
          className={shareStyles.sharePrimary}
          href={`/${encodeURIComponent(username)}/compartilhar`}
        >
          Compartilhar
        </Link>
      </div>
      <AtualizarWrapped username={username} />
    </section>
  );
}

export function TelasWrapped({
  metrics,
  reactionCounts,
  tela,
  wrappedId,
  username,
  year,
}: Props) {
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
        <TelaResumo
          metrics={metrics}
          reactionCounts={reactionCounts}
          wrappedId={wrappedId}
          username={username}
          year={year}
        />
      );
  }
}
