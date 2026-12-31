import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Read-only checks for "is this batch a personalised one-on-one slot?", used to
 * keep new people out of one: enrollment, every checkout, the waitlist, course
 * changes and batch swaps.
 *
 * If the lookup fails the answer is "yes", so a slot can't be sold by accident.
 * The one exception is a missing column (42703, supabase/067 never run), where
 * there are no slots at all.
 */
export async function isOneOnOneBatch(supabase: SupabaseClient<Database>, batchId: string): Promise<boolean> {
  const { data, error } = await supabase.from("batches").select("is_one_on_one").eq("id", batchId).maybeSingle();
  if (error) return error.code !== "42703";
  return Boolean(data?.is_one_on_one);
}

/** Every one-on-one slot id, for filtering them out of lists of ordinary batches. */
export async function oneOnOneBatchIds(supabase: SupabaseClient<Database>): Promise<Set<string>> {
  const { data, error } = await supabase.from("batches").select("id").eq("is_one_on_one", true);
  if (error) return new Set();
  return new Set((data ?? []).map((b) => b.id));
}
