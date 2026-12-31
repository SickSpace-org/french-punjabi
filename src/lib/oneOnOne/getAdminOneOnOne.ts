import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, PaymentStatus, StudentStatus } from "@/types/database";
import { isSlotOccupied } from "@/lib/oneOnOne/occupancy";

export type AdminSlotStudent = {
  enrollmentId: string;
  name: string;
  email: string;
  ref: string;
  paymentStatus: PaymentStatus;
  /** The student's portal status once payment was confirmed, else null. */
  studentStatus: StudentStatus | null;
};

export type AdminSlot = {
  id: string;
  label: string;
  timezone: string;
  teacherName: string | null;
  occupied: boolean;
  students: AdminSlotStudent[];
};

export type AdminOneOnOnePhase = { id: string; title: string; slots: AdminSlot[] };

/**
 * Everything the view-only admin One-on-One page shows: every existing slot
 * and who is in it. Reads only. Relies on the caller's session being an admin
 * (RLS).
 */
export async function getAdminOneOnOne(supabase: SupabaseClient<Database>): Promise<AdminOneOnOnePhase[]> {
  const [phasesResult, batchesResult] = await Promise.all([
    supabase.from("phases").select("id, title, phase_number").order("phase_number"),
    supabase
      .from("batches")
      .select("id, phase_id, time_label, timezone, teacher_name, filled_slots, held_slots, display_order")
      .eq("is_one_on_one", true)
      .order("display_order"),
  ]);
  if (phasesResult.error) throw phasesResult.error;
  if (batchesResult.error) throw batchesResult.error;

  const batches = batchesResult.data ?? [];
  if (batches.length === 0) return [];

  const { data: enrollments, error } = await supabase
    .from("enrollments")
    .select("id, batch_id, full_name, email, enrollment_ref, status, payment_status, student_id")
    .in("batch_id", batches.map((b) => b.id))
    .order("created_at", { ascending: false });
  if (error) throw error;

  const studentIds = [...new Set((enrollments ?? []).map((e) => e.student_id).filter((id): id is string => Boolean(id)))];
  const { data: students, error: studentsError } = studentIds.length
    ? await supabase.from("students").select("id, status").in("id", studentIds)
    : { data: [], error: null };
  if (studentsError) throw studentsError;
  const statusById = new Map((students ?? []).map((s) => [s.id, s.status]));

  const toSlot = (batch: (typeof batches)[number]): AdminSlot => {
    const links = (enrollments ?? [])
      .filter((e) => e.batch_id === batch.id)
      .map((e) => ({
        enrollmentId: e.id,
        name: e.full_name,
        email: e.email,
        ref: e.enrollment_ref,
        status: e.status,
        paymentStatus: e.payment_status,
        studentStatus: e.student_id ? (statusById.get(e.student_id) ?? null) : null,
      }));
    return {
      id: batch.id,
      label: batch.time_label,
      timezone: batch.timezone,
      teacherName: batch.teacher_name,
      occupied: isSlotOccupied(batch, links),
      // "In the slot" is judged per enrollment by the same rule, ignoring the seat counts.
      students: links.filter((link) => isSlotOccupied({}, [link])),
    };
  };

  return (phasesResult.data ?? [])
    .map((phase) => ({
      id: phase.id,
      title: phase.title,
      slots: batches.filter((b) => b.phase_id === phase.id).map(toSlot),
    }))
    .filter((phase) => phase.slots.length > 0);
}
