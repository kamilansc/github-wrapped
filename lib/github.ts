import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

const GITHUB_API = "https://api.github.com";

export type GitHubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  followers: number;
  public_repos: number;
  bio: string | null;
};

export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  html_url: string;
};

export type GitHubEvent = {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: {
    size?: number;
  };
};

export class GitHubApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

async function githubFetch<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN não está configurado no servidor.");
  }

  const response = await fetch(`${GITHUB_API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (response.status === 404) {
    notFound();
  }

  if (response.status === 403 || response.status === 429) {
    throw new GitHubApiError(
      "O limite ou acesso da API do GitHub impediu a busca.",
      response.status,
    );
  }

  if (!response.ok) {
    throw new GitHubApiError(
      `Erro ${response.status} ao buscar dados no GitHub.`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

export async function getUser(username: string): Promise<GitHubUser> {
  "use cache";
  cacheLife("hours");
  cacheTag("github-" + username);

  return githubFetch<GitHubUser>(`/users/${encodeURIComponent(username)}`);
}

export async function getRepos(username: string): Promise<GitHubRepo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("github-" + username);

  return githubFetch<GitHubRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&direction=desc`,
  );
}

export async function getEvents(username: string): Promise<GitHubEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("github-" + username);

  const events: GitHubEvent[] = [];

  for (let page = 1; page <= 3 && events.length < 300; page += 1) {
    const batch = await githubFetch<GitHubEvent[]>(
      `/users/${encodeURIComponent(username)}/events/public?per_page=100&page=${page}`,
    );
    events.push(...batch);
    if (batch.length < 100) break;
  }

  return events.slice(0, 300);
}
