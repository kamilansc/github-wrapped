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

async function WrappedMaisVistos() {
  const wrapped = await getTopViewedWrappeds();

  return (
    <section className={styles.collection}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.sectionMeta}>A comunidade está vendo</p>
          <h2 className={styles.sectionTitle}>Wrapped mais vistos</h2>
        </div>
      </div>
      {wrapped.length > 0 ? (
        <ol className={styles.wrappedList}>
          {wrapped.map((item) => (
            <li className={styles.wrappedItem} key={item.id}>
              <span className={styles.wrappedIdentity}>
                <strong>{item.username}</strong>
                <span>WRAPPED / {item.year}</span>
              </span>
              <span className={styles.wrappedMetric}>
                {item.views.toLocaleString("pt-BR")} views
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.emptyState}>Ainda não há Wrapped publicados.</p>
      )}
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
          <p className={styles.sectionMeta}>Novos projetos</p>
          <h2 className={styles.sectionTitle}>Wrapped recentes</h2>
        </div>
      </div>
      {wrapped.length > 0 ? (
        <ol className={styles.wrappedList}>
          {wrapped.map((item) => (
            <li className={styles.wrappedItem} key={item.id}>
              <span className={styles.wrappedIdentity}>
                <strong>{item.username}</strong>
                <span>WRAPPED / {item.year}</span>
              </span>
              <span aria-hidden="true" className={styles.wrappedMetric}>
                RECENT
              </span>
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
          <p className={styles.heroEyebrow}>RETROSPECTIVA DO GITHUB</p>
          <h1 className={styles.heroTitle}>
            GitHub <span>Wrapped</span>
          </h1>
          <p className={styles.heroCopy}>
            Um ano de commits, projetos e ideias. Sua história de código,
            contada em uma retrospectiva feita para você.
          </p>
        </header>

        <section className={styles.generator}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionMeta}>Comece por aqui</p>
              <h2 className={styles.sectionTitle}>Gere seu Wrapped</h2>
            </div>
          </div>
          <GerarWrappedForm />

          <nav aria-label="Navegação" className={styles.navigation}>
            <Link href="/ranking">Ranking</Link>
          </nav>
        </section>

        <div className={styles.collections}>
          <Suspense fallback={<ListaSkeleton titulo="Wrapped mais vistos" />}>
            <WrappedMaisVistos />
          </Suspense>
          <Suspense fallback={<ListaSkeleton titulo="Wrapped recentes" />}>
            <WrappedRecentes />
          </Suspense>
        </div>
      </div>
    </Pagina>
  );
}
