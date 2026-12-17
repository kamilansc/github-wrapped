import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import { GerarWrappedForm } from "@/app/GerarWrappedForm";
import {
  getSupabaseServerClient,
  getTopViewedWrappeds,
  type WrappedRow,
} from "@/lib/supabase";
import { Pagina } from "./pagina";
import styles from "./pagina.module.css";

type RecentWrapped = Pick<WrappedRow, "id" | "username" | "year">;

async function DestaqueRanking() {
  const wrapped = await getTopViewedWrappeds();
  const top3 = wrapped.slice(0, 3);

  return (
    <section className={`${styles.collection} ${styles.rankingSpotlight}`}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.sectionMeta}>Destaques da comunidade</p>
          <h2 className={styles.sectionTitle}>Ranking Geral</h2>
        </div>
      </div>

      <p className={styles.spotlightCopy}>
        Explore os perfis mais visitados e as retrospectivas com mais reações.
      </p>

      {top3.length > 0 ? (
        <ol className={styles.spotlightList}>
          {top3.map((item, index) => (
            <li className={styles.spotlightItem} key={item.id}>
              <Link
                className={styles.spotlightLeader}
                href={`/${item.username}`}
              >
                <span className={styles.spotlightRank}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.wrappedIdentity}>
                  <strong>@{item.username}</strong>
                  <span>WRAPPED / {item.year}</span>
                </span>
                <span className={styles.wrappedMetric}>
                  {item.views.toLocaleString("pt-BR")} views
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.emptyState}>Ainda não há Wrapped publicados.</p>
      )}

      <Link className={styles.spotlightCta} href="/ranking">
        Explorar Ranking completo →
      </Link>
    </section>
  );
}

async function WrappedRecentes() {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking-recent");

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("id, username, year")
    .order("updated_at", { ascending: false })
    .limit(5);

  if (error) throw error;

  const wrapped = data as RecentWrapped[];

  return (
    <section className={styles.collection}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.sectionMeta}>Últimas retrospectivas</p>
          <h2 className={styles.sectionTitle}>Wrapped recentes</h2>
        </div>
      </div>
      {wrapped.length > 0 ? (
        <ol className={styles.wrappedList}>
          {wrapped.map((item) => (
            <li key={item.id}>
              <Link className={styles.wrappedItem} href={`/${item.username}`}>
                <span className={styles.wrappedIdentity}>
                  <strong>@{item.username}</strong>
                  <span>WRAPPED / {item.year}</span>
                </span>
                <span aria-hidden="true" className={styles.wrappedMetric}>
                  RECENTE
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.emptyState}>Ainda não há Wrapped publicados.</p>
      )}
    </section>
  );
}

function ListaSkeleton({ titulo }: { titulo: string }) {
  return (
    <section
      aria-busy="true"
      aria-label={`Carregando: ${titulo}`}
      className={styles.collection}
    >
      <h2 className={styles.sectionTitle}>{titulo}</h2>
      <ul aria-hidden="true" className={styles.skeletonList}>
        {Array.from({ length: 3 }, (_, index) => (
          <li
            className={styles.skeletonRow}
            key={index}
            style={{
              width: `${92 - index * 8}%`,
            }}
          />
        ))}
      </ul>
    </section>
  );
}

export default function PaginaInicial() {
  return (
    <Pagina>
      <div className={styles.homeLayout}>
        <header className={styles.hero}>
          <div className={styles.heroTop}>
            <p className={styles.heroEyebrow}>RETROSPECTIVA DO GITHUB</p>
            <Link className={styles.heroNavLink} href="/ranking">
              <svg
                aria-hidden="true"
                className={styles.heroNavIcon}
                fill="none"
                height="15"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width="15"
              >
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              Ranking
            </Link>
          </div>
          <h1 className={styles.heroTitle}>
            GitHub <span>Wrapped</span>
          </h1>
          <p className={styles.heroCopy}>
            Um ano de commits, projetos e ideias. Sua história de código,
            contada em uma retrospectiva feita para você.
          </p>
          {/* Rascunho: badges discretas mostrando o que entra na retrospectiva */}
          <ul aria-label="Conteúdo da retrospectiva" className={styles.heroBadges}>
            <li>Números do ano</li>
            <li>Linguagens</li>
            <li>Repositório destaque</li>
            <li>Ritmo de código</li>
          </ul>
        </header>

        <section className={styles.generator}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionMeta}>Comece por aqui</p>
              <h2 className={styles.sectionTitle}>Gere seu Wrapped</h2>
            </div>
          </div>
          <GerarWrappedForm />
        </section>

        <div className={styles.collections}>
          <Suspense fallback={<ListaSkeleton titulo="Wrapped recentes" />}>
            <WrappedRecentes />
          </Suspense>
          <Suspense fallback={<ListaSkeleton titulo="Ranking Geral" />}>
            <DestaqueRanking />
          </Suspense>
        </div>
      </div>
    </Pagina>
  );
}
