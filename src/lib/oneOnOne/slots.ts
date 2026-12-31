import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Seat bookkeeping for existing one-on-one slots (one-seat batches flagged
 * is_one_on_one). No new reservations are taken. What is left:
 *
 *   reserved  held_slots = 1, waiting for the admin to confirm payment
 *   taken     filled_slots = 1, held 0
 *
 * and releasing either one when a reservation expires or a student leaves.
 */

/** Payment confirmed: the reservation becomes a real seat. A no-op for anything that isn't a held one-on-one slot, so it is safe to call on every confirmation. */
export async function markSlotTaken(batchId: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("batches")
    .update({ held_slots: 0, filled_slots: 1 })
    .eq("id", batchId)
    .eq("is_one_on_one", true)
    .eq("held_slots", 1);
  if (error) console.error("[One-on-one] Failed to mark slot taken:", error);
}

/** Admin action: clears the slot so the next person can reserve it. */
export async function reopenSlot(batchId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("batches")
    .update({ held_slots: 0, filled_slots: 0, availability_status: "available" })
    .eq("id", batchId)
    .eq("is_one_on_one", true)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data?.length) return { ok: false, error: "Slot not found." };
  return { ok: true };
}
