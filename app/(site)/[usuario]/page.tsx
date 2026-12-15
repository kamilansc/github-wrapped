import { Suspense } from "react";
import { getEvents, getRepos, getUser } from "@/lib/github";
import { calculateMetrics } from "@/lib/metrics";
import { upsertWrapped } from "@/lib/supabase";
import { getCurrentYear } from "@/lib/year";

async function ConteudoCapa({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const year = await getCurrentYear();
  const [user, repos, events] = await Promise.all([
    getUser(usuario),
    getRepos(usuario),
    getEvents(usuario),
  ]);
  const metrics = calculateMetrics(user, repos, events, year);
  await upsertWrapped(usuario, year, metrics);

  return (
    <>
      <h1>Métricas provisórias — {user.name ?? user.login}</h1>
      <p>Ano: {metrics.year}</p>
      <p>Commits estimados: {metrics.commits}</p>
      <p>Pushes: {metrics.pushEvents}</p>
      <p>Repositórios públicos: {metrics.publicRepos}</p>
      <p>Seguidores: {metrics.followers}</p>
      <p>Estrelas totais: {metrics.stars}</p>
      <p>
        Top linguagens:{" "}
        {metrics.topLanguages
          .map((language) => `${language.name} (${language.count})`)
          .join(", ") || "sem dados"}
      </p>
      <p>
        Destaque: {metrics.featuredRepo?.full_name ?? "sem repositórios"}
      </p>
      <p>
        Ritmo: {metrics.rhythm.topDay}, preferencialmente à{" "}
        {metrics.rhythm.topPeriod}
      </p>
      <p>
        Eventos nos últimos 30 dias: {metrics.recent30Days.events}
        {metrics.recent30Days.limited
          ? " (lista limitada às últimas 300 entradas)"
          : ""}
      </p>
    </>
  );
}

export default function PaginaUsuario({
  params,
}: PageProps<"/[usuario]">) {
  return (
    <main style={{ padding: "2rem" }}>
      <Suspense fallback={<p>Carregando capa...</p>}>
        <ConteudoCapa params={params} />
      </Suspense>
    </main>
  );
}
