import assert from "node:assert/strict";
import { test } from "node:test";
import { isEmptySlot, isSlotOccupied, type SlotLink } from "./occupancy.ts";

const open = { held_slots: 0, filled_slots: 0, availability_status: "available" };
const link = (over: Partial<SlotLink>): SlotLink => ({
  status: "ENROLLED",
  paymentStatus: "PAID",
  studentStatus: null,
  ...over,
});

test("a slot nobody is in is not occupied", () => {
  assert.equal(isSlotOccupied(open, []), false);
});

test("reserved (held seat) is occupied", () => {
  assert.equal(isSlotOccupied({ held_slots: 1, filled_slots: 0 }, []), true);
});

test("reserved (unpaid enrollment, even with no held seat) is occupied", () => {
  assert.equal(isSlotOccupied(open, [link({ status: "NEW", paymentStatus: "PENDING" })]), true);
});

test("taken is occupied", () => {
  assert.equal(isSlotOccupied({ held_slots: 0, filled_slots: 1 }, []), true);
});

test("an active or suspended student keeps the slot, whatever the seat flags say", () => {
  assert.equal(isSlotOccupied(open, [link({ studentStatus: "ACTIVE" })]), true);
  assert.equal(isSlotOccupied(open, [link({ studentStatus: "SUSPENDED" })]), true);
});

test("an inactive student or an expired reservation does not keep the slot", () => {
  assert.equal(isSlotOccupied(open, [link({ studentStatus: "INACTIVE" })]), false);
  assert.equal(isSlotOccupied(open, [link({ status: "NOT_INTERESTED", paymentStatus: "PENDING" })]), false);
});

test("only empty one-on-one slots are hidden", () => {
  assert.equal(isEmptySlot({ is_one_on_one: true, is_occupied: false }), true);
  assert.equal(isEmptySlot({ is_one_on_one: true, is_occupied: true }), false);
  assert.equal(isEmptySlot({ is_one_on_one: false }), false);
  // Occupancy unknown (not looked up): stay visible.
  assert.equal(isEmptySlot({ is_one_on_one: true }), false);
});
