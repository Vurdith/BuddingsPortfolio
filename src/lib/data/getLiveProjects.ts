import { createClient } from "@supabase/supabase-js";
import type { Database, ProjectRecord } from "@/lib/supabase/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

const serverSupabase = () => createClient<Database>(url, anonKey, { auth: { persistSession: false } });

export async function getLiveProjects(limit = 12): Promise<ProjectRecord[]> {
  const supabase = serverSupabase();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .limit(limit);

  if (error) {
    console.error("getLiveProjects error", error);
    return [];
  }

  return (data as ProjectRecord[]) ?? [];
}

