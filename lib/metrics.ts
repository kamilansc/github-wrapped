import type { GitHubEvent, GitHubRepo, GitHubUser } from "@/lib/github";

export type LanguageMetric = {
  name: string;
  count: number;
};

export type WrappedMetrics = {
  year: number;
  commits: number;
  pushEvents: number;
  publicRepos: number;
  followers: number;
  stars: number;
  topLanguages: LanguageMetric[];
  featuredRepo: GitHubRepo | null;
  rhythm: {
    topDay: string;
    topPeriod: string;
  };
  recent30Days: {
    events: number;
    limited: boolean;
  };
};

const WEEKDAYS = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

function periodForHour(hour: number): string {
  if (hour < 6) return "madrugada";
  if (hour < 12) return "manhã";
  if (hour < 18) return "tarde";
  return "noite";
}

function mostFrequent(values: string[]): string {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return (
    [...counts.entries()].sort(
      ([nameA, countA], [nameB, countB]) =>
        countB - countA || nameA.localeCompare(nameB),
    )[0]?.[0] ?? "sem dados"
  );
}

export function calculateMetrics(
  user: GitHubUser,
  repos: GitHubRepo[],
  events: GitHubEvent[],
  year = new Date().getUTCFullYear(),
): WrappedMetrics {
  const yearEvents = events.filter((event) =>
    event.created_at.startsWith(String(year)),
  );

  let commits = 0;
  let pushEvents = 0;
  for (const event of yearEvents) {
    if (event.type === "PushEvent") {
      pushEvents += 1;
      commits += event.payload?.size ?? 0;
    }
  }

  const languageCounts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      languageCounts.set(
        repo.language,
        (languageCounts.get(repo.language) ?? 0) + 1,
      );
    }
  }

  const topLanguages = [...languageCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    )
    .slice(0, 5);

  const featuredRepo =
    [...repos].sort(
      (a, b) =>
        b.stargazers_count - a.stargazers_count ||
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    )[0] ?? null;

  const weekdays = yearEvents.map(
    (event) => WEEKDAYS[new Date(event.created_at).getUTCDay()],
  );
  const periods = yearEvents.map((event) =>
    periodForHour(new Date(event.created_at).getUTCHours()),
  );

  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - 30);
  const recent30Days = yearEvents.filter(
    (event) => new Date(event.created_at) >= cutoff,
  ).length;

  return {
    year,
    commits,
    pushEvents,
    publicRepos: user.public_repos,
    followers: user.followers,
    stars: repos.reduce((total, repo) => total + repo.stargazers_count, 0),
    topLanguages,
    featuredRepo,
    rhythm: {
      topDay: mostFrequent(weekdays),
      topPeriod: mostFrequent(periods),
    },
    recent30Days: {
      events: recent30Days,
      limited: events.length >= 300,
    },
  };
}
