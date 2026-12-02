"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MAX_FEEDBACK_TEXT, SELF_STUDY_BUCKET } from "@/lib/selfStudy/constants";

export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Relies on Supabase RLS (public.is_admin(), see supabase/065_self_study.sql)
 * as the real authorization boundary — a non-admin session's reads and
 * writes are rejected by the database regardless of this file.
 */

function revalidateSelfStudy() {
  revalidatePath("/admin/self-study");
  revalidatePath("/student/self-study");
}

export type AssignmentInput = {
  title: string;
  note: string;
  batchId: string | null;
  storagePath: string;
  fileName: string;
};

/** Saves the row for a PDF the admin's browser already uploaded to Storage. */
export async function createAssignment(input: AssignmentInput): Promise<ActionResult> {
  const supabase = await createClient();
  const title = input.title.trim() || input.fileName;

  if (!input.storagePath.startsWith("assignments/")) return { ok: false, error: "Invalid file path." };

  const { error } = await supabase.from("self_study_assignments").insert({
    title: title.slice(0, 200),
    note: input.note.trim().slice(0, 2000) || null,
    batch_id: input.batchId,
    storage_path: input.storagePath,
    file_name: input.fileName.slice(0, 200),
  });

  if (error) {
    await supabase.storage.from(SELF_STUDY_BUCKET).remove([input.storagePath]);
    return { ok: false, error: "Couldn't save the homework. Please try again." };
  }
  revalidateSelfStudy();
  return { ok: true };
}

/** Removes a homework file now instead of waiting for it to expire. */
export async function deleteAssignment(assignmentId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("self_study_assignments")
    .delete()
    .eq("id", assignmentId)
    .select("storage_path")
    .maybeSingle();

  if (error || !row) return { ok: false, error: "Couldn't delete this homework." };
  await supabase.storage.from(SELF_STUDY_BUCKET).remove([row.storage_path]);
  revalidateSelfStudy();
  return { ok: true };
}

export async function deleteSubmissionAsAdmin(submissionId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("self_study_submissions")
    .delete()
    .eq("id", submissionId)
    .select("storage_path, feedback_audio_path")
    .maybeSingle();

  if (error || !row) return { ok: false, error: "Couldn't delete this submission." };
  await supabase.storage
    .from(SELF_STUDY_BUCKET)
    .remove(row.feedback_audio_path ? [row.storage_path, row.feedback_audio_path] : [row.storage_path]);
  revalidateSelfStudy();
  return { ok: true };
}

export async function setSubmissionReviewed(submissionId: string, reviewed: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("self_study_submissions")
    .update({ reviewed_at: reviewed ? new Date().toISOString() : null }, { count: "exact" })
    .eq("id", submissionId);

  if (error || !count) return { ok: false, error: "Couldn't update this submission." };
  revalidateSelfStudy();
  return { ok: true };
}

/** Postgres / PostgREST "column doesn't exist" — 070_self_study_feedback.sql not run yet. */
function isMissingColumn(error: { code?: string } | null) {
  return error?.code === "42703" || error?.code === "PGRST204";
}

const MIGRATION_HINT = "Feedback isn't set up yet — run supabase/070_self_study_feedback.sql in Supabase.";

export type FeedbackInput = {
  submissionId: string;
  text: string;
  /**
   * "keep" leaves the current voice note as it is, "remove" deletes it, and
   * a new upload (already in Storage under feedback/{student_id}/) replaces it.
   */
  audio: { action: "keep" } | { action: "remove" } | { action: "replace"; storagePath: string; durationSeconds: number };
};

/**
 * Saves (or edits) the teacher's reply to a submission: text, a voice note,
 * or both. Sending feedback also marks the work as checked.
 */
export async function saveFeedback(input: FeedbackInput): Promise<ActionResult> {
  const supabase = await createClient();
  const newAudioPath = input.audio.action === "replace" ? input.audio.storagePath : null;
  const discardNewAudio = async () => {
    if (newAudioPath) await supabase.storage.from(SELF_STUDY_BUCKET).remove([newAudioPath]);
  };

  const { data: current, error: readError } = await supabase
    .from("self_study_submissions")
    .select("student_id, reviewed_at, feedback_audio_path, feedback_duration_seconds")
    .eq("id", input.submissionId)
    .maybeSingle();

  if (readError || !current) {
    await discardNewAudio();
    return { ok: false, error: isMissingColumn(readError) ? MIGRATION_HINT : "This submission no longer exists." };
  }

  if (newAudioPath && !newAudioPath.startsWith(`feedback/${current.student_id}/`)) {
    return { ok: false, error: "Invalid file path." };
  }

  const text = input.text.trim().slice(0, MAX_FEEDBACK_TEXT) || null;
  let audioPath = current.feedback_audio_path;
  let duration = current.feedback_duration_seconds;
  if (input.audio.action === "remove") {
    audioPath = null;
    duration = null;
  } else if (input.audio.action === "replace") {
    audioPath = input.audio.storagePath;
    duration = Math.max(0, Math.round(input.audio.durationSeconds));
  }

  if (!text && !audioPath) {
    await discardNewAudio();
    return { ok: false, error: "Write a message or record a voice note first." };
  }

  const now = new Date().toISOString();
  const { error, count } = await supabase
    .from("self_study_submissions")
    .update(
      {
        feedback_text: text,
        feedback_audio_path: audioPath,
        feedback_duration_seconds: duration,
        feedback_at: now,
        reviewed_at: current.reviewed_at ?? now,
      },
      { count: "exact" }
    )
    .eq("id", input.submissionId);

  if (error || !count) {
    await discardNewAudio();
    return { ok: false, error: isMissingColumn(error) ? MIGRATION_HINT : "Couldn't save your feedback. Please try again." };
  }

  // The old voice note is no longer referenced once the row points elsewhere.
  if (current.feedback_audio_path && current.feedback_audio_path !== audioPath) {
    await supabase.storage.from(SELF_STUDY_BUCKET).remove([current.feedback_audio_path]);
  }
  revalidateSelfStudy();
  return { ok: true };
}

/** Takes the teacher's feedback back (the work stays marked as checked). */
export async function deleteFeedback(submissionId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: current, error: readError } = await supabase
    .from("self_study_submissions")
    .select("feedback_audio_path")
    .eq("id", submissionId)
    .maybeSingle();
  if (readError || !current) {
    return { ok: false, error: isMissingColumn(readError) ? MIGRATION_HINT : "This submission no longer exists." };
  }

  const { error, count } = await supabase
    .from("self_study_submissions")
    .update(
      { feedback_text: null, feedback_audio_path: null, feedback_duration_seconds: null, feedback_at: null },
      { count: "exact" }
    )
    .eq("id", submissionId);
  if (error || !count) return { ok: false, error: "Couldn't remove the feedback." };

  if (current.feedback_audio_path) {
    await supabase.storage.from(SELF_STUDY_BUCKET).remove([current.feedback_audio_path]);
  }
  revalidateSelfStudy();
  return { ok: true };
}
