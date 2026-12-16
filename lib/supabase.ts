import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { WrappedMetrics } from "@/lib/metrics";
import type { Palette } from "@/lib/palettes";

export const REACTION_KINDS = ["fogo", "palmas", "uau"] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];
export type ReactionCounts = Record<ReactionKind, number>;

export function isReactionKind(value: unknown): value is ReactionKind {
  return (
    typeof value === "string" &&
    REACTION_KINDS.some((reactionKind) => reactionKind === value)
  );
}

export type WrappedRow = {
  id: string;
  username: string;
  year: number;
  data: {
    metrics?: WrappedMetrics;
    palette?: Palette;
    avatarUrl?: string;
  };
  views: number;
  created_at: string;
  updated_at: string;
};

export type ViewedWrapped = Pick<
  WrappedRow,
  "id" | "username" | "year" | "views"
>;

export type ReactedWrapped = Pick<
  WrappedRow,
  "id" | "username" | "year" | "views"
> & {
  reactions: number;
  reactionCounts: ReactionCounts;
};

type ReactionRow = {
  id: number;
  wrapped_id: string;
  kind: ReactionKind;
};

type ReactionAggregate = {
  total: number;
  counts: ReactionCounts;
};

const REACTION_PAGE_SIZE = 1000;

export function getSupabaseServerClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "SUPABASE_URL e SUPABASE_SECRET_KEY devem ser configuradas no servidor.",
    );
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

async function getReactionRows(wrappedId?: string): Promise<ReactionRow[]> {
  const supabase = getSupabaseServerClient();
  const rows: ReactionRow[] = [];
  let offset = 0;
  let total = 0;
  let hasReadTotal = false;

  do {
    let query = supabase
      .from("reactions")
      .select("id, wrapped_id, kind", { count: "exact" })
      .order("id", { ascending: true });

    if (wrappedId) {
      query = query.eq("wrapped_id", wrappedId);
    }

    const { data, count, error } = await query.range(
      offset,
      offset + REACTION_PAGE_SIZE - 1,
    );

    if (error) throw error;

    if (!hasReadTotal) {
      if (count === null) {
        throw new Error("O Supabase não retornou o total de reações.");
      }
      total = count;
      hasReadTotal = true;
    }

    const page = (data ?? []) as ReactionRow[];
    if (page.length === 0 && offset < total) {
      throw new Error("Não foi possível carregar todas as reações.");
    }

    rows.push(...page);
    offset += page.length;
  } while (offset < total);

  return rows;
}

export async function getWrapped(
  username: string,
  year: number,
): Promise<WrappedRow | null> {
  const supabase = getSupabaseServerClient();

  const { data: savedRow, error } = await supabase
    .from("wrapped")
    .select("*")
    .eq("username", username)
    .eq("year", year)
    .maybeSingle();

  if (error) throw error;
  return savedRow as WrappedRow | null;
}

export async function getReactionCounts(
  wrappedId: string,
): Promise<ReactionCounts> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`wrapped-${wrappedId}`);

  const counts: ReactionCounts = { fogo: 0, palmas: 0, uau: 0 };
  for (const row of await getReactionRows(wrappedId)) {
    counts[row.kind] += 1;
  }

  return counts;
}

export async function getTopViewedWrappeds(): Promise<ViewedWrapped[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking-views");

  const { data, error } = await getSupabaseServerClient()
    .from("wrapped")
    .select("id, username, year, views")
    .order("views", { ascending: false })
    .order("updated_at", { ascending: false })
    .order("username", { ascending: true })
    .order("year", { ascending: false })
    .limit(5);

  if (error) throw error;
  return (data ?? []) as ViewedWrapped[];
}

export async function getTopReactedWrappeds(): Promise<ReactedWrapped[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking-reactions");

  const supabase = getSupabaseServerClient();
  const reactionCounts = new Map<string, ReactionAggregate>();
  for (const row of await getReactionRows()) {
    const aggregate = reactionCounts.get(row.wrapped_id) ?? {
      total: 0,
      counts: { fogo: 0, palmas: 0, uau: 0 },
    };
    aggregate.total += 1;
    aggregate.counts[row.kind] += 1;
    reactionCounts.set(row.wrapped_id, aggregate);
  }

  if (reactionCounts.size === 0) return [];

  const { data, error } = await supabase
    .from("wrapped")
    .select("id, username, year, views")
    .in("id", [...reactionCounts.keys()]);

  if (error) throw error;

  return ((data ?? []) as ViewedWrapped[])
    .map((wrapped) => {
      const aggregate = reactionCounts.get(wrapped.id);
      if (!aggregate) {
        throw new Error(
          `O Wrapped ${wrapped.id} não possui contagem de reações.`,
        );
      }

      return {
        ...wrapped,
        reactions: aggregate.total,
        reactionCounts: aggregate.counts,
      };
    })
    .sort(
      (a, b) =>
        b.reactions - a.reactions ||
        b.views - a.views ||
        a.username.localeCompare(b.username) ||
        b.year - a.year ||
        a.id.localeCompare(b.id),
    )
    .slice(0, 5);
}

export async function upsertWrapped(
  username: string,
  year: number,
  metrics: WrappedMetrics,
  avatarUrl: string,
  palette?: Palette,
): Promise<WrappedRow> {
  const supabase = getSupabaseServerClient();
  const existingWrapped = await getWrapped(username, year);
  const data = {
    ...existingWrapped?.data,
    metrics,
    avatarUrl,
    palette: palette ?? existingWrapped?.data.palette,
  };

  const { data: savedRow, error } = await supabase
    .from("wrapped")
    .upsert(
      {
        username,
        year,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "username,year" },
    )
    .select("*")
    .single();

  if (error) throw error;
  return savedRow as WrappedRow;
}
