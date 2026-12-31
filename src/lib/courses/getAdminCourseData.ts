import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BatchRow,
  Database,
  LevelRow,
  PhaseRow,
  PricingRow,
  ProgramOfferRow,
} from "@/types/database";
import { formatBatchTiming } from "./batchLabel";
import { getOneOnOneHolders } from "@/lib/oneOnOne/holders";
import { isEmptySlot, isSlotOccupied, type SlotLink } from "@/lib/oneOnOne/occupancy";

const BASE_BATCH_COLUMNS =
  "id, phase_id, level_id, slug, name, teacher_name, teacher_id, time_label, timezone, note, is_tbd, availability_status, total_slots, filled_slots, display_order, is_active, meeting_link, class_days, class_time, created_at, updated_at";
// One-on-one slots need these two to be told apart and to tell which are in use.
const ONE_ON_ONE_COLUMNS = ", held_slots, is_one_on_one";

/** is_occupied is set only on one-on-one slots. */
export type AdminBatch = BatchRow & { is_occupied?: boolean };
export type AdminLevel = LevelRow & { batches: AdminBatch[] };
export type AdminPhase = PhaseRow & {
  levels: AdminLevel[];
  batches: AdminBatch[];
  pricing: PricingRow[];
};

function byDisplayOrder<T extends { display_order: number }>(a: T, b: T) {
  return a.display_order - b.display_order;
}

/**
 * Full course tree for the admin UI — unlike getPublicCourses, this
 * includes inactive phases/levels and hidden/inactive batches, and keeps
 * raw fields (time_label/timezone separately, raw availability_status)
 * instead of the combined public display shape. Relies on the caller's
 * session (via `supabase`) being an approved admin — RLS on every table
 * quietly falls back to public-only rows otherwise.
 */
export async function getAdminCourseData(supabase: SupabaseClient<Database>) {
  const loadPhases = (batchColumns: string) =>
    supabase
      .from("phases")
      .select(
        `*,
         levels ( *, batches ( ${batchColumns} ) ),
         batches ( ${batchColumns} ),
         pricing ( * )`
      )
      .order("display_order");

  const [firstPhases, offersResult] = await Promise.all([
    loadPhases(BASE_BATCH_COLUMNS + ONE_ON_ONE_COLUMNS),
    supabase.from("program_offers").select("*"),
  ]);
  // 42703 = undefined column: the one-on-one migration (067) hasn't been run yet.
  const phasesResult = firstPhases.error?.code === "42703" ? await loadPhases(BASE_BATCH_COLUMNS) : firstPhases;

  if (phasesResult.error) throw phasesResult.error;
  if (offersResult.error) throw offersResult.error;

  const phases = (
    (phasesResult.data ?? []) as unknown as AdminPhase[]
  ).map((phase) => ({
    ...phase,
    levels: [...phase.levels]
      .sort(byDisplayOrder)
      .map((level) => ({ ...level, batches: [...level.batches].sort(byDisplayOrder) })),
    batches: [...phase.batches].sort(byDisplayOrder),
    pricing: [...phase.pricing].sort((a, b) => a.payment_mode.localeCompare(b.payment_mode)),
  }));

  await markOccupiedSlots(supabase, phases);

  const programOffers = ((offersResult.data ?? []) as ProgramOfferRow[]).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  return { phases, programOffers };
}

/**
 * Sets is_occupied on every one-on-one slot. If the lookup fails, slots are
 * left unmarked, which keeps them all visible: hiding a student's class is
 * worse than showing an empty slot.
 */
async function markOccupiedSlots(supabase: SupabaseClient<Database>, phases: AdminPhase[]) {
  const slots = phases
    .flatMap((phase) => [...phase.batches, ...phase.levels.flatMap((level) => level.batches)])
    .filter((b) => b.is_one_on_one);
  if (slots.length === 0) return;

  const { data: enrollments, error } = await supabase
    .from("enrollments")
    .select("batch_id, student_id, status, payment_status")
    .in("batch_id", slots.map((b) => b.id));
  if (error) {
    console.error("[One-on-one] Failed to load slot enrollments:", error);
    return;
  }

  const studentIds = [...new Set((enrollments ?? []).map((e) => e.student_id).filter((id): id is string => Boolean(id)))];
  const { data: students, error: studentsError } = studentIds.length
    ? await supabase.from("students").select("id, status").in("id", studentIds)
    : { data: [], error: null };
  if (studentsError) {
    console.error("[One-on-one] Failed to load slot students:", studentsError);
    return;
  }

  const statusById = new Map((students ?? []).map((s) => [s.id, s.status]));
  for (const slot of slots) {
    const links: SlotLink[] = (enrollments ?? [])
      .filter((e) => e.batch_id === slot.id)
      .map((e) => ({
        status: e.status,
        paymentStatus: e.payment_status,
        studentStatus: e.student_id ? (statusById.get(e.student_id) ?? null) : null,
      }));
    slot.is_occupied = isSlotOccupied(slot, links);
  }
}

/** The course tree without empty one-on-one slots, for the screens that manage batches. */
export function withoutEmptySlots(phases: AdminPhase[]): AdminPhase[] {
  return phases.map((phase) => ({
    ...phase,
    batches: phase.batches.filter((b) => !isEmptySlot(b)),
    levels: phase.levels.map((level) => ({ ...level, batches: level.batches.filter((b) => !isEmptySlot(b)) })),
  }));
}

/** Label for a batch in a picker. One-on-one slots end with the student's name, or "open". */
export function labelBatchOption(
  phaseTitle: string,
  levelName: string | null,
  batch: Pick<BatchRow, "id" | "name" | "time_label" | "timezone"> & { is_one_on_one?: boolean; is_occupied?: boolean },
  holders?: Map<string, string>
): string {
  const base = [phaseTitle, levelName, formatBatchTiming(batch)].filter(Boolean).join(" — ");
  if (!batch.is_one_on_one) return base;
  return `${base} — ${holders?.get(batch.id) ?? (isEmptySlot(batch) ? "open" : "reserved")}`;
}

/** The ids of every occupied one-on-one slot, so their holders' names can be looked up. */
export function inUseOneOnOneIds(phases: AdminPhase[]): string[] {
  return phases
    .flatMap((phase) => [...phase.batches, ...phase.levels.flatMap((level) => level.batches)])
    .filter((b) => b.is_one_on_one && !isEmptySlot(b))
    .map((b) => b.id);
}

/** getActiveBatchOptions, with one-on-one slots labelled by the student in them. */
export async function getBatchOptionsWithHolders(
  supabase: SupabaseClient<Database>,
  phases: AdminPhase[]
) {
  const holders = await getOneOnOneHolders(supabase, inUseOneOnOneIds(phases));
  return { holders, options: getActiveBatchOptions(phases, holders) };
}

/**
 * Batch options for a "which course is this student in" picker — ONLY
 * active phase/level/batch combinations, unlike the full admin tree above
 * (which deliberately keeps inactive rows visible for the Courses page
 * itself to manage/reactivate them). Deactivating a batch in Courses is
 * this app's only "remove a course" action today (there's no hard delete),
 * so a deactivated batch must stop being an assignable option here even
 * though it still exists in the database.
 */
export function getActiveBatchOptions(
  phases: AdminPhase[],
  holders?: Map<string, string>
): { id: string; label: string }[] {
  const options: { id: string; label: string }[] = [];
  // Empty one-on-one slots are never offered. Occupied ones always are, even if switched off, so their
  // student's class stays selectable.
  const skip = (b: AdminBatch) => (b.is_one_on_one ? isEmptySlot(b) : !b.is_active);
  for (const phase of phases) {
    // A switched-off phase offers nothing, except a one-on-one slot somebody is still in.
    for (const batch of phase.batches) {
      if (skip(batch) || (!phase.is_active && !batch.is_one_on_one)) continue;
      options.push({ id: batch.id, label: labelBatchOption(phase.title, null, batch, holders) });
    }
    for (const level of phase.levels) {
      if (!phase.is_active || !level.is_active) continue;
      for (const batch of level.batches) {
        if (skip(batch)) continue;
        options.push({ id: batch.id, label: labelBatchOption(phase.title, level.name, batch, holders) });
      }
    }
  }
  return options;
}
