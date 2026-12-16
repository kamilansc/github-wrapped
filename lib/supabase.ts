import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { WrappedMetrics } from "@/lib/metrics";
import type { Palette } from "@/lib/palettes";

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

  const { data: savedRow, error } = await supabase
    .from("wrapped")
    .select("*")
    .eq("username", username)
    .eq("year", year)
    .maybeSingle();

  if (error) throw error;
  return savedRow as WrappedRow | null;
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
