import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { WrappedMetrics } from "@/lib/metrics";

export type WrappedRow = {
  id: string;
  username: string;
  year: number;
  data: {
    metrics?: WrappedMetrics;
  };
  views: number;
  created_at: string;
  updated_at: string;
};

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

export async function getWrapped(
  username: string,
  year: number,
): Promise<WrappedRow | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("*")
    .eq("username", username)
    .eq("year", year)
    .maybeSingle();

  if (error) throw error;
  return data as WrappedRow | null;
}

export async function upsertWrapped(
  username: string,
  year: number,
  metrics: WrappedMetrics,
): Promise<WrappedRow> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .upsert(
      {
        username,
        year,
        data: { metrics },
      },
      { onConflict: "username,year" },
    )
    .select("*")
    .single();

  if (error) throw error;
  return data as WrappedRow;
}
