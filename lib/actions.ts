"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getEvents, getRepos, getUser } from "@/lib/github";
import { calculateMetrics } from "@/lib/metrics";
import { getRandomPalette } from "@/lib/palettes";
import {
  getSupabaseServerClient,
  getWrapped,
  isReactionKind,
  upsertWrapped,
} from "@/lib/supabase";

export type GenerateWrappedState = {
  message: string;
};

export type ReactionActionState = {
  status: "idle" | "success" | "error";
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

export async function registrarReacao(
  _previousState: ReactionActionState,
  formData: FormData,
): Promise<ReactionActionState> {
  const wrappedId = formData.get("wrappedId");
  const kind = formData.get("kind");

  if (
    typeof wrappedId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      wrappedId,
    )
  ) {
    return { status: "error", message: "Wrapped inválido." };
  }

  if (!isReactionKind(kind)) {
    return { status: "error", message: "Tipo de reação inválido." };
  }

  try {
    const { error } = await getSupabaseServerClient()
      .from("reactions")
      .insert({ wrapped_id: wrappedId, kind });

    if (error) {
      console.error("Erro ao registrar reação no Supabase:", error);
      return {
        status: "error",
        message: "Não foi possível registrar sua reação. Tente novamente.",
      };
    }
  } catch (error) {
    console.error("Erro ao registrar reação no Supabase:", error);
    return {
      status: "error",
      message: "Não foi possível registrar sua reação. Tente novamente.",
    };
  }

  updateTag(`wrapped-${wrappedId}`);
  updateTag("ranking-reactions");

  return { status: "success", message: "Reação registrada!" };
}
