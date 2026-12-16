import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import { GerarWrappedForm } from "@/app/GerarWrappedForm";
import { getSupabaseServerClient, type WrappedRow } from "@/lib/supabase";
import { Pagina } from "./pagina";

type ViewedWrapped = Pick<WrappedRow, "id" | "username" | "year" | "views">;
type RecentWrapped = Pick<WrappedRow, "id" | "username" | "year">;

async function WrappedMaisVistos() {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking-views");

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("id, username, year, views")
    .order("views", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(5);

  if (error) throw error;

  const wrapped = data as ViewedWrapped[];

  return (
    <section>
      <h2>Wrapped mais vistos</h2>
      {wrapped.length > 0 ? (
        <ol>
          {wrapped.map((item) => (
            <li key={item.id}>
              {item.username} ({item.year}) —{" "}
              {item.views.toLocaleString("pt-BR")} visualizações
            </li>
          ))}
        </ol>
      ) : (
        <p>Ainda não há Wrapped publicados.</p>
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
    <section>
      <h2>Wrapped recentes</h2>
      {wrapped.length > 0 ? (
        <ol>
          {wrapped.map((item) => (
            <li key={item.id}>
              {item.username} ({item.year})
            </li>
          ))}
        </ol>
      ) : (
        <p>Ainda não há Wrapped publicados.</p>
      )}
    </section>
  );
}

function ListaSkeleton({ titulo }: { titulo: string }) {
  return (
    <section aria-busy="true" aria-label={`Carregando: ${titulo}`}>
      <h2>{titulo}</h2>
      <ul aria-hidden="true" style={{ display: "grid", gap: "0.75rem" }}>
        {Array.from({ length: 3 }, (_, index) => (
          <li
            key={index}
            style={{
              width: `${82 - index * 12}%`,
              height: "1.25rem",
              borderRadius: "0.25rem",
              background:
                "color-mix(in srgb, var(--fg) 18%, transparent)",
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
      <h1>GitHub Wrapped</h1>
      <GerarWrappedForm />
      <nav style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        <Link href="/ranking">Ranking</Link>
        <Link href="/torvalds">Capa (/torvalds)</Link>
        <Link href="/torvalds/numeros">Tela (/torvalds/numeros)</Link>
        <Link href="/torvalds/compartilhar">Compartilhar (/torvalds/compartilhar)</Link>
      </nav>
      <Suspense fallback={<ListaSkeleton titulo="Wrapped mais vistos" />}>
        <WrappedMaisVistos />
      </Suspense>
      <Suspense fallback={<ListaSkeleton titulo="Wrapped recentes" />}>
        <WrappedRecentes />
      </Suspense>
    </Pagina>
  );
}
