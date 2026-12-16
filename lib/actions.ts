"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getEvents, getRepos, getUser } from "@/lib/github";
import { calculateMetrics } from "@/lib/metrics";
import { getRandomPalette } from "@/lib/palettes";
import { getWrapped, upsertWrapped } from "@/lib/supabase";

export type GenerateWrappedState = {
  message: string;
};

function normalizeUsername(rawUsername: FormDataEntryValue | null): string {
  return typeof rawUsername === "string" ? rawUsername.trim() : "";
}

function isValidGitHubUsername(username: string): boolean {
  if (username.length < 1 || username.length > 39) return false;
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(username)) {
    return false;
  }
  return !username.includes("--");
}

export async function gerarWrapped(
  _previousState: GenerateWrappedState,
  formData: FormData,
): Promise<GenerateWrappedState> {
  const rawUsername = normalizeUsername(formData.get("username"));
  const username = rawUsername.toLowerCase();

  if (!isValidGitHubUsername(rawUsername)) {
    return {
      message:
        "Digite um nome de usuário válido do GitHub, sem espaços ou caracteres especiais.",
    };
  }

  const year = new Date().getUTCFullYear();

  try {
    const [user, repos, events, existingWrapped] = await Promise.all([
      getUser(username),
      getRepos(username),
      getEvents(username),
      getWrapped(username, year),
    ]);
    const metrics = calculateMetrics(user, repos, events, year);
    const palette = existingWrapped?.data.palette ?? getRandomPalette();

    await upsertWrapped(username, year, metrics, user.avatar_url, palette);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      typeof error.digest === "string" &&
      error.digest.startsWith("NEXT_NOT_FOUND")
    ) {
      return { message: "Usuário do GitHub não encontrado." };
    }

    return {
      message:
        "Não foi possível gerar o Wrapped. Verifique o usuário e tente novamente.",
    };
  }

  updateTag(`wrapped-${username}`);
  updateTag("ranking-views");
  updateTag("ranking-recent");
  redirect(`/${username}`);
}

export async function atualizarWrapped(
  _previousState: GenerateWrappedState,
  formData: FormData,
): Promise<GenerateWrappedState> {
  const rawUsername = normalizeUsername(formData.get("username"));
  const username = rawUsername.toLowerCase();

  if (!isValidGitHubUsername(rawUsername)) {
    return { message: "Não foi possível identificar um usuário válido." };
  }

  const year = new Date().getUTCFullYear();

  try {
    updateTag(`github-${username}`);

    const [user, repos, events, existingWrapped] = await Promise.all([
      getUser(username),
      getRepos(username),
      getEvents(username),
      getWrapped(username, year),
    ]);

    if (!existingWrapped) {
      return { message: "Não encontramos um Wrapped existente para atualizar." };
    }

    const metrics = calculateMetrics(user, repos, events, year);
    await upsertWrapped(
      username,
      year,
      metrics,
      user.avatar_url,
      existingWrapped.data.palette,
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      typeof error.digest === "string" &&
      error.digest.startsWith("NEXT_NOT_FOUND")
    ) {
      return { message: "Usuário do GitHub não encontrado." };
    }

    return {
      message:
        "Não foi possível atualizar o Wrapped. Tente novamente mais tarde.",
    };
  }

  updateTag(`wrapped-${username}`);
  updateTag("ranking-views");
  updateTag("ranking-recent");
  redirect(`/${username}/numeros`);
}
