import type { EnrollmentStatus, PaymentStatus, StudentStatus } from "@/types/database";

/** One enrollment pointing at a slot, with the status of the student account it belongs to (null if none yet). */
export type SlotLink = {
  status: EnrollmentStatus;
  paymentStatus: PaymentStatus;
  studentStatus: StudentStatus | null;
};

/**
 * Whether a one-on-one slot still belongs to someone, and so must stay visible
 * to admins and teachers. Any ONE of these is enough:
 *   - reserved: a held seat, or a live enrollment still waiting for payment
 *   - taken: a filled seat
 *   - linked to an active or suspended student
 * The last one matters on its own: the seat counts and availability flag can
 * say "open" while a student is still in the slot (reactivating a student does
 * not claim the seat again).
 */
export function isSlotOccupied(
  slot: { held_slots?: number | null; filled_slots?: number | null },
  links: SlotLink[]
): boolean {
  if ((slot.held_slots ?? 0) > 0 || (slot.filled_slots ?? 0) > 0) return true;
  return links.some(
    (link) =>
      link.studentStatus === "ACTIVE" ||
      link.studentStatus === "SUSPENDED" ||
      (link.studentStatus === null && link.paymentStatus === "PENDING" && link.status !== "NOT_INTERESTED")
  );
}

/** A one-on-one slot nobody is in: left out of admin lists and pickers, since it can no longer be sold. */
export function isEmptySlot(batch: { is_one_on_one?: boolean; is_occupied?: boolean }): boolean {
  return Boolean(batch.is_one_on_one) && batch.is_occupied === false;
}
